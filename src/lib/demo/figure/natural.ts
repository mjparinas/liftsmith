import { jointsAt, samples } from "../mesh";
import type { Motion } from "../motions";
import {
  add,
  clamp,
  cycleLength,
  dot,
  len,
  lerp,
  mul,
  norm,
  sample,
  solve,
  sub,
  type Body,
  type Joints,
  type PerSide,
  type PhaseRow,
  type Pose,
  type Side,
  type Vec,
} from "../rig";

// Natural timing on top of the exercises' own poses (Melvin, 2026-12-26: "they look too stiff. Can we add some type of
// ease in and out"). Nothing here rewrites a motion: it decides when each part of the body reaches the pose the motion
// already has. The bar eases off and settles, the chest trails the hips a little, the head follows the chest, the
// elbows trail the hands, and the figure breathes. Hands and feet that are planted never move.

/** Minimum-jerk easing: speed and acceleration both start and end at nothing. */
const settle = (u: number) => u * u * u * (10 + u * (-15 + 6 * u));
/** Lowering: under control, with a longer slow-down than speed-up. */
const LOWER = (u: number) => settle(u ** 0.9);
/** Lifting: quick off the start, a slower patch in the middle where the lift is hardest, then a soft finish. */
const LIFT = (() => {
  const N = 100;
  const sum = [0];
  for (let i = 1; i <= N; i++) {
    const u = (i - 0.5) / N;
    sum.push(sum[i - 1]! + u ** 1.45 * (1 - u) ** 1.75 * (1 - 0.18 * Math.exp(-(((u - 0.5) / 0.13) ** 2))));
  }
  return (u: number) => {
    const x = u * N;
    const i = Math.min(N - 1, Math.floor(x));
    return lerp(sum[i]!, sum[i + 1]!, x - i) / sum[N]!;
  };
})();
/** Jumps, cleans and slams keep their snap. */
const SNAP = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);

export interface Clock {
  total: number;
  /** How far through the rep the pose is at `t` seconds. */
  d(t: number): number;
  effort(t: number): number;
  /** -0.5 breathed out to 0.5 breathed in. */
  breath(t: number): number;
  /** False for motions that run on rather than going out and back (running, a dance): they keep their own timing. */
  loops: boolean;
}

export function clock(phases: PhaseRow[]): Clock {
  const total = cycleLength(phases);
  const first = phases[0]!;
  const last = phases[phases.length - 1]!;
  if (phases.length === 1 || Math.abs(first[1] - last[2]) > 1e-6)
    return { total, loops: false, d: (t) => sample(phases, t).d, effort: (t) => sample(phases, t).effort, breath: () => 0 };
  const N = Math.max(60, Math.round(total * 100));
  const dt = total / N;
  const D = new Float32Array(N);
  const E = new Float32Array(N);
  const B = new Float32Array(N);
  const fast = phases.some((p) => p[1] !== p[2] && p[0] / Math.abs(p[2] - p[1]) < 0.75);
  // arrive just short, then sink the last bit in during the pause, so a pause is never a freeze
  const sink = fast ? 0 : 0.035;
  const at = (k: number) => phases[(k + phases.length) % phases.length]!;
  for (let i = 0; i < N; i++) {
    let x = i * dt;
    let k = 0;
    while (k < phases.length - 1 && x > phases[k]![0]) x -= phases[k++]![0];
    const [secs, a, b, , effort] = phases[k]!;
    const u = clamp(x / secs, 0, 1);
    if (a === b) {
      const before = at(k - 1);
      D[i] = lerp(before[1] !== before[2] ? a - sink * (before[2] - before[1]) : a, a, settle(clamp(u / 0.75, 0, 1)));
    } else {
      const after = at(k + 1);
      const end = after[1] === after[2] ? b - sink * (b - a) : b;
      D[i] = lerp(a, end, fast ? SNAP(u) : effort >= 0.9 ? LIFT(u) : LOWER(u));
    }
    E[i] = effort;
    B[i] = a !== b && effort >= 0.9 ? 0 : 1; // out on the way up, in on the way down
  }
  const blur = (from: Float32Array, secs: number) => {
    const r = Math.ceil((3 * secs) / dt);
    const weights = Array.from({ length: 2 * r + 1 }, (_, j) => Math.exp(-0.5 * (((j - r) * dt) / secs) ** 2));
    const all = weights.reduce((p, q) => p + q, 0);
    return Float32Array.from({ length: N }, (_, i) => weights.reduce((sum, w, j) => sum + w * from[(((i + j - r) % N) + N) % N]!, 0) / all);
  };
  const spread = (a: Float32Array, lo: number, hi: number) => {
    const min = a.reduce((p, q) => Math.min(p, q), Infinity);
    const max = a.reduce((p, q) => Math.max(p, q), -Infinity);
    return a.map((x) => lo + ((x - min) / (max - min || 1)) * (hi - lo));
  };
  const ends = phases.flatMap((p) => [p[1], p[2]]);
  const shortest = Math.min(...phases.map((p) => p[0]));
  const d = spread(blur(D, Math.min(0.07, shortest * (fast ? 0.12 : 0.2))), Math.min(...ends), Math.max(...ends));
  const effort = blur(E, 0.13);
  const air = blur(B, 0.24);
  const swing = air.reduce((p, q) => Math.max(p, q), 0) - air.reduce((p, q) => Math.min(p, q), 1);
  const breath = swing > 0.2 ? spread(air, -0.5, 0.5) : air.map(() => 0);
  const read = (a: Float32Array) => (t: number) => {
    const x = ((((t / total) % 1) + 1) % 1) * N;
    const i = Math.floor(x) % N;
    return lerp(a[i]!, a[(i + 1) % N]!, x - Math.floor(x));
  };
  return { total, loops: true, d: read(d), effort: read(effort), breath: read(breath) };
}

const SIDES: [Side, number][] = [
  ["L", -1],
  ["R", 1],
];
const isPer = (v: PerSide<Vec>): v is { L: Vec; R: Vec } => !Array.isArray(v);
const sideOf = (v: PerSide<Vec>, s: Side, sg: number, z: number): Vec =>
  isPer(v) ? v[s] : [v[0], v[1], sg * (v[2] === 0 ? z : Math.abs(v[2]))];
const gap = (a: Vec, b: Vec) => len(sub(a, b));

/** What the rep holds still: a shoulder on a bench, or hands on a bar or the floor, must not drift. */
export interface Anchors {
  handFixed: boolean;
  shFixed: boolean;
  elbowStill: boolean;
  /** An arm locks out, so there's no slack for the shoulders to rise and fall. */
  straight: boolean;
  /** The hands hold a moving part of the body (or it's a stretch), so nothing may trail. */
  contact: boolean;
  /** On the feet with the hands free: the only time the body sways. */
  standing: boolean;
}

export function anchors(m: Motion, B: Body, stretch = false): Anchors {
  const at = samples(m, 4);
  const poses = at.map((d) => m.pose(B, d));
  const J = at.map((d) => jointsAt(m, B, d));
  const p = poses[0]!;
  const end = J[J.length - 1]!;
  const moved = (f: (p: Pose) => Vec) => Math.max(...poses.map((q) => gap(f(q), f(p))));
  const still = (f: (j: Joints) => Vec) => Math.max(...J.map((j) => gap(f(j), f(J[0]!)))) < 0.02;
  const held = (f: (j: Joints) => Vec, g: (j: Joints) => Vec) => {
    const apart = J.map((j) => gap(f(j), g(j)));
    return Math.max(...apart) - Math.min(...apart) < 0.02;
  };
  const onLeg = SIDES.some(([s]) =>
    SIDES.some(([q]) => {
      const hand = (j: Joints) => j[`hand${s}`];
      const rides = held(hand, (j) => j[`ankle${q}`]) || held(hand, (j) => j[`toe${q}`]) || held(hand, (j) => j[`knee${q}`]);
      return (
        (rides && !still((j) => j[`ankle${q}`])) ||
        gap(end[`hand${s}`], end[`ankle${q}`]) < 0.14 ||
        gap(end[`hand${s}`], end[`knee${q}`]) < 0.1
      );
    }),
  );
  // some poses flip an elbow between two frames; trailing it would smear the flip across the body
  let flips = false;
  let was: Joints | null = null;
  for (const d of samples(m, 240)) {
    const j = jointsAt(m, B, d);
    flips = !!was && (gap(j.elbowL, was.elbowL) > 0.05 || gap(j.elbowR, was.elbowR) > 0.05);
    if (flips) break;
    was = j;
  }
  const handFixed = moved((q) => sideOf(q.hand, "R", 1, m.grip ?? 0.25)) < 0.02;
  const contact = onLeg || stretch;
  const ankle = sideOf(p.ankle ?? [0, 0.08, 0.14], "R", 1, 0.14);
  return {
    handFixed,
    shFixed: moved((q) => q.sh) < 0.02,
    elbowStill: flips || still((j) => j.elbowL) || still((j) => j.elbowR),
    straight: J.some((j) => SIDES.some(([s]) => gap(j[`sh${s}`], j[`hand${s}`]) > 0.97 * (B.upper + B.fore))),
    contact,
    standing: !contact && !handFixed && !m.roll && ankle[1] < 0.16 && p.hip[1] > 0.6 && norm(sub(p.sh, p.hip))[1] > 0.3,
  };
}

const angle = (a: Vec, b: Vec) => Math.acos(clamp(dot(a, b), -1, 1));
/** Turns the unit `a` toward `b`, easing into a limit of `max` radians. */
function toward(a: Vec, b: Vec, max: number): Vec {
  const by = angle(a, b);
  const sin = Math.sin(by);
  if (by < 1e-5 || max <= 0 || sin < 1e-4) return a;
  const k = (max * Math.tanh(by / max)) / by;
  return norm(add(mul(a, Math.sin((1 - k) * by) / sin), mul(b, Math.sin(k * by) / sin)));
}

/** Seconds each part trails the one that drives it, and the most it may trail by (radians). */
const TRAIL = { chest: 0.05, head: 0.11, elbowL: 0.075, elbowR: 0.055, knee: 0.03 };
const MOST = { chest: 0.06, head: 0.14, elbow: 0.2, knee: 0.06 };
/** How far the shoulders rise from breathed out to breathed in, in metres. */
const SHOULDER_RISE = 0.012;

export interface Moment {
  J: Joints;
  d: number;
  effort: number;
  breath: number;
  bow: number;
}

/** The joints `t` seconds into the exercise. `quiet` leaves out the sway and the breath (Lean mode). */
export function moment(m: Motion, B: Body, c: Clock, an: Anchors, t: number, quiet = false): Moment {
  const o = { stance: m.stance ?? 0.14, grip: m.grip ?? 0.25 };
  const d = c.d(t);
  const effort = c.effort(t);
  const breath = quiet ? 0 : c.breath(t);
  const now = m.pose(B, d);
  if (!c.loops) return { J: solve(now, B, o), d, effort, breath, bow: 0 };
  const before = m.pose(B, c.d(t - TRAIL.chest));
  const spine = norm(sub(now.sh, now.hip));
  const late = toward(spine, norm(sub(before.sh, before.hip)), MOST.chest);
  const bow = clamp(Math.atan2(spine[0] * late[1] - spine[1] * late[0], dot(spine, late)) * 0.35, -0.02, 0.02);
  const hands = { L: sideOf(now.hand, "L", -1, o.grip), R: sideOf(now.hand, "R", 1, o.grip) };
  const P: Pose = { ...now };
  if (!an.shFixed && !an.contact) {
    // hands on the floor (a burpee) stay put for as long as they're down, even when the rep moves them later
    const low = Math.min(hands.L[1], hands.R[1]);
    const down = m.roll ? 0 : 1 - settle(clamp((low - 0.04) / 0.14, 0, 1));
    const k = an.handFixed ? 0.3 : lerp(1, 0.3, down);
    const sh = add(now.hip, mul(norm(add(mul(spine, 1 - k), mul(late, k))), gap(now.sh, now.hip)));
    const by = sub(sh, now.sh);
    P.sh = sh;
    if (!an.handFixed) {
      // arms hanging straight down let the shoulders go without the bar, so it never swings into the shins
      const hang = now.bar ? -norm(sub(now.bar, now.sh))[1] : 0;
      by[0] *= 1 - clamp((hang - 0.6) / 0.3, 0, 1);
      for (const [s] of SIDES) hands[s] = add(hands[s], mul(by, 1 - down));
      if (now.bar) P.bar = add(now.bar, by);
    }
  }
  if (an.standing && !quiet) {
    // a few millimetres of balance over the planted feet
    const w = (2 * Math.PI * t) / c.total;
    const z = 0.006 * Math.sin(w) + 0.0025 * Math.sin(2 * w + 1);
    const x = 0.004 * Math.sin(w + 2.1);
    const by: Vec = [x * 1.3, 0, z * 0.55];
    P.hip = add(P.hip, [x, 0, z]);
    P.sh = add(P.sh, by);
    for (const [s] of SIDES) hands[s] = add(hands[s], by);
    if (P.bar) P.bar = add(P.bar, by);
  }
  P.hand = hands;
  if (!an.contact && !an.handFixed && !an.straight) P.shrug = (now.shrug ?? 0) + breath * SHOULDER_RISE;
  const J = solve(P, B, o);
  // a bar passing the head or the shins leaves them no room to trail
  const room = (part: Vec, near: number) => (J.bar ? clamp((Math.hypot(J.bar[0] - part[0], J.bar[1] - part[1]) - near) / 0.12, 0, 1) : 1);
  const looked = J.headDir;
  J.headDir = toward(looked, jointsAt(m, B, c.d(t - TRAIL.head)).headDir, MOST.head * room(J.head, 0.18));
  J.head = add(J.head, mul(sub(J.headDir, looked), dot(sub(J.head, J.neck), looked)));
  // a middle joint swings about the line between its neighbours, so no limb changes length
  const swivel = (was: Joints, a: keyof Joints, b: keyof Joints, mid: "elbowL" | "elbowR" | "kneeL" | "kneeR", most: number) => {
    const off = (j: Joints) => {
      const from = j[a] as Vec;
      const axis = norm(sub(j[b] as Vec, from));
      const v = sub(j[mid], from);
      const along = dot(v, axis);
      return { from, axis, along, out: sub(v, mul(axis, along)) };
    };
    const to = off(was);
    const at = off(J);
    const r = len(at.out);
    const small = Math.min(r, len(to.out));
    const aim = sub(to.out, mul(at.axis, dot(to.out, at.axis)));
    if (small < 0.015 || dot(aim, at.out) <= 0) return;
    const out = toward(norm(at.out), norm(aim), most * clamp((small - 0.015) / 0.05, 0, 1));
    J[mid] = add(at.from, add(mul(at.axis, at.along), mul(out, r)));
  };
  for (const [s] of SIDES) {
    if (!an.elbowStill) swivel(jointsAt(m, B, c.d(t - TRAIL[`elbow${s}`])), `sh${s}`, `hand${s}`, `elbow${s}`, MOST.elbow);
    swivel(jointsAt(m, B, c.d(t - TRAIL.knee)), `hip${s}`, `ankle${s}`, `knee${s}`, MOST.knee * room(J[`knee${s}`], 0.3));
  }
  return { J, d, effort, breath, bow };
}
