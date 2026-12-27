// The three public fitness test pages, each with its own instructions, reference tables and questions.
import type { Metadata } from "next";

import { BRAND } from "@/lib/brand";
import { BALANCE_CAP, BALANCE_REF, CHAIR_OLDER, CHAIR_YOUNG, reference, RETEST_DAYS, type FitReference } from "@/lib/fitTests";
import { pageMeta } from "@/lib/pageMeta";
import type { FitTest } from "@/lib/types";
import { en } from "@/locales/text/ft";

import { PublicFitnessTest } from "./PublicFitnessTest";
import { LinkGrid } from "./SiteChrome";
import { A, P, Source, ToolSection, ToolTable } from "./ToolContent";
import { ToolPage } from "./ToolPage";

export const FITNESS_TEST_PAGES: Record<FitTest, { slug: string; name: string; title: string; description: string; blurb: string }> = {
  chair: {
    slug: "30-second-chair-stand-test",
    name: "30-second chair stand test",
    title: "30-second chair stand test: online timer and chart",
    description:
      "Take the 30-second chair stand test with a free timer and compare your count with published ranges for adults aged 18 to 35 and 60 to 94.",
    blurb: "Count full stands from a chair in 30 seconds, with published ranges by age.",
  },
  balance: {
    slug: "one-leg-balance-test",
    name: "One-leg balance test",
    title: "One-leg balance test: timer and average times by age",
    description:
      "Time how long you can stand on one leg, eyes open or closed, and compare your best try with published balance times for adults aged 18 to 99.",
    blurb: "Time a one-leg stand with eyes open or closed and compare it by age.",
  },
  hang: {
    slug: "dead-hang-test",
    name: "Dead hang test",
    title: "Dead hang test: online timer and typical times",
    description:
      "Time your dead hang with a free online timer, compare it with a published study of adults, and see how to build grip and shoulder endurance.",
    blurb: "Time how long you hang from a bar and set a goal for your next test.",
  },
};

export function fitnessTestMeta(test: FitTest): Metadata {
  const p = FITNESS_TEST_PAGES[test];
  return pageMeta({ title: p.title, description: p.description, path: `/tools/${p.slug}/` });
}

const range = (r: FitReference | null) => (r ? `${Math.round(r.low)}–${Math.round(r.high)}` : "–");

const SPRINGER = "https://pubmed.ncbi.nlm.nih.gov/?term=Springer+2007+Normative+values+for+the+unipedal+stance+test";
const STEPAN = "https://doi.org/10.3390/app16199926";
const LEIN = "https://pubmed.ncbi.nlm.nih.gov/?term=Lein+2022+30-second+chair+stand+18+to+35";
const RIKLI = "https://pubmed.ncbi.nlm.nih.gov/?term=Rikli+Jones+1999+Development+and+validation+of+a+functional+fitness+test";

function ChairContent() {
  return (
    <>
      <ToolSection title="Worked example">
        <P>
          A 67-year-old woman completes 14 full stands in 30 seconds. For women aged 65 to 69, the typical range is{" "}
          {range(reference("chair", 67, "female"))} stands, so 14 is typical. She writes 14 down and aims for 16 when she repeats the test
          in four weeks, using the same chair.
        </P>
      </ToolSection>
      <ToolSection title="30-second chair stand chart by age">
        <ToolTable
          caption="Typical number of stands in 30 seconds"
          head={["Age", "Women", "Men"]}
          rows={[
            [
              `${CHAIR_YOUNG.ages[0]}–${CHAIR_YOUNG.ages[1]}`,
              range(reference("chair", 30, "female")),
              range(reference("chair", 30, "male")),
            ],
            ...CHAIR_OLDER.map(([a, b]) => [`${a}–${b}`, range(reference("chair", a, "female")), range(reference("chair", a, "male"))]),
          ]}
        />
        <P>
          Ages 18 to 35: <Source href={LEIN}>Lein et al. (2022)</Source> tested 81 adults with a 45 cm chair. Men and women were reported
          together, averaging {CHAIR_YOUNG.mean} stands. Our typical range is half a standard deviation either side of that average.
        </P>
        <P>
          Ages 60 to 94: <Source href={RIKLI}>Rikli and Jones (1999)</Source> published normal ranges for older adults. The table shows the
          middle half of their results, separately for women and men.
        </P>
        <P>
          We found no published reference we could verify for ages 36 to 59, or for people under 18 or over 94. If that&apos;s you, compare
          your result with your own previous tests.
        </P>
      </ToolSection>
      <ToolSection title="What the chair stand test measures">
        <P>{en["ft.chair.why"].split(" Typical counts:")[0]}</P>
        <P>
          The test needs only a chair, which makes it easy to repeat at home. It combines leg strength, the speed at which you produce it,
          and endurance over half a minute.
        </P>
      </ToolSection>
      <ToolSection title="How to get a comparable result">
        <ul className="list-disc space-y-2 pl-6 text-muted">
          <li>
            Put the chair against a wall so it can&apos;t slide. Use the same chair every time, because seat height changes the difficulty.
          </li>
          <li>Warm up with a few minutes of walking and two or three easy stands.</li>
          <li>
            Stand fully upright and sit back down with control. Count only complete stands, plus a final one if you&apos;re more than
            halfway up.
          </li>
          <li>Test before a leg workout, and repeat every {RETEST_DAYS / 7} weeks.</li>
        </ul>
      </ToolSection>
      <ToolSection title="How to improve your chair stands">
        <P>
          Train your legs twice a week. Start with slow sit-to-stands, then progress to <A href="/exercises/box-squat/">box squats</A>,{" "}
          <A href="/exercises/goblet-squat/">goblet squats</A> and <A href="/exercises/step-up/">step-ups</A>. Add a few reps or a little
          weight when the current version feels comfortable.
        </P>
      </ToolSection>
    </>
  );
}

function BalanceContent() {
  const rows = (eyes: "open" | "closed") =>
    BALANCE_REF[eyes].map(([a, b]) => [
      `${a}–${b}`,
      range(reference("balance", a, "female", eyes)),
      range(reference("balance", a, "male", eyes)),
    ]);
  return (
    <>
      <ToolSection title="Worked example">
        <P>
          A 64-year-old man stands on one leg with his eyes open for 28, 36 and 31 seconds. His best try, 36 seconds, counts. For men aged
          60 to 69 the typical range is {range(reference("balance", 64, "male", "open"))} seconds, so 36 seconds is above typical. He can
          keep practising and try a closed-eye test next time, with someone beside him.
        </P>
      </ToolSection>
      <ToolSection title="One-leg stand times by age">
        <ToolTable caption="Typical seconds on one leg, eyes open" head={["Age", "Women", "Men"]} rows={rows("open")} />
        <ToolTable caption="Typical seconds on one leg, eyes closed" head={["Age", "Women", "Men"]} rows={rows("closed")} />
        <P>
          Source: <Source href={SPRINGER}>Springer et al. (2007)</Source>, 549 healthy adults aged 18 to 99. Participants stood barefoot
          with arms crossed, and the test stopped at {BALANCE_CAP} seconds. The study recorded the best of three tries. Our typical range is
          half a standard deviation either side of each group&apos;s average, capped at {BALANCE_CAP} seconds.
        </P>
      </ToolSection>
      <ToolSection title="What the one-leg balance test measures">
        <P>{en["ft.balance.why"].split(" Typical times:")[0]}</P>
        <P>
          Closing your eyes removes visual cues, so most people hold a closed-eye stand for much less time. Always compare open eyes with
          open eyes and closed eyes with closed eyes.
        </P>
      </ToolSection>
      <ToolSection title="How to test safely and consistently">
        <ul className="list-disc space-y-2 pl-6 text-muted">
          <li>Stand on a firm, level floor next to a wall or sturdy counter you can hold if you wobble.</li>
          <li>Start with your eyes open. For a closed-eye test, have another person stand close to you.</li>
          <li>Use the same leg each time you retest. You can test the other leg separately and note both results.</li>
          <li>Rest briefly between tries, and retest every {RETEST_DAYS / 7} weeks.</li>
        </ul>
      </ToolSection>
      <ToolSection title="How to improve your balance">
        <P>
          Practise short one-leg stands most days, near something stable. Add single-leg exercises such as{" "}
          <A href="/exercises/split-squat/">split squats</A>, <A href="/exercises/step-up/">step-ups</A> and{" "}
          <A href="/exercises/single-leg-rdl/">single-leg Romanian deadlifts</A> to your weekly training.
        </P>
      </ToolSection>
    </>
  );
}

function HangContent() {
  return (
    <>
      <ToolSection title="Worked example">
        <P>
          A 40-year-old woman hangs from a pull-up bar for 35 seconds. The typical range from the study below is{" "}
          {range(reference("hang", 40, "female"))} seconds for women, so 35 seconds is typical. Her next goal is 45 seconds. She adds two
          short hangs to the end of each pulling workout and retests in four weeks.
        </P>
      </ToolSection>
      <ToolSection title="Typical dead hang times">
        <ToolTable
          caption="Dead hang times in seconds"
          head={["Group", "Study average", "Typical range"]}
          rows={(
            [
              ["Men", "male"],
              ["Women", "female"],
              ["All adults", undefined],
            ] as const
          ).map(([label, sex]) => {
            const r = reference("hang", 40, sex)!;
            return [label, String(r.mean), range(r)];
          })}
        />
        <P>
          Source: <Source href={STEPAN}>Stepan et al. (2026)</Source>. The study measured 38 adults aged 24 to 62 hanging with an overhand
          grip and bare hands. Our typical range is half a standard deviation either side of the average.
        </P>
        <P>
          There are no established dead hang norms for adults by age and sex. This is one small study, so treat the comparison as a rough
          guide. We show the comparison for ages 18 to 65 only.
        </P>
      </ToolSection>
      <ToolSection title="What the dead hang test measures">
        <P>{en["ft.hang.why"]}</P>
        <P>
          In that study, grip strength was measured with a hand dynamometer, which is different from hanging. A dead hang is best used as a
          grip and shoulder check that you repeat over time.
        </P>
      </ToolSection>
      <ToolSection title="How to get a comparable result">
        <ul className="list-disc space-y-2 pl-6 text-muted">
          <li>Warm up your shoulders, elbows and hands, and do a brief easy hang first.</li>
          <li>Use the same bar and grip each time. Step onto a box to reach the bar if you need to.</li>
          <li>Ask a friend to run the timer, or place your phone where you can reach it safely after letting go.</li>
          <li>Test when fresh, before pull-ups or carries, and retest every {RETEST_DAYS / 7} weeks.</li>
        </ul>
      </ToolSection>
      <ToolSection title="How to hang for longer">
        <P>
          Do two or three <A href="/exercises/dead-hang/">dead hangs</A> at the end of your pulling workouts, stopping before your grip
          fails. If you can&apos;t hang with your full weight yet, keep your feet on a box and take some weight through your legs.{" "}
          <A href="/exercises/farmers-carry/">Farmer&apos;s carries</A> and rows also train your grip.
        </P>
      </ToolSection>
    </>
  );
}

const INTRO: Record<FitTest, string> = {
  chair:
    "See how many times you can stand up from a chair in 30 seconds. Use the timer below, then enter your count to compare it with published ranges.",
  balance:
    "Time how long you can stand on one leg, with your eyes open or closed. Take up to three tries; your best one is compared with published times.",
  hang: "Time how long you can hang from a pull-up bar, a simple check of grip and shoulder endurance. Compare your time and set a goal for your next test.",
};

const FAQ: Record<FitTest, [string, string][]> = {
  chair: [
    [
      "How many chair stands should I do in 30 seconds?",
      `It depends on age. In the studies on this page, adults aged 18 to 35 typically did ${range(reference("chair", 30, undefined))} stands, while women and men aged 60 to 64 typically did ${range(reference("chair", 60, "female"))} and ${range(reference("chair", 60, "male"))}.`,
    ],
    [
      "Can I use my arms during the chair stand test?",
      "The standard test is done with your arms crossed over your chest. If you need your hands to stand up, use them to stay safe and note that you did, because the published ranges won't apply directly.",
    ],
    [
      "Does sitting down count as a rep?",
      "Each full stand counts once. Sit down under control between stands so every repetition starts from the same position.",
    ],
    [
      "Why is there no range for ages 36 to 59?",
      "The studies we could verify cover adults aged 18 to 35 and 60 to 94. Between those ages, track your own results over time.",
    ],
  ],
  balance: [
    [
      "How long should I be able to stand on one leg?",
      `Most healthy adults under 40 in the Springer study reached or came close to the ${BALANCE_CAP}-second limit with their eyes open. Typical times get shorter with age and are much shorter with eyes closed; the tables above show each age group.`,
    ],
    [
      "Why does the timer stop at 45 seconds?",
      "The study stopped each attempt at 45 seconds, so stopping there keeps your result comparable with its times.",
    ],
    [
      "Which leg should I stand on?",
      "Choose either leg and use the same one when you retest. If you want to check both, test one, clear the result, and test the other.",
    ],
    ["What ends an attempt?", "Stop when your raised foot touches down, your arms uncross, or your standing foot moves or hops."],
  ],
  hang: [
    [
      "How long should I be able to dead hang?",
      `In one study of 38 adults, men averaged ${Math.round(reference("hang", 40, "male")!.mean!)} seconds and women ${Math.round(reference("hang", 40, "female")!.mean!)} seconds. Times vary widely between people, and your own progress is the most useful comparison.`,
    ],
    [
      "Can I use chalk or lifting straps?",
      "Chalk is fine. Straps take work away from your grip, and gloves change how you hold the bar, so skip both for a comparable test.",
    ],
    [
      "Should my shoulders be relaxed or active?",
      "Hang with straight arms and let your shoulders settle naturally. An active hang, with the shoulder blades pulled down, is a different exercise.",
    ],
    [
      "Is the dead hang a measure of overall health?",
      "No study we found links dead hang time itself to overall health. Use it to track your grip and shoulder endurance.",
    ],
  ],
};

const READING: Record<FitTest, { href: string; label: string }[]> = {
  chair: [
    { href: "/blog/strength-training-over-50-and-60/", label: "strength training over 50 and 60" },
    { href: "/challenges/30-day-squat-challenge/", label: "the 30-day squat challenge" },
  ],
  balance: [
    { href: "/blog/strength-training-over-40/", label: "strength training over 40" },
    { href: "/exercises/split-squat/", label: "how to do split squats" },
  ],
  hang: [
    { href: "/blog/grip-strength/", label: "improving grip strength" },
    { href: "/challenges/30-day-dead-hang-challenge/", label: "the 30-day dead hang challenge" },
  ],
};

export function FitnessTestView({ test }: { test: FitTest }) {
  const p = FITNESS_TEST_PAGES[test];
  const others = (["chair", "balance", "hang"] as const).filter((t) => t !== test);
  return (
    <ToolPage
      slug={p.slug}
      name={p.name}
      intro={INTRO[test]}
      sticky="Build your strength with Liftsmith"
      mid={{
        title: "Turn your test into a training plan",
        body: `${BRAND.name} plans workouts around your equipment and recovery, and explains the weight and reps for every exercise.`,
        button: "Start training free",
      }}
      end={{
        title: "Save your results in the app",
        body: `The free Fitness tests card on Body › Health in ${BRAND.name} keeps your results and reminds you on that card when it's time to retest.`,
      }}
      faq={[
        ...FAQ[test],
        [
          "Is my result saved?",
          "No. This page keeps your result only while it's open and doesn't store or send it. Write it down, or save it in the Liftsmith app if you want a history.",
        ],
      ]}
      more={
        <>
          {test === "chair" ? <ChairContent /> : test === "balance" ? <BalanceContent /> : <HangContent />}
          <ToolSection title="Try the other fitness tests">
            <LinkGrid
              items={others.map((t) => ({
                href: `/tools/${FITNESS_TEST_PAGES[t].slug}/`,
                title: FITNESS_TEST_PAGES[t].name,
                body: FITNESS_TEST_PAGES[t].blurb,
              }))}
            />
          </ToolSection>
          <p className="text-sm text-muted">{en["ft.disclaimer"]}</p>
        </>
      }
      reading={READING[test]}
    >
      <PublicFitnessTest
        test={test}
        text={{
          how: [en[`ft.${test}.how.1`], en[`ft.${test}.how.2`], en[`ft.${test}.how.3`]],
          field: en[`ft.field.${test}`],
          todo: en[`ft.todo.${test}`],
          topped: en["ft.todo.topped"],
          disclaimer: en["ft.disclaimer"],
        }}
      />
    </ToolPage>
  );
}
