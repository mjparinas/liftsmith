"use client";

// The public one-rep max calculator (/tools/one-rep-max-calculator/): the app's own estimate (onerm.ts),
// with reps in reserve counted, a reps-to-weight table and every formula's answer. Nothing is stored or sent.
import { useSyncExternalStore } from "react";

import { BumpField } from "@/components/app/ui";
import { roundTo } from "@/lib/calculators";
import { allFormulas, estimate, MAX_RTF, repTable, weightForReps } from "@/lib/onerm";
import { fill } from "@/lib/siteLang";
import { oneRmToolQuery, shareableToolUrl } from "@/lib/toolQuery";
import { fmtNum, LB } from "@/lib/units";
import type { OneRmUi } from "@/locales/site/tools/types";

import { useToolQuery } from "./useToolQuery";

/** The next step under the estimate: a set of five with two reps to spare, the app's usual working set. */
export const NEXT_REPS = 5;
export const NEXT_LEFT = 2;

/** The working set for an estimated max (kg), rounded to a loadable weight in the lifter's unit. */
export function nextStep(e1rmKg: number, unit: "kg" | "lb"): { weight: number; pct: number } | null {
  if (!(e1rmKg > 0)) return null;
  const inUnit = (kg: number) => (unit === "kg" ? kg : kg / LB);
  const weight = roundTo(inUnit(weightForReps(e1rmKg, NEXT_REPS, NEXT_LEFT)), unit === "kg" ? 2.5 : 5);
  if (!(weight > 0)) return null;
  return { weight, pct: Math.round((weight / inUnit(e1rmKg)) * 100) };
}

const noSubscribe = () => () => {};
const canShare = () => typeof navigator.share === "function";
const noShare = () => false;

const chip = (on: boolean) =>
  `press min-h-11 rounded-full border px-4 text-sm ${on ? "border-accent/70 bg-accent/15 font-medium text-ink" : "border-line bg-surface text-muted"}`;

/** The calculator's words in English; translated pages pass their own (src/locales/site/tools/). */
export const ONERM_EN: OneRmUi = {
  units: "Units",
  weight: "Weight lifted ({unit})",
  weightAria: "weight",
  reps: "Reps",
  repsAria: "reps",
  left: "Reps you had left",
  failure: "0 (failure)",
  leftNote: "Counting the reps you had left makes the estimate much closer.",
  rough: "Estimates past 10 reps to failure are rougher.",
  estimate: "Estimated one-rep max",
  tableCaption: "Weight for each number of reps to failure",
  colReps: "Reps",
  colWeight: "Weight",
  colPct: "% of max",
  formulas: "How each formula sees it",
  formulasNote: "The estimate above averages the formulas that fit {n} reps to failure (marked ✓).",
  next: "Next step: train at {pct}%, {weight} for {reps} reps with {left} to spare.",
  share: "Share",
};

export function OneRmCalculator({ t = ONERM_EN }: { t?: OneRmUi }) {
  const [s, setS] = useToolQuery(oneRmToolQuery);
  const { unit, weight, reps, rir } = s;
  const toKg = (n: number) => (unit === "kg" ? n : n * LB);
  const fromKg = (n: number) => (unit === "kg" ? n : n / LB);
  const round = (n: number) => (unit === "kg" ? Math.round(n * 2) / 2 : Math.round(n));
  const w = Math.max(0, Number(weight) || 0);
  const r = Math.min(MAX_RTF, Math.max(1, Math.round(Number(reps) || 1)));
  const rtf = Math.min(MAX_RTF, r + rir);
  const kg = toKg(w);
  const e1rm = estimate(kg, rtf);
  const table = e1rm > 0 ? repTable(e1rm, 12) : [];
  const formulas = allFormulas(kg, rtf);
  const next = nextStep(e1rm, unit);
  const share = useSyncExternalStore(noSubscribe, canShare, noShare);
  const onShare = async () => {
    try {
      await navigator.share({ title: t.estimate, text: `${t.estimate}: ${fmtNum(round(fromKg(e1rm)))} ${unit}`, url: shareableToolUrl() });
    } catch {
      // Closed the share sheet: nothing to do.
    }
  };
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0">
      <div className="card space-y-5 p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.units}>
          {(["kg", "lb"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={unit === u}
              className={chip(unit === u)}
              onClick={() => setS({ unit: u, weight: u === "kg" ? "100" : "225" })}
            >
              {u}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="w" className="font-semibold">
            {fill(t.weight, { unit })}
          </label>
          <BumpField
            id="w"
            label={t.weightAria}
            className="mt-2"
            size="lg"
            value={weight}
            onChange={(v) => setS({ weight: v })}
            step={unit === "kg" ? 2.5 : 5}
            start={unit === "kg" ? 100 : 225}
            min={0}
            max={unit === "kg" ? 500 : 1100}
          />
        </div>
        <div>
          <label htmlFor="r" className="font-semibold">
            {t.reps}
          </label>
          <BumpField
            id="r"
            label={t.repsAria}
            className="mt-2"
            size="lg"
            value={reps}
            onChange={(v) => setS({ reps: v })}
            step={1}
            start={5}
            min={1}
            max={MAX_RTF}
          />
        </div>
        <div>
          <span className="font-semibold" id="rir-l">
            {t.left}
          </span>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="rir-l">
            {[0, 1, 2, 3, 4].map((n) => (
              <button key={n} type="button" aria-pressed={rir === n} className={chip(rir === n)} onClick={() => setS({ rir: n })}>
                {n === 0 ? t.failure : n === 4 ? "4+" : n}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">
            {t.leftNote} {r + rir > 10 ? t.rough : ""}
          </p>
        </div>
      </div>
      <div className="card p-5" aria-live="polite">
        <p className="text-sm text-muted">{t.estimate}</p>
        <p className="display mt-1 text-5xl font-extrabold">
          {e1rm > 0 ? fmtNum(round(fromKg(e1rm))) : "–"} <span className="text-2xl text-muted">{unit}</span>
        </p>
        {next && (
          <p className="mt-3 font-semibold" data-testid="onerm-next">
            {fill(t.next, {
              pct: String(next.pct),
              weight: `${fmtNum(next.weight)} ${unit}`,
              reps: String(NEXT_REPS),
              left: String(NEXT_LEFT),
            })}
          </p>
        )}
        {next && share && (
          <button
            type="button"
            className="press mt-3 min-h-11 rounded-full border border-line bg-surface px-5 text-sm font-medium"
            onClick={() => void onShare()}
          >
            {t.share}
          </button>
        )}
        {table.length > 0 && (
          <table className="mt-5 w-full text-sm">
            <caption className="sr-only">{t.tableCaption}</caption>
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 font-medium">{t.colReps}</th>
                <th className="py-1 font-medium">{t.colWeight}</th>
                <th className="py-1 font-medium">{t.colPct}</th>
              </tr>
            </thead>
            <tbody className="num">
              {table.map((t) => (
                <tr key={t.reps} className="border-t border-line/60">
                  <td className="py-1.5">{t.reps}</td>
                  <td className="py-1.5 font-semibold">
                    {fmtNum(round(fromKg(t.weight)))} {unit}
                  </td>
                  <td className="py-1.5 text-muted">{t.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {e1rm > 0 && (
        <div className="card p-5 md:col-span-2">
          <h2 className="font-semibold">{t.formulas}</h2>
          <p className="mt-1 text-sm text-muted">{fill(t.formulasNote, { n: rtf })}</p>
          <ul className="num mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
            {formulas.map((f) => (
              <li key={f.id} className="flex justify-between gap-2 rounded-xl border border-line px-3 py-2">
                <span>
                  {f.used ? "✓ " : ""}
                  {f.name} ({f.year})
                </span>
                <span className="font-semibold">{fmtNum(round(fromKg(f.e1rm)))}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
