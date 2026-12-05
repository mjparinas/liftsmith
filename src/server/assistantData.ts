// What a connected AI assistant may read of a lifter's own synced data, and how it's read (docs/decisions/ai-assistant.md).
// Everything goes through `shareable`, one allow-list by event type and the link's scopes:
// - always (training): sets, workouts, notes on them, feedback, swaps, warm-ups, stretches, custom exercise names, and
//   body weight without body fat;
// - "body": body fat on weigh-ins and tape measurements;
// - "recovery": sleep, HRV, resting heart rate, breathing rate, steps and VO2 max readings, and the pre-workout check-in;
// - "injuries": injuries, their rules, healing, graded returns and pain ratings;
// - never: food (calories and macros), cycle logs, TDEE snapshots, gym check-ins with friends, workouts from other
//   apps, 30-day challenge days and anything not named here. A new event type stays out until it's added on purpose.
// The profile goes through `assistantProfile`, which drops pregnancy and cycle settings and the name.
// Numbers come from the app's own functions (one source per number, AGENTS.md), run in the lifter's time zone and
// with their first day of the week (`inZone`), so a week here is the same week as on their phone.
import { defaultProfile } from "@/lib/defaults";
import { setWeekStart, weekStartDay } from "@/lib/derive";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import type { AppEvent, Profile } from "@/lib/types";

import type { Scope } from "./assistantAuth";
import { query } from "./db";

const RECOVERY_METRICS = new Set(["sleep", "hrv", "restingHr", "breathing", "steps", "vo2max"]);
const TRAINING_TYPES = new Set([
  "set",
  "sessionStart",
  "sessionEnd",
  "sessionNote",
  "note",
  "feedback",
  "swap",
  "warmup",
  "effort",
  "stretch",
  "customExercise",
]);
const INJURY_TYPES = new Set(["injury", "injuryRule", "injuryHealed", "pain", "injuryReturn"]);

/** A copy without some keys. */
function without(o: Record<string, unknown>, ...keys: string[]): Record<string, unknown> {
  const copy = { ...o };
  for (const k of keys) delete copy[k];
  return copy;
}

/** The event as the assistant may see it under these scopes, or null when it may not see it at all. */
export function shareable(e: unknown, scopes: readonly Scope[]): AppEvent | null {
  if (!e || typeof e !== "object") return null;
  const ev = e as Record<string, unknown>;
  const type = ev.type;
  if (typeof type !== "string" || typeof ev.id !== "string" || typeof ev.at !== "number") return null;
  // A set done lighter for an injury says so (injuryPct): without the injuries scope it's a plain set.
  if (type === "set" && ev.injuryPct !== undefined && !scopes.includes("injuries")) {
    return without(ev, "injuryPct") as unknown as AppEvent;
  }
  if (TRAINING_TYPES.has(type)) return ev as unknown as AppEvent;
  if (type === "bodyweight") {
    if (scopes.includes("body")) return ev as unknown as AppEvent;
    return without(ev, "bodyFat") as unknown as AppEvent;
  }
  if (type === "measure") return scopes.includes("body") ? (ev as unknown as AppEvent) : null;
  if (type === "health") return scopes.includes("recovery") && RECOVERY_METRICS.has(String(ev.metric)) ? (ev as unknown as AppEvent) : null;
  if (type === "feel") return scopes.includes("recovery") ? (ev as unknown as AppEvent) : null;
  if (INJURY_TYPES.has(type)) return scopes.includes("injuries") ? (ev as unknown as AppEvent) : null;
  return null;
}

/** The lifter's settings the numbers need, without what an assistant never gets. */
export function assistantProfile(raw: unknown, now: number): Profile {
  const base = defaultProfile(now);
  if (!raw || typeof raw !== "object") return base;
  const rest = without(raw as Record<string, unknown>, "pregnancy", "cycle", "name");
  return { ...base, ...(rest as Partial<Profile>), name: "" };
}

export interface Lifter {
  profile: Profile;
  unit: "kg" | "lb";
  /** IANA zone from the phone or browser (assistant_plans), else UTC. */
  tz: string;
  /** 1 Monday, 0 Sunday (Settings › Workout preferences). */
  weekStart: 0 | 1;
}

export async function lifterOf(accountId: string, now = Date.now()): Promise<Lifter> {
  const [p] = await query<{ body: string | null }>("SELECT body FROM sync_records WHERE account_id = ? AND key = 'profile'", [accountId]);
  let raw: unknown = null;
  try {
    raw = p?.body ? JSON.parse(String(p.body)) : null;
  } catch {
    raw = null;
  }
  const profile = assistantProfile(raw, now);
  const [z] = await query<{ tz: string }>("SELECT tz FROM assistant_plans WHERE account_id = ?", [accountId]);
  return {
    profile,
    unit: profile.unit === "lb" ? "lb" : "kg",
    tz: z?.tz ? String(z.tz) : "UTC",
    weekStart: profile.training?.weekStart === 0 ? 0 : 1,
  };
}

/**
 * Runs `fn` with the lifter's time zone and first day of the week, then puts the server's back. The app's week maths
 * (derive.ts weekOf and friends) reads local time and a module setting, so this is how one copy of it serves every
 * lifter. `fn` must be synchronous: nothing else can run on this process until it returns, so nothing sees the swap.
 */
export function inZone<T>(l: Pick<Lifter, "tz" | "weekStart">, fn: () => T): T {
  const tz = process.env.TZ;
  const day = weekStartDay();
  process.env.TZ = l.tz;
  setWeekStart(l.weekStart);
  try {
    return fn();
  } finally {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
    setWeekStart(day);
  }
}

/** The local day (YYYY-MM-DD) of a moment in a time zone. */
export function dayIn(ms: number, tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms);
}

/** A moment as local date and time in a time zone, minutes precision ("2026-12-04 07:31"). */
export function timeIn(ms: number, tz: string): string {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(ms);
  const get = (t: string) => f.find((x) => x.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}`;
}

function parse(rows: { body: string | null }[], scopes: readonly Scope[]): AppEvent[] {
  const out: AppEvent[] = [];
  for (const r of rows) {
    if (r.body == null) continue;
    let e: unknown;
    try {
      e = JSON.parse(String(r.body));
    } catch {
      continue;
    }
    const kept = shareable(e, scopes);
    if (kept) out.push(kept);
  }
  return out;
}

/** Every shareable event of the account (the summary needs the whole history for bests and the streak). */
export async function allEvents(accountId: string, scopes: readonly Scope[]): Promise<AppEvent[]> {
  return parse(
    await query<{ body: string | null }>("SELECT body FROM sync_events WHERE account_id = ? AND body IS NOT NULL", [accountId]),
    scopes,
  );
}

/** Shareable events in a span of time, by the (account_id, at) index. */
export async function eventsBetween(accountId: string, scopes: readonly Scope[], from: number, to: number): Promise<AppEvent[]> {
  return parse(
    await query<{ body: string | null }>(
      "SELECT body FROM sync_events WHERE account_id = ? AND at >= ? AND at < ? AND body IS NOT NULL ORDER BY at",
      [accountId, from, to],
    ),
    scopes,
  );
}

/** The newest change to the account's events (the cursor sync hands out), to tell when a summary is stale. */
export async function lastSeq(accountId: string): Promise<number> {
  const [r] = await query<{ s: number | null }>("SELECT MAX(seq) AS s FROM sync_events WHERE account_id = ?", [accountId]);
  return Number(r?.s ?? 0);
}

/** Exercise names by id for the ids given: the built-in library, then the lifter's own exercises (never registered globally). */
export function namesOf(events: readonly AppEvent[], ids: Iterable<string>): Record<string, string> {
  const own = new Map<string, string>();
  for (const e of events) if (e.type === "customExercise" && typeof e.exercise?.name === "string") own.set(e.exercise.id, e.exercise.name);
  const out: Record<string, string> = {};
  for (const id of ids) out[id] = EXERCISE_BY_ID.get(id)?.name ?? own.get(id) ?? id;
  return out;
}

/**
 * The exercise a lifter means by an id or a name: the lifter's logged exercises first (`logged`, id to name), then the
 * library; an exact id, an exact name, then the shortest name containing the words.
 */
export function findExercise(q: unknown, logged: Readonly<Record<string, string>>): string | null {
  const want = typeof q === "string" ? q.trim().toLowerCase() : "";
  if (!want || want.length > 100) return null;
  const all = [
    ...Object.entries(logged).map(([id, n]) => ({ id, n: n.toLowerCase(), mine: true })),
    ...[...EXERCISE_BY_ID.values()].filter((e) => !(e.id in logged)).map((e) => ({ id: e.id, n: e.name.toLowerCase(), mine: false })),
  ];
  const hit = all.find((x) => x.id === want) ?? all.find((x) => x.n === want);
  if (hit) return hit.id;
  const part = all.filter((x) => x.n.includes(want)).sort((a, b) => Number(b.mine) - Number(a.mine) || a.n.length - b.n.length);
  return part[0]?.id ?? null;
}
