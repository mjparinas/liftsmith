import type { PlateStock } from "./types";

// Which plates go on each side of the bar. Works in the gym's own unit so 45 lb and 20 kg plates
// stay exact. Uses a bounded knapsack over hundredths, so it finds a combination whenever one
// exists (a greedy fill misses some with odd plate sets) and prefers the fewest plates.

export interface Loading {
  /** Total on the bar including the bar itself. */
  total: number;
  /** Plates for one side, heaviest first. */
  perSide: number[];
  exact: boolean;
  /**
   * Plates go on one end only (landmine and T-bar moves, `Exercise.oneEnd`): `perSide` is then everything
   * on that end, and the total is the bar plus those plates once.
   */
  oneEnd?: boolean;
  /**
   * The gym has bumper plates (`Gym.bumper`, Melvin 2026-12-05): every full-size plate is the same diameter and the
   * weight shows in its thickness and colour. Only changes how the plates are drawn (`plateStyle`), never the maths.
   */
  bumper?: boolean;
}

const SCALE = 100;

/** What can go on one end: half the plates (a pair each) on a normal bar, every plate when only one end is loaded. */
function sidesAvailable(plates: PlateStock[], oneEnd = false): { w: number; pairs: number }[] {
  return plates
    .map((p) => ({ w: Math.round(p.weight * SCALE), pairs: oneEnd ? p.count : Math.floor(p.count / 2) }))
    .filter((p) => p.w > 0 && p.pairs > 0)
    .sort((a, b) => b.w - a.w);
}

/** Fewer plates wins; on a tie, the one with the heavier first plate (how lifters load a bar). */
function better(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return a.length < b.length;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! > b[i]!;
  return false;
}

type ReachableCache = { best: Map<number, number[]>; sums: number[] };
const REACHABLE_CACHE = new Map<string, ReachableCache>();
const MAX_REACHABLE_CACHE = 64;

/** Every per-side load you can make, with the fewest-plates way to make it, plus sorted sums. Cached by plate stock. */
function reachableAll(plates: PlateStock[], oneEnd = false): ReachableCache {
  const sides = sidesAvailable(plates, oneEnd);
  const key = sides.map((p) => `${p.w}:${p.pairs}`).join(",");
  const hit = REACHABLE_CACHE.get(key);
  if (hit) return hit;
  const best = new Map<number, number[]>([[0, []]]);
  for (const { w, pairs } of sides) {
    const entries = [...best.entries()];
    for (const [sum, combo] of entries) {
      for (let k = 1; k <= pairs; k++) {
        const s = sum + w * k;
        // `sides` is sorted heaviest-first, so appending `w` keeps `next` sorted descending.
        const next = [...combo, ...Array(k).fill(w)];
        const cur = best.get(s);
        if (!cur || better(next, cur)) best.set(s, next);
      }
    }
  }
  const sums = [...best.keys()].sort((a, b) => a - b);
  const res: ReachableCache = { best, sums };
  if (REACHABLE_CACHE.size >= MAX_REACHABLE_CACHE) REACHABLE_CACHE.clear();
  REACHABLE_CACHE.set(key, res);
  return res;
}

/** Index of first element in ascending `arr` that is >= `target`. */
function lowerBound(arr: readonly number[], target: number): number {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid]! < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Load `target` on a bar of `bar` with the plates owned. Returns the exact loading when possible,
 * otherwise the nearest one (below wins a tie, because a lighter set is the safer miss). With `oneEnd`
 * (a landmine), every plate goes on the one free end and the whole bar still counts in the total.
 */
export function loadBar(target: number, bar: number, plates: PlateStock[], oneEnd = false): Loading {
  const ends = oneEnd ? 1 : 2;
  const barU = Math.round(bar * SCALE);
  const wantSide = Math.max(0, (Math.round(target * SCALE) - barU) / ends);
  const { best, sums } = reachableAll(plates, oneEnd);
  const i = lowerBound(sums, wantSide);
  let pick = 0;
  let dist = Infinity;
  if (i > 0) {
    const s = sums[i - 1]!;
    pick = s;
    dist = Math.abs(s - wantSide);
  }
  if (i < sums.length) {
    const s = sums[i]!;
    const d = Math.abs(s - wantSide);
    if (d < dist - 1e-9 || (Math.abs(d - dist) < 1e-9 && s < pick)) {
      pick = s;
      dist = d;
    }
  }
  const perSide = best.get(pick)!.map((w) => w / SCALE);
  return { total: (barU + pick * ends) / SCALE, perSide, exact: dist < 1e-9, ...(oneEnd ? { oneEnd: true } : {}) };
}

/** Next loadable bar total strictly above (`dir = 1`) or below (`dir = -1`) `cur`, or null if none exists. */
export function stepBar(cur: number, dir: 1 | -1, bar: number, plates: PlateStock[], oneEnd = false): number | null {
  const ends = oneEnd ? 1 : 2;
  const barU = Math.round(bar * SCALE);
  const { sums } = reachableAll(plates, oneEnd);
  const wantSide = ((cur + (dir > 0 ? 1e-6 : -1e-6)) * SCALE - barU) / ends;
  if (dir > 0) {
    let i = lowerBound(sums, wantSide);
    while (i < sums.length && (barU + sums[i]! * ends) / SCALE <= cur + 1e-6) i++;
    return i < sums.length ? (barU + sums[i]! * ends) / SCALE : null;
  }
  let i = lowerBound(sums, wantSide) - 1;
  while (i >= 0 && (barU + sums[i]! * ends) / SCALE >= cur - 1e-6) i--;
  return i >= 0 ? (barU + sums[i]! * ends) / SCALE : null;
}

/** Mark a loading as bumper plates when the gym has them (`Gym.bumper`), so the 2D and 3D bars draw them that way. */
export function withBumpers(loading: Loading, bumper: boolean | undefined): Loading {
  return bumper ? { ...loading, bumper: true } : loading;
}

/** The loadable totals nearest below and above a target (for "can't make 101, try 100 or 102.5"). */
export function nearestLoads(target: number, bar: number, plates: PlateStock[]): { below: number; above: number | null } {
  const barU = Math.round(bar * SCALE);
  const { sums } = reachableAll(plates, false);
  let below = bar;
  let above: number | null = null;
  for (const s of sums) {
    const t = (barU + s * 2) / SCALE;
    if (t <= target + 1e-9) below = t;
    else if (above === null) {
      above = t;
      break;
    }
  }
  return { below, above };
}

/** The smallest jump the plates allow (two of the lightest plate, or one when only one end is loaded). */
export function smallestJump(plates: PlateStock[], oneEnd = false): number {
  const light = sidesAvailable(plates, oneEnd).at(-1);
  return light ? (light.w * (oneEnd ? 1 : 2)) / SCALE : 0;
}

export type PlateHue = "red" | "blue" | "yellow" | "green" | "white" | "black" | "silver" | "orange" | "purple";

/**
 * One colour per plate size, so no two plates in a set look alike (Melvin, 2026-11-11: "every plate
 * should be a different colour"). The big plates use the competition colours (25 kg / 55 lb red,
 * 20 kg / 45 lb blue, 15 kg / 35 lb yellow, 10 kg / 25 lb green, 5 kg / 10 lb white). The change
 * plates follow the powerlifting habit of black and chrome instead of repeating red and blue.
 */
export const PLATE_HUES: Record<"kg" | "lb", Record<string, PlateHue>> = {
  kg: {
    25: "red",
    20: "blue",
    15: "yellow",
    10: "green",
    5: "white",
    2.5: "black",
    2: "purple",
    1.5: "orange",
    1.25: "silver",
    1: "purple",
    0.5: "orange",
  },
  lb: {
    55: "red",
    45: "blue",
    35: "yellow",
    25: "green",
    10: "white",
    5: "black",
    2.5: "silver",
    1.25: "orange",
    1: "purple",
    0.5: "purple",
  },
};

/** Text on each plate: dark on the light plates, white on the dark ones. */
const INK: Record<PlateHue, "dark" | "light"> = {
  red: "light",
  blue: "light",
  yellow: "dark",
  green: "dark",
  white: "dark",
  black: "light",
  silver: "dark",
  orange: "dark",
  purple: "light",
};

/**
 * Ink tone for a plate's weight number (2D graphic and 3D face labels). Matches `--plate-ink-*`.
 * Hex values for WebGL live in `PLATE_INK_FILL` (the 3D stage has no CSS variables).
 */
export function plateInk(weight: number, unit: "kg" | "lb"): "dark" | "light" {
  return INK[hueFor(weight, unit)];
}

/** Solid ink colours matching `--plate-ink-dark` / `--plate-ink-light` (WebGL can't read CSS tokens). */
export const PLATE_INK_FILL: Record<"dark" | "light", string> = {
  dark: "#0b0e12",
  light: "#ffffff",
};

/**
 * Hex fills matching `--plate-*` in globals.css (dark theme). The 3D demo stage is always dark, so
 * WebGL materials use these instead of CSS variables.
 */
export const PLATE_FILL: Record<PlateHue, string> = {
  red: "#d33b3b",
  blue: "#2f6fdb",
  yellow: "#e7b416",
  green: "#2e9e5b",
  white: "#ececec",
  black: "#23282f",
  silver: "#a7b1bd",
  orange: "#f07a2a",
  purple: "#7445e0",
};

/** Solid fill for a plate weight (same palette as the plate calculator). */
export function plateFill(weight: number, unit: "kg" | "lb"): string {
  return PLATE_FILL[hueFor(weight, unit)];
}

/** A plate size not in the table (a custom one) gets the colour of the nearest size below it. */
function hueFor(weight: number, unit: "kg" | "lb"): PlateHue {
  const table = PLATE_HUES[unit];
  const exact = table[String(weight)];
  if (exact) return exact;
  const below = Object.keys(table)
    .map(Number)
    .filter((w) => w <= weight)
    .sort((a, b) => b - a)[0];
  return below === undefined ? "silver" : table[String(below)]!;
}

/**
 * The lightest plate that's full size in a bumper set (5 kg, 10 lb). Lighter ones are change plates, which stay small
 * like iron plates.
 */
export const BUMPER_MIN_KG = 4.5;

/**
 * Smallest drawn plate height that still gets a weight number (2D bar graphic and 3D face stamps).
 * Covers 5 lb / 2.5 lb and 5 kg / 2.5 kg / 1.25 kg; only the tiniest change plates stay blank.
 */
export const PLATE_LABEL_MIN_HEIGHT = 37;

/**
 * How a plate is drawn: colours are CSS tokens (globals.css), so they follow light and dark mode. With `bumper`, a
 * full-size plate (`BUMPER_MIN_KG` and up) is the full height whatever it weighs, and heavier ones are thicker.
 */
export function plateStyle(
  weight: number,
  unit: "kg" | "lb",
  bumper = false,
): { hue: PlateHue; fill: string; text: string; rim: string; height: number; width: number } {
  const kg = unit === "kg" ? weight : weight * 0.45359237;
  const t = Math.min(1, Math.max(0, kg / 25));
  const full = bumper && kg >= BUMPER_MIN_KG;
  const height = full ? 100 : 34 + Math.round(t * 66);
  const width = full ? 8 + Math.round(t * 10) : kg >= 15 ? 14 : kg >= 5 ? 11 : 8;
  const hue = hueFor(weight, unit);
  const fill = `var(--plate-${hue})`;
  return {
    hue,
    fill,
    text: `var(--plate-ink-${INK[hue]})`,
    // The rim stands in for the plate's colour on the black, chrome and neon finishes.
    rim: hue === "black" ? "var(--plate-rim-black)" : fill,
    height,
    width,
  };
}
