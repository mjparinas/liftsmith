import type { AppEvent } from "./types";

// What an import brought in, for the result card on Settings › Data (ImportCsv.tsx; docs/decisions/delightful-extras.md):
// the dates it covers and the heaviest set found, the weights the plan now starts from. Pure, from the imported events.

export interface ImportResult {
  /** First and last set brought in (ms). */
  from: number;
  to: number;
  /** The heaviest loaded set: its exercise, kilograms and reps. Null when every set was bodyweight or cardio. */
  heaviest: { exerciseId: string; kg: number; reps: number } | null;
}

export function importResult(events: readonly AppEvent[]): ImportResult | null {
  let from = Infinity;
  let to = -Infinity;
  let heaviest: ImportResult["heaviest"] = null;
  for (const e of events) {
    if (e.type !== "set") continue;
    from = Math.min(from, e.at);
    to = Math.max(to, e.at);
    if (e.distanceM || e.weight <= 0 || e.reps <= 0) continue;
    // Ties go to the set with more reps.
    if (!heaviest || e.weight > heaviest.kg || (e.weight === heaviest.kg && e.reps > heaviest.reps))
      heaviest = { exerciseId: e.exerciseId, kg: e.weight, reps: e.reps };
  }
  return from === Infinity ? null : { from, to, heaviest };
}
