import { BENCH, DEAD, OHP, plates, SQUAT } from "./achievements";
import { exercise } from "./exercises";
import { num, t } from "./i18n";
import type { Moment } from "./moments";
import type { AppEvent, SetEvent, Unit } from "./types";
import { fmtBodyweight, fmtWeight } from "./units";

// Strength milestones on the big barbell lifts: a new number of plates a side (two plates is the first 100 kg or
// 225 lb) and a lift of 1, 1.5, 2, 2.5 or 3 times the lifter's body weight. Named in the PR banner the moment the
// set is logged and on the Done screen, whatever the game settings (the plate-club badges on Awards are separate
// and can be hidden; these only say what happened). Derived from the event log, never stored.

/** The lifts that count, each with its variations (the same groups as the plate-club badges). */
const GROUPS: readonly (readonly string[])[] = [BENCH, SQUAT, DEAD, OHP];

/** Body-weight multiples worth naming. */
export const BW_STEPS: readonly number[] = [1, 1.5, 2, 2.5, 3];

export interface LiftMilestone {
  /** Stable for the lift group and the mark, so a list can key on it. */
  id: string;
  kind: "plates" | "bodyweight";
  /** The exercise the set was done on (for its name). */
  exerciseId: string;
  /** Plates a side, or the body-weight multiple. */
  n: number;
  /** The weight on the bar, kg. */
  weight: number;
}

const groupOf = (exerciseId: string) => GROUPS.find((g) => g.includes(exerciseId)) ?? null;

/** The marks a lift at `after` kg passes that the best before it (`before` kg) hadn't: plates first, then body weight. */
export function crossings(before: number, after: number, bodyKg: number, exerciseId: string): LiftMilestone[] {
  const group = groupOf(exerciseId);
  if (!group || !(after > before)) return [];
  const out: LiftMilestone[] = [];
  const p = plates(after);
  if (p >= 1 && p > plates(before)) out.push({ id: `plates-${group[0]}-${p}`, kind: "plates", exerciseId, n: p, weight: after });
  if (bodyKg > 0) {
    let step = 0;
    for (const x of BW_STEPS) if (after >= x * bodyKg - 1e-6 && before < x * bodyKg - 1e-6) step = x;
    if (step) out.push({ id: `bw-${group[0]}-${step}`, kind: "bodyweight", exerciseId, n: step, weight: after });
  }
  return out;
}

/** Working sets on the lift's group, from the log. */
const groupSets = (events: readonly AppEvent[], group: readonly string[]) =>
  events.filter((e): e is SetEvent => e.type === "set" && group.includes(e.exerciseId) && e.weight > 0 && e.reps >= 1);

/**
 * The milestone this set just reached, if any (the plate mark when it reaches both). Like a personal best, it needs
 * the lift in an earlier workout, so a seasoned lifter's first logged session isn't a parade of milestones.
 */
export function setMilestone(events: readonly AppEvent[], set: SetEvent, bodyKg: number): LiftMilestone | null {
  const group = groupOf(set.exerciseId);
  if (!group || !(set.weight > 0) || set.reps < 1) return null;
  const earlier = groupSets(events, group).filter((s) => s.id !== set.id && s.at <= set.at);
  if (!earlier.some((s) => s.sessionId !== set.sessionId)) return null;
  const before = Math.max(0, ...earlier.map((s) => s.weight));
  return crossings(before, set.weight, bodyKg, set.exerciseId)[0] ?? null;
}

/** Every milestone a workout reached, for the Done screen: per lift, its new plate mark and its new body-weight mark. */
export function sessionMilestones(events: readonly AppEvent[], sessionId: string, bodyKg: number): LiftMilestone[] {
  const out: LiftMilestone[] = [];
  for (const group of GROUPS) {
    const all = groupSets(events, group);
    const mine = all.filter((s) => s.sessionId === sessionId);
    if (!mine.length) continue;
    const start = Math.min(...mine.map((s) => s.at));
    const past = all.filter((s) => s.sessionId !== sessionId && s.at < start);
    if (!past.length) continue;
    const top = mine.reduce((a, b) => (b.weight > a.weight ? b : a));
    out.push(...crossings(Math.max(...past.map((s) => s.weight)), top.weight, bodyKg, top.exerciseId));
  }
  return out;
}

/** The milestone's short name: "2 plates a side", "1.5× your body weight". */
export function milestoneName(m: LiftMilestone): string {
  return m.kind === "plates" ? t("mom.plates", { count: m.n }) : t("mom.bwx", { n: num(m.n, { maximumFractionDigits: 1 }) });
}

/** The milestone as a moment card: its name, then the lift and the weight that did it. */
export function milestoneMoment(m: LiftMilestone, unit: Unit, bodyKg: number): Moment {
  const lift = exercise(m.exerciseId).name;
  const weight = fmtWeight(m.weight, unit);
  return {
    id: m.id,
    kind: "strength",
    icon: "medal",
    tint: "gold",
    title: milestoneName(m),
    detail:
      m.kind === "plates" ? t("mom.platesBody", { lift, weight }) : t("mom.bwxBody", { lift, weight, bw: fmtBodyweight(bodyKg, unit) }),
  };
}
