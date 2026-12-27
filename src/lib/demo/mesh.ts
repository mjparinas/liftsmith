import type { Muscle } from "../types";
import type { Motion } from "./motions";
import { add, ANKLE_H, cross, dot, interp, len, lerp, mul, norm, rad, solve, sub, type Body, type Joints, type Vec } from "./rig";

// What every figure shares apart from its skin (which is src/lib/demo/figure/): the joints for a point in the rep, where
// the figure stands, the frame around it, the x-ray skeleton, the ponytail and the muscles by name.

/** Cross-section frame for a bone: u along it, f = front (from the side-view perpendicular), o = outer. */
export function boneFrame(a: Vec, b: Vec, kind: "limb" | "torso", sideSign: number) {
  const u = norm(sub(b, a));
  let d2 = [u[0], u[1]];
  const l2 = Math.hypot(d2[0], d2[1]);
  d2 = l2 < 1e-4 ? [0, -1] : [d2[0] / l2, d2[1] / l2];
  const p2: Vec = kind === "torso" ? [d2[1], -d2[0], 0] : [-d2[1], d2[0], 0];
  let f = sub(p2, mul(u, dot(p2, u)));
  f = len(f) < 1e-4 ? [1, 0, 0] : norm(f);
  let o = norm(cross(u, f));
  if (o[2] * sideSign < 0) o = mul(o, -1);
  return { u, f, o };
}

/** The woman's ponytail: rings along it, points around each. */
export const PONYTAIL = { rings: 14, around: 14 };
/** Rooted inside the back of the skull and hanging down the neck: how far back, how far up, how thick (metres). */
const TAIL = [
  [-0.052, 0.052, 0.018],
  [-0.095, 0.05, 0.032],
  [-0.128, 0.008, 0.04],
  [-0.136, -0.068, 0.036],
  [-0.128, -0.142, 0.024],
  [-0.114, -0.198, 0.011],
  [-0.104, -0.222, 0.002],
] as const;

/** Lines around and along the ponytail, and its surface wound outward. */
export function ponytailIndices() {
  const { rings, around } = PONYTAIL;
  const id = (i: number, j: number) => i * around + (j % around);
  const lines: number[] = [];
  const tris: number[] = [];
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < around; j++) {
      lines.push(id(i, j), id(i, j + 1));
      if (i === rings - 1) continue;
      lines.push(id(i, j), id(i + 1, j));
      tris.push(id(i, j), id(i + 1, j + 1), id(i + 1, j), id(i, j), id(i, j + 1), id(i + 1, j + 1));
    }
  return { lines: Uint16Array.from(lines), tris: Uint16Array.from(tris) };
}

export function ponytail(J: Joints, out: Float32Array) {
  const { rings, around } = PONYTAIL;
  const up = J.headDir;
  const fw = norm([up[1], -up[0], 0]);
  const at = (u: number, v: number) => add(J.head, add(mul(fw, u), mul(up, v)));
  const side: Vec = [0, 0, 1];
  for (let i = 0; i < rings; i++) {
    const s = (i / (rings - 1)) * (TAIL.length - 1);
    const k = Math.min(TAIL.length - 2, Math.floor(s));
    const a = TAIL[k]!;
    const b = TAIL[k + 1]!;
    const r = lerp(a[2], b[2], s - k);
    const c = at(lerp(a[0], b[0], s - k), lerp(a[1], b[1], s - k));
    const back = norm(cross(norm(sub(at(b[0], b[1]), at(a[0], a[1]))), side));
    for (let m = 0; m < around; m++) {
      const ang = (m / around) * Math.PI * 2;
      out.set(add(c, add(mul(side, Math.cos(ang) * r * 1.2), mul(back, Math.sin(ang) * r))), (i * around + m) * 3);
    }
  }
}

// ---------- muscles on the mesh: part, t range along it, angle range around it (0 front, 90 outer, 180 back, -90 inner) ----------
interface Region {
  id: Muscle;
  part: "torso" | "thigh" | "shin" | "upper" | "fore";
  t: [number, number];
  a: [number, number];
  mirror?: boolean;
}
export const REGIONS: Region[] = [
  { id: "quads", part: "thigh", t: [0.06, 0.94], a: [-70, 100] },
  { id: "hamstrings", part: "thigh", t: [0.16, 0.92], a: [115, 245] },
  { id: "adductors", part: "thigh", t: [0.02, 0.55], a: [-150, -65] },
  { id: "calves", part: "shin", t: [0.06, 0.62], a: [100, 260] },
  { id: "glutes", part: "torso", t: [-0.2, 0.2], a: [100, 260] },
  { id: "glutes", part: "thigh", t: [-0.25, 0.2], a: [100, 260] },
  { id: "lowerBack", part: "torso", t: [0.06, 0.66], a: [152, 208] },
  { id: "lats", part: "torso", t: [0.48, 0.86], a: [92, 150], mirror: true },
  { id: "upperBack", part: "torso", t: [0.62, 0.95], a: [140, 220] },
  { id: "traps", part: "torso", t: [0.86, 1.14], a: [105, 255] },
  { id: "chest", part: "torso", t: [0.64, 0.92], a: [6, 78], mirror: true },
  { id: "abs", part: "torso", t: [0.06, 0.68], a: [-26, 26] },
  { id: "obliques", part: "torso", t: [0.14, 0.62], a: [34, 88], mirror: true },
  { id: "frontDelts", part: "upper", t: [-0.2, 0.34], a: [-70, 40] },
  { id: "sideDelts", part: "upper", t: [-0.2, 0.34], a: [40, 135] },
  { id: "rearDelts", part: "upper", t: [-0.2, 0.34], a: [135, 230] },
  { id: "triceps", part: "upper", t: [0.24, 0.9], a: [125, 235] },
  { id: "biceps", part: "upper", t: [0.28, 0.9], a: [-55, 55] },
  { id: "forearms", part: "fore", t: [0.02, 0.62], a: [-180, 180] },
];

// ---------- skeleton ----------
export const SKEL_MAX = 1400;
/** Writes x-ray skeleton line segments (pairs of points) and returns how many. */
export function skeletonSegments(J: Joints, B: Body, arr: Float32Array): number {
  let n = 0;
  const j = J as unknown as Record<string, Vec>;
  const seg = (a: Vec, b: Vec) => {
    if (n >= SKEL_MAX) return;
    arr.set(a, n * 6);
    arr.set(b, n * 6 + 3);
    n++;
  };
  const ring = (c: Vec, a1: Vec, a2: Vec, r1: number, r2: number, N = 16, from = 0, to = Math.PI * 2) => {
    let prev: Vec | null = null;
    for (let i = 0; i <= N; i++) {
      const a = from + ((to - from) * i) / N;
      const p = add(c, add(mul(a1, Math.cos(a) * r1), mul(a2, Math.sin(a) * r2)));
      if (prev) seg(prev, p);
      prev = p;
    }
  };
  const boneLine = (a: Vec, b: Vec, r: number) => {
    const F = boneFrame(a, b, "limb", 1);
    for (const [x, y] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      seg(add(a, add(mul(F.f, x * r * 0.5), mul(F.o, y * r * 0.5))), add(b, add(mul(F.f, x * r * 0.5), mul(F.o, y * r * 0.5))));
    ring(a, F.f, F.o, r, r, 10);
    ring(b, F.f, F.o, r * 0.9, r * 0.9, 10);
  };
  for (const s of ["L", "R"]) {
    boneLine(j["hip" + s], j["knee" + s], 0.028);
    boneLine(j["knee" + s], j["ankle" + s], 0.024);
    boneLine(j["sh" + s], j["elbow" + s], 0.022);
    boneLine(j["elbow" + s], j["hand" + s], 0.018);
    seg(j["ankle" + s], j["toe" + s]);
    seg(j["ankle" + s], j["heel" + s]);
    seg(add(J.shC, mul(norm(sub(J.shC, J.hipC)), -0.02)), j["sh" + s]);
  }
  const F = boneFrame(J.hipC, J.shC, "torso", 1),
    TS = B.torsoSide,
    TF = B.torsoFront;
  const at = (t: number, f: number, o: number) => add(add(J.hipC, mul(sub(J.shC, J.hipC), t)), add(mul(F.f, f), mul(F.o, o)));
  const spine: Vec[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = -0.04 + i * 0.075;
    spine.push(at(t, -interp(TS, t, 2) * (0.55 + 0.12 * Math.sin(t * 6)), 0));
  }
  for (let i = 0; i < spine.length - 1; i++) seg(spine[i], spine[i + 1]);
  for (const p of spine) ring(p, F.f, F.o, 0.014, 0.022, 6);
  for (const t of [0.56, 0.63, 0.7, 0.77, 0.84, 0.9]) {
    const c = at(t, (interp(TS, t, 1) - interp(TS, t, 2)) * 0.25, 0),
      k = 0.78 - (t - 0.56) * 0.3;
    ring(c, F.f, F.o, (interp(TS, t, 1) + interp(TS, t, 2)) * 0.5 * k, interp(TF, t, 1) * k, 22, Math.PI * 0.08, Math.PI * 1.92);
  }
  ring(at(0.06, 0, 0), F.f, F.o, interp(TS, 0.06, 2) * 0.7, interp(TF, 0.06, 1) * 0.72, 20);
  ring(at(-0.02, 0, 0), F.f, F.o, interp(TS, 0, 2) * 0.45, interp(TF, 0, 1) * 0.45, 16);
  const up = J.headDir,
    fw = norm([up[1], -up[0], 0]),
    sd: Vec = [0, 0, 1];
  const hc = add(J.head, mul(up, 0.01));
  ring(hc, fw, up, B.head[0] * 0.82, B.head[1] * 0.8, 20);
  ring(hc, sd, up, B.head[0] * 0.78, B.head[1] * 0.8, 20);
  ring(hc, fw, sd, B.head[0] * 0.82, B.head[0] * 0.78, 20);
  for (const sg of [-1, 1]) ring(add(hc, add(mul(fw, B.head[0] * 0.62), mul(sd, sg * B.head[0] * 0.32))), sd, up, 0.016, 0.016, 8);
  ring(add(hc, mul(up, -B.head[1] * 0.55)), fw, sd, B.head[0] * 0.6, B.head[0] * 0.55, 14, -Math.PI * 0.45, Math.PI * 0.45);
  return n;
}

// ---------- placing the figure ----------
export interface Placement {
  roll: (d: number) => number;
  /** Turn about the vertical axis through the feet, in degrees (a jump with a half turn). */
  yaw: (d: number) => number;
  lift: number;
  shiftZ: number;
}

const JOINT_KEYS = [
  "hipC",
  "shC",
  "neck",
  "head",
  "hipL",
  "kneeL",
  "ankleL",
  "heelL",
  "toeL",
  "shL",
  "elbowL",
  "handL",
  "hipR",
  "kneeR",
  "ankleR",
  "heelR",
  "toeR",
  "shR",
  "elbowR",
  "handR",
] as const;

/** Turn about the vertical (y) axis by `yaw`, rotate about the forward (x) axis by `deg`, then lift and shift. */
export function placeVec(p: Vec, deg: number, lift: number, shiftZ: number, yaw = 0): Vec {
  if (yaw) {
    const c = Math.cos(rad(yaw)),
      s = Math.sin(rad(yaw));
    p = [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
  }
  if (!deg) return [p[0], p[1] + lift, p[2] + shiftZ];
  const c = Math.cos(rad(deg)),
    s = Math.sin(rad(deg));
  return [p[0], p[1] * c - p[2] * s + lift, p[1] * s + p[2] * c + shiftZ];
}

/** For rolled motions (side planks): how far to lift and shift so the figure rests on the floor, centred. */
export function placement(m: Motion, B: Body): Placement {
  const roll = m.roll ?? (() => 0);
  const yaw = m.yaw ?? (() => 0);
  if (!m.roll) return { roll, yaw, lift: 0, shiftZ: 0 };
  let minY = Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  for (let i = 0; i <= 8; i++) {
    const d = i / 8;
    const J = solve(m.pose(B, d), B, { stance: m.stance ?? 0.14, grip: m.grip ?? 0.25 }) as unknown as Record<string, Vec>;
    for (const k of JOINT_KEYS) {
      const p = placeVec(J[k], roll(d), 0, 0);
      minY = Math.min(minY, p[1]);
      minZ = Math.min(minZ, p[2]);
      maxZ = Math.max(maxZ, p[2]);
    }
  }
  return { roll, yaw, lift: (m.restOn ?? 0) + 0.05 - minY, shiftZ: -(minZ + maxZ) / 2 };
}

/** Solve the pose for a phase value, in the figure's own frame (the renderer applies the placement). */
export function jointsAt(m: Motion, B: Body, d: number): Joints {
  return solve(m.pose(B, d), B, { stance: m.stance ?? 0.14, grip: m.grip ?? 0.25 });
}

/** The range of phase values a rep uses: 0 to 1, further for a lift in several parts (a clean, then a jerk). */
export function spanOf(m: Motion): [number, number] {
  const ends = m.phases.flatMap((p) => [p[1], p[2]]);
  return [Math.min(0, ...ends), Math.max(1, ...ends)];
}

/** Phase values spread over the whole rep, `perUnit` of them between 0 and 1. */
export function samples(m: Motion, perUnit: number): number[] {
  const [from, to] = spanOf(m);
  const steps = Math.ceil((to - from) * perUnit);
  return Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
}

/** Bounding box of the figure over one rep, for framing the camera. */
export function bounds(m: Motion, B: Body, pl: Placement) {
  const lo: Vec = [Infinity, Infinity, Infinity],
    hi: Vec = [-Infinity, -Infinity, -Infinity];
  for (const d of samples(m, 10)) {
    const J = jointsAt(m, B, d) as unknown as Record<string, Vec>;
    for (const k of [...JOINT_KEYS, "bar"]) {
      if (!J[k]) continue;
      const p = placeVec(J[k], pl.roll(d), pl.lift, pl.shiftZ, pl.yaw(d));
      for (let a = 0; a < 3; a++) {
        lo[a] = Math.min(lo[a], p[a]);
        hi[a] = Math.max(hi[a], p[a]);
      }
    }
  }
  lo[1] = Math.min(lo[1], 0);
  hi[1] += 0.15; // head top
  return { lo, hi, centre: mul(add(lo, hi), 0.5), size: Math.max(hi[1] - lo[1], hi[0] - lo[0] + 0.3, hi[2] - lo[2] + 0.2, 1.2) };
}

export { ANKLE_H };
