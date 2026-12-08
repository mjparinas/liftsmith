import type { Message } from "@/lib/i18n";

// Text for keys starting "ych.", New Year challenge (docs/decisions/forged.md), in every language. English is the source.

export const en = {
  "ych.title": "New Year’s Challenge",
  "ych.range": "{from} – {to}",
  "ych.body": "Pick a workout goal by 31 January and earn the {year} badge.",
  "ych.pick": "Pick a goal",
  "ych.goal4": "Log 4 workouts",
  "ych.goal4.d": "A gentle restart by 31 Jan.",
  "ych.goal8": "Log 8 workouts",
  "ych.goal8.d": "Start fresh with 8 by 31 Jan.",
  "ych.goal12": "Log 12 workouts",
  "ych.goal12.d": "A stretch of 12 by 31 Jan.",
  "ych.join": "Join challenge",
  "ych.late": "Everything you log from 1 Dec counts, even if you join late.",
  "ych.progress": "{n} of {goal}",
  "ych.done": "Challenge complete",
  "ych.cardTitle": "New Year’s Challenge",
  "ych.cardJoin": "Pick your goal for {year}",
  "ych.daysLeft": { one: "· {count} day left", other: "· {count} days left" },
} as const;

type Key = keyof typeof en;

/** Temporary English stand-ins until each language is filled; missing keys still fall back to `en`. */
const copy = en as Partial<Record<Key, Message>>;

export const es: Partial<Record<Key, Message>> = { ...copy };
export const fr: Partial<Record<Key, Message>> = { ...copy };
export const de: Partial<Record<Key, Message>> = { ...copy };
export const it: Partial<Record<Key, Message>> = { ...copy };
export const ja: Partial<Record<Key, Message>> = { ...copy };
export const pt: Partial<Record<Key, Message>> = { ...copy };
export const ko: Partial<Record<Key, Message>> = { ...copy };
export const pl: Partial<Record<Key, Message>> = { ...copy };
export const tr: Partial<Record<Key, Message>> = { ...copy };
