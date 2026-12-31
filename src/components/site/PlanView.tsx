// Official Plans public pages (/plans/<id>/ and /<lang>/plans/<id>/; docs/decisions/official-plans.md).
// Catalogue copy (title, about, forWhom) stays English in v1; chrome is PLAN_TEXT. Server only.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PlanSaves } from "@/components/site/PlanSaves";
import { Crumbs, CtaBanner, CtaInline, JsonLd, LinkGrid, SitePage } from "@/components/site/SiteChrome";
import { LOCAL_GUIDES } from "@/content/exerciseGuides/i18n";
import { BRAND } from "@/lib/brand";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { FREE_PLAN_COUNT, OFFICIAL_BY_ID, OFFICIAL_PLANS, type OfficialPlan } from "@/lib/officialPlans";
import { ogImage } from "@/lib/ogImages";
import { pageMeta } from "@/lib/pageMeta";
import { EQUIPMENT_NAME } from "@/lib/seo";
import { APP_PATH, SITE_URL } from "@/lib/site";
import { fill, localPath, type SiteLang } from "@/lib/siteLang";
import { equipmentLabels, exerciseWords } from "@/locales/site/fromApp";
import { PLAN_TEXT } from "@/locales/site/plan";

export const planPath = (id: string) => `/plans/${id}/`;
export const planParams = () => OFFICIAL_PLANS.map((p) => ({ plan: p.id }));
export const planById = (id: string) => OFFICIAL_BY_ID.get(id) ?? null;

/** Deep link into the app's plan detail (`#/plans/<id>`). */
export const openInApp = (id: string) => `${APP_PATH}#/plans/${id}`;

const liftHref = (lang: SiteLang, id: string) =>
  lang !== "en" && LOCAL_GUIDES[lang][id] ? localPath(lang, `/exercises/${id}/`) : `/exercises/${id}/`;

const exName = (lang: SiteLang, exId: string) => {
  const e = EXERCISE_BY_ID.get(exId);
  return e ? (lang === "en" ? e.name : exerciseWords(lang, e).name) : exId;
};

function planEquipment(lang: SiteLang, p: OfficialPlan): string {
  if (!p.equipment.length) return PLAN_TEXT[lang].anyGym;
  const gear = lang === "en" ? EQUIPMENT_NAME : equipmentLabels(lang);
  return p.equipment.map((q) => gear[q]).join(lang === "ja" || lang === "ko" ? "、" : ", ");
}

export function planMeta(lang: SiteLang, id: string): Metadata {
  const p = planById(id);
  if (!p) return {};
  const t = PLAN_TEXT[lang];
  return pageMeta({
    title: fill(t.title, { name: p.title }),
    description: fill(t.description, { about: p.about, forWhom: p.forWhom, app: BRAND.name }),
    path: planPath(p.id),
    ...(lang === "en" ? { translated: true } : { lang }),
  });
}

export function PlanView({ lang, id }: { lang: SiteLang; id: string }) {
  const p = planById(id);
  if (!p) notFound();
  const t = PLAN_TEXT[lang];
  const vars = { name: p.title, days: p.daysPerWeek, weeks: p.weeks, n: p.minutes, app: BRAND.name, forWhom: p.forWhom };
  const path = localPath(lang, planPath(p.id));
  const equipment = planEquipment(lang, p);
  const facts: [string, string][] = [
    [t.days, String(p.daysPerWeek)],
    [t.weeks, p.kind === "workout" ? t.workoutKind : fill(t.programKind, { weeks: p.weeks })],
    [t.level, t.levels[p.level]],
    [t.equipment, equipment],
    [fill(t.minutes, { n: p.minutes }), p.tier === "pro" ? t.pro : t.free],
  ];
  const faq: [string, string][] = [
    [fill(t.qWho, vars), fill(t.aWho, vars)],
    [fill(t.qDays, vars), fill(t.aDays, vars)],
    [fill(t.qFree, vars), fill(p.tier === "pro" ? t.aPro : t.aFree, vars)],
  ];
  const others = OFFICIAL_PLANS.filter((x) => x.id !== p.id && x.tier === p.tier)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 8);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ExercisePlan",
      inLanguage: lang,
      name: p.title,
      description: p.about,
      url: `${SITE_URL}${path}`,
      image: `${SITE_URL}${ogImage(path)}`,
      exerciseType: "Strength training",
      activityFrequency: fill(t.index.perWeek, { n: p.daysPerWeek }),
      isAccessibleForFree: p.tier === "free",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: lang,
      mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];
  return (
    <SitePage kind="plan" sticky={fill(t.sticky, vars)} lang={lang} path={planPath(p.id)}>
      <JsonLd data={jsonLd} />
      <Crumbs lang={lang} items={[{ href: localPath(lang, "/plans/"), label: t.plans }, { label: p.title }]} />
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">
        {p.title}{" "}
        <span className="ml-1 inline-block rounded-full border border-line px-3 py-0.5 align-middle text-sm font-semibold text-muted">
          {p.tier === "pro" ? t.pro : t.free}
        </span>
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{p.about}</p>
      <p className="mt-2 max-w-2xl text-muted">
        <span className="font-semibold text-ink">{t.forWhom}: </span>
        {p.forWhom}
      </p>
      <PlanSaves planId={p.id} lang={lang} />
      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {facts.map(([k, v]) => (
          <div key={k} className="card p-4">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="mt-1 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight">{t.workoutsTitle}</h2>
        <p className="mt-1 max-w-3xl text-muted">{fill(t.workoutsIntro, vars)}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {p.days.map((d, i) => (
            <section key={`${d.name}-${i}`} className="card p-4" aria-label={d.name}>
              <h3 className="font-bold">{d.name}</h3>
              <ol className="mt-2 divide-y divide-line text-sm">
                {d.items.map((it) => (
                  <li key={it.exerciseId} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2">
                    <Link href={liftHref(lang, it.exerciseId)} className="text-accent underline underline-offset-2">
                      {exName(lang, it.exerciseId)}
                    </Link>
                    <span className="tabular-nums text-muted">{fill(t.sets, { n: it.sets })}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </section>
      <CtaInline
        cta="plan-mid"
        title={fill(t.mid.title, vars)}
        body={fill(t.mid.body, vars)}
        button={t.mid.button}
        href={openInApp(p.id)}
      />
      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight">{t.faqTitle}</h2>
        <dl className="mt-4 space-y-5">
          {faq.map(([q, a]) => (
            <div key={q}>
              <dt className="font-semibold">{q}</dt>
              <dd className="mt-1 text-muted">{a}</dd>
            </div>
          ))}
        </dl>
      </section>
      {lang === "en" && p.id === "climber-s-push-balance" && (
        <p className="mt-10 max-w-3xl leading-relaxed text-muted">
          If you also train in other sports, see{" "}
          <Link href="/blog/strength-training-for-martial-arts/" className="text-accent underline underline-offset-2">
            strength training for martial arts
          </Link>{" "}
          for pulling and grip work, or{" "}
          <Link href="/blog/strength-training-for-golf/" className="text-accent underline underline-offset-2">
            strength training for golf
          </Link>{" "}
          for hips and upper back.
        </p>
      )}
      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight">{t.more}</h2>
        <LinkGrid
          items={others.map((x) => ({
            href: localPath(lang, planPath(x.id)),
            title: x.title,
            meta: `${fill(t.index.perWeek, { n: x.daysPerWeek })} · ${x.tier === "pro" ? t.pro : t.free}`,
          }))}
        />
      </section>
      <CtaBanner cta="plan-end" lang={lang} title={fill(t.end.title, vars)} body={fill(t.end.body, { app: BRAND.name })} />
    </SitePage>
  );
}

export function plansIndexMeta(lang: SiteLang): Metadata {
  const t = PLAN_TEXT[lang].index;
  return pageMeta({
    title: t.title,
    description: t.description,
    path: "/plans/",
    ...(lang === "en" ? { translated: true } : { lang }),
  });
}

export function PlansIndexView({ lang }: { lang: SiteLang }) {
  const t = PLAN_TEXT[lang];
  const free = OFFICIAL_PLANS.filter((p) => p.tier === "free").sort((a, b) => b.popularity - a.popularity);
  const pro = OFFICIAL_PLANS.filter((p) => p.tier === "pro").sort((a, b) => b.popularity - a.popularity);
  const card = (x: OfficialPlan) => ({
    href: localPath(lang, planPath(x.id)),
    title: x.title,
    meta: [
      fill(t.index.perWeek, { n: x.daysPerWeek }),
      x.kind === "program" ? fill(t.index.weeks, { n: x.weeks }) : t.workoutKind,
      x.tier === "pro" ? t.pro : t.free,
    ].join(" · "),
    body: x.about,
  });
  return (
    <SitePage kind="plan-index" lang={lang} path="/plans/">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          inLanguage: lang,
          name: t.index.h1,
          url: `${SITE_URL}${localPath(lang, "/plans/")}`,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: OFFICIAL_PLANS.length,
            itemListElement: OFFICIAL_PLANS.map((x, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${SITE_URL}${localPath(lang, planPath(x.id))}`,
              name: x.title,
            })),
          },
        }}
      />
      <Crumbs lang={lang} items={[{ label: t.plans }]} />
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">{t.index.h1}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{t.index.intro}</p>
      <p className="mt-2 text-sm text-muted">
        {FREE_PLAN_COUNT} {t.free.toLowerCase()} · {OFFICIAL_PLANS.length - FREE_PLAN_COUNT} {t.pro}
      </p>
      <section className="mt-8">
        <h2 className="text-xl font-bold tracking-tight">{t.index.free}</h2>
        <LinkGrid items={free.map(card)} />
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-bold tracking-tight">{t.index.more}</h2>
        <LinkGrid items={pro.map(card)} />
      </section>
      <CtaBanner cta="plan-index-end" lang={lang} title={t.indexEnd.title} body={fill(t.indexEnd.body, { app: BRAND.name })} />
    </SitePage>
  );
}
