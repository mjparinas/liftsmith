import type { Metadata } from "next";
import Link from "next/link";

import { Crumbs, CtaBanner, LinkGrid, SitePage } from "@/components/site/SiteChrome";
import { LIFTING_MILESTONES, milestonePath } from "@/content/liftingMilestones";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/pageMeta";
import { TOOL_PAGES } from "@/lib/seo";
import { TOOL_PREVIEW_SIZE, toolPreviewSrc } from "@/lib/toolPreviews";

export const metadata: Metadata = pageMeta({
  title: "Free tools for lifters",
  description: `Free tools from ${BRAND.name}: a workout generator, plates per side, warm-up sets, one-rep max, an RPE chart, strength standards, DOTS, Wilks, TDEE, macros, body fat, FFMI, heart rate zones, training max waves and an interval timer. No sign-up, nothing stored.`,
  path: "/tools/",
});

export default function ToolsIndex() {
  return (
    <SitePage kind="tools-index">
      <Crumbs items={[{ label: "Tools" }]} />
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">Free tools for lifters</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        The same engine and calculators the {BRAND.name} app runs on, free in your browser. No sign-up, and nothing you enter is stored.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOL_PAGES.map((t, i) => (
          <li key={t.path}>
            <Link href={t.path} className="group card press flex h-full flex-col overflow-hidden hover:border-accent/60">
              <div className="overflow-hidden border-b border-line bg-bg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={toolPreviewSrc(t.path)}
                  alt=""
                  width={TOOL_PREVIEW_SIZE.width}
                  height={TOOL_PREVIEW_SIZE.height}
                  loading={i < 3 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <span className="text-xl font-bold leading-snug tracking-tight transition-colors group-hover:text-accent">{t.name}</span>
                <span className="mt-1.5 block text-sm leading-relaxed text-muted">{t.blurb}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight">Lifting milestones and coming back</h2>
        <LinkGrid
          items={[
            ...LIFTING_MILESTONES.map((m) => ({ href: milestonePath(m), title: m.name, body: m.blurb })),
            {
              href: "/blog/getting-back-into-lifting/#return-calculator",
              title: "Weights after a break",
              body: "Calculate your starting weights when you return to lifting, in our guide to getting back into it.",
            },
          ]}
        />
      </section>
      <CtaBanner
        cta="tools-index-end"
        title="Let the app do the math for you"
        body={`In ${BRAND.name} these run on their own: plates drawn for every set, your max estimated from every set you log, and calories that follow your weigh-ins.`}
      />
    </SitePage>
  );
}
