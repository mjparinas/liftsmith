"use client";

// Liftsmith coach in the app (docs/decisions/liftsmith-coach.md): the chat kept on this device, a turn streamed from
// the server (POST /api/coach-ai/ as NDJSON), the credits line, and the one place a proposed action is applied, with
// the same store methods the screens use. The server only proposes; nothing here runs without the lifter's confirm
// setting (`profile.coachConfirm`): "ask" waits for a tap on the card, "approve" applies at once (with Undo where the
// change can be put back), "deny" never applies anything.
import { create } from "zustand";

import { track } from "./analytics";
import { planSnapshot } from "./assistant";
import { api, apiUrl, AuthError, readAccount } from "./auth";
import { nextStart, trainingDays } from "./calendar";
import {
  cleanProposal,
  COACH_AI,
  confirmMode,
  type CoachAction,
  type CoachShare,
  type CreditState,
  type ProposedAction,
} from "./coachAiRules";
import { bodyShare, foodShare, injuriesShare, recoveryShare, redactPlanForShare } from "./coachShareData";
import { useCloud } from "./connections";
import { can } from "./entitlements";
import { EXERCISE_BY_ID } from "./exercises";
import { flag } from "./flags";
import { alternatives } from "./generator";
import { currentLang } from "./i18n";
import { activeInjuries, returnReady } from "./injury";
import { labOn, setLab } from "./labs";
import { noteOffline, noteOnline } from "./net";
import { canOpenPlan, OFFICIAL_BY_ID } from "./officialPlans";
import { findPlateaus } from "./plateau";
import { pickProgram, PROGRAM_BY_ID, type ProgramId } from "./programs";
import { dayKey } from "./random";
import { browseLibrary, noteSave } from "./routineLibrary";
import { decodeRoutine } from "./routineShare";
import { stretching, useApp } from "./store";
import { setsDone, uid } from "./store/shared";
import { isTeen } from "./teen";
import { isFavourite, toggleFavourite, withExercisePrefs } from "./training";
import { dayOf } from "./twin";
import type { Profile, Routine, RoutineItem } from "./types";
import { fromKg, toKg } from "./units";
import { addLocalDays, atLocal, firstDayOf, nextPlanned, savePlan, weekDays, weekOf } from "./weekPlan";

// ---------- Who sees it ----------

/** Whether the coach shows in the app: the flag on, signed in, an adult. The server checks all three again. */
export function coachAvailable(profile: Pick<Profile, "birthYear">, signedIn: boolean, now = Date.now()): boolean {
  return flag("liftsmithCoach") === true && signedIn && !isTeen(profile, now);
}

// ---------- The chat on this device ----------

export type ActionState = "pending" | "applied" | "dismissed" | "failed" | "undone";

export interface ChatAction extends ProposedAction {
  state: ActionState;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: number;
  actions?: ChatAction[];
  /** A line from the app instead of the coach (out of credits, offline): never sent back as history. */
  system?: boolean;
}

/** Newest page kept on the device for a fast open (server keeps more; scroll up loads earlier). */
const KEEP = 60;
const key = () => `ls.coachAi.chat.${readAccount()?.id ?? "none"}`;
const moreKey = () => `ls.coachAi.more.${readAccount()?.id ?? "none"}`;

function readChat(): ChatMessage[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key()) ?? "[]") as unknown;
    return Array.isArray(raw) ? (raw as ChatMessage[]).filter((m) => m && typeof m.id === "string" && typeof m.text === "string") : [];
  } catch {
    return [];
  }
}

function writeChat(list: ChatMessage[]) {
  try {
    localStorage.setItem(key(), JSON.stringify(list.slice(-KEEP)));
  } catch {
    // Storage full or blocked: the chat lasts until the app closes.
  }
}

function parseStored(list: unknown): ChatMessage[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter(
      (m): m is ChatMessage =>
        !!m && typeof m === "object" && typeof (m as ChatMessage).id === "string" && typeof (m as ChatMessage).text === "string",
    )
    .map((m): ChatMessage => ({
      id: m.id,
      role: m.role === "user" ? "user" : "assistant",
      text: String(m.text),
      at: Number(m.at) || Date.now(),
      ...(Array.isArray(m.actions) ? { actions: m.actions as ChatAction[] } : {}),
      ...(m.system ? { system: true } : {}),
    }))
    .slice(-KEEP);
}

export interface CoachStatus {
  on: boolean;
  configured: boolean;
  minor: boolean;
  pro: boolean;
  pass: boolean;
  credits: CreditState;
  webPass?: boolean;
}

interface CoachChatState {
  messages: ChatMessage[];
  /** Older messages still exist on the account (Show earlier / scroll up). */
  more: boolean;
  busy: boolean;
  /** Loading an older page. */
  loadingOlder: boolean;
  status: CoachStatus | null;
  /** The last action applied in approve mode, while its Undo shows. */
  undo: { label: string; run: () => void; until: number } | null;
  /** The question that failed, so Retry can send it again. */
  lastFailed: string | null;
}

function readMoreFlag(): boolean {
  try {
    return localStorage.getItem(moreKey()) === "1";
  } catch {
    return false;
  }
}

function writeMoreFlag(more: boolean) {
  try {
    localStorage.setItem(moreKey(), more ? "1" : "0");
  } catch {
    // Blocked storage.
  }
}

export const useCoachChat = create<CoachChatState>(() => ({
  messages: [],
  more: false,
  busy: false,
  loadingOlder: false,
  status: null,
  undo: null,
  lastFailed: null,
}));

let coachOpenPending = false;
/** A shortcut or deep link asked to open the chat before the launcher was listening. */
export function requestCoachOpen(): void {
  coachOpenPending = true;
  if (typeof window !== "undefined") window.dispatchEvent(new Event("ls:openCoach"));
}
export function takeCoachOpen(): boolean {
  const pending = coachOpenPending;
  coachOpenPending = false;
  return pending;
}
export function coachOpenWaiting(): boolean {
  return coachOpenPending;
}

let loadedFor: string | null = null;
/** Reads this account's chat from the device the first time a chat view opens, then pulls the newest page. */
export function loadChat(): void {
  const who = readAccount()?.id ?? "none";
  if (loadedFor === who) return;
  loadedFor = who;
  useCoachChat.setState({ messages: readChat(), more: readMoreFlag(), status: null });
  void pullChatHistory();
}

/** Replaces the local thread with the newest page from the account (cross-device). */
export async function pullChatHistory(): Promise<void> {
  if (!token()) return;
  try {
    const r = await api<CoachStatus & { messages?: unknown; more?: boolean }>("/api/coach-ai/?history=1", { token: token() });
    const messages = Array.isArray(r.messages) ? parseStored(r.messages) : [];
    const more = r.more === true;
    useCoachChat.setState({ status: r, ...(messages.length ? { messages, more } : { more }) });
    if (messages.length) writeChat(messages);
    writeMoreFlag(more);
  } catch {
    // Keep whatever is on the device.
  }
}

/** Older page prepended above what's shown; keeps the scroll position when the UI asks. */
export async function loadEarlierChat(): Promise<boolean> {
  const { messages, more, loadingOlder } = useCoachChat.getState();
  if (!token() || !more || loadingOlder) return false;
  const before = messages[0]?.at;
  if (!before) return false;
  useCoachChat.setState({ loadingOlder: true });
  try {
    const r = await api<{ messages?: unknown; more?: boolean }>(`/api/coach-ai/?history=1&before=${before}`, { token: token() });
    const older = parseStored(r.messages);
    const nextMore = r.more === true;
    if (older.length) {
      const ids = new Set(messages.map((m) => m.id));
      const fresh = older.filter((m) => !ids.has(m.id));
      const next = [...fresh, ...messages];
      useCoachChat.setState({ messages: next, more: nextMore });
      writeChat(next.slice(-KEEP));
    } else useCoachChat.setState({ more: nextMore });
    writeMoreFlag(nextMore);
    return older.length > 0;
  } catch {
    return false;
  } finally {
    useCoachChat.setState({ loadingOlder: false });
  }
}

function setMessages(f: (m: ChatMessage[]) => ChatMessage[], persist = true) {
  const messages = f(useCoachChat.getState().messages).slice(-KEEP);
  useCoachChat.setState({ messages });
  if (persist) writeChat(messages);
}

/** Clears the chat on this device and on the account. */
export async function clearChat(): Promise<void> {
  setMessages(() => []);
  useCoachChat.setState({ more: false });
  writeMoreFlag(false);
  if (!token()) return;
  try {
    await api("/api/coach-ai/", { method: "DELETE", token: token() });
  } catch {
    // Local clear still stands; the next pull may bring the old thread back until Clear works.
  }
}

const token = () => readAccount()?.token;

/** Tells the account a proposed action was applied, dismissed or undone (no credit). */
function syncActionState(messageId: string, actionId: string, state: ActionState): void {
  if (!token() || state === "pending") return;
  void api("/api/coach-ai/", {
    token: token(),
    body: { action: "state", messageId, actionId, state },
  }).catch(() => undefined);
}

/** The coach's status and credits for this account. Quiet on failure (the chat says what it last knew). */
export async function refreshCoachStatus(): Promise<CoachStatus | null> {
  if (!token()) return null;
  try {
    const status = await api<CoachStatus>("/api/coach-ai/", { token: token() });
    useCoachChat.setState({ status });
    return status;
  } catch {
    return useCoachChat.getState().status;
  }
}

// ---------- What the coach is told about right now ----------

/** The phone's state for one turn: today's plan, the workout on screen, routines, settings the tools may change. */
export function appState(now = Date.now()): Record<string, unknown> {
  const s = useApp.getState();
  const { profile, events, active } = s;
  const unit = profile.unit === "lb" ? "lb" : "kg";
  const share = profile.coachShare ?? {};
  const item = active ? active.plan.items[active.index] : undefined;
  const linked = useCloud.getState().status?.linked ?? {};
  const gym = s.gyms.find((g) => g.id === profile.activeGymId) ?? s.gyms[0];
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const finishedToday = events.some((e) => e.type === "sessionEnd" && e.at >= dayStart.getTime());
  const stall = findPlateaus(events, profile, now, profile.plateauFixes ?? [])
    .slice(0, 3)
    .map((p) => EXERCISE_BY_ID.get(p.exerciseId)?.name ?? p.exerciseId);
  return {
    unit,
    actions: confirmMode(profile.coachConfirm) === "deny" ? "off" : "on",
    gym: gym
      ? {
          name: gym.name,
          unit: gym.unit,
          equipment: gym.equipment,
          others: s.gyms
            .filter((g) => g.id !== gym.id)
            .map((g) => g.name)
            .slice(0, 12),
        }
      : null,
    finishedToday,
    stall,
    shareOff: {
      recovery: share.recovery !== true,
      body: share.body !== true,
      injuries: share.injuries !== true,
      food: share.food !== true,
    },
    // Today's plan is always shared for training; callWhy / injury reasons follow the opt-in switches.
    today: redactPlanForShare(planSnapshot(now), share),
    // The score Today shows. Signal names stay behind the recovery switch (they can name sleep or HRV).
    readiness:
      s.readiness && typeof s.readiness.score === "number" ? { score: s.readiness.score, call: s.callOverride ?? s.readiness.call } : null,
    workout: active
      ? {
          exercise: item ? (EXERCISE_BY_ID.get(item.exerciseId)?.name ?? item.exerciseId) : null,
          nextSet: { weight: Math.round(fromKg(active.weight, unit) * 10) / 10, reps: active.reps },
          resting: !!active.restUntil && active.restUntil > now,
          exercisesLeft: active.plan.items.length - active.index,
          doneSets: item ? setsDone(events, active.sessionId, item.exerciseId) : 0,
          coming: active.plan.items.slice(active.index + 1).map((i) => EXERCISE_BY_ID.get(i.exerciseId)?.name ?? i.exerciseId),
        }
      : null,
    routines: (profile.routines ?? [])
      .filter((r) => !r.rehab)
      .slice(0, 20)
      .map((r) => r.name),
    pickedRoutine: s.routineId ? ((profile.routines ?? []).find((r) => r.id === s.routineId)?.name ?? null) : null,
    // Opt-in shares: Body › Health / Body / Injuries numbers the phone already has (before sync finishes).
    ...(share.recovery ? { recovery: recoveryShare(events, { now, dayOf }) } : {}),
    ...(share.body ? { body: bodyShare(events, { unit, now, dayOf }) } : {}),
    ...(share.injuries ? { injuries: injuriesShare(events, { now, dayOf }) } : {}),
    ...(share.food ? { food: foodShare(events, profile, now) } : {}),
    settings: {
      minutes: profile.training?.minutes ?? profile.minutes,
      daysPerWeek: profile.daysPerWeek,
      priorities: profile.training?.priorities ?? [],
      theme: profile.theme ?? "dark",
      lean: !!profile.lean,
      supersets: !!profile.training?.supersets,
    },
    pro: can("labs"),
    labsOn: can("labs") ? (["labRepCount", "labVoiceLog", "labTempo", "labHrRest", "labHandsFree"] as const).filter((l) => labOn(l)) : [],
    connected: Object.keys(linked),
    weekPlan: (profile.weekPlans ?? []).map((p) => ({ days: p.days.map((d) => new Date(d.at).toString().slice(0, 21)) })),
  };
}

// ---------- One turn ----------

export type SendError = "offline" | "signedOut" | "off" | "minor" | "config" | "rate" | "credits" | "busy" | "model";

/** History as the server takes it: words only, the app's own lines left out, actions said as what happened to them. */
function historyOf(list: readonly ChatMessage[]) {
  return list
    .filter((m) => !m.system)
    .slice(-12)
    .map((m) => ({
      role: m.role,
      // Action outcomes first, so a long reply can't cut off what the app actually did.
      text: [...(m.actions ?? []).map((a) => `[${a.tool}: ${a.state}]`), m.text].join(" ").slice(0, 1_500),
    }));
}

type StreamEvent =
  | { type: "delta"; text?: string }
  | { type: "done"; reply?: string; proposedActions?: unknown[]; credits?: CreditState; assistantId?: string }
  | { type: "error"; error?: string; credits?: CreditState };

function asSendError(code: string | undefined, status = 0): SendError {
  if (code === "credits") void refreshCoachStatus();
  if ((["off", "minor", "config", "rate", "credits", "busy", "model"] as const).includes(code as never)) return code as SendError;
  if (status === 401) return "signedOut";
  return "model";
}

/** Reads NDJSON from the coach turn: paints each `delta`, then finishes on `done` (or an `error` line). */
async function readCoachStream(
  res: Response,
  assistantId: string,
  onDelta: (text: string) => void,
): Promise<{ reply: string; proposedActions: unknown[]; credits?: CreditState; assistantId: string }> {
  if (!res.body) throw new AuthError("model", res.status);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let reply = "";
  let proposedActions: unknown[] = [];
  let credits: CreditState | undefined;
  let id = assistantId;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let ev: StreamEvent;
      try {
        ev = JSON.parse(line) as StreamEvent;
      } catch {
        continue;
      }
      if (ev.type === "delta" && typeof ev.text === "string" && ev.text) {
        reply += ev.text;
        onDelta(ev.text);
      } else if (ev.type === "done") {
        reply = String(ev.reply ?? reply);
        proposedActions = Array.isArray(ev.proposedActions) ? ev.proposedActions : [];
        credits = ev.credits;
        if (ev.assistantId) id = ev.assistantId;
      } else if (ev.type === "error") {
        if (ev.credits) {
          const status = useCoachChat.getState().status;
          if (status) useCoachChat.setState({ status: { ...status, credits: ev.credits } });
        }
        throw new AuthError(asSendError(ev.error), res.status || 502);
      }
    }
  }
  if (!reply && !proposedActions.length) throw new AuthError("model", 502);
  return { reply, proposedActions, credits, assistantId: id };
}

/**
 * Sends the lifter's message and streams the coach's reply into the thread as it arrives. Actions arrive pending; in
 * approve mode they're applied here at once. Answers what went wrong (the chat shows the line for it), or null.
 */
let turnAbort: AbortController | null = null;
let turnStopped = false;

/** Stops a long answer. The words already on screen stay. */
export function stopCoach(): void {
  if (!useCoachChat.getState().busy) return;
  turnStopped = true;
  turnAbort?.abort();
}

export async function sendCoach(text: string, nav: Nav, now = Date.now()): Promise<SendError | null> {
  const message = text.trim().slice(0, 2_000);
  if (!message || useCoachChat.getState().busy) return null;
  if (!token()) return "signedOut";
  const before = useCoachChat.getState().messages;
  const userId = uid();
  const assistantId = uid();
  setMessages((m) => [...m, { id: userId, role: "user", text: message, at: now }]);
  useCoachChat.setState({ busy: true, lastFailed: null });
  turnStopped = false;
  turnAbort = new AbortController();
  const { profile } = useApp.getState();
  const confirm = confirmMode(profile.coachConfirm);
  let started = false;
  try {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      noteOffline();
      throw new AuthError("offline");
    }
    let res: Response;
    try {
      res = await fetch(apiUrl("/api/coach-ai/"), {
        method: "POST",
        signal: turnAbort.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({
          message,
          userId,
          assistantId,
          history: historyOf(before),
          confirm,
          share: profile.coachShare ?? {},
          lang: currentLang(),
          state: appState(now),
        }),
      });
    } catch (e) {
      if (turnStopped || (e instanceof DOMException && e.name === "AbortError")) return null;
      noteOffline();
      throw new AuthError("offline");
    }
    noteOnline();
    const type = res.headers.get("content-type") ?? "";
    // Setup refusals (credits, minor, …) stay plain JSON; a successful turn is NDJSON.
    if (!type.includes("ndjson")) {
      const body = (await res.json().catch(() => ({}))) as { error?: string; credits?: CreditState; signedOut?: boolean };
      if (body.credits) {
        const status = useCoachChat.getState().status;
        if (status) useCoachChat.setState({ status: { ...status, credits: body.credits } });
      }
      if (!res.ok) throw new AuthError(body.error ?? `HTTP ${res.status}`, res.status, res.status === 401 && body.signedOut === true);
      throw new AuthError("model", res.status);
    }
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string; signedOut?: boolean };
      throw new AuthError(body.error ?? `HTTP ${res.status}`, res.status, res.status === 401 && body.signedOut === true);
    }
    const r = await readCoachStream(res, assistantId, (delta) => {
      // Paint live; persist only when the turn finishes so every token isn't a localStorage write.
      if (!started) {
        started = true;
        setMessages((m) => [...m, { id: assistantId, role: "assistant", text: delta, at: Date.now() }], false);
      } else {
        setMessages((m) => m.map((msg) => (msg.id === assistantId ? { ...msg, text: msg.text + delta } : msg)), false);
      }
    });
    const actions: ChatAction[] = (r.proposedActions ?? [])
      .map(cleanProposal)
      .filter((a): a is ProposedAction => !!a)
      .map((a) => ({ ...a, state: "pending" as const }));
    const id = r.assistantId || assistantId;
    setMessages((m) => {
      const has = m.some((msg) => msg.id === assistantId || msg.id === id);
      if (!has)
        return [...m, { id, role: "assistant", text: String(r.reply ?? ""), at: Date.now(), ...(actions.length ? { actions } : {}) }];
      return m.map((msg) =>
        msg.id === assistantId || msg.id === id
          ? { ...msg, id, text: String(r.reply ?? msg.text), ...(actions.length ? { actions } : { actions: undefined }) }
          : msg,
      );
    });
    const status = useCoachChat.getState().status;
    if (status && r.credits) useCoachChat.setState({ status: { ...status, credits: r.credits } });
    if (confirm === "approve") for (const a of actions) await decide(id, a.id, true, nav);
    return null;
  } catch (e) {
    if (turnStopped || (e instanceof DOMException && e.name === "AbortError")) {
      if (started) setMessages((m) => m.map((msg) => (msg.id === assistantId ? { ...msg, text: msg.text.trim() } : msg)));
      return null;
    }
    if (started) setMessages((m) => m.filter((msg) => msg.id !== assistantId)); // persist: drop the half-written bubble
    useCoachChat.setState({ lastFailed: message });
    if (e instanceof AuthError) {
      if (e.message === "offline") return "offline";
      if (e.status === 401) return "signedOut";
      return asSendError(e.message, e.status);
    }
    return "model";
  } finally {
    turnAbort = null;
    useCoachChat.setState({ busy: false });
  }
}

export type CoachTry = "shorter" | "swap" | "stall" | "today" | "done" | "week" | "short" | "shorterDay";

/** Empty-state tries that follow the moment: a stall, a finished workout, rest, or the usual two. */
export function coachTries(now = Date.now()): CoachTry[] {
  const s = useApp.getState();
  if (s.active?.restUntil && s.active.restUntil > now) return ["shorter", "swap"];
  if (findPlateaus(s.events, s.profile, now, s.profile.plateauFixes ?? []).length) return ["stall", "today"];
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  if (s.events.some((e) => e.type === "sessionEnd" && e.at >= dayStart.getTime())) return ["done", "week"];
  return ["today", "short"];
}

/** One or two follow-up asks after an answer, from the same moment. */
export function coachFollowUps(now = Date.now()): CoachTry[] {
  const s = useApp.getState();
  if (s.active) return ["shorter", "swap"];
  if (findPlateaus(s.events, s.profile, now, s.profile.plateauFixes ?? []).length) return ["stall", "week"];
  return ["shorterDay", "week"];
}

/** Adds a line from the app (not the coach) to the chat, such as "out of credits". */
export function noteInChat(text: string): void {
  setMessages((m) => [...m, { id: uid(), role: "assistant", text, at: Date.now(), system: true }]);
}

// ---------- Applying an action ----------

/** Opens a screen (the router lives with the screens, so the chat passes it in). */
export type Nav = (
  route:
    | "library"
    | "plans"
    | "programs"
    | "stretch"
    | "connections"
    | "injuries"
    | "training"
    | "recovery"
    | "stats"
    | "tools"
    | "workout"
    | "pro"
    | "settings",
  arg?: string,
) => void;

export type ApplyResult = { ok: true; undo?: () => void } | { ok: false; why: ApplyFail };
export type ApplyFail = "pro" | "notFound" | "noWorkout" | "busy" | "deny";

/** Profile keys an action may change, so Undo can put exactly those back. */
const PROFILE_KEYS = [
  "routines",
  "planSource",
  "proPlan",
  "weekPlans",
  "training",
  "minutes",
  "minutesDay",
  "theme",
  "lean",
  "restSounds",
  "haptics",
  "quotes",
  "variability",
  "daysPerWeek",
  "blockStart",
  "blockWeeks",
  "goal",
  "experience",
  "sex",
  "birthYear",
  "heightCm",
  "heightAt",
  "unit",
  "activeGymId",
  "nextCommit",
  "plateauFixes",
] as const satisfies readonly (keyof Profile)[];

function snapshot(): { profile: Partial<Profile>; routineId: string | null; call: ReturnType<typeof useApp.getState>["callOverride"] } {
  const s = useApp.getState();
  const profile: Partial<Profile> = {};
  for (const k of PROFILE_KEYS) (profile as Record<string, unknown>)[k] = structuredClone(s.profile[k]);
  return { profile, routineId: s.routineId, call: s.callOverride };
}

/** An Undo that puts the profile, routine and call back as they were, when the action changed any of them. */
function undoTo(before: ReturnType<typeof snapshot>): (() => void) | undefined {
  const after = snapshot();
  const changed = PROFILE_KEYS.filter((k) => JSON.stringify(before.profile[k]) !== JSON.stringify(after.profile[k]));
  const routine = before.routineId !== after.routineId;
  const call = before.call !== after.call;
  if (!changed.length && !routine && !call) return undefined;
  return () => {
    const s = useApp.getState();
    if (changed.length) s.setProfile(Object.fromEntries(changed.map((k) => [k, before.profile[k]])) as Partial<Profile>);
    if (routine) s.pickRoutine(before.routineId);
    if (call) s.setCall(before.call);
  };
}

const byName = (list: readonly Routine[], name: string) => {
  const n = name.trim().toLowerCase();
  return list.find((r) => r.name.toLowerCase() === n) ?? list.find((r) => r.name.toLowerCase().includes(n));
};

/** An exercise id from an id or a library / custom name the coach named. */
function resolveExercise(q: string): string | null {
  const raw = q.trim();
  if (!raw) return null;
  if (EXERCISE_BY_ID.has(raw)) return raw;
  const want = raw.toLowerCase();
  const all = [...EXERCISE_BY_ID.values()];
  const exact = all.find((e) => e.name.toLowerCase() === want);
  if (exact) return exact.id;
  const part = all.filter((e) => e.name.toLowerCase().includes(want)).sort((a, b) => a.name.length - b.name.length);
  return part[0]?.id ?? null;
}

function planIndex(exercise: string, from: number): number {
  const a = useApp.getState().active;
  if (!a) return -1;
  const id = resolveExercise(exercise) ?? exercise;
  const want = exercise.trim().toLowerCase();
  return a.plan.items.findIndex((it, i) => {
    if (i < from) return false;
    if (it.exerciseId === id || it.exerciseId === exercise) return true;
    const name = EXERCISE_BY_ID.get(it.exerciseId)?.name.toLowerCase() ?? "";
    return name === want || name.includes(want);
  });
}

/** Applies one action with the store's own methods. Never called for "deny". */
export function applyAction(a: CoachAction, nav: Nav, now = Date.now()): ApplyResult {
  const s = useApp.getState();
  const { profile, events } = s;
  const before = snapshot();
  const done = (): ApplyResult => ({ ok: true, undo: undoTo(before) });
  switch (a.tool) {
    case "log_injury":
      s.logInjury(a.args.part);
      return { ok: true };
    case "heal_injury": {
      const hit = activeInjuries(events, now).find((i) => i.part === a.args.part);
      if (!hit) return { ok: false, why: "notFound" };
      s.healInjury(hit.id);
      return { ok: true };
    }
    case "set_feel":
      s.feel(a.args);
      return { ok: true };
    case "set_call":
      s.setCall(a.args.call === "auto" ? null : a.args.call);
      return done();
    case "create_routine": {
      const items = routineItems(a.args.items, events);
      if (!items.length) return { ok: false, why: "notFound" };
      s.saveRoutine({ id: uid(), name: a.args.name, items, createdAt: now, updatedAt: now });
      saveRests(a.args.items);
      return done();
    }
    case "pick_routine": {
      if (a.args.name.toLowerCase() === "none") {
        s.pickRoutine(null);
        return done();
      }
      const r = byName(profile.routines ?? [], a.args.name);
      if (!r) return { ok: false, why: "notFound" };
      s.pickRoutine(r.id);
      return done();
    }
    case "delete_routine": {
      const r = byName(
        (profile.routines ?? []).filter((x) => !x.rehab),
        a.args.name,
      );
      if (!r) return { ok: false, why: "notFound" };
      s.deleteRoutine(r.id);
      return done();
    }
    case "save_official_plan": {
      const p = OFFICIAL_BY_ID.get(a.args.planId);
      if (!p) return { ok: false, why: "notFound" };
      if (!canOpenPlan(p)) return { ok: false, why: "pro" };
      for (const d of p.days)
        s.saveShared({
          id: uid(),
          name: p.days.length === 1 ? p.title : `${p.title} · ${d.name}`,
          items: d.items.map((i) => ({ exerciseId: i.exerciseId, sets: i.sets })),
          createdAt: now,
          updatedAt: now,
        });
      return done();
    }
    case "pick_program": {
      const info = PROGRAM_BY_ID.get(a.args.programId);
      if (!info) return { ok: false, why: "notFound" };
      if (info.tier === "pro" && !can("adaptiveSplits")) return { ok: false, why: "pro" };
      const gym = s.gyms.find((g) => g.id === profile.activeGymId) ?? s.gyms[0];
      if (!gym) return { ok: false, why: "notFound" };
      s.setProfile({ planSource: pickProgram(info.id as ProgramId, { profile, gym, events, now }), proPlan: undefined });
      return done();
    }
    case "start_stretch":
      // A warm-up or cool-down opened over a running workout can start a second session or end this one.
      if (s.active) return { ok: false, why: "busy" };
      nav("stretch", a.args.mode);
      return { ok: true };
    case "plan_week": {
      const first = firstDayOf(profile);
      const week = weekOf(now, first);
      const start = a.args.week === "this" ? week : addLocalDays(week, 7);
      const days = weekDays(start)
        .map((d) => ({ d, want: a.args.days.find((x) => x.weekday === new Date(d).getDay()) }))
        .filter((x) => !!x.want)
        .map((x) => ({ at: atLocal(x.d, x.want!.time), ...(profile.activeGymId ? { gymId: profile.activeGymId } : {}) }))
        .filter((d) => d.at >= now - 12 * 3600_000);
      s.setProfile({ weekPlans: savePlan(profile, { week: start, days, setAt: now }, now) });
      return done();
    }
    case "start_deload":
      s.startDeload();
      return done();
    case "set_priorities":
      s.setProfile({ training: { ...profile.training, priorities: a.args.muscles } });
      return done();
    case "set_minutes":
      s.setProfile({ minutes: a.args.minutes, minutesDay: dayKey(now), training: { ...profile.training, minutes: a.args.minutes } });
      return done();
    case "set_lab": {
      if (!can("labs")) return { ok: false, why: "pro" };
      const was = labOn(a.args.lab);
      setLab(a.args.lab, a.args.on);
      return { ok: true, undo: () => setLab(a.args.lab, was) };
    }
    case "update_setting": {
      const { key: k, value } = a.args;
      if (k === "supersets" || k === "warmups" || k === "bigAlone" || k === "autoRest" || k === "keepAwake")
        s.setProfile({ training: { ...profile.training, [k]: value } });
      else s.setProfile({ [k]: value } as Partial<Profile>);
      return done();
    }
    case "log_weigh_in": {
      const unit = profile.unit === "lb" ? "lb" : "kg";
      const kg = toKg(a.args.weight, unit);
      if (!(kg >= 25 && kg <= 350)) return { ok: false, why: "notFound" };
      s.logBodyweight(kg, a.args.bodyFat);
      return { ok: true };
    }
    case "update_stats": {
      const patch: Partial<Profile> = {};
      if (a.args.goal) patch.goal = a.args.goal;
      if (a.args.experience) patch.experience = a.args.experience;
      if (a.args.sex) patch.sex = a.args.sex;
      if (a.args.age !== undefined) patch.birthYear = new Date(now).getFullYear() - a.args.age;
      if (a.args.heightCm !== undefined) {
        patch.heightCm = a.args.heightCm;
        patch.heightAt = now;
      }
      if (a.args.unit) patch.unit = a.args.unit;
      if (!Object.keys(patch).length) return { ok: false, why: "notFound" };
      s.setProfile(patch);
      return done();
    }
    case "start_workout":
      if (s.active) {
        nav("workout");
        return { ok: true };
      }
      if (!s.preview) return { ok: false, why: "notFound" };
      s.start();
      nav("workout");
      return { ok: true };
    case "log_set": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      // In the app, rest has no Log set: Skip rest first. Coach follows the same rule.
      if (s.active.restUntil && s.active.restUntil > now) return { ok: false, why: "busy" };
      if (stretching(s.active)) return { ok: false, why: "busy" };
      const unit = profile.unit === "lb" ? "lb" : "kg";
      const weight = a.args.weight !== undefined ? toKg(a.args.weight, unit) : s.active.weight;
      const reps = a.args.reps ?? s.active.reps;
      if (weight !== s.active.weight || reps !== s.active.reps) s.adjust(weight, reps);
      s.logSet();
      return { ok: true };
    }
    case "open_screen":
      nav(a.args.screen);
      return { ok: true };
    case "swap_exercise": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (stretching(s.active)) return { ok: false, why: "busy" };
      const to = resolveExercise(a.args.to);
      if (!to) return { ok: false, why: "notFound" };
      s.swap(to, !!a.args.avoid, !!a.args.taken);
      return { ok: true };
    }
    case "taken_swap": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (stretching(s.active)) return { ok: false, why: "busy" };
      if (!can("replan")) return { ok: false, why: "pro" };
      return s.takenSwap() ? { ok: true } : { ok: false, why: "notFound" };
    }
    case "short_on_time": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (stretching(s.active)) return { ok: false, why: "busy" };
      s.shortOnTime(a.args.minutes);
      return { ok: true };
    }
    case "later_exercise": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (stretching(s.active)) return { ok: false, why: "busy" };
      const item = s.active.plan.items[s.active.index];
      if (!item || setsDone(events, s.active.sessionId, item.exerciseId) > 0) return { ok: false, why: "notFound" };
      if (s.active.index >= s.active.plan.items.length - 1) return { ok: false, why: "notFound" };
      s.later();
      return { ok: true };
    }
    case "add_exercise": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (stretching(s.active)) return { ok: false, why: "busy" };
      const id = resolveExercise(a.args.exercise);
      if (!id) return { ok: false, why: "notFound" };
      s.addExercise(id);
      return { ok: true };
    }
    case "move_exercise": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (stretching(s.active)) return { ok: false, why: "busy" };
      const from = planIndex(a.args.exercise, s.active.index + 1);
      if (from < 0) return { ok: false, why: "notFound" };
      let to = s.active.plan.items.length - 1;
      if (a.args.before) {
        const before = planIndex(a.args.before, s.active.index + 1);
        if (before < 0) return { ok: false, why: "notFound" };
        to = before > from ? before - 1 : before;
      }
      if (to === from) return { ok: true };
      s.moveExercise(from, to);
      return { ok: true };
    }
    case "set_gym": {
      if (s.active) return { ok: false, why: "busy" };
      const want = a.args.name.trim().toLowerCase();
      const hit = s.gyms.find((g) => g.name.toLowerCase() === want) ?? s.gyms.find((g) => g.name.toLowerCase().includes(want));
      if (!hit) return { ok: false, why: "notFound" };
      s.setProfile({ activeGymId: hit.id });
      return done();
    }
    case "rate_pain": {
      const hit = activeInjuries(events, now).find((i) => i.part === a.args.part);
      if (!hit) return { ok: false, why: "notFound" };
      s.ratePain(hit.id, a.args.score, s.active ? { sessionId: s.active.sessionId } : undefined);
      return { ok: true };
    }
    case "set_injury_rule": {
      const hit = activeInjuries(events, now).find((i) => i.part === a.args.part);
      if (!hit) return { ok: false, why: "notFound" };
      const exerciseId = a.args.exercise ? resolveExercise(a.args.exercise) : undefined;
      if (a.args.exercise && !exerciseId) return { ok: false, why: "notFound" };
      s.setInjuryRule(hit.id, {
        exerciseId: exerciseId ?? undefined,
        action: a.args.action,
        ...(a.args.pct !== undefined ? { pct: a.args.pct } : {}),
        ...(a.args.action === "ok" || a.args.action === "light" ? { ack: true } : {}),
      });
      return { ok: true };
    }
    case "start_return": {
      const hit = activeInjuries(events, now).find((i) => i.part === a.args.part);
      if (!hit || !returnReady(hit, now)) return { ok: false, why: "notFound" };
      s.startReturn(hit.id);
      return { ok: true };
    }
    case "edit_routine": {
      const r = byName(
        (profile.routines ?? []).filter((x) => !x.rehab),
        a.args.name,
      );
      if (!r) return { ok: false, why: "notFound" };
      const items = a.args.items ? routineItems(a.args.items, events) : r.items;
      if (a.args.items && !items.length) return { ok: false, why: "notFound" };
      s.saveRoutine({ ...r, name: a.args.newName ?? r.name, items, updatedAt: now });
      if (a.args.items) saveRests(a.args.items);
      return done();
    }
    case "save_today_routine": {
      const plan = s.active?.plan ?? s.preview;
      if (!plan?.items.length) return { ok: false, why: "notFound" };
      const items: RoutineItem[] = plan.items.map((i) => ({
        exerciseId: i.exerciseId,
        sets: i.sets,
        ...(i.group ? { group: i.group } : {}),
      }));
      s.saveRoutine({ id: uid(), name: a.args.name, items, createdAt: now, updatedAt: now });
      return done();
    }
    case "star_exercise": {
      const id = resolveExercise(a.args.exercise);
      if (!id) return { ok: false, why: "notFound" };
      const want = a.args.on !== false;
      const on = isFavourite(profile, id);
      if (want !== on) s.setProfile({ training: toggleFavourite(profile.training, id) });
      return done();
    }
    case "mark_unavailable": {
      const id = resolveExercise(a.args.exercise);
      if (!id) return { ok: false, why: "notFound" };
      const current = s.active?.plan.items[s.active.index]?.exerciseId;
      if (s.active && current === id) {
        const gym = s.gyms.find((g) => g.id === profile.activeGymId) ?? s.gyms[0] ?? null;
        const next = alternatives(id, gym)[0];
        if (next) {
          s.swap(next.id, true);
          return { ok: true };
        }
      }
      return s.markUnavailable(id) ? { ok: true } : { ok: false, why: "notFound" };
    }
    case "rate_exercise": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (!betweenSets(s.active, now)) return { ok: false, why: "busy" };
      const exerciseId = s.active.askFeedback ?? s.active.plan.items[s.active.index]?.exerciseId;
      if (!exerciseId) return { ok: false, why: "notFound" };
      if (!s.active.askFeedback) useApp.setState({ active: { ...s.active, askFeedback: exerciseId } });
      useApp.getState().feedback(a.args.rating);
      return { ok: true };
    }
    case "rate_reps_left": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (!betweenSets(s.active, now)) return { ok: false, why: "busy" };
      const last = [...events].reverse().find((e) => e.type === "set" && e.sessionId === s.active!.sessionId && !e.tag);
      if (!last || last.type !== "set") return { ok: false, why: "notFound" };
      s.rateEffort(last.id, a.args.rir);
      return { ok: true };
    }
    case "add_exercise_note": {
      if (!s.active) return { ok: false, why: "noWorkout" };
      if (!betweenSets(s.active, now)) return { ok: false, why: "busy" };
      const id = a.args.exercise ? resolveExercise(a.args.exercise) : s.active.plan.items[s.active.index]?.exerciseId;
      if (!id) return { ok: false, why: "notFound" };
      s.addNote(id, a.args.text);
      return { ok: true };
    }
    case "lock_next_session": {
      if (a.args.clear) {
        s.setProfile({ nextCommit: undefined });
        return done();
      }
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const usual = (from: number) => nextStart(trainingDays(profile), profile.calendar?.time ?? "18:00", from);
      const at = nextPlanned(profile, tomorrow.getTime(), now, usual);
      if (at === null) return { ok: false, why: "notFound" };
      s.setProfile({ nextCommit: { at, setAt: now } });
      return done();
    }
    case "start_one_lift": {
      if (s.active) return { ok: false, why: "busy" };
      if (!s.startOneLift()) return { ok: false, why: "notFound" };
      nav("workout");
      return { ok: true };
    }
    case "fix_plateau": {
      if (!can("plateauDetective")) return { ok: false, why: "pro" };
      const found = findPlateaus(events, profile, now, profile.plateauFixes ?? []);
      const want = a.args.exercise ? resolveExercise(a.args.exercise) : found[0]?.exerciseId;
      const hit = found.find((p) => p.exerciseId === want) ?? (!a.args.exercise ? found[0] : undefined);
      if (!hit) return { ok: false, why: "notFound" };
      s.fixPlateau(hit, hit.fix);
      return done();
    }
    default:
      return { ok: false, why: "notFound" };
  }
}

function betweenSets(active: { restUntil: number | null; askFeedback: string | null }, now: number): boolean {
  return (!!active.restUntil && active.restUntil > now) || !!active.askFeedback;
}

function routineItems(
  items: { exercise: string; sets: number; reps?: number; repsTo?: number; group?: string; cue?: string }[],
  events: readonly { type: string; exercise?: { id: string } }[],
): RoutineItem[] {
  const own = new Set(events.flatMap((e) => (e.type === "customExercise" && e.exercise ? [e.exercise.id] : [])));
  return items
    .filter((i) => EXERCISE_BY_ID.has(i.exercise) || own.has(i.exercise))
    .map((i) => ({
      exerciseId: i.exercise,
      sets: i.sets,
      ...(i.reps ? { reps: i.reps, repsTo: i.repsTo ?? i.reps } : {}),
      ...(i.repsTo && !i.reps ? { repsTo: i.repsTo } : {}),
      ...(i.group ? { group: i.group } : {}),
      ...(i.cue ? { cue: i.cue } : {}),
    }));
}

function saveRests(items: { exercise: string; rest?: number }[]): void {
  const s = useApp.getState();
  let training = s.profile.training;
  let changed = false;
  for (const i of items) {
    if (!i.rest) continue;
    const id = resolveExercise(i.exercise) ?? i.exercise;
    training = withExercisePrefs(training, id, { rest: i.rest });
    changed = true;
  }
  if (changed) s.setProfile({ training });
}

/** Saves a public library routine by title, the same way the library screen does. */
export async function applyLibraryRoutine(title: string): Promise<ApplyResult> {
  const before = snapshot();
  try {
    const list = await browseLibrary({ q: title, goal: null, level: null, have: null, sort: "top" });
    const want = title.trim().toLowerCase();
    const hit = list.find((r) => r.title.toLowerCase() === want) ?? list.find((r) => r.title.toLowerCase().includes(want));
    if (!hit) return { ok: false, why: "notFound" };
    const shared = decodeRoutine(hit.code);
    if (!shared?.items.length) return { ok: false, why: "notFound" };
    const now = Date.now();
    useApp.getState().saveShared({
      id: uid(),
      name: shared.name || hit.title,
      items: shared.items,
      createdAt: now,
      updatedAt: now,
      ...(shared.parts ? { parts: shared.parts } : {}),
      ...(shared.rehab ? { rehab: true } : {}),
      ...(shared.rehabPart ? { rehabPart: shared.rehabPart } : {}),
      ...(shared.rehab && shared.perWeek ? { perWeek: shared.perWeek } : {}),
    });
    void noteSave(hit.id).catch(() => undefined);
    return { ok: true, undo: undoTo(before) };
  } catch {
    return { ok: false, why: "notFound" };
  }
}

/**
 * The lifter's answer to a card: apply it (or dismiss it). Records what happened (analytics: the tool and the answer,
 * never its arguments) and, in approve mode, offers Undo for a few seconds when the change can be put back.
 */
export async function decide(messageId: string, actionId: string, yes: boolean, nav: Nav): Promise<ApplyResult | null> {
  const msg = useCoachChat.getState().messages.find((m) => m.id === messageId);
  const a = msg?.actions?.find((x) => x.id === actionId);
  if (!a || a.state !== "pending") return null;
  const mark = (state: ActionState) => {
    setMessages((list) =>
      list.map((m) => (m.id !== messageId ? m : { ...m, actions: m.actions?.map((x) => (x.id === actionId ? { ...x, state } : x)) })),
    );
    syncActionState(messageId, actionId, state);
  };
  if (!yes || confirmMode(useApp.getState().profile.coachConfirm) === "deny") {
    mark("dismissed");
    track("feature", { name: "coach_ai_action", detail: `${a.tool}:dismissed` });
    return { ok: false, why: "deny" };
  }
  let r: ApplyResult;
  try {
    r =
      a.tool === "save_library_routine"
        ? await applyLibraryRoutine(String((a.args as { title?: string }).title ?? ""))
        : applyAction({ tool: a.tool, args: a.args } as CoachAction, nav);
  } catch {
    r = { ok: false, why: "notFound" };
  }
  mark(r.ok ? "applied" : "failed");
  track("feature", { name: "coach_ai_action", detail: `${a.tool}:${r.ok ? "applied" : "failed"}` });
  if (r.ok && r.undo) {
    const run = r.undo;
    useCoachChat.setState({
      undo: {
        label: a.why,
        // Visible time only: CoachAiChat pauses the timer while the app is backgrounded (gym app-switch).
        until: Date.now() + UNDO_MS,
        run: () => {
          run();
          mark("undone");
          useCoachChat.setState({ undo: null });
          track("feature", { name: "coach_ai_action", detail: `${a.tool}:undone` });
        },
      },
    });
  }
  return r;
}

// ---------- Settings ----------

export function setCoachConfirm(v: "ask" | "approve" | "deny"): void {
  useApp.getState().setProfile({ coachConfirm: v });
}

export function setCoachShare(k: keyof CoachShare, on: boolean): void {
  const p = useApp.getState().profile;
  useApp.getState().setProfile({ coachShare: { ...p.coachShare, [k]: on } });
}

/** How long Undo stays after an auto-applied change (visible time; the chat pauses it while hidden). */
export const UNDO_MS = 15_000;

/**
 * Clears Undo when its window ends. Counts only time the document is visible, so switching apps in the gym
 * doesn't burn the whole window before the lifter can tap Undo.
 */
export function armUndoClear(until: number, clear: () => void): () => void {
  let remaining = Math.max(0, until - Date.now());
  let deadline = Date.now() + remaining;
  let timer: number | undefined;
  const arm = () => {
    if (typeof document !== "undefined" && document.hidden) return;
    remaining = Math.max(0, deadline - Date.now());
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(clear, remaining);
  };
  const onVis = () => {
    if (document.hidden) {
      if (timer) window.clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, deadline - Date.now());
    } else {
      deadline = Date.now() + remaining;
      arm();
    }
  };
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVis);
  arm();
  return () => {
    if (timer) window.clearTimeout(timer);
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVis);
  };
}

/** The Pass's prices for the paywall (the stores' and Stripe's own prices win once they're live). */
export const PASS_PRICES = COACH_AI.passPrice;

/** A Stripe Checkout page for the Pass on the web, or null when it isn't on sale. */
export async function passCheckout(plan: "monthly" | "annual"): Promise<string | null> {
  try {
    const r = await api<{ url: string }>("/api/coach-ai/pass/", { token: token(), body: { plan } });
    return r.url;
  } catch {
    return null;
  }
}
