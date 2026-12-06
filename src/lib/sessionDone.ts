import type { Stats } from "./derive";
import { t } from "./i18n";
import type { SessionSummaryCard } from "./sessionNotify";
import type { Unit } from "./types";
import { fmtNum, fmtVolume } from "./units";

/** Minutes and seconds, as the Done screen shows the workout's time ("42:10"). */
const clock = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * What the lock screen says once a workout is finished (the Android notification's and the iOS Live Activity's last
 * state): "Workout done", then time, sets and volume, and the new bests when there are any. The same numbers and
 * words as the Done screen (derive's session summary, `fmtVolume`, `done.*`), so the two never disagree.
 * Undefined when the workout isn't in the stats (nothing was logged), which leaves a plain stop.
 */
export function sessionSummary(stats: Pick<Stats, "sessions" | "prs">, sessionId: string, unit: Unit): SessionSummaryCard | undefined {
  const s = stats.sessions.find((x) => x.sessionId === sessionId);
  if (!s || s.sets <= 0) return undefined;
  const prs = stats.prs.filter((p) => p.at >= s.start).length;
  return {
    title: t("done.title"),
    tiles: [
      { k: t("done.time"), v: clock(s.seconds) },
      { k: t("done.sets"), v: fmtNum(s.sets) },
      // Cardio and bodyweight-only workouts lift nothing to total.
      ...(s.volume > 0 ? [{ k: t("done.volume"), v: fmtVolume(s.volume, unit) }] : []),
    ],
    ...(prs > 0 ? { bests: t("done.prsShare", { count: prs }) } : {}),
  };
}
