import { describe, expect, it } from "vitest";

import { nextLiftTitle, PREVIEW_POINTS, previewLine, readyToday, recapNext, streakRecord } from "./progressDelight";
import { MUSCLES, type Muscle } from "./types";

const streak = (over: Partial<Parameters<typeof streakRecord>[0]>) => ({
  weeks: 3,
  best: 3,
  needed: 0,
  atRisk: false,
  earnBack: false,
  ...over,
});

describe("the streak against the longest", () => {
  it("calls a streak at its longest the longest yet, from two weeks", () => {
    expect(streakRecord(streak({}))).toEqual({ kind: "record" });
    expect(streakRecord(streak({ weeks: 1, best: 1 }))).toBeNull();
    expect(streakRecord(streak({ weeks: 2, best: 5 }))).toBeNull();
  });

  it("says meeting this week's goal sets a new longest, when it would", () => {
    expect(streakRecord(streak({ needed: 2 }))).toEqual({ kind: "beat", weeks: 4 });
    expect(streakRecord(streak({ needed: 2, best: 6 }))).toBeNull();
    expect(streakRecord(streak({ needed: 1, atRisk: true }))).toBeNull();
    expect(streakRecord(streak({ needed: 1, earnBack: true }))).toBeNull();
    expect(streakRecord(streak({ weeks: 0, best: 0, needed: 3 }))).toBeNull();
  });
});

describe("the title the next mastery star unlocks", () => {
  it("names the lift titles at stars 2, 3 and 4, and nothing for star 1 or past 4", () => {
    expect(nextLiftTitle(0)).toBeNull();
    expect(nextLiftTitle(1)).toBe("title-devotee");
    expect(nextLiftTitle(2)).toBe("title-specialist");
    expect(nextLiftTitle(3)).toBe("title-master");
    expect(nextLiftTitle(4)).toBeNull();
  });
});

describe("the locked recovery teaser", () => {
  it("counts the muscles ready to train, never more", () => {
    const rec = Object.fromEntries(MUSCLES.map((m) => [m, 100])) as Record<Muscle, number>;
    expect(readyToday(rec)).toBe(MUSCLES.length);
    rec[MUSCLES[0]!] = 10;
    rec[MUSCLES[1]!] = 10;
    expect(readyToday(rec)).toBe(MUSCLES.length - 2);
  });
});

describe("the recap's next step", () => {
  it("names the lifter's own day and time, the day alone, or a keep-going line", () => {
    expect(recapNext({ favouriteDay: "Tuesday", timeOfDay: "evening" })).toBe("Your time: Tuesday evenings.");
    expect(recapNext({ favouriteDay: "Tuesday", timeOfDay: null })).toBe("Your day: Tuesday.");
    expect(recapNext({ favouriteDay: null, timeOfDay: "early" })).toBe("Keep it going next week.");
  });
});

describe("the Pro preview from the lifter's own numbers", () => {
  it("needs three numbers, and draws higher numbers higher up", () => {
    expect(previewLine([100, 105])).toBeNull();
    expect(previewLine([0, 0, 0])).toBeNull();
    const p = previewLine([100, 105, 110])!;
    expect(p.d.startsWith("M0.0,62.0")).toBe(true);
    expect(p.endY).toBe(14);
  });

  it("keeps the newest sessions and draws a flat line through the middle", () => {
    const p = previewLine(Array.from({ length: PREVIEW_POINTS + 5 }, () => 50))!;
    expect(p.d.split(" ")).toHaveLength(PREVIEW_POINTS);
    expect(p.endY).toBe(38);
  });
});
