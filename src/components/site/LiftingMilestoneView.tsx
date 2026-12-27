import type { Metadata } from "next";

import { LIFTING_MILESTONES, milestonePath, type LiftingMilestone } from "@/content/liftingMilestones";
import { BRAND } from "@/lib/brand";
import { weightForReps } from "@/lib/e1rm";
import { pageMeta } from "@/lib/pageMeta";
import { liftingGoal, weeksText, type GoalToolState } from "@/lib/publicLiftingTools";
import { convertWeight, fmt, toKg } from "@/lib/publicToolQuery";

import { LiftingGoalCalculator } from "./LiftingGoalCalculator";
import { LinkGrid } from "./SiteChrome";
import { A, P, ToolSection, ToolTable } from "./ToolContent";
import { ToolPage } from "./ToolPage";

export function milestoneMeta(slug: string): Metadata {
  const m = LIFTING_MILESTONES.find((x) => x.slug === slug)!;
  return pageMeta({ title: m.title, description: m.description, path: milestonePath(m) });
}

export function MilestoneLinks({ except }: { except?: string }) {
  return (
    <LinkGrid
      items={LIFTING_MILESTONES.filter((m) => m.slug !== except).map((m) => ({
        href: milestonePath(m),
        title: m.name,
        body: m.blurb,
      }))}
    />
  );
}

export function LiftingMilestoneView({ slug }: { slug: string }) {
  const m: LiftingMilestone = LIFTING_MILESTONES.find((x) => x.slug === slug)!;
  const initial: GoalToolState = {
    unit: m.unit,
    lift: m.lift,
    weight: String(m.start.weight),
    reps: String(m.start.reps),
    target: String(m.target),
    exp: "intermediate",
  };
  const other = m.unit === "kg" ? "lb" : "kg";
  const example = liftingGoal({ lift: m.lift, ...m.start, target: m.target, unit: m.unit, exp: "intermediate" });
  const step = m.unit === "kg" ? 2.5 : 5;
  const loadable = (kg: number) => Math.round(convertWeight(kg, "kg", m.unit) / step) * step;
  const targetKg = toKg(m.target, m.unit);

  return (
    <ToolPage
      slug={m.slug}
      name={m.name}
      intro={m.intro}
      sticky={`Track your way to ${m.target} ${m.unit}`}
      mid={{
        title: "Plan every session toward this lift",
        body: `${BRAND.name} estimates your max from the sets you log and picks the weight for your next workout. With Pro, the goal planner forecasts when you'll reach a target date.`,
        button: "Start tracking free",
      }}
      end={{
        title: `Work toward your ${m.name.toLowerCase()}`,
        body: `Log your lifts in ${BRAND.name} and see your estimated max change as you train.`,
      }}
      more={
        <>
          <ToolSection title="Worked example">
            <P>
              An intermediate lifter lifts {m.start.weight} {m.unit} for {m.start.reps} hard reps, an estimated one-rep max of{" "}
              {fmt(Math.round(convertWeight(example.current, "kg", m.unit)))} {m.unit}. At the typical pace for an intermediate lifter, the
              calculator estimates {example.likely === null ? "more than five years" : weeksText(example.likely)} to reach {m.target}{" "}
              {m.unit} ({fmt(convertWeight(m.target, m.unit, other))} {other}).
            </P>
          </ToolSection>
          <ToolSection title={`Estimated time to ${m.target} ${m.unit} from your current max`}>
            <ToolTable
              caption={`Typical time to a ${m.target} ${m.unit} one-rep max by experience`}
              head={["Current max", "New", "Intermediate", "Advanced"]}
              rows={m.from.map((w) => [
                `${w} ${m.unit}`,
                ...(["new", "intermediate", "advanced"] as const).map((exp) =>
                  weeksText(liftingGoal({ lift: m.lift, weight: w, reps: 1, target: m.target, unit: m.unit, exp }).likely),
                ),
              ])}
            />
            <P>
              These are estimates from typical rates of progress. Your own training history, sleep and nutrition can make the time shorter
              or longer. For a different target, use the <A href="/tools/lifting-goal-calculator/">lifting goal calculator</A>.
            </P>
          </ToolSection>
          {m.sections.map((s) => (
            <ToolSection key={s.title} title={s.title}>
              {s.paragraphs.map((p) => (
                <P key={p}>{p}</P>
              ))}
              {s.list && (
                <ul className="list-disc space-y-2 pl-6 text-muted">
                  {s.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
            </ToolSection>
          ))}
          <ToolSection title="A sample training week">
            <dl className="space-y-3">
              {m.week.map(([day, work]) => (
                <div key={day}>
                  <dt className="font-semibold">{day}</dt>
                  <dd className="text-muted">{work}</dd>
                </div>
              ))}
            </dl>
            <P>Fit this around your other training, and leave most working sets with one to three reps in reserve.</P>
          </ToolSection>
          <ToolSection title={`Training weights as you approach ${m.target} ${m.unit}`}>
            <ToolTable
              caption={`Approximate weights for hard sets when your one-rep max is ${m.target} ${m.unit}`}
              head={["Reps", "Weight"]}
              rows={[1, 3, 5, 8, 10].map((reps) => [reps, `${fmt(loadable(weightForReps(targetKg, reps)))} ${m.unit}`])}
            />
            <P>
              If you can complete these sets with good form, your max is close to the goal. The{" "}
              <A href="/tools/one-rep-max-calculator/">one-rep max calculator</A> converts any set into an estimate.
            </P>
          </ToolSection>
          <ToolSection title="Other lifting milestones">
            <MilestoneLinks except={m.slug} />
          </ToolSection>
        </>
      }
      faq={m.faq}
      reading={m.reading}
    >
      <LiftingGoalCalculator initial={initial} milestone={{ value: m.target, unit: m.unit }} />
    </ToolPage>
  );
}
