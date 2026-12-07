"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Mascot } from "@/components/app/Mascot";
import type { FeatureGroup, SiteFeature, Tier, Where } from "@/content/features";
import { fill } from "@/lib/siteLang";
import type { FeaturesChrome } from "@/locales/site/features/types";

import { Screenshot } from "./Screenshot";
import { CtaInline } from "./SiteChrome";

/** One authentic dark-mode app screen per feature group (all verified WebP pairs with -540 mobile copies). */
export const GROUP_SCREEN: Record<string, string> = {
  plan: "/screens/today.webp",
  workout: "/screens/workout.webp",
  progress: "/screens/progress.webp",
  body: "/articles/app/muscles.webp",
  programs: "/articles/app/exercise.webp",
  gyms: "/articles/app/gyms.webp",
  friends: "/articles/app/friends.webp",
  coaches: "/articles/app/coaching.webp",
  fun: "/articles/app/awards.webp",
  phone: "/articles/app/connections.webp",
  data: "/articles/app/community.webp",
  access: "/articles/app/look.webp",
  labs: "/articles/app/labs.webp",
};

const TINT: Record<Tier, string> = {
  free: "var(--color-mint)",
  both: "var(--color-cyan)",
  pro: "var(--color-violet)",
  lab: "var(--color-ember)",
};

const TIER_ORDER: readonly Tier[] = ["free", "both", "pro", "lab"];

export function TierChip({ tier, label }: { tier: Tier; label: string }) {
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-ink"
      style={{
        borderColor: `color-mix(in srgb, ${TINT[tier]} 48%, transparent)`,
        background: `color-mix(in srgb, ${TINT[tier]} 14%, transparent)`,
      }}
    >
      {label}
    </span>
  );
}

const anchor = (f: SiteFeature) => `f-${f.id}`;

function CheckTiny() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden className="shrink-0 text-accent">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.2 8.4 6.5 11.6 12.8 4.8"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="pointer-events-none shrink-0 text-faint"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ArrowRightTiny() {
  return (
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
      className="inline-block shrink-0 text-accent transition-transform duration-200 group-hover:translate-x-0.5"
    >
      <path d="M3.5 8h9M8.5 4l4 4-4 4" />
    </svg>
  );
}

function ArrowDownTiny() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0 text-faint transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-accent"
    >
      <path d="M8 3.5v9M4 8.5l4 4 4-4" />
    </svg>
  );
}

function FeatureRow({ f, tiers, where }: { f: SiteFeature; tiers: Record<Tier, string>; where: Record<Where, string> }) {
  return (
    <li id={anchor(f)} className="scroll-mt-56 border-t border-line/70 py-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base leading-snug font-semibold text-ink">
          {f.landing ? (
            // Native <a>: Next <Link> soft-nav can preventDefault and stall on this heavy page, so the
            // arrow looks clickable but goes nowhere. A full load always reaches the landing page.
            <a href={`/features/${f.landing}/`} className="group inline-flex min-h-11 items-center gap-1.5 hover:text-accent">
              <span className="underline-offset-2 group-hover:underline">{f.name}</span>
              <ArrowRightTiny />
            </a>
          ) : (
            f.name
          )}
        </h3>
        <TierChip tier={f.tier} label={tiers[f.tier]} />
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
      {f.proPart && (
        <p className="mt-2.5 flex items-start gap-2 text-xs leading-relaxed text-ink/85">
          <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-violet" />
          <span>{f.proPart}</span>
        </p>
      )}
      <p className="mt-2.5 text-xs text-faint">
        {where[f.where ?? "all"]}
        {f.note && <span className="mt-0.5 block text-muted">{f.note}</span>}
      </p>
    </li>
  );
}

function ChapterPhone({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mt-5 mx-auto w-[216px] sm:w-[236px] lg:mx-0 lg:w-full lg:max-w-[248px]">
      <div className="relative overflow-hidden rounded-[2rem] border border-line bg-bg p-1.5 shadow-[0_20px_44px_-22px_rgb(0_0_0/0.8)] max-h-[300px] lg:max-h-none">
        <Screenshot src={src} alt={alt} sizes="(min-width: 1024px) 248px, 236px" className="h-auto w-full rounded-[1.55rem]" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-bg via-bg/45 to-transparent lg:hidden"
        />
      </div>
    </div>
  );
}

export interface NewestGroup {
  groupId: string;
  groupTitle: string;
  features: SiteFeature[];
}

export function FeaturesExplorer({
  groups,
  newest,
  chrome: c,
  tiers,
  where,
  brandName,
}: {
  groups: FeatureGroup[];
  newest: NewestGroup[];
  chrome: FeaturesChrome;
  tiers: Record<Tier, string>;
  where: Record<Where, string>;
  brandName: string;
}) {
  const [tier, setTier] = useState<"all" | Tier>("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string>("newest");
  const navListRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = navListRef.current;
    if (!list) return;
    const active = list.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(activeId)}"]`);
    if (!active) return;
    const left = active.offsetLeft - list.clientWidth / 2 + active.clientWidth / 2;
    // jsdom has no Element.scrollTo (seoPages / siteLanguages tests).
    if (typeof list.scrollTo === "function") list.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    else list.scrollLeft = Math.max(0, left);
  }, [activeId]);

  const totalCount = useMemo(() => groups.reduce((n, g) => n + g.features.length, 0), [groups]);

  const tierCounts = useMemo(() => {
    const counts: Record<Tier, number> = { free: 0, both: 0, pro: 0, lab: 0 };
    for (const g of groups) for (const f of g.features) counts[f.tier]++;
    return counts;
  }, [groups]);

  const trimmed = query.trim().toLowerCase();
  const isFiltered = tier !== "all" || trimmed.length > 0;

  const filteredGroups = useMemo(() => {
    if (!isFiltered) return groups;
    return groups
      .map((g) => {
        const groupMatches = trimmed.length > 0 && (g.title.toLowerCase().includes(trimmed) || g.intro.toLowerCase().includes(trimmed));
        const features = g.features.filter((f) => {
          if (tier !== "all" && f.tier !== tier) return false;
          if (!trimmed) return true;
          if (groupMatches) return true;
          return (
            f.name.toLowerCase().includes(trimmed) ||
            f.body.toLowerCase().includes(trimmed) ||
            (f.proPart?.toLowerCase().includes(trimmed) ?? false) ||
            (f.note?.toLowerCase().includes(trimmed) ?? false)
          );
        });
        return { ...g, features };
      })
      .filter((g) => g.features.length > 0);
  }, [groups, isFiltered, tier, trimmed]);

  const shownCount = useMemo(() => filteredGroups.reduce((n, g) => n + g.features.length, 0), [filteredGroups]);
  const visibleIds = useMemo(() => new Set(filteredGroups.map((g) => g.id)), [filteredGroups]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const ids = ["newest", ...groups.map((g) => g.id), "works-with"];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit?.target.id) setActiveId(hit.target.id);
      },
      { rootMargin: "-22% 0px -68% 0px", threshold: 0 },
    );
    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, [groups, isFiltered]);

  const clearFilters = () => {
    setTier("all");
    setQuery("");
  };

  const navItems = [
    { id: "newest", title: c.newestNav, muted: isFiltered },
    ...groups.map((g) => ({ id: g.id, title: g.title, muted: isFiltered && !visibleIds.has(g.id) })),
    { id: "works-with", title: c.worksWithNav, muted: false },
  ];

  const linkClass = "text-accent underline underline-offset-2";
  const [newestBefore, newestAfter = ""] = c.newestIntro.split("{whatsNew}");

  return (
    <>
      {/* Sticky filter & single-row wayfinding bar */}
      <div className="sticky top-[68px] z-20 -mx-4 border-y border-line/70 bg-bg/90 px-4 pt-2.5 pb-1 backdrop-blur-lg">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
          <div
            role="group"
            aria-label={c.onThisPage}
            className="flex flex-wrap items-center gap-1 rounded-xl border border-line bg-surface p-1"
          >
            <button
              type="button"
              aria-pressed={tier === "all"}
              onClick={() => setTier("all")}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                tier === "all" ? "bg-accent/18 text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {tier === "all" && <CheckTiny />}
              <span>{c.filterAll}</span>
              <span className={`num ${tier === "all" ? "text-muted" : "text-faint"}`}>{totalCount}</span>
            </button>
            {TIER_ORDER.map((k) => {
              const on = tier === k;
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTier(on ? "all" : k)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    on ? "bg-accent/18 text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {on ? <CheckTiny /> : <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: TINT[k] }} />}
                  <span>{tiers[k]}</span>
                  <span className={`num ${on ? "text-muted" : "text-faint"}`}>{tierCounts[k]}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex flex-1 items-center md:w-60 md:flex-none">
              <span className="pointer-events-none absolute left-3 flex items-center">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={c.searchPlaceholder}
                aria-label={c.searchLabel}
                className="min-h-11 w-full rounded-xl border border-line bg-surface py-2 pr-9 pl-9 text-sm text-ink placeholder:text-faint focus:border-accent focus:outline-none"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={c.clearFilter}
                  className="absolute right-1.5 inline-flex size-8 items-center justify-center rounded-lg text-muted hover:bg-raised hover:text-ink"
                >
                  <svg
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden
                  >
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              )}
            </div>
            {isFiltered && (
              <span className="num shrink-0 text-xs font-semibold text-muted" aria-live="polite">
                {fill(c.showingCount, { shown: shownCount, total: totalCount })}
              </span>
            )}
          </div>
        </div>

        <nav aria-label={c.onThisPage} className="relative mt-1.5">
          <ul
            ref={navListRef}
            className="no-scrollbar -mx-4 flex items-center gap-1 overflow-x-auto px-4 pr-12 text-xs font-semibold whitespace-nowrap [mask-image:linear-gradient(to_right,black_0,black_calc(100%-40px),transparent_100%)]"
          >
            {navItems.map((item) => {
              const active = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active ? "true" : undefined}
                    onClick={() => {
                      if (item.muted) clearFilters();
                    }}
                    className={`inline-flex min-h-10 items-center border-b-2 px-2.5 transition-colors ${
                      active
                        ? "border-accent text-ink"
                        : item.muted
                          ? "border-transparent text-faint/60 hover:text-muted"
                          : "border-transparent text-muted hover:border-line hover:text-ink"
                    }`}
                  >
                    {item.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Newest features: one unified, balanced showcase panel */}
      {!isFiltered && (
        <section id="newest" aria-labelledby="newest-h" className="mt-10 scroll-mt-48">
          <div className="card-tint p-6 md:p-8" style={{ ["--tint" as string]: "var(--color-accent)" }}>
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 id="newest-h" className="text-2xl font-extrabold tracking-tight md:text-3xl">
                  {c.newestH}
                </h2>
                <p className="mt-1.5 text-sm text-muted md:text-base">
                  {newestBefore}
                  <Link href="/whats-new/" className={linkClass}>
                    {c.whatsNew}
                  </Link>
                  {newestAfter}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-x-8 gap-y-6 border-t border-line/70 pt-6 md:grid-cols-2 lg:grid-cols-3">
              {newest.map((entry) => (
                <div key={entry.groupId}>
                  <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
                    <a href={`#${entry.groupId}`} className="hover:text-accent hover:underline">
                      {entry.groupTitle}
                    </a>
                  </h3>
                  <ul className="mt-2.5 divide-y divide-line/50">
                    {entry.features.map((f) => (
                      <li key={f.id}>
                        <a
                          href={`#${anchor(f)}`}
                          className="group flex min-h-11 items-center justify-between gap-3 py-2 text-sm font-semibold text-ink hover:text-accent"
                        >
                          <span className="leading-snug">{f.name}</span>
                          <span className="flex shrink-0 items-center gap-2">
                            <TierChip tier={f.tier} label={tiers[f.tier]} />
                            <ArrowDownTiny />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Empty filter state */}
      {filteredGroups.length === 0 ? (
        <div className="card mt-10 flex flex-col items-center justify-center gap-4 p-10 text-center">
          <Mascot mood="curious" size={72} />
          <p className="text-base font-semibold text-ink">{c.noMatches}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={clearFilters}
              className="press inline-flex min-h-11 items-center rounded-xl border border-line bg-raised px-5 text-sm font-semibold text-ink hover:border-accent/60"
            >
              {c.clearFilter}
            </button>
            {/* The community is a page the server draws, outside Next's router. */}
            <a
              href="/community/"
              data-cta="features-suggest"
              className={`inline-flex min-h-11 items-center text-sm font-semibold ${linkClass}`}
            >
              {c.suggestIt}
            </a>
          </div>
        </div>
      ) : (
        filteredGroups.map((g, i) => {
          const shot = GROUP_SCREEN[g.id];
          const groupTierSummary = TIER_ORDER.map((k) => ({
            tier: k,
            count: g.features.filter((f) => f.tier === k).length,
          })).filter((x) => x.count > 0);
          return (
            <section
              key={g.id}
              id={g.id}
              aria-labelledby={`${g.id}-h`}
              className="mt-14 scroll-mt-48 border-t border-line/70 pt-12 md:mt-16 md:pt-14"
            >
              <div className="lg:grid lg:grid-cols-[268px_1fr] lg:gap-12 xl:grid-cols-[284px_1fr] xl:gap-14">
                <div className="lg:sticky lg:top-52 lg:z-0 lg:self-start lg:overflow-hidden">
                  <h2 id={`${g.id}-h`} className="text-2xl font-extrabold tracking-tight text-balance md:text-3xl md:leading-tight">
                    {g.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{g.intro}</p>
                  <p className="num mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-faint">
                    {groupTierSummary.map((x) => (
                      <span key={x.tier} className="inline-flex items-center gap-1.5">
                        <span aria-hidden className="size-1.5 rounded-full" style={{ background: TINT[x.tier] }} />
                        <span>
                          {x.count} {tiers[x.tier]}
                        </span>
                      </span>
                    ))}
                  </p>
                  {shot && <ChapterPhone src={shot} alt={fill(c.screenAlt, { title: g.title, name: brandName })} />}
                </div>

                <ul className="relative z-[1] mt-8 grid gap-x-8 sm:grid-cols-2 lg:mt-0">
                  {g.features.map((f) => (
                    <FeatureRow key={f.id} f={f} tiers={tiers} where={where} />
                  ))}
                </ul>
              </div>
              {!isFiltered && i === 2 && <CtaInline cta="features-mid" title={c.midTitle} body={c.midBody} button={c.midButton} />}
            </section>
          );
        })
      )}
    </>
  );
}
