"use client";

// The public strength standards tool (/tools/strength-standards/): one lift against the app's own standards
// (strength.ts), adjusted for body weight, age and sex, with the estimated max at each percentile, and the real
// median of Liftsmith lifters the same sex and size when that group is big enough (/api/standards/medians/).
// Nothing the visitor enters is stored or sent.
import { useEffect, useState } from "react";

import { BumpField } from "@/components/app/ui";
import { canSend } from "@/lib/analytics";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { parseMedians } from "@/lib/liveStandards";
import { estimate } from "@/lib/onerm";
import { fill } from "@/lib/siteLang";
import { bandOf, isStandardLift, MIN_CELL, type LiveMedian } from "@/lib/standardLifts";
import { liftStanding } from "@/lib/strength";
import { standardsToolQuery } from "@/lib/toolQuery";
import type { Unit } from "@/lib/types";
import { fmtNum, fromKg, toKg } from "@/lib/units";
import type { StandardsUi } from "@/locales/site/tools/types";

import { chip } from "./chip";
import { useToolQuery } from "./useToolQuery";
import { WARMUP_LIFTS } from "./WarmupCalculator";

/** The calculator's words in English; translated pages pass their own (src/locales/site/tools/). */
export const STANDARDS_EN: StandardsUi = {
  unitsSex: "Units and sex",
  man: "Man",
  woman: "Woman",
  lift: "Lift",
  lifts: {
    "back-squat": "Squat",
    "bench-press": "Bench",
    deadlift: "Deadlift",
    "overhead-press": "Press",
    "barbell-row": "Row",
  },
  bw: "Body weight ({unit})",
  bwAria: "body weight",
  age: "Age",
  ageAria: "age",
  weight: "Weight lifted ({unit})",
  weightAria: "weight lifted",
  reps: "Reps (to failure)",
  repsAria: "reps",
  e1rm: "Estimated one-rep max {weight}",
  noE1rm: "–",
  standing: "Stronger than about {n}% of trained lifters like you",
  enterSet: "Enter a set to see where you stand",
  tableCaption: "Estimated one-rep max at each percentile, for your body weight, age and sex",
  typical: "50th (typical intermediate)",
  nth: "{n}th",
  note: "An estimate from typical standards, not a ranking of real people. It compares like with like: the same body weight, and adjusted for age and sex.",
  nextGoal: "+{gap} on your estimate reaches the {n}th percentile.",
  topBand: "That's past the 95th percentile, the top of this table. Strong lifting: now keep it.",
  median: "The middle Liftsmith lifter your sex and body weight estimates {weight} (from {n} lifters).",
  medianBehind: "You're {gap} away.",
  medianPast: "You're {gap} past them.",
  medianLevel: "You're level with them.",
};

/** The live cells, fetched once. Null on the static export, offline, or when the server has none. */
function useMedians(): LiveMedian[] | null {
  const [cells, setCells] = useState<LiveMedian[] | null>(null);
  useEffect(() => {
    if (!canSend()) return;
    const ctl = new AbortController();
    fetch("/api/standards/medians/", { signal: ctl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ cells?: unknown }>) : null))
      .then((j) => setCells(j ? parseMedians(j.cells) : null))
      .catch(() => {});
    return () => ctl.abort();
  }, []);
  return cells;
}

export function StrengthStandards({ t = STANDARDS_EN }: { t?: StandardsUi }) {
  const [st, setSt] = useToolQuery(standardsToolQuery);
  const { unit, sex, lift, bw, age, weight, reps } = st;
  const cells = useMedians();
  const switchUnit = (u: Unit) => setSt({ unit: u, bw: u === "kg" ? "80" : "175", weight: u === "kg" ? "80" : "185" });
  const ex = EXERCISE_BY_ID.get(lift)!;
  const bwKg = toKg(Number(bw) || 0, unit);
  const e1rm = estimate(toKg(Number(weight) || 0, unit), Math.max(1, Math.round(Number(reps) || 1)));
  const standing = liftStanding(ex, e1rm, bwKg, Number(age) || null, sex);
  const show = (kg: number) => `${fmtNum(Math.round(fromKg(kg, unit)))} ${unit}`;
  const plate = unit === "kg" ? 2.5 : 5;
  const gapOf = (kg: number, round: (x: number) => number) => `${fmtNum(round(fromKg(kg, unit) / plate) * plate)} ${unit}`;
  const next = standing.steps.find((x) => x.e1rm > e1rm);
  const cell =
    bwKg > 0 && isStandardLift(lift)
      ? cells?.find((c) => c.lift === lift && c.sex === sex && c.band === bandOf(sex, bwKg) && c.n >= MIN_CELL)
      : undefined;
  const medianGap = cell ? fromKg(cell.p50 - e1rm, unit) : 0;
  const level = Math.abs(medianGap) < plate / 2;
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0">
      <div className="card space-y-5 p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.unitsSex}>
          {(["kg", "lb"] as const).map((u) => (
            <button key={u} type="button" aria-pressed={unit === u} className={chip(unit === u)} onClick={() => switchUnit(u)}>
              {u}
            </button>
          ))}
          {(["male", "female"] as const).map((x) => (
            <button key={x} type="button" aria-pressed={sex === x} className={chip(sex === x)} onClick={() => setSt({ sex: x })}>
              {x === "male" ? t.man : t.woman}
            </button>
          ))}
        </div>
        <div>
          <span className="font-semibold" id="lift-l">
            {t.lift}
          </span>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="lift-l">
            {WARMUP_LIFTS.map(([id]) => (
              <button key={id} type="button" aria-pressed={lift === id} className={chip(lift === id)} onClick={() => setSt({ lift: id })}>
                {t.lifts[id] ?? id}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bw" className="font-semibold">
              {fill(t.bw, { unit })}
            </label>
            <BumpField
              id="bw"
              label={t.bwAria}
              className="mt-2"
              value={bw}
              onChange={(v) => setSt({ bw: v })}
              step={unit === "kg" ? 0.5 : 1}
              start={unit === "kg" ? 80 : 175}
              min={0}
              max={unit === "kg" ? 250 : 550}
            />
          </div>
          <div>
            <label htmlFor="age" className="font-semibold">
              {t.age}
            </label>
            <BumpField
              id="age"
              label={t.ageAria}
              className="mt-2"
              value={age}
              onChange={(v) => setSt({ age: v })}
              step={1}
              start={30}
              min={14}
              max={90}
            />
          </div>
          <div>
            <label htmlFor="weight" className="font-semibold">
              {fill(t.weight, { unit })}
            </label>
            <BumpField
              id="weight"
              label={t.weightAria}
              className="mt-2"
              value={weight}
              onChange={(v) => setSt({ weight: v })}
              step={unit === "kg" ? 2.5 : 5}
              start={unit === "kg" ? 80 : 185}
              min={0}
              max={unit === "kg" ? 500 : 1100}
            />
          </div>
          <div>
            <label htmlFor="reps" className="font-semibold">
              {t.reps}
            </label>
            <BumpField
              id="reps"
              label={t.repsAria}
              className="mt-2"
              value={reps}
              onChange={(v) => setSt({ reps: v })}
              step={1}
              start={5}
              min={1}
              max={20}
            />
          </div>
        </div>
      </div>
      <div className="card p-5" aria-live="polite">
        <p className="text-sm text-muted">{e1rm > 0 ? fill(t.e1rm, { weight: show(e1rm) }) : fill(t.e1rm, { weight: t.noE1rm })}</p>
        <p className="display mt-1 text-5xl font-extrabold">{e1rm > 0 ? `${standing.percentile}%` : "–"}</p>
        <p className="mt-1 font-semibold">{e1rm > 0 ? fill(t.standing, { n: String(standing.percentile) }) : t.enterSet}</p>
        {e1rm > 0 && (
          <p className="mt-2 text-sm">
            {next ? fill(t.nextGoal, { gap: gapOf(next.e1rm - e1rm, Math.ceil), n: String(next.pct) }) : t.topBand}
          </p>
        )}
        {e1rm > 0 && cell && (
          <p className="mt-2 text-sm text-muted">
            {fill(t.median, { weight: show(cell.p50), n: String(cell.n) })}{" "}
            {level
              ? t.medianLevel
              : fill(medianGap > 0 ? t.medianBehind : t.medianPast, { gap: gapOf(Math.abs(cell.p50 - e1rm), Math.round) })}
          </p>
        )}
        <table className="mt-5 w-full text-left tabular-nums">
          <caption className="pb-2 text-left text-sm text-muted">{t.tableCaption}</caption>
          <tbody>
            {standing.steps.map((x) => (
              <tr key={x.pct} className="border-t border-line">
                <th scope="row" className="py-2 font-normal text-muted">
                  {x.pct === 50 ? t.typical : fill(t.nth, { n: String(x.pct) })}
                </th>
                <td className="py-2 text-right font-semibold">{show(x.e1rm)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-muted">{t.note}</p>
      </div>
    </div>
  );
}
