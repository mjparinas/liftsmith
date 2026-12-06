"use client";

// The public heart rate zone calculator (/tools/heart-rate-zone-calculator/): maximum heart rate from age
// (Tanaka) or the lifter's own, and zones as a share of max or of heart rate reserve (calculators.ts hrZones).
import { hrZones, tanakaMax } from "@/lib/calculators";
import { fill } from "@/lib/siteLang";
import { hrZoneToolQuery } from "@/lib/toolQuery";
import type { HrZoneUi } from "@/locales/site/tools/types";

import { Choice, NumBox } from "./NumBox";
import { useToolQuery } from "./useToolQuery";

/** The calculator's words in English; translated pages pass their own (src/locales/site/tools/). */
export const HRZONE_EN: HrZoneUi = {
  age: "Age",
  max: "Maximum heart rate (bpm)",
  estimated: "Estimated from age: 208 − 0.7 × {age} = {max}.",
  own: "Your own number.",
  useEstimate: "Use the estimate",
  method: "Method",
  ofMax: "% of max",
  reserve: "Heart rate reserve",
  resting: "Resting heart rate (bpm)",
  zone: "Zone {n} · {name}",
  underZone2: "Between heavy sets, start the next one once you're back under about {bpm} bpm, the top of zone 2.",
  zones: [
    ["Recovery", "Warm-ups, cool-downs and walking between sets."],
    ["Endurance", "Easy cardio you could talk through, which builds the base for recovering between sets."],
    ["Tempo", "Steady cardio that feels like work."],
    ["Threshold", "Hard intervals and circuits."],
    ["Maximum", "All-out efforts, a minute or two at most."],
  ],
};

export function HeartRateZoneCalculator({ t = HRZONE_EN }: { t?: HrZoneUi }) {
  const [st, setSt] = useToolQuery(hrZoneToolQuery);
  const { age, ownMax, resting, method } = st;
  const max = ownMax ?? tanakaMax(age);
  const zones = hrZones(max, method === "reserve" ? resting : undefined);
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0">
      <div className="card space-y-5 p-5">
        <NumBox id="age" label={t.age} value={age} onChange={(v) => setSt({ age: v })} step={1} min={10} max={100} />
        <div>
          <NumBox
            key={ownMax === null ? `est-${age}` : "own"}
            id="max"
            label={t.max}
            value={max}
            onChange={(v) => setSt({ ownMax: v })}
            step={1}
            min={120}
            max={230}
          />
          <p className="mt-1 text-sm text-muted">
            {ownMax === null ? fill(t.estimated, { age: String(age), max: String(max) }) : t.own}{" "}
            {ownMax !== null && (
              <button
                type="button"
                className="press min-h-11 text-accent underline underline-offset-2"
                onClick={() => setSt({ ownMax: null })}
              >
                {t.useEstimate}
              </button>
            )}
          </p>
        </div>
        <Choice
          label={t.method}
          value={method}
          options={[
            ["max", t.ofMax],
            ["reserve", t.reserve],
          ]}
          onChange={(v) => setSt({ method: v })}
        />
        {method === "reserve" && (
          <NumBox id="rest" label={t.resting} value={resting} onChange={(v) => setSt({ resting: v })} step={1} min={30} max={110} />
        )}
      </div>
      <div className="card p-5" aria-live="polite">
        <ul className="divide-y divide-line">
          {[...zones].reverse().map((z) => (
            <li key={z.zone} className="flex items-start gap-3 py-3">
              <span
                className="keep-colours mt-1.5 h-3 w-3 shrink-0 rounded-full"
                style={{ background: `var(--hr-${z.zone})` }}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-semibold">{fill(t.zone, { n: String(z.zone), name: t.zones[z.zone - 1]![0] })}</span>
                  <span className="num font-semibold">
                    {z.low}–{z.high} bpm
                  </span>
                </div>
                <p className="text-sm text-muted">{t.zones[z.zone - 1]![1]}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">{fill(t.underZone2, { bpm: String(zones[1]!.high) })}</p>
      </div>
    </div>
  );
}
