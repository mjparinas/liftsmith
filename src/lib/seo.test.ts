import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { linksIn, relatedTo } from "@/components/site/ArticleView";
import { ARTICLES, CTA_COPY, readMinutes, type Block } from "@/content/articles";
import { allFacts, COMPETITORS, OURS, TOPIC_LABEL } from "@/content/compare";
import { EXERCISE_GUIDES } from "@/content/exerciseGuides";

import { EXERCISE_BY_ID, EXERCISES } from "./exercises";
import { COMMON, STAPLE } from "./pickWeights";
import {
  absolute,
  alternativesTo,
  articlePath,
  equipmentBySlug,
  equipmentSlug,
  equipmentWithPages,
  exercisesWith,
  indexAlternatives,
  kebab,
  muscleBySlug,
  muscleSlug,
  PAIR_MIN,
  pairExercises,
  pairs,
  siteRoutes,
  TOOL_PAGES,
} from "./seo";
import { EQUIPMENT, MUSCLES } from "./types";
import { WEB_TWIN } from "./webTwins";
import { decodeGen, encodeGen } from "./webWorkout";

const paths = new Set(siteRoutes().map((r) => r.path));
const text = (b: Block): string[] =>
  "p" in b ? [b.p] : "tip" in b ? [b.tip] : "ul" in b ? b.ul : "ol" in b ? b.ol : "h2" in b ? [b.h2] : [];

describe("SEO routes", () => {
  it("has one page per exercise, muscle, equipment item with exercises, pair, article and tool", () => {
    for (const e of EXERCISES) expect(paths.has(`/exercises/${e.id}/`), e.id).toBe(!(e.id in WEB_TWIN));
    for (const m of MUSCLES) expect(paths.has(`/muscles/${muscleSlug(m)}/`)).toBe(true);
    for (const eq of equipmentWithPages()) expect(paths.has(`/equipment/${equipmentSlug(eq)}/`)).toBe(true);
    for (const a of ARTICLES) expect(paths.has(articlePath(a))).toBe(true);
    for (const t of TOOL_PAGES) expect(paths.has(t.path)).toBe(true);
    expect(paths.size).toBe(siteRoutes().length);
  });

  it("only makes muscle and equipment pages with enough exercises", () => {
    expect(pairs().length).toBeGreaterThan(5);
    for (const p of pairs()) expect(pairExercises(p.muscle, p.equipment).length).toBeGreaterThanOrEqual(PAIR_MIN);
    for (const eq of EQUIPMENT) if (!exercisesWith(eq).length) expect(paths.has(`/equipment/${equipmentSlug(eq)}/`)).toBe(false);
  });

  it("round-trips slugs", () => {
    expect(kebab("frontDelts")).toBe("front-delts");
    for (const m of MUSCLES) expect(muscleBySlug(muscleSlug(m))).toBe(m);
    for (const eq of EQUIPMENT) expect(equipmentBySlug(equipmentSlug(eq))).toBe(eq);
    for (const e of EXERCISES) expect(e.id).toMatch(/^[a-z0-9-]+$/);
  });

  it("lists alternatives that share a main muscle", () => {
    const alts = alternativesTo("bench-press");
    expect(alts.length).toBeGreaterThan(3);
    for (const a of alts) expect(a.primary.some((m) => EXERCISE_BY_ID.get("bench-press")!.primary.includes(m))).toBe(true);
  });

  it("lists alternatives pages for the guided lifts and the lifts people program, never the niche ones", () => {
    const listed = EXERCISES.filter((e) => paths.has(`/exercises/${e.id}/alternatives/`)).map((e) => e.id);
    expect(listed.length).toBeGreaterThan(150);
    expect(listed.length).toBeLessThan(350);
    for (const id of listed) expect(id in EXERCISE_GUIDES || STAPLE.has(id) || COMMON.has(id)).toBe(true);
    expect(indexAlternatives("back-squat")).toBe(true);
    expect(indexAlternatives("box-squat")).toBe(true);
    const niche = EXERCISES.find(
      (e) => !(e.id in EXERCISE_GUIDES) && !STAPLE.has(e.id) && !COMMON.has(e.id) && alternativesTo(e.id).length,
    )!;
    expect(indexAlternatives(niche.id)).toBe(false);
  });

  it("builds the sitemap on the www host with trailing slashes, and leaves private pages out", () => {
    const urls = sitemap().map((u) => u.url);
    expect(urls.length).toBe(paths.size);
    expect(urls.length).toBeGreaterThan(250);
    for (const u of urls) {
      expect(u.startsWith("https://www.getliftsmith.com/")).toBe(true);
      expect(u.endsWith("/")).toBe(true);
      expect(u).not.toMatch(/\/(app|admin|api|me|share)\//);
    }
    expect(new Set(urls).size).toBe(urls.length);
    expect(absolute("/blog/")).toBe("https://www.getliftsmith.com/blog/");
  });
});

describe("articles", () => {
  const today = new Date().toISOString().slice(0, 10);

  it("has many blog posts and the three guides", () => {
    expect(ARTICLES.filter((a) => a.kind === "blog").length).toBeGreaterThanOrEqual(20);
    expect(
      ARTICLES.filter((a) => a.kind === "guide")
        .map((a) => a.slug)
        .sort(),
    ).toEqual(["deload-week", "progressive-overload", "reps-in-reserve"]);
  });

  it("has unique slugs, short descriptions and past dates", () => {
    expect(new Set(ARTICLES.map(articlePath)).size).toBe(ARTICLES.length);
    for (const a of ARTICLES) {
      expect(a.slug).toMatch(/^[a-z0-9-]+$/);
      expect(a.description.length).toBeLessThanOrEqual(160);
      expect(a.title.length).toBeLessThanOrEqual(70);
      expect(a.date <= today).toBe(true);
      expect(CTA_COPY[a.cta]).toBeDefined();
      expect(readMinutes(a)).toBeGreaterThanOrEqual(2);
    }
  });

  it("puts a call to action inside every article, after the intro", () => {
    for (const a of ARTICLES) {
      const at = a.body.findIndex((b) => "cta" in b);
      expect(at, a.slug).toBeGreaterThan(0);
      expect("p" in a.body[0], `${a.slug} starts with a paragraph`).toBe(true);
    }
  });

  it("links only to pages that exist, and names only exercises in the library", () => {
    for (const a of ARTICLES)
      for (const b of a.body) {
        for (const t of text(b))
          for (const href of linksIn(t)) {
            if (href.startsWith("https://")) {
              // Official sources cited by an article.
              const url = new URL(href);
              expect(url.hostname.includes(".") && !url.username && !url.password, `${a.slug} → ${href}`).toBe(true);
              continue;
            }
            const generated = href.match(/^\/tools\/workout-generator\/\?w=([^&#]+)$/);
            if (generated) {
              expect(paths.has("/tools/workout-generator/"), `${a.slug} → ${href}`).toBe(true);
              const options = decodeGen(generated[1]);
              expect(options && encodeGen(options), `${a.slug} → ${href}`).toBe(generated[1]);
              continue;
            }
            // The comeback calculator lives inside its article (ArticleView.tsx).
            if (href === "/blog/getting-back-into-lifting/#return-calculator") {
              expect(paths.has("/blog/getting-back-into-lifting/"), `${a.slug} → ${href}`).toBe(true);
              continue;
            }
            expect(paths.has(href), `${a.slug} → ${href}`).toBe(true);
          }
        if ("exercises" in b) for (const id of b.exercises) expect(EXERCISE_BY_ID.has(id), `${a.slug} → ${id}`).toBe(true);
      }
  });

  it("never names other apps or trademarked programs", () => {
    const banned = /fitbod|hevy|strong app|stronglifts|gymverse|starting strength|wendler|5\/3\/1|gzclp|madcow|#1|best app/i;
    for (const a of ARTICLES) {
      const all = [a.title, a.description, ...a.body.flatMap(text), ...(a.faq ?? []).flat()].join("\n");
      expect(all, a.slug).not.toMatch(banned);
    }
    for (const c of Object.values(CTA_COPY)) expect(`${c.title} ${c.body}`).not.toMatch(banned);
  });

  it("suggests three related articles that aren't the article itself", () => {
    for (const a of ARTICLES) {
      const r = relatedTo(a, ARTICLES);
      expect(r.length).toBe(3);
      expect(r).not.toContain(a);
    }
  });
});

describe("comparison pages", () => {
  it("has a page for every competitor plus the Fitbod alternatives page", () => {
    for (const c of COMPETITORS) expect(paths.has(`/compare/${c.slug}/`)).toBe(true);
    expect(paths.has("/alternatives/fitbod/")).toBe(true);
  });

  // AGENTS.md: the build fails when any competitor fact is more than 90 days old. Re-check the source,
  // then update the text and the date.
  it("has a source and a check date under 90 days old on every competitor fact", () => {
    const now = Date.now();
    for (const f of allFacts()) {
      expect(f.source, f.text).toMatch(/^https:\/\//);
      const age = (now - Date.parse(`${f.checked}T00:00:00Z`)) / 86_400_000;
      expect(age, `${f.text} (checked ${f.checked}): re-check ${f.source}`).toBeLessThanOrEqual(90);
      expect(age).toBeGreaterThan(-1);
    }
  });

  it("says what Liftsmith does for every topic, and gives every competitor fair, non-disparaging copy", () => {
    for (const t of Object.keys(TOPIC_LABEL)) expect(OURS[t as keyof typeof OURS]).toBeTruthy();
    const harsh = /\b(bad|worse|terrible|awful|scam|outdated|clunky|overpriced|rip-?off|#1|best)\b/i;
    for (const c of COMPETITORS) {
      expect(Object.keys(c.rows).length).toBeGreaterThanOrEqual(4);
      expect(c.theirPick.length).toBeGreaterThan(20);
      for (const x of [
        c.summary,
        c.theirPick,
        ...c.ourPick,
        ...Object.values(c.rows)
          .flat()
          .map((f) => f!.text),
      ])
        expect(x).not.toMatch(harsh);
    }
  });
});
