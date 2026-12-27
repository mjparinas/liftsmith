"use client";

import { useMemo } from "react";

import { BREAK_DAYS, CUT_PER_WEEK, MAX_CUT } from "@/lib/layoff";
import { MAX_LIFT, RETURN_EQUIPMENT, returnQuery, returnWeights } from "@/lib/publicLiftingTools";
import { convertedInput, fmt, showWeight, validNum } from "@/lib/publicToolQuery";

import { ToolChoice, ToolField, ToolUnits } from "./PublicToolControls";
import { ToolCopyLink } from "./ToolCopyLink";
import { useToolQuery } from "./useToolQuery";

const pct = (n: number) => `${Math.round(n * 100)}%`;

export function ReturnWeightCalculator() {
  const [s, set] = useToolQuery(returnQuery);
  const u = s.unit;
  const weight = validNum(s.weight, 1, MAX_LIFT[u]);
  const days = validNum(s.days, 0, 3650, true);
  const r = useMemo(
    () => (weight !== null && days !== null ? returnWeights({ weight, unit: u, days, eq: s.eq }) : null),
    [weight, u, days, s.eq],
  );
  const done = Number(s.done);
  const today = r?.sessions[done];
  const bar = u === "kg" ? 20 : 45;

  return (
    <section id="return-calculator" className="mt-10 scroll-mt-24" aria-labelledby="return-calculator-title">
      <h2 id="return-calculator-title" className="text-2xl font-bold tracking-tight">
        Calculator: what weight to use after a break
      </h2>
      <p className="mt-3 leading-relaxed text-muted">
        Enter the heaviest working weight from your last session before the break. The calculator uses the same rule as Liftsmith: from{" "}
        {BREAK_DAYS} days away, take off {pct(CUT_PER_WEEK)} for each full week, up to {pct(MAX_CUT)}, then build back over three sessions.
      </p>
      <div className="mt-5">
        <ToolCopyLink copy="Copy link to this calculation" copied="Link copied" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0">
          <div className="card space-y-5 p-5">
            <ToolUnits unit={u} onChange={(unit) => set({ unit, weight: convertedInput(s.weight, u, unit) })} />
            <ToolChoice
              label="Equipment"
              value={s.eq}
              options={RETURN_EQUIPMENT.map(([id, label]) => [id, label] as const)}
              onChange={(eq) => set({ eq })}
            />
            <ToolField
              id="return-weight"
              label={`Previous working weight (${u})`}
              value={s.weight}
              onChange={(v) => set({ weight: v })}
              step={u === "kg" ? 2.5 : 5}
              min={0}
              max={MAX_LIFT[u]}
              start={u === "kg" ? 60 : 135}
            />
            <ToolField
              id="return-days"
              label="Days of the break"
              value={s.days}
              onChange={(v) => set({ days: v })}
              min={0}
              max={3650}
              start={14}
            />
            <ToolChoice
              label="Sessions of this exercise since returning"
              value={s.done}
              options={[
                ["0", "None"],
                ["1", "1"],
                ["2", "2"],
                ["3", "3 or more"],
              ]}
              onChange={(v) => set({ done: v })}
            />
          </div>
          <div className="card p-5" aria-live="polite" data-testid="tool-result">
            {r && today ? (
              <>
                <p className="text-sm text-muted">Suggested weight for your next session</p>
                <p className="display mt-1 text-5xl font-extrabold">{showWeight(today.kg, u)}</p>
                <p className="mt-2 text-sm text-muted">
                  {r.cut === 0
                    ? `Under ${BREAK_DAYS} days away: start with your previous weight and check it with your warm-up sets.`
                    : today.cut === 0
                      ? "You've completed the three return sessions. Use your previous weight if the last session moved well."
                      : `${pct(today.cut)} below your previous ${showWeight(r.before, u)}, rounded to a weight you can load. ${
                          done === 0
                            ? `You were away ${r.weeks} full ${r.weeks === 1 ? "week" : "weeks"}.`
                            : "Each session back closes a third of the gap."
                        }`}
                </p>
                {s.eq === "barbell" && weight !== null && weight < bar && (
                  <p className="mt-2 text-sm">
                    Your previous weight is below a standard {bar} {u} bar, so the rounded result uses the empty bar. Choose a lighter bar
                    or dumbbells if you need less.
                  </p>
                )}
                <table className="num mt-5 w-full text-left text-sm">
                  <caption className="pb-2 text-left text-sm text-muted">Your return, session by session</caption>
                  <thead>
                    <tr className="text-muted">
                      <th scope="col" className="py-2 font-normal">
                        Session
                      </th>
                      <th scope="col" className="py-2 text-right font-normal">
                        Share of previous
                      </th>
                      <th scope="col" className="py-2 text-right font-normal">
                        Weight
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.sessions.map((x) => (
                      <tr key={x.index} className="border-t border-line" aria-current={x.index === done ? "step" : undefined}>
                        <th scope="row" className={`py-2 ${x.index === done ? "font-semibold text-accent" : "font-normal"}`}>
                          {x.index === 3 ? "4th and later" : ["1st back", "2nd back", "3rd back"][x.index]}
                          {x.index === done ? " (next)" : ""}
                        </th>
                        <td className="py-2 text-right">{fmt(Math.round((1 - x.cut) * 1000) / 10)}%</td>
                        <td className="py-2 text-right font-semibold">{showWeight(x.kg, u)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-sm text-muted">
                  Move up only while the sets feel controlled. If a session is a struggle, repeat that weight or go lighter.
                </p>
              </>
            ) : (
              <p className="text-muted">
                Enter a previous weight from 1 to {MAX_LIFT[u]} {u} and a whole number of days from 0 to 3650.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
