import type { Metadata } from "next";

import { LiftingGoalCalculator } from "@/components/site/LiftingGoalCalculator";
import { MilestoneLinks } from "@/components/site/LiftingMilestoneView";
import { A, P, ToolSection, ToolTable } from "@/components/site/ToolContent";
import { ToolPage } from "@/components/site/ToolPage";
import { BRAND } from "@/lib/brand";
import { TYPICAL_MONTHLY } from "@/lib/goals";
import { pageMeta } from "@/lib/pageMeta";
import { GOAL_DEFAULTS, goalFromState, liftingGoal, weeksText } from "@/lib/publicLiftingTools";
import { fmt, fromKg } from "@/lib/publicToolQuery";

export const metadata: Metadata = pageMeta({
  title: "Lifting goal calculator: when will I reach my target?",
  description:
    "Estimate how many weeks until you reach a target bench press, squat, deadlift or press, from a recent set and your training experience.",
  path: "/tools/lifting-goal-calculator/",
});

export default function LiftingGoalPage() {
  const ex = goalFromState(GOAL_DEFAULTS)!;
  return (
    <ToolPage
      slug="lifting-goal-calculator"
      name="Lifting goal calculator"
      intro="Enter a recent set and the one-rep max you're working toward. The calculator estimates how long it may take and shows a faster and a slower pace."
      sticky="Track your lifting goals"
      mid={{
        title: "Forecast from your own training log",
        body: `The Pro goal planner in ${BRAND.name} combines these typical rates with your logged progress, so the forecast adjusts as you train.`,
        button: "Start tracking free",
      }}
      end={{
        title: "Make steady progress on every lift",
        body: `${BRAND.name} plans your next workout from your history and recovery, with a reason for every weight.`,
      }}
      more={
        <>
          <ToolSection title="Worked example">
            <P>
              You bench press 175 lb for 5 hard reps. That&apos;s an estimated one-rep max of {fmt(Math.round(fromKg(ex.current, "lb")))}{" "}
              lb, and your goal is 225 lb. For an intermediate lifter, the calculator estimates {weeksText(ex.likely).toLowerCase()}, with a
              faster pace of {weeksText(ex.fast).toLowerCase()} and a slower pace of {weeksText(ex.slow).toLowerCase()}.
            </P>
          </ToolSection>
          <ToolSection title="How the estimate works">
            <P>
              Your set is converted to an estimated one-rep max, using the same formula as our{" "}
              <A href="/tools/one-rep-max-calculator/">one-rep max calculator</A>. The calculator then projects that max forward week by
              week.
            </P>
            <ToolTable
              caption="Starting rate of progress by experience"
              head={["Experience", "Gain in the first month"]}
              rows={[
                ["New", `${fmt(TYPICAL_MONTHLY.new * 100)}%`],
                ["Intermediate", `${fmt(TYPICAL_MONTHLY.intermediate * 100)}%`],
                ["Advanced", `${fmt(TYPICAL_MONTHLY.advanced * 100)}%`],
              ]}
            />
            <P>
              Gains slow down each month, fastest for new lifters. The projection also counts a deload week after every four build weeks,
              with no gain that week. The faster pace uses one and a half times the typical rate, and the slower pace uses half.
            </P>
            <P>
              Choose New if you&apos;ve trained consistently for less than about a year, Intermediate if you&apos;ve trained for a few years
              and no longer add weight every week, and Advanced if you&apos;ve trained seriously for many years.
            </P>
          </ToolSection>
          <ToolSection title="The same goal at different experience levels">
            <ToolTable
              caption="Time to raise a 100 kg squat"
              head={["Target", "New", "Intermediate", "Advanced"]}
              rows={[105, 110, 120, 140].map((t) => [
                `${t} kg`,
                ...(["new", "intermediate", "advanced"] as const).map((exp) =>
                  weeksText(liftingGoal({ lift: "back-squat", weight: 100, reps: 1, target: t, unit: "kg", exp }).likely),
                ),
              ])}
            />
          </ToolSection>
          <ToolSection title="Common lifting milestones">
            <MilestoneLinks />
          </ToolSection>
          <ToolSection title="Using your estimate">
            <P>
              Recalculate every four to six weeks with a new hard set. If you&apos;re ahead of the estimate, you can keep your goal or set a
              new one. If you&apos;re behind, check your sleep, food and consistency, and read about{" "}
              <A href="/guides/progressive-overload/">progressive overload</A>. After time off, use the{" "}
              <A href="/blog/getting-back-into-lifting/#return-calculator">calculator for returning after a break</A> before setting a new
              goal.
            </P>
          </ToolSection>
        </>
      }
      faq={[
        [
          "How accurate is the lifting goal calculator?",
          "It's a rough estimate based on typical progress. It doesn't know your training history, and individual progress varies. Use it to set expectations and update it with new sets.",
        ],
        [
          "Should I enter a one-rep max or a set of reps?",
          "Either works. Enter 1 rep if you know your max, or enter the weight and reps of a recent set taken close to failure. Sets of 1 to 12 reps are accepted.",
        ],
        [
          "Why does the calculator say over 5 years?",
          "The projection looks five years ahead. If your target is beyond that, choose a smaller intermediate goal and reassess as you progress.",
        ],
        [
          "Does the lift I choose change the estimate?",
          "The same rates apply to every lift. The lift you choose labels your result and keeps a shared link clear.",
        ],
      ]}
      reading={[
        { href: "/tools/one-rep-max-calculator/", label: "the one-rep max calculator" },
        { href: "/tools/training-max-calculator/", label: "the training max calculator" },
        { href: "/blog/goal-planner-realistic-lifting-goals/", label: "setting realistic lifting goals" },
      ]}
    >
      <LiftingGoalCalculator />
    </ToolPage>
  );
}
