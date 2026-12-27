import { DANCE_ID, danceMotion } from "../dance";
import { bounds, jointsAt, placement, samples, spanOf, type Placement } from "../mesh";
import { motionFor, type Motion } from "../motions";
import type { Body, Joints, Vec } from "../rig";
import { stretchMotion } from "../stretchMotions";
import { restBar } from "./barRest";
import type { Figure } from "./body";
import { layHead, plantFeet } from "./footing";
import { gripFor, planHands, type HandPlan } from "./hands";
import { anchors, clock, moment, type Moment } from "./natural";
import { fitSkin, palmSize, planTwist, type Twist } from "./pose";

export { figureNow, loadFigure, type Figure } from "./body";
export { figureMuscles } from "./pose";

// One lifter doing one exercise: the exercise's own motion, on a body, with the bar resting on the skin, the hands
// doing what the lift asks and natural timing (docs/decisions/figure.md). The live demo, the share-card still, the
// Pinterest clips and the recovery map all draw through this, so they can't disagree.

export interface Performer {
  figure: Figure;
  body: Body;
  motion: Motion;
  place: Placement;
  box: ReturnType<typeof bounds>;
  hands: HandPlan;
  /** Seconds in one rep. */
  rep: number;
  /** The figure `t` seconds in, as it plays. `quiet` leaves out the breathing and the sway. */
  moment(t: number, quiet?: boolean): Moment;
  /** The figure at one point of the rep, holding still: stills, and the figure following a lifter. */
  posed(d: number): Moment;
  /** Writes the skin for a moment; `cores` gets the middle line of the bone under each point (painted muscles). */
  skin(at: Moment, out: Float32Array, cores?: Float32Array): void;
}

/** Any id the demo plays: an exercise, `stretch:<id>`, the dance, or null for standing. */
export const anyMotion = (id: string | null): Motion => (id === DANCE_ID ? danceMotion() : (stretchMotion(id) ?? motionFor(id)));

/** A dance turns fast, so its limbs are planned in finer steps. */
const perUnit = (id: string | null) => (id === DANCE_ID ? 480 : 48);

export function perform(exerciseId: string | null, B: Body, F: Figure): Performer {
  const id = exerciseId ?? "";
  const motion = plantFeet(layHead(restBar(anyMotion(exerciseId), id, B, F)), id, B, F);
  const floor = motion.roll ? undefined : 0;
  const at = (d: number) => jointsAt(motion, B, d);
  const place = placement(motion, B);
  const skin = fitSkin(F, B);
  const twist: (d: number) => Twist = planTwist(F, B, at, gripFor(motion, id), spanOf(motion), perUnit(exerciseId));
  const hands = planHands(
    motion,
    id,
    motion.props?.(B) ?? [],
    samples(motion, 4).map((d) => [d, at(d)] as const),
    place,
    palmSize(F),
  );
  const time = clock(motion.phases);
  const holds = anchors(motion, B, id.startsWith("stretch:"));
  return {
    figure: F,
    body: B,
    motion,
    place,
    box: bounds(motion, B, place),
    hands,
    rep: time.total,
    moment: (t, quiet) => moment(motion, B, time, holds, t, quiet),
    posed: (d) => ({ J: at(d), d, effort: 0.4 + 0.6 * d, breath: 0, bow: 0 }),
    skin: (m, out, cores) => skin.pose(m.J, twist(m.d), { breath: m.breath, bow: m.bow, floor, hands: hands.at(m.J, m.d) }, out, cores),
  };
}

/** The bar's path (or the hands', without one) over a rep, for the path overlay. */
export function liftPath(p: Performer, points = 41): Vec[] {
  return Array.from({ length: points }, (_, i) => {
    const J: Joints = jointsAt(p.motion, p.body, i / (points - 1));
    if (J.bar) return J.bar;
    if (p.motion.hold === "R") return J.handR;
    return [(J.handL[0] + J.handR[0]) / 2, (J.handL[1] + J.handR[1]) / 2, 0];
  });
}
