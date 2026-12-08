// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { makeSet } from "@/test/factories";

import {
  clearFlag,
  feedbackLine,
  goalMetNow,
  newSecrets,
  notePick,
  ordinaryDoneLine,
  pickShows,
  readFlag,
  readPick,
  restNextLine,
  secretFoundLine,
  thirtyMark,
  weekKept,
  welcomeLines,
  writeFlag,
} from "./delightPass";
import { derive } from "./derive";
import { setLanguage } from "./i18n";
import { dayPart, doneHeadline } from "./moments";
import type { NextUp } from "./nextUp";

const D = 86400_000;
const NOW = new Date("2026-11-11T18:00:00").getTime();
/** `n` workouts of three bench sets, the newest starting at `last`, one a day before it. */
function workouts(n: number, last = NOW) {
  return Array.from({ length: n }, (_, w) =>
    [0, 1, 2].map((i) => makeSet({ at: last - w * D + i * 150_000, sessionId: `w${w}`, exerciseId: "bench-press", weight: 60, reps: 8 })),
  ).flat();
}

afterEach(() => {
  setLanguage("en");
  localStorage.clear();
});

describe("weekly goal met", () => {
  it("is this workout's doing only when days were needed before it and none after, a first goal week too", () => {
    expect(goalMetNow({ needed: 1 }, { needed: 0 })).toBe(true);
    expect(goalMetNow({ needed: 0 }, { needed: 0 })).toBe(false);
    expect(goalMetNow({ needed: 2 }, { needed: 1 })).toBe(false);
  });
});

describe("feedback line", () => {
  it("says what each answer does to next time", () => {
    expect(feedbackLine(1, "Bench press")).toBe("Noted: Bench press goes up a step next time.");
    expect(feedbackLine(0, "Bench press")).toBe("Noted: Bench press carries on as planned next time.");
    expect(feedbackLine(-1, "Bench press")).toBe("Noted: Bench press eases off a step next time.");
  });
  it("follows the app's language", () => {
    setLanguage("de");
    expect(feedbackLine(1, "Bankdrücken")).toBe("Notiert: Bankdrücken geht nächstes Mal eine Stufe hoch.");
  });
});

describe("30-day marks", () => {
  it("gives days 7, 15 and 21 their own toast and leaves the rest (and day 30's finish) alone", () => {
    expect(thirtyMark(7)).toBe("dlt.c30.week1");
    expect(thirtyMark(15)).toBe("dlt.c30.half");
    expect(thirtyMark(21)).toBe("dlt.c30.week3");
    expect([1, 6, 8, 14, 29, 30].map(thirtyMark)).toEqual([null, null, null, null, null, null]);
  });
});

describe("first workout card", () => {
  it("is built from the setup answers", () => {
    expect(welcomeLines({ goal: "muscle", minutes: 45, known: false }, "Iron Works")).toEqual({
      title: "Your first workout is ready",
      body: "45 minutes at Iron Works, picked for building muscle.",
      weights: "Weights start light so we can learn yours.",
    });
    expect(welcomeLines({ goal: "strength", minutes: 60, known: true }, "Home").weights).toBe(
      "Weights start from the numbers you gave us.",
    );
  });
});

describe("week kept", () => {
  it("needs every planned day done, and a plan with days", () => {
    expect(weekKept(["done", "done"])).toBe(true);
    expect(weekKept(["done", "missed"])).toBe(false);
    expect(weekKept(["done", "today"])).toBe(false);
    expect(weekKept([])).toBe(false);
  });
});

describe("program picked", () => {
  it("greets the picked program until something is trained after the pick", () => {
    const pick = { id: "5x5", at: NOW };
    expect(pickShows(pick, "5x5", [NOW - D])).toBe(true);
    expect(pickShows(pick, "5x5", [NOW + 1000])).toBe(false);
    expect(pickShows(pick, "ppl", [])).toBe(false);
    expect(pickShows(null, "5x5", [])).toBe(false);
  });
  it("keeps the pick on the device and reads back only a well-formed one", () => {
    notePick("5x5", NOW);
    expect(readPick()).toEqual({ id: "5x5", at: NOW });
    clearFlag("program");
    expect(readPick()).toBeNull();
    writeFlag("program", "{oops");
    expect(readPick()).toBeNull();
    writeFlag("program", JSON.stringify({ id: 3 }));
    expect(readPick()).toBeNull();
    expect(readFlag("missing")).toBeNull();
  });
});

describe("Done headline on an ordinary day", () => {
  it("uses the first name and the time of day the workout started", () => {
    const stats = derive(workouts(3, new Date("2026-11-11T07:30:00").getTime()), NOW);
    expect(doneHeadline(stats, 0, "Sam Lee")).toEqual({ kind: "plain", title: "Nice work, Sam", sub: "Morning session banked." });
    expect(doneHeadline(stats, 0, "  ")).toMatchObject({ title: "Workout done", sub: "Morning session banked." });
  });
  it("leaves the first workout, count milestones and bests as they were", () => {
    expect(doneHeadline(derive(workouts(1), NOW), 0, "Sam")).toMatchObject({ kind: "first" });
    expect(doneHeadline(derive(workouts(10), NOW), 0, "Sam")).toMatchObject({ kind: "count" });
    expect(doneHeadline(derive(workouts(3), NOW), 2, "Sam")).toMatchObject({ kind: "pr" });
  });
  it("splits the day into morning, afternoon, evening and late night", () => {
    expect([4, 5, 11, 12, 17, 18, 21, 22, 23].map(dayPart)).toEqual([
      "dlt.done.night",
      "dlt.done.morning",
      "dlt.done.morning",
      "dlt.done.afternoon",
      "dlt.done.afternoon",
      "dlt.done.evening",
      "dlt.done.evening",
      "dlt.done.night",
      "dlt.done.night",
    ]);
  });
});

describe("ordinary Done line", () => {
  const thursday = new Date("2026-11-12T18:00:00").getTime();
  const base: NextUp = { at: thursday, ready: ["chest"], waiting: [], fresh: ["quads"] };
  it("prefers a fresh muscle on the next day, then a ready one, then the day alone", () => {
    expect(ordinaryDoneLine(base)).toBe("Quads ready Thursday.");
    expect(ordinaryDoneLine({ ...base, fresh: [] })).toBe("Chest ready Thursday.");
    expect(ordinaryDoneLine({ ...base, fresh: [], ready: [] })).toBe("Next up: Thursday.");
  });
  it("falls back to the time-of-day banked line when there's no next-up", () => {
    expect(ordinaryDoneLine(null, new Date("2026-11-11T07:30:00").getTime())).toBe("Morning session banked.");
    expect(ordinaryDoneLine(null)).toBeUndefined();
  });
});

describe("rest day next line", () => {
  it("names the next training day and time, or nothing when the schedule is empty", () => {
    expect(restNextLine(new Date("2026-11-12T18:00:00").getTime())).toMatch(/^Next training: Thursday at /);
    expect(restNextLine(null)).toBeNull();
  });
});

describe("secret found toast", () => {
  it("names only secret badges that unlocked", () => {
    expect(newSecrets([{ a: { secret: true, name: "Night owl" } }, { a: { secret: false, name: "Showing up" } }])).toEqual([
      "Night owl",
    ]);
    expect(newSecrets([{ a: { secret: false, name: "Showing up" } }])).toEqual([]);
    expect(secretFoundLine("Night owl")).toBe("You found a secret: Night owl");
  });
});
