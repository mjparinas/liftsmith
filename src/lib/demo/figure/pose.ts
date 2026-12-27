import type { Muscle } from "../../types";
import { REGIONS } from "../mesh";
import { add, clamp, cross, dot, interp, len, lerp, lerpV, mul, norm, sub, type Body, type Joints, type Side, type Vec } from "../rig";
import type { Figure } from "./body";

// Skins a baked body to the rig's joints. The rig only knows where joints are, so this also works out how each limb
// turns about its own length: elbows and knees keep facing the way they bend, the palm turns onto the bar or handle,
// and the turn is planned over the whole rep (planTwist) so it never jumps where a straight limb gives no answer.
// Everything a point needs is worked out once per body, so a frame is a few additions and multiplications per point.

type Rows = [Vec, Vec, Vec];
const SIDES = ["L", "R"] as const;
const PI = Math.PI;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** `v` without its part along the unit `u`. */
const perp = (v: Vec, u: Vec): Vec => sub(v, mul(u, dot(v, u)));
const turn = (v: Vec, axis: Vec, a: number): Vec => {
  const c = Math.cos(a);
  return add(add(mul(v, c), mul(cross(axis, v), Math.sin(a))), mul(axis, dot(axis, v) * (1 - c)));
};
/** The smallest turn that takes the unit `from` to the unit `to`. */
function swing(from: Vec, to: Vec) {
  const c = cross(from, to);
  const s = len(c);
  const axis: Vec = s < 1e-6 ? [1, 0, 0] : mul(c, 1 / s);
  const a = Math.atan2(s, dot(from, to));
  return (v: Vec) => turn(v, axis, a);
}
const angleAbout = (a: Vec, b: Vec, axis: Vec) => Math.atan2(dot(cross(a, b), axis), dot(a, b));
/** A direction given by its parts along three axes. */
const onto = (r: Rows, x: number, y: number, z: number): Vec => [
  r[0][0] * x + r[1][0] * y + r[2][0] * z,
  r[0][1] * x + r[1][1] * y + r[2][1] * z,
  r[0][2] * x + r[1][2] * y + r[2][2] * z,
];

/** How one hand is held: closed (open 0) or relaxed (open 1), and how far it's pressed flat on a surface (flat 0 to 1). */
export interface HandPose {
  open: number;
  flat: number;
  /** The surface's normal, the way the fingers point along it, and where the wrist goes: only used when flat > 0. */
  up: Vec;
  fingers: Vec;
  wrist: Vec;
}
export type Hands = Record<Side, HandPose>;
/** The line the knuckles run along in each hand (a bar or handle), null for an empty hand; `under` for an underhand grip. */
export interface Grip {
  under: boolean;
  line: Record<Side, Vec | null>;
}
/** Each limb's turn about its own length, in radians: `upperL`, `foreR` and so on. */
export type Twist = Record<string, number>;

export interface FigureExtras {
  /** -1 breathed out to 1 breathed in; 0 at rest. */
  breath?: number;
  /** How far the spine bows forward (metres) as the chest trails the hips. */
  bow?: number;
  hands?: Hands;
  /** Height of the floor the feet may stand on, so the toes bend on it; left out when the figure is on its side. */
  floor?: number;
}

/** The front of the chest moves this share of its depth on a full breath, the belly a little and the back hardly at all. */
const BREATH = { chest: 0.085, belly: 0.034, back: 0.3, wide: 0.024 };

const LIMBS = ["upper", "fore", "thigh", "shin"] as const;
type Limb = (typeof LIMBS)[number];
/** How much of a limb's turn has happened by `t` along it: skin near the shoulder or hip hardly turns. */
const TAKES: Record<Limb, (t: number) => number> = {
  upper: (t) => lerp(0.15, 1, smooth(0, 0.75, t)),
  fore: (t) => smooth(0.05, 0.95, t),
  thigh: (t) => lerp(0.1, 1, smooth(0, 0.8, t)),
  shin: (t) => smooth(0.1, 1, t),
};
/** Steps the turn is tabled in along a limb. */
const STEPS = 8;

interface LimbRest {
  from: Vec;
  to: Vec;
  length: number;
  /** Along the bone, then the two directions across it. */
  u: Vec;
  f: Vec;
  o: Vec;
}
const limbRest = (from: Vec, to: Vec, front: Vec): LimbRest => {
  const u = norm(sub(to, from));
  const f = norm(perp(front, u));
  return { from, to, length: len(sub(to, from)), u, f, o: cross(u, f) };
};

/** Measurements of the body at rest that posing needs. */
function measure(F: Figure) {
  const j = (name: string): Vec => {
    const v = F.joints[name];
    if (!v) throw new Error(`the figure has no ${name}`);
    return v;
  };
  const hipC = lerpV(j("thigh_l"), j("thigh_r"), 0.5);
  const shC = lerpV(j("upperarm_l"), j("upperarm_r"), 0.5);
  const side = (q: "l" | "r") => {
    const sh = j("upperarm_" + q);
    const elbow = j("lowerarm_" + q);
    const wrist = j("hand_" + q);
    const grip = j("grip_" + q);
    const knuckles = norm(sub(j("index_01_" + q), j("pinky_01_" + q)));
    const ankle = j("foot_" + q);
    const ball = sub(j("ball_" + q), ankle);
    const fore = norm(sub(grip, elbow));
    return {
      sh,
      ankle,
      wrist,
      grip,
      knuckles,
      palm: j("palm_" + q),
      fingers: j("fingers_" + q),
      toes: norm([ball[0], 0, ball[2]]),
      toBall: Math.hypot(ball[0], ball[2]),
      // how far the knuckles are turned at rest from thumb-toward-the-shoulder
      carry: angleAbout(norm(perp(sub(sh, elbow), fore)), norm(perp(knuckles, fore)), fore),
      // the elbow-to-wrist share of the elbow-to-grip length
      toWrist: dot(sub(wrist, elbow), fore) / len(sub(grip, elbow)),
      upper: limbRest(sh, elbow, sub(wrist, elbow)),
      fore: limbRest(elbow, grip, knuckles),
      thigh: limbRest(j("thigh_" + q), j("calf_" + q), [1, 0, 0]),
      shin: limbRest(j("calf_" + q), ankle, [1, 0, 0]),
    };
  };
  return {
    hipC,
    shC,
    hipHalf: Math.abs(j("thigh_r")[2] - j("thigh_l")[2]) / 2,
    shHalf: Math.abs(j("upperarm_r")[2] - j("upperarm_l")[2]) / 2,
    head: j("head"),
    neckFrom: shC[1] + 0.045,
    neckTo: j("head")[1] + 0.03,
    side: { L: side("l"), R: side("r") },
  };
}
type Rest = ReturnType<typeof measure>;
const rests = new WeakMap<Figure, Rest>();
function restOf(F: Figure): Rest {
  let r = rests.get(F);
  if (!r) rests.set(F, (r = measure(F)));
  return r;
}

const ROOTS = { shoulder: 0.05, foot: 0.075 };
/** The toes bend this far above the sole; the tip of the big toe is this far past the ball of the foot. */
const TOE = { above: 0.018, long: 0.075 };
/** From the ankle to the ball of the foot, forward and down (footing.ts lifts a heel by it). */
export const ballOf = (F: Figure) => ({ forward: restOf(F).side.R.toBall, down: ROOTS.foot });
const zero: Vec = [0, 0, 0];

interface LimbNow {
  at: Vec;
  u: Vec;
  /** Metres of the posed limb for each metre at rest. */
  stretch: number;
  /** The two directions across the limb at each step along it. */
  f: Float32Array;
  o: Float32Array;
}
interface Placed {
  trunk: Rows;
  headAxes: Rows;
  lift: Record<Side, Vec>;
  limb: Record<string, LimbNow>;
  hand: Record<Side, { at: Vec; axes: Rows }>;
  foot: Record<Side, Rows>;
}

/** Where every bone goes for these joints. `ask` collects the turn each limb would like, for planTwist. */
function placeBones(
  R: Rest,
  J: Joints,
  B: Body,
  twist: Twist,
  hands: Hands | undefined,
  ask?: { grip: Grip; wants: Record<string, number | null> },
): Placed {
  const j = J as unknown as Record<string, Vec>;
  const up = norm(sub(J.shC, J.hipC));
  const flatLen = Math.hypot(up[0], up[1]) || 1;
  const front: Vec = [up[1] / flatLen, -up[0] / flatLen, 0];
  const trunk: Rows = [front, up, cross(front, up)];
  const hf = norm(perp(norm([J.headDir[1], -J.headDir[0], 0]), J.headDir));
  const out: Placed = {
    trunk,
    headAxes: [hf, J.headDir, cross(hf, J.headDir)],
    lift: { L: zero, R: zero },
    limb: {},
    hand: {} as Placed["hand"],
    foot: {} as Placed["foot"],
  };
  const T = trunkShape(R, B);
  const place = (key: string, kind: Limb, rest: LimbRest, a: Vec, b: Vec, parent: (v: Vec) => Vec, want: Vec | null, given?: number) => {
    const along = sub(b, a);
    const l = len(along);
    const u = norm(along);
    const carried = norm(perp(swing(norm(parent(rest.u)), u)(parent(rest.f)), u));
    if (ask && want) {
      const w = perp(want, u);
      ask.wants[key] = len(w) > 0.17 ? angleAbout(carried, norm(w), u) : null;
    }
    const tw = given ?? twist[key] ?? 0;
    const f = new Float32Array((STEPS + 1) * 3);
    const o = new Float32Array((STEPS + 1) * 3);
    for (let i = 0; i <= STEPS; i++) {
      const fi = turn(carried, u, tw * TAKES[kind](i / STEPS));
      f.set(fi, i * 3);
      o.set(cross(u, fi), i * 3);
    }
    out.limb[key] = { at: a, u, stretch: l / rest.length, f, o };
    const endF = turn(carried, u, tw);
    const endO = cross(u, endF);
    return (v: Vec): Vec => add(add(mul(u, dot(v, rest.u)), mul(endF, dot(v, rest.f))), mul(endO, dot(v, rest.o)));
  };
  const trunkTurn = (v: Vec): Vec => onto(trunk, v[0], v[1], v[2]);
  for (const s of SIDES) {
    const r = R.side[s];
    const sg = s === "L" ? -1 : 1;
    const sh = j["sh" + s]!;
    const elbow = j["elbow" + s]!;
    const grip = j["hand" + s]!;
    const hp = hands?.[s];
    // the shoulder blade's skin rides with the shoulder joint
    const [tx, ty, tz] = T(r.sh);
    out.lift[s] = sub(sh, add(J.hipC, onto(trunk, tx, ty, tz)));
    // with the palm flat the wrist sits on the surface, so the forearm reaches to the wrist rather than to the grip
    const hand = hp && hp.flat > 0 ? lerpV(grip, add(elbow, mul(sub(hp.wrist, elbow), 1 / r.toWrist)), hp.flat) : grip;
    const upperU = norm(sub(elbow, sh));
    const foreU = norm(sub(hand, elbow));
    const upperEnd = place("upper" + s, "upper", r.upper, sh, elbow, trunkTurn, perp(foreU, upperU));
    // the forearm's turn is counted from thumb-toward-the-shoulder: palms down positive, palms up negative
    if (ask) {
      const kn = perp(r.knuckles, r.fore.u);
      const carried = norm(perp(swing(norm(upperEnd(r.fore.u)), foreU)(upperEnd(norm(kn))), foreU));
      const neutral = turn(carried, foreU, -r.carry);
      const line = ask.grip.line[s];
      const w = line && perp(line, foreU);
      ask.wants["fore" + s] = w && len(w) > 0.3 ? angleAbout(neutral, norm(w), foreU) * -sg : null;
    }
    const foreEnd = place("fore" + s, "fore", r.fore, elbow, hand, upperEnd, null, (twist["fore" + s] ?? 0.8) * -sg - r.carry);
    const wrist = add(hand, foreEnd(sub(r.wrist, r.grip)));
    let axes: Rows = [foreEnd([1, 0, 0]), foreEnd([0, 1, 0]), foreEnd([0, 0, 1])];
    let at = wrist;
    if (hp && hp.flat > 0) {
      const down = mul(hp.up, -1);
      const across = cross(hp.fingers, down);
      const acrossRest = cross(r.fingers, r.palm);
      const lay = (k: 0 | 1 | 2): Vec => add(add(mul(hp.fingers, r.fingers[k]), mul(down, r.palm[k])), mul(across, acrossRest[k]));
      const x = norm(lerpV(axes[0], lay(0), hp.flat));
      const y = norm(perp(lerpV(axes[1], lay(1), hp.flat), x));
      axes = [x, y, cross(x, y)];
      at = lerpV(wrist, hp.wrist, hp.flat);
    }
    out.hand[s] = { at, axes };

    const hip = j["hip" + s]!;
    const knee = j["knee" + s]!;
    const ankle = j["ankle" + s]!;
    const heel = j["heel" + s]!;
    const toes = norm(sub(j["toe" + s]!, heel));
    const sole = norm(perp(sub(ankle, heel), toes));
    const kneeFront = mul(perp(norm(sub(ankle, knee)), norm(sub(knee, hip))), -1);
    const thighEnd = place("thigh" + s, "thigh", r.thigh, hip, knee, trunkTurn, kneeFront);
    place("shin" + s, "shin", r.shin, knee, ankle, thighEnd, toes);
    // the foot at rest points along `toes` with its sole down
    const outward = cross(sole, toes);
    const outRest = cross([0, 1, 0], r.toes);
    const lay = (k: 0 | 1 | 2): Vec => add(add(mul(toes, r.toes[k]), mul(sole, k === 1 ? 1 : 0)), mul(outward, outRest[k]));
    out.foot[s] = [lay(0), lay(1), lay(2)];
  }
  return out;
}

/** The trunk's shape for a body: maps a resting point to its place in the posed trunk's own axes, from the hips. */
function trunkShape(R: Rest, B: Body) {
  const tall = trunkRun(R, B);
  const lean = (R.shC[0] - R.hipC[0]) / tall;
  const hips = B.hipW / R.hipHalf;
  const shoulders = B.shW / R.shHalf;
  const g = B.girth;
  return (p: readonly number[]): [number, number, number, number] => {
    const y = p[1]! - R.hipC[1];
    const t = y / tall;
    const neck = smooth(1, 1.25, t);
    const x = p[0]! - R.hipC[0] - lean * clamp(y, 0, tall);
    const wide = lerp(lerp(hips, shoulders, smooth(0.1, 0.85, t)), 1, neck);
    if (!g) return [x, (y * B.torso) / tall, p[2]! * wide, t];
    // a lifter's own shape: full girth front to back; side to side it eases off to the arms' own attachment
    const by = interp(g.trunk, t, 1);
    const has = lerp(hips, shoulders, smooth(0.1, 0.85, t)) / lerp(g.hipBase / R.hipHalf, g.shBase / R.shHalf, smooth(0.1, 0.85, t));
    const extra = lerp(lerp(by / has, 1, smooth(0.72, 0.95, t)), by, neck);
    return [x * by, (y * B.torso) / tall, p[2]! * wide * extra, t];
  };
}
/** The resting trunk length that stands for the rig's hip-to-shoulder run. */
const trunkRun = (R: Rest, B: Body) => R.shC[1] - R.hipC[1] + B.shDrop / (B.s * 1.03);

/** Which muscle region each point can belong to, and its bone's middle line (for the painted muscles' cores). */
interface Anatomy {
  part: (Limb | "torso" | "other")[];
  /** How far along its bone, and the angle round it (radians, 0 at the front, positive outward). */
  along: Float32Array;
  round: Float32Array;
  boneOf: Uint8Array;
}
const anatomies = new WeakMap<Figure, Anatomy>();
function anatomyOf(F: Figure): Anatomy {
  const had = anatomies.get(F);
  if (had) return had;
  const R = restOf(F);
  const part: Anatomy["part"] = [];
  const along = new Float32Array(F.n);
  const round = new Float32Array(F.n);
  const boneOf = new Uint8Array(F.n);
  const top = add(R.shC, [0, 0.05, 0]);
  for (let i = 0; i < F.n; i++) {
    const p: Vec = [F.rest[i * 3]!, F.rest[i * 3 + 1]!, F.rest[i * 3 + 2]!];
    let best = 0;
    let most = -1;
    for (let k = F.from[i]!; k < F.from[i + 1]!; k++)
      if (F.share[k]! > most) {
        most = F.share[k]!;
        best = F.bone[k]!;
      }
    boneOf[i] = best;
    const name = F.bones[best]!;
    const s = name.endsWith("L") ? "L" : name.endsWith("R") ? "R" : null;
    const base = s ? name.slice(0, -1) : name;
    const limb = LIMBS.find((l) => l === base);
    const trunk = base === "torso" || base === "clav" || base === "neck" || (base === "head" && p[1] < R.head[1]);
    let a = R.hipC;
    let b = top;
    let f: Vec = [1, 0, 0];
    if (limb && s) {
      const r = R.side[s];
      a = r[limb].from;
      b = r[limb].to;
      if (limb === "upper") f = sub(r.wrist, b);
    }
    const run = sub(b, a);
    const u = norm(run);
    f = norm(perp(f, u));
    let o = norm(cross(u, f));
    if (o[2] * (s === "L" ? -1 : 1) < 0) o = mul(o, -1);
    const d = sub(p, a);
    const at = dot(d, u);
    const r = perp(d, u);
    part.push(limb ?? (trunk ? "torso" : "other"));
    along[i] = at / len(run);
    round[i] = Math.atan2(dot(r, o), dot(r, f));
  }
  const made = { part, along, round, boneOf };
  anatomies.set(F, made);
  return made;
}

const outside = (deg: number, from: number, to: number) => {
  const x = (((deg - from) % 360) + 360) % 360;
  const span = to - from;
  return span >= 360 || x <= span ? 0 : Math.min(x - span, 360 - x);
};
/**
 * How strongly each point belongs to a target muscle (0 to 1), in `which` that muscle's (first) index in REGIONS (-1 for
 * none), and in `edge` how far inside it the point is: 0 at its rim or where another muscle takes over, 1 well inside.
 */
export function figureMuscles(
  F: Figure,
  targets: Partial<Record<Muscle, number>>,
  out: Float32Array,
  which: Int8Array,
  edge?: Float32Array,
) {
  const A = anatomyOf(F);
  out.fill(0);
  which.fill(-1);
  const on = REGIONS.map((r) => ({ r, i: REGIONS.findIndex((x) => x.id === r.id), gain: targets[r.id] ?? 0 })).filter((x) => x.gain > 0);
  for (let i = 0; i < F.n; i++) {
    const deg = (A.round[i]! * 180) / PI;
    let next = 0;
    for (const { r, i: ri, gain } of on) {
      if (r.part !== A.part[i]) continue;
      const u = (A.along[i]! - r.t[0]) / (r.t[1] - r.t[0]);
      if (u < 0 || u > 1) continue;
      let off = outside(deg, r.a[0], r.a[1]);
      if (r.mirror) off = Math.min(off, outside(-deg, r.a[0], r.a[1]));
      const w = gain * Math.sqrt(Math.sin(PI * u)) * clamp(1 - off / 14, 0, 1);
      if (w > out[i]!) {
        if (which[i] !== ri) next = out[i]!;
        out[i] = w;
        which[i] = ri;
      } else if (which[i] !== ri) next = Math.max(next, w);
    }
    if (edge) edge[i] = smooth(0.15, 0.5, out[i]!) * smooth(0, 0.3, out[i]! - next);
  }
}

/** The resting points for a shaped body: its muscle relief deepened or softened (bodyShape.ts `def`). */
function restPoints(F: Figure, B: Body): Float32Array {
  const g = B.girth;
  if (!g || Math.abs(g.def - 1) < 0.02) return F.rest;
  const count = new Uint8Array(F.n);
  for (const i of F.lines) count[i]!++;
  let low = F.rest;
  for (let pass = 0; pass < 12; pass++) {
    const sum = new Float32Array(F.n * 3);
    for (let e = 0; e < F.lines.length; e += 2) {
      const a = F.lines[e]! * 3;
      const b = F.lines[e + 1]! * 3;
      for (let k = 0; k < 3; k++) {
        sum[a + k]! += low[b + k]!;
        sum[b + k]! += low[a + k]!;
      }
    }
    const next = new Float32Array(low);
    for (let i = 0; i < F.n; i++)
      if (count[i]) for (let k = 0; k < 3; k++) next[i * 3 + k] = lerp(low[i * 3 + k]!, sum[i * 3 + k]! / count[i]!, 0.6);
    low = next;
  }
  const out = new Float32Array(F.rest);
  const plain = F.bones.map((b) => /head|neck|hand|foot/.test(b));
  for (let i = 0; i < F.n; i++) {
    let m = g.def - 1;
    for (let k = F.from[i]!; k < F.from[i + 1]!; k++) if (plain[F.bone[k]!]) m *= 1 - F.share[k]!;
    for (let k = 0; k < 3; k++) out[i * 3 + k]! += (F.rest[i * 3 + k]! - low[i * 3 + k]!) * m;
  }
  return out;
}

/** One bone's points: which, by how much, and up to six numbers each that never change while the body moves. */
interface Carried {
  bone: string;
  i: Uint16Array;
  w: Float32Array;
  k: Float32Array;
}

export interface Skin {
  figure: Figure;
  body: Body;
  /** The points this skin poses (all of them, or the few a caller asked for). */
  n: number;
  /** Writes the points' places for these joints. `cores` gets each point's nearest place on its bone's middle line. */
  pose(J: Joints, twist: Twist, extras: FigureExtras, out: Float32Array, cores?: Float32Array): void;
}

/** Fits a figure to a body's bone lengths. `only` poses just those points, for callers that need part of the mesh. */
export function fitSkin(F: Figure, B: Body, only?: readonly number[]): Skin {
  const R = restOf(F);
  const rest = restPoints(F, B);
  const T = trunkShape(R, B);
  const g = B.girth;
  const thick = (l: Limb) => g?.[l] ?? 1;
  const points = only ?? Array.from({ length: F.n }, (_, i) => i);
  const groups = new Map<string, { i: number[]; w: number[]; k: number[] }>();
  const lineAt = new Float32Array(points.length * 2); // for cores: the limb and how far along it
  const put = (bone: string, i: number, w: number, k: number[]) => {
    if (w <= 0) return;
    let q = groups.get(bone);
    if (!q) groups.set(bone, (q = { i: [], w: [], k: [] }));
    q.i.push(i);
    q.w.push(w);
    q.k.push(...k);
  };
  const trunkNumbers = (p: Vec) => {
    const [x, y, z, t] = T(p);
    const above = 1 - smooth(1, 1.25, t);
    const chest = Math.exp(-(((t - 0.72) / 0.24) ** 2)) * above;
    const belly = Math.exp(-(((t - 0.34) / 0.16) ** 2));
    const way = x > 0 ? 1 : BREATH.back;
    const swell = x * way * (BREATH.chest * chest + BREATH.belly * belly);
    return [x, y, z, swell, z * BREATH.wide * chest, Math.sin(PI * clamp(t, 0, 1))];
  };
  const limbNumbers = (r: LimbRest, girth: number, p: Vec) => {
    const d = sub(p, r.from);
    const a = dot(d, r.u);
    const t = clamp(a / r.length, 0, 1);
    const step = Math.min(STEPS - 1, Math.floor(t * STEPS));
    // before the joint and past the end the skin keeps its own length; between them it stretches with the bone
    return [t * r.length, a - t * r.length, dot(d, r.f) * girth, dot(d, r.o) * girth, step, t * STEPS - step];
  };
  const handSlot = new Int32Array(F.n).fill(-1);
  F.handAt.forEach((i, k) => (handSlot[i] = k));
  const A = anatomyOf(F);
  points.forEach((v, i) => {
    const p: Vec = [rest[v * 3]!, rest[v * 3 + 1]!, rest[v * 3 + 2]!];
    for (let q = F.from[v]!; q < F.from[v + 1]!; q++) {
      const w = F.share[q]!;
      const bone = F.bones[F.bone[q]!]!;
      const s = bone.endsWith("L") ? "L" : "R";
      if (bone === "torso" || bone === "clavL" || bone === "clavR") put(bone, i, w, trunkNumbers(p));
      else if (bone === "neck") {
        // the neck bends between the trunk and the head
        const share = smooth(R.neckFrom, R.neckTo, p[1]);
        put("head", i, w * share, [...sub(p, F.headC), 0, 0, 0]);
        put("torso", i, w * (1 - share), trunkNumbers(p));
      } else if (bone === "head") put("head", i, w, [...sub(p, F.headC), 0, 0, 0]);
      else if (bone.startsWith("foot")) {
        const r = R.side[s];
        const d = sub(p, r.ankle);
        put(bone, i, w, [d[0], d[1] * (d[1] < 0 ? ROOTS.foot / r.ankle[1] : 1), d[2], dot(d, r.toes) - r.toBall, 0, 0]);
      } else if (bone.startsWith("hand")) {
        const slot = handSlot[v]!;
        put(bone, i, w, [...sub(p, R.side[s].wrist), slot, 0, 0]);
      } else {
        const limb = LIMBS.find((l) => bone.startsWith(l))!;
        put(bone, i, w, limbNumbers(R.side[s][limb], thick(limb), p));
      }
    }
    const name = F.bones[A.boneOf[v]!]!;
    lineAt[i * 2] = F.bones.indexOf(name);
    lineAt[i * 2 + 1] = A.along[v]!;
  });
  const carried: Carried[] = [...groups].map(([bone, q]) => ({
    bone,
    i: Uint16Array.from(q.i),
    w: Float32Array.from(q.w),
    k: Float32Array.from(q.k),
  }));
  const n = points.length;
  const top = trunkRun(R, B);

  return {
    figure: F,
    body: B,
    n,
    pose(J, twist, extras, out, cores) {
      const P = placeBones(R, J, B, twist, extras.hands);
      const breath = extras.breath ?? 0;
      const bow = extras.bow ?? 0;
      const tall = len(sub(J.shC, J.hipC)) / B.torso;
      out.fill(0);
      for (const { bone, i: at, w, k } of carried) {
        const s = bone.endsWith("L") ? "L" : "R";
        const count = at.length;
        if (bone === "torso" || bone.startsWith("clav")) {
          const [f, u, o] = P.trunk;
          const lift = bone === "torso" ? zero : P.lift[s];
          const ax = J.hipC[0] + lift[0];
          const ay = J.hipC[1] + lift[1];
          const az = J.hipC[2] + lift[2];
          for (let q = 0, c = 0; q < count; q++, c += 6) {
            const x = k[c]! + k[c + 3]! * breath + k[c + 5]! * bow;
            const y = k[c + 1]! * tall;
            const z = k[c + 2]! + k[c + 4]! * breath;
            const v = at[q]! * 3;
            const m = w[q]!;
            out[v]! += (ax + f[0] * x + u[0] * y + o[0] * z) * m;
            out[v + 1]! += (ay + f[1] * x + u[1] * y + o[1] * z) * m;
            out[v + 2]! += (az + f[2] * x + u[2] * y + o[2] * z) * m;
          }
          continue;
        }
        const limb = P.limb[bone];
        if (limb) {
          const { at: a, u, stretch, f, o } = limb;
          for (let q = 0, c = 0; q < count; q++, c += 6) {
            const l = k[c]! * stretch + k[c + 1]!;
            const step = k[c + 4]! * 3;
            const z = k[c + 5]!;
            const y = 1 - z;
            const rf = k[c + 2]!;
            const ro = k[c + 3]!;
            const v = at[q]! * 3;
            const m = w[q]!;
            for (let e = 0; e < 3; e++)
              out[v + e]! +=
                (a[e]! + u[e]! * l + rf * (f[step + e]! * y + f[step + 3 + e]! * z) + ro * (o[step + e]! * y + o[step + 3 + e]! * z)) * m;
          }
          continue;
        }
        const hand = bone.startsWith("hand");
        const axes = bone === "head" ? P.headAxes : hand ? P.hand[s].axes : P.foot[s];
        const c0 = bone === "head" ? J.head : hand ? P.hand[s].at : J[s === "L" ? "ankleL" : "ankleR"];
        const size = bone === "head" ? 1.02 : 1;
        const hp = hand ? extras.hands?.[s] : undefined;
        const open = hp ? hp.open * (1 - hp.flat) : 0;
        const flat = hp?.flat ?? 0;
        const wrist = hand ? R.side[s].wrist : zero;
        const [ax, ay, az] = axes;
        const toes = bone.startsWith("foot") ? R.side[s].toes : null;
        // toes that would go through the floor bend on it instead, at the ball of the foot
        let bend = 0;
        if (toes && extras.floor !== undefined) {
          const fall = -(ax[1] * toes[0] + az[1] * toes[2]);
          const hinge = c0[1] - fall * R.side[s].toBall + ay[1] * (TOE.above - ROOTS.foot);
          if (ay[1] > -0.3)
            bend = clamp(Math.asin(clamp(fall, -1, 1)) - Math.asin(clamp((hinge - extras.floor - TOE.above) / TOE.long, -0.2, 1)), 0, 1.4);
        }
        for (let q = 0, c = 0; q < count; q++, c += 6) {
          let x = k[c]!;
          let y = k[c + 1]!;
          let z = k[c + 2]!;
          const slot = k[c + 3]! * 3;
          if (open + flat > 0 && slot >= 0) {
            const shut = 1 - open - flat;
            x = x * shut + (F.relaxed[slot]! - wrist[0]) * open + (F.flat[slot]! - wrist[0]) * flat;
            y = y * shut + (F.relaxed[slot + 1]! - wrist[1]) * open + (F.flat[slot + 1]! - wrist[1]) * flat;
            z = z * shut + (F.relaxed[slot + 2]! - wrist[2]) * open + (F.flat[slot + 2]! - wrist[2]) * flat;
          }
          if (toes && bend > 0) {
            const past = k[c + 3]!;
            if (past > -0.015) {
              const a = bend * smooth(-0.015, 0.02, past);
              const h = y - TOE.above + ROOTS.foot;
              const forward = past * Math.cos(a) - h * Math.sin(a) - past;
              y = TOE.above - ROOTS.foot + past * Math.sin(a) + h * Math.cos(a);
              x += toes[0] * forward;
              z += toes[2] * forward;
            }
          }
          x *= size;
          y *= size;
          z *= size;
          const v = at[q]! * 3;
          const m = w[q]!;
          out[v]! += (c0[0] + ax[0] * x + ay[0] * y + az[0] * z) * m;
          out[v + 1]! += (c0[1] + ax[1] * x + ay[1] * y + az[1] * z) * m;
          out[v + 2]! += (c0[2] + ax[2] * x + ay[2] * y + az[2] * z) * m;
        }
      }
      if (!cores) return;
      for (let i = 0; i < n; i++) {
        const name = F.bones[lineAt[i * 2]!]!;
        const t = lineAt[i * 2 + 1]!;
        const limb = P.limb[name];
        const from = limb ? limb.at : J.hipC;
        const u = limb ? limb.u : P.trunk[1];
        const s = name.endsWith("L") ? "L" : "R";
        const l = limb
          ? t * R.side[s][LIMBS.find((x) => name.startsWith(x))!].length * limb.stretch
          : t * (R.shC[1] + ROOTS.shoulder - R.hipC[1]) * ((B.torso * tall) / top);
        const own = name === "head" ? J.head : name.startsWith("hand") ? P.hand[s].at : name.startsWith("foot") ? J[`ankle${s}`] : null;
        for (let e = 0; e < 3; e++) cores[i * 3 + e] = own ? own[e]! : from[e]! + u[e]! * l;
      }
    },
  };
}

/** Each limb's usual middle and reach, so a turn found from the pose is the one a person's joint would make. */
const REACH: Record<Limb, [number, number]> = { fore: [-1.75, 1.95], shin: [-0.6, 0.6], thigh: [-1.3, 1.3], upper: [-3, 3] };

/**
 * How each limb turns about its own length through the rep, worked out once per exercise: unwrapped so it never jumps,
 * carried through the moments a straight limb gives no answer, and centred on the range a person's joint has.
 */
export function planTwist(
  F: Figure,
  B: Body,
  jointsAt: (d: number) => Joints,
  gripAt: (J: Joints) => Grip,
  range: readonly [number, number] = [0, 1],
  perUnit = 48,
): (d: number) => Twist {
  const R = restOf(F);
  const [lo, hi] = range;
  const steps = Math.round((hi - lo) * perUnit);
  const keys = LIMBS.flatMap((k) => SIDES.map((s) => [k, s, k + s] as const));
  const table: Record<string, Float32Array> = Object.fromEntries(keys.map(([, , k]) => [k, new Float32Array(steps + 1)]));
  const joints = Array.from({ length: steps + 1 }, (_, i) => jointsAt(lo + ((hi - lo) * i) / steps));
  const grips = joints.map(gripAt);
  const at = (i: number): Twist => Object.fromEntries(keys.map(([, , k]) => [k, table[k]![i]!]));
  const settle = (group: readonly Limb[]) => {
    const mine = keys.filter(([k]) => group.includes(k));
    const wants = joints.map((J, i) => {
      const ask = { grip: grips[i]!, wants: {} as Record<string, number | null> };
      placeBones(R, J, B, at(i), undefined, ask);
      return ask.wants;
    });
    for (const [limb, s, key] of mine) {
      const side = s === "L" ? -1 : 1;
      const around = limb === "fore" ? PI : 2 * PI;
      const t = table[key]!;
      const raw = wants.map((w) => w[key] ?? null);
      const first = raw.find((x) => x !== null);
      if (first === undefined || first === null) {
        t.fill(limb === "fore" ? 0.8 : 0);
        continue;
      }
      // unwrap, then fill the gaps between answers
      let prev = first;
      let last = -1;
      raw.forEach((x, i) => {
        if (x === null) return;
        const v = x + Math.round((prev - x) / around) * around;
        prev = v;
        for (let q = last + 1; q < i; q++) t[q] = last < 0 ? v : lerp(t[last]!, v, (q - last) / (i - last));
        t[i] = v;
        last = i;
      });
      t.fill(t[last]!, last + 1);
      const raised =
        joints.reduce((sum, J) => sum + dot(norm(sub(J[`elbow${s}`], J[`sh${s}`])), norm(sub(J.shC, J.hipC))), 0) / joints.length;
      const middle =
        limb === "upper"
          ? lerp(-0.7, 1.05, smooth(-0.2, 0.7, raised)) * side
          : limb === "thigh"
            ? 0.2 * side
            : limb === "shin"
              ? 0
              : grips[0]!.under
                ? -1.2
                : 0.75;
      const mean = t.reduce((a, b) => a + b, 0) / t.length;
      const shift = Math.round((middle - mean) / around) * around;
      const [least, most] = REACH[limb];
      for (let i = 0; i <= steps; i++) t[i] = clamp(t[i]! + shift, least, most) * (limb === "shin" ? 0.7 : 1);
      for (let pass = 0; pass < 2; pass++) {
        const o = Float32Array.from(t);
        for (let i = 0; i <= steps; i++) t[i] = (o[Math.max(0, i - 1)]! + 2 * o[i]! + o[Math.min(steps, i + 1)]!) / 4;
      }
    }
  };
  // the upper limb first: the lower one's turn is counted from it
  settle(["upper", "thigh"]);
  settle(["fore", "shin"]);
  return (d) => {
    const x = ((clamp(d, lo, hi) - lo) / (hi - lo)) * steps;
    const i = Math.min(steps - 1, Math.floor(x));
    return Object.fromEntries(keys.map(([, , k]) => [k, lerp(table[k]![i]!, table[k]![i + 1]!, x - i)]));
  };
}

/** How far the heel of a flat palm stands off the surface, from the wrist joint, and the wrist-to-palm distance. */
export function palmSize(F: Figure): { thick: number; long: number } {
  const r = restOf(F).side.R;
  const at = F.bones.indexOf("handR");
  let thick = 0;
  F.handAt.forEach((v, k) => {
    if (F.bone[F.from[v]!] !== at) return;
    const d: Vec = sub([F.flat[k * 3]!, F.flat[k * 3 + 1]!, F.flat[k * 3 + 2]!], r.wrist);
    if (Math.abs(dot(d, r.fingers)) < 0.13) thick = Math.max(thick, dot(d, r.palm));
  });
  return { thick, long: dot(sub(r.grip, r.wrist), r.fingers) };
}
