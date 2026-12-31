import { describe, expect, it } from "vitest";

import { makeGym } from "./defaults";
import { EXERCISE_BY_ID } from "./exercises";
import type { PlanItem } from "./generator";
import { effortBias, exerciseSignal, holdsBack, midAdjust, midAdjustNext, patchItem, pickNextAdjustIndex, sharesMuscle } from "./midAdjust";
import type { Profile, SetEvent } from "./types";

const gym = makeGym("commercial", "kg", "g1");
const profile: Pick<Profile, "goal" | "training"> = { goal: "muscle", training: undefined };
const bench = EXERCISE_BY_ID.get("bench-press")!;
const row = EXERCISE_BY_ID.get("barbell-row") ?? EXERCISE_BY_ID.get("seated-cable-row")!;
const pushUp = EXERCISE_BY_ID.get("push-up")!;
const plank = EXERCISE_BY_ID.get("plank")!;
const straight = { weight: 100, reps: 8 };

const set = (over: Partial<SetEvent> & Pick<SetEvent, "id" | "reps" | "targetReps">): SetEvent => ({
  type: "set",
  at: 1,
  sessionId: "s",
  exerciseId: "bench-press",
  weight: 100,
  rir: 2,
  ...over,
});

describe("midAdjust", () => {
  it("drops a step after a 2+ miss on a loaded lift", () => {
    const s = midAdjust({ weight: 100, reps: 5, targetReps: 8, targetWeight: 100, rir: 2 }, straight, straight, bench, gym, profile)!;
    expect(s.weight).toBeLessThan(100);
    expect(s.reps).toBe(8);
    expect(s.note).toMatch(/step lighter|lighter/i);
  });

  it("adds a rep after 2+ over below the top of the range", () => {
    const s = midAdjust({ weight: 100, reps: 11, targetReps: 8, targetWeight: 100, rir: 2 }, straight, straight, bench, gym, profile)!;
    expect(s.weight).toBe(100);
    expect(s.reps).toBe(9);
    expect(s.note).toMatch(/one more rep|Plenty/i);
  });

  it("raises weight at the top of the rep range after 2+ over", () => {
    const s = midAdjust(
      { weight: 100, reps: 12, targetReps: 10, targetWeight: 100, rir: 2 },
      { weight: 100, reps: 10 },
      { weight: 100, reps: 10 },
      bench,
      gym,
      profile,
    )!;
    expect(s.weight).toBeGreaterThan(100);
    expect(s.reps).toBeLessThan(10);
    expect(s.note).toMatch(/weight up|Top of your range/i);
  });

  it("drops from a harder effort rating even on a hit", () => {
    const s = midAdjust({ weight: 100, reps: 8, targetReps: 8, targetWeight: 100, rir: 2 }, straight, straight, bench, gym, profile, -1)!;
    expect(s.weight).toBeLessThan(100);
    expect(s.note).toMatch(/harder|Felt harder/i);
  });

  it("adds a rep from an easier effort rating on a hit", () => {
    const s = midAdjust({ weight: 100, reps: 8, targetReps: 8, targetWeight: 100, rir: 2 }, straight, straight, bench, gym, profile, 1)!;
    expect(s.weight).toBe(100);
    expect(s.reps).toBe(9);
    expect(s.note).toMatch(/easier|Felt easier/i);
  });

  it("keeps a lifter-chosen heavier weight on a hit", () => {
    const s = midAdjust({ weight: 105, reps: 8, targetReps: 8, targetWeight: 100, rir: 2 }, straight, straight, bench, gym, profile)!;
    expect(s.weight).toBe(105);
    expect(s.reps).toBe(8);
    expect(s.note).toBe("");
  });

  it("still drops from the lifted weight after a 2+ miss at an override", () => {
    const s = midAdjust({ weight: 105, reps: 5, targetReps: 8, targetWeight: 100, rir: 2 }, straight, straight, bench, gym, profile)!;
    expect(s.weight).toBeLessThan(105);
    expect(s.note).toBeTruthy();
  });

  it("leaves program ramps alone", () => {
    expect(
      midAdjust(
        { weight: 80, reps: 5, targetReps: 5, targetWeight: 80, rir: 2 },
        { weight: 90, reps: 3 },
        { weight: 80, reps: 5 },
        bench,
        gym,
        profile,
      ),
    ).toBeNull();
  });

  it("cuts bodyweight reps after a miss, and leaves cardio alone", () => {
    const s = midAdjust(
      { weight: 0, reps: 6, targetReps: 10, targetWeight: 0, rir: 2 },
      { weight: 0, reps: 10 },
      { weight: 0, reps: 10 },
      pushUp,
      gym,
      profile,
    )!;
    expect(s.reps).toBe(8);
    expect(s.note).toMatch(/fewer reps/i);
    expect(
      midAdjust(
        { weight: 0, reps: 600, targetReps: 1200, targetWeight: 0, rir: 2 },
        { weight: 0, reps: 1200 },
        { weight: 0, reps: 1200 },
        EXERCISE_BY_ID.get("treadmill-run")!,
        gym,
        profile,
      ),
    ).toBeNull();
  });

  it("uses timed wording for holds, not rep-in-the-tank language", () => {
    const s = midAdjust(
      { weight: 0, reps: 20, targetReps: 30, targetWeight: 0, rir: 2 },
      { weight: 0, reps: 30 },
      { weight: 0, reps: 30 },
      plank,
      gym,
      profile,
    )!;
    expect(s.note.toLowerCase()).not.toMatch(/rep/);
    expect(s.note).toMatch(/shorter hold|Ended early|short/i);
  });

  it("never steps weight or reps up when the item is held back", () => {
    const easy = midAdjust(
      { weight: 100, reps: 11, targetReps: 8, targetWeight: 100, rir: 2 },
      straight,
      straight,
      bench,
      gym,
      profile,
      0,
      true,
    )!;
    expect(easy.weight).toBe(100);
    expect(easy.reps).toBe(8);
    expect(easy.note).toBe("");
    // A hard set can still step down.
    const hard = midAdjust(
      { weight: 100, reps: 5, targetReps: 8, targetWeight: 100, rir: 2 },
      straight,
      straight,
      bench,
      gym,
      profile,
      0,
      true,
    )!;
    expect(hard.weight).toBeLessThan(100);
  });

  it("caps an override back to the planned weight when held back", () => {
    const s = midAdjust(
      { weight: 105, reps: 8, targetReps: 8, targetWeight: 100, rir: 2 },
      straight,
      straight,
      bench,
      gym,
      profile,
      0,
      true,
    )!;
    expect(s.weight).toBe(100);
    expect(s.reps).toBe(8);
  });
});

describe("holdsBack", () => {
  const base = {
    exerciseId: "bench-press",
    sets: 3,
    restSec: 120,
    focus: "chest" as const,
    target: { weight: 100, reps: 8, rir: 2, note: "" },
  } satisfies PlanItem;

  it("flags injury, pregnancy, fresh starts, comebacks and deload weeks", () => {
    expect(holdsBack(base)).toBe(false);
    expect(holdsBack({ ...base, injuryPct: 70 })).toBe(true);
    expect(holdsBack({ ...base, mode: "pregnant" })).toBe(true);
    expect(holdsBack({ ...base, fresh: true })).toBe(true);
    expect(holdsBack({ ...base, target: { ...base.target, comeback: true } })).toBe(true);
    expect(holdsBack(base, { deload: true })).toBe(true);
  });
});

describe("effortBias and exerciseSignal", () => {
  it("maps effort ratings to hard / easy bands", () => {
    expect(effortBias(2, 4)).toBe(1);
    expect(effortBias(2, 1)).toBe(-1);
    expect(effortBias(2, 2)).toBe(0);
  });

  it("marks a finished exercise hard on a big miss and easy when every set overshoots", () => {
    expect(exerciseSignal([set({ id: "1", reps: 5, targetReps: 8 })], [])).toBe(-1);
    expect(exerciseSignal([set({ id: "1", reps: 10, targetReps: 8 }), set({ id: "2", reps: 10, targetReps: 8 })], [])).toBe(1);
  });
});

describe("midAdjustNext", () => {
  const item = {
    exerciseId: "barbell-row",
    sets: 3,
    restSec: 120,
    focus: "lats" as const,
    target: { weight: 80, reps: 8, rir: 2, note: "Same again" },
  } satisfies PlanItem;

  it("starts the next lift lighter after a hard previous exercise", () => {
    const s = midAdjustNext(item, -1, row ?? bench, gym, profile)!;
    expect(s.weight).toBeLessThan(80);
    expect(s.note).toMatch(/Last lift was hard|hard/i);
  });

  it("adds a rep on the next lift after an easy previous exercise", () => {
    const s = midAdjustNext(item, 1, row ?? bench, gym, profile)!;
    expect(s.weight).toBe(80);
    expect(s.reps).toBe(9);
    expect(s.note).toMatch(/went well|Last lift/i);
  });

  it("leaves an easy nudge off when the next item is held back", () => {
    expect(midAdjustNext({ ...item, injuryPct: 70 }, 1, row ?? bench, gym, profile)).toBeNull();
    expect(midAdjustNext(item, 1, row ?? bench, gym, profile, { deload: true })).toBeNull();
    // A hard previous lift can still lighten a held-back item.
    expect(midAdjustNext({ ...item, injuryPct: 70 }, -1, row ?? bench, gym, profile)?.weight).toBeLessThan(80);
  });

  it("never reverses bodyweight/timed targets outside [lo, hi], adds reps at max gym weight, and spares AMRAP sets", async () => {
    const { applyMidTargets } = await import("./midAdjust");
    // 60 s plank (past hi=45) beaten easily must go up to 61 s, never drop back to 45 s.
    const easyPlank = midAdjust(
      { weight: 0, reps: 65, targetReps: 60, targetWeight: 0, rir: 2 },
      { weight: 0, reps: 60 },
      { weight: 0, reps: 60 },
      plank,
      gym,
      profile,
    )!;
    expect(easyPlank.reps).toBe(61);
    // 5 push-ups (below lo=6) missed must drop to 3, never jump up to 6.
    const hardPushUp = midAdjust(
      { weight: 0, reps: 3, targetReps: 5, targetWeight: 0, rir: 2 },
      { weight: 0, reps: 5 },
      { weight: 0, reps: 5 },
      pushUp,
      gym,
      profile,
    )!;
    expect(hardPushUp.reps).toBe(3);
    // At max dumbbell weight, hitting top of range adds a rep instead of looping back to lo.
    const smallGym = { ...gym, dumbbells: [10, 20] };
    const dbPress = EXERCISE_BY_ID.get("db-bench-press")!;
    const maxed = midAdjust(
      { weight: 20, reps: 14, targetReps: 12, targetWeight: 20, rir: 2 },
      { weight: 20, reps: 12 },
      { weight: 20, reps: 12 },
      dbPress,
      smallGym,
      profile,
    )!;
    expect(maxed.weight).toBe(20);
    expect(maxed.reps).toBe(13);
    // applyMidTargets leaves AMRAP final sets untouched.
    const targets = [
      { weight: 100, reps: 3 },
      { weight: 100, reps: 3 },
      { weight: 100, reps: 3, amrap: true },
    ];
    const patched = applyMidTargets(targets, 1, { weight: 95, reps: 3, note: "Lighter" })!;
    expect(patched[1]).toEqual({ weight: 95, reps: 3 });
    expect(patched[2]).toEqual({ weight: 100, reps: 3, amrap: true });
  });

  it("targets the next fresh exercise sharing a muscle, and limits cross-muscle nudges to systemic fatigue", () => {
    const mk = (exerciseId: string, midNudged = false): PlanItem => ({
      exerciseId,
      sets: 3,
      restSec: 120,
      focus: EXERCISE_BY_ID.get(exerciseId)!.primary[0]!,
      target: { weight: 60, reps: 8, rir: 2, note: "" },
      ...(midNudged ? { midNudged: true } : {}),
    });
    expect(sharesMuscle(EXERCISE_BY_ID.get("bench-press")!, EXERCISE_BY_ID.get("cable-pushdown")!)).toBe(true);
    expect(sharesMuscle(EXERCISE_BY_ID.get("bench-press")!, EXERCISE_BY_ID.get("seated-cable-row")!)).toBe(false);

    // Bench Press (0) → Seated Cable Row (1) → Cable Pushdown (2): both hard and easy signals route to Pushdown (2).
    const plan = [mk("bench-press"), mk("seated-cable-row"), mk("cable-pushdown")];
    expect(pickNextAdjustIndex(plan, 0, -1, (i) => i > 0, 1)).toBe(2);
    expect(pickNextAdjustIndex(plan, 0, 1, (i) => i > 0, 0)).toBe(2);

    // Easy signal on Barbell Curl never bumps an unrelated Leg Curl.
    const unrelatedEasy = [mk("barbell-curl"), mk("lying-leg-curl")];
    expect(pickNextAdjustIndex(unrelatedEasy, 0, 1, (i) => i > 0, 0)).toBeNull();

    // Hard single isolation lift (Standing Calf Raise) does not drop Back Squat unless 2+ lifts ran hard.
    const isoThenSquat = [mk("standing-calf-raise"), mk("back-squat")];
    expect(pickNextAdjustIndex(isoThenSquat, 0, -1, (i) => i > 0, 1)).toBeNull();
    expect(pickNextAdjustIndex(isoThenSquat, 0, -1, (i) => i > 0, 2)).toBe(1);

    // An item already nudged once before its first set is skipped so two earlier lifts don't double-drop it.
    const nudged = patchItem(plan[2]!, 0, { weight: 55, reps: 8, note: "Lighter" });
    expect(nudged.midNudged).toBe(true);
    expect(pickNextAdjustIndex([plan[0]!, plan[1]!, nudged], 0, -1, (i) => i > 0, 1)).toBe(1);
  });
});
