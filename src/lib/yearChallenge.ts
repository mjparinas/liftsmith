import { dedupe } from "./derive";
import type { AppEvent, SetEvent, YearChallengeJoinEvent } from "./types";

// New Year challenge: Dec 1 through 31 Jan, goal chosen at join (docs/decisions/forged.md). Progress from workouts in the window.

export const GOALS = [4, 8, 12] as const;
export type YearChallengeGoal = (typeof GOALS)[number];

const DAY = 86400_000;

/** January calendar year that names the season (e.g. 2027 for Dec 2026 – Jan 2027). */
export function yearChallengeWindow(now: number): { seasonYear: number; start: number; end: number } {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = d.getMonth();
  let seasonYear = y;
  if (m === 11) seasonYear = y + 1;
  else if (m === 0 || (m === 1 && d.getDate() <= 3)) seasonYear = y;
  else seasonYear = y + 1;
  const start = new Date(seasonYear - 1, 11, 1).getTime();
  const end = new Date(seasonYear, 1, 1).getTime();
  return { seasonYear, start, end };
}

/** In the window, or up to three days after it ends (same grace as seasonal challenges). */
export function yearChallengeOpen(now: number): boolean {
  const { start, end } = yearChallengeWindow(now);
  return now >= start && now < end + 3 * DAY;
}

export function latestYearChallengeJoin(events: readonly AppEvent[], seasonYear: number): YearChallengeJoinEvent | null {
  const joins = dedupe(events).filter((e): e is YearChallengeJoinEvent => e.type === "yearChallengeJoin" && e.seasonYear === seasonYear);
  if (!joins.length) return null;
  return joins.reduce((a, b) => (b.at >= a.at ? b : a));
}

function progressWorkouts(events: readonly AppEvent[], start: number, end: number): number {
  const sets = dedupe(events).filter((e): e is SetEvent => e.type === "set" && e.at >= start && e.at < end);
  return new Set(sets.map((s) => s.sessionId)).size;
}

/** Distinct season years where the lifter joined and met their chosen goal (achievements). */
export function yearChallengesFinished(events: readonly AppEvent[]): number {
  const seasons = new Set(
    dedupe(events)
      .filter((e): e is YearChallengeJoinEvent => e.type === "yearChallengeJoin")
      .map((j) => j.seasonYear),
  );
  let done = 0;
  for (const seasonYear of seasons) {
    const join = latestYearChallengeJoin(events, seasonYear);
    if (!join) continue;
    const start = new Date(seasonYear - 1, 11, 1).getTime();
    const end = new Date(seasonYear, 1, 1).getTime();
    if (progressWorkouts(events, start, end) >= join.goal) done++;
  }
  return done;
}

export function yearChallenge(
  events: readonly AppEvent[],
  now: number,
): {
  seasonYear: number;
  start: number;
  end: number;
  goal: YearChallengeGoal | null;
  joined: boolean;
  progress: number;
  done: boolean;
  daysLeft: number;
} | null {
  const { seasonYear, start, end } = yearChallengeWindow(now);
  if (!yearChallengeOpen(now)) return null;
  const join = latestYearChallengeJoin(events, seasonYear);
  const progress = progressWorkouts(events, start, end);
  const goal = join?.goal ?? null;
  const done = goal !== null && progress >= goal;
  return {
    seasonYear,
    start,
    end,
    goal,
    joined: !!join,
    progress,
    done,
    daysLeft: Math.max(0, Math.ceil((end - now) / DAY)),
  };
}
