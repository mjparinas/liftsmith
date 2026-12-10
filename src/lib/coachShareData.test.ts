import { describe, expect, it } from "vitest";

import { bodyShare, foodShare, injuriesShare, recoveryShare, redactPlanForShare } from "./coachShareData";
import { defaultProfile } from "./defaults";
import { derive } from "./derive";
import { foodTargets } from "./foodTargets";
import type { AppEvent } from "./types";

const NOW = Date.UTC(2026, 11, 9, 18);
const DAY = 86_400_000;

function health(metric: "sleep" | "hrv" | "restingHr", day: string, value: number, at = NOW): AppEvent {
  return { type: "health", id: `h-${metric}-${day}`, at, metric, day, value };
}

describe("recoveryShare", () => {
  it("groups sleep and HRV by day and keeps the newest reading", () => {
    const events: AppEvent[] = [
      health("sleep", "2026-12-09", 6.5, NOW - 3_600_000),
      health("sleep", "2026-12-09", 7.2, NOW),
      health("hrv", "2026-12-09", 48, NOW),
      health("hrv", "2026-12-08", 55, NOW - DAY),
      { type: "feel", id: "f1", at: NOW - 1_000, energy: 1, sore: true },
    ];
    const r = recoveryShare(events, { now: NOW, dayOf: () => "2026-12-09" });
    expect(r.days[0]).toEqual({ day: "2026-12-09", sleepHours: 7.2, hrvMs: 48 });
    expect(r.days[1]).toEqual({ day: "2026-12-08", hrvMs: 55 });
    expect(r.checkIns[0]).toMatchObject({ energy: "great", sore: true, day: "2026-12-09" });
  });

  it("leaves food metrics out", () => {
    const events: AppEvent[] = [
      { type: "health", id: "p", at: NOW, metric: "protein", day: "2026-12-09", value: 120 },
      health("sleep", "2026-12-09", 8, NOW),
    ];
    expect(recoveryShare(events, { now: NOW }).days[0]).toEqual({ day: "2026-12-09", sleepHours: 8 });
  });

  it("includes a counted outside workout so yesterday's ride can explain today", () => {
    const events: AppEvent[] = [
      health("sleep", "2026-12-09", 8, NOW),
      { type: "outside", id: "hw-1", at: NOW - DAY, kind: "ride", seconds: 5400, distanceM: 32000 },
    ];
    const r = recoveryShare(events, { now: NOW, dayOf: () => "2026-12-08" });
    expect(r.outside).toEqual([{ day: "2026-12-08", kind: "ride", minutes: 90, distanceKm: 32 }]);
  });
});

describe("foodShare", () => {
  it("sends daily protein and calorie totals with the same targets as coach's notes", () => {
    const events: AppEvent[] = [
      { type: "health", id: "k", at: NOW - DAY, metric: "kcalIn", day: "2026-12-08", value: 2400 },
      { type: "health", id: "p", at: NOW - DAY, metric: "protein", day: "2026-12-08", value: 150 },
      { type: "health", id: "c", at: NOW - DAY, metric: "carbs", day: "2026-12-08", value: 250 },
      { type: "health", id: "f", at: NOW - DAY, metric: "fat", day: "2026-12-08", value: 70 },
    ];
    const profile = { ...defaultProfile(NOW), birthYear: 1990, bodyweight: 80 };
    const share = foodShare(events, profile, NOW);
    const targets = foodTargets(events, derive(events, NOW).sessions, profile, NOW);
    expect(share.days).toEqual([{ day: "2026-12-08", protein: 150, kcal: 2400 }]);
    expect(share.targets.protein).toBe(targets.protein);
    expect(share.targets.kcal).toBe(targets.kcal);
  });
});

describe("bodyShare", () => {
  it("includes body fat on weigh-ins and tape measurements", () => {
    const events: AppEvent[] = [
      { type: "bodyweight", id: "bw1", at: NOW, kg: 80, bodyFat: 18 },
      { type: "measure", id: "m1", at: NOW - DAY, site: "waist", cm: 84 },
    ];
    const b = bodyShare(events, { unit: "kg", now: NOW, dayOf: (at) => (at === NOW ? "2026-12-09" : "2026-12-08") });
    expect(b.bodyFat[0]).toEqual({ on: "2026-12-09", pct: 18 });
    expect(b.weighIns[0]).toMatchObject({ on: "2026-12-09", weight: 80, bodyFatPct: 18 });
    expect(b.measurements[0]).toEqual({ on: "2026-12-08", site: "waist", value: 84 });
  });
});

describe("injuriesShare", () => {
  it("includes active injuries and recent pain scores", () => {
    const events: AppEvent[] = [
      { type: "injury", id: "i1", at: NOW - 10 * DAY, injuryId: "knee1", part: "knee" },
      { type: "pain", id: "p1", at: NOW - DAY, injuryId: "knee1", score: 4 },
      { type: "pain", id: "p2", at: NOW, injuryId: "knee1", score: 2 },
    ];
    const r = injuriesShare(events, {
      now: NOW,
      dayOf: (at) => (at === NOW ? "2026-12-09" : at === NOW - DAY ? "2026-12-08" : "2026-11-29"),
    });
    expect(r.injuries[0]).toMatchObject({
      active: true,
      painLast30Days: [
        { on: "2026-12-08", score: 4 },
        { on: "2026-12-09", score: 2 },
      ],
    });
    expect(r.injuries[0].since).toBe("2026-11-29");
    expect(r.painScale).toBe("0 none to 10 worst");
  });
});

describe("redactPlanForShare", () => {
  const plan = {
    source: "adaptive",
    call: "recover",
    callWhy: "Short sleep",
    sharedNote: "Kept light for your knee",
    items: [
      { exercise: "Squat", sets: 3, reps: 5, weight: 100, restSec: 180, injury: true, why: "Light for knee" },
      { exercise: "Curl", sets: 3, reps: 10, weight: 20, restSec: 90, why: "Arms short" },
    ],
  };

  it("keeps callWhy and injury detail when those shares are on", () => {
    const out = redactPlanForShare(plan, { recovery: true, injuries: true })!;
    expect(out.callWhy).toBe("Short sleep");
    expect((out.items as { injury?: boolean; why?: string }[])[0]).toMatchObject({ injury: true, why: "Light for knee" });
  });

  it("strips callWhy without recovery and injury fields without injuries", () => {
    const out = redactPlanForShare(plan, {})!;
    expect(out.callWhy).toBeUndefined();
    expect(out.sharedNote).toBeUndefined();
    const squat = (out.items as { why?: string; injury?: boolean }[])[0];
    expect(squat.injury).toBeUndefined();
    expect(squat.why).toBeUndefined();
    expect((out.items as { why?: string }[])[1].why).toBe("Arms short");
  });
});
