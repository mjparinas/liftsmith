import { jointsAt, samples, spanOf } from "../mesh";
import type { Motion } from "../motions";
import { add, clamp, dot, len, lerp, mul, norm, sub, type Body, type PerSide, type Pose, type Vec } from "../rig";
import type { Figure } from "./body";
import { gripFor } from "./hands";
import { fitSkin, planTwist } from "./pose";

// Keeps the bar on the lifter's skin instead of inside it (Melvin, 2026-12-26: "on back squats the bar intersections
// with the lifters back, fix that"). The motions place the bar by joints, which can't know how deep a chest or a thigh
// is, so this measures the posed mesh through the rep and moves the bar (with the hands) just clear of it. It wraps the
// motion, so the bar, hands, bar path and camera all agree, and it works for any body, the lifter's own shape included.

/** The bar's radius, and the sliver of air left between it and the skin (metres). */
const BAR = 0.014;
const AIR = 0.003;
/** Poses measured through the rep (between phase 0 and 1). */
const PER_UNIT = 16;
/** A full breath in, so the chest never swells into the bar. */
const FULL = 0.5;
/** Widest grip for a bar on the back: any wider and the forearms would have to stretch. */
const BACK_GRIP = 0.355;

/** Forward for a trunk leaning any way, square to the spine. */
const frontOf = (P: Pose): Vec => {
  const u = norm(sub(P.sh, P.hip));
  return [u[1], -u[0], 0];
};
const spineOf = (P: Pose) => norm(sub(P.sh, P.hip));
const moveHands = (h: PerSide<Vec>, by: Vec, widest = Infinity): PerSide<Vec> =>
  Array.isArray(h) ? [h[0] + by[0], h[1] + by[1], Math.min(h[2], widest)] : { L: add(h.L, by), R: add(h.R, by) };
const moveBar = (P: Pose, by: Vec): Pose => ({ ...P, bar: P.bar && add(P.bar, by), hand: moveHands(P.hand, by) });

type Carry =
  /** Across the upper back: the bar rides with the shoulders, pulled in to touch as well as pushed out. */
  | "back"
  /** On the front of the shoulders: high elbows, the bar in the notch between the shoulders and the throat. */
  | "rack"
  | "free";

/** Elbows up and in front of the bar, a shoulder's width apart, instead of folding in under it. */
const elbowsUp = (m: Motion): Motion => ({
  ...m,
  pose: (B, d) => {
    const P = m.pose(B, d);
    const f = frontOf(P);
    const u = spineOf(P);
    return { ...P, elbowPole: [f[0] * 1.3 - u[0] * 0.3, f[1] * 1.3 - u[1] * 0.3, -0.25] };
  },
});

function carryOf(m: Motion, id: string, B: Body): Carry {
  const at = samples(m, 2).map((d) => {
    const P = m.pose(B, d);
    const q = sub(P.bar!, P.sh);
    return { front: dot([q[0], q[1], 0], frontOf(P)), far: Math.hypot(q[0], q[1]) };
  });
  if (at.every((q) => q.far < 0.14 && q.front < 0.05) && m.pose(B, 0).elbowPole && !/press|front|zercher/.test(id)) return "back";
  return at.every((q) => q.far < 0.17) && !/zercher/.test(id) ? "rack" : "free";
}

/** The starting place for a bar that rests on the shoulders, before it's measured against the skin. */
function seat(m: Motion, carry: Carry): Motion {
  if (carry === "back")
    return {
      ...m,
      grip: Math.min(m.grip ?? 0.25, BACK_GRIP),
      pose: (B, d) => {
        // chest up and forward a little, so the arms reach the bar and the balance stays over the feet
        const P = m.pose(B, d);
        const hip = add(P.hip, [0.02, 0, 0]);
        const sh = add(hip, mul(norm(sub(add(P.sh, [0.055, 0, 0]), hip)), len(sub(P.sh, P.hip))));
        const bar = add(sh, mul(norm(sub(sh, hip)), -0.018));
        bar[2] = P.bar![2];
        return { ...P, hip, sh, bar, hand: moveHands(P.hand, sub(bar, P.bar!), BACK_GRIP) };
      },
    };
  if (carry === "rack")
    return {
      ...m,
      pose: (B, d) => {
        const P = m.pose(B, d);
        const bar = add(P.sh, add(mul(frontOf(P), 0.075), mul(spineOf(P), 0.012)));
        bar[2] = P.bar![2];
        const by = sub(bar, P.bar!);
        // the hands sit just outside the shoulders and a touch above the bar's line, the fingers hooked under it
        return { ...P, bar, hand: moveHands(P.hand, by) };
      },
    };
  return m;
}

/** A pass over the rep: how far the bar has to move, and which way, for each pose. */
function clearance(m: Motion, id: string, B: Body, F: Figure, carry: Carry, first: boolean): { motion: Motion; most: number } {
  const behind = /behind/.test(id);
  const legLift = /deadlift|rdl|good-morning|rack-pull|hack|clean|snatch|curl|row/.test(id);
  // the hands are meant to touch the bar, and a bar on the shoulders is met by the arms and thighs, never pushed by them
  const skip = carry === "rack" ? /hand|fore|foot|head|neck|upper|thigh|shin/ : behind ? /hand|fore|foot/ : /hand|fore|head|foot/;
  const use: number[] = [];
  const legs: boolean[] = [];
  for (let i = 0; i < F.n; i++) {
    let most = 0;
    let own = "";
    let skipped = false;
    for (let k = F.from[i]!; k < F.from[i + 1]!; k++) {
      const name = F.bones[F.bone[k]!]!;
      const w = F.share[k]!;
      skipped ||= w > 0.3 && skip.test(name);
      if (w > most) {
        most = w;
        own = name;
      }
    }
    if (skipped) continue;
    use.push(i);
    legs.push(/thigh|shin|foot/.test(own));
  }
  const skin = fitSkin(F, B, use);
  const twist = planTwist(F, B, (d) => jointsAt(m, B, d), gripFor(m, id), spanOf(m), 24);
  const A = new Float32Array(use.length * 3);
  const need: number[] = [];
  const way: Vec[] = [];
  const steps = samples(m, PER_UNIT);
  for (const d of steps) {
    const P = m.pose(B, d);
    const bar = P.bar!;
    const front = frontOf(P);
    const spine = spineOf(P);
    skin.pose(jointsAt(m, B, d), twist(d), { breath: carry === "back" ? 0 : FULL }, A);
    let close = Infinity;
    let onLegs = false;
    for (let i = 0; i < use.length; i++) {
      const r = Math.hypot(A[i * 3]! - bar[0], A[i * 3 + 1]! - bar[1]);
      if (r < close && Math.abs(A[i * 3 + 2]! - bar[2]) < 0.4) {
        close = r;
        onLegs = legs[i]!;
      }
    }
    const lying = spine[1] < 0.45;
    const u: Vec =
      carry === "back"
        ? norm([-front[0], -front[1] + 0.25, 0])
        : carry === "rack"
          ? norm(add(mul(front, 0.55), mul(spine, 0.85)))
          : behind
            ? onLegs
              ? [-1, 0, 0]
              : mul(front, -1)
            : onLegs && (!lying || legLift)
              ? [1, 0, 0]
              : front;
    way.push(u);
    // how far the skin reaches past the bar's line, looking along u within the bar's own thickness
    let reach = -Infinity;
    for (let i = 0; i < use.length; i++) {
      if (Math.abs(A[i * 3 + 2]! - bar[2]) > 0.42) continue;
      const x = A[i * 3]! - bar[0];
      const y = A[i * 3 + 1]! - bar[1];
      if (Math.abs(y * u[0] - x * u[1]) > BAR + 0.007) continue;
      const along = x * u[0] + y * u[1];
      if (along > reach && along < 0.3) reach = along;
    }
    // a bar held overhead passes behind the face, not in front of it
    const q = sub(bar, P.sh);
    const overhead = carry === "free" && !behind && !/rack|front/.test(id) && dot(q, front) < 0.02 && dot(q, spine) > -0.06;
    if (carry !== "free" && first) need.push(reach === -Infinity ? 0 : reach + BAR + AIR);
    else if (overhead || (carry === "free" && (close > 0.16 || reach > 0.2))) need.push(0);
    else need.push(Math.max(0, reach + BAR + AIR));
  }
  const most = Math.max(...need);
  if (most < 0.002 && !(carry !== "free" && first)) return { motion: m, most: 0 };
  // the worst of each pose and its neighbours, then smoothed, so the bar path stays one clean line
  const wide = need.map((_, i) => Math.max(...need.slice(Math.max(0, i - 1), i + 2)));
  const smoothed = (axis: 0 | 1) => {
    const raw = wide.map((x, i) => x * way[i]![axis]);
    return raw.map((_, i) => {
      let sum = 0;
      let all = 0;
      for (let j = -2; j <= 2; j++) {
        const g = Math.exp((-j * j) / 2);
        sum += raw[clamp(i + j, 0, raw.length - 1)]! * g;
        all += g;
      }
      return sum / all;
    });
  };
  const xs = smoothed(0);
  const ys = smoothed(1);
  const [lo, hi] = spanOf(m);
  const read = (a: number[], d: number) => {
    const x = ((clamp(d, lo, hi) - lo) / (hi - lo)) * (a.length - 1);
    const i = Math.min(a.length - 2, Math.floor(x));
    return lerp(a[i]!, a[i + 1]!, x - i);
  };
  return { motion: { ...m, pose: (b, d) => moveBar(m.pose(b, d), [read(xs, d), read(ys, d), 0]) }, most };
}

/** The motion with its bar resting on this body's skin; the same motion when there's no bar, or it never touches. */
export function restBar(m: Motion, id: string, B: Body, F: Figure): Motion {
  if (id === "band-front-squat") return elbowsUp(m);
  if ((m.load !== "barbell" && m.load !== "ezbar") || !m.pose(B, 0).bar) return m;
  const carry = carryOf(m, id, B);
  const start = seat(carry === "rack" ? elbowsUp(m) : m, carry);
  // the second pass takes back what smoothing the first one gave away
  const once = clearance(start, id, B, F, carry, true);
  return once.most ? clearance(once.motion, id, B, F, carry, false).motion : once.motion;
}
