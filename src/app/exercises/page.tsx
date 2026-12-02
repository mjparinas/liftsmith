import type { Metadata } from "next";
import Link from "next/link";

import { Screenshot } from "@/components/site/Screenshot";
import { Crumbs, CtaBanner, CtaButton, CtaInline, JsonLd, SitePage } from "@/components/site/SiteChrome";
import { EXERCISE_GUIDES } from "@/content/exerciseGuides";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/pageMeta";
import { equipmentWithPages, SITE_EXERCISES as EXERCISES, exercisesFor, MUSCLE_NAME, muscleSlug } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { MUSCLES } from "@/lib/types";

export const metadata: Metadata = pageMeta({
  title: `Exercise library: ${EXERCISES.length} exercises with 3D demos`,
  description: `How to do ${EXERCISES.length} strength exercises, from barbell lifts to bodyweight moves: setup, form cues, muscles worked, equipment, alternatives and a 3D demo for each.`,
  path: "/exercises/",
});

/** The lifts with a full written guide, linked first: the pages people search most. */
const GUIDED = EXERCISES.filter((e) => e.id in EXERCISE_GUIDES);
const ACTIVE_MUSCLES = MUSCLES.filter((m) => exercisesFor(m).length);
const EQUIPMENT_COUNT = equipmentWithPages().length;

const HERO_STATS = [
  { label: "Exercises", count: EXERCISES.length, tint: "var(--color-accent)" },
  { label: "Full guides", count: GUIDED.length, tint: "var(--color-cyan)" },
  { label: "Muscles", count: ACTIVE_MUSCLES.length, tint: "var(--color-violet)" },
  { label: "Equipment types", count: EQUIPMENT_COUNT, tint: "var(--color-ember)" },
] as const;

function HeroScreens() {
  const alt = `${BRAND.name} app showing the exercise list, a 3D back squat form demo and the 3D muscle map`;
  return (
    <div className="relative mx-auto w-full max-w-[420px] pt-2 lg:max-w-none" role="img" aria-label={alt}>
      <div className="relative mx-auto flex items-end justify-center overflow-hidden pb-3 pt-4">
        {/* Left flanking screen: Exercises list */}
        <div className="-mr-10 w-[132px] translate-y-3 -rotate-6 opacity-80 sm:-mr-12 sm:w-[164px] lg:w-[172px]">
          <div className="rounded-[1.6rem] border border-line/80 bg-bg p-1 shadow-[0_18px_40px_-20px_rgb(0_0_0/0.8)]">
            <Screenshot
              src="/articles/app/exercises.webp"
              alt=""
              sizes="(min-width: 1024px) 172px, 140px"
              priority
              className="h-auto w-full rounded-[1.3rem]"
            />
          </div>
        </div>
        {/* Center foreground screen: 3D exercise demo (Back squat) */}
        <div className="relative z-10 w-[166px] sm:w-[206px] lg:w-[218px]">
          <div className="rounded-[2rem] border border-line bg-bg p-1.5 shadow-[0_28px_60px_-24px_rgb(0_0_0/0.9)]">
            <Screenshot
              src="/articles/app/exercise.webp"
              alt=""
              sizes="(min-width: 1024px) 218px, 180px"
              priority
              className="h-auto w-full rounded-[1.55rem]"
            />
          </div>
        </div>
        {/* Right flanking screen: 3D muscle map */}
        <div className="-ml-10 w-[132px] translate-y-3 rotate-6 opacity-80 sm:-ml-12 sm:w-[164px] lg:w-[172px]">
          <div className="rounded-[1.6rem] border border-line/80 bg-bg p-1 shadow-[0_18px_40px_-20px_rgb(0_0_0/0.8)]">
            <Screenshot
              src="/articles/app/muscles.webp"
              alt=""
              sizes="(min-width: 1024px) 172px, 140px"
              priority
              className="h-auto w-full rounded-[1.3rem]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExercisesIndex() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Exercise library",
    numberOfItems: EXERCISES.length,
    itemListElement: EXERCISES.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/exercises/${e.id}/`,
      name: e.name,
    })),
  };
  return (
    <SitePage kind="exercise-index" sticky="Get these in a plan for you" wide>
      <JsonLd data={jsonLd} />
      <section className="relative pb-10 lg:pb-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-16 h-[420px] bg-[radial-gradient(ellipse_48%_58%_at_68%_42%,color-mix(in_srgb,var(--color-accent)_11%,transparent),transparent_72%)]"
        />
        {/* Crumbs sit above the hero grid so they share the same top edge as Blog, Guides and Tools. */}
        <Crumbs items={[{ label: "Exercises" }]} />
        <div className="relative mt-3 grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            <h1 className="text-4xl leading-[1.06] font-extrabold tracking-tight text-balance md:text-5xl">Exercise library</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
              {EXERCISES.length} exercises with setup, form cues, the muscles they work, alternatives and a 3D demo. Also browse by{" "}
              <Link href="/muscles/" className="text-accent underline underline-offset-2">
                muscle
              </Link>{" "}
              or by{" "}
              <Link href="/equipment/" className="text-accent underline underline-offset-2">
                equipment
              </Link>
              , or see two similar lifts{" "}
              <Link href="/exercises/vs/" className="text-accent underline underline-offset-2">
                compared side by side
              </Link>
              .
            </p>
            <ul className="num mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              {HERO_STATS.map(({ label, count, tint }) => (
                <li key={label} className="inline-flex items-center gap-2">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: tint }} />
                  <span className="font-semibold text-ink">{count}</span>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-4">
              <CtaButton cta="exercise-index-top" big>
                Get today&apos;s workout
              </CtaButton>
              <a
                href="#popular-guides"
                className="inline-flex min-h-12 items-center gap-1.5 px-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink sm:px-2"
              >
                <span>Browse lifts</span>
                <svg
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M8 3.5v9M4 8.5l4 4 4-4" />
                </svg>
              </a>
            </div>
          </div>

          <HeroScreens />
        </div>
      </section>
      <section id="popular-guides" className="scroll-mt-24 border-t border-line/70 pt-10">
        <h2 className="text-xl font-bold">Full guides for the most popular lifts</h2>
        <p className="mt-1 text-sm text-muted">Form, common mistakes, sets and reps, starting weights and alternatives.</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {GUIDED.map((e) => (
            <li key={e.id}>
              <Link
                href={`/exercises/${e.id}/`}
                className="press inline-flex min-h-11 items-center rounded-full border border-accent/50 bg-accent/10 px-4 text-sm font-medium"
              >
                {e.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaInline
        cta="exercise-index-mid"
        title="Don't know which to pick?"
        body={`${BRAND.name} picks the exercises, sets, reps and weights for you from what your gym has and what's recovered.`}
        button="Get today's workout"
      />
      {ACTIVE_MUSCLES.map((m) => (
        <section key={m} className="mt-8">
          <h2 className="text-xl font-bold">
            <Link href={`/muscles/${muscleSlug(m)}/`} className="hover:text-accent">
              {MUSCLE_NAME[m]}
            </Link>
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {exercisesFor(m).map((e) => (
              <li key={e.id}>
                <Link
                  href={`/exercises/${e.id}/`}
                  className="press inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm hover:border-accent/60"
                >
                  {e.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <CtaBanner
        cta="exercise-index-end"
        title="Stop guessing in the gym"
        body={`${BRAND.name} builds each workout from these exercises around your equipment, recovery and goals, with the weight for every set already filled in.`}
      />
    </SitePage>
  );
}
