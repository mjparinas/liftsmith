import type { Forged, ForgedPersonaId } from "./forged";
import type { ForgedPublicPayload } from "./forgedPublic";
import type { Muscle, Unit } from "./types";

/** Shared flipbook view-model for in-app Forged and the public /forged/<id>/ page. */
export type ForgedStoryView = {
  year: number;
  eligible: boolean;
  workouts: number;
  sets: number;
  volumeKg: number;
  /** Tenths of an hour (hours * 10), matching the in-app Count path. */
  tenths: number;
  workoutsByMonth: number[];
  volumeByMonth: number[];
  daysByMonth: number[][];
  bestMonth: number | null;
  longestStreakWeeks: number;
  longestStreakRange: { start: number; end: number } | null;
  prs: number;
  improved: { name: string; fromE1rm: number; toE1rm: number; pct: number }[];
  persona: ForgedPersonaId;
  topExercise: { id: string; name: string; sets: number } | null;
  heaviest: { name: string; weight: number } | null;
  muscles: { muscle: Muscle; share: number }[];
  likeA: string | null;
  showWeights: boolean;
  name: string | null;
  unit: Unit;
};

export function storyFromForged(f: Forged, unit: Unit, showWeights = true): ForgedStoryView {
  return {
    year: f.year,
    eligible: f.eligible,
    workouts: f.workouts,
    sets: f.sets,
    volumeKg: f.volumeKg,
    tenths: Math.round(f.seconds / 360),
    workoutsByMonth: f.workoutsByMonth,
    volumeByMonth: f.volumeByMonth,
    daysByMonth: f.daysByMonth,
    bestMonth: f.bestMonth,
    longestStreakWeeks: f.longestStreakWeeks,
    longestStreakRange: f.longestStreakRange,
    prs: f.prs.length,
    improved: f.improved.map((row) => ({
      name: row.name,
      fromE1rm: row.fromE1rm,
      toE1rm: row.toE1rm,
      pct: Math.round((row.gain / Math.max(row.fromE1rm, 0.01)) * 100),
    })),
    persona: f.persona,
    topExercise: f.topExercise,
    heaviest: f.heaviest ? { name: f.heaviest.name, weight: f.heaviest.weight } : null,
    muscles: f.muscles.map((m) => ({ muscle: m.muscle, share: m.share })),
    likeA: showWeights ? f.likeA : null,
    showWeights,
    name: null,
    unit,
  };
}

/** Older slim payloads omit juice fields; charts simply stay off until republished. */
export function storyFromPublic(p: ForgedPublicPayload): ForgedStoryView {
  const unit: Unit = p.unit === "lb" ? "lb" : "kg";
  const top =
    p.topExercise ??
    (p.topExerciseName ? { id: "", name: p.topExerciseName, sets: 0 } : null);
  return {
    year: p.year,
    eligible: true,
    workouts: p.workouts,
    sets: p.sets,
    volumeKg: p.volumeKg ?? 0,
    tenths: Math.round(p.hours * 10),
    workoutsByMonth: p.workoutsByMonth,
    volumeByMonth: p.volumeByMonth ?? Array.from({ length: 12 }, () => 0),
    daysByMonth: p.daysByMonth ?? Array.from({ length: 12 }, () => []),
    bestMonth: p.bestMonth,
    longestStreakWeeks: p.longestStreakWeeks,
    longestStreakRange:
      p.streakStart != null && p.streakEnd != null ? { start: p.streakStart, end: p.streakEnd } : null,
    prs: p.prs,
    improved: p.improved.map((row) => ({
      name: row.name,
      fromE1rm: row.fromE1rm ?? 0,
      toE1rm: row.toE1rm ?? 0,
      pct: row.pct,
    })),
    persona: p.persona,
    topExercise: top && top.id ? top : top ? { ...top, id: "" } : null,
    heaviest: p.heaviest ? { name: p.heaviest.name, weight: p.heaviest.weightKg } : null,
    muscles: p.muscles ?? [],
    likeA: p.showWeights ? (p.likeA ?? null) : null,
    showWeights: p.showWeights,
    name: p.name,
    unit,
  };
}
