// @vitest-environment jsdom
// Applying Liftsmith coach actions for lifter characteristics (weigh-in + Your stats).
import { beforeEach, describe, expect, it } from "vitest";

import { applyAction } from "./coachAi";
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
