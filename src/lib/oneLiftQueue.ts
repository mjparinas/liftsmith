import { create } from "zustand";

// Just 1 lift from a reminder (habit hooks, Melvin 2026-12-02; docs/decisions/habit-hooks.md "From the notification").
// The notification's button can arrive before the app has loaded today's plan (a cold start), so the tap is queued
// here and Today starts the one-lift workout as soon as its plan is ready. A tap older than QUEUE_MS is dropped, so a
// plan that never comes (no gym, a rehab day) doesn't start a workout later out of nowhere.

export const QUEUE_MS = 2 * 60_000;

interface OneLiftQueue {
  /** When the button was tapped (ms), or null. */
  at: number | null;
  queue: (at?: number) => void;
  clear: () => void;
}

export const useOneLiftQueue = create<OneLiftQueue>((set) => ({
  at: null,
  queue: (at = Date.now()) => set({ at }),
  clear: () => set({ at: null }),
}));

export type QueueStep = "wait" | "start" | "open" | "drop";

/**
 * What Today does with a queued tap: open the workout already running, drop it (trained today, too old, or a plan
 * that can't be split), start Just 1 lift, or wait for the plan to load.
 */
export function queueStep(q: {
  at: number | null;
  now: number;
  active: boolean;
  trainedToday: boolean;
  ready: boolean;
  splits: boolean;
}): QueueStep | null {
  if (q.at === null) return null;
  if (q.active) return "open";
  if (q.trainedToday || q.now - q.at > QUEUE_MS) return "drop";
  if (!q.ready) return "wait";
  return q.splits ? "start" : "drop";
}
