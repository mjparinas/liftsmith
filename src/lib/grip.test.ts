import { describe, expect, it } from "vitest";

import { exercise, EXERCISES } from "./exercises";
import { gripFor, gripKey } from "./grip";

describe("gripFor", () => {
  it("names the teaching grip for bar hinges, rows and presses", () => {
    expect(gripFor(exercise("romanian-deadlift"))).toBe("overhand");
    expect(gripFor(exercise("deadlift"))).toBe("overhand");
    expect(gripFor(exercise("stiff-leg-deadlift"))).toBe("overhand");
    expect(gripFor(exercise("barbell-row"))).toBe("overhand");
    expect(gripFor(exercise("bench-press"))).toBe("overhand");
    expect(gripFor(exercise("snatch-grip-rdl"))).toBe("overhand");
  });

  it("distinguishes pull-up family grips", () => {
    expect(gripFor(exercise("pull-up"))).toBe("overhand");
    expect(gripFor(exercise("chin-up"))).toBe("underhand");
    expect(gripFor(exercise("mixed-grip-pull-up"))).toBe("mixed");
    expect(gripFor(exercise("neutral-grip-pull-up"))).toBe("neutral");
    expect(gripFor(exercise("muscle-up"))).toBe("false");
  });

  it("marks underhand and reverse-grip variants", () => {
    expect(gripFor(exercise("underhand-barbell-row"))).toBe("underhand");
    expect(gripFor(exercise("reverse-grip-pulldown"))).toBe("underhand");
    expect(gripFor(exercise("barbell-curl"))).toBe("underhand");
    expect(gripFor(exercise("ez-reverse-curl"))).toBe("overhand");
  });

  it("treats trap-bar handles as neutral", () => {
    expect(gripFor(exercise("trap-bar-deadlift"))).toBe("neutral");
  });

  it("skips machines without a free bar, floor bodyweight, cardio and customs", () => {
    expect(gripFor(exercise("leg-press"))).toBeUndefined();
    expect(gripFor(exercise("seated-cable-row"))).toBeUndefined();
    expect(gripFor(exercise("push-up"))).toBeUndefined();
    expect(gripFor(exercise("plank"))).toBeUndefined();
    expect(gripFor({ ...exercise("pull-up"), custom: true })).toBeUndefined();
    const cardio = EXERCISES.find((e) => e.cardio);
    expect(cardio && gripFor(cardio)).toBeUndefined();
  });

  it("maps every style to a fmt catalogue key", () => {
    expect(gripKey("overhand")).toBe("fmt.gripOverhand");
    expect(gripKey("underhand")).toBe("fmt.gripUnderhand");
    expect(gripKey("neutral")).toBe("fmt.gripNeutral");
    expect(gripKey("mixed")).toBe("fmt.gripMixed");
    expect(gripKey("false")).toBe("fmt.gripFalse");
  });
});
