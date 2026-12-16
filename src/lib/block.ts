import { weekOf } from "./derive";
import { t } from "./i18n";
import type { Experience, Muscle, Profile } from "./types";

// Periodized blocks: a few build weeks with reps in reserve stepping down, then a deload week.

const WEEK = 7 * 24 * 3600_000;

/**
 * How much of the week's set target each muscle aims for (Melvin, 2026-12-03, after a critique of the adaptive
 * plan: "big muscles more weekly sets than small ones"). The week's number (`setsPerMuscle`) is the big muscles';
 * arms and the side and rear delts aim for about two thirds of it, and the muscles that every press, row, squat
 * and carry already works (front delts, core, calves, traps, lower back) for half, forearms and adductors less.
 */
export const SET_SHARE: Record<Muscle, number> = {
  chest: 1,
  lats: 1,
  upperBack: 1,
  quads: 1,
  hamstrings: 1,
  glutes: 1,
  biceps: 0.7,
  triceps: 0.7,
  sideDelts: 0.7,
  rearDelts: 0.6,
  frontDelts: 0.5,
  abs: 0.6,
  obliques: 0.5,
  calves: 0.6,
  traps: 0.5,
  lowerBack: 0.5,
  forearms: 0.4,
  adductors: 0.4,
};

/** One muscle's set target for a week whose big-muscle target is `setsPerMuscle`; never under two. */
export function muscleSets(setsPerMuscle: number, m: Muscle): number {
  return Math.max(2, Math.round(setsPerMuscle * SET_SHARE[m]));
}

export interface BlockWeek {
  /** 0-based week within the block. */
  week: number;
  /** Total weeks including the deload. */
  length: number;
  deload: boolean;
  /** Reps in reserve to aim for this week. */
  rir: number;
  /** Weekly hard sets to aim for per muscle. */
  setsPerMuscle: number;
  /** Multiplier on the planned sets (0.5 on a deload). */
  volume: number;
  label: string;
}

const RIR_STEPS = [3, 2, 2, 1, 1, 0];
const BASE_SETS: Record<Experience, [number, number]> = { new: [8, 12], intermediate: [10, 16], advanced: [12, 20] };

export function blockWeek(profile: Pick<Profile, "blockStart" | "blockWeeks" | "experience">, now: number): BlockWeek {
  const build = Math.min(6, Math.max(3, profile.blockWeeks));
  const length = build + 1;
  const week = weeksIn(profile, now) % length;
  const [lo, hi] = BASE_SETS[profile.experience];
  if (week === build) {
    return { week, length, deload: true, rir: 4, setsPerMuscle: Math.round(lo / 2), volume: 0.5, label: t("block.deload") };
  }
  // Spread the RIR steps over however many build weeks there are.
  const step = RIR_STEPS[Math.round((week / Math.max(1, build - 1)) * (RIR_STEPS.length - 1))]!;
  const sets = Math.round(lo + ((hi - lo) * week) / Math.max(1, build - 1));
  return {
    week,
    length,
    deload: false,
    rir: step,
    setsPerMuscle: sets,
    volume: 1,
    label: t("block.week", { week: week + 1, count: build }),
  };
}

/**
 * Whole weeks since the block started. Block weeks are the lifter's calendar weeks (derive.ts weekOf, Monday or
 * Sunday as set), so "this week" means the same on Body, Progress, the streak and the plan (number audit, Melvin
 * 2026-11-15). A block started midweek counts that week as its first. Rounded, so a clock change can't skip a week.
 */
function weeksIn(profile: Pick<Profile, "blockStart">, now: number): number {
  return Math.max(0, Math.round((weekOf(now) - weekOf(profile.blockStart)) / WEEK));
}

/** Whether a moment fell in a deload week of the lifter's block (sessions there were lighter on purpose). */
export function inDeload(profile: Pick<Profile, "blockStart" | "blockWeeks" | "experience">, at: number): boolean {
  return at >= profile.blockStart && blockWeek(profile, at).deload;
}

/**
 * The block start that makes the week holding `now` the deload: the build weeks back from the start of this week,
 * stepped in local calendar days, so a clock change in between can't land it an hour into the week before and
 * make this week the first build week instead (startDeload).
 */
export function deloadBlockStart(profile: Pick<Profile, "blockStart" | "blockWeeks">, now: number): number {
  const build = Math.min(6, Math.max(3, profile.blockWeeks));
  const d = new Date(weekStart(profile, now));
  d.setDate(d.getDate() - build * 7);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Start of the current block week (for counting this week's sets): the start of this calendar week. */
export function weekStart(profile: Pick<Profile, "blockStart">, now: number): number {
  return now < profile.blockStart ? weekOf(profile.blockStart) : weekOf(now);
}
