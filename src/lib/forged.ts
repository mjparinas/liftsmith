import { dedupe, derive, weekOf } from "./derive";
import { estimate } from "./e1rm";
import { EXERCISE_BY_ID } from "./exercises";
import { TIMED } from "./progression";
import { recap, yearOf, type Recap } from "./recap";
import { setVolume } from "./sides";
import type { AppEvent, Muscle, SetEvent } from "./types";

// Forged year story (docs/decisions/forged.md). Built on recap plus month grids, streaks, strength gains and a persona.
// Derived from events, never stored.

export const FORGED_MIN_WORKOUTS = 5;

const DAY = 86400_000;
const WEEK = 7 * DAY;

export type ForgedPersonaId = "consistency" | "volume" | "prHunter" | "comeback" | "nightOwl" | "allRounder";

export type Forged = Recap & {
  year: number;
  workoutsByMonth: number[];
  volumeByMonth: number[];
  /** For each month, the days of the month (1–31, ascending) with a workout: the dot calendar on "Showed up". */
  daysByMonth: number[][];
  /** The four muscles with the most sets (a set counts for each of its exercise's primary muscles), as shares of all of them. */
  muscles: { muscle: Muscle; sets: number; share: number }[];
  /** Index 0–11 of the highest-volume month, or null when there is no volume. */
  bestMonth: number | null;
  longestStreakWeeks: number;
  longestStreakRange: { start: number; end: number } | null;
  improved: { exerciseId: string; name: string; fromE1rm: number; toE1rm: number; gain: number }[];
  persona: ForgedPersonaId;
  eligible: boolean;
};

/** True from 26 December through 14 January (local calendar days, inclusive). Flipbook, Progress and email. */
export function forgedSeasonOpen(now: number): boolean {
  const d = new Date(now);
  const m = d.getMonth();
  const day = d.getDate();
  if (m === 11 && day >= 26) return true;
  if (m === 0 && day <= 14) return true;
  return false;
}

/**
 * Days the Forged card stays on Today from 26 December (Melvin, 2026-12-07: "Forged should stay on the home
 * screen for a week"). Dec 26–31 plus 1 January = seven calendar days. Opening the story does not dismiss it;
 * ✕ does. The longer season still opens the flipbook from Progress and email.
 */
export const FORGED_HOME_DAYS = 7;

/** True for the first FORGED_HOME_DAYS of the season (26 Dec onward), when the Today card stays up. */
export function forgedHomeOpen(now: number): boolean {
  if (!forgedSeasonOpen(now)) return false;
  const d = new Date(now);
  const start = new Date(d.getFullYear(), 11, 26);
  if (d.getMonth() === 0) start.setFullYear(d.getFullYear() - 1);
  start.setHours(0, 0, 0, 0);
  const today = new Date(d);
  today.setHours(0, 0, 0, 0);
  const days = Math.round((today.getTime() - start.getTime()) / DAY);
  return days >= 0 && days < FORGED_HOME_DAYS;
}

/** Calendar year the Forged story is for: December 26 onward is the ending year; 1–14 January is the year before. */
export function forgedYear(now: number): number {
  const d = new Date(now);
  if (d.getMonth() === 0 && d.getDate() <= 14) return d.getFullYear() - 1;
  return d.getFullYear();
}

/** Year for `t()` / message placeholders: never go through `num()` (that turns 2026 into "2,026"). */
export function forgedYearLabel(year: number): string {
  return String(year);
}

/**
 * Tone for one month on the Jan–Dec ribbon. Lit months had workouts; ember is best volume.
 * Not page progress — the flipbook’s “Page N of M” covers that.
 */
export function monthRibbonTone(monthIndex: number, byMonth: readonly number[] | null, best: number | null): "best" | "active" | "idle" {
  if (best === monthIndex) return "best";
  if (byMonth && (byMonth[monthIndex] ?? 0) > 0) return "active";
  return "idle";
}

function workingSets(events: readonly AppEvent[], start: number, end: number): SetEvent[] {
  return dedupe(events).filter((e): e is SetEvent => e.type === "set" && e.at >= start && e.at < end);
}

function monthGrids(sets: readonly SetEvent[], year: number) {
  const workoutsByMonth = Array.from({ length: 12 }, () => 0);
  const volumeByMonth = Array.from({ length: 12 }, () => 0);
  const sessionsByMonth = Array.from({ length: 12 }, () => new Set<string>());
  const dayMap = new Map<string, number>();
  for (const s of sets) {
    const m = new Date(s.at).getFullYear();
    if (m !== year) continue;
    const i = new Date(s.at).getMonth();
    sessionsByMonth[i]!.add(s.sessionId);
    // A session belongs to the day of its first set, so one that runs past midnight is still one dot.
    dayMap.set(s.sessionId, Math.min(dayMap.get(s.sessionId) ?? Infinity, s.at));
    volumeByMonth[i]! += setVolume(s);
  }
  for (let i = 0; i < 12; i++) workoutsByMonth[i] = sessionsByMonth[i]!.size;
  let bestMonth: number | null = null;
  let bestVol = 0;
  for (let i = 0; i < 12; i++) {
    if (volumeByMonth[i]! > bestVol) {
      bestVol = volumeByMonth[i]!;
      bestMonth = i;
    }
  }
  if (bestVol <= 0) bestMonth = null;
  const daySets = Array.from({ length: 12 }, () => new Set<number>());
  for (const at of dayMap.values()) daySets[new Date(at).getMonth()]!.add(new Date(at).getDate());
  const daysByMonth = daySets.map((d) => [...d].sort((a, b) => a - b));
  return { workoutsByMonth, volumeByMonth, bestMonth, daysByMonth };
}

function muscleShares(sets: readonly SetEvent[]): Forged["muscles"] {
  const by = new Map<Muscle, number>();
  let total = 0;
  for (const s of sets) {
    for (const m of EXERCISE_BY_ID.get(s.exerciseId)?.primary ?? []) {
      by.set(m, (by.get(m) ?? 0) + 1);
      total++;
    }
  }
  return [...by.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([muscle, n]) => ({ muscle, sets: n, share: n / total }));
}

function longestWeekStreak(sessionStarts: number[], periodStart: number, periodEnd: number) {
  const weeks = [...new Set(sessionStarts.map(weekOf))].sort((a, b) => a - b);
  let bestLen = 0;
  let bestStart: number | null = null;
  let bestEnd: number | null = null;
  let runStart = weeks[0];
  let runPrev = weeks[0];
  let runLen = weeks.length ? 1 : 0;
  const flush = () => {
    if (runLen > bestLen) {
      bestLen = runLen;
      bestStart = runStart!;
      bestEnd = runPrev!;
    }
  };
  for (let i = 1; i < weeks.length; i++) {
    const w = weeks[i]!;
    if (w === runPrev! + WEEK) {
      runLen++;
      runPrev = w;
    } else {
      flush();
      runStart = w;
      runPrev = w;
      runLen = 1;
    }
  }
  flush();
  if (!bestLen || bestStart === null || bestEnd === null) return { weeks: 0, range: null as { start: number; end: number } | null };
  const start = Math.max(bestStart, weekOf(periodStart));
  const end = Math.min(bestEnd + WEEK, periodEnd);
  return { weeks: bestLen, range: { start, end } };
}

function improvedLifts(sets: readonly SetEvent[]): Forged["improved"] {
  const byExSession = new Map<string, Map<string, number>>();
  for (const s of sets) {
    if (s.weight <= 0 || TIMED.has(s.exerciseId)) continue;
    const e1 = estimate(s.weight, s.reps);
    const per = byExSession.get(s.exerciseId) ?? new Map<string, number>();
    per.set(s.sessionId, Math.max(per.get(s.sessionId) ?? 0, e1));
    byExSession.set(s.exerciseId, per);
  }
  const rows: Forged["improved"] = [];
  for (const [exerciseId, per] of byExSession) {
    if (per.size < 2) continue;
    const ordered = [...sets.filter((s) => s.exerciseId === exerciseId)].sort((a, b) => a.at - b.at);
    const seen = new Set<string>();
    const sessionBest: { at: number; e1rm: number }[] = [];
    for (const s of ordered) {
      if (seen.has(s.sessionId)) continue;
      seen.add(s.sessionId);
      sessionBest.push({ at: s.at, e1rm: per.get(s.sessionId)! });
    }
    sessionBest.sort((a, b) => a.at - b.at);
    const fromE1rm = sessionBest[0]!.e1rm;
    const toE1rm = sessionBest.at(-1)!.e1rm;
    const gain = toE1rm - fromE1rm;
    if (gain <= 0.01) continue;
    rows.push({
      exerciseId,
      name: EXERCISE_BY_ID.get(exerciseId)?.name ?? exerciseId,
      fromE1rm: Math.round(fromE1rm * 10) / 10,
      toE1rm: Math.round(toE1rm * 10) / 10,
      gain: Math.round(gain * 10) / 10,
    });
  }
  return rows.sort((a, b) => b.gain - a.gain).slice(0, 3);
}

function hadComeback(sessionStarts: number[]): boolean {
  if (sessionStarts.length < 2) return false;
  const sorted = [...sessionStarts].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i]! - sorted[i - 1]! >= 14 * DAY) return true;
  }
  return false;
}

function personaFor(base: Recap, sessionStarts: number[]): ForgedPersonaId {
  if (base.timeOfDay === "night" && base.workouts >= 5) return "nightOwl";
  if (hadComeback(sessionStarts)) return "comeback";
  if (base.prs.length >= Math.max(3, base.workouts / 10)) return "prHunter";
  if (base.weeks > 0 && base.activeWeeks / base.weeks >= 0.7) return "consistency";
  if (base.likeA && base.workouts >= 8) return "volume";
  return "allRounder";
}

export function forged(events: readonly AppEvent[], year: number, now: number): Forged {
  const period = yearOf(new Date(year, 6, 1).getTime());
  const base = recap(events, period, now);
  const sets = workingSets(events, period.start, period.end);
  const grids = monthGrids(sets, year);
  const stats = derive(
    events.filter((e) => e.at < period.end),
    Math.min(now, period.end - 1),
  );
  const sessionStarts = stats.sessions.filter((s) => s.start >= period.start && s.start < period.end).map((s) => s.start);
  const streak = longestWeekStreak(sessionStarts, period.start, period.end);
  const eligible = base.workouts >= FORGED_MIN_WORKOUTS;
  return {
    ...base,
    year,
    ...grids,
    longestStreakWeeks: streak.weeks,
    longestStreakRange: streak.range,
    muscles: muscleShares(sets),
    improved: improvedLifts(sets),
    persona: personaFor(base, sessionStarts),
    eligible,
  };
}
