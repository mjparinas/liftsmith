import type { Metadata } from "next";

import { A, P, ToolSection, ToolTable } from "@/components/site/ToolContent";
import { ToolPage } from "@/components/site/ToolPage";
import { WeightConverter } from "@/components/site/WeightConverter";
import { BRAND } from "@/lib/brand";
import { defaultBars, makeGym, PLATE_SETS } from "@/lib/defaults";
import { pageMeta } from "@/lib/pageMeta";
import { convertWeight, fmt } from "@/lib/publicToolQuery";
import { LB } from "@/lib/unitMath";

export const metadata: Metadata = pageMeta({
  title: "Gym weight converter: kg to lb and lb to kg",
  description:
    "Convert gym weights between kilograms and pounds, with charts for common dumbbells, weight plates and barbells. One pound is exactly 0.45359237 kg.",
  path: "/tools/weight-converter/",
});

const c = (v: number, from: "kg" | "lb") => fmt(convertWeight(v, from, from === "kg" ? "lb" : "kg"));

export default function WeightConverterPage() {
  const kg = makeGym("commercial", "kg", "tool");
  const lb = makeGym("commercial", "lb", "tool");
  const dbRows = Array.from({ length: Math.max(kg.dumbbells.length, lb.dumbbells.length) }, (_, i) => {
    const a = kg.dumbbells[i];
    const b = lb.dumbbells[i];
    return [a ?? "–", a === undefined ? "–" : c(a, "kg"), b ?? "–", b === undefined ? "–" : c(b, "lb")];
  });
  // The first column is a row label; use a numbered row so both directions line up.
  return (
    <ToolPage
      slug="weight-converter"
      name="Gym weight converter"
      intro="Convert kilograms to pounds and pounds to kilograms, and see which dumbbell comes closest when a gym uses the other unit."
      sticky="Log weights in kg or lb"
      mid={{
        title: "Switch gyms without redoing the math",
        body: `${BRAND.name} remembers the bars, plates and dumbbells at each of your gyms and rounds every set to a weight you can load there.`,
        button: "Set up your gym free",
      }}
      end={{
        title: "Keep one training log in any gym",
        body: `${BRAND.name} stores your lifts so you can follow your progress whether today's gym is marked in kilograms or pounds.`,
      }}
      more={
        <>
          <ToolSection title="How to convert kg and lb">
            <P>
              One pound is exactly {LB} kilograms. To convert pounds to kilograms, multiply by {LB}. To convert kilograms to pounds, divide
              by {LB}, which is about the same as multiplying by 2.2046.
            </P>
            <P>
              Worked example: 60 kg ÷ {LB} = {c(60, "kg")} lb. Going the other way, 135 lb × {LB} = {c(135, "lb")} kg. For a quick mental
              estimate, double the kilograms and add 10%: 60 × 2 = 120, plus 12 = 132 lb.
            </P>
          </ToolSection>
          <ToolSection title="Weight plate conversion chart">
            <ToolTable
              caption="Common plates and barbells"
              head={["Equipment", "Kilograms", "Pounds"]}
              rows={[
                ...PLATE_SETS.kg.map((p) => [`${p.weight} kg plate`, fmt(p.weight), c(p.weight, "kg")]),
                ...PLATE_SETS.lb.map((p) => [`${p.weight} lb plate`, c(p.weight, "lb"), fmt(p.weight)]),
                ...(["kg", "lb"] as const).flatMap((u) =>
                  defaultBars(u).map((b) => [
                    `${b.weight} ${u} ${b.name.toLowerCase().replace("ez", "EZ")}`,
                    u === "kg" ? fmt(b.weight) : c(b.weight, "lb"),
                    u === "lb" ? fmt(b.weight) : c(b.weight, "kg"),
                  ]),
                ),
              ]}
            />
            <P>
              A 45 lb plate is {c(45, "lb")} kg, slightly more than a 20 kg plate. With a 45 lb bar, two 45 lb plates on each side make 225
              lb ({c(225, "lb")} kg). A 20 kg bar with two 20 kg plates on each side makes 100 kg ({c(100, "kg")} lb). Use the{" "}
              <A href="/tools/plate-calculator/">plate calculator</A> to work out the plates for any total.
            </P>
          </ToolSection>
          <ToolSection title="Dumbbell conversion chart">
            <ToolTable
              caption="Dumbbells on a typical commercial rack, weight of one dumbbell"
              head={["Size", "kg dumbbell", "in lb", "lb dumbbell", "in kg"]}
              rows={dbRows.map((r, i) => [i + 1, ...r])}
            />
            <P>
              Dumbbell weights are for one hand. If you lift a pair of 20 kg dumbbells, you&apos;re holding {c(20, "kg")} lb in each hand
              and {c(40, "kg")} lb in total. Racks differ between gyms, so check the marking on the dumbbell itself.
            </P>
          </ToolSection>
          <ToolSection title="Kettlebell conversion chart">
            <ToolTable
              caption="Common kettlebells"
              head={["Kettlebell", "Kilograms", "Pounds"]}
              rows={[
                ...kg.kettlebells.map((w) => [`${w} kg kettlebell`, fmt(w), c(w, "kg")]),
                ...lb.kettlebells.map((w) => [`${w} lb kettlebell`, c(w, "lb"), fmt(w)]),
              ]}
            />
          </ToolSection>
        </>
      }
      faq={[
        ["How many pounds are in a kilogram?", "One kilogram is about 2.2046 pounds. One pound is exactly 0.45359237 kilograms."],
        [
          "Is a 20 kg plate the same as a 45 lb plate?",
          `They're close but different. A 45 lb plate weighs ${c(45, "lb")} kg, and a 20 kg plate weighs ${c(20, "kg")} lb.`,
        ],
        [
          "Can I mix kilogram and pound plates on one bar?",
          "It's simpler and safer to load the same plates on both sides. If you do mix them, convert every plate to one unit, add them up, and make sure both sides weigh the same.",
        ],
        [
          "What should I do if the exact dumbbell isn't available?",
          "Pick the closest dumbbell. If it's heavier, expect a rep or two fewer; if it's lighter, add a rep or slow down the lowering part of each rep.",
        ],
      ]}
      reading={[
        { href: "/tools/plate-calculator/", label: "the plate calculator" },
        { href: "/tools/warm-up-calculator/", label: "the warm-up calculator" },
        { href: "/blog/travel-workout/", label: "training while travelling" },
      ]}
    >
      <WeightConverter dumbbells={{ kg: kg.dumbbells, lb: lb.dumbbells }} />
    </ToolPage>
  );
}
