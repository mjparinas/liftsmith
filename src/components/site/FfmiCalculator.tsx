"use client";

// The public FFMI calculator (/tools/ffmi-calculator/): fat-free mass index and its height-normalized form
// (calculators.ts ffmi), with the same bands as the app. Nothing is stored or sent.
import { ffmi, FFMI_BANDS, FFMI_CUTS, ffmiBand, leanToNextBand, type FfmiBand, type Sex } from "@/lib/calculators";
import { ffmiToolQuery } from "@/lib/toolQuery";
import { fill } from "@/lib/siteLang";
import { fmtNum, LB } from "@/lib/units";
import type { FfmiUi } from "@/locales/site/tools/types";

import { Choice, NumBox } from "./NumBox";
import { useToolQuery } from "./useToolQuery";

/** The calculator's words in English; translated pages pass their own (src/locales/site/tools/). */
export const FFMI_EN: FfmiUi = {
  units: "Units",
  metric: "Metric",
  imperial: "Imperial",
  sex: "Sex",
  female: "Female",
  male: "Male",
  weightKg: "Weight (kg)",
  weightLb: "Weight (lb)",
  heightCm: "Height (cm)",
  heightIn: "Height (inches)",
  fat: "Body fat (%)",
  lean: "Lean mass {lean}.",
  before: "Before the height adjustment: {n}.",
  next: "About {lean} more lean mass reaches {band}.",
  women: "women",
  men: "men",
  under: "under {n}",
  range: "{from}–{to}",
  andUp: "{n} and up",
  labels: {
    below: "Below average",
    average: "Average",
    above: "Above average",
    excellent: "Excellent",
    superior: "Superior",
    rare: "Rare without drugs",
  },
};

export function FfmiCalculator({ t = FFMI_EN }: { t?: FfmiUi }) {
  const [st, setSt] = useToolQuery(ffmiToolQuery);
  const { metric, sex, kg, cm, fat } = st;
  const f = ffmi(kg, cm, fat);
  const band = f ? ffmiBand(f.normalized, sex) : null;
  const next = f ? leanToNextBand(f, cm, sex) : null;
  const w = (x: number) => (metric ? `${fmtNum(Math.round(x * 10) / 10)} kg` : `${fmtNum(Math.round(x / LB))} lb`);
  const cuts = FFMI_CUTS[sex];
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0">
      <div className="card space-y-5 p-5">
        <Choice
          label={t.units}
          value={metric ? "m" : "i"}
          options={[
            ["m", t.metric],
            ["i", t.imperial],
          ]}
          onChange={(v) => setSt({ metric: v === "m" })}
        />
        <Choice
          label={t.sex}
          value={sex}
          options={[
            ["female", t.female],
            ["male", t.male],
          ]}
          onChange={(v) => setSt({ sex: v })}
        />
        {metric ? (
          <>
            <NumBox key="kg" id="weight" label={t.weightKg} value={kg} onChange={(v) => setSt({ kg: v })} step={0.5} min={25} max={350} />
            <NumBox key="cm" id="height" label={t.heightCm} value={cm} onChange={(v) => setSt({ cm: v })} step={1} min={100} max={250} />
          </>
        ) : (
          <>
            <NumBox
              key="lb"
              id="weight"
              label={t.weightLb}
              value={Math.round(kg / LB)}
              onChange={(v) => setSt({ kg: v * LB })}
              step={1}
              min={55}
              max={770}
            />
            <NumBox
              key="in"
              id="height"
              label={t.heightIn}
              value={Math.round(cm / 2.54)}
              onChange={(v) => setSt({ cm: v * 2.54 })}
              step={1}
              min={40}
              max={98}
            />
          </>
        )}
        <NumBox id="fat" label={t.fat} value={fat} onChange={(v) => setSt({ fat: v })} step={0.5} min={3} max={60} />
      </div>
      <div className="card p-5" aria-live="polite">
        <p className="display text-5xl font-extrabold">{f ? fmtNum(Math.round(f.normalized * 10) / 10) : "–"}</p>
        <p className="font-semibold">FFMI{band ? ` · ${t.labels[band]}` : ""}</p>
        {f && (
          <p className="mt-1 text-sm text-muted">
            {fill(t.lean, { lean: w(f.leanKg) })} {fill(t.before, { n: fmtNum(Math.round(f.ffmi * 10) / 10) })}
          </p>
        )}
        {next && <p className="mt-3 text-sm">{fill(t.next, { lean: w(next.kg), band: t.labels[next.band].toLowerCase() })}</p>}
        <table className="num mt-4 w-full text-sm">
          <caption className="sr-only">FFMI bands for {sex === "female" ? t.women : t.men}</caption>
          <tbody className="divide-y divide-line">
            {FFMI_BANDS.map((b, i) => (
              <tr key={b} className={b === band ? "font-semibold text-ink" : "text-muted"}>
                <th scope="row" className="py-1.5 text-left font-medium">
                  {t.labels[b as FfmiBand]}
                </th>
                <td className="py-1.5 text-right">
                  {i === 0
                    ? fill(t.under, { n: String(cuts[0]) })
                    : cuts[i] !== undefined
                      ? fill(t.range, { from: String(cuts[i - 1]), to: String(cuts[i]) })
                      : fill(t.andUp, { n: String(cuts[i - 1]) })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
