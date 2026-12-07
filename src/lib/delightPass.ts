import type { MessageKey } from "@/locales/en";

import { t } from "./i18n";
import type { Goal } from "./types";

// Small moments from the delight pass (docs/decisions/delightful-extras.md): what each one says and when it shows.
// Everything is derived from events and the profile except the device-only "seen" flags under `liftsmith.dlt.`,
// which only stop a one-time moment from repeating on this device.

/** This workout closed the weekly goal: more days were needed before it and none after. */
export const goalMetNow = (before: { needed: number }, after: { needed: number }) => before.needed > 0 && after.needed === 0;

/**
 * The line "How did it feel?" leaves after an answer, true to what progression.ts does with it: too easy adds a
 * step (a rep or the weight) next time, too hard takes one off, and about right records nothing, so the usual
 * double progression carries on.
 */
export function feedbackLine(rating: -1 | 0 | 1, name: string): string {
  return t(rating > 0 ? "dlt.fb.up" : rating < 0 ? "dlt.fb.down" : "dlt.fb.same", { name });
}

/** How long the feedback line stays before the rest card moves on. */
export const FEEDBACK_LINE_MS = 2000;

/** The 30-day challenge days with a toast of their own (day 30 has its finish). */
export function thirtyMark(day: number): MessageKey | null {
  return day === 7 ? "dlt.c30.week1" : day === 15 ? "dlt.c30.half" : day === 21 ? "dlt.c30.week3" : null;
}

const WELCOME: Record<Goal, MessageKey> = {
  strength: "dlt.welcome.strength",
  muscle: "dlt.welcome.muscle",
  general: "dlt.welcome.general",
};

/** Today's first-workout card, from the setup answers: the length, the gym and the goal, then how the weights start. */
export function welcomeLines(
  p: { goal: Goal; minutes: number; known: boolean },
  gym: string,
): { title: string; body: string; weights: string } {
  return {
    title: t("dlt.welcome.title"),
    body: t(WELCOME[p.goal] ?? WELCOME.general, { min: p.minutes, gym }),
    weights: t(p.known ? "dlt.welcome.known" : "dlt.welcome.light"),
  };
}

/** Every planned day of the week has a workout on it. */
export const weekKept = (states: readonly string[]) => states.length > 0 && states.every((s) => s === "done");

/** A program picked on Programs, waiting to be greeted on Today. */
export interface ProgramPick {
  id: string;
  at: number;
}

/** The greeting shows while today's plan is that program and nothing has been trained since the pick. */
export function pickShows(pick: ProgramPick | null, programId: string | undefined, starts: readonly number[]): boolean {
  return !!pick && pick.id === programId && !starts.some((s) => s >= pick.at);
}

const KEY = "liftsmith.dlt.";

export function readFlag(name: string): string | null {
  try {
    return localStorage.getItem(KEY + name);
  } catch {
    return null;
  }
}

export function writeFlag(name: string, value: string): void {
  try {
    localStorage.setItem(KEY + name, value);
  } catch {}
}

export function clearFlag(name: string): void {
  try {
    localStorage.removeItem(KEY + name);
  } catch {}
}

/** Programs calls this on a pick; Today reads it once. */
export const notePick = (id: string, at = Date.now()) => writeFlag("program", JSON.stringify({ id, at }));

export function readPick(): ProgramPick | null {
  try {
    const v = JSON.parse(readFlag("program") ?? "null") as ProgramPick | null;
    return v && typeof v.id === "string" && typeof v.at === "number" ? v : null;
  } catch {
    return null;
  }
}
