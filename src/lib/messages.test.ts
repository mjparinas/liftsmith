import { describe, expect, it } from "vitest";

import {
  addDays,
  atTime,
  clampTime,
  dayStart,
  inQuiet,
  milestone,
  mondayIn,
  parts,
  plan,
  proState,
  record,
  weekStartIn,
  zoned,
  type PlanInput,
} from "./messages";

const TZ = "America/Toronto";
// Monday 9 November 2026, local midnight in Toronto.
const MON = zoned(2026, 11, 9, 0, 0, TZ);
const NOW_ISH = Date.UTC(2026, 10, 10, 18);
const DAY = 86_400_000;
const at = (dayOffset: number, h: number, m = 0) => atTime(addDays(MON, dayOffset, TZ), `${h}:${String(m).padStart(2, "0")}`, TZ);

function input(p: Partial<PlanInput> = {}): PlanInput {
  return {
    tz: TZ,
    days: [1, 3, 5],
    time: "18:00",
    daysPerWeek: 3,
    startedAt: addDays(MON, -60, TZ),
    lastWorkoutAt: at(-3, 18), // last Friday
    firstWorkoutAt: addDays(MON, -50, TZ),
    weekDays: 0,
    weekStart: MON,
    streakWeeks: 0,
    pro: { state: "pro" },
    kinds: {},
    ...p,
  };
}

describe("time zones", () => {
  it("finds local midnight, weekdays and wall-clock times", () => {
    expect(parts(MON, TZ)).toMatchObject({ y: 2026, m: 11, d: 9, h: 0, mi: 0, wd: 1 });
    expect(new Date(MON).toISOString()).toBe("2026-11-09T05:00:00.000Z");
    expect(dayStart(MON + 15 * 3600_000, TZ)).toBe(MON);
    expect(mondayIn(addDays(MON, 6, TZ) + 3600_000, TZ)).toBe(MON);
    expect(parts(at(0, 18), TZ).h).toBe(18);
  });

  it("steps over a daylight saving change without drifting", () => {
    // Clocks went back on 1 November 2026 in Toronto: that day is 25 hours long.
    const oct31 = zoned(2026, 10, 31, 0, 0, TZ);
    const nov1 = addDays(oct31, 1, TZ);
    const nov2 = addDays(nov1, 1, TZ);
    expect(nov2 - nov1).toBe(25 * 3600_000);
    expect(parts(nov2, TZ)).toMatchObject({ d: 2, h: 0 });
  });

  it("keeps reminder times inside waking hours", () => {
    expect(clampTime("05:30")).toBe("06:00");
    expect(clampTime("21:30")).toBe("21:00");
    expect(clampTime("7:05")).toBe("07:05");
    expect(clampTime("nonsense")).toBe("18:00");
    expect(inQuiet(at(0, 22), TZ)).toBe(true);
    expect(inQuiet(at(0, 7), TZ)).toBe(true);
    expect(inQuiet(at(0, 9), TZ)).toBe(false);
  });
});

describe("push plan", () => {
  it("reminds on each training day at the lifter's time", () => {
    const msgs = plan(input({ lastWorkoutAt: at(0, 7) }), MON + 60_000, addDays(MON, 7, TZ), "push");
    const reminders = msgs.filter((m) => m.kind === "reminder");
    expect(reminders.map((m) => parts(m.at, TZ).wd)).toEqual([3, 5]); // trained Monday already
    expect(reminders.every((m) => parts(m.at, TZ).h === 18)).toBe(true);
    expect(reminders[0].title).toMatch(/Today's (workout is ready|session is waiting)|Your workout is lined up/);
  });

  it("uses a weekday's learned time ahead of the picked one, and a locked-in session ahead of both", () => {
    const dayTimes = { 3: "07:30", 5: "17:25" };
    const msgs = plan(input({ lastWorkoutAt: at(0, 7), dayTimes }), MON + 60_000, addDays(MON, 7, TZ), "push");
    const times = msgs.filter((m) => m.kind === "reminder").map((m) => [parts(m.at, TZ).wd, parts(m.at, TZ).h, parts(m.at, TZ).mi]);
    expect(times).toEqual([
      [3, 7, 30],
      [5, 17, 25],
    ]);
    const commit = { at: at(2, 12), setAt: at(0, 8) };
    const locked = plan(input({ lastWorkoutAt: at(0, 7), dayTimes, commit }), MON + 60_000, addDays(MON, 7, TZ), "push");
    expect(locked.find((m) => parts(m.at, TZ).wd === 3)?.at).toBe(commit.at);
  });

  it("keeps a learned time inside waking hours", () => {
    const msgs = plan(input({ lastWorkoutAt: at(0, 7), dayTimes: { 3: "04:00" } }), MON + 60_000, addDays(MON, 4, TZ), "push");
    expect(parts(msgs.find((m) => m.kind === "reminder")!.at, TZ).h).toBe(6);
  });

  it("skips today's reminder once there's a workout today", () => {
    const today = plan(input({ lastWorkoutAt: at(0, 9) }), at(0, 10), addDays(MON, 1, TZ), "push");
    expect(today).toEqual([]);
    const notYet = plan(input(), at(0, 10), addDays(MON, 1, TZ), "push");
    expect(notYet.map((m) => m.kind)).toEqual(["reminder"]);
  });

  it("asks for the first workout differently", () => {
    const msgs = plan(
      input({ lastWorkoutAt: undefined, firstWorkoutAt: undefined, startedAt: MON - 3600_000 }),
      MON,
      addDays(MON, 1, TZ),
      "push",
    );
    expect(msgs[0].title).toMatch(/Your first (workout|session) is ready|Time for your first workout/);
  });

  it("nudges the morning after a missed training day, unless that day is a training day too", () => {
    // Trained Monday, missed Wednesday: Thursday 09:00 nudge. Friday is a training day, so its reminder instead.
    const msgs = plan(input({ lastWorkoutAt: at(0, 18), weekDays: 1 }), at(0, 19), addDays(MON, 6, TZ), "push");
    const missed = msgs.filter((m) => m.kind === "missed");
    expect(missed).toHaveLength(1);
    expect(parts(missed[0].at, TZ)).toMatchObject({ wd: 4, h: 9 });
    expect(msgs.filter((m) => m.kind === "reminder").map((m) => parts(m.at, TZ).wd)).toEqual([3, 5]);
  });

  it("checks in after 7, 14, 21 and 30 quiet days, then stops, with a win-back from two weeks", () => {
    const last = at(-40, 18);
    const msgs = plan(input({ lastWorkoutAt: last, days: [] }), last + 60_000, addDays(MON, 0, TZ), "push");
    expect(msgs.map((m) => Math.round((dayStart(m.at, TZ) - dayStart(last, TZ)) / DAY))).toEqual([7, 14, 21, 30]);
    expect(msgs[0].title).toMatch(/Ready when you are|Whenever you're free|Your plan is ready/);
    expect(msgs[1].title).toMatch(/Your plan is still here|Your plan is waiting|Easy first session is ready/);
    expect(msgs[2].body).toMatch(/21 days/);
  });

  it("warns when the week's goal needs every day left, and only with a streak to keep", () => {
    // Goal 3, none yet, Friday morning: three days left, three needed.
    const fri = addDays(MON, 4, TZ);
    const base = input({ days: [], weekDays: 0, streakWeeks: 5, lastWorkoutAt: at(-3, 18) });
    const msgs = plan(base, fri, addDays(MON, 7, TZ), "push");
    const streak = msgs.filter((m) => m.kind === "streak");
    expect(streak.length).toBeGreaterThanOrEqual(1);
    expect(streak[0].body).toMatch(/3 (workouts|sessions) left this week/);
    expect(streak[0].body).toContain("5-week");
    expect(parts(streak[0].at, TZ)).toMatchObject({ wd: 5, h: 9 });
    expect(streak[0].streak).toEqual({ weeks: 5, done: 0, goal: 3 });
    expect(plan({ ...base, streakWeeks: 0 }, fri, addDays(MON, 7, TZ), "push").filter((m) => m.kind === "streak")).toEqual([]);
    // With plenty of days left there's nothing to say.
    expect(plan(base, MON, addDays(MON, 3, TZ), "push").filter((m) => m.kind === "streak")).toEqual([]);
  });

  it("counts the extra day while earning last week back (Earn the week back)", () => {
    // Saturday, two this week, goal 3: normally one more; earning last week back needs two, one for each day left.
    const sat = addDays(MON, 5, TZ);
    const base = input({ days: [], weekDays: 2, streakWeeks: 4, lastWorkoutAt: at(3, 18), earnBack: true });
    const streak = plan(base, sat, addDays(MON, 7, TZ), "push").filter((m) => m.kind === "streak");
    expect(streak[0].body).toContain("2 workouts left this week to keep your 4-week streak");
    expect(streak[0].streak).toEqual({ weeks: 4, done: 2, goal: 4 });
    // Without it, one more on Saturday isn't every day left, so there's no warning yet.
    expect(plan({ ...base, earnBack: undefined }, sat, addDays(MON, 6, TZ), "push").filter((m) => m.kind === "streak")).toEqual([]);
  });

  it("folds the streak warning into a training day's reminder", () => {
    const sun = addDays(MON, 6, TZ);
    const msgs = plan(input({ days: [0], weekDays: 2, streakWeeks: 1 }), sun, addDays(MON, 7, TZ), "push");
    expect(msgs).toHaveLength(1);
    expect(msgs[0].kind).toBe("reminder");
    expect(msgs[0].body).toMatch(/One (workout|session) today keeps your 1-week streak|Train once today and your 1-week streak/);
  });

  it("puts Just 1 lift on streak warnings and comebacks, never on a plain reminder or by email", () => {
    // A streak warning on its own, and folded into a training day's reminder.
    const fri = addDays(MON, 4, TZ);
    const warn = plan(input({ days: [], weekDays: 0, streakWeeks: 5 }), fri, addDays(MON, 7, TZ), "push");
    expect(warn.filter((m) => m.kind === "streak").every((m) => m.quick)).toBe(true);
    const sun = addDays(MON, 6, TZ);
    expect(plan(input({ days: [0], weekDays: 2, streakWeeks: 1 }), sun, addDays(MON, 7, TZ), "push")[0]).toMatchObject({
      kind: "reminder",
      quick: true,
    });
    // An ordinary training-day reminder and the missed-day nudge stay plain.
    const week = plan(input({ lastWorkoutAt: at(0, 18), weekDays: 1 }), at(0, 19), addDays(MON, 6, TZ), "push");
    expect(week.some((m) => m.quick)).toBe(false);
    // Comebacks after a week or more get it; the first workout's check-ins don't.
    const last = at(-40, 18);
    const back = plan(input({ lastWorkoutAt: last, days: [] }), last + 60_000, MON, "push");
    expect(back.length).toBe(4);
    expect(back.every((m) => m.quick)).toBe(true);
    const never = plan(
      input({ lastWorkoutAt: undefined, firstWorkoutAt: undefined, startedAt: addDays(MON, -1, TZ), days: [] }),
      MON,
      addDays(MON, 31, TZ),
      "push",
    );
    expect(never.some((m) => m.kind === "missed")).toBe(true);
    expect(never.some((m) => m.quick)).toBe(false);
    // Email has no buttons.
    expect(plan(input({ lastWorkoutAt: last, days: [] }), last + 60_000, MON, "email").some((m) => m.quick)).toBe(false);
  });

  it("sends at most one message a day", () => {
    const msgs = plan(input({ lastWorkoutAt: at(-40, 18), streakWeeks: 3 }), addDays(MON, -40, TZ), addDays(MON, 14, TZ), "push");
    const days = msgs.map((m) => dayStart(m.at, TZ));
    expect(new Set(days).size).toBe(days.length);
  });

  it("honours each switch", () => {
    const off = plan(input({ kinds: { reminder: false } }), MON, addDays(MON, 7, TZ), "push");
    expect(off.some((m) => m.kind === "reminder")).toBe(false);
  });

  it("keeps Pro offers off by default and rare when on", () => {
    const free = input({ pro: { state: "free", since: MON }, days: [] });
    expect(plan(free, MON, addDays(MON, 70, TZ), "push").filter((m) => m.kind === "pro")).toEqual([]);
    const on = plan({ ...free, kinds: { pro: true } }, MON, addDays(MON, 70, TZ), "push").filter((m) => m.kind === "pro");
    expect(on.map((m) => Math.round((dayStart(m.at, TZ) - MON) / DAY))).toEqual([3, 17, 31, 59]);
    expect(on.every((m) => !inQuiet(m.at, TZ))).toBe(true);
  });

  it("reminds two days before a trial ends", () => {
    // Its own kind, on by default, so it comes even with Pro offers off.
    const trial = input({ pro: { state: "trial", endsAt: at(10, 15) }, days: [] });
    const msgs = plan(trial, MON, addDays(MON, 14, TZ), "push").filter((m) => m.kind === "trial");
    expect(msgs).toHaveLength(1);
    expect(Math.round((dayStart(msgs[0].at, TZ) - MON) / DAY)).toBe(8);
    expect(msgs[0].body).toMatch(/free plan/);
    expect(msgs[0].body).toMatch(/no countdowns|no pressure|nothing changes/i);
  });

  it("sends one paid-Pro comeback email the day after lapse when Pro offers are on", () => {
    const since = MON;
    const free = input({
      pro: { state: "free", since, lapsedPaid: true },
      days: [],
      kinds: { pro: true },
    });
    const day1 = addDays(since, 1, TZ);
    const msgs = plan(free, day1, addDays(day1, 1, TZ), "email").filter((m) => m.kind === "proComeback");
    expect(msgs).toHaveLength(1);
    expect(msgs[0].title).toMatch(/sorry to see you go/i);
    expect(msgs[0].key).toContain(":paid");
    // Trial lapse alone does not get it.
    const trialEnd = plan(
      { ...free, pro: { state: "free", since, lapsedPaid: false }, kinds: { pro: true } },
      day1,
      addDays(day1, 1, TZ),
      "email",
    ).filter((m) => m.kind === "proComeback");
    expect(trialEnd).toEqual([]);
    // Off when Pro offers are off.
    expect(plan({ ...free, kinds: { pro: false } }, day1, addDays(day1, 1, TZ), "email").filter((m) => m.kind === "proComeback")).toEqual(
      [],
    );
  });
});

describe("recaps, bests and the first workout (email)", () => {
  const sun = addDays(MON, 6, TZ);
  const week = { start: MON, workouts: 3, sets: 54, volumeKg: 12_300, prs: 2, minutes: 150 };

  it("sends the week on Sunday evening, keyed by its numbers so a later workout replaces it", () => {
    const msgs = plan(input({ week, weekDays: 3 }), addDays(MON, 5, TZ), addDays(MON, 7, TZ), "email").filter((m) => m.kind === "recap");
    expect(msgs).toHaveLength(1);
    expect(msgs[0].at).toBe(atTime(sun, "19:00", TZ));
    expect(msgs[0].title).toBe("Your week in training");
    expect(msgs[0].body).toBe("3 workouts, 54 sets and 12,300 kg lifted. Plus 2 new personal bests.");
    expect(msgs[0].key).toBe("recap:2026-11-15:3-54-2");
    const lb = plan(input({ week, unit: "lb" }), addDays(MON, 5, TZ), addDays(MON, 7, TZ), "email").find((m) => m.kind === "recap");
    expect(lb?.body).toContain("27,117 lb");
    // Nothing for a week with no workouts, or with numbers from another week, and never by push.
    expect(plan(input({ week: { ...week, workouts: 0 } }), sun, addDays(MON, 7, TZ), "email").some((m) => m.kind === "recap")).toBe(false);
    expect(
      plan(input({ week: { ...week, start: addDays(MON, -7, TZ) } }), sun, addDays(MON, 7, TZ), "email").some((m) => m.kind === "recap"),
    ).toBe(false);
    expect(plan(input({ week }), sun, addDays(MON, 7, TZ), "push").some((m) => m.kind === "recap")).toBe(false);
  });

  it("counts this week's workouts when Sunday weeks arrive without firstDay", () => {
    // The email subscription used to drop firstDay, so the server planned Monday weeks and treated
    // a Sunday week start as another week: a Friday warning then said 0 of 3 after two workouts.
    const sunStart = addDays(MON, -1, TZ);
    const fri = addDays(MON, 4, TZ);
    const sunday = input({
      days: [],
      weekStart: sunStart,
      weekDays: 2,
      streakWeeks: 1,
      lastWorkoutAt: at(2, 18),
    });
    const friday = plan(sunday, fri, addDays(MON, 5, TZ), "email").filter((m) => m.kind === "streak");
    expect(friday).toEqual([]);
    const sat = addDays(MON, 5, TZ);
    const saturday = plan(sunday, sat, addDays(MON, 6, TZ), "email").filter((m) => m.kind === "streak");
    expect(saturday).toHaveLength(1);
    expect(saturday[0]!.streak).toEqual({ weeks: 1, done: 2, goal: 3 });
    expect(saturday[0]!.body).toContain("1-week streak");
    // An explicit Monday keeps Monday weeks, even if that comparison would otherwise look stale.
    const monday = plan(
      input({ days: [], weekDays: 2, streakWeeks: 1, lastWorkoutAt: at(2, 18), firstDay: 1 }),
      fri,
      addDays(MON, 5, TZ),
      "email",
    );
    expect(monday.filter((m) => m.kind === "streak")).toEqual([]);
  });

  it("never turns a stale or half-updated plan into 0 of 3 workouts done this week", () => {
    // Last week's numbers on a Friday used to become "0 of 3" even after the lifter had trained.
    const fri = addDays(MON, 4, TZ);
    const stale = input({
      days: [],
      weekStart: addDays(MON, -7, TZ),
      weekDays: 3,
      streakWeeks: 1,
      lastWorkoutAt: at(-3, 18),
    });
    expect(plan(stale, fri, addDays(MON, 5, TZ), "email").filter((m) => m.kind === "streak")).toEqual([]);
    // weekDays left at 0 while lastWorkoutAt is already this week: still not "0 of 3".
    const half = input({ days: [], weekDays: 0, streakWeeks: 1, lastWorkoutAt: at(2, 18) });
    expect(plan(half, fri, addDays(MON, 5, TZ), "email").filter((m) => m.kind === "streak")).toEqual([]);
  });

  it("follows a Sunday first day of the week: the recap goes on Saturday and the weekly email on Sunday", () => {
    // Number audit (2026-11-15): emails counted Monday weeks while the app counted the lifter's own.
    const sunStart = addDays(MON, -1, TZ);
    expect(weekStartIn(addDays(MON, 3, TZ) + 3_600_000, TZ, 0)).toBe(sunStart);
    const sunWeek = { ...week, start: sunStart };
    const msgs = plan(input({ week: sunWeek, weekStart: sunStart, firstDay: 0 }), addDays(MON, 3, TZ), addDays(MON, 7, TZ), "email");
    const recap = msgs.filter((m) => m.kind === "recap");
    expect(recap).toHaveLength(1);
    expect(recap[0]!.at).toBe(atTime(addDays(MON, 5, TZ), "19:00", TZ)); // Saturday
    const weekly = msgs.filter((m) => m.kind === "reminder");
    expect(weekly.map((m) => m.at)).toEqual([atTime(sun, "08:00", TZ)]); // Sunday morning, the start of the next week
  });

  it("sends last month on the 1st, ready to share", () => {
    const dec1 = zoned(2026, 12, 1, 0, 0, TZ);
    const lastMonth = { start: zoned(2026, 11, 1, 0, 0, TZ), workouts: 12, sets: 200, volumeKg: 50_000, prs: 0, minutes: 600 };
    const m = plan(input({ lastMonth, lastWorkoutAt: dec1 - 3600_000 }), dec1, addDays(dec1, 1, TZ), "email").find(
      (x) => x.kind === "recap",
    );
    expect(m?.title).toBe("Your November recap");
    expect(m?.route).toBe("recap");
    expect(m?.body).toBe("12 workouts, 200 sets and 50,000 kg lifted. Your recap card is ready to share in the app.");
  });

  it("sends Forged on 27 December when the year had enough workouts", () => {
    const dec27 = zoned(2026, 12, 27, 0, 0, TZ);
    const lastYear = { start: zoned(2026, 1, 1, 0, 0, TZ), workouts: 8, sets: 100, volumeKg: 40_000, prs: 2, minutes: 400 };
    const email = plan(input({ lastYear, lastWorkoutAt: dec27 - DAY }), dec27, addDays(dec27, 1, TZ), "email").find(
      (x) => x.key.startsWith("recap:") && x.key.includes(":forged"),
    );
    expect(email?.title).toBe("Forged 2026 is ready");
    expect(email?.route).toBe("forged/2026");
    const push = plan(input({ lastYear, lastWorkoutAt: dec27 - DAY }), dec27, addDays(dec27, 1, TZ), "push").find((x) =>
      x.key.includes(":forged"),
    );
    expect(push?.route).toBe("forged/2026");
    const thin = plan(
      input({ lastYear: { ...lastYear, workouts: 4 }, lastWorkoutAt: dec27 - DAY }),
      dec27,
      addDays(dec27, 1, TZ),
      "email",
    ).some((x) => x.key.includes(":forged"));
    expect(thin).toBe(false);
  });

  it("names the first workout in the reminder before there is one", () => {
    const fresh = input({
      lastWorkoutAt: undefined,
      firstWorkoutAt: undefined,
      startedAt: at(-7, 9),
      days: [],
      next: { names: ["Squat", "Row"], minutes: 40 },
    });
    const m = plan(fresh, MON, addDays(MON, 1, TZ), "email").find((x) => x.kind === "missed");
    expect(m?.body).toBe(
      "Your first workout is planned: Squat and Row, about 40 minutes. Open the app, tap Start, and it walks you through every set.",
    );
  });

  it("celebrates a new best once, the day it's set", () => {
    const best = { at: NOW_ISH, name: "Bench press", weightKg: 100, reps: 5 };
    expect(record(null, { best }, NOW_ISH + 3600_000)).toMatchObject({ key: `records:${NOW_ISH}`, title: "New best: Bench press" });
    expect(record(null, { best, unit: "lb" }, NOW_ISH)?.body).toContain("220.46 lb for 5"); // as the app shows it (unitMath.ts)
    expect(record({ best }, { best }, NOW_ISH + 3600_000)).toBeNull();
    expect(record(null, { best }, NOW_ISH + 2 * DAY)).toBeNull();
  });
});

describe("email plan", () => {
  it("sends the week on Monday morning instead of a reminder each day", () => {
    const msgs = plan(input({ weekStart: addDays(MON, -7, TZ), weekDays: 2 }), addDays(MON, -1, TZ), addDays(MON, 6, TZ), "email");
    const reminders = msgs.filter((m) => m.kind === "reminder");
    expect(reminders).toHaveLength(1);
    expect(parts(reminders[0].at, TZ)).toMatchObject({ wd: 1, h: 8 });
    expect(reminders[0].body).toBe(
      "This week: Monday, Wednesday, Friday at 18:00. Last week you trained 2 days of 3. Each workout is planned when you open the app.",
    );
  });

  it("only nudges after two missed training days in a row", () => {
    // Trained last Friday. Monday and Wednesday missed: Thursday morning.
    const msgs = plan(input(), MON, addDays(MON, 7, TZ), "email").filter((m) => m.kind === "missed");
    expect(msgs.map((m) => [parts(m.at, TZ).wd, m.title])).toEqual([
      [4, "Two training days slipped by"],
      [5, "Ready when you are"], // a week since last Friday
    ]);
    expect(parts(msgs[0].at, TZ).h).toBe(8);
  });

  it("never offers milestones by push", () => {
    expect(plan(input(), MON, addDays(MON, 30, TZ), "push").some((m) => m.kind === "milestone")).toBe(false);
  });
});

describe("milestones", () => {
  it("congratulates the first workout once, soon after it", () => {
    const now = at(0, 19);
    expect(milestone({ streakWeeks: 0 }, { firstWorkoutAt: at(0, 18), streakWeeks: 0 }, now)?.key).toBe("milestone:first");
    expect(milestone({ firstWorkoutAt: at(0, 18), streakWeeks: 0 }, { firstWorkoutAt: at(0, 18), streakWeeks: 0 }, now)).toBeNull();
    expect(milestone(null, { firstWorkoutAt: at(-10, 18), streakWeeks: 0 }, now)).toBeNull();
  });

  it("marks streaks of 4, 8, 12, 26 and 52 weeks as they're reached", () => {
    expect(milestone({ firstWorkoutAt: 1, streakWeeks: 3 }, { firstWorkoutAt: 1, streakWeeks: 4 }, MON)?.title).toBe("4 weeks in a row");
    expect(milestone({ firstWorkoutAt: 1, streakWeeks: 4 }, { firstWorkoutAt: 1, streakWeeks: 5 }, MON)).toBeNull();
    expect(milestone({ firstWorkoutAt: 1, streakWeeks: 25 }, { firstWorkoutAt: 1, streakWeeks: 26 }, MON)?.key).toBe("milestone:streak26");
  });
});

describe("Pro state", () => {
  it("treats everyone as Pro until billing is live", () => {
    expect(proState({ declinedAt: MON }, MON)).toEqual({ state: "pro" });
  });

  it("reads trials and declines once billing is live", () => {
    expect(proState({ trialStartedAt: MON, trialDays: 14 }, MON + DAY, true)).toEqual({ state: "trial", endsAt: MON + 14 * DAY });
    expect(proState({ trialStartedAt: MON, trialDays: 14 }, MON + 20 * DAY, true)).toEqual({ state: "free", since: MON + 14 * DAY });
    expect(proState({ declinedAt: MON }, MON, true)).toEqual({ state: "free", since: MON });
    expect(proState({ declinedAt: MON, subscribed: true }, MON, true)).toEqual({ state: "pro" });
    expect(proState(undefined, MON, true)).toEqual({ state: "pro" });
  });
});

describe("language", () => {
  it("writes each message in the lifter's language, English when none is given", () => {
    const from = MON,
      to = addDays(MON, 1, TZ);
    expect(plan(input(), from, to, "push")[0]!.title).toMatch(/Today's (workout is ready|session is waiting)|Your workout is lined up/);
    expect(plan(input({ lang: "es" }), from, to, "push")[0]!.title).toMatch(/entrenamiento de hoy/i);
    const week = plan(input({ lang: "fr", weekStart: addDays(MON, -7, TZ), weekDays: 1 }), from, to, "email")[0]!;
    expect(week.title).toBe("Votre semaine d’entraînement");
    expect(week.body).toContain("lundi, mercredi, vendredi à 18:00");
    expect(week.body).toContain("1 jour sur 3");
    expect(milestone(null, { firstWorkoutAt: MON, streakWeeks: 0, lang: "es" }, MON + 1000)!.title).toBe("Tu primer entrenamiento, hecho");
  });
});

describe("rehab reminders (2026-11-15)", () => {
  // Training Mon, Wed, Fri; the planner runs from Monday morning. Only the workout reminder and rehab are on.
  const only = { kinds: { missed: false, streak: false } };
  const rehabOn = (r: NonNullable<PlanInput["rehab"]>) => plan(input({ ...only, rehab: r }), at(0, 7), addDays(MON, 7, TZ), "push");

  it("goes out on days without a workout reminder, at the workout time, while it's due", () => {
    const msgs = rehabOn({ name: "Knee rehab", times: [] }).filter((m) => m.kind === "rehab");
    // Never done: due every non-training day (Tue, Thu, Sat, Sun) the plan can't see done.
    expect(msgs.map((m) => parts(m.at, TZ).wd)).toEqual([2, 4, 6, 0]);
    expect(msgs[0]).toMatchObject({ route: "today" });
    expect(msgs[0]!.title).toMatch(/Time for Knee rehab|Knee rehab is due/);
    expect(msgs[0]!.body).toMatch(/physio's exercises (are due|are ready) today|rehab work/);
    expect(parts(msgs[0]!.at, TZ).h).toBe(18);
  });

  it("follows the times a week and what was done", () => {
    // Asked for twice a week; done Saturday and Sunday before: the week is full until the first falls out.
    const msgs = rehabOn({ name: "Knee rehab", perWeek: 2, times: [at(-2, 10), at(-1, 10)] }).filter((m) => m.kind === "rehab");
    expect(msgs.map((m) => parts(m.at, TZ).wd)).toEqual([6, 0]);
    expect(msgs[0]!.body).toContain("1 of 2 in the last 7 days");
    // Done today (Tuesday): nothing on Tuesday.
    const tue = plan(input({ ...only, rehab: { name: "R", times: [at(1, 8)] } }), at(1, 9), addDays(MON, 2, TZ), "push");
    expect(tue.filter((m) => m.kind === "rehab")).toEqual([]);
  });

  it("is push only, can be switched off and gives way to the workout reminder", () => {
    expect(plan(input({ rehab: { name: "R", times: [] } }), at(0, 7), addDays(MON, 7, TZ), "email").some((m) => m.kind === "rehab")).toBe(
      false,
    );
    expect(
      rehabOn({ name: "R", times: [] })
        .filter((m) => parts(m.at, TZ).wd === 1)
        .map((m) => m.kind),
    ).toEqual(["reminder"]);
    const off = plan(input({ kinds: { rehab: false }, rehab: { name: "R", times: [] } }), at(0, 7), addDays(MON, 7, TZ), "push");
    expect(off.some((m) => m.kind === "rehab")).toBe(false);
  });
});

describe("training seasons (2026-11-18)", () => {
  // A ten-week season that starts next Monday (16 November); its finale week starts 18 January, it ends 25 January.
  const season = {
    title: "Season 1: Ember",
    weeks: 10,
    start: addDays(MON, 7, TZ),
    finale: addDays(MON, 70, TZ),
    end: addDays(MON, 77, TZ),
    tier: 7,
  };
  const only = { kinds: { reminder: false, missed: false, streak: false, recap: false }, season };
  const on = (from: number, days: number, channel: "push" | "email" = "push") =>
    plan(input(only), from, addDays(from, days, TZ), channel).filter((m) => m.kind === "season");

  it("says when a season starts, when its finale week begins and three days before it ends", () => {
    const start = on(addDays(MON, 7, TZ), 1);
    expect(start).toMatchObject([{ route: "season" }]);
    expect(start[0]!.title).toMatch(/Season 1: Ember (starts|begins) today|Welcome to Season 1: Ember/);
    expect(start[0]!.body).toContain("10 weeks");
    expect(parts(start[0]!.at, TZ).h).toBe(9);
    const finale = on(addDays(MON, 70, TZ), 1)[0]!;
    expect(finale.title).toMatch(/Finale week.*Season 1: Ember|Season 1: Ember: double points/);
    expect(finale.body).toMatch(/tier 7/i);
    const ending = on(addDays(MON, 71, TZ), 6);
    expect(ending.map((m) => dayStart(m.at, TZ))).toEqual([addDays(MON, 74, TZ)]);
    expect(ending[0]!.title).toMatch(/(3|Three) days left in Season 1: Ember|Season 1: Ember ends in 3 days/);
    // Nothing on the other days.
    expect(on(addDays(MON, 8, TZ), 60)).toEqual([]);
  });

  it("goes by email too, at 08:00, and can be switched off", () => {
    expect(parts(on(addDays(MON, 70, TZ), 1, "email")[0]!.at, TZ).h).toBe(8);
    const off = plan(input({ ...only, kinds: { ...only.kinds, season: false } }), addDays(MON, 7, TZ), addDays(MON, 8, TZ), "push");
    expect(off).toEqual([]);
    expect(plan(input({ kinds: only.kinds }), addDays(MON, 7, TZ), addDays(MON, 8, TZ), "push")).toEqual([]);
  });

  it("rides along in the reminder on a day that has one, so it isn't lost to the one-a-day rule", () => {
    // The season starts on a Monday, a training day, and the weekly email's day.
    const push = plan(input({ season }), addDays(MON, 7, TZ), addDays(MON, 8, TZ), "push");
    expect(push.map((m) => m.kind)).toEqual(["reminder"]);
    expect(push[0]!.body).toMatch(/Season 1: Ember (starts|begins) today|Welcome to Season 1: Ember/);
    expect(push[0]!.body).toContain("10 weeks");
    const email = plan(input({ season }), addDays(MON, 7, TZ), addDays(MON, 8, TZ), "email");
    expect(email.map((m) => m.kind)).toEqual(["reminder"]);
    // Email keeps the base line (no rotating variants).
    expect(email[0]!.body).toContain("Season 1: Ember starts today.");
  });
});
