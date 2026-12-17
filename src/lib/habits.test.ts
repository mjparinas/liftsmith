import { describe, expect, it } from "vitest";

import { defaultProfile, makeGym } from "./defaults";
import { derive } from "./derive";
import { generate } from "./generator";
import {
  activeCommit,
  closestOpenLoop,
  commitIsToday,
  identityPattern,
  makeOneLiftPlan,
  peakWindow,
  pickOneLift,
  shouldOfferOneLift,
} from "./habits";
import { insights } from "./insights";
import { plan, type PlanInput } from "./messages";
import type { AppEvent, SetEvent } from "./types";

const DAY = 86_400_000;
const HOUR = 3_600_000;

function workout(id: string, at: number, exerciseId = "bench-press", sets = 3): AppEvent[] {
  const evs: AppEvent[] = [{ type: "sessionStart", id: `${id}-s`, at, sessionId: id, gymId: "g1", minutes: 45 }];
  for (let i = 0; i < sets; i++) {
    evs.push({
      type: "set",
      id: `${id}-${i}`,
      at: at + (i + 1) * 60_000,
      sessionId: id,
      exerciseId,
      weight: 60,
      reps: 8,
    } as SetEvent);
  }
  evs.push({ type: "sessionEnd", id: `${id}-e`, at: at + 30 * 60_000, sessionId: id, seconds: 1800 });
  return evs;
}

describe("habits: foot-in-the-door (Just 1 lift)", () => {
  const gym = makeGym("commercial", "kg", "g1");
  const now = new Date(2026, 10, 28, 19, 0, 0).getTime(); // Saturday 19:00
  const profile = { ...defaultProfile(now), activeGymId: gym.id };
  const base = generate({ events: [], gym, profile, minutes: profile.minutes, now });

  it("picks the first compound lift capped at 3 sets and holds the rest", () => {
    const one = pickOneLift(base);
    expect(one).not.toBeNull();
    expect(one!.sets).toBeLessThanOrEqual(3);
    const split = makeOneLiftPlan(base);
    expect(split).not.toBeNull();
    expect(split!.starter.items).toHaveLength(1);
    expect(split!.rest.length).toBe(base.items.length - 1);
    expect(split!.rest.some((x) => x.exerciseId === split!.starter.items[0]!.exerciseId)).toBe(false);
  });

  it("offers Just 1 lift when readiness is recover, streak is at risk, or 7+ quiet days", () => {
    const stats = derive([], now);
    expect(
      shouldOfferOneLift({
        now,
        profile,
        events: [],
        stats,
        preview: base,
        streak: { atRisk: false, needed: 3 },
        readiness: { score: 40, call: "recover", challenge: false, signals: [] },
      }),
    ).toBe(true);

    expect(
      shouldOfferOneLift({
        now,
        profile,
        events: [],
        stats,
        preview: base,
        streak: { atRisk: true, needed: 1 },
        readiness: { score: 80, call: "normal", challenge: false, signals: [] },
      }),
    ).toBe(true);

    const oldEvs = workout("w1", now - 8 * DAY);
    expect(
      shouldOfferOneLift({
        now,
        profile,
        events: oldEvs,
        stats: derive(oldEvs, now),
        preview: base,
        streak: { atRisk: false, needed: 3 },
        readiness: { score: 80, call: "normal", challenge: false, signals: [] },
      }),
    ).toBe(true);
  });

  it("does not offer Just 1 lift if already trained today", () => {
    const evs = workout("today", now - 2 * HOUR);
    expect(
      shouldOfferOneLift({
        now,
        profile,
        events: evs,
        stats: derive(evs, now),
        preview: base,
        streak: { atRisk: true, needed: 1 },
        readiness: { score: 40, call: "recover", challenge: false, signals: [] },
      }),
    ).toBe(false);
  });
});

describe("habits: explicit pre-commitment & reminder framing", () => {
  const tz = "America/Toronto";
  const baseInput: PlanInput = {
    tz,
    days: [1, 3, 5],
    time: "18:00",
    daysPerWeek: 3,
    startedAt: Date.UTC(2026, 9, 1),
    firstWorkoutAt: Date.UTC(2026, 9, 2),
    lastWorkoutAt: Date.UTC(2026, 10, 22, 18, 0),
    weekDays: 0,
    weekStart: Date.UTC(2026, 10, 23, 5, 0),
    streakWeeks: 0,
    pro: { state: "pro" },
    kinds: { reminder: true, missed: false, streak: false, season: false },
    lang: "en",
  };

  it("activeCommit expires 6 hours after the committed time", () => {
    const at = Date.UTC(2026, 10, 24, 23, 0);
    expect(activeCommit({ nextCommit: { at, setAt: at - DAY } }, at + 2 * HOUR)).not.toBeNull();
    expect(activeCommit({ nextCommit: { at, setAt: at - DAY } }, at + 7 * HOUR)).toBeNull();
    expect(commitIsToday({ at }, at - HOUR)).toBe(true);
  });

  it("frames the push reminder around the lifter's locked-in time", () => {
    // Mon 2026-11-23 18:00 America/Toronto = 23:00 UTC
    const commitAt = Date.UTC(2026, 10, 23, 23, 0);
    const setAt = Date.UTC(2026, 10, 22, 19, 0); // Sunday
    const msgs = plan(
      { ...baseInput, commit: { at: commitAt, setAt } },
      Date.UTC(2026, 10, 23, 12, 0),
      Date.UTC(2026, 10, 24, 12, 0),
      "push",
    );
    expect(msgs).toHaveLength(1);
    expect(msgs[0]!.title).toContain("18:00");
    expect(msgs[0]!.body).toContain("Sunday");
  });

  it("uses openLoop on near reminders and peakWindow on today's reminder", () => {
    const msgs = plan(
      { ...baseInput, openLoop: "2 sets of Bench press today unlock Mastery ★1." },
      Date.UTC(2026, 10, 23, 12, 0),
      Date.UTC(2026, 10, 28, 12, 0),
      "push",
    );
    const mon = msgs.find((m) => m.key.includes("2026-11-23"));
    const fri = msgs.find((m) => m.key.includes("2026-11-27"));
    expect(mon?.body).toContain("Mastery ★1");
    expect(fri?.body).not.toContain("Mastery ★1");

    const peakMsgs = plan(
      { ...baseInput, peakWindow: "Chest and lats are 100% fresh — today is your strongest window." },
      Date.UTC(2026, 10, 23, 12, 0),
      Date.UTC(2026, 10, 26, 12, 0),
      "push",
    );
    expect(peakMsgs[0]!.body).toContain("100% fresh");
  });
});

describe("habits: open loops, peak-window framing, and identity labeling", () => {
  const gym = makeGym("commercial", "kg", "g1");
  const now = new Date(2026, 10, 28, 12, 0, 0).getTime(); // Saturday noon
  const profile = { ...defaultProfile(now), activeGymId: gym.id, daysPerWeek: 3 };

  it("detects a lift mastery star reachable in today's planned sets", () => {
    // 23 sets of bench press -> 2 more sets reaches 25 (star 1).
    const evs: AppEvent[] = [];
    for (let i = 0; i < 23; i++) {
      evs.push({
        type: "set",
        id: `b-${i}`,
        at: now - (i + 2) * DAY,
        sessionId: `s-${i}`,
        exerciseId: "bench-press",
        weight: 60,
        reps: 8,
        targetReps: 8,
        rir: 2,
      });
    }
    const stats = derive(evs, now);
    const loop = closestOpenLoop({
      events: evs,
      stats,
      profile,
      plan: {
        items: [{ exerciseId: "bench-press", sets: 3, restSec: 120, focus: "chest", target: { weight: 60, reps: 8, rir: 2, note: "" } }],
      },
      now,
    });
    expect(loop).toMatchObject({ kind: "mastery", exerciseId: "bench-press", setsLeft: 2, star: 1 });
  });

  it("detects peak-window freshness after recovery and emits Coach's note", () => {
    const evs = [...workout("w1", now - 6 * DAY), ...workout("w2", now - 4 * DAY)];
    const stats = derive(evs, now);
    const pw = peakWindow(evs, stats, profile, now);
    expect(pw).not.toBeNull();
    expect(pw!.muscles.length).toBeGreaterThanOrEqual(2);
    expect(pw!.avgPct).toBeGreaterThanOrEqual(95);

    const notes = insights({ events: evs, profile, now, stats });
    expect(notes.some((n) => n.id.startsWith("peak-window-"))).toBe(true);
  });

  it("detects weekday-chain identity and morning/evening identity", () => {
    // 4 consecutive Mondays at 08:00
    const mon = new Date(2026, 10, 23, 8, 0, 0).getTime();
    const evs = [
      ...workout("m1", mon - 21 * DAY),
      ...workout("m2", mon - 14 * DAY),
      ...workout("m3", mon - 7 * DAY),
      ...workout("m4", mon),
    ];
    const stats = derive(evs, now);
    const idp = identityPattern(stats, profile, now);
    expect(idp).toEqual({ kind: "weekday", weekday: 1, weeks: 4 });

    const notes = insights({ events: evs, profile, now, stats });
    expect(notes.some((n) => n.id.startsWith("identity-weekday-1-"))).toBe(true);
  });

  it("keeps consecutive-week weekday chains intact across DST boundaries", () => {
    // 4 consecutive Mondays spanning March 2026 DST transition (Feb 23, Mar 2, Mar 9, Mar 16).
    const dates = [
      new Date(2026, 1, 23, 8, 0, 0).getTime(),
      new Date(2026, 2, 2, 8, 0, 0).getTime(),
      new Date(2026, 2, 9, 8, 0, 0).getTime(),
      new Date(2026, 2, 16, 8, 0, 0).getTime(),
    ];
    const checkNow = new Date(2026, 2, 18, 12, 0, 0).getTime();
    const evs = dates.flatMap((t, i) => workout(`dst-${i}`, t));
    const stats = derive(evs, checkNow);
    expect(identityPattern(stats, profile, checkNow)).toEqual({ kind: "weekday", weekday: 1, weeks: 4 });
  });
});
