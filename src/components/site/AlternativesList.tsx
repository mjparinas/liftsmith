"use client";

import Link from "next/link";
import { useState } from "react";

export interface AltItem {
  id: string;
  name: string;
  why: string;
  /** The ids of the chips this swap gets round. */
  fits: string[];
}

export interface AltChip {
  id: string;
  label: string;
  /** What moves up when it's on, said under the chips. */
  note: string;
}

/** The alternatives page's list, with "What's stopping you?" chips that move the swaps that get round it to the top. */
export function AlternativesList({ items, chips }: { items: AltItem[]; chips: AltChip[] }) {
  const [on, setOn] = useState<string[]>([]);
  const score = (a: AltItem) => on.filter((c) => a.fits.includes(c)).length;
  // Array sort is stable, so ties keep the best-match order.
  const shown = on.length ? [...items].sort((a, b) => score(b) - score(a)) : items;
  const all = on.length ? items.filter((a) => score(a) === on.length).length : 0;
  const toggle = (id: string) => setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  return (
    <>
      {chips.length > 0 && (
        <div className="mt-6" role="group" aria-labelledby="alt-chips-h">
          <h2 id="alt-chips-h" className="text-lg font-semibold">
            What&apos;s stopping you?
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {chips.map((c) => {
              const pressed = on.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => toggle(c.id)}
                  className={`press inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold ${
                    pressed ? "border-accent bg-accent/15 text-ink" : "border-line bg-surface hover:border-accent/60"
                  }`}
                >
                  {pressed && <span aria-hidden>✓</span>}
                  {c.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 min-h-6 text-sm text-muted" aria-live="polite">
            {on.length > 0 &&
              `${chips
                .filter((c) => on.includes(c.id))
                .map((c) => c.note)
                .join(" ")} ${all} of ${items.length} fit${all === 1 ? "s" : ""} everything you picked.`}
          </p>
        </div>
      )}
      <ol className={`${chips.length ? "mt-4" : "mt-6"} space-y-3`}>
        {shown.map((a, i) => (
          <li key={a.id}>
            <Link href={`/exercises/${a.id}/`} className="card press flex items-start gap-4 p-4 hover:border-accent/60">
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/15 font-bold text-accent">
                {i + 1}
              </span>
              <span>
                <span className="block font-semibold">{a.name}</span>
                <span className="mt-0.5 block text-sm text-muted">{a.why}.</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
