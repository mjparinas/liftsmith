import { estimate } from "./e1rm";
import { eventLog } from "./eventIndex";
import { weeklySets } from "./generator";
import { TIMED } from "./progression";
import { joinStretches } from "./sessions";
import { setVolume } from "./sides";
import type { AppEvent, Muscle, SessionPart, SetEvent, StretchEvent } from "./types";

/** A stretch routine done on its own counts for the streak and XP from 10 minutes. */
export const STRETCH_DAY_SECONDS = 600;

// Every stat is recomputed from the event log, never stored (as in Gradelings' derive.ts), so
// merging events from another device can't double count or lose anything.

export interface SessionSummary {
  sessionId: string;
  start: number;
  seconds: number;
  sets: number;
  volume: number;
  exercises: string[];
  avgHr?: number;
  maxHr?: number;
  prs: number;
  /** The parts a workout ran through (warm-up, lifting, cool-down), when it was run with parts. */
  parts?: SessionPart[];
}

export interface Pr {
  exerciseId: string;
  at: number;
  e1rm: number;
  weight: number;
  reps: number;
}

export interface Stats {
  sessions: SessionSummary[];
  totalSets: number;
  totalVolume: number;
  totalSeconds: number;
  /** Consecutive weeks (from the lifter's first day of the week) with at least one workout, up to this week. */
  weekStreak: number;
  /**
   * Stretch routines of 10 minutes or more done on their own (not with a workout), oldest first. They keep the
   * week streak and earn XP, but not the weekly goal (Melvin, 2026-11-13; sessions-with-parts.md).
   */
  stretchDays: number[];
  /** Best estimated one-rep max per exercise per session, oldest first. */
  e1rmSeries: Map<string, { at: number; e1rm: number }[]>;
  prs: Pr[];
  /** Hard sets per muscle for each of the last 8 weeks, oldest first. */
  weeklyMuscleSets: { weekStart: number; sets: Record<Muscle, number> }[];
}

// The same list dedupes to the same array until it grows. Today and Body ask once per lift (eventIndex.ts).
// A caller that appends (the year challenge adds a workout, then asks again) gets a fresh pass.
const DEDUPED = new WeakMap<readonly AppEvent[], { n: number; out: AppEvent[] }>();

export function dedupe(events: readonly AppEvent[]): AppEvent[] {
  const hit = DEDUPED.get(events);
  if (hit && hit.n === events.length) return hit.out;
  const seen = new Set<string>();
  const out: AppEvent[] = [];
  for (const e of [...events].sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  DEDUPED.set(events, { n: events.length, out });
  return out;
}

/**
 * The first day of the week for streaks, quests, recaps and weekly stats: 1 Monday (default) or 0
 * Sunday (Settings › Workout preferences). Set once from the profile by the store, like `feel` in
 * juice.ts, so every weekly calculation agrees without threading the profile through each one.
 */
let firstDay: 0 | 1 = 1;
export function setWeekStart(day: 0 | 1 | undefined) {
  firstDay = day === 0 ? 0 : 1;
}
export function weekStartDay(): 0 | 1 {
  return firstDay;
}

/** Local midnight at the start of the week holding `ms`. */
export function weekOf(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 7 - firstDay) % 7));
  return d.getTime();
}

export function derive(events: readonly AppEvent[], now: number): Stats {
  const sorted = dedupe(events);
  const log = eventLog(sorted);
  const sets = log.sets;
  const bySession = log.bySession;
  const ends = new Map(sorted.filter((e) => e.type === "sessionEnd").map((e) => [e.sessionId, e]));

  const best = new Map<string, number>();
  const e1rmSeries = new Map<string, { at: number; e1rm: number }[]>();
  const prs: Pr[] = [];
  const sessions: SessionSummary[] = [];

  for (const [sessionId, list] of bySession) {
    const perEx = new Map<string, SetEvent>();
    for (const s of list) {
      // Holds, carries and cardio count seconds, not reps: a longer weighted carry or sled push isn't a stronger lift.
      if (s.weight <= 0 || TIMED.has(s.exerciseId)) continue;
      const cur = perEx.get(s.exerciseId);
      if (!cur || estimate(s.weight, s.reps) > estimate(cur.weight, cur.reps)) perEx.set(s.exerciseId, s);
    }
    let prCount = 0;
    for (const [exId, s] of perEx) {
      const e1 = estimate(s.weight, s.reps);
      const point = { at: s.at, e1rm: Math.round(e1 * 10) / 10 };
      const series = e1rmSeries.get(exId);
      if (series) series.push(point);
      else e1rmSeries.set(exId, [point]);
      const prev = best.get(exId);
      if (prev !== undefined && e1 > prev + 0.01) {
        prs.push({ exerciseId: exId, at: s.at, e1rm: e1, weight: s.weight, reps: s.reps });
        prCount++;
      }
      if (prev === undefined || e1 > prev) best.set(exId, e1);
    }
    const end = ends.get(sessionId);
    const start = list[0]!.at;
    sessions.push({
      sessionId,
      start,
      seconds: end?.type === "sessionEnd" ? end.seconds : Math.round((list.at(-1)!.at - start) / 1000),
      sets: list.length,
      volume: list.reduce((v, s) => v + setVolume(s), 0),
      exercises: [...new Set(list.map((s) => s.exerciseId))],
      avgHr: end?.type === "sessionEnd" ? end.avgHr : undefined,
      maxHr: end?.type === "sessionEnd" ? end.maxHr : undefined,
      prs: prCount,
      ...(end?.type === "sessionEnd" && end.parts?.length ? { parts: end.parts } : {}),
    });
  }
  sessions.sort((a, b) => b.start - a.start);

  const thisWeek = weekOf(now);
  const stretchDays = joinStretches(
    sorted.filter((e): e is StretchEvent => e.type === "stretch"),
    sessions,
  )
    .loose.filter((e) => e.seconds >= STRETCH_DAY_SECONDS)
    .map((e) => e.at);
  const weeks = new Set([...sessions.map((s) => weekOf(s.start)), ...stretchDays.map(weekOf)]);
  let weekStreak = 0;
  // A week in progress without a workout yet doesn't break the streak.
  let w = weeks.has(thisWeek) ? thisWeek : weekOf(thisWeek - 86400_000);
  while (weeks.has(w)) {
    weekStreak++;
    w = weekOf(w - 86400_000);
  }

  const weeklyMuscleSets: Stats["weeklyMuscleSets"] = [];
  for (let i = 7; i >= 0; i--) {
    // Midweek of that week, then weekOf, so DST doesn't shift the Monday (same pattern as elsewhere).
    const ws = weekOf(thisWeek - i * 7 * 86400_000 + 3600_000 * 12);
    // Next week's start, not a fixed 7*86400000, so a 23- or 25-hour day doesn't double-count or drop sets.
    const we = weekOf(ws + 8 * 86400_000);
    // Same exclusions as Body › Muscles and the plan (rehab, cardio, drop/rest-pause tags); clipped to this week.
    const inWeek = sorted.filter((e) => e.at >= ws && e.at < we);
    weeklyMuscleSets.push({ weekStart: ws, sets: weeklySets(inWeek, ws) });
  }

  return {
    sessions,
    totalSets: sets.length,
    totalVolume: sets.reduce((v, s) => v + setVolume(s), 0),
    totalSeconds: sessions.reduce((t, s) => t + s.seconds, 0),
    weekStreak,
    stretchDays,
    e1rmSeries,
    prs: prs.sort((a, b) => b.at - a.at),
    weeklyMuscleSets,
  };
}
