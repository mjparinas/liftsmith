import { EXERCISES } from "../../exercises";
import type { Equipment } from "../../types";
import { placeVec, type Placement } from "../mesh";
import type { Motion } from "../motions";
import { add, bellAxis, clamp, dot, len, lerpV, mul, norm, sub, type Anchor, type Joints, type Side, type Vec } from "../rig";
import { smooth, type Grip, type HandPose, type Hands } from "./pose";

// What each hand is doing: closed round a bar, handle, cable or rope, pressed flat on the floor, a bench or a wall, or
// loose at the lifter's side. Read from the motion itself (its load, props and where the hands are), so a new exercise
// gets the right hands without being listed here; the few lifts the motion can't tell apart are named below.

/** Curls and chin-ups: palms up or toward the lifter. */
const underhand = (id: string) =>
  /curl|chin-up|chinup|underhand|supinat/.test(id) &&
  !/leg-curl|hamstring|nordic|reverse-curl|reverse-wrist|crunch|curl-up|stretch/.test(id);
/** Lifts done with fists or a hold on something the figure doesn't draw. */
const CLOSED = /knuckle|boxing|jump-rope|double-unders|towel|sled|rucking/;

/** Machines the lifter holds on to. */
const HANDLES = new Set<Equipment>([
  "legPress",
  "legExtension",
  "legCurl",
  "chestPress",
  "pecDeck",
  "shoulderPress",
  "hackSquat",
  "calfMachine",
  "hipMachine",
  "rower",
  "bike",
  "elliptical",
  "skiErg",
  "battleRopes",
]);

/** The line the knuckles run along in each hand, which is how the wrists turn. */
export function gripFor(motion: Motion, id: string): (J: Joints) => Grip {
  const under = underhand(id);
  const across: Vec = [0, 0, 1];
  const line = (J: Joints, s: Side): Vec | null => {
    switch (motion.load) {
      case "dumbbell":
      case "kettlebell":
        return motion.hold === "centre" ? across : bellAxis(motion.bells, J[`elbow${s}`], J[`hand${s}`]);
      case "barbell":
      case "ezbar":
      case "handle":
      case "wheel":
        return across;
      case "trapbar":
        return [1, 0, 0];
      case "ball":
      case "none":
        return /pull-up|chin-up|hang|toes-to-bar|leg-raise|push-up|plank/.test(id) ? across : null;
    }
  };
  return (J) => ({ under, line: { L: line(J, "L"), R: line(J, "R") } });
}

const holdsAnchor = (a: Anchor, s: Side) => a === "hands" || a === `hand${s}`;

/** Whether a hand is closed round something for the whole lift. */
function closed(motion: Motion, id: string, s: Side, poses: readonly Joints[], props: ReturnType<NonNullable<Motion["props"]>>): boolean {
  if (CLOSED.test(id)) return true;
  if (motion.load !== "none") {
    if (motion.load === "ball" || motion.hold === "feet") return false;
    return motion.hold !== "R" || s === "R";
  }
  const near = (at: Vec, length: number, axis: 0 | 1 | 2) =>
    poses.some((J) => {
      const d = sub(J[`hand${s}`], at);
      const along = clamp(d[axis], -length / 2, length / 2);
      d[axis] -= along;
      return len(d) < 0.08;
    });
  for (const p of props) {
    if (p.kind === "rail" && near(p.at, p.length, p.axis === "x" ? 0 : p.axis === "y" ? 1 : 2)) return true;
    if ((p.kind === "cable" || p.kind === "pole" || p.kind === "rope") && (holdsAnchor(p.from, s) || holdsAnchor(p.to, s))) return true;
    if (p.kind === "band" && p.through.some((a) => holdsAnchor(a, s))) return true;
  }
  // a machine's handles aren't always drawn
  return EXERCISES.find((e) => e.id === id)?.needs.some((q) => HANDLES.has(q)) ?? false;
}

interface Contact {
  /** How far the hand has come off the surface: the palm rises with it and only then lets the fingers hang. */
  off: number;
  /** 0 clear of the surface to 1 resting on it. */
  on: number;
  up: Vec;
  at: Vec;
}
const NEAR = 0.05;
/** Where the fingers start to hang: with the hand lower than this they'd reach through the floor. */
const LET = 0.09;
const CLEAR = 0.2;
/** A hand beside a bench or a box is clear of it sooner. */
const BESIDE = 0.15;

/** The floor, bench or wall under a hand, in the figure's own frame. */
function surface(hand: Vec, d: number, place: Placement, props: ReturnType<NonNullable<Motion["props"]>>): Contact | null {
  const roll = (place.roll(d) * Math.PI) / 180;
  const turn = (place.yaw(d) * Math.PI) / 180;
  const height = placeVec(hand, place.roll(d), place.lift, place.shiftZ, place.yaw(d))[1];
  const z = -Math.sin(roll);
  const up: Vec = [-z * Math.sin(turn), Math.cos(roll), z * Math.cos(turn)];
  let best: Contact | null =
    height < CLEAR ? { off: Math.max(0, height - NEAR), on: 1 - smooth(LET, CLEAR, height), up, at: sub(hand, mul(up, height)) } : null;
  for (const p of props) {
    if (p.kind !== "box" || p.follow || p.rise) continue;
    const a = ((p.tilt ?? 0) * Math.PI) / 180;
    const x: Vec = [Math.cos(a), Math.sin(a), 0];
    const y: Vec = [-Math.sin(a), Math.cos(a), 0];
    const axes: [Vec, Vec, Vec] = [x, y, [0, 0, 1]];
    const q = sub(hand, p.at);
    // how far past each face the hand is; it rests on the face it's furthest past
    const past = axes.map((axis, k) => Math.abs(dot(q, axis)) - p.size[k]! / 2);
    const face = past.indexOf(Math.max(...past));
    const gap = past[face]!;
    // the top of a bench or a wall's face; never the underside or the ends of a thin plate
    if (gap < -0.06 || gap > BESIDE || past.some((v, k) => k !== face && v > 0.03)) continue;
    const out = mul(axes[face]!, Math.sign(dot(q, axes[face]!)) || 1);
    if (out[1] < -0.3 || Math.min(...p.size.filter((_, k) => k !== face)) < 0.12) continue;
    const on = 1 - smooth(NEAR, BESIDE, Math.max(0, gap));
    if (!best || on > best.on) best = { off: 0, on, up: out, at: sub(hand, mul(out, gap)) };
  }
  return best;
}

export interface HandPlan {
  /** What each hand does for the joints at `d`. */
  at(J: Joints, d: number): Hands;
  /** Which hands ever rest flat (tests and tools read it). */
  flat: Record<Side, boolean>;
  shut: Record<Side, boolean>;
}

export function planHands(
  motion: Motion,
  id: string,
  props: ReturnType<NonNullable<Motion["props"]>>,
  poses: readonly (readonly [number, Joints])[],
  place: Placement,
  palm: { thick: number; long: number },
): HandPlan {
  const shut = {
    L: closed(
      motion,
      id,
      "L",
      poses.map((x) => x[1]),
      props,
    ),
    R: closed(
      motion,
      id,
      "R",
      poses.map((x) => x[1]),
      props,
    ),
  };
  const one = (s: Side, J: Joints, d: number): HandPose => {
    const hand = J[`hand${s}`];
    const loose: HandPose = { open: shut[s] ? 0 : 1, flat: 0, up: [0, 1, 0], fingers: [1, 0, 0], wrist: hand };
    if (shut[s]) return loose;
    const c = surface(hand, d, place, props);
    if (!c || c.on <= 0) return loose;
    const flatOn = (v: Vec) => sub(v, mul(c.up, dot(v, c.up)));
    // fingers point the way the lifter faces along the surface: toward the head, or on past a forearm that lies on it
    const spine = flatOn(norm(sub(J.shC, J.hipC)));
    const fore = flatOn(norm(sub(hand, J[`elbow${s}`])));
    const lying = smooth(0.75, 0.95, len(fore));
    const ahead = len(spine) > 0.35 ? spine : flatOn([1, 0, 0]);
    const fingers = norm(lerpV(norm(ahead), len(fore) > 1e-3 ? norm(fore) : norm(ahead), lying));
    const back = lying * palm.long + (1 - lying) * 0.02;
    const wrist = add(add(c.at, mul(c.up, palm.thick + 0.002 + c.off)), mul(fingers, -back));
    return { open: 1, flat: c.on, up: c.up, fingers, wrist };
  };
  const at = (J: Joints, d: number): Hands => ({ L: one("L", J, d), R: one("R", J, d) });
  const seen = poses.map(([d, J]) => at(J, d));
  return { at, shut, flat: { L: seen.some((h) => h.L.flat > 0.5), R: seen.some((h) => h.R.flat > 0.5) } };
}
