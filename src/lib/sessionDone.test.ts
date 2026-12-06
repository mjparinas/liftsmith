// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DAY, makeWorkout, NOW } from "@/test/factories";

import { defaultProfile } from "./defaults";
import { derive } from "./derive";
import { endWorkout } from "./endWorkout";
import { sessionSummary } from "./sessionDone";
import { finishSession, holdStop, stopSession } from "./sessionNotify";
import { useApp } from "./store";
import { watchWorkout } from "./workoutWatch";

// The store loads Capacitor's own web shim as it runs, which answers "not native"; these tests say when the shell is there.
const shell = vi.hoisted(() => ({ native: false }));
vi.mock("./juice", async (original) => ({ ...(await original<typeof import("./juice")>()), isNative: () => shell.native }));

// The final "Workout done" state of the Android notification and the iOS Live Activity (docs/decisions/workout-screen.md).

describe("the workout summary the lock screen ends on", () => {
  it("says the Done screen's own time, sets and volume, and counts the new bests", () => {
    const events = [
      ...makeWorkout("s0", NOW - 7 * DAY, [{ weight: 60, reps: 5 }]),
      ...makeWorkout("s1", NOW, [
        { weight: 100, reps: 5 },
        { weight: 100, reps: 5 },
      ]),
    ];
    const stats = derive(events, NOW + DAY);
    const s = stats.sessions.find((x) => x.sessionId === "s1")!;
    const card = sessionSummary(stats, "s1", "kg")!;
    expect(card.title).toBe("Workout done");
    expect(card.tiles.map((x) => x.k)).toEqual(["Time", "Sets", "Volume"]);
    expect(card.tiles[1]!.v).toBe(String(s.sets));
    expect(card.tiles[2]!.v).toBe("1k kg");
    const prs = stats.prs.filter((p) => p.at >= s.start).length;
    expect(prs).toBeGreaterThan(0);
    expect(card.bests).toBe(prs === 1 ? "1 new PR" : `${prs} new PRs`);
  });

  it("leaves volume out when nothing was lifted, and bests out when there are none", () => {
    const first = makeWorkout("s1", NOW - 7 * DAY, [{ weight: 100, reps: 5 }]);
    const again = makeWorkout("s2", NOW, [{ weight: 60, reps: 5 }]);
    expect(sessionSummary(derive([...first, ...again], NOW + DAY), "s2", "kg")!.bests).toBeUndefined();
    const hold = makeWorkout("s3", NOW, [{ weight: 0, reps: 30 }]);
    expect(sessionSummary(derive(hold, NOW + DAY), "s3", "kg")!.tiles.map((x) => x.k)).toEqual(["Time", "Sets"]);
  });

  it("is nothing for a workout that isn't in the stats", () => {
    expect(sessionSummary(derive([], NOW), "nope", "kg")).toBeUndefined();
  });
});

describe("Finish ends the native notification on its summary", () => {
  const stop = vi.fn(async (_opts?: unknown) => {});
  beforeEach(() => {
    stop.mockClear();
    const w = window as unknown as { Capacitor?: { Plugins?: Record<string, unknown> } };
    w.Capacitor = { ...w.Capacitor, Plugins: { ...w.Capacitor?.Plugins, WorkoutSession: { stop } } };
    shell.native = true;
  });
  afterEach(() => {
    shell.native = false;
  });

  it("holds a plain stop back while the workout ends, and lets it through afterwards", async () => {
    holdStop(() => void stopSession());
    expect(stop).not.toHaveBeenCalled();
    await stopSession();
    expect(stop).toHaveBeenCalledWith();
  });

  it("sends the summary with the stop, and a plain stop without one", async () => {
    await finishSession({ summary: { title: "Workout done", tiles: [{ k: "Sets", v: "3" }] } });
    expect(stop).toHaveBeenLastCalledWith({
      summary: { title: "Workout done", tiles: [{ k: "Sets", v: "3" }] },
      done: undefined,
    });
    await finishSession();
    expect(stop).toHaveBeenLastCalledWith();
  });

  it("Finish sends one stop, with the summary, even with the app-wide watcher running", async () => {
    shell.native = false;
    localStorage.clear();
    await useApp.getState().reset();
    const id = useApp.getState().addGym("commercial");
    useApp.getState().setProfile({ ...defaultProfile(Date.now()), onboarded: true, bodyweight: 80, activeGymId: id });
    useApp.getState().replan();
    useApp.setState({ ready: true });
    const off = watchWorkout(useApp, () => {});
    useApp.getState().start();
    // Past the warm-ups, so working sets are in the workout.
    for (let i = 0; i < 8; i++) useApp.getState().logSet();
    stop.mockClear();
    shell.native = true;
    expect(endWorkout()).toBe(true);
    off();
    expect(stop).toHaveBeenCalledTimes(1);
    const arg = stop.mock.calls[0]?.[0] as
      | { summary?: { title: string; tiles: { k: string; v: string }[] } }
      | undefined;
    expect(arg?.summary).toBeDefined();
    expect(arg!.summary!.title).toBe("Workout done");
    expect(arg!.summary!.tiles.map((x) => x.k).slice(0, 2)).toEqual(["Time", "Sets"]);
  });

  it("Discard still takes the notification down at once", async () => {
    shell.native = false;
    localStorage.clear();
    await useApp.getState().reset();
    const id = useApp.getState().addGym("commercial");
    useApp.getState().setProfile({ ...defaultProfile(Date.now()), onboarded: true, bodyweight: 80, activeGymId: id });
    useApp.getState().replan();
    useApp.setState({ ready: true });
    const off = watchWorkout(useApp, () => {});
    useApp.getState().start();
    expect(useApp.getState().active).not.toBeNull();
    stop.mockClear();
    shell.native = true;
    useApp.getState().discard();
    expect(useApp.getState().active).toBeNull();
    expect(stop).toHaveBeenCalledWith();
    off();
  });
});
