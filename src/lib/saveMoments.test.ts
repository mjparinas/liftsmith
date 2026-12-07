import { describe, expect, it } from "vitest";

import { DAY, makeProfile, makeWorkout, NOW } from "@/test/factories";

import { measureChange, measureLine, newBadge, newBest, saveOutcome, saveToast } from "./saveMoments";
import type { AppEvent, SetEvent } from "./types";
import { toKg } from "./units";

const first = makeWorkout("a", NOW - 7 * DAY, [{ weight: 80, reps: 5 }]);
const second = (weight: number, reps = 5) => makeWorkout("b", NOW - 2 * DAY, [{ weight, reps }]);

describe("what a save earned", () => {
  it("names a set that raised a lift's best estimated max", () => {
    expect(newBest(first, [...first, ...second(100)])).toEqual({ exerciseId: "bench-press", weight: 100, reps: 5 });
  });

  it("stays quiet for a lift's first session, a lighter set, and a best taken away", () => {
    expect(newBest([], first)).toBeNull();
    expect(newBest(first, [...first, ...second(70)])).toBeNull();
    const both = [...first, ...second(100)];
    const lowered = both.map((e) => (e.type === "set" && e.weight === 100 ? ({ ...e, weight: 60 } as SetEvent) : e));
    expect(newBest(both, lowered)).toBeNull();
    expect(newBest(both, first)).toBeNull();
  });

  it("finds a badge tier the save reached, and none when nothing changed", () => {
    const profile = makeProfile();
    expect(newBadge(first, first, profile, NOW)).toBeNull();
    expect(newBadge([], first, profile, NOW)).not.toBeNull();
  });

  it("words the toast with the best, the badge, both or neither", () => {
    expect(saveToast({ best: { exerciseId: "bench-press", weight: 100, reps: 5 }, badge: null }, "kg")).toBe(
      "Saved. 100 kg × 5 is a new best on Barbell bench press.",
    );
    expect(saveToast({ best: null, badge: null }, "kg")).toBeNull();
    const badge = saveToast({ best: null, badge: { id: "workouts", tier: "silver" } }, "kg");
    expect(badge).toMatch(/^Saved, and you earned .+ · Silver\.$/);
    const both = saveToast(
      { best: { exerciseId: "bench-press", weight: toKg(225, "lb"), reps: 5 }, badge: { id: "workouts", tier: "bronze" } },
      "lb",
    );
    expect(both).toMatch(/^Saved\. 225 lb × 5 is a new best on Barbell bench press, and you earned .+ · Bronze\.$/);
  });

  it("puts both together from the event log before and after", () => {
    const before: AppEvent[] = first;
    const o = saveOutcome(before, [...before, ...second(100)], makeProfile(), NOW);
    expect(o.best?.weight).toBe(100);
  });
});

describe("a tape measurement against the last one", () => {
  it("says the first one saved, then which way it went and since when", () => {
    expect(measureChange(undefined, 82, "kg")).toEqual({ kind: "first" });
    expect(measureLine("waist", 82, { kind: "first" }, "kg")).toBe("Waist 82 cm saved");
    const since = Date.UTC(2026, 9, 12, 12);
    const down = measureChange({ cm: 83.5, at: since }, 82, "kg");
    expect(down).toEqual({ kind: "down", by: 1.5, since });
    expect(measureLine("waist", 82, down, "kg")).toMatch(/^Waist 82 cm, down 1\.5 cm since .*12/);
    expect(measureChange({ cm: 80, at: since }, 82, "kg").kind).toBe("up");
    expect(measureChange({ cm: 82, at: since }, 82, "kg").kind).toBe("same");
  });

  it("works in inches for a lifter on pounds", () => {
    const c = measureChange({ cm: 86.36, at: NOW }, 81.28, "lb");
    expect(c).toMatchObject({ kind: "down", by: 2 });
  });
});
