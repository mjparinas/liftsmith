// The public features page (/features/ and /es/features/ …): hero with real product screens, filterable catalog by
// group with real app screens per chapter, newest features, and the table of what Liftsmith works with. The structure
// comes from src/content/features.ts, the words from src/locales/site/features/ (English is features.ts itself).
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { ALL_FEATURES, newestFeatures, type Support, type Tier } from "@/content/features";
import { landingPath, LANDINGS } from "@/content/landings";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/pageMeta";
import { fill, localPath, type SiteLang } from "@/lib/siteLang";
import { siteText } from "@/locales/site";
import { connectionGroupsIn, featureGroupsIn, featuresText, type FeaturesText } from "@/locales/site/features";

import { FeaturesExplorer, TierChip } from "./FeaturesExplorer";
import { Screenshot } from "./Screenshot";
import { Crumbs, CtaBanner, CtaButton, SitePage } from "./SiteChrome";

const PATH = "/features/";

export function featuresMetadata(lang: SiteLang): Metadata {
  const c = featuresText(lang).chrome;
  return pageMeta({ title: fill(c.title, { name: BRAND.name }), description: fill(c.description, { name: BRAND.name }), path: PATH, lang });
}

/** A line with one {key} link in it: the words either side, the link in the middle. */
function withLink(line: string, key: string, link: ReactNode) {
  const [before, after = ""] = line.split(`{${key}}`);
  return (
    <>
      {before}
      {link}
      {after}
    </>
  );
}

const HERO_TIER_TINT: Record<Tier, string> = {
  free: "var(--color-mint)",
  both: "var(--color-cyan)",
  pro: "var(--color-violet)",
  lab: "var(--color-ember)",
};

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0 text-good"
    >
      <path d="M3.2 8.4 6.5 11.6 12.8 4.8" />
    </svg>
  );
}

function SupportCell({ s, t }: { s: Support; t: FeaturesText }) {
  const label = t.support[s];
  if (s === "no") {
    return (
      <td className="px-2 py-3.5 text-sm text-faint md:px-3 md:whitespace-nowrap">
        <span aria-hidden className="mr-1.5">
          –
        </span>
        {label}
      </td>
    );
  }
  if (s === "soon" || s === "investigating") {
    return (
      <td className="px-2 py-3.5 text-sm md:px-3 md:whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-raised/70 px-2.5 py-0.5 text-xs font-medium text-muted">
          <span aria-hidden className={`size-1.5 rounded-full ${s === "soon" ? "bg-cyan" : "bg-faint"}`} />
          {label}
        </span>
      </td>
    );
  }
  return (
    <td className="px-2 py-3.5 text-sm text-ink md:px-3 md:whitespace-nowrap">
      <span className="inline-flex items-center gap-1.5 font-medium">
        <CheckIcon />
        <span>{label}</span>
      </span>
    </td>
  );
}

function HeroScreens({ alt }: { alt: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[420px] pt-2 lg:max-w-none" role="img" aria-label={alt}>
      <div className="relative mx-auto flex items-end justify-center overflow-hidden pb-3 pt-4">
        {/* Left flanking screen: Today */}
        <div className="-mr-10 w-[132px] translate-y-3 -rotate-6 opacity-80 sm:-mr-12 sm:w-[164px] lg:w-[172px]">
          <div className="rounded-[1.6rem] border border-line/80 bg-bg p-1 shadow-[0_18px_40px_-20px_rgb(0_0_0/0.8)]">
            <Screenshot
              src="/screens/today.webp"
              alt=""
              sizes="(min-width: 1024px) 172px, 140px"
              priority
              className="h-auto w-full rounded-[1.3rem]"
            />
          </div>
        </div>
        {/* Center foreground screen: Active workout */}
        <div className="relative z-10 w-[166px] sm:w-[206px] lg:w-[218px]">
          <div className="rounded-[2rem] border border-line bg-bg p-1.5 shadow-[0_28px_60px_-24px_rgb(0_0_0/0.9)]">
            <Screenshot
              src="/screens/workout.webp"
              alt=""
              sizes="(min-width: 1024px) 218px, 180px"
              priority
              className="h-auto w-full rounded-[1.55rem]"
            />
          </div>
        </div>
        {/* Right flanking screen: 3D muscle recovery map */}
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

/** The whole page in one language, header and footer included. */
export function FeaturesPage({ lang = "en" }: { lang?: SiteLang }) {
  return (
    <SitePage kind="features-index" lang={lang} path={PATH} wide>
      <FeaturesView lang={lang} />
    </SitePage>
  );
}

export function FeaturesView({ lang = "en" }: { lang?: SiteLang }) {
  const t = featuresText(lang);
  const c = t.chrome;
  const site = siteText(lang).chrome;
  const name = BRAND.name;
  const groups = featureGroupsIn(lang);
  const newest = newestFeatures(3, groups).map(({ group, features }) => ({
    groupId: group.id,
    groupTitle: group.title,
    features,
  }));
  const link = "text-accent underline underline-offset-2";

  const tierTotals: { tier: Tier; count: number }[] = (["free", "both", "pro", "lab"] as const).map((tier) => ({
    tier,
    count: ALL_FEATURES.filter((f) => f.tier === tier).length,
  }));

  return (
    <>
      {/* Hero: product depth + immediate real-app proof */}
      <section className="relative pb-10 lg:pb-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-16 h-[420px] bg-[radial-gradient(ellipse_48%_58%_at_68%_42%,color-mix(in_srgb,var(--color-accent)_11%,transparent),transparent_72%)]"
        />
        {/* Crumbs sit above the hero grid so they share the same top edge as Blog, Guides and Tools. */}
        <Crumbs items={[{ label: c.crumb }]} lang={lang} />
        <div className="relative mt-3 grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            <h1 className="text-4xl leading-[1.06] font-extrabold tracking-tight text-balance md:text-5xl">{fill(c.h1, { name })}</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
              {withLink(
                fill(c.intro, { name, count: ALL_FEATURES.length }),
                "pricing",
                <Link href={localPath(lang, "/pricing/")} className={link}>
                  {c.pricing}
                </Link>,
              )}
            </p>
            <ul className="num mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              {tierTotals.map(({ tier, count }) => (
                <li key={tier} className="inline-flex items-center gap-2">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: HERO_TIER_TINT[tier] }} />
                  <span className="font-semibold text-ink">{count}</span>
                  <span>{t.tiers[tier]}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <CtaButton cta="features-hero" big>
                {site.startFree}
              </CtaButton>
              <Link
                href="/simulator/"
                className="press inline-flex min-h-12 items-center gap-1.5 rounded-2xl border border-line bg-surface px-5 text-sm font-semibold text-ink hover:border-accent/60"
              >
                {site.links.simulator} →
              </Link>
              <a
                href="#works-with"
                className="inline-flex min-h-12 items-center gap-1.5 px-2 text-sm font-semibold text-muted transition-colors hover:text-ink"
              >
                <span>{c.jumpTable}</span>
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

          <HeroScreens alt={fill(c.heroShotAlt, { name })} />
        </div>
      </section>

      <FeaturesExplorer groups={groups} newest={newest} chrome={c} tiers={t.tiers} where={t.where} brandName={name} />

      <section id="works-with" aria-labelledby="works-with-h" className="mt-16 scroll-mt-48 border-t border-line/70 pt-14">
        <h2 id="works-with-h" className="text-2xl font-extrabold tracking-tight md:text-3xl">
          {fill(c.worksH, { name })}
        </h2>
        <p className="mt-2.5 max-w-2xl text-muted">{fill(c.worksIntro, { name })}</p>
        <div
          className="mt-6 overflow-x-auto rounded-2xl border border-line bg-surface/40"
          role="region"
          aria-label={c.tableLabel}
          tabIndex={0}
        >
          <table className="w-full border-collapse text-left md:min-w-[46rem]">
            <thead className="bg-surface text-xs tracking-wide text-muted uppercase">
              <tr>
                <th scope="col" className="px-4 py-3.5 font-semibold">
                  {c.cols.connection}
                </th>
                <th scope="col" className="hidden px-4 py-3.5 font-semibold md:table-cell">
                  {c.cols.does}
                </th>
                <th scope="col" className="px-3 py-3.5 font-semibold">
                  {c.cols.android}
                </th>
                <th scope="col" className="px-3 py-3.5 font-semibold">
                  {c.cols.iphone}
                </th>
                <th scope="col" className="px-3 py-3.5 font-semibold">
                  {c.cols.web}
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold">
                  {c.cols.plan}
                </th>
              </tr>
            </thead>
            {connectionGroupsIn(lang).map((g) => (
              <tbody key={g.id}>
                <tr className="border-t border-line">
                  <th
                    scope="colgroup"
                    colSpan={6}
                    className="bg-raised/45 px-4 pt-4 pb-2 text-xs font-bold tracking-wider text-muted uppercase"
                  >
                    {g.title}
                  </th>
                </tr>
                {g.rows.map((row) => (
                  <tr key={row.id} id={`c-${row.id}`} className="border-t border-line/60 align-top transition-colors hover:bg-surface/65">
                    <th scope="row" className="px-4 py-3.5 font-semibold text-ink">
                      {row.name}
                      <span className="mt-1 block text-sm font-normal text-muted md:hidden">{row.does}</span>
                      {row.link && (
                        <Link href={row.link.href} className={`mt-1 block text-sm font-normal ${link}`}>
                          {row.link.label}
                        </Link>
                      )}
                    </th>
                    <td className="hidden px-4 py-3.5 text-sm leading-relaxed text-muted md:table-cell">{row.does}</td>
                    <SupportCell s={row.android} t={t} />
                    <SupportCell s={row.ios} t={t} />
                    <SupportCell s={row.web} t={t} />
                    <td className="px-4 py-3.5">
                      <TierChip tier={row.tier} label={t.tiers[row.tier]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">{fill(c.footnote, { name })}</p>
      </section>

      {/* The one-page-per-feature pages are English for now, so only the English page lists them. */}
      {lang === "en" && (
        <p className="mt-10 text-sm leading-relaxed text-muted">
          One page per feature:{" "}
          {LANDINGS.filter((l) => l.group === "features").map((l, i, all) => (
            <span key={l.slug}>
              <Link href={landingPath(l)} className={link}>
                {l.name}
              </Link>
              {i < all.length - 1 ? ", " : ""}
            </span>
          ))}
          . And{" "}
          <Link href="/apps/" className={link}>
            what {name} is built for
          </Link>
          .
        </p>
      )}

      <CtaBanner cta="features-index-end" title={c.endTitle} body={c.endBody} lang={lang} />
    </>
  );
}
