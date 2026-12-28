// The public gym weight converter: kilograms and pounds, with the nearest common dumbbell in the other unit.
import { convertWeight, otherUnit, stringToolQuery } from "./publicToolQuery";
import type { Unit } from "./types";

export type ConverterState = { unit: Unit; weight: string; count: string };
export const CONVERTER_DEFAULTS: ConverterState = { unit: "kg", weight: "20", count: "1" };
export const converterQuery = stringToolQuery(
  CONVERTER_DEFAULTS,
  { unit: "u", weight: "w", count: "n" },
  { unit: ["kg", "lb"], count: ["1", "2"] },
  ["weight"],
);

export function nearestDumbbell(
  value: number,
  unit: Unit,
  dumbbells: Record<Unit, readonly number[]>,
): { weight: number; unit: Unit; converted: number } {
  const to = otherUnit(unit);
  const v = convertWeight(value, unit, to);
  const list = dumbbells[to];
  const weight = list.reduce((best, x) => (Math.abs(x - v) < Math.abs(best - v) ? x : best), list[0]!);
  return { weight, unit: to, converted: convertWeight(weight, to, unit) };
}
