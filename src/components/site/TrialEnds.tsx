"use client";

import { useSyncExternalStore } from "react";

import { fill } from "@/lib/siteLang";

const DAY = 86_400_000;
const noChange = () => () => {};

/**
 * "Free until 20 December": the day a trial started today would end, in the reader's own calendar. The page is
 * built ahead of time, so the date only appears in the browser; the line keeps its height until then.
 */
export function TrialEnds({ lang, days, words }: { lang: string; days: number; words: string }) {
  const date = useSyncExternalStore(
    noChange,
    () => new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, { day: "numeric", month: "long" }).format(Date.now() + days * DAY),
    () => null,
  );
  return <p className="mt-2 min-h-5 text-sm font-semibold">{date && fill(words, { date })}</p>;
}
