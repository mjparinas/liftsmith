"use client";

// The public body fat calculator (/tools/body-fat-calculator/): the US Navy tape-measure method
// (calculators.ts navyBodyFat), the same one the app's Tools › Body fat uses. Nothing is stored or sent.
import { useState } from "react";

import { FAT_CATEGORIES, fatCategory, navyBodyFat, type FatCategory, type Sex } from "@/lib/calculators";
import { fill } from "@/lib/siteLang";
import { fmtNum } from "@/lib/units";
import type { BodyFatUi } from "@/locales/site/tools/types";

import { Choice, NumBox } from "./NumBox";

const IN = 2.54;

/** The calculator's words in English; translated pages pass their own (src/locales/site/tools/). */
export const BODYFAT_EN: BodyFatUi = {
  units: "Units",
  cm: "Centimetres",
  inches: "Inches",
  sex: "Sex",
  female: "Female",
  male: "Male",
  height: "Height",
  waist: "Waist, at the belly button",
  neck: "Neck, below the Adam's apple",
  hips: "Hips, at the widest point",
  check: "Check the measurements",
  women: "women",
  men: "men",
  range: "{from}–{to}%",
  andUp: "{from}% and up",
  note: "Categories from the American Council on Exercise. The tape method is usually within 3 to 4 points of a DEXA scan; it reads very muscular lifters a little high.",
  labels: {
    essential: "Essential fat",
    athletic: "Athletic",
    fit: "Fit",
    average: "Average",
    high: "High",
  },
};

export function BodyFatCalculator({ t = BODYFAT_EN }: { t?: BodyFatUi }) {
  const [metric, setMetric] = useState(true);
  const [sex, setSex] = useState<Sex>("male");
  const [cm, setCm] = useState({ height: 178, waist: 85, neck: 38, hips: 100 });
  const pct = navyBodyFat(sex, cm.height, cm.waist, cm.neck, sex === "female" ? cm.hips : undefined);
  const box = (k: keyof typeof cm, label: string) =>
    metric ? (
      <NumBox
        key={`${k}-cm`}
        id={k}
        label={`${label} (cm)`}
        value={cm[k]}
        onChange={(v) => setCm((c) => ({ ...c, [k]: v }))}
        step={0.5}
        min={10}
        max={250}
      />
    ) : (
      <NumBox
        key={`${k}-in`}
        id={k}
        label={`${label} (inches)`}
        value={Math.round((cm[k] / IN) * 4) / 4}
        onChange={(v) => setCm((c) => ({ ...c, [k]: v * IN }))}
        step={0.25}
        min={4}
        max={100}
      />
    );
  const cat = pct !== null ? fatCategory(pct, sex) : null;
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0">
      <div className="card space-y-5 p-5">
        <Choice
          label={t.units}
          value={metric ? "m" : "i"}
          options={[
            ["m", t.cm],
            ["i", t.inches],
          ]}
          onChange={(v) => setMetric(v === "m")}
        />
        <Choice
          label={t.sex}
          value={sex}
          options={[
            ["female", t.female],
            ["male", t.male],
          ]}
          onChange={setSex}
        />
        {box("height", t.height)}
        {box("waist", t.waist)}
        {box("neck", t.neck)}
        {sex === "female" && box("hips", t.hips)}
      </div>
      <div className="card p-5" aria-live="polite">
        <p className="display text-5xl font-extrabold">{pct !== null ? `${fmtNum(pct)}%` : "–"}</p>
        <p className="font-semibold">{cat ? t.labels[cat] : t.check}</p>
        <table className="num mt-4 w-full text-sm">
          <caption className="sr-only">
            Body fat categories for {sex === "female" ? t.women : t.men}
          </caption>
          <tbody className="divide-y divide-line">
            {FAT_CATEGORIES[sex].map(([c, from], i, all) => (
              <tr key={c} className={c === cat ? "font-semibold text-ink" : "text-muted"}>
                <th scope="row" className="py-1.5 text-left font-medium">
                  {t.labels[c as FatCategory]}
                </th>
                <td className="py-1.5 text-right">
                  {all[i + 1]
                    ? fill(t.range, { from: String(from), to: String(all[i + 1]![1] - 1) })
                    : fill(t.andUp, { from: String(from) })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-muted">{t.note}</p>
      </div>
    </div>
  );
}
