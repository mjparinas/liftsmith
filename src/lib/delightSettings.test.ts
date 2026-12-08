import { afterEach, describe, expect, it, vi } from "vitest";

import type { CloudStatus } from "./cloud";
import { arrivedLine, countReadings, newlyLinked, noneArrived } from "./connections";
import { EXERCISE_BY_ID, EXERCISES } from "./exercises";
import { healedBack, healedLines } from "./healedBack";
import { importResult } from "./importResult";
import { affects, type Injury } from "./injury";
import { backOffset, backStep, followBack, resetPredictiveBack } from "./predictiveBack";
import { proSinceLine, proStart } from "./proSince";
import { bandStep, strengthShare } from "./strengthShare";
import type { ProImpact } from "./trialRecap";
import type { AppEvent, SetEvent } from "./types";

// The delight pass on Settings, Tools and Pro (docs/decisions/delightful-extras.md): the pure parts.

const DAY = 86400_000;
const set = (at: number, exerciseId: string, weight: number, reps: number, extra: Partial<SetEvent> = {}): AppEvent =>
  ({ id: `s${at}${exerciseId}`, type: "set", at, sessionId: "x", exerciseId, setIndex: 0, weight, reps, ...extra }) as SetEvent;

describe("importResult", () => {
  it("finds the dates and the heaviest loaded set", () => {
    const r = importResult([
      set(3 * DAY, "bench-press", 80, 5),
      set(1 * DAY, "back-squat", 120, 3),
      set(2 * DAY, "back-squat", 120, 5),
      set(5 * DAY, "pull-up", 0, 10),
      { id: "w", type: "bodyweight", at: 9 * DAY, kg: 80 } as AppEvent,
    ]);
    expect(r).toEqual({ from: DAY, to: 5 * DAY, heaviest: { exerciseId: "back-squat", kg: 120, reps: 5 } });
  });

  it("has no heaviest set when everything was bodyweight or cardio, and nothing without sets", () => {
    expect(importResult([set(DAY, "pull-up", 0, 8), set(2 * DAY, "rowing-machine", 50, 1, { distanceM: 2000 })])?.heaviest).toBeNull();
    expect(importResult([])).toBeNull();
  });
});

describe("cloud connection success", () => {
  const status = (linked: CloudStatus["linked"]): CloudStatus => ({ ready: {} as CloudStatus["ready"], linked });

  it("only welcomes services that just linked, never on the first look", () => {
    expect(newlyLinked(null, status({ oura: { since: 1 } }))).toEqual([]);
    expect(newlyLinked(status({ oura: { since: 1 } }), status({ oura: { since: 1 }, withings: { since: 2 } }))).toEqual(["withings"]);
  });

  it("counts each day once and says the biggest thing that arrived", () => {
    const a = noneArrived();
    countReadings(a, [
      { metric: "sleep", day: "2026-12-01", value: 7, at: 1 },
      { metric: "sleep", day: "2026-12-02", value: 7, at: 2 },
      { metric: "hrv", day: "2026-12-02", value: 50, at: 2 },
      { metric: "restingHr", day: "2026-12-02", value: 50, at: 2 },
      { metric: "bodyFat", day: "2026-12-03", value: 20, at: 3 },
    ] as Parameters<typeof countReadings>[1]);
    expect(a).toEqual({ nights: 2, weighIns: 0, days: 1, sessions: 0 });
    expect(arrivedLine("oura", a)).toBe("Oura connected · 2 nights of sleep in");
    expect(arrivedLine("withings", { ...noneArrived(), weighIns: 1 })).toBe("Withings connected · 1 weigh-in in");
    expect(arrivedLine("oura", null)).toBe("Oura connected");
    expect(arrivedLine("oura", noneArrived())).toBe("Oura connected");
  });
});

describe("Pro since", () => {
  const impact = (workouts: number, raised = 0, eased = 0) => ({ workouts, raised, eased, lifts: [] }) as unknown as ProImpact;
  const march = new Date(2026, 2, 4).getTime();
  const now = new Date(2026, 11, 7).getTime();

  it("knows when Pro started only from a trial or a straight subscription", () => {
    expect(proStart({ trialStartedAt: 5 } as never)).toBe(5);
    expect(proStart({ subscribed: true, offeredAt: 7 } as never)).toBe(7);
    expect(proStart({ offeredAt: 7 } as never)).toBeNull();
    expect(proStart(undefined)).toBeNull();
  });

  it("says what Pro did, and nothing before the first adaptive workout", () => {
    expect(proSinceLine(impact(84, 31, 9), march, now)).toBe(
      "Pro since March: 84 adaptive workouts, 31 weights raised, and 9 days eased for recovery",
    );
    expect(proSinceLine(impact(1), new Date(2025, 9, 1).getTime(), now)).toBe("Pro since October 2025: 1 adaptive workout");
    expect(proSinceLine(impact(0, 3), march, now)).toBe("");
  });
});

describe("Strength score", () => {
  it("nudges only when the score moves up into a new band", () => {
    expect(bandStep(290, 305)).toBe(1);
    expect(bandStep(305, 310)).toBe(0);
    expect(bandStep(410, 390)).toBe(-1);
    expect(bandStep(150, 520)).toBe(1);
  });

  it("shares the score and band, the total only with weights, never body weight", () => {
    const s = strengthShare(312.46, "Intermediate", 400, {
      unit: "kg",
      game: { level: { level: 3, title: "Lifter" }, streak: { weeks: 0 } },
    } as never);
    const on = s.card({ weights: true, name: null });
    expect(on.big).toEqual({ value: "312.5", label: "Intermediate" });
    expect(on.tiles).toEqual([["Total", "400 kg"]]);
    expect(s.card({ weights: false, name: null }).tiles).toEqual([]);
    expect(JSON.stringify(on)).not.toMatch(/body/i);
  });
});

describe("healed injury", () => {
  const here = EXERCISES.slice();
  const knee = (rules: [string, "skip" | "light" | "ok"][] = [], all: "skip" | "light" = "skip"): Injury => ({
    id: "k",
    part: "knee",
    since: 0,
    pain: [],
    all: { action: all, pct: 70 },
    rules: new Map(rules.map(([id, action]) => [id, { action, pct: 70 }])),
  });

  it("lists what the injury was keeping out and how many it made lighter", () => {
    const affected = here.filter((e) => affects("knee", e));
    const [a, b] = affected;
    const r = healedBack(
      knee([
        [a!.id, "light"],
        [b!.id, "ok"],
      ]),
      here,
    );
    expect(r.lighter).toBe(1);
    expect(r.skipped).toHaveLength(affected.length - 2);
    expect(r.skipped.every((e) => affects("knee", e))).toBe(true);
  });

  it("counts skipped exercises as lighter during a graded return", () => {
    const inj = { ...knee(), returning: { startedAt: 0, pct: 70, stage: 1, readyToHeal: false } };
    const r = healedBack(inj, here);
    expect(r.skipped).toEqual([]);
    expect(r.lighter).toBeGreaterThan(0);
  });

  it("names up to three and counts the rest", () => {
    const squat = EXERCISE_BY_ID.get("back-squat")!;
    const lunge = EXERCISE_BY_ID.get("reverse-lunge") ?? squat;
    expect(healedLines({ skipped: [squat], lighter: 0 })).toEqual([
      "Back squat is back in your plan.",
      "After a long break, the first sessions start a little lighter and build back up.",
    ]);
    const many = healedLines({ skipped: [squat, lunge, squat, lunge, squat], lighter: 2 });
    expect(many[0]).toMatch(/ and 2 more are back in your plan\.$/);
    expect(many[1]).toBe("2 exercises you trained lighter go back to your usual weights.");
    expect(healedLines({ skipped: [], lighter: 0 })).toEqual([]);
  });
});

describe("predictive back for sheets", () => {
  afterEach(() => {
    resetPredictiveBack();
    vi.unstubAllGlobals();
  });

  it("hands each step to the newest sheet only, and unregisters", () => {
    const a = vi.fn(() => true);
    const b = vi.fn(() => true);
    const stopA = followBack(a);
    const stopB = followBack(b);
    backStep("progress", 0.5);
    expect(b).toHaveBeenCalledWith("progress", 0.5);
    expect(a).not.toHaveBeenCalled();
    stopB();
    backStep("progress", 2);
    expect(a).toHaveBeenCalledWith("progress", 1);
    stopA();
    expect(backStep("start", 0)).toBe(false);
  });

  it("tells Android when the first sheet opens and the last one closes", () => {
    const setSheetOpen = vi.fn(() => Promise.resolve());
    const addListener = vi.fn(() => Promise.resolve({}));
    vi.stubGlobal("Capacitor", {
      isNativePlatform: () => true,
      getPlatform: () => "android",
      Plugins: { SystemBack: { setSheetOpen, addListener } },
    });
    const stopA = followBack(() => true);
    const stopB = followBack(() => true);
    expect(setSheetOpen).toHaveBeenCalledTimes(1);
    expect(addListener).toHaveBeenCalledTimes(1);
    stopB();
    stopA();
    expect(setSheetOpen).toHaveBeenLastCalledWith({ open: false });
  });

  it("does not throw when Android's addListener returns the handle itself (screenshot share sheet)", () => {
    const setSheetOpen = vi.fn(() => Promise.resolve());
    const addListener = vi.fn(() => ({ remove: vi.fn() }));
    vi.stubGlobal("Capacitor", {
      isNativePlatform: () => true,
      getPlatform: () => "android",
      Plugins: { SystemBack: { setSheetOpen, addListener } },
    });
    expect(() => followBack(() => true)).not.toThrow();
    expect(addListener).toHaveBeenCalledTimes(1);
  });

  it("moves the sheet a third of its height at most", () => {
    expect(backOffset(0, 600)).toBe(0);
    expect(backOffset(0.5, 600)).toBe(99);
    expect(backOffset(3, 600)).toBe(198);
  });
});
