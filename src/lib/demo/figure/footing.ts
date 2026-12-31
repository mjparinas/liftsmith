import { jointsAt, samples } from "../mesh";
import type { Motion } from "../motions";
import { clamp, len, lerp, norm, rad, sub, type Body, type Joints, type Side, type Vec } from "../rig";
import type { Figure } from "./body";
import { ballOf, smooth } from "./pose";

// Keeps the feet on the floor instead of in it. The motions point the toes straight down for push-ups, lunges and
// kneeling, which a figure with real feet can't do from that ankle height: up on the ball of the foot the heel sits a
// little higher (the toes themselves bend in pose.ts), and a lifter who kneels all the way through lays the foot back.

const SIDES: Side[] = ["L", "R"];
const at = (J: Joints, name: string) => (J as unknown as Record<string, Vec>)[name]!;
/** Foot pitch lying back along the floor, and the ankle's height then. */
const LAID = { pitch: 152, ankle: 0.071 };
const AIR = 0.004;
/** The middle of the head above the floor when a lifter lies on the back of it. */
const SKULL = 0.115;

/** How far the foot's sole points down, in degrees, from its heel and toe. */
const pitchOf = (heel: Vec, toe: Vec) => (Math.atan2(heel[1] - toe[1], toe[0] - heel[0]) * 180) / Math.PI;

/** How far to slide an ankle that goes `up`, so a leg reaching out behind keeps its length and the knee its bend. */
function slide(hip: Vec, ankle: Vec, up: number): number {
  const out = ankle[0] - hip[0];
  const before = ankle[1] - hip[1];
  const now = before + up;
  const slid = Math.sign(out) * Math.sqrt(Math.max(0, out * out + before * before - now * now));
  return (slid - out) * smooth(0.2, 0.4, Math.abs(out));
}

/** The motion with its feet on the floor; the same motion when they never go through it. */
export function plantFeet(m: Motion, id: string, B: Body, F: Figure): Motion {
  if (m.roll) return m;
  const seen = samples(m, 8).map((d) => jointsAt(m, B, d));
  // where each part of the rep starts and ends too: a plank held between two jumps is easy to step over
  const ends = m.phases.flatMap(([, from, to]) => [from, to]).map((d) => jointsAt(m, B, d));
  if (![...seen, ...ends].some((J) => at(J, "toeL")[1] < -0.01 || at(J, "toeR")[1] < -0.01)) return m;
  const kneels = {} as Record<Side, boolean>;
  for (const s of SIDES)
    // a bear crawl holds its knees just off the floor, up on its toes
    kneels[s] =
      !id.includes("bear") &&
      seen.every((J) => {
        const knee = at(J, `knee${s}`);
        const ankle = at(J, `ankle${s}`);
        return knee[1] < 0.09 && ankle[1] < 0.13 && ankle[0] < knee[0] - 0.2 && at(J, `toe${s}`)[1] < 0;
      });
  const ball = ballOf(F);
  /** The ankle height that puts the ball of the foot on the floor. */
  const height = (deg: number) => {
    const p = rad(clamp(deg, 0, 100));
    return ball.forward * Math.sin(p) + ball.down * Math.cos(p) + 0.012 * smooth(20, 70, deg) + AIR * smooth(5, 20, deg);
  };
  /** The ankle on the ball of its foot; the pitch too. */
  const lifted = (J: Joints, s: Side) => {
    const a = at(J, `ankle${s}`);
    const pitch = pitchOf(at(J, `heel${s}`), at(J, `toe${s}`));
    return { a, pitch, up: pitch > 5 ? Math.max(0, height(pitch) - a[1]) : 0 };
  };
  // a foot that stays on its ball through the rep holds one place and angle; the ankle bends, the foot doesn't creep
  const mean = (list: number[]) => list.reduce((p, q) => p + q, 0) / list.length;
  const fixed = {} as Record<Side, { ankle: Vec; pitch: number } | null>;
  for (const s of SIDES) {
    const feet = seen.map((J) => lifted(J, s));
    const a = feet[0]!.a;
    const pitch = mean(feet.map((f) => f.pitch));
    const up = Math.max(0, height(pitch) - a[1]);
    fixed[s] = feet.every((f) => f.up > 0.005 && len(sub(f.a, a)) < 0.005)
      ? { ankle: [a[0] + mean(seen.map((J) => slide(at(J, `hip${s}`), a, up))), a[1] + up, a[2]], pitch }
      : null;
  }
  return {
    ...m,
    pose: (b, d) => {
      const P = m.pose(b, d);
      const J = jointsAt(m, b, d);
      const ankle = {} as Record<Side, Vec>;
      const foot = {} as Record<Side, number>;
      for (const s of SIDES) {
        const { a, pitch, up } = lifted(J, s);
        const put = fixed[s];
        if (kneels[s]) {
          ankle[s] = [a[0], LAID.ankle, a[2]];
          foot[s] = LAID.pitch;
        } else {
          ankle[s] = put?.ankle ?? [a[0] + slide(at(J, `hip${s}`), a, up), a[1] + up, a[2]];
          foot[s] = put?.pitch ?? pitch;
        }
      }
      return { ...P, ankle, foot };
    },
  };
}

/**
 * A lifter on their back with the hips up (a glute bridge) rests the head on the floor. The motions let the head carry
 * on along the spine, which points it down through the floor.
 */
export function layHead(m: Motion): Motion {
  if (m.roll) return m;
  return {
    ...m,
    pose: (b, d) => {
      const P = m.pose(b, d);
      const u = norm(sub(P.sh, P.hip));
      const low = smooth(0.24, 0.18, P.sh[1]) * smooth(0, -0.2, u[0]);
      if (low <= 0 || u[1] >= 0.1) return P;
      // The higher the hips, the lower the neck points, so the chin tucks to keep the back of the head on the floor.
      const neck = P.sh[1] + u[1] * b.neck;
      const tip = clamp((SKULL - neck) / (b.head[1] * 0.94), 0.1, 0.6);
      // solve() tips the head up by this much of `headBlend`
      const level = (2 * (tip - u[1])) / (1 + tip - u[1]);
      const blend = P.headBlend ?? 0.45;
      return { ...P, headBlend: lerp(blend, Math.max(blend, level), low) };
    },
  };
}
