import type { Equipment } from "../types";
import type { OfficialPlan, PlanDay, PlanFocus, PlanGoal, PlanLevel, PlanLift, PlanTier } from "./types";

export const lift = (exerciseId: string, sets: number): PlanLift => ({ exerciseId, sets });
export const day = (name: string, items: PlanLift[]): PlanDay => ({ name, items });

type Draft = Omit<OfficialPlan, "id"> & { id?: string };

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export function plan(p: Draft): OfficialPlan {
  const id = p.id ?? slug(p.title);
  return { ...p, id };
}

/** Push hypertrophy day. */
export const PUSH_DAY: PlanDay = day("Push", [
  lift("bench-press", 4),
  lift("db-incline-press", 3),
  lift("overhead-press", 3),
  lift("lateral-raise", 3),
  lift("cable-pushdown", 3),
]);

export const PULL_DAY: PlanDay = day("Pull", [
  lift("deadlift", 3),
  lift("barbell-row", 4),
  lift("lat-pulldown", 3),
  lift("face-pull", 3),
  lift("barbell-curl", 3),
]);

export const LEGS_DAY: PlanDay = day("Legs", [
  lift("back-squat", 4),
  lift("romanian-deadlift", 3),
  lift("walking-lunge", 3),
  lift("lying-leg-curl", 3),
  lift("standing-calf-raise", 3),
]);

export const GLUTE_DAY: PlanDay = day("Glutes", [
  lift("hip-thrust", 4),
  lift("romanian-deadlift", 3),
  lift("bulgarian-split-squat", 3),
  lift("cable-pull-through", 3),
  lift("back-extension", 3),
]);

export const UPPER_A: PlanDay = day("Upper A", [
  lift("bench-press", 4),
  lift("barbell-row", 4),
  lift("overhead-press", 3),
  lift("lat-pulldown", 3),
  lift("lateral-raise", 2),
  lift("barbell-curl", 2),
]);

export const LOWER_A: PlanDay = day("Lower A", [
  lift("back-squat", 4),
  lift("romanian-deadlift", 3),
  lift("walking-lunge", 3),
  lift("lying-leg-curl", 3),
  lift("standing-calf-raise", 3),
]);

export const UPPER_B: PlanDay = day("Upper B", [
  lift("overhead-press", 4),
  lift("pull-up", 4),
  lift("db-incline-press", 3),
  lift("seated-cable-row", 3),
  lift("cable-pushdown", 2),
  lift("hammer-curl", 2),
]);

export const LOWER_B: PlanDay = day("Lower B", [
  lift("deadlift", 3),
  lift("front-squat", 3),
  lift("hip-thrust", 3),
  lift("leg-press", 3),
  lift("standing-calf-raise", 3),
]);

export const FULL_A_BB: PlanDay = day("Workout A", [
  lift("back-squat", 3),
  lift("bench-press", 3),
  lift("barbell-row", 3),
]);

export const FULL_B_BB: PlanDay = day("Workout B", [
  lift("back-squat", 3),
  lift("overhead-press", 3),
  lift("deadlift", 1),
]);

export const FULL_A_DB: PlanDay = day("Workout A", [
  lift("goblet-squat", 3),
  lift("db-bench-press", 3),
  lift("db-row", 3),
]);

export const FULL_B_DB: PlanDay = day("Workout B", [
  lift("db-rdl", 3),
  lift("db-shoulder-press", 3),
  lift("db-reverse-lunge", 3),
]);

export const FULL_MACHINE: PlanDay = day("Full body", [
  lift("leg-press", 3),
  lift("machine-chest-press", 3),
  lift("lat-pulldown", 3),
  lift("machine-row", 3),
  lift("leg-extension", 2),
  lift("cable-pushdown", 2),
]);

export const HOME_BW: PlanDay = day("Bodyweight", [
  lift("push-up", 4),
  lift("pull-up", 3),
  lift("reverse-lunge", 3),
  lift("hip-thrust", 3),
  lift("plank", 3),
]);

export const CHEST_ARMS: PlanDay = day("Chest and arms", [
  lift("bench-press", 4),
  lift("db-incline-press", 3),
  lift("cable-fly", 3),
  lift("barbell-curl", 3),
  lift("cable-pushdown", 3),
  lift("skull-crusher", 2),
]);

export const BACK_ARMS: PlanDay = day("Back and arms", [
  lift("deadlift", 3),
  lift("barbell-row", 4),
  lift("lat-pulldown", 3),
  lift("face-pull", 3),
  lift("hammer-curl", 3),
]);

export const SHOULDERS: PlanDay = day("Shoulders", [
  lift("overhead-press", 4),
  lift("db-shoulder-press", 3),
  lift("lateral-raise", 4),
  lift("face-pull", 3),
  lift("cable-pushdown", 2),
]);

export const BUSY_FULL: PlanDay = day("Express full body", [
  lift("goblet-squat", 3),
  lift("db-bench-press", 3),
  lift("db-row", 3),
  lift("db-shoulder-press", 2),
]);

export const SENIOR_FULL: PlanDay = day("Steady full body", [
  lift("goblet-squat", 2),
  lift("machine-chest-press", 2),
  lift("seated-cable-row", 2),
  lift("db-shoulder-press", 2),
  lift("standing-calf-raise", 2),
]);

export const POWER_SQUAT: PlanDay = day("Squat focus", [
  lift("back-squat", 5),
  lift("front-squat", 3),
  lift("leg-press", 3),
  lift("lying-leg-curl", 3),
]);

export const POWER_BENCH: PlanDay = day("Bench focus", [
  lift("bench-press", 5),
  lift("db-incline-press", 3),
  lift("overhead-press", 3),
  lift("cable-pushdown", 3),
]);

export const POWER_DEAD: PlanDay = day("Deadlift focus", [
  lift("deadlift", 5),
  lift("romanian-deadlift", 3),
  lift("barbell-row", 3),
  lift("back-extension", 3),
]);

export function equipOf(days: PlanDay[]): Equipment[] {
  // Coarse tags for Fits my gym — builders set explicit equipment when needed.
  const text = days.flatMap((d) => d.items.map((i) => i.exerciseId)).join(" ");
  const out = new Set<Equipment>();
  if (/bench-press|back-squat|deadlift|barbell|overhead-press|front-squat|romanian/.test(text)) {
    out.add("barbell");
    out.add("rack");
    out.add("bench");
  }
  if (/^db-|goblet|db-/.test(text) || /db-/.test(text)) out.add("dumbbells");
  if (/lat-pulldown|cable-|machine-|leg-press|pec-deck|seated-cable/.test(text)) {
    out.add("cable");
    out.add("latPulldown");
    out.add("legPress");
  }
  if (/pull-up|chin-up|hanging/.test(text)) out.add("pullupBar");
  if (out.size === 0) out.add("dumbbells");
  return [...out];
}

export function minutesOf(days: PlanDay[]): number {
  const sets = Math.max(...days.map((d) => d.items.reduce((n, i) => n + i.sets, 0)));
  return Math.min(120, Math.max(25, Math.round((sets * 2.5) / 5) * 5));
}

export function base(
  partial: Omit<Draft, "equipment" | "minutes" | "weeks" | "daysPerWeek" | "aka"> &
    Partial<Pick<OfficialPlan, "equipment" | "minutes" | "weeks" | "daysPerWeek" | "aka" | "id">>,
): OfficialPlan {
  const days = partial.days;
  return plan({
    aka: [],
    weeks: partial.kind === "workout" ? 1 : (partial.weeks ?? 8),
    daysPerWeek: partial.daysPerWeek ?? Math.min(6, days.length),
    equipment: partial.equipment ?? equipOf(days),
    minutes: partial.minutes ?? minutesOf(days),
    ...partial,
  });
}

export function workout(opts: {
  id?: string;
  title: string;
  about: string;
  forWhom: string;
  goal: PlanGoal;
  level: PlanLevel;
  tier: PlanTier;
  focus: PlanFocus[];
  popularity: number;
  day: PlanDay;
  aka?: string[];
  equipment?: Equipment[];
  daysPerWeek?: number;
  minutes?: number;
}): OfficialPlan {
  return base({
    kind: "workout",
    days: [opts.day],
    daysPerWeek: opts.daysPerWeek ?? 1,
    weeks: 1,
    ...opts,
  });
}

export function program(opts: {
  id?: string;
  title: string;
  about: string;
  forWhom: string;
  goal: PlanGoal;
  level: PlanLevel;
  tier: PlanTier;
  focus: PlanFocus[];
  popularity: number;
  days: PlanDay[];
  weeks?: number;
  daysPerWeek?: number;
  minutes?: number;
  aka?: string[];
  equipment?: Equipment[];
}): OfficialPlan {
  return base({ kind: "program", ...opts });
}
