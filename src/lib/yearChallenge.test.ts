import { describe, expect, it } from "vitest";

import { makeSet } from "@/test/factories";

import type { AppEvent, SetEvent } from "./types";
import { yearChallenge, yearChallengeOpen, yearChallengesFinished, yearChallengeWindow } from "./yearChallenge";

const D = 86400_000;

function workout(at: number, id: string): SetEvent[] {
  return [0, 1, 2].map((i) => makeSet({ at: at + i * 150_000, sessionId: id, exerciseId: "bench-press", weight: 60, reps: 8 }));
}

describe("year challenge", () => {
  const jan = new Date("2027-01-10T12:00").getTime();
  const dec = new Date("2026-12-10T12:00").getTime();

  it("uses Dec 1 through Jan 31 for the January season year", () => {
    const w = yearChallengeWindow(jan);
    expect(w).toMatchObject({ seasonYear: 2027 });
    expect(w.start).toBe(new Date(2026, 11, 1).getTime());
    expect(w.end).toBe(new Date(2027, 1, 1).getTime());
    expect(yearChallengeOpen(dec)).toBe(true);
    expect(yearChallengeOpen(jan)).toBe(true);
    expect(yearChallengeOpen(new Date("2027-02-03T12:00").getTime())).toBe(true);
    expect(yearChallengeOpen(new Date("2027-02-05T12:00").getTime())).toBe(false);
  });

  it("tracks join goal and distinct workouts in the window", () => {
    const evs: AppEvent[] = [
      { type: "yearChallengeJoin", id: "j1", at: dec, seasonYear: 2027, goal: 4 },
      ...workout(dec, "d1"),
      ...workout(dec + 3 * D, "d2"),
      ...workout(jan, "d3"),
    ];
    const c = yearChallenge(evs, jan)!;
    expect(c).toMatchObject({ seasonYear: 2027, goal: 4, joined: true, progress: 3, done: false });
    evs.push(...workout(jan + 2 * D, "d4"));
    expect(yearChallenge(evs, jan)!.done).toBe(true);
  });

  it("counts only the latest join for the season", () => {
    const evs: AppEvent[] = [
      { type: "yearChallengeJoin", id: "j1", at: dec, seasonYear: 2027, goal: 12 },
      { type: "yearChallengeJoin", id: "j2", at: dec + D, seasonYear: 2027, goal: 4 },
    ];
    expect(yearChallenge(evs, jan)?.goal).toBe(4);
  });

  it("returns null outside the open window", () => {
    const now = new Date("2027-03-01T12:00").getTime();
    expect(yearChallenge([], now)).toBeNull();
  });

  it("counts finished seasons for achievements", () => {
    const evs: AppEvent[] = [
      { type: "yearChallengeJoin", id: "j1", at: dec, seasonYear: 2027, goal: 4 },
      ...workout(dec, "d1"),
      ...workout(dec + D, "d2"),
      ...workout(jan, "d3"),
      ...workout(jan + D, "d4"),
      { type: "yearChallengeJoin", id: "j2", at: dec + 2 * D, seasonYear: 2026, goal: 4 },
      ...workout(dec - 20 * D, "old1"),
    ];
    expect(yearChallengesFinished(evs)).toBe(1);
  });
});
