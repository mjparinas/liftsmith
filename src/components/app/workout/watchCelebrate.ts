import { exercise } from "@/lib/exercises";
import { isPr } from "@/lib/game";
import { t } from "@/lib/i18n";
import type { WatchMoment } from "@/lib/sessionNotify";
import type { AppEvent, SetEvent, Unit } from "@/lib/types";

import { setText } from "../format";

// A moment on the wrist (docs/decisions/watch-apps.md "Celebration on the wrist"): the watches mark a personal best the
// second it's logged, and say "Workout done" with a short summary when the workout ends. The phone works both out and
// sends the finished words; a watch only shows them and plays its own haptic. Neither adds a tap: a best shows during
// the rest that follows it and goes by itself, and the summary shows after the last set.

/**
 * The personal best the set just logged in this workout made, or undefined. Same rule as the phone's PR flash (`isPr`
 * in game.ts): a higher estimated max than any earlier set of the lift, and not the lift's first session.
 */
export function watchPr(events: readonly AppEvent[], sessionId: string, unit: Unit): WatchMoment | undefined {
  let last: SetEvent | undefined;
  for (const e of events) if (e.type === "set" && e.sessionId === sessionId && (!last || e.at >= last.at)) last = e;
  if (!last || !isPr(events, last)) return undefined;
  const ex = exercise(last.exerciseId);
  return { id: last.id, t: t("social.post.newBest"), l: [ex.name, setText(ex, last.weight, last.reps, unit)] };
}

/**
 * "Workout done" for the watches as the workout ends: the sets logged and the minutes it took, and how many personal
 * bests it had. Undefined when no set was logged (nothing to celebrate).
 */
export function watchDone(sessionId: string, sets: number, start: number, end: number, prs: number): WatchMoment | undefined {
  if (sets < 1) return undefined;
  const minutes = Math.max(1, Math.round((end - start) / 60_000));
  const l = [`${t("progress.sessionSets", { count: sets })} · ${t("wdg.mins", { minutes })}`];
  if (prs > 0) l.push(t("done.prsShare", { count: prs }));
  return { id: sessionId, t: t("done.title"), l };
}
