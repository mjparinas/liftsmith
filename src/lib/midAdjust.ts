import { eventLog } from "./eventIndex";
import { EXERCISE_BY_ID } from "./exercises";
import type { PlanItem, SetTarget } from "./generator";
import { t } from "./i18n";
import { roundLoad, stepLoad } from "./loads";
import { repRange, TIMED } from "./progression";
import type { AppEvent, Exercise, Gym, Muscle, Profile, SetEvent } from "./types";

// Mid-workout set adjustment (docs/decisions/mid-workout-adjustment.md): later sets of the same
// exercise — and the next exercise — adapt from how this session is going. Pure suggestion;
// afterLog / rateEffort apply it.

/** -1 harder than planned, 0 as planned, +1 easier. */
export type EffortBias = -1 | 0 | 1;

export interface MidSuggest {
  weight: number;
  reps: number;
  /** Empty when the numbers only restore the plan (no new why). */
  note: string;
}

/** How a logged effort rating sits against the set's planned RIR (same bands as progression's effortSignal). */
export function effortBias(plannedRir: number, ratedRir: number | undefined): EffortBias {
  if (ratedRir === undefined) return 0;
  const d = ratedRir - plannedRir;
  if (d >= 2) return 1;
  if (d <= -1) return -1;
  return 0;
}

/**
 * How a finished exercise went this session: hard if any 2+ miss or harder effort; easy if every set hit
 * and (2+ over on any, or easier effort) with no hard signal.
 */
export function exerciseSignal(sets: readonly SetEvent[], events: readonly AppEvent[]): EffortBias {
  if (!sets.length) return 0;
  let hard = false;
  let easyRep = false;
  let hitAll = true;
  for (const s of sets) {
    if (s.reps <= s.targetReps - 2) hard = true;
    if (s.reps < s.targetReps) hitAll = false;
    if (s.reps >= s.targetReps + 2) easyRep = true;
  }
  const rated = eventLog(events).effortRir;
  let effortSum = 0;
  let effortN = 0;
  for (const s of sets) {
    const r = rated.get(s.id);
    if (r === undefined) continue;
    effortSum += r - s.rir;
    effortN++;
  }
  const effortMean = effortN ? effortSum / effortN : 0;
  if (hard || effortMean <= -1) return -1;
  if (hitAll && (easyRep || effortMean >= 2)) return 1;
  return 0;
}

/**
 * Whether a plan item must never be pushed up mid-workout: kept lighter for an injury, pregnancy or after birth,
 * eased for a fresh start or the comeback after a break, or in a deload week. Those numbers are lighter on purpose,
 * so a set that felt easy keeps them; a hard set can still step down.
 */
export function holdsBack(item: PlanItem, week?: { deload: boolean } | null): boolean {
  return (
    !!item.injuryPct ||
    !!item.mode ||
    !!item.fresh ||
    !!item.target.comeback ||
    !!item.setTargets?.some((st) => st.comeback) ||
    !!week?.deload
  );
}

/**
 * What the next working set of this exercise should aim for, given the set just logged (and optional effort).
 * `null` when this feature leaves the set alone (ramps, cardio, amrap, no gym for a loaded change).
 */
export function midAdjust(
  logged: Pick<SetEvent, "weight" | "reps" | "targetReps" | "targetWeight" | "rir">,
  nextPlanned: SetTarget,
  prevPlanned: SetTarget,
  ex: Exercise,
  gym: Gym | undefined,
  profile: Pick<Profile, "goal" | "training">,
  effort: EffortBias = 0,
  /** Never step up (holdsBack): an easy set keeps the planned numbers. */
  hold = false,
): MidSuggest | null {
  // Program ramps and percentage ladders own within-session progression.
  if (nextPlanned.weight !== prevPlanned.weight || nextPlanned.reps !== prevPlanned.reps) return null;
  if (nextPlanned.amrap || prevPlanned.amrap) return null;
  if (ex.cardio) return null;

  const plannedW = logged.targetWeight ?? prevPlanned.weight;
  const plannedR = logged.targetReps;
  const delta = logged.reps - plannedR;
  const [lo, hi] = repRange(ex, profile.goal, profile.training);
  const timed = TIMED.has(ex.id);
  const bw = ex.load === "bodyweight";
  // Lifter overrode the weight: keep it unless they missed by 2+ or rated it harder (then drop from what they lifted).
  const ownWeight = !bw && Math.abs(logged.weight - plannedW) > 1e-6;

  const hard = delta <= -2 || effort === -1;
  // Easy from reps only when they didn't miss; effort-easy can bump a hit too.
  const easy = !hold && !ownWeight && delta >= 0 && (delta >= 2 || effort === 1);

  if (hard) {
    if (bw) {
      const nextR = plannedR <= lo ? Math.max(1, plannedR - 2) : Math.max(lo, plannedR - 2);
      if (nextR >= plannedR) return { weight: 0, reps: plannedR, note: "" };
      return {
        weight: 0,
        reps: nextR,
        note: timed
          ? effort === -1
            ? t("note.midEffortHardTimedBw")
            : t("note.midMissTimedBw")
          : effort === -1
            ? t("note.midEffortHardBw")
            : t("note.midMissBw"),
      };
    }
    if (!gym) return null;
    const steppedDown = roundLoad(stepLoad(logged.weight, -1, ex, gym), ex, gym).kg;
    if (steppedDown >= logged.weight - 1e-6) {
      const nextR = plannedR <= lo ? Math.max(1, plannedR - 2) : Math.max(lo, plannedR - 2);
      if (nextR >= plannedR) return { weight: logged.weight, reps: plannedR, note: "" };
      return {
        weight: logged.weight,
        reps: nextR,
        note: timed
          ? effort === -1
            ? t("note.midEffortHardTimedBw")
            : t("note.midMissTimedBw")
          : effort === -1
            ? t("note.midEffortHardBw")
            : t("note.midMissBw"),
      };
    }
    return {
      weight: steppedDown,
      reps: plannedR,
      note: timed
        ? effort === -1
          ? t("note.midEffortHardTimed")
          : t("note.midMissTimed")
        : effort === -1
          ? t("note.midEffortHard")
          : t("note.midMiss"),
    };
  }

  if (easy) {
    // Top of the rep range (or already past it): weight up when the gym has a heavier step, else keep adding reps.
    if (!bw && gym && plannedR >= hi) {
      const steppedUp = roundLoad(stepLoad(logged.weight, 1, ex, gym), ex, gym).kg;
      if (steppedUp > logged.weight + 1e-6) {
        return {
          weight: steppedUp,
          reps: lo,
          note: timed ? t("note.midEasyUpTimed") : t("note.midEasyUp"),
        };
      }
      return {
        weight: logged.weight,
        reps: plannedR + 1,
        note: timed
          ? effort === 1 && delta < 2
            ? t("note.midEffortEasyTimed")
            : t("note.midEasyTimed")
          : effort === 1 && delta < 2
            ? t("note.midEffortEasy")
            : t("note.midEasy"),
      };
    }
    // Bodyweight and timed holds can already sit past `hi` (e.g. 60 s plank, 25 push-ups): never drop them back to `hi`.
    const reps = bw ? plannedR + 1 : Math.min(hi, plannedR + 1);
    if (bw) {
      return {
        weight: 0,
        reps,
        note: timed
          ? effort === 1 && delta < 2
            ? t("note.midEffortEasyTimedBw")
            : t("note.midEasyTimedBw")
          : effort === 1 && delta < 2
            ? t("note.midEffortEasyBw")
            : t("note.midEasyBw"),
      };
    }
    return {
      weight: logged.weight,
      reps,
      note: timed
        ? effort === 1 && delta < 2
          ? t("note.midEffortEasyTimed")
          : t("note.midEasyTimed")
        : effort === 1 && delta < 2
          ? t("note.midEffortEasy")
          : t("note.midEasy"),
    };
  }

  // Hit, miss-by-one, or own-weight hit: keep the weight they used, restore planned reps. Held back (an injury,
  // pregnancy, a deload or a comeback), it goes back to the planned weight rather than one they raised it to.
  return {
    weight: bw ? 0 : hold ? Math.min(logged.weight, plannedW) : logged.weight,
    reps: plannedR,
    note: "",
  };
}

/**
 * Nudge the next exercise from how the one just finished went. Only for a fresh exercise (no sets yet).
 * Hard → one step lighter (or fewer reps); easy → +1 rep, or weight up at the top of the range, unless the
 * item is held back (holdsBack: an injury, pregnancy, a fresh start, a comeback or a deload week).
 */
export function midAdjustNext(
  item: PlanItem,
  signal: EffortBias,
  ex: Exercise,
  gym: Gym | undefined,
  profile: Pick<Profile, "goal" | "training">,
  week?: { deload: boolean } | null,
): MidSuggest | null {
  if (signal === 0) return null;
  if (signal === 1 && holdsBack(item, week)) return null;
  if (ex.cardio || item.part === "rehab") return null;
  const first = item.setTargets?.[0] ?? { weight: item.target.weight, reps: item.target.reps };
  // Ramps: leave the program's first step alone.
  if (item.setTargets && item.setTargets.some((st) => st.weight !== first.weight || st.reps !== first.reps)) return null;
  if (first.amrap) return null;

  const [lo, hi] = repRange(ex, profile.goal, profile.training);
  const timed = TIMED.has(ex.id);
  const bw = ex.load === "bodyweight";

  if (signal === -1) {
    if (bw) {
      const nextR = first.reps <= lo ? Math.max(1, first.reps - 2) : Math.max(lo, first.reps - 2);
      if (nextR >= first.reps) return null;
      return {
        weight: 0,
        reps: nextR,
        note: timed ? t("note.midNextHardTimedBw") : t("note.midNextHardBw"),
      };
    }
    if (!gym) return null;
    const steppedDown = roundLoad(stepLoad(first.weight, -1, ex, gym), ex, gym).kg;
    if (steppedDown >= first.weight - 1e-6) {
      const nextR = first.reps <= lo ? Math.max(1, first.reps - 2) : Math.max(lo, first.reps - 2);
      if (nextR >= first.reps) return null;
      return {
        weight: first.weight,
        reps: nextR,
        note: timed ? t("note.midNextHardTimedBw") : t("note.midNextHardBw"),
      };
    }
    return {
      weight: steppedDown,
      reps: first.reps,
      note: timed ? t("note.midNextHardTimed") : t("note.midNextHard"),
    };
  }

  // Easy previous exercise.
  if (bw) {
    return {
      weight: 0,
      reps: first.reps + 1,
      note: timed ? t("note.midNextEasyTimedBw") : t("note.midNextEasyBw"),
    };
  }
  if (!gym) return null;
  if (first.reps >= hi) {
    const steppedUp = roundLoad(stepLoad(first.weight, 1, ex, gym), ex, gym).kg;
    if (steppedUp > first.weight + 1e-6) {
      return {
        weight: steppedUp,
        reps: lo,
        note: timed ? t("note.midNextEasyUpTimed") : t("note.midNextEasyUp"),
      };
    }
    return {
      weight: first.weight,
      reps: first.reps + 1,
      note: timed ? t("note.midNextEasyTimed") : t("note.midNextEasy"),
    };
  }
  return {
    weight: first.weight,
    reps: Math.min(hi, first.reps + 1),
    note: timed ? t("note.midNextEasyTimed") : t("note.midNextEasy"),
  };
}

/** Whether two exercises share working muscles (one's main muscle is a main or helper muscle of the other). */
export function sharesMuscle(a: Exercise, b: Exercise): boolean {
  const aAll = new Set<Muscle>([...a.primary, ...a.secondary]);
  return b.primary.some((m) => aAll.has(m)) || a.primary.some((m) => b.secondary.includes(m));
}

/**
 * Picks which upcoming untouched exercise (if any) should be nudged after finishing `fromIndex`:
 * - First prefers the earliest fresh exercise that shares a muscle with the finished lift (even past an unrelated
 *   superset partner or leg lift in between).
 * - When nothing left shares a muscle, an easy signal stays local (no cross-muscle bump), while a hard signal only
 *   eases the next fresh lift when whole-session fatigue is indicated (a hard compound lift, or 2+ hard exercises in
 *   this session).
 */
export function pickNextAdjustIndex(
  items: readonly PlanItem[],
  fromIndex: number,
  signal: EffortBias,
  fresh: (index: number) => boolean,
  hardFinishedCount = 0,
): number | null {
  if (signal === 0) return null;
  const fromItem = items[fromIndex];
  const fromEx = fromItem ? EXERCISE_BY_ID.get(fromItem.exerciseId) : undefined;
  if (!fromEx) return null;
  // Look forward from the finished exercise first, then earlier fresh superset items if any.
  const order = [
    ...Array.from({ length: Math.max(0, items.length - fromIndex - 1) }, (_, k) => fromIndex + 1 + k),
    ...Array.from({ length: Math.max(0, fromIndex) }, (_, k) => k),
  ];
  for (const i of order) {
    const it = items[i]!;
    if (it.part || it.midNudged || !fresh(i)) continue;
    const ex = EXERCISE_BY_ID.get(it.exerciseId);
    if (ex && !ex.cardio && sharesMuscle(fromEx, ex)) return i;
  }
  if (signal === 1) return null;
  if (!fromEx.compound && hardFinishedCount < 2) return null;
  for (const i of order) {
    const it = items[i]!;
    if (it.part || it.midNudged || !fresh(i)) continue;
    const ex = EXERCISE_BY_ID.get(it.exerciseId);
    if (ex && !ex.cardio) return i;
  }
  return null;
}

/** Remaining set targets after index `from` (the next set), with the mid-adjust weight and reps (AMRAP sets left alone). */
export function applyMidTargets(setTargets: SetTarget[] | undefined, from: number, suggest: MidSuggest): SetTarget[] | undefined {
  if (!setTargets) return undefined;
  return setTargets.map((st, i) => (i < from || st.amrap ? st : { ...st, weight: suggest.weight, reps: suggest.reps }));
}

/** Patch a plan item with a mid-adjust suggestion from set index `from` (0 = whole exercise). */
export function patchItem(item: PlanItem, from: number, suggest: MidSuggest): PlanItem {
  const note = suggest.note || item.target.note;
  const setTargets = applyMidTargets(item.setTargets, from, suggest);
  return {
    ...item,
    target: { ...item.target, weight: suggest.weight, reps: suggest.reps, note },
    ...(setTargets ? { setTargets } : {}),
    ...(from === 0 && suggest.note ? { midNudged: true } : {}),
  };
}
