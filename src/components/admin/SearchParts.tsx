"use client";

// What the Traffic tab's Google Search and Bing Search sections share: the number helpers, the four tiles, the chart
// by day and the section itself (fetch, "Check again", loading, not set up, error). Each section keeps its own report.
import { useEffect, useState, type ReactNode } from "react";

import { dayNumber, type SearchRow, type SearchTotals } from "@/lib/searchConsole";

import { fmtDay, fmtInt, fmtPct, LineChart, Tile } from "./charts";
import { CardBones, Loading, TileBones } from "./Skeletons";

export const delta = (a: number, b: number) => (b > 0 ? (a - b) / b : null);
export const pos = (n: number) => n.toFixed(1);
export const shortDate = (d: string) => fmtDay(dayNumber(d));

export function rowsTable(rows: SearchRow[], label: (k: string) => string) {
  return rows.map((r) => [label(r.key), fmtInt(r.clicks), fmtInt(r.impressions), fmtPct(r.ctr), pos(r.position)]);
}
export const COLUMNS = ["Clicks", "Shown", "Click rate", "Position"];

/** Clicks, times shown, click rate and position against the period before. A position is shown only when `has…` says so. */
export function SearchTiles({
  engine,
  now,
  before,
  hasPosition,
  hadPosition,
}: {
  engine: string;
  now: SearchTotals;
  before: SearchTotals;
  hasPosition: boolean;
  hadPosition: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Tile
        label={`Clicks from ${engine}`}
        value={fmtInt(now.clicks)}
        delta={delta(now.clicks, before.clicks)}
        sub="vs the period before"
      />
      <Tile
        label="Times shown"
        value={fmtInt(now.impressions)}
        delta={delta(now.impressions, before.impressions)}
        sub={`in ${engine} results`}
      />
      <Tile label="Click rate" value={fmtPct(now.ctr)} sub={before.impressions ? `${fmtPct(before.ctr)} the period before` : undefined} />
      <Tile
        label="Average position"
        value={hasPosition ? pos(now.position) : "—"}
        sub={hadPosition ? `${pos(before.position)} the period before (lower is better)` : "1 is the top of the page"}
      />
    </div>
  );
}

export function DailyChart({ engine, daily }: { engine: string; daily: { date: string; clicks: number; impressions: number }[] }) {
  return (
    <LineChart
      rows={daily.map((d) => ({ day: dayNumber(d.date), clicks: d.clicks, impressions: d.impressions }))}
      x="day"
      lines={[
        { key: "clicks", label: "Clicks" },
        { key: "impressions", label: "Times shown" },
      ]}
      xLabel={fmtDay}
      label={`Clicks and times shown in ${engine} a day`}
    />
  );
}

type Part<R> = { state: "ok"; report: R } | { state: "setup"; setup: string } | { state: "error"; error: string };

/** One search engine's section for the panel's period, read from `api` and drawn by `report`. */
export function SearchSection<R>({
  days,
  api,
  id,
  title,
  about,
  source,
  className = "",
  report,
}: {
  days: number;
  api: string;
  id: string;
  title: string;
  about: ReactNode;
  /** Where the numbers come from, for "Reading …" and "Couldn't read …". */
  source: string;
  className?: string;
  report: (r: R) => ReactNode;
}) {
  const [round, setRound] = useState(0);
  // The answer is kept with the request it answers, so a new period or "Check again" shows as loading at once.
  const key = `${days}:${round}`;
  const [got, setGot] = useState<{ key: string; part: Part<R> } | null>(null);
  const part = got?.key === key ? got.part : null;
  useEffect(() => {
    let live = true;
    const done = (p: Part<R>) => live && setGot({ key: `${days}:${round}`, part: p });
    fetch(`${api}?days=${days}${round ? "&refresh=1" : ""}`)
      .then(async (res) => {
        const j = (await res.json().catch(() => ({}))) as Part<R> & { error?: string };
        done(res.ok ? j : { state: "error", error: j.error ?? `Answered ${res.status}.` });
      })
      .catch(() => done({ state: "error", error: "Didn't load." }));
    return () => {
      live = false;
    };
  }, [api, days, round]);
  return (
    <section aria-labelledby={id} aria-busy={!part} className={`space-y-4 ${className} ${part?.state === "setup" ? "order-last" : ""}`}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={id} className="text-lg font-bold">
            {title}
          </h2>
          <p className="text-xs text-muted">{about}</p>
        </div>
        <button
          type="button"
          disabled={!part}
          onClick={() => setRound((n) => n + 1)}
          className="press rounded-lg border border-line px-3 py-1.5 text-sm disabled:opacity-50"
        >
          {part ? "Check again" : "Checking…"}
        </button>
      </div>
      {!part ? (
        <Loading label={`Reading ${source}`} className="space-y-4">
          <TileBones />
          <CardBones body="chart" />
        </Loading>
      ) : part.state === "ok" ? (
        report(part.report)
      ) : part.state === "setup" ? (
        <p className="card p-4 text-sm">
          <span className="font-semibold">Not set up.</span> {part.setup}
        </p>
      ) : (
        <p className="card p-4 text-sm text-bad">
          Couldn&apos;t read {source}: {part.error}
        </p>
      )}
    </section>
  );
}
