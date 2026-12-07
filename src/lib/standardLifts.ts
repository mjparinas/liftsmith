// The four barbell lifts on /strength-standards/, and the body-weight bands those pages group by.
// One source for the server rebuild (src/server/standards.ts) and Forge Score (src/lib/strength.ts), so the app
// and the public page mean the same cell. Decision: docs/decisions/stats-and-recovery-map.md "Forge Score".

export const STANDARD_LIFTS = ["back-squat", "bench-press", "deadlift", "overhead-press"] as const;
export type StandardLift = (typeof STANDARD_LIFTS)[number];
export const isStandardLift = (x: unknown): x is StandardLift => typeof x === "string" && (STANDARD_LIFTS as readonly string[]).includes(x);
export type Sex = "male" | "female";

/** Lifters a body-weight group needs before it's shown, and before Forge Score uses it. */
export const MIN_CELL = 30;
/** Band 0 is everyone of that sex together. Forge Score never uses it: it isn't a body-weight match. */
export const ALL = 0;

/** Body-weight groups, 10 kg wide; the first and last are open ("under 60", "120 and up"). */
export const BANDS: Record<Sex, { lo: number; hi: number }> = { male: { lo: 60, hi: 120 }, female: { lo: 50, hi: 100 } };
export function bandOf(sex: Sex, kg: number): number {
  const { lo, hi } = BANDS[sex];
  if (kg < lo) return lo - 10;
  if (kg >= hi) return hi;
  return Math.floor(kg / 10) * 10;
}
/** Every band of a sex, lightest first. */
export const bandsOf = (sex: Sex) => {
  const out: number[] = [];
  for (let b = BANDS[sex].lo - 10; b <= BANDS[sex].hi; b += 10) out.push(b);
  return out;
};

/** One dense cell: the median estimated max (kg) for a lift, sex and weight band. */
export interface LiveMedian {
  lift: StandardLift;
  sex: Sex;
  band: number;
  n: number;
  p50: number;
}

/**
 * The median estimated max (kg) for this lift in the lifter's sex and weight band, when that cell has enough
 * people. Anything else (another lift, no sex, a thin cell, the all-weights row) is null and the caller stays
 * on the catalogue standard.
 */
export function liveMedian(
  cells: readonly LiveMedian[] | null | undefined,
  exerciseId: string,
  sex: Sex | undefined,
  bodyweightKg: number,
): number | null {
  if (!cells || !sex || !isStandardLift(exerciseId)) return null;
  const band = bandOf(sex, bodyweightKg);
  const cell = cells.find((c) => c.lift === exerciseId && c.sex === sex && c.band === band);
  if (!cell || cell.n < MIN_CELL || !(cell.p50 > 0)) return null;
  return cell.p50;
}
