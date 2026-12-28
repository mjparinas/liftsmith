// The public protein calculator: the app's shared food targets (foodTargets.ts) for a visitor's age, weight and goal.
import { PROTEIN_PER_KG, type MacroGoal } from "./calculators";
import { defaultProfile } from "./defaults";
import { foodTargets } from "./foodTargets";
import { stringToolQuery, toKg, validNum } from "./publicToolQuery";
import { MIN_AGE } from "./teen";
import type { Unit } from "./types";

const NOW = Date.UTC(2026, 5, 17, 12);

export type ProteinToolState = { unit: Unit; weight: string; age: string; goal: MacroGoal; meals: string };
export const PROTEIN_DEFAULTS: ProteinToolState = { unit: "kg", weight: "75", age: "30", goal: "maintain", meals: "4" };
export const proteinQuery = stringToolQuery(
  PROTEIN_DEFAULTS,
  { unit: "u", weight: "w", age: "age", goal: "g", meals: "meals" },
  { unit: ["kg", "lb"], goal: ["cut", "maintain", "bulk"], meals: ["2", "3", "4", "5", "6"] },
  ["weight"],
);

export const PROTEIN_WEIGHT: Record<Unit, readonly [number, number]> = { kg: [25, 350], lb: [55, 770] };

export function proteinResult(o: { kg: number; age: number; goal: MacroGoal; meals: number }) {
  const profile = {
    ...defaultProfile(NOW),
    bodyweight: o.kg,
    birthYear: new Date(NOW).getFullYear() - o.age,
    tdee: { goal: o.goal },
  };
  const f = foodTargets([], [], profile, NOW);
  return {
    protein: f.protein,
    goal: f.goal,
    teen: f.teen,
    perKg: PROTEIN_PER_KG[f.goal],
    perMeal: Math.round(f.protein / o.meals),
  };
}

export function proteinFromState(s: ProteinToolState) {
  const [lo, hi] = PROTEIN_WEIGHT[s.unit];
  const weight = validNum(s.weight, lo, hi);
  const age = validNum(s.age, MIN_AGE, 100, true);
  if (weight === null || age === null) return null;
  return proteinResult({ kg: toKg(weight, s.unit), age, goal: s.goal, meals: Number(s.meals) });
}
