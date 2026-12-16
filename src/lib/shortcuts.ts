"use client";

import { requestCoachOpen } from "./coachAi";
import { useApp } from "./store";
import { absorbLogTap, holdForLog } from "./timerRun";

// Voice and system shortcuts (Melvin, 2026-11-09). Every entry point lands here with one of three
// actions, so they all behave the same:
//   iOS: App Intents and App Shortcuts (Siri, Spotlight, the Shortcuts app, the Action button and a
//        Control Center "Shortcut" control), ios/App/App/ShortcutIntents.swift.
//   Android: launcher shortcuts and App Actions (res/xml/shortcuts.xml), the Quick Settings tile
//        (WorkoutTileService.java) and liftsmith:// links.
//   Web: the web manifest's shortcuts (/app/?do=start).
// The native side hands the action to the WorkoutSession plugin's "action" event, the same event the
// lock-screen notification buttons use.

/** "taken" is the watch's Machine taken (takenSwap.ts): it reaches the app through the same action event, but no link or
 *  system shortcut sends it, so it isn't in SHORTCUT_ACTIONS. */
export type ShortcutAction = "start" | "log" | "add30" | "muscles" | "taken" | "coach";
/** "muscles" opens Body's muscle view: the Recovery widget's tap (2026-11-15). "coach" opens Liftsmith Coach. */
export const SHORTCUT_ACTIONS: readonly ShortcutAction[] = ["start", "log", "add30", "muscles", "coach"];

export const isShortcut = (a: unknown): a is ShortcutAction => typeof a === "string" && (SHORTCUT_ACTIONS as readonly string[]).includes(a);

/**
 * Runs a shortcut against the store and returns the screen to show. "start" begins today's planned
 * workout (or reopens the one running); "log" and "add30" act on the workout in progress and do
 * nothing without one, so a stray tap can never log a set nobody did. `at` is when a notification button was
 * tapped (sessionNotify.ts `onSessionAction`), so a tap made with the app closed is logged at its own time.
 */
export function runShortcut(action: ShortcutAction, at?: number): "workout" | "today" | "recovery" {
  const s = useApp.getState();
  if (!s.ready || !s.profile.onboarded) return "today";
  if (action === "muscles") return "recovery";
  if (action === "coach") {
    // The chat listens for this, and a cold start keeps the request until the launcher mounts.
    requestCoachOpen();
    return "today";
  }
  if (action === "start") {
    if (!s.active) s.start();
    return useApp.getState().active ? "workout" : "today";
  }
  if (!s.active) return "today";
  if (action === "log") {
    // The countdown already logged this set by itself when the app woke (timerRun.ts absorbLogTap).
    if (absorbLogTap(at)) return "workout";
    // A hold timed on the phone: Log set from the lock screen saves the seconds held, as on the workout screen.
    holdForLog(s, at);
    useApp.getState().logSet(at);
  } else if (action === "taken") s.takenSwap();
  else s.addRest(30);
  return "workout";
}

/** The ?do= action on a web link (manifest shortcuts), if any. */
export function linkAction(search: string): ShortcutAction | null {
  const a = new URLSearchParams(search).get("do");
  return isShortcut(a) ? a : null;
}
