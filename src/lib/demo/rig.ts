// The exercise demo rig (Melvin approved the 3D hologram wireframe, 2026-11-09). Pure maths, no
// three.js, so it runs in node tests. Coordinates are metres: x forward, y up, z to the lifter's
// right. Each exercise is a pose function of one phase value d (0 start, 1 the far end of the rep);
// male and female bodies are bone lengths plus shape tables, so both share every exercise's motion.

export type Vec = [number, number, number];
export type Side = "L" | "R";

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: Vec) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: Vec): Vec => mul(a, 1 / (len(a) || 1));
export const V = (x: number, y: number, z = 0): Vec => [x, y, z];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const rad = (deg: number) => (deg * Math.PI) / 180;

/** Two-bone IK: the middle joint for a chain from A towards T, bent towards the pole. */
export function ik(A: Vec, T: Vec, l1: number, l2: number, pole: Vec): Vec {
  const v = sub(T, A);
  const d = clamp(len(v), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const dir = norm(v);
  let p = sub(pole, mul(dir, dot(pole, dir)));
  if (len(p) < 1e-6) p = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  p = norm(p);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return add(A, add(mul(dir, l1 * Math.cos(a)), mul(p, l1 * Math.sin(a))));
}

/** Linear lookup in a [t, ...values] table. */
export function interp(tab: readonly (readonly number[])[], t: number, col: number): number {
  if (t <= tab[0][0]) return tab[0][col];
  for (let i = 1; i < tab.length; i++)
    if (t <= tab[i][0]) {
      const t0 = tab[i - 1][0],
        t1 = tab[i][0];
      return lerp(tab[i - 1][col], tab[i][col], (t - t0) / (t1 - t0));
    }
  return tab[tab.length - 1][col];
}

// ---------- body types: bone lengths + shape tables (side profile [t, front, back], front profile [t, outer, inner]) ----------
type Tab = number[][];
export interface Body {
  s: number;
  shin: number;
  thigh: number;
  torso: number;
  upper: number;
  fore: number;
  neck: number;
  /** How far below the top of the torso the shoulder joints sit, so the arms hang from the shoulders, not the neck. */
  shDrop: number;
  shW: number;
  hipW: number;
  head: [number, number];
  jaw: number;
  chin: number;
  hand: number;
  def: number;
  hair?: boolean;
  torsoSide: Tab;
  torsoFront: Tab;
  side: { thigh: Tab; shin: Tab; upper: Tab; fore: Tab };
  front: { thigh: Tab; shin: Tab; upper: Tab; fore: Tab };
}
export type BodyKey = "male" | "female";

export const BODIES: Record<BodyKey, Body> = {
  male: {
    s: 1,
    shin: 0.45,
    thigh: 0.45,
    torso: 0.52,
    upper: 0.3,
    fore: 0.28,
    // Longer slender neck so the head sits clear of the trap shelf (Melvin, 2026-12-01).
    neck: 0.11,
    shDrop: 0.05,
    shW: 0.21,
    hipW: 0.095,
    head: [0.088, 0.115],
    jaw: 0.066,
    chin: 0.04,
    hand: 0.038,
    def: 0.3,
    torsoSide: [
      [-0.12, 0.08, 0.094],
      [-0.04, 0.1, 0.132],
      [0.04, 0.109, 0.15],
      [0.16, 0.109, 0.128],
      [0.32, 0.102, 0.09],
      [0.48, 0.108, 0.1],
      [0.66, 0.132, 0.126],
      [0.8, 0.154, 0.138],
      // Trap shelf stays athletic at the shoulder line, then tapers cleanly into a slender neck cylinder.
      [0.92, 0.13, 0.136],
      [0.99, 0.092, 0.108],
      [1.05, 0.054, 0.058],
      [1.12, 0.044, 0.044],
      [1.24, 0.043, 0.044],
    ],
    torsoFront: [
      [-0.12, 0.092],
      [-0.04, 0.146],
      [0.04, 0.16],
      [0.16, 0.152],
      [0.34, 0.138],
      [0.54, 0.164],
      [0.72, 0.214],
      [0.86, 0.234],
      [0.93, 0.216],
      [0.99, 0.148],
      [1.04, 0.076],
      [1.11, 0.052],
      [1.24, 0.049],
    ],
    side: {
      thigh: [
        [0, 0.092, 0.094],
        [0.24, 0.094, 0.088],
        [0.54, 0.082, 0.074],
        [0.82, 0.061, 0.056],
        [1, 0.05, 0.049],
      ],
      shin: [
        [0, 0.05, 0.049],
        [0.22, 0.046, 0.078],
        [0.42, 0.042, 0.068],
        [0.7, 0.032, 0.037],
        [1, 0.029, 0.031],
      ],
      upper: [
        [0, 0.064, 0.067],
        [0.18, 0.068, 0.07],
        [0.38, 0.059, 0.065],
        [0.6, 0.061, 0.058],
        [0.82, 0.049, 0.048],
        [1, 0.042, 0.042],
      ],
      fore: [
        [0, 0.042, 0.042],
        [0.2, 0.05, 0.046],
        [0.46, 0.04, 0.036],
        [0.76, 0.029, 0.027],
        [1, 0.024, 0.024],
      ],
    },
    front: {
      thigh: [
        [0, 0.095, 0.076],
        [0.28, 0.101, 0.076],
        [0.58, 0.085, 0.067],
        [0.84, 0.06, 0.057],
        [1, 0.05, 0.047],
      ],
      shin: [
        [0, 0.05, 0.047],
        [0.22, 0.062, 0.062],
        [0.45, 0.054, 0.05],
        [0.75, 0.034, 0.031],
        [1, 0.031, 0.029],
      ],
      upper: [
        [0, 0.068, 0.064],
        [0.18, 0.074, 0.056],
        [0.38, 0.06, 0.05],
        [0.58, 0.054, 0.05],
        [0.8, 0.048, 0.045],
        [1, 0.043, 0.041],
      ],
      fore: [
        [0, 0.043, 0.041],
        [0.2, 0.055, 0.046],
        [0.46, 0.043, 0.036],
        [0.76, 0.03, 0.027],
        [1, 0.026, 0.024],
      ],
    },
  },
  female: {
    s: 0.93,
    shin: 0.42,
    thigh: 0.43,
    torso: 0.48,
    upper: 0.275,
    fore: 0.255,
    neck: 0.1,
    shDrop: 0.045,
    shW: 0.18,
    hipW: 0.092,
    head: [0.083, 0.108],
    jaw: 0.056,
    chin: 0.032,
    hand: 0.032,
    def: 0.14,
    hair: true,
    torsoSide: [
      [-0.12, 0.075, 0.09],
      [-0.04, 0.09, 0.122],
      [0.04, 0.096, 0.136],
      [0.15, 0.094, 0.124],
      [0.32, 0.082, 0.076],
      [0.48, 0.086, 0.084],
      [0.64, 0.124, 0.102],
      [0.75, 0.138, 0.108],
      [0.85, 0.116, 0.108],
      // Trap shelf, then a slender neck so the head sits cleanly above the shoulders (Melvin, 2026-12-01).
      [0.94, 0.092, 0.102],
      [1.0, 0.068, 0.076],
      [1.06, 0.045, 0.046],
      [1.13, 0.036, 0.036],
      [1.24, 0.035, 0.036],
    ],
    torsoFront: [
      [-0.12, 0.088],
      [-0.04, 0.146],
      [0.04, 0.166],
      [0.15, 0.16],
      [0.36, 0.12],
      [0.54, 0.14],
      [0.72, 0.168],
      [0.86, 0.186],
      [0.93, 0.172],
      [0.99, 0.118],
      [1.05, 0.06],
      [1.12, 0.041],
      [1.24, 0.039],
    ],
    side: {
      thigh: [
        [0, 0.088, 0.09],
        [0.24, 0.085, 0.083],
        [0.54, 0.071, 0.065],
        [0.84, 0.052, 0.048],
        [1, 0.044, 0.042],
      ],
      shin: [
        [0, 0.044, 0.042],
        [0.22, 0.041, 0.067],
        [0.42, 0.038, 0.058],
        [0.7, 0.028, 0.032],
        [1, 0.025, 0.027],
      ],
      upper: [
        [0, 0.052, 0.054],
        [0.18, 0.055, 0.056],
        [0.38, 0.047, 0.052],
        [0.6, 0.047, 0.045],
        [0.82, 0.04, 0.039],
        [1, 0.034, 0.034],
      ],
      fore: [
        [0, 0.034, 0.034],
        [0.2, 0.04, 0.037],
        [0.46, 0.032, 0.029],
        [0.76, 0.024, 0.022],
        [1, 0.02, 0.02],
      ],
    },
    front: {
      thigh: [
        [0, 0.091, 0.07],
        [0.28, 0.09, 0.071],
        [0.58, 0.074, 0.061],
        [0.84, 0.053, 0.05],
        [1, 0.044, 0.041],
      ],
      shin: [
        [0, 0.044, 0.041],
        [0.22, 0.054, 0.052],
        [0.45, 0.046, 0.043],
        [0.75, 0.029, 0.027],
        [1, 0.026, 0.024],
      ],
      upper: [
        [0, 0.056, 0.054],
        [0.18, 0.06, 0.046],
        [0.38, 0.048, 0.041],
        [0.58, 0.044, 0.04],
        [0.8, 0.039, 0.036],
        [1, 0.034, 0.033],
      ],
      fore: [
        [0, 0.034, 0.033],
        [0.2, 0.043, 0.037],
        [0.46, 0.034, 0.029],
        [0.76, 0.025, 0.022],
        [1, 0.021, 0.02],
      ],
    },
  },
};

export const MIDFOOT = 0.07;
export const ANKLE_H = 0.08;
/** Heel and toe offsets about the ankle with the foot flat (pitched by `Pose.foot`). */
const HEEL_X = -0.055,
  TOE_X = 0.18,
  SOLE_Y = -0.075;
/**
 * How far the toe tip drops below its flat-foot height when the toes point `deg` down. A jump
 * raises the ankle by this much plus its flight, or the pointed toes stay on (or sink into) the
 * floor and the figure looks like it's doing a calf raise instead of leaving the ground.
 */
export const toeDrop = (B: Body, deg: number) => {
  const p = rad(deg);
  return TOE_X * B.s * Math.sin(p) + SOLE_Y * (1 - Math.cos(p));
};

// ---------- poses ----------
/** One value per side, or the same value mirrored across the body (z flipped for the left side). */
export type PerSide<T> = T | { L: T; R: T };

/** What the lifter holds: a barbell at `bar`, a cambered EZ bar, a trap bar, a weight in each hand (or one, or one held in both), a cable handle, an ab wheel. */
export type Load = "barbell" | "ezbar" | "trapbar" | "dumbbell" | "kettlebell" | "ball" | "handle" | "wheel" | "none";
/** Which hands hold the load, or "feet": one dumbbell squeezed between the feet (dumbbell leg curls). */
export type Hold = "each" | "centre" | "R" | "feet";
/**
 * How a dumbbell sits in the hand, as the handle's direction (Melvin, 2026-12-03: several demos held them a quarter
 * turn off). Every one stays square to the forearm.
 * - "side" (the default): an overhand or underhand grip, the handle side to side (presses, curls, front raises,
 *   wide rows, dumbbells in front of the thighs).
 * - "fore": palms in, the handle front to back (at the sides for carries, lunges and shrugs, rows, neutral-grip
 *   presses, lateral raises and chest flys).
 * - "neutral": palms in, turning with the forearm, so the handle stands upright once the forearm points forward or
 *   back (hammer curls, kickbacks, thumbs-up raises).
 * - "over": bent over or face down, overhand while the arms hang, the handles in one line, and upright once the
 *   arms are out wide (rear delt flies, reverse flys).
 * - "thumbs": palms in while the arms hang, turning thumbs up as they go out to the side (T raises).
 */
export type BellGrip = "side" | "fore" | "neutral" | "over" | "thumbs";

/** `t` with its part along the unit `f` taken out, as a unit vector; null when little is left. */
function square(t: Vec, f: Vec): Vec | null {
  const k = t[0] * f[0] + t[1] * f[1] + t[2] * f[2];
  const v: Vec = [t[0] - k * f[0], t[1] - k * f[1], t[2] - k * f[2]];
  const n = Math.hypot(v[0], v[1], v[2]);
  return n < 0.25 ? null : [v[0] / n, v[1] / n, v[2] / n];
}

/** Which way a dumbbell's handle points for a hand at `hand` on a forearm from `elbow`. Always a unit vector. */
export function bellAxis(grip: BellGrip | undefined, elbow: Vec, hand: Vec): Vec {
  const d: Vec = [hand[0] - elbow[0], hand[1] - elbow[1], hand[2] - elbow[2]];
  const l = Math.hypot(d[0], d[1], d[2]) || 1;
  const f: Vec = [d[0] / l, d[1] / l, d[2] / l];
  const side = (): Vec => square([0, 0, 1], f) ?? square([1, 0, 0], f)!;
  const fore = (): Vec => square([1, 0, 0], f) ?? square([0, 0, 1], f)!;
  if (grip === "over") {
    // forearm × front: side to side under a hanging arm, upright beside one held out wide
    const n = Math.hypot(f[1], f[2]);
    return n < 0.25 ? side() : [0, f[2] / n, -f[1] / n];
  }
  if (grip === "neutral") {
    // forearm × side to side: front to back under a hanging arm, upright when it points forward or back
    const n = Math.hypot(f[0], f[1]);
    return n < 0.25 ? fore() : [f[1] / n, -f[0] / n, 0];
  }
  if (grip === "thumbs") {
    const t = Math.min(1, Math.abs(f[2]));
    return square([1 - t, t, 0], f) ?? fore();
  }
  return grip === "fore" ? fore() : side();
}

/**
 * How a kettlebell sits: `bar` is the way its handle runs, `bell` the way the bell hangs from the hand (Melvin,
 * 2026-12-03, after the dumbbell audit; it used to hang straight down whatever the arm did). Held in both hands the
 * handle runs side to side; in one hand it follows the dumbbell grips, palms in unless the lift says otherwise.
 * The bell hangs down, swings out in line with a long arm below shoulder height (swings, cleans on the way up),
 * and rests on the outside of the forearm once the forearm points up (racked, pressed, locked out), unless it's
 * held bottoms up.
 */
export function kbFrame(J: Joints, hold: Hold, right: boolean, grip?: BellGrip, bottomsUp?: boolean): { bar: Vec; bell: Vec } {
  const both = hold === "centre";
  const hand = both ? lerpV(J.handL, J.handR, 0.5) : right ? J.handR : J.handL;
  const elbow = both ? lerpV(J.elbowL, J.elbowR, 0.5) : right ? J.elbowR : J.elbowL;
  const sh = both ? J.shC : right ? J.shR : J.shL;
  const arm = len(sub(elbow, sh)) + len(sub(hand, elbow));
  const a = sub(hand, sh);
  const al = len(a) || 1;
  const f = norm(sub(hand, elbow));
  let bell: Vec = [0, -1, 0];
  // bottoms up: the bell balanced above the fist, in line with the forearm
  if (bottomsUp && !both) bell = f;
  else if (!both && f[1] > 0.3) bell = norm(add(mul(f, -1), [0, 0, 0.8 * (hand[2] >= J.shC[2] ? 1 : -1)]));
  else if (al > 0.8 * arm && a[1] <= 0.3 * al) bell = mul(a, 1 / al);
  const want = both ? ([0, 0, 1] as Vec) : bellAxis(grip ?? "fore", elbow, hand);
  const bar = square(want, bell) ?? square([1, 0, 0], bell) ?? square([0, 0, 1], bell)!;
  return { bar, bell };
}

/** A joint name, the midpoint of the hands ("hands"), a point just off the upper back ("upperBack", where a band wraps), a low rear anchor ("lowBack"), or a fixed point. */
export type Anchor =
  Vec | "hands" | "ankles" | "handL" | "handR" | "ankleL" | "ankleR" | "kneeL" | "kneeR" | "hipC" | "neck" | "upperBack" | "lowBack";

/**
 * A resistance band as a filled green strip through a run of anchors (e.g. hand → under the feet →
 * hand). Ankle anchors sit on the floor under the midfoot so the band reads as stood on.
 * With `loop: true` and two anchors (knees or ankles), it wraps front and back around both legs
 * like a mini-band — not a single chord on the front (Melvin, 2026-12-01).
 * With `wrap: "back"`, a hand→back→hand run goes around the sides so it never chords through the chest.
 */
export interface BandProp {
  kind: "band";
  through: Anchor[];
  /** Closed loop around the through anchors (front + back), for a mini-band above the knees. */
  loop?: boolean;
  /** Route around the torso sides (band chest / incline press), never through the body. */
  wrap?: "back";
  /** Full width of the filled strip in metres (default 0.05). */
  width?: number;
  /** Fill colour (default the demo's band green). */
  color?: string;
}

/** Scenery drawn around the figure, in the figure's own frame. */
export type Prop =
  // centre (offset from `follow` when set), full size, tilt about z (degrees); `color` paints a solid fill;
  // `steel` draws it as bright as the bars and plates (a weight stack's plates) instead of as dim furniture;
  // `rise` lifts the box by that many metres at the end of a rep (weight-stack plates), driven by the pose's d
  | { kind: "box"; at: Vec; size: Vec; tilt?: number; follow?: Anchor; color?: string; steel?: boolean; rise?: number }
  | { kind: "rail"; at: Vec; length: number; axis?: "x" | "y" | "z"; color?: string } // pull-up bar, dip bars, smith rails; `color` paints a solid bar
  // pulley cable or band; `riseTo` lifts the `to` end with the weight stack (metres at d = 1)
  | { kind: "cable"; from: Anchor; to: Anchor; riseTo?: number }
  | BandProp
  | PoleProp
  | RopeProp;

/** A disc on a landmine sleeve: radius and thickness in demo metres (same idea as a barbell plate). */
export interface PoleDisc {
  r: number;
  w: number;
}

/**
 * A landmine bar: a thick bar from a pivot on the floor to the hands, running on past them by `past`,
 * with plates on the sleeve just short of the hands. It follows the hands, so it tilts and swings as they move.
 */
export interface PoleProp {
  kind: "pole";
  from: Anchor;
  to: Anchor;
  past: number;
  /** The plate's radius (0.2 when left out; 0 draws none, for a machine's lever arm). Ignored when `plates` is set. */
  plate?: number;
  /**
   * Several discs along the sleeve (heaviest first, nearest the hands), from a real set loading.
   * An empty list draws no plates (empty bar); leave out for the single default disc.
   */
  plates?: PoleDisc[];
  /**
   * Where the sleeve plates sit relative to the hands. Default `"in"` = toward the pivot (presses).
   * `"past"` = on the free end beyond the hands (T-bar / landmine rows — plates between the legs).
   */
  sleeve?: "in" | "past";
}

/** Max discs a landmine sleeve can show (matches the demo bar's disc cap). */
export const POLE_MAX_PLATES = 8;
/** Per disc: near ring, far ring, then eight edges joining them (a short cylinder like a barbell plate). */
const POLE_PLATE_SEGS = 16 + 16 + 8;
/** POLE_SEGMENTS line segments that draw a pole: the bar as a thin tube of four lines, then up to POLE_MAX_PLATES discs. */
export const POLE_SEGMENTS = 4 + POLE_PLATE_SEGS * POLE_MAX_PLATES;
/** No air between landmine plates — they sit face to face (Melvin, 2026-12-01). */
const POLE_DISC_GAP = 0;

export function poleSegments(p: PoleProp, J: Joints): [Vec, Vec][] {
  const a = anchorAt(J, p.from),
    h = anchorAt(J, p.to);
  const d: Vec = [h[0] - a[0], h[1] - a[1], h[2] - a[2]];
  const l = Math.hypot(d[0], d[1], d[2]) || 1;
  const u: Vec = [d[0] / l, d[1] / l, d[2] / l];
  const b: Vec = [h[0] + u[0] * p.past, h[1] + u[1] * p.past, h[2] + u[2] * p.past];
  // two directions across the bar
  const side: Vec = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const n1 = norm(cross(u, side)),
    n2 = cross(u, n1);
  const off = (q: Vec, r: number, t: number): Vec => [
    q[0] + (n1[0] * Math.cos(t) + n2[0] * Math.sin(t)) * r,
    q[1] + (n1[1] * Math.cos(t) + n2[1] * Math.sin(t)) * r,
    q[2] + (n1[2] * Math.cos(t) + n2[2] * Math.sin(t)) * r,
  ];
  const out: [Vec, Vec][] = [];
  for (let i = 0; i < 4; i++) {
    const t = (i * Math.PI) / 2;
    out.push([off(a, 0.018, t), off(b, 0.018, t)]);
  }
  // plates on the sleeve nearest the hands (heaviest first when `plates` is set). Default toward the
  // pivot; `"past"` puts them on the free end beyond the hands so the grip sits under the stack
  // (T-bar / landmine row; Melvin, 2026-12-18).
  const discs: PoleDisc[] =
    p.plates !== undefined ? p.plates.slice(0, POLE_MAX_PLATES) : p.plate === 0 ? [] : [{ r: p.plate ?? 0.2, w: 0.045 }];
  const pastSleeve = p.sleeve === "past";
  // Past sleeve: first plate face right at the hands so the grip reads under the weights.
  let along = pastSleeve ? 0.02 : 0.12;
  for (let n = 0; n < POLE_MAX_PLATES; n++) {
    const disc = discs[n];
    if (!disc) {
      for (let i = 0; i < POLE_PLATE_SEGS; i++) out.push([b, b]);
      continue;
    }
    const s = pastSleeve ? 1 : -1;
    const near: Vec = [h[0] + s * u[0] * along, h[1] + s * u[1] * along, h[2] + s * u[2] * along];
    const far: Vec = [h[0] + s * u[0] * (along + disc.w), h[1] + s * u[1] * (along + disc.w), h[2] + s * u[2] * (along + disc.w)];
    for (let i = 0; i < 16; i++) {
      const t0 = (i * Math.PI) / 8,
        t1 = ((i + 1) * Math.PI) / 8;
      out.push([off(near, disc.r, t0), off(near, disc.r, t1)]);
    }
    for (let i = 0; i < 16; i++) {
      const t0 = (i * Math.PI) / 8,
        t1 = ((i + 1) * Math.PI) / 8;
      out.push([off(far, disc.r, t0), off(far, disc.r, t1)]);
    }
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4;
      out.push([off(near, disc.r, t), off(far, disc.r, t)]);
    }
    along += disc.w + POLE_DISC_GAP;
  }
  return out;
}

/**
 * A battle rope from a hand to an anchor on the floor ahead, drawn with a travelling sine wave. The
 * hand circles `centre` (forward and back by 0.4 × `radius`, up and down, or side to side when `axis`
 * is "z", by `radius`), and where it is on that circle sets the wave's phase, so the wave rolls down
 * the rope as the hand moves with no clock of its own. The wave swells a little along the rope, the
 * middle sags to the floor, and the far end stays on the anchor.
 */
export interface RopeProp {
  kind: "rope";
  from: Anchor;
  to: Vec;
  centre: Vec;
  radius: number;
  /** How many wavelengths fit along the rope. */
  waves: number;
  axis?: "y" | "z";
}

export function ropePoints(p: RopeProp, J: Joints, n = 32): Vec[] {
  const h = anchorAt(J, p.from);
  const ai = p.axis === "z" ? 2 : 1;
  const r = p.radius || 0.1;
  const sinP = Math.max(-1, Math.min(1, (h[ai] - p.centre[ai]) / r));
  const phi = Math.atan2(sinP, (h[0] - p.centre[0]) / (0.4 * r));
  const out: Vec[] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const q = lerpV(h, p.to, s);
    const env = Math.pow(1 - s, 0.7) * (1 + 1.5 * s);
    // the hand's own offset fades linearly in the straight line; swap it for the wave
    const wave = r * env * Math.sin(phi - 2 * Math.PI * p.waves * s) - (1 - s) * r * Math.sin(phi);
    q[ai] += wave;
    // the middle of the rope lies on the floor
    q[1] = Math.max(0.02, q[1] - 0.3 * Math.sin(Math.PI * s));
    out.push(q);
  }
  return out;
}

export interface Pose {
  /** Pelvis and shoulder centres. The torso runs between them in the x-y plane (shared z). */
  hip: Vec;
  sh: Vec;
  /** Hand targets. A single Vec is mirrored: its z is the half-grip width (default `grip`). */
  hand: PerSide<Vec>;
  ankle?: PerSide<Vec>;
  /** Foot pitch in degrees about the ankle (positive points the toes down). */
  foot?: PerSide<number>;
  kneePole?: PerSide<Vec>;
  elbowPole?: PerSide<Vec>;
  /** How much the head stays upright (1) or follows the spine (0). */
  headBlend?: number;
  headBack?: number;
  /** Tips the head toward the figure's right (+) or left (-): 0.05 is about 14 degrees (the dance's head snaps). */
  headTilt?: number;
  /** Lifts the shoulder joints (shrugs). */
  shrug?: number;
  /** Barbell centre, when the lift uses one. */
  bar?: Vec;
}

export interface Joints {
  hipC: Vec;
  shC: Vec;
  neck: Vec;
  head: Vec;
  headDir: Vec;
  bar?: Vec;
  hipL: Vec;
  kneeL: Vec;
  ankleL: Vec;
  heelL: Vec;
  toeL: Vec;
  shL: Vec;
  elbowL: Vec;
  handL: Vec;
  hipR: Vec;
  kneeR: Vec;
  ankleR: Vec;
  heelR: Vec;
  toeR: Vec;
  shR: Vec;
  elbowR: Vec;
  handR: Vec;
}

const SIDES: [Side, number][] = [
  ["L", -1],
  ["R", 1],
];
const isPer = <T>(v: PerSide<T>): v is { L: T; R: T } => typeof v === "object" && v !== null && "L" in (v as object);
function pick(v: PerSide<Vec> | undefined, side: Side, sgn: number, defZ: number, fallback: Vec): Vec {
  if (v === undefined) return [fallback[0], fallback[1], sgn * Math.abs(fallback[2])];
  if (isPer(v)) return v[side];
  return [v[0], v[1], sgn * (v[2] === 0 ? defZ : Math.abs(v[2]))];
}
function pickN(v: PerSide<number> | undefined, side: Side): number {
  if (v === undefined) return 0;
  return typeof v === "number" ? v : v[side];
}

export interface PoseOpts {
  stance: number;
  grip: number;
}

/** Turns a pose into every joint, solving knees and elbows with IK. */
export function solve(pose: Pose, B: Body, o: PoseOpts): Joints {
  const up = norm(sub(pose.sh, pose.hip));
  const blend = pose.headBlend ?? 0.45;
  const headDir = norm(add(add(mul(up, 1 - blend * 0.5), mul([0, 1, 0], blend * 0.5)), V(0, 0, (pose.headTilt ?? 0) / 0.2)));
  const neck = add(pose.sh, mul(up, B.neck));
  // Sit the head on the neck with a light overlap (was 0.82 — too deep into the neck; 1.05 floated a gap).
  const head = add(add(neck, mul(headDir, B.head[1] * 0.94)), V(pose.headBack ?? 0, 0));
  const J = { hipC: pose.hip, shC: pose.sh, neck, head, headDir, bar: pose.bar } as Joints;
  const j = J as unknown as Record<string, Vec>;
  for (const [side, sgn] of SIDES) {
    const ankle = pick(pose.ankle, side, sgn, o.stance * B.s, V(0, ANKLE_H, o.stance * B.s));
    const hip = V(pose.hip[0], pose.hip[1], pose.hip[2] + sgn * B.hipW);
    j["ankle" + side] = ankle;
    j["hip" + side] = hip;
    j["knee" + side] = ik(hip, ankle, B.thigh, B.shin, pick(pose.kneePole, side, sgn, 0.45, V(1, 0, 0.45)));
    // feet: heel and toe offsets about the ankle, pitched
    const p = rad(pickN(pose.foot, side));
    const rot = (x: number, y: number): Vec => V(x * Math.cos(p) + y * Math.sin(p), -x * Math.sin(p) + y * Math.cos(p));
    j["heel" + side] = add(ankle, rot(HEEL_X * B.s, SOLE_Y));
    j["toe" + side] = add(ankle, add(rot(TOE_X * B.s, SOLE_Y), V(0, 0, sgn * 0.03)));
    const hand = pick(pose.hand, side, sgn, o.grip, V(0, 0, o.grip));
    // The shoulder sits shDrop below the top of the torso, but rides back up (the shoulder blade lifts)
    // when the hand needs it: hanging from a bar, locking out overhead.
    const top = V(pose.sh[0], pose.sh[1] + (pose.shrug ?? 0), pose.sh[2] + sgn * B.shW);
    const fits = (d: number) => len(sub(hand, add(top, mul(up, -d)))) <= B.upper + B.fore - 0.002;
    let drop = B.shDrop;
    if (!fits(drop)) {
      let lo = 0,
        hi = drop;
      for (let k = 0; k < 12; k++) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) lo = mid;
        else hi = mid;
      }
      drop = lo;
    }
    const sh = add(top, mul(up, -drop));
    j["sh" + side] = sh;
    j["hand" + side] = hand;
    j["elbow" + side] = ik(sh, hand, B.upper, B.fore, pick(pose.elbowPole, side, sgn, 0.4, V(-1, -0.7, 0.4)));
  }
  return J;
}

// ---------- tempo ----------
export type PhaseRow = [dur: number, from: number, to: number, label: string, effort: number];

export const TEMPO = {
  /** Start at the top, lower, then drive back up (squats, presses from the top, push-ups). */
  lowerFirst: (lower = "Lower · 2s", drive = "Drive · 1s", top = "Brace", bottom = "Bottom"): PhaseRow[] => [
    [0.6, 0, 0, top, 0.35],
    [1.8, 0, 1, lower, 0.55],
    [0.35, 1, 1, bottom, 0.6],
    [1.0, 1, 0, drive, 1],
  ],
  /** Start long, lift, squeeze, lower (pulls, curls, deadlifts, raises). */
  liftFirst: (lift = "Lift · 1s", lower = "Lower · 2s", start = "Set", squeeze = "Squeeze"): PhaseRow[] => [
    [0.6, 0, 0, start, 0.35],
    [1.1, 0, 1, lift, 1],
    [0.45, 1, 1, squeeze, 0.8],
    [1.6, 1, 0, lower, 0.55],
  ],
  /** Holds breathe slowly. */
  hold: (label = "Hold · breathe"): PhaseRow[] => [
    [2, 0, 1, label, 0.8],
    [2, 1, 0, label, 0.8],
  ],
  /** Carries walk: d runs 0 to 1 each stride pair. */
  walk: (): PhaseRow[] => [[1.2, 0, 1, "Walk tall", 0.8]],
  /** Alternating sides: 0 → 1 is one side, 1 → 0 the other. */
  alternate: (a = "One side", b = "Other side"): PhaseRow[] => [
    [1.4, 0, 1, a, 1],
    [1.4, 1, 0, b, 1],
  ],
};

export function cycleLength(phases: PhaseRow[]) {
  return phases.reduce((s, p) => s + p[0], 0);
}

export function sample(phases: PhaseRow[], t: number): { d: number; label: string; effort: number } {
  const total = cycleLength(phases);
  let x = ((t % total) + total) % total;
  for (const [dur, a, b, label, effort] of phases) {
    if (x <= dur) {
      const linear = phases.length === 1;
      return { d: lerp(a, b, linear ? x / dur : ease(x / dur)), label, effort };
    }
    x -= dur;
  }
  return { d: phases[0][1], label: phases[0][3], effort: phases[0][4] };
}

/**
 * Where a dumbbell squeezed between the feet sits (hold "feet"): between the arches, a little past the ankles
 * toward the toes, its handle running along the shins.
 */
export function feetLoad(J: Joints): { at: Vec; dir: Vec } {
  const ankle = lerpV(J.ankleL, J.ankleR, 0.5);
  const knee = lerpV(J.kneeL, J.kneeR, 0.5);
  const toe = lerpV(J.toeL, J.toeR, 0.5);
  const dir = norm(sub(ankle, knee));
  return { at: add(lerpV(ankle, toe, 0.35), mul(dir, 0.04)), dir };
}

/** Where an anchor is for the current joints. */
export function anchorAt(J: Joints, a: Anchor): Vec {
  if (typeof a !== "string") return a;
  if (a === "hands") return lerpV(J.handL, J.handR, 0.5);
  if (a === "ankles") return lerpV(J.ankleL, J.ankleR, 0.5);
  if (a === "upperBack") {
    // off the shoulder blades, on the side away from the chest
    const ux = J.shC[0] - J.hipC[0],
      uy = J.shC[1] - J.hipC[1];
    const l = Math.hypot(ux, uy) || 1;
    const c = lerpV(J.hipC, J.shC, 0.85);
    return [c[0] - (uy / l) * 0.13, c[1] + (ux / l) * 0.13, c[2]];
  }
  if (a === "lowBack") {
    // Low behind the hips: band incline press (and similar) anchors here, not through the torso.
    const ux = J.shC[0] - J.hipC[0],
      uy = J.shC[1] - J.hipC[1];
    const l = Math.hypot(ux, uy) || 1;
    return [J.hipC[0] - (uy / l) * 0.4, 0.1, J.hipC[2]];
  }
  return (J as unknown as Record<string, Vec>)[a];
}

/** Default fill for a resistance-band prop (bright green on the dark stage). */
export const BAND_FILL = "#34d399";
/** Solid fill for demo walls (shin raise, wall sit, …) so they read as a surface, not wire. */
export const WALL_FILL = "#4a5564";

/** A closed rectangle around two limb joints (knees/ankles): front chord, outer sides, back chord. */
function loopAround(a: Vec, b: Vec): Vec[] {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  const across: Vec = [dx / len, dy / len, dz / len];
  // Prefer facing +X (the figure's front) so the loop has a clear front and back half.
  let forward: Vec = [-across[2], 0, across[0]];
  const fl = Math.hypot(forward[0], forward[2]) || 1;
  forward = [forward[0] / fl, 0, forward[2] / fl];
  if (forward[0] < 0) forward = [-forward[0], 0, -forward[2]];
  const r = 0.09; // stand off outside the limb so the band wraps, not chords through it
  const pad = 0.02;
  const frontL = add(add(a, mul(forward, r)), mul(across, -pad));
  const frontR = add(add(b, mul(forward, r)), mul(across, pad));
  const backR = add(add(b, mul(forward, -r)), mul(across, pad));
  const backL = add(add(a, mul(forward, -r)), mul(across, -pad));
  return [frontL, frontR, backR, backL, frontL];
}

const densify = (raw: Vec[]): Vec[] => {
  if (raw.length < 2) return raw;
  const out: Vec[] = [];
  for (let i = 0; i < raw.length - 1; i++) {
    const a = raw[i]!,
      b = raw[i + 1]!;
    for (let k = 0; k < 3; k++) out.push(lerpV(a, b, k / 3));
  }
  out.push(raw[raw.length - 1]!);
  return out;
};

/**
 * Centreline of a band prop: ankle / heels sit on the floor under the midfoot so the strip reads as
 * stood on; a `loop` wraps front and back around two joints (mini-band); `wrap: "back"` routes a
 * press band around the sides so it never chords through the chest.
 */
export function bandPath(p: BandProp, J: Joints): Vec[] {
  const under = (a: Anchor): Vec => {
    const v = anchorAt(J, a);
    if (a === "ankleL" || a === "ankleR" || a === "ankles") {
      // On the floor, a little toward the toes so the band sits under the midfoot.
      return [v[0] + 0.07, 0.02, v[2]];
    }
    return v;
  };
  const raw = p.through.map(under);
  if (raw.length < 2) return raw;
  if (p.loop) return densify(loopAround(raw[0]!, raw[raw.length - 1]!));
  if (p.wrap === "back") {
    // Around the sides so the strip never chords through the chest (Melvin, 2026-12-01).
    if (raw.length === 2) {
      const a = raw[0]!,
        b = raw[1]!;
      const z = (b[2] >= 0 ? 1 : -1) * (Math.max(0.3, Math.abs(b[2]), Math.abs(J.shR[2])) + 0.1);
      return densify([a, [a[0], a[1], z], b]);
    }
    const handL = raw[0]!;
    const mid = raw[Math.floor((raw.length - 1) / 2)]!;
    const handR = raw[raw.length - 1]!;
    const z = Math.max(0.3, Math.abs(handL[2]), Math.abs(handR[2]), Math.abs(J.shL[2]), Math.abs(J.shR[2])) + 0.1;
    const sideL: Vec = [mid[0], mid[1], -z];
    const sideR: Vec = [mid[0], mid[1], z];
    return densify([handL, sideL, mid, sideR, handR]);
  }
  return densify(raw);
}

/**
 * Cylindrical tube along a path for battle ropes (Melvin, 2026-12-01): `radial` verts per ring,
 * parallel-transported frames so the tube doesn't twist. Radius in metres.
 */
export function ropeTube(path: Vec[], radius: number, radial = 8): { pos: Float32Array; idx: Uint16Array } {
  const n = path.length;
  const R = Math.max(3, radial);
  const rad = Math.max(0.004, radius);
  const pos = new Float32Array(n * R * 3);
  const idx = new Uint16Array(Math.max(0, n - 1) * R * 6);
  if (n < 2) return { pos, idx };
  // Seed a normal roughly perpendicular to the first tangent.
  let nx = 0,
    ny = 1,
    nz = 0;
  {
    const a = path[0]!,
      b = path[1]!;
    const tx = b[0] - a[0],
      ty = b[1] - a[1],
      tz = b[2] - a[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    // If tangent ≈ up, use +X as the seed normal.
    if (Math.abs(ty / tl) > 0.9) {
      nx = 1;
      ny = 0;
      nz = 0;
    }
  }
  for (let i = 0; i < n; i++) {
    const prev = path[Math.max(0, i - 1)]!;
    const next = path[Math.min(n - 1, i + 1)]!;
    let tx = next[0] - prev[0],
      ty = next[1] - prev[1],
      tz = next[2] - prev[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl;
    ty /= tl;
    tz /= tl;
    // Project previous normal onto the plane ⊥ tangent, then rebuild orthonormal frame.
    let d = nx * tx + ny * ty + nz * tz;
    nx -= d * tx;
    ny -= d * ty;
    nz -= d * tz;
    let nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-4) {
      // Normal collapsed — pick a fresh one.
      nx = Math.abs(ty) < 0.9 ? 0 : 1;
      ny = Math.abs(ty) < 0.9 ? 1 : 0;
      nz = 0;
      d = nx * tx + ny * ty + nz * tz;
      nx -= d * tx;
      ny -= d * ty;
      nz -= d * tz;
      nl = Math.hypot(nx, ny, nz) || 1;
    }
    nx /= nl;
    ny /= nl;
    nz /= nl;
    const bx = ty * nz - tz * ny,
      by = tz * nx - tx * nz,
      bz = tx * ny - ty * nx;
    const p = path[i]!;
    for (let r = 0; r < R; r++) {
      const a = (r / R) * Math.PI * 2;
      const ca = Math.cos(a),
        sa = Math.sin(a);
      const o = (i * R + r) * 3;
      pos[o] = p[0] + (nx * ca + bx * sa) * rad;
      pos[o + 1] = p[1] + (ny * ca + by * sa) * rad;
      pos[o + 2] = p[2] + (nz * ca + bz * sa) * rad;
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let r = 0; r < R; r++) {
      const a = i * R + r;
      const b = i * R + ((r + 1) % R);
      const c = (i + 1) * R + r;
      const d = (i + 1) * R + ((r + 1) % R);
      const o = (i * R + r) * 6;
      idx[o] = a;
      idx[o + 1] = b;
      idx[o + 2] = c;
      idx[o + 3] = b;
      idx[o + 4] = d;
      idx[o + 5] = c;
    }
  }
  return { pos, idx };
}

/**
 * Filled ribbon for a band: left/right edge vertices (2 per path point) and triangle indices.
 * Width is the full strip width in metres.
 */
export function bandRibbon(path: Vec[], width: number): { pos: Float32Array; idx: Uint16Array } {
  const half = Math.max(0.01, width / 2);
  const n = path.length;
  const pos = new Float32Array(n * 2 * 3);
  const idx = new Uint16Array(Math.max(0, n - 1) * 6);
  for (let i = 0; i < n; i++) {
    const prev = path[Math.max(0, i - 1)]!;
    const next = path[Math.min(n - 1, i + 1)]!;
    const tx = next[0] - prev[0],
      ty = next[1] - prev[1],
      tz = next[2] - prev[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    // Prefer a side vector in the horizontal plane so a U under the feet stays flat and wide.
    let sx = -tz / tl,
      sy = 0,
      sz = tx / tl;
    let sl = Math.hypot(sx, sy, sz);
    if (sl < 0.25) {
      // Near-vertical run (hand to floor): face the strip forward.
      sx = ty / tl;
      sy = -tx / tl;
      sz = 0;
      sl = Math.hypot(sx, sy, sz) || 1;
    }
    sx = (sx / sl) * half;
    sy = (sy / sl) * half;
    sz = (sz / sl) * half;
    const p = path[i]!;
    const o = i * 6;
    pos[o] = p[0] - sx;
    pos[o + 1] = p[1] - sy;
    pos[o + 2] = p[2] - sz;
    pos[o + 3] = p[0] + sx;
    pos[o + 4] = p[1] + sy;
    pos[o + 5] = p[2] + sz;
  }
  for (let i = 0; i < n - 1; i++) {
    const a = i * 2,
      b = a + 1,
      c = a + 2,
      d = a + 3,
      o = i * 6;
    idx[o] = a;
    idx[o + 1] = b;
    idx[o + 2] = c;
    idx[o + 3] = b;
    idx[o + 4] = d;
    idx[o + 5] = c;
  }
  return { pos, idx };
}
