// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ArticleView, linksIn, relatedTo } from "@/components/site/ArticleView";
import { LandingIndex } from "@/components/site/LandingIndex";
import { LandingView, relatedLandings } from "@/components/site/LandingView";
import { PlanView } from "@/components/site/PlanView";
import { ARTICLES, type Article, type Block } from "@/content/articles";
import { BLOG_FITNESS_TESTS } from "@/content/blog/fitnessTests";
import { BLOG_SPORTS_STRENGTH } from "@/content/blog/sportsStrength";
import { LANDING_BY_PATH, landingPath, LANDINGS } from "@/content/landings";
import { LANDINGS_WATCHES, watchLandings } from "@/content/landings/watches";
import { GARMIN_STORE_URL as APP_GARMIN_STORE_URL } from "@/lib/garmin";
import { GARMIN_STORE_URL } from "@/lib/garminStore";
import { ogImage } from "@/lib/ogImages";
import { articlePath, siteRoutes } from "@/lib/seo";
import { STORE_LINKS } from "@/lib/site";
import { decodeGen, generateWeb } from "@/lib/webWorkout";

import AppLandingPage, { generateMetadata } from "./apps/[slug]/page";
import sitemap from "./sitemap";

const editorial = [...BLOG_SPORTS_STRENGTH, ...BLOG_FITNESS_TESTS];
const text = (b: Block): string[] =>
  "p" in b ? [b.p] : "tip" in b ? [b.tip] : "ul" in b ? b.ul : "ol" in b ? b.ol : "h2" in b ? [b.h2] : [];
const lines = (a: Article) => a.body.flatMap(text);
const links = (a: Article) => lines(a).flatMap(linksIn);
const hrefs = () =>
  [...document.querySelectorAll("a")].map((a) => {
    const h = a.getAttribute("href") ?? "";
    return h.startsWith("/") && !h.endsWith("/") && !/[?#]/.test(h) ? `${h}/` : h;
  });
const paths = new Set(siteRoutes().map((r) => r.path));
const APPLE = "/apps/apple-watch-workout-app/";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("sports, physical tests and watch pages", () => {
  it("publishes substantial, distinct articles with links to workouts in the app", () => {
    expect(BLOG_SPORTS_STRENGTH.map((a) => a.slug)).toEqual(
      ["basketball", "soccer", "golf", "hockey", "cycling", "martial-arts"].map((s) => `strength-training-for-${s}`),
    );
    expect(BLOG_FITNESS_TESTS).toHaveLength(3);
    for (const a of editorial) {
      expect(ARTICLES, a.slug).toContain(a);
      expect(paths.has(articlePath(a)), a.slug).toBe(true);
      expect(ogImage(articlePath(a)), a.slug).toBeTruthy();
      const visible = [...lines(a), ...(a.faq ?? []).flat()].join(" ").replace(/\]\([^)]+\)/g, "]");
      expect(visible.split(/\s+/).length, a.slug).toBeGreaterThanOrEqual(600);
      expect(a.title.length, a.slug).toBeLessThanOrEqual(60);
      expect(a.description.length, a.slug).toBeGreaterThanOrEqual(70);
      expect(a.description.length, a.slug).toBeLessThanOrEqual(160);
      const generated = links(a).filter((h) => h.startsWith("/tools/workout-generator/?w="));
      expect(generated.length, a.slug).toBeGreaterThan(0);
      for (const h of generated) {
        const options = decodeGen(h.split("?w=")[1]);
        expect(options, h).not.toBeNull();
        expect(generateWeb(options!).plan.items.length, h).toBeGreaterThan(0);
      }
      expect(
        links(a).some((h) => h.startsWith("/plans/")),
        a.slug,
      ).toBe(true);

      const { container } = render(<ArticleView a={a} related={relatedTo(a, ARTICLES)} />);
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(a.title);
      expect(container.textContent, a.slug).not.toMatch(/\]\((\/|https?:)/);
      expect(container.textContent, a.slug).not.toContain("**");
      for (const img of container.querySelectorAll("img")) expect(img.hasAttribute("alt"), a.slug).toBe(true);
      cleanup();
    }
  });

  it("gives each sport its own week and links to running and climbing", () => {
    const weeks = BLOG_SPORTS_STRENGTH.map((a) => {
      const week = a.body.find((b) => "ul" in b && b.ul.some((x) => /Monday|Sunday/.test(x)));
      expect(week && "ul" in week ? week.ul.length : 0, a.slug).toBe(7);
      expect(
        a.body.some((b) => "ol" in b),
        a.slug,
      ).toBe(true);
      expect(links(a), a.slug).toContain("/blog/strength-training-for-runners/");
      expect(links(a), a.slug).toContain("/plans/climber-s-push-balance/");
      return JSON.stringify(week);
    });
    expect(new Set(weeks).size).toBe(weeks.length);
  });

  it("cites dated official sources for each physical test", () => {
    for (const a of BLOG_FITNESS_TESTS) {
      const at = a.body.findIndex((b) => "h2" in b && b.h2 === "Official sources");
      expect(at, a.slug).toBeGreaterThan(0);
      const sources = a.body.slice(at + 1).flatMap(text);
      expect(sources.length, a.slug).toBeGreaterThanOrEqual(2);
      for (const s of sources) {
        expect(s, a.slug).toContain("Checked 2026-12-27.");
        const [href] = linksIn(s);
        expect(href, s).toMatch(/^https:\/\//);
        const host = new URL(href!).hostname;
        expect(/\.(gov|mil)$/.test(host) || ["www.nypdrecruit.com", "www.joinfdny.com"].includes(host), href).toBe(true);
      }
      expect(lines(a)[0], a.slug).toMatch(/vary by/);
    }
    const military = BLOG_FITNESS_TESTS.find((a) => a.slug === "military-fitness-test-training")!;
    expect(lines(military).join(" ")).toContain("replaced the Army Combat Fitness Test (ACFT) with the **Army Fitness Test (AFT)**");
  });

  it("links to every published new page from existing pages", () => {
    const existing = ARTICLES.filter((a) => !editorial.includes(a));
    const inbound = new Set(existing.flatMap(links));
    for (const l of LANDINGS) if (!LANDINGS_WATCHES.includes(l)) for (const x of l.links) inbound.add(x.href);
    for (const a of editorial) expect(inbound.has(articlePath(a)), a.slug).toBe(true);
    for (const l of LANDINGS_WATCHES) expect(inbound.has(landingPath(l)), l.slug).toBe(!l.noindex);

    render(<PlanView lang="en" id="climber-s-push-balance" />);
    expect(hrefs()).toContain("/blog/strength-training-for-martial-arts/");
    expect(hrefs()).toContain("/blog/strength-training-for-golf/");
  });

  it("describes current watch availability", async () => {
    expect(GARMIN_STORE_URL).toBe(APP_GARMIN_STORE_URL);
    for (const l of LANDINGS_WATCHES) {
      const page = render(await AppLandingPage({ params: Promise.resolve({ slug: l.slug }) }));
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(l.h1);
      page.unmount();
      const meta = await generateMetadata({ params: Promise.resolve({ slug: l.slug }) });
      const hidden = l.slug === "apple-watch-workout-app" && !STORE_LINKS.appStore;
      expect(paths.has(landingPath(l)), l.slug).toBe(!hidden);
      expect(
        sitemap().some((u) => u.url.endsWith(landingPath(l))),
        l.slug,
      ).toBe(!hidden);
      if (hidden) expect(meta.robots).toEqual({ index: false, follow: true });
      else expect(meta.robots).toBeUndefined();
    }
    if (!GARMIN_STORE_URL)
      expect(JSON.stringify(LANDING_BY_PATH.get("/apps/garmin-workout-app/"))).toContain("not yet available in the Connect IQ Store");
    if (!STORE_LINKS.appStore) {
      render(<LandingIndex group="apps" h1="Apps" intro="Liftsmith apps" />);
      expect(hrefs()).toContain("/apps/garmin-workout-app/");
      expect(hrefs()).toContain("/apps/wear-os-workout-app/");
      expect(hrefs()).not.toContain(APPLE);
      for (const l of LANDINGS) expect(relatedLandings(l, LANDINGS).map(landingPath)).not.toContain(APPLE);
    }
  });

  it("prepares the Apple Watch page for release and indexes it once the App Store link exists", async () => {
    const before = watchLandings(false).find((l) => l.slug === "apple-watch-workout-app")!;
    const after = watchLandings(true).find((l) => l.slug === "apple-watch-workout-app")!;
    expect(before.noindex).toBe(true);
    expect(before.intro).toContain("not available yet");
    expect(after.noindex).toBeFalsy();
    expect(after.intro).not.toContain("not available");
    for (const l of [before, after]) {
      expect(l.description.length).toBeGreaterThanOrEqual(70);
      expect(l.description.length).toBeLessThanOrEqual(160);
    }
    render(<LandingView l={before} related={[]} />);
    expect(screen.getByText("Current availability")).toBeTruthy();
    cleanup();

    try {
      vi.stubEnv("NEXT_PUBLIC_APP_STORE_URL", "https://apps.apple.com/app/id123456789");
      vi.resetModules();
      const seo = await import("@/lib/seo");
      const route = await import("./apps/[slug]/page");
      const features = await import("@/content/landings/features");
      expect(seo.siteRoutes().map((r) => r.path)).toContain(APPLE);
      const meta = await route.generateMetadata({ params: Promise.resolve({ slug: "apple-watch-workout-app" }) });
      expect(meta.robots).toBeUndefined();
      const watch = features.LANDINGS_FEATURES.find((l) => l.slug === "watch-apps")!;
      expect(watch.links.map((x) => x.href)).toContain(APPLE);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
