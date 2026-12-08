import { describe, expect, it } from "vitest";

import { makeSet } from "@/test/factories";

import {
  forged,
  FORGED_HOME_DAYS,
  FORGED_MIN_WORKOUTS,
  forgedHomeOpen,
  forgedSeasonOpen,
  forgedYear,
  forgedYearLabel,
  monthRibbonTone,
} from "./forged";
import { suggestedPeriod } from "./recap";
import type { SetEvent } from "./types";

function nightWorkout(year: number, month: number, day: number, id: string): SetEvent[] {
  const t = new Date(year, month, day, 22, 0).getTime();
  return [0, 1, 2].map((i) => makeSet({ at: t + i * 150_000, sessionId: id, exerciseId: "bench-press", weight: 60, reps: 8 }));
}

describe("forged", () => {
  it("opens in the Forged season and picks the calendar year to show", () => {
    expect(forgedSeasonOpen(new Date("2026-12-25T12:00").getTime())).toBe(false);
    expect(forgedSeasonOpen(new Date("2026-12-26T12:00").getTime())).toBe(true);
    expect(forgedSeasonOpen(new Date("2027-01-14T12:00").getTime())).toBe(true);
    expect(forgedSeasonOpen(new Date("2027-01-15T12:00").getTime())).toBe(false);
    expect(forgedYear(new Date("2026-12-28T12:00").getTime())).toBe(2026);
    expect(forgedYear(new Date("2027-01-10T12:00").getTime())).toBe(2026);
    expect(forgedYearLabel(2026)).toBe("2026");
  });

  it(`keeps the Today card for ${FORGED_HOME_DAYS} days from 26 December`, () => {
    expect(forgedHomeOpen(new Date("2026-12-25T12:00").getTime())).toBe(false);
    expect(forgedHomeOpen(new Date("2026-12-26T12:00").getTime())).toBe(true);
    expect(forgedHomeOpen(new Date("2027-01-01T12:00").getTime())).toBe(true);
    expect(forgedHomeOpen(new Date("2027-01-02T12:00").getTime())).toBe(false);
    expect(forgedHomeOpen(new Date("2027-01-10T12:00").getTime())).toBe(false);
    expect(forgedSeasonOpen(new Date("2027-01-10T12:00").getTime())).toBe(true);
  });

  it("tones the month ribbon from workouts and best month, not page index", () => {
    const byMonth = [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 12, 3];
    expect(monthRibbonTone(2, byMonth, 10)).toBe("active");
    expect(monthRibbonTone(10, byMonth, 10)).toBe("best");
    expect(monthRibbonTone(0, byMonth, 10)).toBe("idle");
    expect(monthRibbonTone(10, null, 10)).toBe("best");
    expect(monthRibbonTone(2, null, 10)).toBe("idle");
  });

  it("marks eligibility at five workouts and fills month grids", () => {
    const evs: SetEvent[] = [];
    for (let i = 0; i < FORGED_MIN_WORKOUTS; i++) evs.push(...nightWorkout(2026, 0, 3 + i * 7, `w${i}`));
    const now = new Date("2026-11-15T12:00").getTime();
    const f = forged(evs, 2026, now);
    expect(f.eligible).toBe(true);
    expect(f.workouts).toBe(FORGED_MIN_WORKOUTS);
    expect(f.daysByMonth[0]).toEqual([3, 10, 17, 24, 31]);
    expect(f.daysByMonth[1]).toEqual([]);
    expect(f.muscles[0]).toEqual({ muscle: "chest", sets: 15, share: 1 });
    expect(f.workoutsByMonth.reduce((a, b) => a + b, 0)).toBe(FORGED_MIN_WORKOUTS);
    expect(f.volumeByMonth[0]).toBeGreaterThan(0);
    expect(f.bestMonth).toBe(0);
  });

  it("picks nightOwl when most sessions start at night", () => {
    const evs: SetEvent[] = [];
    for (let i = 0; i < 6; i++) evs.push(...nightWorkout(2026, 5, 1 + i * 2, `n${i}`));
    const f = forged(evs, 2026, new Date("2026-11-15T12:00").getTime());
    expect(f.timeOfDay).toBe("night");
    expect(f.persona).toBe("nightOwl");
  });

  it("suggests last year's recap through 14 January", () => {
    expect(suggestedPeriod(new Date("2027-01-04T12:00").getTime())).toMatchObject({
      kind: "year",
      start: new Date(2026, 0, 1).getTime(),
    });
    expect(suggestedPeriod(new Date("2027-01-14T12:00").getTime())).toMatchObject({
      kind: "year",
      start: new Date(2026, 0, 1).getTime(),
    });
    expect(suggestedPeriod(new Date("2027-01-15T12:00").getTime()).kind).toBe("month");
  });

  it("lists improved lifts from first to last session in the year", () => {
    const jan = new Date(2026, 0, 10, 10).getTime();
    const mar = new Date(2026, 2, 10, 10).getTime();
    const evs = [
      ...[0, 1, 2].map((i) => makeSet({ at: jan + i * 60_000, sessionId: "a", exerciseId: "squat", weight: 100, reps: 5 })),
      ...[0, 1, 2].map((i) => makeSet({ at: mar + i * 60_000, sessionId: "b", exerciseId: "squat", weight: 120, reps: 5 })),
    ];
    const f = forged(evs, 2026, new Date("2026-11-15T12:00").getTime());
    expect(f.improved[0]).toMatchObject({ exerciseId: "squat", fromE1rm: expect.any(Number), toE1rm: expect.any(Number) });
    expect(f.improved[0]!.gain).toBeGreaterThan(0);
  });
});
