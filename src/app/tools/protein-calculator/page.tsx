import type { Metadata } from "next";

import { ProteinCalculator } from "@/components/site/ProteinCalculator";
import { A, P, ToolSection, ToolTable } from "@/components/site/ToolContent";
import { ToolPage } from "@/components/site/ToolPage";
import { BRAND } from "@/lib/brand";
import { PROTEIN_PER_KG } from "@/lib/calculators";
import { proteinFor } from "@/lib/foodTargets";
import { pageMeta } from "@/lib/pageMeta";
import { proteinResult } from "@/lib/publicNutritionTools";
import { convertWeight, fmt } from "@/lib/publicToolQuery";

export const metadata: Metadata = pageMeta({
  title: "Protein calculator: daily protein for lifting",
  description:
    "Calculate how many grams of protein you need each day from your body weight, age and training goal, and see how to spread it across your meals.",
  path: "/tools/protein-calculator/",
});

export default function ProteinCalculatorPage() {
  const ex = proteinResult({ kg: 75, age: 30, goal: "maintain", meals: 4 });
  return (
    <ToolPage
      slug="protein-calculator"
      name="Protein calculator"
      intro="Find your daily protein target from your body weight and goal, then divide it across the meals you usually eat."
      sticky="Fuel your training"
      mid={{
        title: "See your protein beside your training",
        body: `${BRAND.name} can read food data from Apple Health or Health Connect and let you know when your protein has been short for several days.`,
        button: "Try Liftsmith free",
      }}
      end={{
        title: "Recover for your next workout",
        body: `${BRAND.name} plans each workout from your equipment and recovery, so your training and your eating work together.`,
      }}
      more={
        <>
          <ToolSection title="How your protein target is calculated">
            <P>
              The calculator multiplies your body weight in kilograms by the amount for your goal. These are the same targets {BRAND.name}{" "}
              uses in its macro calculator and Coach&apos;s notes.
            </P>
            <ul className="list-disc space-y-2 pl-6 text-muted">
              <li>
                <strong>Maintain:</strong> {PROTEIN_PER_KG.maintain} g per kg a day.
              </li>
              <li>
                <strong>Build muscle:</strong> {PROTEIN_PER_KG.bulk} g per kg a day.
              </li>
              <li>
                <strong>Lose fat (adults):</strong> {PROTEIN_PER_KG.cut} g per kg a day, to help preserve muscle while eating less.
              </li>
            </ul>
            <P>
              Most research on people who lift supports roughly 1.6 to 2.2 g per kg a day. If you know your weight only in pounds, the
              calculator converts it to kilograms first.
            </P>
          </ToolSection>
          <ToolSection title="Worked example">
            <P>
              A 30-year-old who weighs 75 kg ({fmt(convertWeight(75, "kg", "lb"))} lb) and wants to maintain their weight needs 75 ×{" "}
              {PROTEIN_PER_KG.maintain} = {ex.protein} g of protein a day. Across four meals, that&apos;s about {ex.perMeal} g per meal.
              While losing fat, the same person&apos;s target would be {proteinFor(75, "cut")} g.
            </P>
          </ToolSection>
          <ToolSection title="Daily protein chart by body weight">
            <ToolTable
              caption="Grams of protein a day for adults"
              head={["Body weight", "Pounds", "Maintain or build", "Lose fat"]}
              rows={[50, 60, 70, 80, 90, 100, 110, 120].map((w) => [
                `${w} kg`,
                `${Math.round(convertWeight(w, "kg", "lb"))} lb`,
                `${proteinFor(w, "maintain")} g`,
                `${proteinFor(w, "cut")} g`,
              ])}
            />
          </ToolSection>
          <ToolSection title="Protein for teenagers">
            <P>
              For anyone under 18, the calculator gives a protein target only. It doesn&apos;t offer a fat-loss goal or show calorie
              figures. Teenagers need enough food overall to grow and train, so regular meals and snacks matter more than hitting an exact
              number. A parent, doctor or registered dietitian can help with individual needs.
            </P>
          </ToolSection>
          <ToolSection title="Reaching your target with food">
            <ul className="list-disc space-y-2 pl-6 text-muted">
              <li>Include a protein food at every meal: eggs, dairy, fish, meat, tofu, tempeh, beans or lentils.</li>
              <li>Check nutrition labels, since the protein in similar foods and portions can differ a lot.</li>
              <li>If you eat a plant-based diet, combine several protein sources over the day and watch your total.</li>
              <li>Look at your average over a week. One meal or day below target makes little difference.</li>
            </ul>
            <P>
              For calories, carbohydrates and fat as well, adults can use the <A href="/tools/macro-calculator/">macro calculator</A>.
            </P>
          </ToolSection>
        </>
      }
      faq={[
        [
          "How much protein do I need to build muscle?",
          `This calculator sets ${PROTEIN_PER_KG.bulk} g per kilogram of body weight a day for building muscle. For 80 kg, that's ${proteinFor(80, "bulk")} g.`,
        ],
        [
          "Do I need a protein shake?",
          "No. Shakes are a convenient option, but you can reach the same total with ordinary meals and snacks.",
        ],
        [
          "Should I eat the same amount of protein on rest days?",
          "Keeping your intake similar on rest days is a simple approach, because your muscles also recover between workouts.",
        ],
        [
          "Why does the calculator give one number instead of a range?",
          "A single target is easier to plan meals around. Treat it as a daily aim: being a little above or below it on a given day is fine.",
        ],
        [
          "Is this calculator suitable for teenagers?",
          "From age 13 to 17 it shows protein only, with no fat-loss goal and no calories. It doesn't calculate targets for children under 13.",
        ],
      ]}
      reading={[
        { href: "/blog/how-much-protein-to-build-muscle/", label: "how much protein to build muscle" },
        { href: "/tools/macro-calculator/", label: "the macro calculator" },
        { href: "/tools/tdee-calculator/", label: "the TDEE calculator" },
      ]}
    >
      <ProteinCalculator />
    </ToolPage>
  );
}
