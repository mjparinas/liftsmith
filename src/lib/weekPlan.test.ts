import { describe, expect, it } from "vitest";

import { addDays, atTime, plan, zoned, type PlanInput } from "./messages";
import type { Profile, WeekPlan } from "./types";
import {
  addLocalDays,
  atLocal,
  currentPlan,
  defaultWeek,
  draftPlan,
  hhmm,
  nextPlanned,
  offerPlan,
  planDays,
  planFit,
  planFor,
  plannedToday,
  planReminders,
  rekeyPlans,
  savePlan,
  stepTime,
  toggleDay,
  weekOf,
} from "./weekPlan";

// Monday 9 November 2026, local midnight on the test machine's clock.
const MON = new Date(2026, 10, 9).getTime();
const at = (day: number, time: string) => atLocal(addLocalDays(MON, day), time);
const base = { calendar: { days: [1, 3, 5], time: "18:00", write: false, read: false }, daysPerWeek: 3, activeGymId: "g1" } as Pick<
  Profile,
  "calendar" | "daysPerWeek" | "activeGymId" | "weekPlans" | "training"
>;
const weekPlan = (week: number, days: number[], time = "07:30"): WeekPlan => ({
  week,
  days: days.map((d) => ({ at: atLocal(addLocalDays(week, d), time), gymId: "g2", gym: "Iron Works" })),
  setAt: MON - 86_400_000,
});

describe("weeks", () => {
  it("starts on Monday or Sunday by the lifter's setting", () => {
    expect(weekOf(at(3, "12:00"), 1)).toBe(MON);
    expect(weekOf(at(3, "12:00"), 0)).toBe(addLocalDays(MON, -1));
    expect(weekOf(at(6, "23:00"), 1)).toBe(MON);
  });

  it("opens on next week only on the last day of this one", () => {
    expect(defaultWeek(at(5, "12:00"), 1)).toBe(MON);
    expect(defaultWeek(at(6, "12:00"), 1)).toBe(addLocalDays(MON, 7));
  });
});

describe("times", () => {
  it("steps by 15 minutes and stays between 06:00 and 21:00", () => {
    expect(hhmm(stepTime(at(0, "18:00"), 1))).toBe("18:15");
    expect(hhmm(stepTime(at(0, "18:00"), -2))).toBe("17:30");
    expect(stepTime(at(0, "21:00"), 1)).toBe(at(0, "21:00"));
    expect(stepTime(at(0, "06:00"), -1)).toBe(at(0, "06:00"));
    expect(hhmm(atLocal(MON, "04:00"))).toBe("06:00");
  });
});

describe("draftPlan", () => {
  it("fills in the training days and time at the lifter's gym, without days already gone", () => {
    const d = draftPlan(base, MON, at(2, "10:00"), () => "Home");
    expect(d.from).toBe("days");
    expect(d.plan.days.map((x) => x.at)).toEqual([at(2, "18:00"), at(4, "18:00")]);
    expect(d.plan.days[0]).toMatchObject({ gymId: "g1", gym: "Home" });
  });

  it("moves last week's plan on a week, times and gyms kept", () => {
    const last = weekPlan(addLocalDays(MON, -7), [1, 3]);
    const d = draftPlan({ ...base, weekPlans: [last] }, MON, at(0, "08:00"));
    expect(d.from).toBe("last");
    expect(d.plan.days).toEqual([
      { at: at(1, "07:30"), gymId: "g2", gym: "Iron Works" },
      { at: at(3, "07:30"), gymId: "g2", gym: "Iron Works" },
    ]);
  });

  it("starts from the week's saved plan", () => {
    const saved = weekPlan(MON, [0, 2, 4]);
    expect(draftPlan({ ...base, weekPlans: [saved] }, MON, at(0, "06:00")).from).toBe("saved");
  });
});

describe("toggleDay", () => {
  it("adds a day at the nearest planned day's time and gym, and takes it off again", () => {
    const p = weekPlan(MON, [0]);
    const on = toggleDay(p, addLocalDays(MON, 2), { time: "18:00" });
    expect(on.days.map((d) => hhmm(d.at))).toEqual(["07:30", "07:30"]);
    expect(on.days[1]?.gym).toBe("Iron Works");
    expect(toggleDay(on, addLocalDays(MON, 2), { time: "18:00" }).days).toHaveLength(1);
  });

  it("uses the lifter's time and gym for the first day", () => {
    const on = toggleDay({ week: MON, days: [], setAt: 0 }, addLocalDays(MON, 1), { time: "17:45", gymId: "g1", gym: "Home" });
    expect(on.days).toEqual([{ at: at(1, "17:45"), gymId: "g1", gym: "Home" }]);
  });
});

describe("savePlan", () => {
  it("keeps this week and next, replaces the same week and drops older weeks", () => {
    const old = weekPlan(addLocalDays(MON, -7), [0]);
    const mine = weekPlan(MON, [0, 2]);
    const now = at(1, "09:00");
    const saved = savePlan({ ...base, weekPlans: [old, mine] }, weekPlan(MON, [4]), now);
    expect(saved).toHaveLength(1);
    expect(saved[0]?.days.map((d) => d.at)).toEqual([at(4, "07:30")]);
    expect(saved[0]?.setAt).toBe(now);
    const both = savePlan({ ...base, weekPlans: saved }, weekPlan(addLocalDays(MON, 7), [0]), now);
    expect(both.map((p) => p.week)).toEqual([MON, addLocalDays(MON, 7)]);
  });

  it("removes the week's plan when it has no days", () => {
    expect(savePlan({ ...base, weekPlans: [weekPlan(MON, [0])] }, { week: MON, days: [], setAt: 0 }, at(0, "09:00"))).toEqual([]);
  });
});

describe("Today", () => {
  const p = { ...base, weekPlans: [weekPlan(MON, [0, 2, 4])] };

  it("finds this week's plan and today's session", () => {
    expect(currentPlan(p, at(2, "09:00"))?.week).toBe(MON);
    expect(plannedToday(p, at(2, "09:00"))?.at).toBe(at(2, "07:30"));
    expect(plannedToday(p, at(3, "09:00"))).toBeNull();
    expect(currentPlan(p, at(8, "09:00"))).toBeNull();
  });

  it("still finds a plan saved under the other week start", () => {
    const sunday = addLocalDays(MON, -1);
    const saved = weekPlan(sunday, [1, 3]);
    const monday = { ...base, training: { weekStart: 1 as const }, weekPlans: [saved] };
    expect(planFor(monday, MON)?.days).toEqual(saved.days);
    expect(currentPlan(monday, at(2, "09:00"))?.week).toBe(MON);
    expect(rekeyPlans([saved], 1)?.[0]?.week).toBe(MON);
    expect(planReminders(monday, at(0, "09:00"))?.weeks).toEqual([MON]);
    expect(nextPlanned(monday, at(0, "06:00"), at(0, "06:00"), () => null)).toBe(at(0, "07:30"));
  });

  it("keeps a Sunday-only plan when the week start moves to Monday", () => {
    const sunday = addLocalDays(MON, -1);
    const saved = weekPlan(sunday, [0]);
    const monday = { ...base, training: { weekStart: 1 as const }, weekPlans: [saved] };
    const prev = addLocalDays(MON, -7);
    expect(rekeyPlans([saved], 1)?.[0]?.week).toBe(prev);
    expect(planFor(monday, prev)?.days).toEqual(saved.days);
    expect(currentPlan(monday, atLocal(sunday, "09:00"))?.week).toBe(prev);
    expect(plannedToday(monday, atLocal(sunday, "09:00"))?.at).toBe(atLocal(sunday, "07:30"));
    expect(currentPlan(monday, at(0, "09:00"))).toBeNull();
  });

  it("splits a Sunday-start week that straddles two Monday weeks", () => {
    const sunday = addLocalDays(MON, -1);
    const saved = weekPlan(sunday, [0, 1]);
    const keyed = rekeyPlans([saved], 1)!;
    expect(keyed.map((p) => p.week)).toEqual([addLocalDays(MON, -7), MON]);
    expect(keyed[0]!.days).toEqual([saved.days[0]]);
    expect(keyed[1]!.days).toEqual([saved.days[1]]);
  });

  it("marks each planned day done, today, coming up or gone by", () => {
    const states = planDays(p.weekPlans[0]!, [at(0, "07:40")], at(2, "09:00")).map((d) => d.state);
    expect(states).toEqual(["done", "today", "next"]);
    expect(planDays(p.weekPlans[0]!, [], at(3, "09:00")).map((d) => d.state)).toEqual(["past", "past", "next"]);
  });

  it("offers to plan only after a workout, when the week has none and it wasn't waved away", () => {
    expect(offerPlan(base, 0, at(0, "09:00"), null)).toBeNull();
    expect(offerPlan(base, 1, at(0, "09:00"), null)).toBe(MON);
    expect(offerPlan(base, 1, at(0, "09:00"), MON)).toBeNull();
    expect(offerPlan(p, 1, at(0, "09:00"), null)).toBeNull();
    expect(offerPlan(p, 1, at(6, "09:00"), null)).toBe(addLocalDays(MON, 7));
  });

  it("says how the plan sits against the weekly goal", () => {
    expect([0, 2, 3, 5].map((n) => planFit(n, 3))).toEqual(["none", "under", "goal", "over"]);
  });
});

describe("nextPlanned", () => {
  const usual = (from: number) => {
    for (let i = 0; i < 8; i++) {
      const d = addLocalDays(from, i);
      if ([1, 3, 5].includes(new Date(d).getDay()) && atLocal(d, "18:00") >= from) return atLocal(d, "18:00");
    }
    return null;
  };

  it("gives the next planned session in a planned week", () => {
    const p = { ...base, weekPlans: [weekPlan(MON, [1, 5])] };
    expect(nextPlanned(p, addLocalDays(MON, 1), at(0, "19:00"), usual)).toBe(at(1, "07:30"));
    expect(nextPlanned(p, addLocalDays(MON, 2), at(1, "19:00"), usual)).toBe(at(5, "07:30"));
  });

  it("goes on to the next week once a planned week has nothing left", () => {
    const p = { ...base, weekPlans: [weekPlan(MON, [0])] };
    expect(nextPlanned(p, addLocalDays(MON, 1), at(0, "19:00"), usual)).toBe(at(7, "18:00"));
    const both = { ...base, weekPlans: [weekPlan(MON, [0]), weekPlan(addLocalDays(MON, 7), [2])] };
    expect(nextPlanned(both, addLocalDays(MON, 1), at(0, "19:00"), usual)).toBe(at(9, "07:30"));
  });

  it("uses the training days in a week without a plan", () => {
    expect(nextPlanned(base, addLocalDays(MON, 1), at(0, "19:00"), usual)).toBe(at(2, "18:00"));
  });
});

describe("reminders quote the plan", () => {
  const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const p = { ...base, weekPlans: [weekPlan(MON, [1, 3])] };
  const input = (now: number): PlanInput => ({
    tz: TZ,
    days: [1, 3, 5],
    time: "18:00",
    daysPerWeek: 3,
    startedAt: addLocalDays(MON, -60),
    lastWorkoutAt: addLocalDays(MON, -3),
    firstWorkoutAt: addLocalDays(MON, -50),
    weekDays: 0,
    weekStart: MON,
    streakWeeks: 0,
    pro: { state: "pro" },
    kinds: {},
    weekPlan: planReminders(p, now),
  });

  it("sends the planned days' reminders at the planned times, with the gym and the week", () => {
    const now = at(0, "08:00");
    const msgs = plan(input(now), now, addLocalDays(MON, 7), "push").filter((m) => m.kind === "reminder");
    expect(msgs.map((m) => m.at)).toEqual([at(1, "07:30"), at(3, "07:30")]);
    // Titles and bodies rotate across three catalogue lines (pushVariant); any of them is fine.
    expect(["Your plan: 07:30 at Iron Works", "07:30 at Iron Works", "Planned: 07:30 · Iron Works"]).toContain(msgs[0]?.title);
    expect([
      "Your week, as you planned it on Sunday: Tuesday and Thursday.",
      "You set this week on Sunday: Tuesday and Thursday.",
      "From your plan on Sunday: Tuesday and Thursday.",
    ]).toContain(msgs[0]?.body);
  });

  it("puts the plan in the first-day email", () => {
    const now = addLocalDays(MON, 0);
    const mail = plan(input(now), now, addLocalDays(MON, 1), "email").find((m) => m.kind === "reminder");
    expect(mail?.body).toBe(
      "As you planned it: Tuesday 07:30 at Iron Works and Thursday 07:30 at Iron Works. Change it any time in the app.",
    );
  });

  it("keeps the usual days in weeks without a plan", () => {
    const now = at(7, "08:00");
    const msgs = plan(input(now), now, addLocalDays(MON, 14), "push").filter((m) => m.kind === "reminder");
    expect(msgs[0]?.at).toBe(at(7, "18:00"));
  });

  it("does not use the zoned helpers' Toronto time by accident", () => {
    expect(zoned(2026, 11, 9, 0, 0, TZ)).toBe(MON);
    expect(atTime(MON, "18:00", TZ)).toBe(at(0, "18:00"));
    expect(addDays(MON, 1, TZ)).toBe(addLocalDays(MON, 1));
  });
});
