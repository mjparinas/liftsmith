// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { defaultProfile } from "@/lib/defaults";
import { useApp } from "@/lib/store";
import { NOW } from "@/test/factories";

describe("Just 1 lift & pre-commitment in store", () => {
  beforeEach(async () => {
    localStorage.clear();
    await useApp.getState().reset();
    const id = useApp.getState().addGym("commercial");
    useApp.setState({
      profile: {
        ...defaultProfile(NOW),
        onboarded: true,
        bodyweight: 80,
        activeGymId: id,
        unit: "kg",
        training: { warmups: false },
        nextCommit: { at: NOW, setAt: NOW - 86_400_000 },
      },
      ready: true,
    });
    useApp.getState().saveRoutine({
      id: "rt-push",
      name: "Push day",
      items: [
        { exerciseId: "bench-press", sets: 4 },
        { exerciseId: "overhead-press", sets: 3 },
        { exerciseId: "lateral-raise", sets: 3 },
      ],
      createdAt: NOW,
      updatedAt: NOW,
    });
    useApp.getState().pickRoutine("rt-push");
    useApp.getState().replan();
  });

  it("starts with 1 lift capped at 3 sets, unfolds the rest on expandWorkout, and clears nextCommit on finish", () => {
    expect(useApp.getState().startOneLift()).toBe(true);
    const a = useApp.getState().active!;
    expect(a.plan.items).toHaveLength(1);
    expect(a.plan.items[0]!.exerciseId).toBe("bench-press");
    expect(a.plan.items[0]!.sets).toBe(3);
    expect(a.keepGoing).toHaveLength(2);

    // Log all 3 sets of the starter lift.
    for (let i = 0; i < 3; i++) useApp.getState().logSet(NOW + i * 60_000);
    expect(useApp.getState().active!.index).toBe(1);

    // Unfold the remaining exercises.
    expect(useApp.getState().expandWorkout()).toBe(true);
    const expanded = useApp.getState().active!;
    expect(expanded.plan.items).toHaveLength(3);
    expect(expanded.keepGoing).toBeUndefined();
    expect(expanded.index).toBe(1);
    expect(expanded.plan.items[1]!.exerciseId).toBe("overhead-press");

    // Finish clears the fulfilled nextCommit.
    useApp.getState().finish({ at: NOW + 600_000 });
    expect(useApp.getState().active).toBeNull();
    expect(useApp.getState().profile.nextCommit).toBeUndefined();
  });

  it("does not turn a workout already running into Just 1 lift", () => {
    useApp.getState().start();
    const id = useApp.getState().active!.sessionId;
    const n = useApp.getState().active!.plan.items.length;
    expect(useApp.getState().startOneLift()).toBe(false);
    expect(useApp.getState().active!.sessionId).toBe(id);
    expect(useApp.getState().active!.plan.items).toHaveLength(n);
    expect(useApp.getState().active!.keepGoing).toBeUndefined();
  });
});
