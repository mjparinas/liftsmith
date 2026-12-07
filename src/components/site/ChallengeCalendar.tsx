"use client";

// The calendar on a 30-day challenge page (ChallengeView.tsx, docs/decisions/thirty-day-challenges.md): pick a level,
// see its 30 days, tick them off on the page, print them as one page that carries the site's address and a code to
// scan, or join in the app at that level. Every word and number comes from the server as props, so no catalogue
// reaches the browser. Ticks live in this browser only (one localStorage key per challenge and level), never sent.
import Link from "next/link";
import { useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

import { Mascot } from "@/components/app/Mascot";
import { fill } from "@/lib/siteLang";
import { THIRTY_DAYS, type ThirtyLevel } from "@/lib/thirtyDay";

export interface CalendarLevel {
  level: ThirtyLevel;
  label: string;
  /** "Day 1 is 15 reps and day 30 is 100 reps…" */
  intro: string;
  /** "Day 2 is your first big jump, from 15 reps to 20 reps." */
  jump: string;
  /** The exercise at this level, when it differs from the others ("Knee push-up"). */
  lift: string;
  days: { day: number; rest: boolean; amount: string }[];
  /** The app's challenge screen at this level. */
  join: string;
}

export interface CalendarWords {
  level: string;
  day: string;
  rest: string;
  print: string;
  printNote: string;
  join: string;
  joinBody: string;
  tickHint: string;
  progress: string;
  finished: string;
  finishedBody: string;
  keepGoing: string;
  sheetName: string;
  sheetStart: string;
  sheetFoot: string;
  qr: string;
  unit: string;
}

export const ticksKey = (id: string, level: ThirtyLevel) => `ls.challenge.${id}~${level}`;

const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** The days ticked, from what was saved: whole days 1 to 30 only, in order, each once. */
export function parseTicks(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= THIRTY_DAYS))].sort((a, b) => a - b);
  } catch {
    return [];
  }
}

function useTicks(key: string): [number[], (next: number[]) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );
  const ticks = useMemo(() => parseTicks(raw), [raw]);
  const save = useCallback(
    (next: number[]) => {
      try {
        if (next.length) localStorage.setItem(key, JSON.stringify(next));
        else localStorage.removeItem(key);
      } catch {
        // Storage blocked (private mode): the page still works, it just won't remember.
      }
      listeners.forEach((fn) => fn());
    },
    [key],
  );
  return [ticks, save];
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className="text-accent print:hidden">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.2 8.4 6.5 11.6 12.8 4.8"
      />
    </svg>
  );
}

export function ChallengeCalendar({
  id,
  name,
  levels,
  words,
  site,
  qr,
  cta,
}: {
  /** The challenge's id, for the key its ticks are kept under. */
  id: string;
  name: string;
  levels: CalendarLevel[];
  words: CalendarWords;
  /** The page's address as printed ("www.getliftsmith.com/challenges/…"). */
  site: string;
  /** The code printed on the sheet (drawn on the server). */
  qr: ReactNode;
  cta: string;
}) {
  const [pick, setPick] = useState<ThirtyLevel>("beginner");
  const lv = levels.find((l) => l.level === pick) ?? levels[0]!;
  const [ticks, save] = useTicks(ticksKey(id, lv.level));
  const furthest = ticks.length ? ticks[ticks.length - 1]! : 0;
  const finished = ticks.includes(THIRTY_DAYS);
  const toggle = (day: number) => save(ticks.includes(day) ? ticks.filter((d) => d !== day) : [...ticks, day].sort((a, b) => a - b));
  return (
    <div>
      <div role="group" aria-label={words.level} className="print-hide flex flex-wrap gap-2">
        {levels.map((l) => (
          <button
            key={l.level}
            type="button"
            aria-pressed={l.level === pick}
            onClick={() => setPick(l.level)}
            className={`press inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
              l.level === pick ? "border-accent bg-accent/15 text-ink" : "border-line text-muted"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <p className="print-hide mt-3 max-w-3xl text-muted">{lv.intro}</p>
      {lv.jump && <p className="print-hide mt-1 max-w-3xl text-muted">{lv.jump}</p>}

      <div className="print-hide mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="num font-semibold" aria-live="polite">
          {furthest > 0 ? fill(words.progress, { n: furthest }) : ""}
        </p>
        <p className="text-sm text-muted">{words.tickHint}</p>
      </div>

      <section className="print-sheet card mt-3 p-4 md:p-6" aria-label={`${name} · ${lv.label}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-xl font-extrabold tracking-tight">{name}</h3>
          <p className="text-sm font-semibold text-muted">
            {lv.label} · {lv.lift} · {words.unit}
          </p>
        </div>
        <div className="print-only mt-3 grid grid-cols-2 gap-6 text-sm">
          <p className="border-b border-line pb-1">{words.sheetName}:</p>
          <p className="border-b border-line pb-1">{words.sheetStart}:</p>
        </div>
        <ol className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
          {lv.days.map((d) => {
            const label = words.day.replace("{n}", String(d.day));
            if (d.rest)
              return (
                <li key={d.day} className="flex min-h-16 flex-col justify-between rounded-xl border border-line p-2 opacity-70">
                  <span className="flex items-center justify-between text-xs text-muted">
                    <span>{label}</span>
                    <span className="inline-block size-4 rounded border border-line" aria-hidden />
                  </span>
                  <span className="num mt-1 text-lg font-bold">{words.rest}</span>
                </li>
              );
            const done = ticks.includes(d.day);
            return (
              <li key={d.day}>
                <button
                  type="button"
                  aria-pressed={done}
                  aria-label={`${label}, ${d.amount} ${words.unit}`}
                  onClick={() => toggle(d.day)}
                  className={`press flex min-h-16 w-full flex-col justify-between rounded-xl border p-2 text-left ${
                    done ? "border-accent bg-accent/15" : "border-line"
                  }`}
                >
                  <span className="flex w-full items-center justify-between text-xs text-muted">
                    <span>{label}</span>
                    {done ? (
                      <>
                        <Check />
                        <span className="hidden size-4 rounded border border-line print:inline-block" aria-hidden />
                      </>
                    ) : (
                      <span className="inline-block size-4 rounded border border-line" aria-hidden />
                    )}
                  </span>
                  <span className="num mt-1 text-lg font-bold">{d.amount}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="print-only mt-4 flex items-center justify-between gap-4 text-sm">
          <p>{words.sheetFoot.replace("{site}", site)}</p>
          <div className="flex items-center gap-2">
            <span className="text-xs">{words.qr}</span>
            <span className="block size-20">{qr}</span>
          </div>
        </div>
      </section>

      {finished && (
        <div className="print-hide card-tint mt-4 flex items-center gap-4 p-4 md:p-5" style={{ ["--tint" as string]: "var(--color-mint)" }}>
          <Mascot mood="cheer" size={72} className="shrink-0" />
          <div>
            <p className="text-xl font-extrabold tracking-tight">{words.finished}</p>
            <p className="mt-1 text-muted">{words.finishedBody}</p>
          </div>
        </div>
      )}

      <div className="print-hide mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          data-cta={`${cta}-print`}
          className="press inline-flex min-h-12 items-center rounded-2xl border border-line px-6 font-semibold"
        >
          {words.print}
        </button>
        <Link
          href={lv.join}
          prefetch={false}
          data-cta={finished ? `${cta}-keep-going` : `${cta}-join`}
          className="press btn-primary inline-flex min-h-12 items-center rounded-2xl px-6 font-semibold"
        >
          {finished ? words.keepGoing : words.join}
        </Link>
      </div>
      <p className="print-hide mt-2 text-sm text-muted">{words.printNote}</p>
      <p className="print-hide mt-1 text-sm text-muted">{words.joinBody}</p>
    </div>
  );
}
