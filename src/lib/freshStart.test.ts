import { describe, expect, it } from "vitest";

import { DAY, makeProfile, makeTestGym, makeWorkout, NOW } from "../test/factories";
import { currentBreak, daysLeft, easeItem, easyWeek, freshPass, monthStart, offChoice, workoutTimes } from "./freshStart";
import { generate, planSeconds, type PlanItem } from "./generator";
import { insights } from "./insights";
import type { AppEvent } from "./types";
import { itemWhy, whyContext } from "./why";

/** A workout of three bench sets at `at`. */
const lift = (id: string, at: number): AppEvent[] => makeWorkout(id, at, [{}, {}, {}]);
/** Workouts every `every` days, ending `endDaysAgo` days before `now`. */
function history(count: number, endDaysAgo: number, now = NOW, every = 2): AppEvent[] {
  return Array.from({ length: count }, (_, i) => lift(`w${endDaysAgo}-${i}`, now - (endDaysAgo + (count - 1 - i) * every) * DAY)).flat();
}

describe("fresh starts: the break", () => {
  it("has none for a new lifter or one training steadily", () => {
    expect(currentBreak([], NOW)).toBeNull();
    expect(currentBreak(history(6, 2), NOW)).toBeNull();
  });

  it("starts after 10 quiet days, and the easier week runs from today until the lifter is back", () => {
    const events = history(6, 12);
    const b = currentBreak(events, NOW)!;
    expect(b.days).toBe(12);
    expect(b.back).toBeUndefined();
    expect(b.until).toBe(NOW + 7 * DAY);
    expect(currentBreak(history(6, 9), NOW)).toBeNull();
  });

  it("runs seven days from the first workout back, then ends", () => {
    const back = NOW - 3 * DAY;
    const events = [...history(4, 17), ...lift("back", back)];
    const b = currentBreak(events, NOW)!;
    expect(b.back).toBe(workoutTimes(events, NOW).at(-1));
    expect(b.days).toBe(14);
    expect(daysLeft(b, NOW)).toBe(4);
    // Eight days after the first workout back, it's over.
    expect(currentBreak(events, back + 8 * DAY)).toBeNull();
  });

  it("is turned off for that break with Train as usual, and comes back for the next one", () => {
    const events = history(6, 12);
    const ease = easyWeek(events, makeProfile(), NOW)!;
    expect(ease.kind).toBe("break");
    const off = offChoice(ease);
    expect(easyWeek(events, makeProfile({ freshStart: off }), NOW)).toBeNull();
    // A later break has its own id, so the old choice doesn't hold.
    const later = [...events, ...lift("again", NOW + DAY)];
    expect(easyWeek(later, makeProfile({ freshStart: off }), NOW + 15 * DAY)?.kind).toBe("break");
  });
});

describe("fresh starts: the month", () => {
  const dec2 = new Date(2026, 11, 2, 12).getTime();
  const nov = (day: number) => new Date(2026, 10, day, 18).getTime();

  it("offers a clean slate on the first days after a short month", () => {
    // Trained in October, then twice in November against a 3-day goal (about 13).
    const events = [...lift("oct", new Date(2026, 9, 20, 18).getTime()), ...lift("n1", nov(10)), ...lift("n2", nov(25))];
    const m = monthStart(events, makeProfile({ daysPerWeek: 3 }), dec2)!;
    expect(m).toEqual({ month: "2026-12", done: 2, goal: 13 });
    expect(monthStart(events, makeProfile({ daysPerWeek: 3 }), new Date(2026, 11, 4, 12).getTime())).toBeNull();
  });

  it("says nothing to a lifter who kept to the goal, or one who started last month", () => {
    const steady = [
      lift("oct", new Date(2026, 9, 20).getTime()),
      ...Array.from({ length: 12 }, (_, i) => lift(`n${i}`, nov(1 + i * 2))),
    ].flat();
    expect(monthStart(steady, makeProfile({ daysPerWeek: 3 }), dec2)).toBeNull();
    expect(monthStart(lift("n", nov(20)), makeProfile({ daysPerWeek: 3 }), dec2)).toBeNull();
  });

  it("Ease me in turns the easier week on for seven days", () => {
    const events = history(6, 1, dec2);
    expect(easyWeek(events, makeProfile({ freshStart: { at: dec2 } }), dec2 + DAY)?.kind).toBe("month");
    expect(easyWeek(events, makeProfile({ freshStart: { at: dec2 } }), dec2 + 7 * DAY)).toBeNull();
    expect(offChoice({ kind: "month", until: dec2 })).toBeUndefined();
  });
});

describe("fresh starts: the easier plan", () => {
  const item = (over: Partial<PlanItem> = {}): PlanItem => ({
    exerciseId: "bench-press",
    sets: 4,
    restSec: 120,
    focus: "chest",
    target: { weight: 60, reps: 8, rir: 1, note: "" },
    ...over,
  });

  it("takes a set off (never under two), keeps 2+ reps in reserve and drops the challenge", () => {
    const e = easeItem(item({ challenge: true, setTargets: [1, 2, 3, 4].map(() => ({ weight: 60, reps: 5, amrap: true })) }));
    expect(e.sets).toBe(3);
    expect(e.target.rir).toBe(2);
    expect(e.challenge).toBeUndefined();
    expect(e.fresh).toBe(true);
    expect(e.setTargets).toHaveLength(3);
    expect(e.setTargets!.every((s) => !s.amrap)).toBe(true);
    expect(easeItem(item({ sets: 2 })).sets).toBe(2);
    expect(easeItem(item({ target: { weight: 60, reps: 8, rir: 3, note: "" } })).target.rir).toBe(3);
  });

  it("eases the adaptive plan after a break, says why, and leaves a deload alone", () => {
    const events = history(6, 12);
    const profile = makeProfile();
    const gym = makeTestGym();
    const plan = generate({ gym, profile, events, minutes: 45, now: NOW });
    const ease = easyWeek(events, profile, NOW);
    const eased = freshPass(plan, ease, planSeconds);
    expect(eased.items.length).toBe(plan.items.length);
    eased.items.forEach((it, i) => expect(it.sets).toBe(Math.max(2, Math.min(plan.items[i]!.sets, plan.items[i]!.sets - 1))));
    expect(eased.estMinutes).toBeLessThanOrEqual(plan.estMinutes);
    expect(eased.challenge).toBe(false);
    const ctx = whyContext(eased, events, profile, NOW);
    expect(itemWhy(eased.items[0]!, ctx).sets).toBe("a set fewer and 2+ reps in reserve for an easier week");
    expect(freshPass(plan, null, planSeconds)).toBe(plan);
    expect(freshPass({ ...plan, week: { ...plan.week, deload: true } }, ease, planSeconds).items).toEqual(plan.items);
    expect(freshPass({ ...plan, rehab: true }, ease, planSeconds)).toEqual({ ...plan, rehab: true });
  });
});

describe("fresh starts: Coach's notes", () => {
  it("says clean slate after a break, with the numbers", () => {
    const events = history(6, 12);
    const note = insights({ events, profile: makeProfile(), now: NOW }).find((n) => n.id.startsWith("fresh-break-"));
    expect(note?.title).toBe("Clean slate");
    expect(note?.why).toBe("12 days since your last workout. Nothing to make up: this week starts fresh.");
    expect(note?.action).toBeUndefined();
  });

  it("offers Ease me in at the start of a month after a short one, and hides once it's on", () => {
    const dec2 = new Date(2026, 11, 2, 12).getTime();
    // Every eight days: never a 10-day break, but 4 of about 13 workouts in November.
    const events = [20, 28, 36, 44, 52, 60].flatMap((d) => lift(`d${d}`, new Date(2026, 9, d, 18).getTime()));
    const note = insights({ events, profile: makeProfile({ daysPerWeek: 3 }), now: dec2 }).find((n) => n.id === "fresh-month-2026-12");
    expect(note?.action).toEqual({ kind: "fresh", label: "Ease me in this week" });
    expect(note?.why).toBe("Last month: 4 of 13 workouts. That's behind you, and this month starts at zero.");
    const on = insights({ events, profile: makeProfile({ daysPerWeek: 3, freshStart: { at: dec2 } }), now: dec2 + 3600_000 });
    expect(on.some((n) => n.id.startsWith("fresh-"))).toBe(false);
  });
});
