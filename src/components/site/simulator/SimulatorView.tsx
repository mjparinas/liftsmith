// Public page view and metadata for the Liftsmith Simulator (/simulator/).
// Renders the Learning Lab hero, structured data, the interactive SimulatorApp (12 guided lessons +
// Phone/Watch/Desktop practice devices + all 193 features and 24 connections), and calls to action.

import type { Metadata } from "next";
import Link from "next/link";

import { Crumbs, CtaBanner, JsonLd, SitePage } from "@/components/site/SiteChrome";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/pageMeta";
import { absolute } from "@/lib/seo";
import { localPath, type SiteLang } from "@/lib/siteLang";
import { connectionGroupsIn, featureGroupsIn } from "@/locales/site/features";

import { SIM_LESSONS } from "./lessons";
import { SimulatorApp } from "./SimulatorApp";

export const SIMULATOR_PATH = "/simulator/";

export function simulatorMetadata(lang: SiteLang = "en"): Metadata {
  return pageMeta({
    title: `${BRAND.name} simulator: try every feature in your browser`,
    shareTitle: `Explore ${BRAND.name} in your browser`,
    description:
      "Interactive browser walkthrough of Liftsmith on a practice phone, watch and desktop: guided lessons, adaptive workouts, plate math, 3D recovery map, coaching and more.",
    path: SIMULATOR_PATH,
    lang: lang === "en" ? undefined : lang,
  });
}

export function SimulatorPage({ lang = "en" }: { lang?: SiteLang }) {
  const groups = featureGroupsIn(lang);
  const connectionGroups = connectionGroupsIn(lang);
  const totalFeatures = groups.reduce((n, g) => n + g.features.length, 0);

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${BRAND.name} Interactive Simulator`,
    url: absolute(localPath(lang, SIMULATOR_PATH)),
    applicationCategory: "HealthApplication",
    operatingSystem: "Any",
    description: `Interactive Learning Lab and feature showcase for ${BRAND.name} across phone, smartwatch and desktop.`,
    hasPart: SIM_LESSONS.map((l, idx) => ({
      "@type": "HowTo",
      position: idx + 1,
      name: l.title,
      description: l.subtitle,
    })),
  };

  return (
    <SitePage kind="simulator" lang={lang} wide>
      <JsonLd data={schema} />
      <Crumbs items={[{ label: "Simulator" }]} lang={lang} />

      {/* Hero */}
      <section className="relative mt-3 pb-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-12 h-[320px] bg-[radial-gradient(ellipse_52%_55%_at_50%_30%,color-mix(in_srgb,var(--color-accent)_12%,transparent),transparent_72%)]"
        />
        <div className="relative max-w-3xl">
          <p className="font-mono text-xs font-bold tracking-widest text-accent uppercase">{BRAND.name} Learning Lab</p>
          <h1 className="mt-2 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance md:text-5xl">
            Explore {BRAND.name} in your browser.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Try {SIM_LESSONS.length} guided lessons on a practice phone, watch or desktop. Explore all {totalFeatures} features, including
            Pro and Labs, with sample workouts. This browser remembers which lessons you finish.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a href="#simulator" className="btn-primary inline-flex min-h-11 items-center rounded-xl px-5 text-sm font-bold">
              Try the simulator
            </a>
            <a href="#every-feature" className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-muted hover:text-ink">
              Jump to all {totalFeatures} features ↓
            </a>
            <Link
              href={localPath(lang, "/guides/")}
              className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-muted hover:text-ink"
            >
              Prefer a written guide? →
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Simulator + Full Feature Explorer */}
      <SimulatorApp groups={groups} connectionGroups={connectionGroups} />

      <CtaBanner
        cta="simulator-end"
        title="Free to start. No account required."
        body="Take your own gym, plates and recovery into Liftsmith on Android, iPhone or right in your browser. 14-day Pro trial whenever you're ready, cancel anytime."
        lang={lang}
      />
    </SitePage>
  );
}
