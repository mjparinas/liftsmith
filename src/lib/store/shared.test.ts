// @vitest-environment jsdom
import "fake-indexeddb/auto";

import { beforeEach, describe, expect, it } from "vitest";

import { eraseAll, load, stageEvents } from "../localdb";
import type { AppEvent } from "../types";
import { reconcileActive } from "./shared";
import type { Active } from "./workout";

const plan = {
  date: "2026-12-14",
  gymId: "g1",
  focus: "full" as const,
  call: "train" as const,
  minutes: 45,
  week: 1,
  challenge: false,
  items: [
    {
      exerciseId: "barbell-bench-press",
      sets: 3,
      target: { weight: 60, reps: 8, rir: 2, note: "" },
      warmup: [
        { weight: 40, reps: 5 },
        { weight: 50, reps: 3 },
      ],
    },
  ],
  estMinutes: 40,
} as unknown as Active["plan"];

function active(over: Partial<Active> = {}): Active {
  return {
    sessionId: "s1",
    startedAt: 1,
    plan,
    index: 0,
    weight: 50,
    reps: 3,
    restUntil: null,
    restTotal: 90,
    askFeedback: null,
    hr: [],
    hrAt: [],
    setStart: 1,
    lastAt: 2,
    warm: 1,
    ...over,
  };
}

describe("reconcileActive", () => {
  it("clears a workout whose session already ended", () => {
    const events: AppEvent[] = [
      { type: "sessionStart", id: "a", at: 1, sessionId: "s1", gymId: "g1", minutes: 45 },
      { type: "sessionEnd", id: "b", at: 2, sessionId: "s1", seconds: 60 },
    ];
    expect(reconcileActive(active(), events)).toBeNull();
  });

  it("rewinds a warm-up count ahead of logged warm-ups", () => {
    const events: AppEvent[] = [{ type: "sessionStart", id: "a", at: 1, sessionId: "s1", gymId: "g1", minutes: 45 }];
    const next = reconcileActive(active({ warm: 2, weight: 60, reps: 8 }), events);
    expect(next?.warm).toBe(0);
    expect(next?.weight).toBe(40);
    expect(next?.reps).toBe(5);
  });

  it("keeps a warm-up count that matches the log", () => {
    const events: AppEvent[] = [
      { type: "sessionStart", id: "a", at: 1, sessionId: "s1", gymId: "g1", minutes: 45 },
      { type: "warmup", id: "w", at: 2, sessionId: "s1", exerciseId: "barbell-bench-press", weight: 40, reps: 5 },
    ];
    const a = active({ warm: 1, weight: 50, reps: 3 });
    expect(reconcileActive(a, events)).toEqual(a);
  });
});

describe("pending event staging", () => {
  beforeEach(async () => {
    localStorage.clear();
    await eraseAll();
  });

  it("survives a kill before IndexedDB finishes", async () => {
    const ev: AppEvent = { type: "sessionStart", id: "pending-1", at: 10, sessionId: "s1", gymId: "g1", minutes: 45 };
    stageEvents([ev]);
    // Simulate never reaching appendEvents: only the pending buffer has it.
    const snap = await load();
    expect(snap.events.some((e) => e.id === "pending-1")).toBe(true);
    // load() re-appends into IndexedDB and clears the buffer so a later open doesn't depend on localStorage.
    expect(localStorage.getItem("liftsmith.pendingEv")).toBeNull();
    const again = await load();
    expect(again.events.filter((e) => e.id === "pending-1")).toHaveLength(1);
  });
});
