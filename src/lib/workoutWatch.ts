import { stopSession } from "./sessionNotify";
import { AUTO_END_MS, type Active } from "./store/workout";
import { onVisibility } from "./visibility";

interface WorkoutStore {
  getState(): { active: Active | null; autoEnd(now?: number): boolean };
  subscribe(cb: (s: { active: Active | null }, prev: { active: Active | null }) => void): () => void;
}

/**
 * How long after the app opens or comes back the phone apps wait before ending a stale workout: long enough for the
 * lock-screen and watch taps kept while it was away (WorkoutTaps, sessionNotify.ts `onSessionAction`) to arrive and
 * be logged at their own times, so a workout with sets still waiting to be logged isn't finished without them.
 */
export const TAP_SETTLE_MS = 2_500;

/**
 * Watches the workout in progress for the whole app (docs/decisions/battery.md):
 * - a workout left running ends itself AUTO_END_MS after the last activity, from one timer set for that
 *   moment (moved whenever the lifter does something) and a check on each return to the app, never a
 *   once-a-minute poll;
 * - however a workout ends (Finish, Discard, that automatic end, a sync from another device), the live
 *   notification stops, so nothing keeps running once it's over.
 * `onAutoEnd` runs after an automatic end (the app leaves the workout screen). `settleMs` (TAP_SETTLE_MS in the
 * phone apps) holds every check made in the first moments after opening or returning, so kept taps land first.
 * Returns a stop function.
 */
export function watchWorkout(store: WorkoutStore, onAutoEnd: () => void, settleMs = 0): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let settle: ReturnType<typeof setTimeout> | undefined;
  // Opening counts as returning: a cold start's kept taps come just after the listener is added.
  let shownAt = Date.now();
  const check = () => {
    const wait = shownAt + settleMs - Date.now();
    if (wait > 0) {
      // An overdue timer fires the moment the app wakes, before the taps arrive: look again once they have.
      clearTimeout(settle);
      settle = setTimeout(() => {
        settle = undefined;
        check();
      }, wait);
      return;
    }
    if (store.getState().autoEnd()) onAutoEnd();
  };
  const arm = (a: Active | null) => {
    clearTimeout(timer);
    timer = undefined;
    // A little past the deadline, so autoEnd's own `>=` test is sure to pass when it fires.
    if (a) timer = setTimeout(check, Math.max(0, a.lastAt + AUTO_END_MS - Date.now()) + 1_000);
  };
  const unsub = store.subscribe((s, prev) => {
    if (s.active === prev.active) return;
    // The heart rate monitor is let go by hrLink's own watcher on the same change (Workout.tsx).
    if (!s.active && prev.active) void stopSession();
    if (s.active?.lastAt !== prev.active?.lastAt || !s.active !== !prev.active) arm(s.active);
  });
  const off = onVisibility((visible) => {
    if (!visible) return;
    shownAt = Date.now();
    check();
  });
  check();
  arm(store.getState().active);
  return () => {
    unsub();
    off();
    clearTimeout(timer);
    clearTimeout(settle);
  };
}
