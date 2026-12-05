// @vitest-environment jsdom
// Official Plans public pages (docs/decisions/official-plans.md): every plan in the catalogue, site chrome in every
// language, and every page in the sitemap.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { OFFICIAL_PLANS } from "@/lib/officialPlans";
import { ogFile } from "@/lib/ogImages";
import { siteRoutes } from "@/lib/seo";
import { localPath, SITE_LANGS } from "@/lib/siteLang";
import { PLAN_TEXT } from "@/locales/site/plan";

import { planPath, PlansIndexView, PlanView } from "./PlanView";

afterEach(cleanup);

const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const strings = (o: unknown, path = ""): [string, string][] =>
  typeof o === "string"
    ? [[path, o]]
    : o && typeof o === "object"
      ? Object.entries(o).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k))
      : [];

describe("official plan pages", () => {
  it("has every line in every language, with English's placeholders", () => {
    const en = new Map(strings(PLAN_TEXT.en));
    for (const lang of SITE_LANGS) {
      const local = new Map(strings(PLAN_TEXT[lang]));
      expect([...local.keys()].sort(), lang).toEqual([...en.keys()].sort());
      for (const [k, v] of local) {
        expect(v.trim(), `${lang} ${k}`).not.toBe("");
        expect(holes(v), `${lang} ${k}`).toEqual(holes(en.get(k)!));
      }
    }
  });

  it("puts every copy in the sitemap with all ten languages", () => {
    const routes = new Map(siteRoutes().map((r) => [r.path, r]));
    for (const path of ["/plans/", ...OFFICIAL_PLANS.map((p) => planPath(p.id))])
      for (const lang of SITE_LANGS) {
        const r = routes.get(localPath(lang, path));
        expect(r && Object.keys(r.languages ?? {}).length, `${lang} ${path}`).toBe(11);
      }
    expect(ogFile("/plans/beginner-barbell-full/")).toMatch(/^exercises\//);
    expect(ogFile("/fr/plans/beginner-barbell-full/")).toMatch(/^exercises\//);
  });

  it("draws a free plan with its days and questions", () => {
    render(<PlanView lang="en" id="beginner-barbell-full" />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Beginner barbell full body");
    expect(screen.getByRole("heading", { name: "The workouts" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Questions" })).toBeTruthy();
  });

  // Sample a handful per language so ~200 × 10 stays well inside the limit under coverage.
  it.each(SITE_LANGS)("draws a free and a pro plan in %s without a missing line", (lang) => {
    const free = OFFICIAL_PLANS.find((p) => p.tier === "free")!;
    const pro = OFFICIAL_PLANS.find((p) => p.tier === "pro")!;
    for (const p of [free, pro]) {
      const { container } = render(<PlanView lang={lang} id={p.id} />);
      expect(container.textContent, `${lang} ${p.id}`).not.toMatch(/\{\w+\}|undefined|NaN/);
      cleanup();
    }
  });

  it("draws the plans index", () => {
    render(<PlansIndexView lang="ja" />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(PLAN_TEXT.ja.index.h1);
  });
});
