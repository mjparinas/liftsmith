"use client";

import { PROTEIN_PER_KG } from "@/lib/calculators";
import { PROTEIN_WEIGHT, proteinFromState, proteinQuery } from "@/lib/publicNutritionTools";
import { convertedInput, fmt } from "@/lib/publicToolQuery";
import { MIN_AGE } from "@/lib/teen";
import { LB } from "@/lib/unitMath";

import { TOOL_GRID, ToolChoice, ToolField, ToolUnits } from "./PublicToolControls";
import { useToolQuery } from "./useToolQuery";

export function ProteinCalculator() {
  const [s, set] = useToolQuery(proteinQuery);
  const r = proteinFromState(s);
  const u = s.unit;
  const age = Number(s.age);
  const teen = s.age.trim() !== "" && age >= MIN_AGE && age < 18;
  const [lo, hi] = PROTEIN_WEIGHT[u];
  const goals = [["maintain", "Maintain"], ["bulk", "Build muscle"], ...(teen ? [] : ([["cut", "Lose fat"]] as const))] as const;
  const why = r
    ? {
        cut: "The top of the range, to help keep muscle while you lose fat.",
        maintain: "Enough to support training and recovery while your weight stays steady.",
        bulk: "Enough to build muscle; extra food for gaining goes mostly to carbs and fat.",
      }[r.goal]
    : "";
  return (
    <div className={TOOL_GRID}>
      <div className="card space-y-5 p-5">
        <ToolUnits unit={u} onChange={(unit) => set({ unit, weight: convertedInput(s.weight, u, unit) })} />
        <ToolField
          id="protein-weight"
          label={`Body weight (${u})`}
          value={s.weight}
          onChange={(weight) => set({ weight })}
          step={u === "kg" ? 0.5 : 1}
          min={0}
          max={hi}
          start={u === "kg" ? 75 : 165}
        />
        <ToolField id="protein-age" label="Age" value={s.age} onChange={(age) => set({ age })} min={0} max={100} start={30} />
        <ToolChoice
          label="Goal"
          value={teen && s.goal === "cut" ? "maintain" : s.goal}
          options={goals}
          onChange={(goal) => set({ goal })}
        />
        <ToolChoice
          label="Meals a day"
          value={s.meals}
          options={[
            ["2", "2"],
            ["3", "3"],
            ["4", "4"],
            ["5", "5"],
            ["6", "6"],
          ]}
          onChange={(meals) => set({ meals })}
        />
      </div>
      <div className="card p-5" aria-live="polite" data-testid="tool-result">
        {r ? (
          <>
            <p className="display text-5xl font-extrabold">{r.protein} g</p>
            <p className="font-semibold">protein a day</p>
            <p className="mt-2 text-sm text-muted">
              {fmt(r.perKg)} g per kg of body weight ({fmt(PROTEIN_PER_KG[r.goal] * LB)} g per lb). {why}
            </p>
            <dl className="num mt-5 divide-y divide-line">
              <div className="flex justify-between gap-3 py-3">
                <dt>Across {s.meals} meals</dt>
                <dd className="font-semibold">about {r.perMeal} g each</dd>
              </div>
              {!r.teen && (
                <div className="flex justify-between gap-3 py-3">
                  <dt>Energy from this protein</dt>
                  <dd className="font-semibold">{r.protein * 4} kcal</dd>
                </div>
              )}
            </dl>
            <p className="mt-3 text-sm text-muted">
              {r.teen
                ? "Under 18, this calculator gives a protein target only, without fat-loss goals or calorie targets. You're still growing: eat regular meals and snacks, and ask a parent, doctor or registered dietitian if you have questions."
                : "A general starting point. If you have kidney disease or another condition that affects your diet, or you're pregnant, ask your doctor or a dietitian how much protein suits you."}
            </p>
          </>
        ) : (
          <p className="text-muted">
            Enter a body weight from {lo} to {hi} {u} and a whole-number age from {MIN_AGE} to 100. For children under {MIN_AGE}, ask a
            pediatrician or registered dietitian.
          </p>
        )}
      </div>
    </div>
  );
}
