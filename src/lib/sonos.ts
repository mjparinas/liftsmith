"use client";

// Sonos (a lab, `labSonos`; Melvin, 2026-11-12: "I use sonos at home, would be cool to have the app adjust my
// music, switch songs, adjust volume"; docs/decisions/sonos.md). The lifter connects Sonos once in Connected
// apps (OAuth through our server, connect.ts; the tokens stay there), picks a speaker, and then:
// - the workout screen shows what's playing with previous, play or pause, next and volume − / +;
// - "Follow my workout" sets the set volume when a set starts, the rest volume when rest starts, can start a
//   Sonos favourite with the workout, and pauses when it ends.
// Every command goes phone → our server → Sonos's cloud Control API → the speaker, so it works on Android, iOS
// and the web alike and needs no native code. Nothing here runs on a timer except one timeout for the end of
// each rest, and a volume read every few seconds while the workout card is on screen, so a change made with
// the phone's buttons shows on the slider too (docs/decisions/battery.md, docs/decisions/sonos.md).
import { create } from "zustand";

import { api, AuthError, readAccount } from "./auth";
import type { SonosCommand, SonosGroup, SonosHeard, SonosNow, SonosState } from "./cloud";
import { refreshCloud, useCloud } from "./connections";
import { labOn } from "./labs";
import type { Active } from "./store/workout";
import { isVisible, onVisibility } from "./visibility";

export interface SonosPrefs {
  /** The chosen group's id; Sonos changes it when speakers are regrouped, so the name is kept to find it again. */
  group: string | null;
  groupName: string | null;
  /** Follow my workout: set and rest volumes, the start favourite and the pause at the end. */
  follow: boolean;
  setVolume: number;
  restVolume: number;
  /** A Sonos favourite to start with each workout; null keeps whatever is playing. */
  startFavourite: string | null;
  pauseAtEnd: boolean;
}

export const SONOS_DEFAULTS: SonosPrefs = {
  group: null,
  groupName: null,
  follow: true,
  setVolume: 40,
  restVolume: 25,
  startFavourite: null,
  pauseAtEnd: true,
};

// On this device only: the speakers are in one home, and a second phone may want its own.
const KEY = "ls.sonos";

function readPrefs(): SonosPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<SonosPrefs> | null;
    return { ...SONOS_DEFAULTS, ...(raw ?? {}) };
  } catch {
    return SONOS_DEFAULTS;
  }
}

interface SonosStore {
  prefs: SonosPrefs;
  state: SonosState | null;
  loading: boolean;
  /** "unlinked", "failed" or "offline" from the last call; null when it worked. */
  error: "unlinked" | "failed" | "offline" | null;
}

export const useSonos = create<SonosStore>(() => ({
  prefs: typeof window === "undefined" ? SONOS_DEFAULTS : readPrefs(),
  state: null,
  loading: false,
  error: null,
}));

export function setSonosPrefs(p: Partial<SonosPrefs>): void {
  const prefs = { ...useSonos.getState().prefs, ...p };
  // Rest is never louder than sets.
  prefs.setVolume = clampVol(prefs.setVolume);
  prefs.restVolume = Math.min(clampVol(prefs.restVolume), prefs.setVolume);
  useSonos.setState({ prefs });
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {}
}

export const clampVol = (v: number) => Math.round(Math.min(100, Math.max(0, Number.isFinite(v) ? v : 0)));

/** Lab on, signed in and Sonos connected. */
export function sonosOn(): boolean {
  return labOn("labSonos") && !!readAccount() && !!useCloud.getState().status?.linked.sonos;
}

/**
 * The group to use: the saved one if it still exists, else one with the same name (regrouped), else the one
 * playing, else the first. Exported for tests.
 */
export function pickGroup(groups: readonly SonosGroup[], prefs: Pick<SonosPrefs, "group" | "groupName">): SonosGroup | null {
  return (
    groups.find((g) => g.id === prefs.group) ??
    groups.find((g) => !!prefs.groupName && g.name === prefs.groupName) ??
    groups.find((g) => g.playing) ??
    groups[0] ??
    null
  );
}

function fail(e: unknown): SonosStore["error"] {
  if (e instanceof AuthError && e.message === "offline") return "offline";
  if (e instanceof AuthError && e.status === 409) {
    void refreshCloud();
    return "unlinked";
  }
  return "failed";
}

/** How long we wait for our own volume or mute to show up on Sonos before treating a different reading as the lifter. */
export const HEARD_HOLD_MS = 2500;
/** How often the workout card asks Sonos for the speaker's volume while it's on screen. */
export const VOLUME_POLL_MS = 2500;

let hold: { volume?: number; muted?: boolean; until: number } | null = null;
let dragging = false;
/** During a workout, the card says whether we're resting so an outside volume change can update set or rest volume. */
let restingNow: (() => boolean) | null = null;
let reading = false;

const watchResting = (): boolean | null => (restingNow ? restingNow() : null);

/** Clears the hold, drag and rest flags. Tests only. */
export function resetSonosHeard(): void {
  hold = null;
  dragging = false;
  restingNow = null;
}

/** The workout slider is being dragged: ignore Sonos readings until it stops, so the knob doesn't jump. */
export function sonosVolumeDrag(on: boolean): void {
  dragging = on;
}

function expectHeard(part: { volume?: number; muted?: boolean }, now = Date.now()): void {
  hold = { ...(hold && now < hold.until ? hold : {}), ...part, until: now + HEARD_HOLD_MS };
}

function holdBlocks(heard: SonosHeard, now = Date.now()): boolean {
  if (!hold) return false;
  if (now >= hold.until) {
    hold = null;
    return false;
  }
  const volOk = hold.volume === undefined || heard.volume === hold.volume;
  const muteOk = hold.muted === undefined || heard.muted === hold.muted;
  if (volOk && muteOk) {
    hold = null;
    return false;
  }
  return true;
}

/**
 * A volume or mute reading from Sonos: update the card, and if the lifter changed it on the phone (or in the
 * Sonos app), keep it as the set or rest volume the same way dragging the card's slider does. Exported for tests.
 */
export function applyHeard(heard: SonosHeard, resting: boolean | null, now = Date.now()): void {
  if (dragging) return;
  const { state, prefs } = useSonos.getState();
  const current = state?.now && state.now.group === prefs.group ? state.now : null;
  if (!current) return;
  if (holdBlocks(heard, now)) return;
  const volumeChanged = heard.volume !== current.volume;
  const mutedChanged = heard.muted !== current.muted;
  if (!volumeChanged && !mutedChanged) return;
  useSonos.setState({ state: { ...state!, now: { ...current, volume: heard.volume, muted: heard.muted } } });
  if (resting !== null && volumeChanged && heard.volume !== null) {
    const keep = followVolume(prefs, resting, heard.volume);
    if (keep) setSonosPrefs(keep);
  }
}

/** Reads the speakers, favourites and what the chosen one is playing. */
export async function refreshSonos(): Promise<void> {
  const account = readAccount();
  if (!account) return;
  reading = true;
  useSonos.setState({ loading: true });
  try {
    const { prefs } = useSonos.getState();
    const ask = (g: string | null) =>
      api<SonosState>(`/api/connect/sonos/player/${g ? `?group=${encodeURIComponent(g)}` : ""}`, { token: account.token });
    let state = await ask(prefs.group);
    const g = pickGroup(state.groups, prefs);
    if (g && g.id !== prefs.group) {
      setSonosPrefs({ group: g.id, groupName: g.name });
      state = await ask(g.id);
    }
    const prev = useSonos.getState().state?.now ?? null;
    let now = state.now;
    if (now) {
      const heard = { volume: now.volume, muted: now.muted };
      if (dragging || holdBlocks(heard)) {
        const cur = useSonos.getState().state?.now;
        if (cur && cur.group === now.group) now = { ...now, volume: cur.volume, muted: cur.muted };
      }
    }
    useSonos.setState({ state: now === state.now ? state : { ...state, now }, error: null });
    if (
      now &&
      prev &&
      prev.group === now.group &&
      watchResting() !== null &&
      !dragging &&
      now.volume !== null &&
      now.volume !== prev.volume
    ) {
      const keep = followVolume(useSonos.getState().prefs, watchResting()!, now.volume);
      if (keep) setSonosPrefs(keep);
    }
  } catch (e) {
    useSonos.setState({ error: fail(e) });
  } finally {
    reading = false;
    useSonos.setState({ loading: false });
  }
}

/** Reads just the chosen group's volume and mute. Used while the workout card is on screen. */
export async function refreshSonosVolume(): Promise<void> {
  const account = readAccount();
  const { prefs, state } = useSonos.getState();
  if (!account || !prefs.group || reading || dragging) return;
  if (!state?.now || state.now.group !== prefs.group) return;
  try {
    const heard = await api<SonosHeard>(`/api/connect/sonos/player/?group=${encodeURIComponent(prefs.group)}&live=1`, {
      token: account.token,
    });
    applyHeard(heard, watchResting());
  } catch (e) {
    if (e instanceof AuthError && e.status === 410) {
      await refreshSonos();
      return;
    }
    if (e instanceof AuthError && (e.status === 409 || e.message === "offline")) useSonos.setState({ error: fail(e) });
  }
}

/**
 * While the workout's Sonos card is on screen, read the speaker's volume every few seconds so a change made
 * with the phone's buttons, Control Center or the Sonos app shows on the card. Stops when the app is hidden
 * ([Battery](docs/decisions/battery.md)). Returns the unsubscribe.
 */
export function watchSonosVolume(resting: () => boolean): () => void {
  let timer: ReturnType<typeof setInterval> | undefined;
  restingNow = resting;
  const tick = () => {
    if (!isVisible() || !sonosOn()) return;
    void refreshSonosVolume();
  };
  const arm = (visible: boolean) => {
    clearInterval(timer);
    timer = undefined;
    if (!visible) return;
    timer = setInterval(tick, VOLUME_POLL_MS);
  };
  const off = onVisibility(arm);
  arm(isVisible());
  return () => {
    off();
    clearInterval(timer);
    restingNow = null;
  };
}

/** What a command changes on screen straight away, before Sonos confirms. Exported for tests. */
export function optimistic(now: SonosNow, c: SonosCommand): SonosNow {
  switch (c.do) {
    case "play":
    case "favourite":
      return { ...now, playing: true };
    case "pause":
      return { ...now, playing: false };
    case "volume":
      return now.volume === null ? now : { ...now, volume: clampVol(c.level) };
    case "nudge":
      return now.volume === null ? now : { ...now, volume: clampVol(now.volume + c.delta) };
    case "mute":
      return { ...now, muted: c.muted };
    case "next":
    case "previous":
      return now;
  }
}

let after: ReturnType<typeof setTimeout> | undefined;

/** Sends one command to the chosen speaker. A regrouped speaker is found again and the command retried once. */
export async function sonosSend(c: SonosCommand, retry = true): Promise<boolean> {
  const account = readAccount();
  const { prefs, state } = useSonos.getState();
  if (!account || !prefs.group) return false;
  if (state?.now && state.now.group === prefs.group) {
    const next = optimistic(state.now, c);
    useSonos.setState({ state: { ...state, now: next } });
    if (c.do === "volume" && next.volume !== null) expectHeard({ volume: next.volume });
    if (c.do === "nudge" && next.volume !== null) expectHeard({ volume: next.volume });
    if (c.do === "mute") expectHeard({ muted: c.muted });
  }
  try {
    await api("/api/connect/sonos/player/", { token: account.token, body: { group: prefs.group, command: c } });
    useSonos.setState({ error: null });
    // A new track or favourite takes a moment to show its name; play/pause confirm so Today and the next
    // workout don't keep a stale "playing" after Follow my workout pauses at the end.
    if (c.do === "next" || c.do === "previous" || c.do === "favourite" || c.do === "play" || c.do === "pause") {
      clearTimeout(after);
      after = setTimeout(() => void refreshSonos(), c.do === "play" || c.do === "pause" ? 400 : 1200);
    }
    return true;
  } catch (e) {
    if (retry && e instanceof AuthError && e.status === 410) {
      await refreshSonos();
      return useSonos.getState().prefs.group !== prefs.group ? sonosSend(c, false) : false;
    }
    useSonos.setState({ error: fail(e) });
    return false;
  }
}

/**
 * The volume moved by hand on the workout card while Follow my workout is on: what it becomes for the rest of the
 * workout and the next ones (Melvin, 2026-11-19: "if I increase the volume, the set volume should be increased to
 * match"). During a set it's the set volume, during rest the rest volume, so the next switch between them doesn't
 * undo it. Rest is never louder than sets, so a rest volume above the set volume lifts the set volume with it (and
 * a set volume below the rest volume brings rest down, in setSonosPrefs). Null when nothing should be saved.
 * Pure, exported for tests.
 */
export function followVolume(prefs: SonosPrefs, resting: boolean, level: number): Partial<SonosPrefs> | null {
  if (!prefs.follow) return null;
  const v = clampVol(level);
  if (!resting) return v === prefs.setVolume ? null : { setVolume: v };
  if (v === prefs.restVolume) return null;
  return v > prefs.setVolume ? { restVolume: v, setVolume: v } : { restVolume: v };
}

/** The speaker button: mutes, or unmutes back to the volume it was at (Sonos keeps it while muted). */
export function sonosMute(muted: boolean): Promise<boolean> {
  return sonosSend({ do: "mute", muted });
}

// --- Follow my workout ---

/** A workout that started this long ago or less is new (not one coming back from storage on a reload). */
const FRESH_MS = 60_000;

const resting = (a: Active | null, now: number) => !!a?.restUntil && a.restUntil > now;

/**
 * The commands one change to the workout calls for. Pure, so the rules are tested: a new workout starts the
 * favourite (or plays) at the set volume; rest starting turns it down; rest ended early turns it back up;
 * the end of the workout pauses. The natural end of rest is a timer (`followWorkout`).
 */
export function musicSteps(prev: Active | null, next: Active | null, prefs: SonosPrefs, now: number): SonosCommand[] {
  if (!prefs.follow) return [];
  if (!prev && next) {
    if (now - next.startedAt > FRESH_MS) return [];
    return [
      prefs.startFavourite ? { do: "favourite", id: prefs.startFavourite } : { do: "play" },
      { do: "volume", level: prefs.setVolume },
    ];
  }
  if (prev && !next) return prefs.pauseAtEnd ? [{ do: "pause" }] : [];
  if (!prev || !next || prev.sessionId !== next.sessionId) return [];
  const was = resting(prev, now);
  const is = resting(next, now);
  if (!was && is) return [{ do: "volume", level: prefs.restVolume }];
  if (was && !is) return [{ do: "volume", level: prefs.setVolume }];
  return [];
}

type Store = {
  getState(): { active: Active | null };
  subscribe(l: (s: { active: Active | null }, p: { active: Active | null }) => void): () => void;
};

/** Watches the workout and moves the music with it while Sonos is on. Returns the unsubscribe. */
export function followWorkout(store: Store, clock: () => number = Date.now): () => void {
  let restEnd: ReturnType<typeof setTimeout> | undefined;
  const send = async (steps: SonosCommand[]) => {
    for (const c of steps) await sonosSend(c);
  };
  const armRest = (a: Active | null) => {
    clearTimeout(restEnd);
    restEnd = undefined;
    const until = a?.restUntil;
    if (!until || until <= clock()) return;
    restEnd = setTimeout(() => {
      restEnd = undefined;
      const cur = store.getState().active;
      const { prefs } = useSonos.getState();
      // Still the same rest, now run out: the set is about to start.
      if (cur?.restUntil === until && prefs.follow && sonosOn()) void sonosSend({ do: "volume", level: prefs.setVolume });
    }, until - clock());
  };
  const off = store.subscribe((s, p) => {
    if (s.active === p.active) return;
    if (s.active?.restUntil !== p.active?.restUntil || !s.active) armRest(s.active);
    if (!sonosOn()) return;
    const steps = musicSteps(p.active, s.active, useSonos.getState().prefs, clock());
    if (steps.length) void send(steps);
  });
  return () => {
    off();
    clearTimeout(restEnd);
  };
}
