import type { Message } from "@/lib/i18n";

// Text for keys starting "forged." and "ych.", in every language. English is the source.

export const en = {
  "forged.cardTitle": "Forged {year} is ready",
  "forged.cardBody": "Your year in lifting, page by page.",
  "forged.open": "Open Forged {year}",
  "forged.close": "Close",
  "forged.back": "‹ Today",
  "forged.kicker": "Your year in lifting",
  "forged.coverLine": "Powered by the sessions you logged.",
  "forged.thinTitle": "Your forge is just warming up",
  "forged.thinBody": "Log a few more workouts this year and Forged fills in. Meanwhile, commit to the New Year challenge.",
  "forged.next": "Next page",
  "forged.prev": "Previous page",
  "forged.pageOf": "Page {n} of {total}",
  "forged.showedUp": "You showed up in {year}.",
  "forged.workouts": "workouts",
  "forged.hours": "hours under the bar",
  "forged.streak": "{n}-week streak",
  "forged.streakRange": "{from} – {to}",
  "forged.monthBest": "Best month",
  "forged.lifted": "Every rep adds up.",
  "forged.liftedLike": "More than {thing}.",
  "forged.bestMonthLine": "{month} carried the volume.",
  "forged.stronger": "The bar moved.",
  "forged.prs": "{n} personal bests",
  "forged.improved": "Biggest gains",
  "forged.gainLine": "{name}: +{pct}%",
  "forged.heaviest": "Heaviest bar · {name}",
  "forged.persona.kicker": "How you trained",
  "forged.persona.consistency": "The reliable",
  "forged.persona.consistency.d": "Week after week, you kept the fire lit.",
  "forged.persona.volume": "The tonnage smith",
  "forged.persona.volume.d": "You piled on the work and the bar felt it.",
  "forged.persona.prHunter": "The record breaker",
  "forged.persona.prHunter.d": "New bests kept landing on your log.",
  "forged.persona.comeback": "The comeback",
  "forged.persona.comeback.d": "You left and came back stronger for it.",
  "forged.persona.nightOwl": "The night shift",
  "forged.persona.nightOwl.d": "Most of your sessions started after dark.",
  "forged.persona.allRounder": "The all-rounder",
  "forged.persona.allRounder.d": "A balanced year across the forge.",
  "forged.summary": "Forged {year}",
  "forged.share": "Share my year",
  "forged.publish": "Copy public link",
  "forged.published": "Public link copied",
  "forged.publishNeedAccount": "Sign in to publish a public link.",
  "forged.shareHint": "Story cards and a link, if you want one.",
  "forged.toChallenge": "Forge the new year",
  "forged.monthRibbon": "Year",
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
export const tr: Partial<Record<Key, Message>> = { ...copy };
export const pl: Partial<Record<Key, Message>> = { ...copy };
