// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultProfile } from "../defaults";
import { useApp } from "../store";
import type { SetEvent } from "../types";

const NOW = new Date("2026-12-04T18:00:00").getTime();
const profile = { ...defaultProfile(NOW - 3 * 86400_000), onboarded: true, bodyweight: 80 };

describe("mid-workout adjustment in afterLog", () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    localStorage.clear();
    await useApp.getState().reset();
    const id = useApp.getState().addGym("commercial");
    useApp.getState().setProfile({ ...profile, activeGymId: id });
    useApp.getState().replan();
  });
  afterEach(() => vi.useRealTimers());

  function onTwoLifts(sets = 2) {
    const s = useApp.getState;
    s().start();
    const a = s().active!;
    const bench = {
      ...a.plan.items[0],
      exerciseId: "bench-press",
      sets,
      warmup: undefined,
      setTargets: undefined,
      slot: undefined,
      group: undefined,
      target: { weight: 100, reps: 8, rir: 2, note: "Same as last time" },
    };
    const row = {
      ...a.plan.items[1]!,
      exerciseId: "seated-cable-row",
      sets: 3,
      warmup: undefined,
      setTargets: undefined,
      slot: undefined,
      group: undefined,
      target: { weight: 80, reps: 8, rir: 2, note: "Same as last time" },
    };
    useApp.setState({
      active: {
        ...a,
        index: 0,
        plan: { ...a.plan, items: [bench, row] },
        warm: undefined,
        weight: 100,
        reps: 8,
      },
    });
    return s;
  }

  it("drops the next set after a 2+ miss and says why", () => {
    const s = onTwoLifts(3);
    s().adjust(100, 5);
    s().logSet();
    const a = s().active!;
    expect(a.index).toBe(0);
    expect(a.weight).toBeLessThan(100);
    expect(a.reps).toBe(8);
    expect(a.plan.items[0]!.target.note).toMatch(/step lighter|Came up short/i);
  });

  it("adds a rep after crushing the set at the planned weight", () => {
    const s = onTwoLifts(3);
    s().adjust(100, 11);
    s().logSet();
    const a = s().active!;
    expect(a.weight).toBe(100);
    expect(a.reps).toBe(9);
    expect(a.plan.items[0]!.target.note).toMatch(/one more rep|Plenty/i);
  });

  it("raises weight when crushing at the top of the rep range", () => {
    const s = onTwoLifts(3);
    useApp.setState({
      active: {
        ...s().active!,
        reps: 10,
        plan: {
          ...s().active!.plan,
          items: [{ ...s().active!.plan.items[0]!, target: { weight: 100, reps: 10, rir: 2, note: "Top" } }, s().active!.plan.items[1]!],
        },
      },
    });
    s().adjust(100, 12);
    s().logSet();
    expect(s().active!.weight).toBeGreaterThan(100);
    expect(s().active!.plan.items[0]!.target.note).toMatch(/weight up|Top of your range/i);
  });

  it("does not stomp a weight the lifter already raised when they hit", () => {
    const s = onTwoLifts(3);
    s().adjust(110, 8);
    s().logSet();
    expect(s().active!.weight).toBe(110);
    expect(s().active!.reps).toBe(8);
  });

  it("re-aims from a harder effort rating during rest when the card is untouched", () => {
    const s = onTwoLifts(3);
    s().adjust(100, 8);
    s().logSet();
    const logged = s().events.find((e): e is SetEvent => e.type === "set")!;
    expect(s().active!.weight).toBe(100);
    s().rateEffort(logged.id, 0); // failure vs planned RIR 2 → hard
    expect(s().active!.weight).toBeLessThan(100);
    expect(s().active!.plan.items[0]!.target.note).toMatch(/harder|Felt harder/i);
  });

  it("does not let effort stomp a lifter nudge during rest", () => {
    const s = onTwoLifts(3);
    s().adjust(100, 8);
    s().logSet();
    const logged = s().events.find((e): e is SetEvent => e.type === "set")!;
    s().adjust(90, 8); // lifter override
    s().rateEffort(logged.id, 0);
    expect(s().active!.weight).toBe(90);
  });

  it("eases the next exercise after a hard finish", () => {
    const s = onTwoLifts(2);
    s().adjust(100, 5);
    s().logSet();
    s().adjust(s().active!.weight, 5);
    s().logSet();
    const a = s().active!;
    expect(a.index).toBe(1);
    expect(a.plan.items[1]!.exerciseId).toBe("seated-cable-row");
    expect(a.plan.items[1]!.target.weight).toBeLessThan(80);
    expect(a.plan.items[1]!.target.note).toMatch(/Last lift was hard|hard/i);
    // No warm-ups on the stubbed item: the card shows the eased working weight.
    expect(a.weight).toBe(a.plan.items[1]!.target.weight);
  });
});
