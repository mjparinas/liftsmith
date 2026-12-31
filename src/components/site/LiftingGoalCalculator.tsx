"use client";

import { useMemo } from "react";

import {
  EXPERIENCE_OPTIONS,
  GOAL_LIFTS,
  goalFromState,
  goalQuery,
  MAX_LIFT,
  weeksText,
  type GoalToolState,
} from "@/lib/publicLiftingTools";
import { convertedInput, convertWeight, fmt, fromKg, showWeight } from "@/lib/publicToolQuery";
import type { Unit } from "@/lib/types";

import { TOOL_GRID, ToolChoice, ToolField, ToolUnits } from "./PublicToolControls";
import { useToolQuery } from "./useToolQuery";

const mainQuery = goalQuery();

export interface FixedMilestone {
  value: number;
  unit: Unit;
}

function rounded(kg: number, unit: Unit): string {
  return `${fmt(Math.round(fromKg(kg, unit) * 2) / 2)} ${unit}`;
}

export function LiftingGoalCalculator({ initial, milestone }: { initial?: GoalToolState; milestone?: FixedMilestone }) {
  const spec = useMemo(() => (initial ? goalQuery(initial) : mainQuery), [initial]);
  const [s, set] = useToolQuery(spec);
  const r = useMemo(() => goalFromState(s, milestone), [s, milestone]);
  const u = s.unit;
  const step = u === "kg" ? 2.5 : 5;
  const targetText = milestone ? `${fmt(milestone.value)} ${milestone.unit}` : r ? showWeight(r.target, u) : "";
  const liftName = GOAL_LIFTS.find(([id]) => id === s.lift)?.[1] ?? "Lift";

  const switchUnit = (next: Unit) =>
    set({
      unit: next,
      weight: convertedInput(s.weight, u, next),
      target: convertedInput(s.target, u, next),
    });

  return (
    <div className={TOOL_GRID}>
      <div className="card space-y-5 p-5">
        <ToolUnits unit={u} onChange={switchUnit} />
        {milestone ? (
          <p className="font-semibold">
            {liftName} goal: {targetText}
            {u !== milestone.unit ? ` (${fmt(convertWeight(milestone.value, milestone.unit, u))} ${u})` : ""}
          </p>
        ) : (
          <ToolChoice label="Lift" value={s.lift} options={GOAL_LIFTS} onChange={(lift) => set({ lift })} />
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ToolField
            id="goal-weight"
            label={`Weight lifted (${u})`}
            value={s.weight}
            onChange={(weight) => set({ weight })}
            step={step}
            min={0}
            max={MAX_LIFT[u]}
            start={u === "kg" ? 60 : 135}
          />
          <ToolField
            id="goal-reps"
            label="Reps (to failure)"
            value={s.reps}
            onChange={(reps) => set({ reps })}
            min={1}
            max={12}
            start={5}
          />
        </div>
        <p className="text-sm text-muted">Use a recent hard set of 1 to 12 reps, or enter a known one-rep max with 1 rep.</p>
        {!milestone && (
          <ToolField
            id="goal-target"
            label={`Target one-rep max (${u})`}
            value={s.target}
            onChange={(target) => set({ target })}
            step={step}
            min={0}
            max={MAX_LIFT[u]}
            start={u === "kg" ? 100 : 225}
          />
        )}
        <ToolChoice label="Experience" value={s.exp} options={EXPERIENCE_OPTIONS} onChange={(exp) => set({ exp })} />
      </div>
      <div className="card p-5" aria-live="polite" data-testid="tool-result">
        {r ? (
          <>
            <p className="text-sm text-muted">
              {liftName}: estimated one-rep max now {rounded(r.current, u)}
            </p>
            <p className="display mt-1 text-4xl font-extrabold md:text-5xl">{weeksText(r.likely)}</p>
            {r.likely === 0 ? (
              <p className="mt-2 font-semibold">
                Your estimated max is already at or above {targetText}. Choose a new target, or work on lifting this weight for more reps.
              </p>
            ) : r.likely === null ? (
              <p className="mt-2 font-semibold">
                This model doesn&apos;t reach {targetText} within five years at your current pace. Set an intermediate goal and recalculate
                as you train.
              </p>
            ) : (
              <p className="mt-2 font-semibold">
                Estimated time to a {targetText} one-rep max, {rounded(r.target - r.current, u)} above where you are now.
              </p>
            )}
            {r.likely !== 0 && (
              <>
                <p className="mt-2 text-sm text-muted">
                  {r.fast === null ? "Even the faster pace is beyond five years." : `Faster pace: ${weeksText(r.fast)}.`}{" "}
                  {r.slow === null ? "Slower pace: over 5 years." : `Slower pace: ${weeksText(r.slow)}.`}
                </p>
                <p className="mt-2 text-sm text-muted">
                  Starts at {fmt(r.rate * 100)}% a month for your experience, slows as you gain, and allows for a deload after every four
                  build weeks.
                </p>
              </>
            )}
            <table className="num mt-5 w-full text-left text-sm">
              <caption className="pb-2 text-left text-sm text-muted">Projected one-rep max with consistent training</caption>
              <thead>
                <tr className="text-muted">
                  <th scope="col" className="py-2 font-normal">
                    After
                  </th>
                  <th scope="col" className="py-2 text-right font-normal">
                    Likely
                  </th>
                  <th scope="col" className="py-2 text-right font-normal">
                    Range
                  </th>
                </tr>
              </thead>
              <tbody>
                {r.checkpoints.map((c) => (
                  <tr key={c.months} className="border-t border-line">
                    <th scope="row" className="py-2 font-normal">
                      {c.months} months
                    </th>
                    <td className="py-2 text-right font-semibold">{rounded(c.mid, u)}</td>
                    <td className="py-2 text-right text-muted">
                      {fmt(Math.round(fromKg(c.low, u)))}–{fmt(Math.round(fromKg(c.high, u)))} {u}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <p className="text-muted">
            Enter a weight and target from 1 to {MAX_LIFT[u]} {u}, and a whole number of reps from 1 to 12.
          </p>
        )}
      </div>
    </div>
  );
}
