import { PLATE_FILL, plateFill, plateStyle, type Loading } from "@/lib/plates";
import type { Unit } from "@/lib/types";

import type { PoleDisc } from "./rig";

// Turns a real bar loading (`loadBar`) into disc sizes and sleeve positions for the 3D/2D demos.
// Without a loading the demos keep their fixed decorative stack.

/** A disc on one sleeve: radius and thickness in demo metres, centre at ±z from the bar middle. */
export interface DemoDisc {
  r: number;
  w: number;
  z: number;
  /** Solid fill from the plate calculator palette (`PLATE_FILL`). */
  color: string;
  /**
   * Weight number stamped on the plate face ("10", "25"), when the disc is big enough to read (same cut-off
   * as the 2D plate graphic). Drawn like a real plate: number over unit, once on each side of the face
   * (left upright, right upside down), white ink. Decorative stacks leave this out.
   */
  labelNum?: string;
  /** Gym unit under `labelNum` ("kg" / "lb"); rendered uppercase, tight under the number. */
  labelUnit?: Unit;
}

/** Weight number for a plate face; point decimals, no language catalogues (site demos import this). */
export function plateFaceNum(weight: number): string {
  const r = Math.round(weight * 100) / 100;
  return Number.isInteger(r) ? String(r) : String(r);
}

/** Decorative three-disc look when the workout hasn't passed a real loading (competition colours). Plates sit flush — no gaps (Melvin, 2026-12-01). */
export const DECORATIVE: readonly DemoDisc[] = [
  { r: 0.225, w: 0.05, z: 0.5 + 0.05 / 2, color: PLATE_FILL.red },
  { r: 0.19, w: 0.035, z: 0.5 + 0.05 + 0.035 / 2, color: PLATE_FILL.blue },
  { r: 0.14, w: 0.025, z: 0.5 + 0.05 + 0.035 + 0.025 / 2, color: PLATE_FILL.yellow },
];

/** Small-bar decorative stack (curls / skull crushers), flush from the collar. */
export const DECORATIVE_SMALL: readonly DemoDisc[] = (() => {
  const scaleR = 0.55,
    scaleW = 0.6,
    collar = 0.42;
  let z = collar;
  return DECORATIVE.map((d) => {
    const w = d.w * scaleW;
    z += w / 2;
    const disc = { r: d.r * scaleR, w, z, color: d.color };
    z += w / 2;
    return disc;
  });
})();

/** Trap-bar decorative stack (two discs per sleeve), flush. */
export const DECORATIVE_TRAP: readonly DemoDisc[] = [
  { r: 0.225, w: 0.05, z: 0.42 + 0.05 / 2, color: PLATE_FILL.red },
  { r: 0.19, w: 0.035, z: 0.42 + 0.05 + 0.035 / 2, color: PLATE_FILL.blue },
];

const MAX_DISCS = 8;
/** No air between plates on the sleeve — they sit face to face (Melvin, 2026-12-01). */
const GAP = 0;

/** Stable key so the scene rebuilds only when the stack or unit actually changes. */
export function loadingKey(loading?: Loading | null, unit?: Unit | null): string {
  if (!loading || !unit) return "";
  return `${unit}:${loading.oneEnd ? 1 : 0}:${loading.perSide.join(",")}${loading.bumper ? ":b" : ""}`;
}

/** Stable key for hex dumbbell size + stamp (rebuild when the set weight or unit changes). */
export function bellKey(weight?: number | null, unit?: Unit | null): string {
  const u = unit === "kg" ? "kg" : "lb";
  if (weight == null || !Number.isFinite(weight)) return `d:${u}`;
  return `${u}:${weight}`;
}

/** Decorative one-hand weight when the workout hasn't passed a real dumbbell load. */
export function decorativeBellWeight(unit?: Unit | null): number {
  return unit === "kg" ? 10 : 20;
}

/**
 * Hex dumbbell head size from one-hand weight. Heavier → larger heads and a longer handle, roughly like a
 * rubber hex rack (light 5 lb / 2 kg up to ~100 lb / 45 kg).
 * The handle ends inside each head — never past the outer face — so it can't poke through the stamp.
 */
export function bellHeadSize(
  weight: number,
  unit: Unit,
): { r: number; w: number; z: number; handle: number; handleR: number; labelNum: string; labelUnit: Unit } {
  const kg = unit === "lb" ? weight * 0.45359237 : weight;
  // sqrt so 5→20→50→100 grows in clear steps without the 100s becoming cartoonish.
  const t = Math.min(1.2, Math.max(0, (Math.sqrt(Math.max(kg, 0.5)) - Math.sqrt(2)) / (Math.sqrt(40) - Math.sqrt(2))));
  const r = 0.048 + t * 0.055;
  const w = 0.04 + t * 0.05;
  const z = 0.088 + t * 0.045;
  // Grip only — stop at each head's inner face so the chrome never enters the stamped head.
  const handle = Math.max(0.08, 2 * (z - w / 2) - 0.002);
  return {
    r,
    w,
    z,
    handle,
    handleR: 0.014 + t * 0.008,
    labelNum: plateFaceNum(weight),
    labelUnit: unit,
  };
}

/**
 * Map a plate weight to demo radius and thickness, scaled for small bars. With `bumper` (the gym's bumper plates), every
 * full-size plate has the same radius and its weight shows in thickness (`plateStyle`).
 */
export function discSize(weight: number, unit: Unit, scale = 1, bumper = false): { r: number; w: number; color: string } {
  const s = plateStyle(weight, unit, bumper);
  const t = Math.min(1, Math.max(0, (s.height - 34) / 66));
  const r = (0.12 + t * 0.105) * scale;
  const w = (0.018 + ((s.width - 8) / 6) * 0.032) * (scale < 1 ? 0.6 : 1);
  return { r, w, color: plateFill(weight, unit) };
}

/**
 * Stack plates on one sleeve, heaviest nearest the collar (same order as PlateBar).
 * `collarZ` is where the first plate's inner face starts.
 */
export function sleeveStack(perSide: readonly number[], unit: Unit, collarZ: number, scale = 1, bumper = false): DemoDisc[] {
  const out: DemoDisc[] = [];
  let z = collarZ;
  for (const weight of perSide.slice(0, MAX_DISCS)) {
    const { r, w, color } = discSize(weight, unit, scale, bumper);
    // Same readability cut-off as PlateBar (height > 48): tiny change plates stay unlabelled.
    const tall = plateStyle(weight, unit, bumper).height > 48;
    z += w / 2;
    out.push({
      r,
      w,
      z,
      color,
      ...(tall ? { labelNum: plateFaceNum(weight), labelUnit: unit } : {}),
    });
    z += w / 2 + GAP;
  }
  return out;
}

/** Discs for a full olympic / ez bar, or the decorative default when loading is missing. */
export function barDiscs(loading: Loading | null | undefined, unit: Unit | null | undefined, small: boolean): DemoDisc[] {
  if (!loading || !unit) return small ? [...DECORATIVE_SMALL] : [...DECORATIVE];
  const collar = small ? 0.42 : 0.5;
  const scale = small ? 0.55 : 1;
  return sleeveStack(loading.perSide, unit, collar, scale, !!loading.bumper);
}

/** Discs for a trap bar sleeve. */
export function trapDiscs(loading: Loading | null | undefined, unit: Unit | null | undefined): DemoDisc[] {
  if (!loading || !unit) return [...DECORATIVE_TRAP];
  return sleeveStack(loading.perSide, unit, 0.42, 1, !!loading.bumper);
}

/**
 * Discs for a landmine sleeve (heaviest nearest the hands). `null` when there's no loading (keep the
 * pole's single default disc); empty when the bar is unloaded.
 */
export function poleDiscs(loading: Loading | null | undefined, unit: Unit | null | undefined): PoleDisc[] | null {
  if (!loading?.oneEnd || !unit) return null;
  if (!loading.perSide.length) return [];
  return loading.perSide.slice(0, MAX_DISCS).map((w) => {
    const { r, w: thick } = discSize(w, unit, 1, !!loading.bumper);
    return { r, w: thick };
  });
}

/** Radii only (from `poleDiscs`); kept for callers that don't need thickness. */
export function poleRadii(loading: Loading | null | undefined, unit: Unit | null | undefined): number[] | null {
  const discs = poleDiscs(loading, unit);
  return discs === null ? null : discs.map((d) => d.r);
}
