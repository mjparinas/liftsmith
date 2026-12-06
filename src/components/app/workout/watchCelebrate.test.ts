import { describe, expect, it } from "vitest";

import type { AppEvent, SetEvent } from "@/lib/types";

import { watchDone, watchPr } from "./watchCelebrate";

const NOW = 1_700_000_000_000;

function set(id: string, sessionId: string, at: number, weight: number, reps: number): SetEvent {
  return {
    type: "set",
    id,
    sessionId,
    exerciseId: "bench-press",
    at,
    weight,
    reps,
    targetReps: reps,
    rir: 2,
  };
}

describe("watchPr", () => {
  it("marks a set that beats every earlier best", () => {
    const old = set("a1", "a", NOW - 3 * 86_400_000, 80, 5);
    const pr = set("b1", "b", NOW, 85, 5);
    const m = watchPr([old, pr], "b", "kg");
    expect(m).toMatchObject({ id: "b1", t: "New best" });
    expect(m?.l[0]).toMatch(/Bench/i);
    expect(m?.l[1]).toMatch(/85/);
  });

  it("skips a lift's first session and a set that isn't a new high", () => {
    const first = set("a1", "a", NOW, 80, 5);
    expect(watchPr([first], "a", "kg")).toBeUndefined();
    const old = set("a1", "a", NOW - 86_400_000, 90, 5);
    const meh = set("b1", "b", NOW, 80, 5);
    expect(watchPr([old, meh], "b", "kg")).toBeUndefined();
  });

  it("does not re-fire when a lighter set follows the best in the same workout", () => {
    const old = set("a1", "a", NOW - 86_400_000, 80, 5);
    const pr = set("b1", "b", NOW, 90, 5);
    const lighter = set("b2", "b", NOW + 60_000, 85, 5);
    expect(watchPr([old, pr, lighter] as AppEvent[], "b", "kg")).toBeUndefined();
  });
});

describe("watchDone", () => {
  it("summarises sets, minutes and personal bests", () => {
    const m = watchDone("s1", 12, NOW, NOW + 45 * 60_000, 2);
    expect(m).toEqual({
      id: "s1",
      t: "Workout done",
      l: ["12 sets · 45 min", "2 new PRs"],
    });
  });

  it("leaves empty workouts alone", () => {
    expect(watchDone("s1", 0, NOW, NOW + 1000, 0)).toBeUndefined();
  });
});
