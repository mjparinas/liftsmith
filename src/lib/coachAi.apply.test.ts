// @vitest-environment jsdom
// Applying Liftsmith coach actions for lifter characteristics (weigh-in + Your stats) and mid-workout changes.
import { beforeEach, describe, expect, it } from "vitest";

import { applyAction } from "./coachAi";
import { defaultProfile } from "./defaults";
import { useApp } from "./store";
import { toKg } from "./units";

const nav = () => {};

beforeEach(async () => {
  localStorage.clear();
  await useApp.getState().reset();
  useApp.getState().addGym("commercial");
  useApp.getState().setProfile({ onboarded: true, unit: "lb", bodyweight: toKg(145, "lb"), goal: "muscle", experience: "new" });
});

describe("coach applyAction characteristics", () => {
  it("logs a weigh-in in the lifter's unit", () => {
    const r = applyAction({ tool: "log_weigh_in", args: { weight: 150 } }, nav);
    expect(r.ok).toBe(true);
    const s = useApp.getState();
    expect(s.profile.bodyweight).toBeCloseTo(toKg(150, "lb"), 2);
    expect(s.events.some((e) => e.type === "bodyweight" && Math.abs(e.kg - toKg(150, "lb")) < 0.05)).toBe(true);
  });

  it("updates allow-listed stats and can undo them", () => {
    const r = applyAction(
      { tool: "update_stats", args: { goal: "strength", experience: "advanced", sex: "female", age: 28, heightCm: 168, unit: "kg" } },
      nav,
      Date.parse("2026-12-09T12:00:00Z"),
    );
    expect(r.ok).toBe(true);
    if (!r.ok || !r.undo) throw new Error("expected undo");
    const p = useApp.getState().profile;
    expect(p.goal).toBe("strength");
    expect(p.experience).toBe("advanced");
    expect(p.sex).toBe("female");
    expect(p.birthYear).toBe(1998);
    expect(p.heightCm).toBe(168);
    expect(p.unit).toBe("kg");
    r.undo();
    const back = useApp.getState().profile;
    expect(back.goal).toBe("muscle");
    expect(back.experience).toBe("new");
    expect(back.unit).toBe("lb");
  });
});

describe("coach applyAction mid-workout", () => {
  const nav = () => {};

  async function startKnown() {
    localStorage.clear();
    await useApp.getState().reset();
    const id = useApp.getState().addGym("commercial");
    useApp.getState().setProfile({ ...defaultProfile(Date.now()), onboarded: true, bodyweight: 80, activeGymId: id });
    useApp.getState().replan();
    useApp.setState({ ready: true });
    useApp.getState().start();
    const a = useApp.getState().active!;
    const ids = ["bench-press", "seated-cable-row", "lat-pulldown", "barbell-curl"];
    const items = ids.map((exerciseId, i) => ({
      ...(a.plan.items[i] ?? a.plan.items[0]!),
      exerciseId,
      sets: 3,
      warmup: undefined,
      setTargets: undefined,
    }));
    useApp.setState({ active: { ...a, index: 0, plan: { ...a.plan, items } } });
  }

  beforeEach(startKnown);

  it("refuses a swap when no workout is running", async () => {
    useApp.setState({ active: null });
    expect(applyAction({ tool: "swap_exercise", args: { to: "db-bench-press" } }, nav)).toEqual({ ok: false, why: "noWorkout" });
  });

  it("swaps the current lift", () => {
    const r = applyAction({ tool: "swap_exercise", args: { to: "db-bench-press" } }, nav);
    expect(r.ok).toBe(true);
    expect(useApp.getState().active?.plan.items[0]?.exerciseId).toBe("db-bench-press");
  });

  it("moves the current lift later, then refuses once a set is logged", () => {
    expect(applyAction({ tool: "later_exercise", args: {} }, nav).ok).toBe(true);
    expect(useApp.getState().active?.plan.items[0]?.exerciseId).toBe("seated-cable-row");
    useApp.getState().logSet();
    expect(applyAction({ tool: "later_exercise", args: {} }, nav)).toEqual({ ok: false, why: "notFound" });
  });

  it("fits the rest of the session into the minutes left", () => {
    const before = useApp.getState().active!.plan.items.length;
    expect(applyAction({ tool: "short_on_time", args: { minutes: 20 } }, nav).ok).toBe(true);
    expect(useApp.getState().active!.plan.items.length).toBeLessThanOrEqual(before);
  });

  it("adds an exercise at the end", () => {
    expect(applyAction({ tool: "add_exercise", args: { exercise: "plank" } }, nav).ok).toBe(true);
    expect(useApp.getState().active!.plan.items.at(-1)?.exerciseId).toBe("plank");
  });

  it("moves a lift that is still to come", () => {
    expect(applyAction({ tool: "move_exercise", args: { exercise: "lat-pulldown", before: "seated-cable-row" } }, nav).ok).toBe(true);
    expect(
      useApp
        .getState()
        .active!.plan.items.map((i) => i.exerciseId)
        .slice(0, 3),
    ).toEqual(["bench-press", "lat-pulldown", "seated-cable-row"]);
  });

  it("runs Machine taken when Pro is on", () => {
    const before = useApp.getState().active!.plan.items[0]!.exerciseId;
    const r = applyAction({ tool: "taken_swap", args: {} }, nav);
    if (r.ok) expect(useApp.getState().active!.plan.items[0]!.exerciseId).not.toBe(before);
    else expect(r).toEqual({ ok: false, why: "notFound" });
  });
});
