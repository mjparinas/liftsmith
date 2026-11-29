import { describe, expect, it } from "vitest";

import { makeSessionStart } from "@/test/factories";

import { addDays, atTime, parts, zoned } from "./messages";
import type { AppEvent } from "./types";
import { reminderBefore, shownStart, usualOn, usualReminderTimes, usualTimes } from "./usualTime";

const TZ = "America/Toronto";
// Monday 9 November 2026, local midnight in Toronto.
const MON = zoned(2026, 11, 9, 0, 0, TZ);
const NOW = addDays(MON, 7, TZ) + 6 * 3600_000; // the next Monday, 06:00
const start = (dayOffset: number, hhmm: string, over: Partial<AppEvent> = {}) =>
  makeSessionStart({ at: atTime(addDays(MON, dayOffset, TZ), hhmm, TZ), ...(over as object) });

describe("usual training time", () => {
  it("needs three live starts before it learns anything", () => {
    expect(usualTimes([start(0, "18:30"), start(2, "18:40")], TZ, NOW).overall).toBeNull();
    expect(usualTimes([start(0, "18:30"), start(2, "18:40"), start(4, "18:20")], TZ, NOW).overall).toBe(18 * 60 + 30);
  });

  it("gives a weekday its own time once it has two starts", () => {
    const ev = [start(-7, "06:30"), start(0, "06:40"), start(2, "18:30"), start(-5, "18:20"), start(4, "18:10")];
    const u = usualTimes(ev, TZ, NOW);
    expect(u.byDay[1]).toBe(6 * 60 + 35); // Mondays: 06:30 and 06:40
    expect(u.byDay[3]).toBe(18 * 60 + 25); // Wednesdays: 18:20 and 18:30
    expect(u.byDay[5]).toBeUndefined(); // one Friday isn't a habit yet
    expect(parts(start(0, "06:40").at, TZ).wd).toBe(1);
  });

  it("leaves out workouts logged by hand and ones older than eight weeks", () => {
    const ev = [
      start(0, "07:00"),
      start(1, "07:10"),
      start(2, "07:05"),
      start(3, "00:00", { source: "manual" } as Partial<AppEvent>),
      start(-70, "20:00"),
    ];
    const u = usualTimes(ev, TZ, NOW);
    expect(u.samples).toBe(3);
    expect(u.overall).toBe(7 * 60 + 5);
  });

  it("learns nothing when start times are all over the day", () => {
    const ev = [start(0, "06:00"), start(1, "12:00"), start(2, "20:00"), start(3, "09:00")];
    expect(usualTimes(ev, TZ, NOW).overall).toBeNull();
  });

  it("reminds 30 minutes before, on a five-minute mark, inside waking hours", () => {
    expect(reminderBefore(18 * 60 + 37)).toBe("18:05");
    expect(reminderBefore(6 * 60 + 15)).toBe("06:00");
    expect(reminderBefore(22 * 60 + 30)).toBe("21:00");
    expect(shownStart(18 * 60 + 37)).toBe("18:35");
    expect(shownStart(23 * 60 + 59)).toBe("23:55");
  });

  it("fills every weekday for the planner, and nothing when the switch is off", () => {
    const ev = [start(-7, "06:30"), start(0, "06:40"), start(2, "18:30"), start(-5, "18:20"), start(4, "18:10")];
    const times = usualReminderTimes({}, ev, TZ, NOW);
    expect(times[1]).toBe("06:05");
    expect(times[3]).toBe("17:55");
    expect(times[5]).toBe(reminderBefore(usualTimes(ev, TZ, NOW).overall!));
    expect(usualOn({ messages: { push: {}, usualTime: false } })).toBe(false);
    expect(usualReminderTimes({ messages: { push: {}, usualTime: false } }, ev, TZ, NOW)).toEqual({});
  });
});
