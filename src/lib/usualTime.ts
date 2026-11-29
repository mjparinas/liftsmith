// Reminders at your usual time (Melvin, 2026-11-29, idea 6 of "Get lifters working out more often"): instead of a
// fixed 18:00, the workout reminder comes 30 minutes before the lifter usually starts, learned from when they
// actually start workouts. Derived from sessionStart events every time, never stored.
//
// Order of what sets a day's reminder time (messages.ts `plan`): a session locked in with Lock in next session, then a
// time the lifter planned for that day (Plan my week), then the learned time below, then the time they picked
// (Settings › Calendar, 18:00 by default). Settings › Reminders › At my usual time turns the learning off.
import { clampTime, parts } from "./messages";
import type { AppEvent, Profile } from "./types";

const DAY = 86_400_000;
/** How far back starts count: eight weeks follows a new schedule within a month or so. */
export const USUAL_WINDOW_DAYS = 56;
/** Starts needed before anything is learned: overall, and for one weekday to get its own time. */
export const USUAL_MIN_STARTS = 3;
export const USUAL_MIN_DAY_STARTS = 2;
/** Starts scattered more than this (median distance from the median, minutes) aren't a habit, so nothing is learned. */
export const USUAL_MAX_SPREAD = 90;
/** The reminder comes this long before the usual start. */
export const USUAL_LEAD_MIN = 30;

export interface UsualTimes {
  /** The usual start, minutes after local midnight, for each weekday (0 Sunday) with enough starts of its own. */
  byDay: Partial<Record<number, number>>;
  /** The usual start across every day, or null when there aren't enough starts or they're too scattered. */
  overall: number | null;
  /** How many starts it was learned from. */
  samples: number;
}

const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : Math.round((s[mid - 1]! + s[mid]!) / 2);
};

/** The usual start when the times cluster, else null. */
function usualOf(mins: readonly number[], min: number): number | null {
  if (mins.length < min) return null;
  const m = median(mins);
  return median(mins.map((x) => Math.abs(x - m))) <= USUAL_MAX_SPREAD ? m : null;
}

/**
 * When the lifter usually starts, from live workouts in the last eight weeks. Workouts logged by hand after the fact
 * (`source: "manual"`, CSV imports too) are left out, because their start time is a guess.
 */
export function usualTimes(events: readonly AppEvent[], tz: string, now: number): UsualTimes {
  const since = now - USUAL_WINDOW_DAYS * DAY;
  const all: number[] = [];
  const perDay = new Map<number, number[]>();
  for (const e of events) {
    if (e.type !== "sessionStart" || e.source === "manual" || e.at < since || e.at > now) continue;
    const p = parts(e.at, tz);
    const mins = p.h * 60 + p.mi;
    all.push(mins);
    perDay.set(p.wd, [...(perDay.get(p.wd) ?? []), mins]);
  }
  const overall = usualOf(all, USUAL_MIN_STARTS);
  const byDay: UsualTimes["byDay"] = {};
  if (overall !== null) {
    for (const [wd, mins] of perDay) {
      const u = usualOf(mins, USUAL_MIN_DAY_STARTS);
      if (u !== null) byDay[wd] = u;
    }
  }
  return { byDay, overall, samples: all.length };
}

export const hhmm = (mins: number) => `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

/** A usual start for showing and the weekly email: on the nearest five-minute mark. */
export const shownStart = (mins: number) => hhmm(Math.min(23 * 60 + 55, Math.round(mins / 5) * 5));

/** The reminder time for a usual start: 30 minutes before, on a five-minute mark, inside waking hours. */
export function reminderBefore(start: number): string {
  const at = Math.max(0, start - USUAL_LEAD_MIN);
  return clampTime(hhmm(at - (at % 5)));
}

/** The lifter left At my usual time on (Settings › Reminders). Missing means on. */
export const usualOn = (profile: Pick<Profile, "messages">) => profile.messages?.usualTime !== false;

/**
 * Each training weekday's reminder time from the learned starts, for the push planner: a weekday's own usual time, or
 * the usual time across all days. Empty when nothing is learned or the switch is off.
 */
export function usualReminderTimes(profile: Pick<Profile, "messages">, events: readonly AppEvent[], tz: string, now: number) {
  const out: Partial<Record<number, string>> = {};
  if (!usualOn(profile)) return out;
  const u = usualTimes(events, tz, now);
  if (u.overall === null) return out;
  for (let wd = 0; wd < 7; wd++) out[wd] = reminderBefore(u.byDay[wd] ?? u.overall);
  return out;
}
