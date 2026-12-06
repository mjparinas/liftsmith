import { describe, expect, it } from "vitest";

import { makeSet, makeWorkout, NOW } from "@/test/factories";

import { crossings, milestoneName, sessionMilestones, setMilestone } from "./liftMilestones";
import type { SetEvent } from "./types";

// Strength milestones named in the PR banner and on Done (plates a side, body-weight multiples).

describe("plate and body-weight crossings", () => {
  it("names two plates a side at 100 kg, and a 1.5× body-weight lift", () => {
    expect(crossings(70, 100, 80, "bench-press")).toEqual([
      expect.objectContaining({ kind: "plates", n: 2, id: "plates-bench-press-2" }),
      expect.objectContaining({ kind: "bodyweight", n: 1, id: "bw-bench-press-1" }),
    ]);
    expect(crossings(100, 120, 80, "bench-press")).toEqual([
      expect.objectContaining({ kind: "bodyweight", n: 1.5, id: "bw-bench-press-1.5" }),
    ]);
    expect(crossings(100, 100, 80, "bench-press")).toEqual([]);
    expect(crossings(80, 100, 0, "cable-fly")).toEqual([]);
  });

  it("needs an earlier workout of the lift before a set counts as a milestone", () => {
    const past = makeWorkout("old", NOW - 7 * 86_400_000, [{ exerciseId: "bench-press", weight: 80, reps: 5 }]);
    const set = makeSet({ sessionId: "now", at: NOW, exerciseId: "bench-press", weight: 100, reps: 3 }) as SetEvent;
    expect(setMilestone([...past, set], set, 80)?.kind).toBe("plates");
    expect(setMilestone([set], set, 80)).toBeNull();
  });

  it("lists every strength milestone a finished workout reached", () => {
    const past = makeWorkout("old", NOW - 7 * 86_400_000, [{ exerciseId: "back-squat", weight: 100, reps: 5 }]);
    const now = makeWorkout("now", NOW, [{ exerciseId: "back-squat", weight: 140, reps: 3 }]);
    const hit = sessionMilestones([...past, ...now], "now", 70);
    expect(hit.map((m) => m.id)).toEqual(["plates-back-squat-3", "bw-back-squat-2"]);
    expect(milestoneName(hit[0]!)).toBe("3 plates a side");
    expect(milestoneName(hit[1]!)).toBe("2× your body weight");
  });
});
