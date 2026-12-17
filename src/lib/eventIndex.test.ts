import { describe, expect, it } from "vitest";

import { DAY, makeProfile, makeSessionEnd, makeSessionStart, makeSet, NOW } from "@/test/factories";

import { eventLogPasses } from "./eventIndex";
import { EXERCISES } from "./exercises";
import { setEstimates } from "./onerm";
import { sessionsOf } from "./progression";
import { strength } from "./strength";
import type { AppEvent } from "./types";

const LIFTS = EXERCISES.filter((e) => e.load === "barbell" && e.pattern !== "carry")
  .slice(0, 12)
  .map((e) => e.id);

function history(): AppEvent[] {
  const events: AppEvent[] = [];
  for (let w = 0; w < 30; w++) {
    const at = NOW - (w + 1) * 2 * DAY;
    const sessionId = `s${w}`;
    events.push(makeSessionStart({ sessionId, at, gymId: "g1" }));
    LIFTS.forEach((exerciseId, i) => {
      events.push(makeSet({ sessionId, at: at + (i + 1) * 60_000, exerciseId, weight: 40 + i, reps: 5, targetReps: 5, rir: 2 }));
    });
    events.push(makeSessionEnd({ sessionId, at: at + 40 * 60_000, seconds: 40 * 60 }));
  }
  return events;
}

describe("event log index", () => {
  it("groups every lift from one walk, and a second pass reuses it", () => {
    const events = history();
    const before = eventLogPasses();
    const all = setEstimates(events);
    for (const id of LIFTS) {
      const part = setEstimates(events, id);
      expect(part.every((s) => all.some((a) => a.setId === s.setId))).toBe(true);
      expect(sessionsOf(events, id).flat()).toHaveLength(30);
    }
    // One walk of the deduped list for estimates, one of the original list for sessions.
    expect(eventLogPasses() - before).toBe(2);
    const again = eventLogPasses();
    strength(events, makeProfile({ sex: "male", birthYear: 1990, bodyweight: 80 }), NOW);
    expect(eventLogPasses()).toBe(again);
  });

  it("keeps one copy of a duplicate set id, the earlier one", () => {
    const first = makeSet({ id: "same", at: NOW - DAY, weight: 50 });
    const copy = makeSet({ id: "same", at: NOW, weight: 80 });
    const events = [copy, first];
    expect(setEstimates(events).map((s) => s.weight)).toEqual([50]);
  });
});
