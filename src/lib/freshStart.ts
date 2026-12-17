import { eventLog } from "./eventIndex";
import type { Plan, PlanItem } from "./generator";
import { BREAK_DAYS } from "./layoff";
import type { AppEvent, Profile } from "./types";

// Fresh starts (Melvin, 2026-11-29, idea 5 of the "train more often" list): a clean slate after a break or at the
// start of a month, and an easier first week, so coming back feels like a new start rather than a debt.
//  - After a break (BREAK_DAYS+ with no workout, the same gap layoff.ts uses for lighter weights) Coach's notes say
//    "Clean slate" and the first week back is eased on its own: a set fewer per exercise (never under two), every set
//    two or more reps short of failure, no push day and no challenge. It runs seven days from the first workout back
//    (or from today while the lifter hasn't come back yet). Train as usual turns it off for that break.
//  - On the first three days of a month, a lifter who fell short of their weekly goal last month gets the same note
//    for the new month, with Ease me in this week, which turns the easier week on for seven days.
// Loads already come back down after a break through layoff.ts; this changes the week, not the weights.
// Derived from events every time; only the lifter's own choice (on or off) is kept, on Profile.freshStart.

const DAY = 86_400_000;
/** How long the easier week lasts. */
export const EASY_DAYS = 7;
/** The month note shows on this many first days of a month. */
export const MONTH_DAYS = 3;
/** Last month counts as short of the goal under this share of it. */
export const SHORT_SHARE = 0.75;
/** Reps in reserve every set keeps during the easier week. */
export const EASY_RIR = 2;

/** When each workout started (its first set), oldest first. Only lifting counts: sets, not other apps' workouts. */
export function workoutTimes(events: readonly AppEvent[], now: number): number[] {
  const times: number[] = [];
  for (const sets of eventLog(events).bySession.values()) {
    let first = Infinity;
    for (const e of sets) if (e.at <= now && e.at < first) first = e.at;
    if (first !== Infinity) times.push(first);
  }
  return times.sort((a, b) => a - b);
}

export interface Break {
  /** The last workout before the break: the break's id, kept when the lifter turns the easier week off. */
  since: number;
  /** Whole days away. */
  days: number;
  /** The first workout back, or undefined while the lifter hasn't come back yet. */
  back?: number;
  /** When the easier week ends: seven days from the first workout back, or from now. */
  until: number;
}

/**
 * The break the lifter is coming back from, or null. A break is BREAK_DAYS+ between two workouts (or since the last
 * one) that ends with a workout in the last EASY_DAYS, or hasn't ended yet. A lifter with no workout yet has none.
 */
export function currentBreak(events: readonly AppEvent[], now: number): Break | null {
  const times = workoutTimes(events, now);
  const last = times.at(-1);
  if (last === undefined) return null;
  if (now - last >= BREAK_DAYS * DAY) return { since: last, days: Math.round((now - last) / DAY), until: now + EASY_DAYS * DAY };
  // The first workout in the last week, and the gap before it.
  const i = times.findIndex((t) => now - t < EASY_DAYS * DAY);
  if (i < 1) return null;
  const back = times[i]!;
  const before = times[i - 1]!;
  if (back - before < BREAK_DAYS * DAY) return null;
  return { since: before, days: Math.round((back - before) / DAY), back, until: back + EASY_DAYS * DAY };
}

export interface MonthStart {
  /** "2026-12": the month that's starting (local). */
  month: string;
  /** Workouts last month, and what the weekly goal asked for. */
  done: number;
  goal: number;
}

const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

/**
 * The start of a month as a clean slate, or null: the first MONTH_DAYS days of a month, for a lifter who trained
 * before last month began and did under SHORT_SHARE of their weekly goal over last month. A lifter who kept to the
 * goal needs no fresh start.
 */
export function monthStart(events: readonly AppEvent[], profile: Pick<Profile, "daysPerWeek">, now: number): MonthStart | null {
  const d = new Date(now);
  if (d.getDate() > MONTH_DAYS) return null;
  const from = new Date(d.getFullYear(), d.getMonth() - 1, 1).getTime();
  const to = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const times = workoutTimes(events, now);
  if (!times.length || times[0]! >= from) return null;
  const done = times.filter((t) => t >= from && t < to).length;
  const goal = Math.round((profile.daysPerWeek * (to - from)) / (7 * DAY));
  if (goal < 1 || done >= goal * SHORT_SHARE) return null;
  return { month: monthKey(d), done, goal };
}

export interface EasyWeek {
  kind: "break" | "month";
  /** When it ends (ms). */
  until: number;
  /** Days away, after a break. */
  days?: number;
  /** The break's id (Break.since), after a break. */
  since?: number;
}

/**
 * The easier week running now, or null: after a break unless the lifter turned it off for that break, or the one
 * they turned on with Ease me in this week (seven days from the tap).
 */
export function easyWeek(events: readonly AppEvent[], profile: Pick<Profile, "freshStart">, now: number): EasyWeek | null {
  const fs = profile.freshStart;
  const brk = currentBreak(events, now);
  if (brk && !(fs?.off && fs.at === brk.since)) return { kind: "break", until: brk.until, days: brk.days, since: brk.since };
  if (fs && !fs.off && now >= fs.at && now - fs.at < EASY_DAYS * DAY) return { kind: "month", until: fs.at + EASY_DAYS * DAY };
  return null;
}

/** Days left in the easier week, to the nearest day (at least 1). */
export function daysLeft(ease: Pick<EasyWeek, "until">, now: number): number {
  return Math.max(1, Math.round((ease.until - now) / DAY));
}

/** What Train as usual saves: off for this break, or simply cleared after Ease me in. */
export function offChoice(ease: EasyWeek): Profile["freshStart"] {
  return ease.kind === "break" && ease.since !== undefined ? { at: ease.since, off: true } : undefined;
}

/** One exercise eased for the week: a set fewer (never under two), two or more reps in reserve, no challenge set. */
export function easeItem(item: PlanItem): PlanItem {
  if (item.part) return item;
  const sets = item.sets > 2 ? item.sets - 1 : item.sets;
  return {
    ...item,
    sets,
    target: { ...item.target, rir: Math.max(item.target.rir, EASY_RIR) },
    ...(item.setTargets ? { setTargets: item.setTargets.slice(0, sets).map((st) => ({ ...st, amrap: undefined })) } : {}),
    challenge: undefined,
    fresh: true,
  };
}

/**
 * Today's plan for the easier week: every lifting exercise eased (easeItem) and no challenge. A deload is already
 * easier, and a physio's rehab routine stays as written, so neither changes. `secondsOf` sizes the shorter plan.
 */
export function freshPass(plan: Plan, ease: EasyWeek | null, secondsOf: (items: readonly PlanItem[]) => number): Plan {
  if (!ease || plan.rehab || plan.week.deload || !plan.items.length) return plan;
  const items = plan.items.map(easeItem);
  return { ...plan, items, challenge: false, estMinutes: Math.round(secondsOf(items) / 60) };
}
