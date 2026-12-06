import { watchDone } from "@/components/app/workout/watchCelebrate";

import { queueStrava, stravaWorkout } from "./connections";
import { saveWorkout } from "./health";
import { cardioActivity } from "./partExtras";
import { sessionSummary } from "./sessionDone";
import { finishSession, holdStop, stopSession, type WatchMoment } from "./sessionNotify";
import { useApp } from "./store";
import type { AppEvent } from "./types";

/**
 * Ends the workout in progress and saves it everywhere it goes: Health Connect or Apple Health (with its parts as
 * segments or workout activities) and Strava. Used by Finish on the workout screen and by the cool-down part's
 * last screen (workouts with parts). `skip`: the part on now was skipped. Returns false when nothing was running.
 */
export function endWorkout(opts: { skip?: boolean } = {}): boolean {
  const s = useApp.getState();
  const active = s.active;
  if (!active) return false;
  // The watcher's own stop waits (holdStop), so the notification can end on its "Workout done" state below.
  const ev = holdStop(() => s.finish({ skip: opts.skip }));
  if (ev?.type === "sessionEnd") {
    const { events, profile } = useApp.getState();
    // The same title and sets Strava gets, as the workout's title and notes in Health Connect or Apple Health.
    const summary = stravaWorkout(events, ev.sessionId, profile.unit);
    void saveWorkout({
      id: ev.sessionId,
      start: active.startedAt,
      end: ev.at,
      bodyweightKg: profile.bodyweight,
      avgHr: ev.avgHr,
      title: summary?.name,
      notes: summary?.description,
      segments: ev.parts?.map((p) => ({
        kind: p.kind,
        start: p.start,
        end: p.end,
        // A cardio part says what it was (a bike, a rower...), so Health files it as that.
        ...(p.kind === "cardio" ? { activity: cardioActivity(p.ref) } : {}),
      })),
    });
    queueStrava(ev.sessionId);
    const { stats } = useApp.getState();
    const done = doneMoment(events, stats.prs, ev.sessionId, active.startedAt, ev.at);
    // Lock-screen "Workout done" (summary) and the watches' celebration (done) go out together.
    void finishSession({ summary: sessionSummary(stats, ev.sessionId, profile.unit), done });
    return true;
  }
  void stopSession();
  return true;
}

/** The watches' "Workout done" summary (workout/watchCelebrate.ts), with the same PR count the Done screen shows. */
function doneMoment(
  events: readonly AppEvent[],
  prs: readonly { at: number }[],
  sessionId: string,
  start: number,
  end: number,
): WatchMoment | undefined {
  const sets = events.filter((e) => e.type === "set" && e.sessionId === sessionId).length;
  if (!sets) return undefined;
  const first = events.reduce((at, e) => (e.type === "set" && e.sessionId === sessionId && e.at < at ? e.at : at), end);
  return watchDone(sessionId, sets, start, end, prs.filter((p) => p.at >= first).length);
}
