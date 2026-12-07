import type { Metadata } from "next";
import Link from "next/link";

import { Section } from "@/components/site/InfoPage";
import { Screenshot } from "@/components/site/Screenshot";
import { Crumbs, CtaBanner, CtaButton, JsonLd, SitePage } from "@/components/site/SiteChrome";
import { TrialEnds } from "@/components/site/TrialEnds";
import { appJsonLd, appOffers } from "@/lib/appSchema";
import { COACH_PLANS } from "@/lib/coachPlans";
import { faqJsonLd } from "@/lib/faqs";
import { pageMeta } from "@/lib/pageMeta";
import { PLAN_TABLE, type PlanValue } from "@/lib/plans";
import { APP_PATH, PRO_PRICING_HASH, SITE_URL } from "@/lib/site";
import { amountOf, fill, localPath, usd, type SiteLang } from "@/lib/siteLang";
import { PRICES } from "@/lib/trial";
import { siteText } from "@/locales/site";
import { filledFaqs, siteVars } from "@/locales/site/vars";

// The pricing page, in every site language (src/lib/siteLang.ts): /pricing/ in English, /es/pricing/ and friends.

export function pricingMetadata(lang: SiteLang): Metadata {
  const p = siteText(lang).pricing;
  const vars = siteVars(lang);
  return pageMeta({ title: fill(p.title, vars), description: fill(p.description, vars), path: "/pricing/", lang });
}

function Mark({ value, words }: { value: PlanValue; words: { yes: string; no: string; labels: Record<string, string> } }) {
  if (typeof value === "string") return <span className="text-sm font-semibold">{words.labels[value]}</span>;
  return value ? (
    <span className="font-bold text-good">
      ✓<span className="sr-only">{words.yes}</span>
    </span>
  ) : (
    <span className="text-faint">
      –<span className="sr-only">{words.no}</span>
    </span>
  );
}

function PhoneFrame({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  return (
    <div className="mx-auto w-full max-w-[236px] rounded-[2rem] border border-line bg-bg p-1.5 shadow-[0_20px_48px_-22px_rgb(0_0_0/0.8)]">
      <Screenshot src={src} alt={alt} sizes={sizes} className="h-auto w-full rounded-[1.55rem]" />
    </div>
  );
}

/** Coach plans (src/lib/coachPlans.ts): Pro's few clients, then Coach and Coach Plus, with the coaches page one tap away. */
function CoachPlans({ lang }: { lang: SiteLang }) {
  const t = siteText(lang);
  const c = t.pricing.coach;
  const card = t.home.pricing;
  const vars = siteVars(lang);
  const tiers = [
    { name: "Pro", clients: fill(c.upTo, { n: COACH_PLANS.pro.clients }), price: null },
    { name: "Coach", clients: fill(c.upTo, { n: COACH_PLANS.coach.clients }), price: COACH_PLANS.coach.usd },
    { name: "Coach Plus", clients: c.noLimit, price: COACH_PLANS.coachPlus.usd },
  ];
  return (
    <Section title={c.title} id="coaches">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_236px]">
        <div className="flex flex-col">
          <p className="leading-relaxed text-muted">{c.intro}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {tiers.map((x) => (
              <section key={x.name} aria-label={x.name} className="card flex flex-col p-5">
                <h3 className="text-lg font-semibold">{x.name}</h3>
                <p className="mt-1 font-semibold">{x.clients}</p>
                {x.price ? (
                  <p className="mt-3">
                    <span className="display text-3xl lg:text-2xl">{usd(lang, x.price.annual)}</span>{" "}
                    <span className="text-muted">{card.perYear}</span>
                    <span className="mt-0.5 block text-sm text-muted">{fill(c.orMonthly, { monthly: usd(lang, x.price.monthly) })}</span>
                  </p>
                ) : (
                  <p className="mt-3 text-muted">{c.inPro}</p>
                )}
              </section>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">{fill(c.free, vars)}</p>
          <Link
            href={localPath(lang, "/coaches/")}
            prefetch={false}
            data-cta="pricing-coaches"
            className="mt-3 self-start font-semibold text-accent underline"
          >
            {c.cta}
          </Link>
        </div>
        <PhoneFrame src="/articles/app/coaching.webp" alt={c.alt} sizes="(min-width: 1024px) 236px, 236px" />
      </div>
    </Section>
  );
}

export function PricingView({ lang }: { lang: SiteLang }) {
  const t = siteText(lang);
  const p = t.pricing;
  const card = t.home.pricing;
  const plans = t.plans;
  const vars = siteVars(lang);
  const billing = filledFaqs(t.billing, vars);
  const savings = 1 - amountOf(PRICES.annual.price) / (12 * amountOf(PRICES.monthly.price));
  const discount = new Intl.NumberFormat(lang, { style: "percent" }).format(savings);
  const words = {
    yes: p.included,
    no: p.notIncluded,
    labels: { Never: plans.never, "Annual plan": plans.annualPlan, "Once a week": plans.onceAWeek },
  };
  const proShots = [
    { src: "/screens/today.webp", label: plans.pro[3]!, alt: t.home.features.items[0]?.alt ?? t.hero.alt },
    { src: "/screens/recovery.webp", label: plans.pro[4]!, alt: t.home.features.items[3]?.alt ?? plans.pro[4]! },
    { src: "/screens/progress.webp", label: plans.pro[5]!, alt: t.home.features.items[4]?.alt ?? plans.pro[5]! },
  ];
  const pageUrl = `${SITE_URL}${localPath(lang, "/pricing/")}`;
  const app = appJsonLd({ url: pageUrl, description: fill(p.description, vars), lang, offers: appOffers(pageUrl, true) });
  return (
    <SitePage kind="pricing" sticky={false} lang={lang} path="/pricing/">
      <JsonLd data={[app, faqJsonLd(billing)]} />
      <Crumbs items={[{ label: p.h1 }]} lang={lang} />
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">{p.h1}</h1>
        <a href="#coaches" className="font-semibold text-accent underline underline-offset-4">
          {p.coachesJump}
        </a>
      </div>
      <p className="mt-2 max-w-prose text-muted">{p.intro}</p>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <section aria-labelledby="pro-h" className="card-tint p-5 sm:p-7" style={{ ["--tint" as string]: "var(--color-violet)" }}>
          <h2 id="pro-h" className="text-xl font-semibold">
            Pro{" "}
            <span className="ml-2 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-ink uppercase">
              {fill(card.daysFree, vars)}
            </span>
          </h2>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span>
              <span className="display text-4xl min-[360px]:text-5xl">{vars.annual}</span>{" "}
              <span className="text-muted">{card.perYear}</span>
            </span>
            <span className="text-sm font-semibold text-good">{fill(p.savings, { discount })}</span>
          </p>
          <p className="mt-1 text-muted">
            <span className="font-semibold text-ink">{vars.monthly}</span> {card.perMonth}
          </p>
          <div className="mt-4 grid sm:block">
            <CtaButton cta="pricing-page-pro" href={`${APP_PATH}${PRO_PRICING_HASH}`}>
              {fill(card.trialCta, vars)}
            </CtaButton>
          </div>
          <TrialEnds lang={lang} days={Number(vars.days)} words={p.trialEnds} />
          <p className="mt-1 max-w-prose text-sm text-muted">{p.webTrial}</p>
        </section>
        <section aria-labelledby="lifetime-h" className="card p-5 sm:p-7">
          <h2 id="lifetime-h" className="text-xl font-semibold">
            {p.lifetimeTitle}
          </h2>
          <p className="mt-2">
            <span className="display text-4xl min-[360px]:text-5xl">{vars.lifetime}</span>{" "}
            <span className="text-muted">{p.lifetimeOnce}</span>
          </p>
          <p className="mt-1 text-muted">{fill(p.lifetimeNote, vars)}</p>
          <div className="mt-4 grid sm:block">
            <CtaButton cta="pricing-page-lifetime" href={`${APP_PATH}${PRO_PRICING_HASH}`}>
              {p.lifetimeCta}
            </CtaButton>
          </div>
        </section>
        <section aria-labelledby="free-h" className="card p-5 sm:p-7">
          <h2 id="free-h" className="text-xl font-semibold">
            {card.free}
          </h2>
          <p className="mt-2">
            <span className="display text-4xl min-[360px]:text-5xl">{usd(lang, 0)}</span> <span className="text-muted">{card.forever}</span>
          </p>
          <p className="mt-1 text-muted">{p.freeAdaptive}</p>
          <Link
            href={APP_PATH}
            prefetch={false}
            data-cta="pricing-page-free"
            className="press mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-line bg-raised px-6 font-semibold sm:w-auto"
          >
            {card.startFree}
          </Link>
        </section>
      </div>

      <div className="mt-10 flex flex-col gap-10">
        <section aria-labelledby="pro-proof" className="scroll-mt-20">
          <h2 id="pro-proof" className="text-2xl font-bold tracking-tight">
            {p.proof}
          </h2>
          <p className="mt-2 max-w-prose text-muted">{p.proofCaption}</p>
          <div className="mt-6 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {proShots.map((shot) => (
              <figure key={shot.src} className="flex flex-col items-center">
                <PhoneFrame src={shot.src} alt={shot.alt} sizes="(min-width: 640px) 236px, 236px" />
                <figcaption className="mt-3.5 flex w-full max-w-[236px] items-start gap-2 text-sm leading-snug font-medium text-ink">
                  <span aria-hidden className="font-bold text-good">
                    ✓
                  </span>
                  <span>{shot.label}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <Section title={p.compare} id="compare">
          <div className="relative overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[20rem] border-collapse text-left">
              <caption className="sr-only">{p.caption}</caption>
              <thead>
                <tr className="bg-raised">
                  <th scope="col" className="p-3 font-semibold">
                    {p.feature}
                  </th>
                  <th scope="col" className="w-20 p-3 text-center font-semibold">
                    {card.free}
                  </th>
                  <th scope="col" className="w-24 p-3 text-center font-semibold">
                    Pro
                  </th>
                </tr>
              </thead>
              {PLAN_TABLE.map((g, gi) => (
                <tbody key={g.group}>
                  <tr>
                    <th
                      scope="colgroup"
                      colSpan={3}
                      className="border-t border-line bg-surface p-3 text-sm font-bold tracking-wide text-muted uppercase"
                    >
                      {plans.groups[gi] ?? g.group}
                    </th>
                  </tr>
                  {g.rows.map((r, ri) => (
                    <tr key={r.feature} className="border-t border-line">
                      <th scope="row" className="p-3 font-normal">
                        {plans.rows[gi]?.[ri] ?? r.feature}
                      </th>
                      <td className="p-3 text-center">
                        <Mark value={r.free} words={words} />
                      </td>
                      <td className="p-3 text-center">
                        <Mark value={r.pro} words={words} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </Section>

        <CoachPlans lang={lang} />

        <section id="billing" aria-labelledby="billing-h" className="scroll-mt-20">
          <h2 id="billing-h" className="text-2xl font-bold tracking-tight">
            {p.billing}
          </h2>
          <div className="mt-4 space-y-3">
            {billing.map((f) => (
              <div key={f.q} className="card p-5">
                <h3 className="text-lg font-semibold">{f.q}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{f.a}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">
            {p.termsBefore}
            <Link href="/terms/#billing" className="text-accent underline" hrefLang={lang === "en" ? undefined : "en"}>
              {p.termsLink}
            </Link>
            {p.termsAfter}
          </p>
        </section>

        <CtaBanner cta="pricing-end" title={p.endTitle} body={fill(p.endBody, vars)} lang={lang} />
      </div>
    </SitePage>
  );
}
