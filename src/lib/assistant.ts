"use client";

// AI assistants connected to the lifter's account (docs/decisions/ai-assistant.md): the consent screen's requests,
// Settings › Connected apps' list and Disconnect, and today's plan, which the app sends while one is connected (the
// server can't rebuild it: it needs the gym, recovery and settings this device plans with). The plan goes with each
// line's reason, marked where a reason touches injuries; reasons that would name pregnancy or the cycle never leave.
import { api, readAccount } from "./auth";
import { EXERCISE_BY_ID } from "./exercises";
import type { Plan } from "./generator";
import { track } from "./net";
import { useApp } from "./store";
import { weightIn } from "./unitMath";
import { callWhy, itemWhy, itemWhyWithoutLoad, pairWhy, sharedLoadNote, whyContext } from "./why";

export type Scope = "training" | "body" | "recovery" | "injuries" | "food";

export interface ConsentInfo {
  name: string;
  site: string;
  redirect: string;
  existing: Scope[] | null;
  pro: boolean;
  minor: boolean;
  full: boolean;
}

export interface LinkInfo {
  id: string;
  name: string;
  host: string;
  scopes: Scope[];
  createdAt: number;
  lastUsed: number | null;
}

/** The address a lifter adds to their assistant. */
export const MCP_URL = "https://www.getliftsmith.com/api/mcp/";

const token = () => readAccount()?.token;

export function consentInfo(id: string): Promise<ConsentInfo> {
  return api<ConsentInfo>(`/api/assistant/consent/?id=${encodeURIComponent(id)}`, { token: token() });
}

/** Allow (with the opt-ins) or Deny: answers where to send the browser, back to the assistant. */
export function decide(id: string, allow: boolean, opt: Partial<Record<"body" | "recovery" | "injuries" | "food", boolean>> = {}) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return api<{ redirect: string }>("/api/assistant/consent/", { token: token(), body: { id, allow, ...opt, tz } });
}

export async function assistantLinks(): Promise<LinkInfo[]> {
  return (await track(api<{ links: LinkInfo[] }>("/api/assistant/links/", { token: token() }))).links;
}

export async function disconnectAssistant(id: string): Promise<void> {
  await api(`/api/assistant/links/?id=${encodeURIComponent(id)}`, { method: "DELETE", token: token() });
}

// ---------- Today's plan ----------

const PLAN_KEY = "liftsmith.assistant.plan";

const localDay = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Today's plan as Today shows it, in the lifter's unit, for the server (assistantPlan.ts cleanPlan reads it). */
export function planSnapshot(now = Date.now()): Record<string, unknown> | null {
  const s = useApp.getState();
  const plan: Plan | null = s.active?.plan ?? s.preview;
  if (!plan) return null;
  const { profile, events, readiness, callOverride, stats } = s;
  const unit = profile.unit === "lb" ? "lb" : "kg";
  const ctx = whyContext(plan, events, profile, now);
  const whys = plan.items.map((it, i) => itemWhy(it, ctx, pairWhy(plan.items, i)));
  // The note every exercise shares is one item's reason too: a lightened-for-pregnancy one never leaves the phone.
  const shared = plan.items.some((it) => it.mode) ? "" : sharedLoadNote(whys);
  // Superset letters in order of first appearance, as the workout screen labels them.
  const letters = new Map<string, string>();
  for (const it of plan.items) if (it.group && !letters.has(it.group)) letters.set(it.group, String.fromCharCode(65 + letters.size));
  // The call's reason names readiness signals, and the cycle is one of them for lifters who track it: then it stays here.
  const keepCall = !!profile.cycle?.enabled || !!profile.pregnancy;
  const call = callOverride ?? plan.call;
  const source = plan.rehab
    ? "rehab"
    : profile.planSource?.kind === "coachProgram"
      ? "coach"
      : plan.routineId
        ? "routine"
        : plan.program
          ? "program"
          : "adaptive";
  const last = stats.sessions[0];
  return {
    source,
    ...(plan.program?.dayName ? { title: plan.program.dayName } : {}),
    unit,
    minutes: plan.minutes,
    estMinutes: plan.estMinutes,
    call,
    ...(readiness && !keepCall ? { callWhy: callWhy(readiness, call, plan.week.deload) } : {}),
    week: {
      week: plan.week.week + 1,
      weeks: plan.week.length,
      deload: plan.week.deload,
      repsInReserve: plan.week.rir,
      label: plan.week.label,
    },
    challenge: plan.challenge,
    trainedToday: !!last && localDay(last.start) === localDay(now),
    ...(shared ? { sharedNote: shared } : {}),
    items: plan.items.slice(0, 30).map((it, i) => {
      // Lighter for pregnancy or after birth (`mode`): the reason would say so, and that never leaves the phone.
      // A note every exercise shares is said once (sharedNote), as on Today.
      const why = it.mode ? undefined : (shared ? itemWhyWithoutLoad(whys[i]!) : whys[i]!.short) || undefined;
      return {
        exercise: EXERCISE_BY_ID.get(it.exerciseId)?.name ?? it.exerciseId,
        sets: it.sets,
        reps: it.target.reps,
        weight: weightIn(it.target.weight, unit),
        restSec: it.restSec,
        ...(it.group ? { superset: letters.get(it.group) } : {}),
        ...(it.warmup?.length ? { warmupSets: it.warmup.length } : {}),
        ...(why ? { why } : {}),
        ...(it.injuryPct !== undefined ? { injury: true } : {}),
      };
    }),
  };
}

/**
 * Sends today's plan when an assistant is connected (sync says so) and it changed since the last send. Quiet on
 * failure: the next sync tries again.
 */
export async function pushAssistantPlan(now = Date.now()): Promise<void> {
  const account = readAccount();
  if (!account) return;
  const body = {
    day: localDay(now),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    plan: planSnapshot(now),
  };
  const key = JSON.stringify(body);
  try {
    if (localStorage.getItem(PLAN_KEY) === key) return;
  } catch {
    // No storage: send it.
  }
  try {
    await api("/api/assistant/plan/", { token: account.token, body });
    try {
      localStorage.setItem(PLAN_KEY, key);
    } catch {
      // Sent again next time.
    }
  } catch {
    // Offline or the server didn't answer: the next sync sends it.
  }
}
