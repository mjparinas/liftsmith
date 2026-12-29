import { describe, expect, it } from "vitest";

import { makeProfile, makeTestGym, NOW } from "@/test/factories";

import { blockWeek } from "../block";
import { exercise } from "../exercises";
import type { Plan, PlanItem } from "../generator";
import { target, TIMED } from "../progression";
import { swappedActive, type Active } from "./workout";

const gym = makeTestGym();
const profile = makeProfile();
const week = blockWeek(profile, NOW);

const item = (exerciseId: string, over: Partial<PlanItem> = {}): PlanItem => ({
  exerciseId,
  sets: 3,
  restSec: 60,
  focus: exercise(exerciseId).primary[0]!,
  target: { weight: 0, reps: 8, rir: 2, note: "program note" },
  ...over,
});

const plan = (items: PlanItem[]): Plan => ({
  gymId: gym.id,
  minutes: 45,
  estMinutes: 45,
  week,
  call: "normal",
  challenge: false,
  items,
});

const active = (items: PlanItem[]): Active => ({
  sessionId: "s1",
  startedAt: NOW,
  plan: plan(items),
  index: 0,
  weight: items[0]!.target.weight,
  reps: items[0]!.target.reps,
  restUntil: null,
  restTotal: 0,
  askFeedback: null,
  hr: [],
  hrAt: [],
  setStart: NOW,
  lastAt: NOW,
});

describe("swapping a program lift mid-workout", () => {
  it("keeps a program's reps when both lifts are counted the same way", () => {
    const a = active([
      item("back-squat", {
        sets: 5,
        target: { weight: 100, reps: 5, rir: 2, note: "program note" },
        setTargets: Array.from({ length: 5 }, () => ({ weight: 100, reps: 5 })),
      }),
    ]);
    const out = swappedActive(a, [], profile, gym, "front-squat", false, NOW);
    const next = out.plan.items[0]!;
    expect(next.exerciseId).toBe("front-squat");
    expect(next.target.reps).toBe(5);
    expect(next.target.note).toBe("program note");
    expect(next.setTargets?.every((s) => s.reps === 5)).toBe(true);
  });

  it("uses the new exercise's own count when a hold is swapped for reps", () => {
    const a = active([
      item("plank", {
        target: { weight: 0, reps: 30, rir: 2, note: "hold note" },
        setTargets: [
          { weight: 0, reps: 30 },
          { weight: 0, reps: 30 },
          { weight: 0, reps: 30 },
        ],
      }),
    ]);
    const out = swappedActive(a, [], profile, gym, "crunch", false, NOW);
    const next = out.plan.items[0]!;
    const own = target(exercise("crunch"), [], profile, gym, NOW);
    expect(TIMED.has("plank")).toBe(true);
    expect(TIMED.has("crunch")).toBe(false);
    expect(next.exerciseId).toBe("crunch");
    expect(next.target.reps).toBe(own.reps);
    expect(next.target.reps).not.toBe(30);
    expect(next.setTargets?.every((s) => s.reps === own.reps)).toBe(true);
  });
});
