import { describe, expect, it } from "vitest";

import { makeProfile, makeWorkout, NOW } from "@/test/factories";

import { derive, weekOf } from "./derive";
import { deloadWorkout, phaseMoments, WAVE_CYCLE } from "./phaseMoments";

const D = 86_400_000;
const mon = weekOf(NOW);

describe("phase moments on Done", () => {
  it("names a finished deload week and says the next block starts", () => {
    const profile = makeProfile({ daysPerWeek: 1, blockWeeks: 4, blockStart: mon - 4 * 7 * D });
    const events = makeWorkout("now", NOW, [{ exerciseId: "bench-press", weight: 60, reps: 8 }]);
    const stats = derive(events, NOW);
    expect(deloadWorkout(events, stats, profile)).toBe(true);
    expect(phaseMoments(events, stats, profile)).toEqual([expect.objectContaining({ id: "deload-done", kind: "phase", icon: "leaf" })]);
  });

  it("names the last hard week of a block and points at the deload", () => {
    const profile = makeProfile({ daysPerWeek: 1, blockWeeks: 4, blockStart: mon - 3 * 7 * D });
    const events = makeWorkout("now", NOW, [{ exerciseId: "bench-press", weight: 60, reps: 8 }]);
    const stats = derive(events, NOW);
    expect(deloadWorkout(events, stats, profile)).toBe(false);
    expect(phaseMoments(events, stats, profile).map((m) => m.id)).toEqual(["block-done"]);
  });

  it("names a finished waves cycle when the 16th session lands", () => {
    const startedAt = NOW - 120 * D;
    const profile = makeProfile({
      planSource: { kind: "program", id: "waves", startedAt, start: {} },
    });
    const events = [];
    for (let i = 0; i < WAVE_CYCLE; i++) {
      const at = startedAt + i * 3 * D;
      events.push(
        ...makeWorkout(`w${i}`, at, [{ exerciseId: "bench-press", weight: 60, reps: 5 }]).map((e) =>
          e.type === "sessionStart" ? { ...e, program: { id: "waves", day: i } } : e,
        ),
      );
    }
    const stats = derive(events, NOW);
    expect(phaseMoments(events, stats, profile).map((m) => m.id)).toEqual(["cycle-1"]);
  });
});
