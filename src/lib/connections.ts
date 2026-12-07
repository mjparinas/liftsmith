"use client";

// Connected apps (Settings › Connected apps, Connections.tsx; docs/decisions/connected-apps.md).
// - Health Connect / Apple Health: health.ts, on the device.
// - Strava, Garmin Connect, Oura, Whoop, Withings, Polar and Concept2: through our server (src/server/connect.ts),
//   which keeps the OAuth tokens, so they need a Liftsmith account. Strava gets each finished workout (an outbox
//   here, so a workout finished offline goes up later); Garmin, Oura, Whoop, Withings and Polar readings come in
//   as health events and weigh-ins, like Health's; Concept2 and Garmin sessions come in as cardio workouts.
import { create } from "zustand";

import { api, AuthError, platform, readAccount } from "./auth";
import {
  CARDIO,
  CLOUD,
  CLOUD_NAME,
  localIso,
  READS,
  type CardioCloud,
  type Cloud,
  type CloudCardio,
  type CloudReading,
  type CloudStatus,
  type CloudWorkout,
} from "./cloud";
import { can } from "./entitlements";
import { exerciseName } from "./game";
import { t } from "./i18n";
import { haptic, isNative } from "./juice";
import { track } from "./net";
import { useApp } from "./store";
import type { AppEvent, Unit } from "./types";
import { fmtNum, fromKg } from "./units";

export { CLOUD_NAME } from "./cloud";

// --- Opening links outside the app ---

/**
 * Opens a page outside the app. In the Android and iOS apps a top-level navigation to another site is handed
 * to the phone (Capacitor opens the browser, or the app that handles the link); on the web it's a new tab, or
 * this tab for a sign-in page that comes back here.
 */
export function openOutside(url: string, sameTab = false): void {
  if (isNative() || sameTab) location.assign(url);
  else window.open(url, "_blank", "noopener");
}

// --- Cloud services: status, connect, disconnect ---

interface CloudState {
  status: CloudStatus | null;
  busy: Cloud | null;
  error: string | null;
  /** Last time each service sent readings in, on this device; `<service>Cardio` for sessions. */
  pulled: Partial<Record<Cloud | `${Exclude<CardioCloud, "concept2">}Cardio`, number>>;
  /** A service that just came back connected, and what its first pull brought in ("Oura connected · 14 nights of
   *  sleep in"), until the screen is left or it's disconnected. Never stored. */
  fresh: Partial<Record<Cloud, string>>;
}

const PULLED_KEY = "ls.cloud.pulled";
// The last status, so a workout finished offline still knows Strava is connected.
const STATUS_KEY = "ls.cloud.status";
function readJson<T>(key: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T | null) ?? fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key: string, v: unknown): void {
  try {
    if (v === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(v));
  } catch {}
}

export const useCloud = create<CloudState>(() => ({
  status: typeof window === "undefined" ? null : readJson<CloudStatus | null>(STATUS_KEY, null),
  busy: null,
  error: null,
  pulled: typeof window === "undefined" ? {} : readJson<CloudState["pulled"]>(PULLED_KEY, {}),
  fresh: {},
}));

useCloud.subscribe((s, prev) => {
  if (s.status !== prev.status) writeJson(STATUS_KEY, s.status);
});

const linked = (p: Cloud) => !!useCloud.getState().status?.linked[p];

/** What a first pull brought in, counted from what the service sent. */
export interface Arrived {
  nights: number;
  weighIns: number;
  /** Days with any other reading (HRV, resting heart rate, steps...). */
  days: number;
  sessions: number;
}

export const noneArrived = (): Arrived => ({ nights: 0, weighIns: 0, days: 0, sessions: 0 });

/** Adds a pull's readings to the count: nights of sleep, weigh-ins, and other days, each day once. */
export function countReadings(a: Arrived, readings: readonly CloudReading[]): void {
  const nights = new Set<string>();
  const weighs = new Set<string>();
  const days = new Set<string>();
  for (const r of readings) {
    if (r.metric === "sleep") nights.add(r.day);
    else if (r.metric === "weight") weighs.add(r.day);
    else if (r.metric !== "bodyFat") days.add(r.day);
  }
  a.nights += nights.size;
  a.weighIns += weighs.size;
  a.days += days.size;
}

/** "Oura connected · 14 nights of sleep in": the most telling thing that arrived, or just "Oura connected". */
export function arrivedLine(p: Cloud, a: Arrived | null): string {
  const service = CLOUD_NAME[p];
  if (!a) return t("dls.conn.connected", { service });
  if (a.nights) return t("dls.conn.nights", { service, count: a.nights });
  if (a.weighIns) return t("dls.conn.weighIns", { service, count: a.weighIns });
  if (a.sessions) return t("dls.conn.sessions", { service, count: a.sessions });
  if (a.days) return t("dls.conn.days", { service, count: a.days });
  return t("dls.conn.connected", { service });
}

const welcoming = new Set<Cloud>();

/** A service just linked (back from its own page): a success buzz, then the first pull straight away, and say what came in. */
async function welcome(p: Cloud): Promise<void> {
  if (welcoming.has(p)) return;
  welcoming.add(p);
  haptic("success");
  const sends = (READS as readonly string[]).includes(p) || (CARDIO as readonly string[]).includes(p);
  const line = (a: Arrived | null) => useCloud.setState({ fresh: { ...useCloud.getState().fresh, [p]: arrivedLine(p, a) } });
  line(null);
  try {
    if (sends && can("cloudConnections")) {
      const a = noneArrived();
      await pullCloud(true, Date.now(), p, a);
      line(a);
    }
  } finally {
    welcoming.delete(p);
  }
}

/** Services linked now that weren't before. Nothing on the first status this device has seen (it can't tell). */
export function newlyLinked(before: CloudStatus | null, after: CloudStatus): Cloud[] {
  if (!before) return [];
  return CLOUD.filter((p) => !!after.linked[p] && !before.linked[p]);
}

export async function refreshCloud(): Promise<void> {
  const account = readAccount();
  if (!account) return useCloud.setState({ status: null });
  try {
    const before = useCloud.getState().status;
    const status = await track(api<CloudStatus>("/api/connect/", { token: account.token }));
    useCloud.setState({ status });
    for (const p of newlyLinked(before, status)) void welcome(p);
  } catch (e) {
    // Offline, or the server isn't set up: keep what we knew.
    if (e instanceof AuthError && e.status === 401) useCloud.setState({ status: null });
  }
}

function errorText(e: unknown): string {
  if (e instanceof AuthError && e.message === "offline") return t("conn.offline");
  if (e instanceof AuthError && (e.status === 503 || e.message === "notReady")) return t("conn.notReady");
  return t("conn.failed");
}

/** Opens the service's own page to allow Liftsmith. The lifter comes back to Connected apps. */
export async function connectCloud(p: Cloud): Promise<void> {
  const account = readAccount();
  // The cloud connections are Pro (Melvin, 2026-11-12): Connections.tsx sends free lifters to the paywall instead.
  if (!account || !can("cloudConnections")) return;
  useCloud.setState({ busy: p, error: null });
  try {
    const { url } = await api<{ url: string }>(`/api/connect/${p}/`, { token: account.token, body: { platform: platform() } });
    openOutside(url, true);
  } catch (e) {
    useCloud.setState({ error: errorText(e) });
  } finally {
    useCloud.setState({ busy: null });
  }
}

export async function disconnectCloud(p: Cloud): Promise<void> {
  const account = readAccount();
  if (!account) return;
  useCloud.setState({ busy: p, error: null });
  try {
    await api(`/api/connect/${p}/`, { token: account.token, method: "DELETE" });
    if (p === "strava") writeOutbox([]);
    const fresh = { ...useCloud.getState().fresh };
    delete fresh[p];
    useCloud.setState({ fresh });
    await refreshCloud();
  } catch (e) {
    useCloud.setState({ error: errorText(e) });
  } finally {
    useCloud.setState({ busy: null });
  }
}

// --- Garmin, Oura, Whoop, Withings and Polar: readings in; Concept2 and Garmin: sessions in ---

/**
 * Pulls the last 45 days from each connected service that sends readings, and Concept2 and Garmin sessions. Returns how
 * many were new. `only` pulls one service (its first pull after connecting), and `arrived` counts what it sent.
 */
export async function pullCloud(force = false, now = Date.now(), only?: Cloud, arrived?: Arrived): Promise<number> {
  const account = readAccount();
  // Without Pro a connection stays linked but pauses; it picks up the missed days (45 back) when Pro returns.
  if (!account || !can("cloudConnections")) return 0;
  let added = 0;
  for (const p of READS) {
    if (!linked(p) || (only && p !== only)) continue;
    // Every three hours is plenty: both services score a night once.
    if (!force && now - (useCloud.getState().pulled[p] ?? 0) < 3 * 3_600_000) continue;
    try {
      const tz = -new Date(now).getTimezoneOffset();
      const r = await track(api<{ readings: CloudReading[] }>(`/api/connect/${p}/daily/?days=45&tz=${tz}`, { token: account.token }));
      added += useApp.getState().importCloudReadings(p, r.readings);
      if (arrived) countReadings(arrived, r.readings);
      const pulled = { ...useCloud.getState().pulled, [p]: now };
      useCloud.setState({ pulled });
      writeJson(PULLED_KEY, pulled);
    } catch (e) {
      // 409: the lifter removed Liftsmith at the service's end. Show it as not connected.
      if (e instanceof AuthError && e.status === 409) await refreshCloud();
    }
  }
  for (const p of CARDIO) {
    // Concept2 sends only sessions, so its sync time is its own; Garmin's sessions keep a time of their own.
    const key = p === "concept2" ? p : (`${p}Cardio` as const);
    if (!linked(p) || (only && p !== only) || (!force && now - (useCloud.getState().pulled[key] ?? 0) < 3 * 3_600_000)) continue;
    try {
      const tz = -new Date(now).getTimezoneOffset();
      // The first pull brings the last year of sessions (Garmin keeps 90 days); later ones the last 30 days.
      const days = useCloud.getState().pulled[key] ? 30 : 365;
      const r = await track(api<{ sessions: CloudCardio[] }>(`/api/connect/${p}/results/?days=${days}&tz=${tz}`, { token: account.token }));
      added += useApp.getState().importCloudCardio(r.sessions, now, p);
      if (arrived) arrived.sessions += r.sessions.length;
      const pulled = { ...useCloud.getState().pulled, [key]: now };
      useCloud.setState({ pulled });
      writeJson(PULLED_KEY, pulled);
    } catch (e) {
      if (e instanceof AuthError && e.status === 409) await refreshCloud();
    }
  }
  return added;
}

// --- Strava: finished workouts out ---

/** A finished workout as a Strava activity: a name, and the sets, one line per exercise. Exported for tests. */
export function stravaWorkout(events: readonly AppEvent[], sessionId: string, unit: Unit): CloudWorkout | null {
  const start = events.find((e) => e.type === "sessionStart" && e.sessionId === sessionId);
  const end = events.find((e) => e.type === "sessionEnd" && e.sessionId === sessionId);
  if (!start || !end || end.type !== "sessionEnd") return null;
  const byEx = new Map<string, string[]>();
  let total = 0;
  for (const e of events) {
    if (e.type !== "set" || e.sessionId !== sessionId) continue;
    total += 1;
    const w = e.weight > 0 ? t("conn.strava.set", { weight: fmtNum(fromKg(e.weight, unit)), unit, reps: e.reps }) : String(e.reps);
    byEx.set(e.exerciseId, [...(byEx.get(e.exerciseId) ?? []), w]);
  }
  if (!total) return null;
  const lines = [...byEx.entries()].map(([id, sets]) => t("conn.strava.line", { name: exerciseName(id), sets: sets.join(", ") }));
  return {
    sessionId,
    name: t("conn.strava.title"),
    description: [...lines, "", t("conn.strava.footer")].join("\n"),
    startLocal: localIso(start.at),
    seconds: Math.max(60, Math.round(end.seconds)),
  };
}

const OUT_KEY = "ls.strava.out";

function readOutbox(): CloudWorkout[] {
  try {
    const v = JSON.parse(localStorage.getItem(OUT_KEY) ?? "[]") as unknown;
    return Array.isArray(v) ? (v as CloudWorkout[]) : [];
  } catch {
    return [];
  }
}

function writeOutbox(list: CloudWorkout[]): void {
  try {
    localStorage.setItem(OUT_KEY, JSON.stringify(list.slice(-50)));
  } catch {}
}

/** Called when a workout ends: queues it for Strava when Strava is connected and posting is on, then sends. */
export function queueStrava(sessionId: string): void {
  const { events, profile } = useApp.getState();
  if (!readAccount() || !can("cloudConnections") || !linked("strava") || profile.connections?.stravaPost === false) return;
  const w = stravaWorkout(events, sessionId, profile.unit);
  if (!w) return;
  writeOutbox([...readOutbox().filter((x) => x.sessionId !== w.sessionId), w]);
  void flushStrava();
}

let flushing: Promise<void> | null = null;

/** Sends waiting workouts. A failure keeps them for next time; "unlinked" drops them (Strava was removed). */
export function flushStrava(): Promise<void> {
  flushing ??= (async () => {
    const account = readAccount();
    if (!account) return;
    for (const w of readOutbox()) {
      try {
        await api("/api/connect/strava/upload/", { token: account.token, body: w });
        writeOutbox(readOutbox().filter((x) => x.sessionId !== w.sessionId));
      } catch (e) {
        if (e instanceof AuthError && (e.status === 409 || e.status === 400)) {
          writeOutbox(readOutbox().filter((x) => x.sessionId !== w.sessionId));
          if (e.status === 409) await refreshCloud();
        } else break; // Offline or Strava is down: try again later.
      }
    }
  })().finally(() => {
    flushing = null;
  });
  return flushing;
}

export const stravaWaiting = () => readOutbox().length;

/** Keeps connected services fresh while the app runs: on start and each time it comes to the front. */
export function startConnections(): () => void {
  const tick = async () => {
    await refreshCloud();
    await pullCloud();
    await flushStrava();
  };
  void tick();
  const visible = () => {
    if (document.visibilityState === "visible") void tick();
  };
  document.addEventListener("visibilitychange", visible);
  window.addEventListener("online", visible);
  return () => {
    document.removeEventListener("visibilitychange", visible);
    window.removeEventListener("online", visible);
  };
}
