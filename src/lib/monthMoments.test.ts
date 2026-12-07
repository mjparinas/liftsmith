import { describe, expect, it } from "vitest";

import { monthChallenge } from "./monthly";
import { monthJustFinished } from "./monthMoments";

const DAY = 86_400_000;

describe("the workout that finished a monthly challenge", () => {
  // A workouts month (goal 12): find one whose challenge counts workouts.
  let at = Date.UTC(2026, 0, 2, 12);
  while (monthChallenge(at).metric !== "workouts") at = Date.UTC(new Date(at).getUTCFullYear(), new Date(at).getUTCMonth() + 1, 2, 12);
  const sessions = Array.from({ length: 13 }, (_, i) => ({ sessionId: `s${i + 1}`, start: at + i * DAY, sets: 10, seconds: 3600 }));

  it("is the workout that reached the goal, and no other", () => {
    const done = monthJustFinished(sessions.slice(0, 12), "s12");
    expect(done).toMatchObject({ done: true, value: 12, goal: 12, metric: "workouts" });
    expect(monthJustFinished(sessions.slice(0, 11), "s11")).toBeNull();
    expect(monthJustFinished(sessions, "s13")).toBeNull();
  });

  it("is nothing for a session it doesn't know", () => {
    expect(monthJustFinished(sessions, "nope")).toBeNull();
  });
});
