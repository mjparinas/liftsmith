import type { Streak } from "./game";
import { t } from "./i18n";
import { bandOf } from "./recovery";
import { LIFT_TITLES, type TitleId } from "./titles";
import { MUSCLES, type Muscle } from "./types";

// Small pure pieces of the delight pass on Progress, Body and Awards (2026-12-07; docs/decisions/delightful-extras.md).
// All derived from what the screens already work out, never stored.

/**
 * The streak against the lifter's longest: "record" when this streak is the longest yet (2+ weeks), "beat" with the
 * weeks it would reach when meeting this week's goal sets a new longest. Nothing while earning a week back or once
 * the goal can't fit in the days left, where the streak card already says what to do.
 */
export function streakRecord(
  s: Pick<Streak, "weeks" | "best" | "needed" | "atRisk" | "earnBack">,
): { kind: "record" } | { kind: "beat"; weeks: number } | null {
  if (s.needed > 0) {
    const weeks = s.weeks + 1;
    return !s.atRisk && !s.earnBack && s.weeks >= 1 && weeks > s.best && weeks >= 2 ? { kind: "beat", weeks } : null;
  }
  return s.weeks >= 2 && s.weeks >= s.best ? { kind: "record" } : null;
}

/** The title a lift's next mastery star unlocks ("title-devotee" at star 2), or null. */
export function nextLiftTitle(stars: number): TitleId | null {
  const hit = (Object.entries(LIFT_TITLES) as [TitleId, number][]).find(([, at]) => at === stars + 1);
  return hit ? hit[0] : null;
}

/** Muscles recovered enough to train today (the Fresh and Ready bands): a count, never which ones. */
export function readyToday(rec: Record<Muscle, number>): number {
  return MUSCLES.filter((m) => {
    const b = bandOf(rec[m]).band;
    return b === "fresh" || b === "ready";
  }).length;
}

const TOD_LINE = { early: "dlp.recap.early", lunch: "dlp.recap.lunch", evening: "dlp.recap.evening", night: "dlp.recap.night" } as const;

/**
 * The recap's last card, a next step from the same recap: the lifter's own day and time ("Your time: Tuesday
 * evenings."), or their day, or a plain keep-going line when there's no pattern yet. Its one button plans next week.
 */
export function recapNext(r: { favouriteDay: string | null; timeOfDay: keyof typeof TOD_LINE | null }): string {
  if (!r.favouriteDay) return t("dlp.recap.keep");
  return t(r.timeOfDay ? TOD_LINE[r.timeOfDay] : "dlp.recap.day", { day: r.favouriteDay });
}

/** Sessions the faded Pro preview draws, newest kept. */
export const PREVIEW_POINTS = 12;

/**
 * A preview line from the lifter's own numbers (oldest first) in a 100 × 70 box, higher numbers higher up, with the
 * last point's height for its dot. Null under three numbers, so the card falls back to its sample.
 */
export function previewLine(values: readonly number[]): { d: string; endY: number } | null {
  const v = values.slice(-PREVIEW_POINTS);
  if (v.length < 3 || v.every((x) => !(x > 0))) return null;
  const lo = Math.min(...v);
  const hi = Math.max(...v);
  const y = (x: number) => (hi === lo ? 38 : 62 - ((x - lo) / (hi - lo)) * 48);
  const d = v.map((x, i) => `${i ? "L" : "M"}${((i / (v.length - 1)) * 100).toFixed(1)},${y(x).toFixed(1)}`).join(" ");
  return { d, endY: y(v.at(-1)!) };
}
