"use client";

import { convertedInput, convertWeight, fmt, otherUnit, validNum } from "@/lib/publicToolQuery";
import { converterQuery, nearestDumbbell } from "@/lib/publicWeightConverter";
import type { Unit } from "@/lib/types";
import { LB } from "@/lib/unitMath";

import { chip } from "./chip";
import { TOOL_GRID, ToolChoice, ToolField, ToolUnits } from "./PublicToolControls";
import { useToolQuery } from "./useToolQuery";

const QUICK: Record<Unit, number[]> = { kg: [10, 20, 40, 60, 80, 100, 140], lb: [25, 45, 95, 135, 185, 225, 315] };

export function WeightConverter({ dumbbells }: { dumbbells: Record<Unit, number[]> }) {
  const [s, set] = useToolQuery(converterQuery);
  const u = s.unit;
  const to = otherUnit(u);
  const w = validNum(s.weight, 0, 2000);
  const count = s.count === "2" ? 2 : 1;
  const near = w !== null && w > 0 ? nearestDumbbell(w, u, dumbbells) : null;
  const rack = dumbbells[to];
  const withinRack = near !== null && convertWeight(w!, u, to) >= rack[0]! && convertWeight(w!, u, to) <= rack[rack.length - 1]!;
  return (
    <div className={TOOL_GRID}>
      <div className="card space-y-5 p-5">
        <ToolUnits unit={u} onChange={(unit) => set({ unit, weight: convertedInput(s.weight, u, unit) })} />
        <ToolField
          id="convert-weight"
          label={`Weight (${u})`}
          value={s.weight}
          onChange={(weight) => set({ weight })}
          step={u === "kg" ? 1.25 : 2.5}
          min={0}
          max={2000}
          start={u === "kg" ? 20 : 45}
        />
        <ToolChoice
          label="How many"
          value={s.count}
          options={[
            ["1", "One weight"],
            ["2", "A pair of dumbbells"],
          ]}
          onChange={(c) => set({ count: c })}
        />
        <div>
          <p className="mb-2 font-semibold">Common weights</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Common weights">
            {QUICK[u].map((q) => (
              <button key={q} type="button" aria-pressed={w === q} className={chip(w === q)} onClick={() => set({ weight: String(q) })}>
                {q} {u}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="card p-5" aria-live="polite" data-testid="tool-result">
        {w !== null ? (
          <>
            <p className="text-sm text-muted">
              {fmt(w)} {u} is
            </p>
            <p className="display mt-1 text-5xl font-extrabold break-words">
              {fmt(convertWeight(w, u, to))} {to}
            </p>
            <p className="mt-2 text-sm text-muted">
              {u === "kg" ? `${fmt(w)} ÷ ${LB} = ${fmt(convertWeight(w, u, to))}` : `${fmt(w)} × ${LB} = ${fmt(convertWeight(w, u, to))}`}
            </p>
            {count === 2 && (
              <p className="mt-4 font-semibold">
                Two together: {fmt(w * 2)} {u}, or {fmt(convertWeight(w * 2, u, to))} {to}.
              </p>
            )}
            {near && withinRack && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="font-semibold">
                  Closest common dumbbell: {fmt(near.weight)} {to}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {fmt(near.weight)} {to} is {fmt(near.converted)} {u}.{" "}
                  {Math.abs(near.converted - w) < 0.005
                    ? "That's the same weight."
                    : `That's ${fmt(Math.abs(near.converted - w))} ${u} ${near.converted > w ? "heavier" : "lighter"} than the weight you entered.`}
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="text-muted">Enter a weight from 0 to 2000 {u}.</p>
        )}
      </div>
    </div>
  );
}
