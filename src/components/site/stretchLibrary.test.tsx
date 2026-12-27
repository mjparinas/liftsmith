// @vitest-environment jsdom
// The public stretching and mobility library (docs/decisions/stretching.md "Public stretching library").
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BLOG_H } from "@/content/blog/h";
import { stretchMotion } from "@/lib/demo/stretchMotions";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { ogImage } from "@/lib/ogImages";
import { muscleSlug, siteRoutes } from "@/lib/seo";
import { routes } from "@/lib/seoAdditions/stretches";
import { localPath, SITE_LANGS } from "@/lib/siteLang";
import { demoId, stretch, STRETCHES } from "@/lib/stretches";
import {
  allStretchPages,
  collectionStretches,
  findStretchPage,
  publicStretchPath,
  relatedStretches,
  STRETCH_COLLECTIONS,
  STRETCH_GUIDES,
  STRETCH_INDEX,
  STRETCH_STILLS,
  WARMUP_ROUTINES,
} from "@/lib/stretchLibrary";
import { MUSCLES } from "@/lib/types";
import { STRETCH_TEXT } from "@/locales/site/stretches";
import { STRETCH_FOOTER } from "@/locales/site/stretches/footer";
import { appLine } from "@/locales/site/stretches/fromApp";

import { MuscleView } from "./MuscleView";
import { stretchIndexMeta, StretchIndexView, StretchLibraryView, stretchMeta } from "./StretchLibraryView";
import { StretchLinks } from "./StretchLinks";

const root = process.cwd();
const file = (...p: string[]) => existsSync(join(root, ...p));
const parse = (el: ReactElement) => {
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(el), "text/html");
  // Next adds the site's trailing slashes at build time; restore them here.
  for (const a of doc.querySelectorAll("a[href^='/']")) {
    const [path = "", ...rest] = a.getAttribute("href")!.split(/(?=[?#])/);
    if (!path.endsWith("/") && !/\.[a-z0-9]+$/i.test(path)) a.setAttribute("href", `${path}/${rest.join("")}`);
  }
  return doc;
};
const titleOf = (m: Metadata) => (typeof m.title === "string" ? m.title : m.title && "absolute" in m.title ? m.title.absolute : "");

function flatten(v: unknown, path = ""): Record<string, string> {
  if (typeof v === "string") return { [path]: v };
  if (v && typeof v === "object") return Object.assign({}, ...Object.entries(v).map(([k, x]) => flatten(x, path ? `${path}.${k}` : k)));
  return {};
}
const holes = (s: string) =>
  [...s.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort()
    .join(",");

describe("public stretching library", () => {
  it("publishes every stretch, collection and warm-up at its own address", () => {
    const pages = allStretchPages();
    const slugs = pages.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(Object.keys(STRETCH_GUIDES).sort()).toEqual(STRETCHES.map((s) => s.id).sort());
    expect(slugs).toHaveLength(STRETCHES.length + STRETCH_COLLECTIONS.length + WARMUP_ROUTINES.length);
    expect(findStretchPage("couch-stretch")?.type).toBe("stretch");
    expect(findStretchPage("hips")?.type).toBe("collection");
    expect(findStretchPage("warm-up-before-squats")?.type).toBe("routine");
    expect(findStretchPage("unknown")).toBeUndefined();

    for (const s of STRETCHES) {
      const g = STRETCH_GUIDES[s.id]!;
      expect(stretch(g.alt), s.id).toBeTruthy();
      expect(g.alt).not.toBe(s.id);
      const related = relatedStretches(s).map((x) => x.id);
      expect(related.length, s.id).toBeGreaterThan(0);
      expect(related).not.toContain(s.id);
      expect(stretchMotion(demoId(s.id)), s.id).toBeTruthy();
    }
    expect(new Set(Object.values(STRETCH_GUIDES).map((g) => g.tip)).size).toBe(STRETCHES.length);
    for (const c of STRETCH_COLLECTIONS) {
      const list = collectionStretches(c);
      expect(
        list.some((s) => s.kind === "warm"),
        c.id,
      ).toBe(true);
      expect(
        list.some((s) => s.kind === "cool"),
        c.id,
      ).toBe(true);
      for (const id of c.lifts) expect(EXERCISE_BY_ID.has(id), id).toBe(true);
    }
    for (const m of MUSCLES)
      expect(
        STRETCH_COLLECTIONS.some((c) => c.muscles.includes(m)),
        m,
      ).toBe(true);
    for (const r of WARMUP_ROUTINES) {
      expect(EXERCISE_BY_ID.has(r.lift), r.lift).toBe(true);
      for (const id of r.stretches) expect(stretch(id)?.kind, id).toBe("warm");
      for (const id of r.cool) expect(stretch(id)?.kind, id).toBe("cool");
    }
    for (const [id, still] of Object.entries(STRETCH_STILLS)) {
      expect(stretch(id), id).toBeTruthy();
      expect(file("public", "stills", `${still}.webp`), still).toBe(true);
    }
  });

  it("registers every language in the sitemap with a route file and a preview card", () => {
    const all = siteRoutes();
    const counts = new Map<string, number>();
    for (const r of all) counts.set(r.path, (counts.get(r.path) ?? 0) + 1);
    const added = routes();
    expect(added).toHaveLength((allStretchPages().length + 1) * SITE_LANGS.length);
    for (const r of added) {
      expect(counts.get(r.path), r.path).toBe(1);
      expect(Object.keys(r.languages ?? {})).toHaveLength(SITE_LANGS.length + 1);
      expect(file("public", ogImage(r.path)), `${r.path} ${ogImage(r.path)}`).toBe(true);
    }
    for (const lang of SITE_LANGS) {
      const base = lang === "en" ? ["src", "app", "stretches"] : ["src", "app", lang, "stretches"];
      expect(file(...base, "page.tsx"), lang).toBe(true);
      expect(file(...base, "[slug]", "page.tsx"), lang).toBe(true);
    }
  });

  it("has the same words and placeholders in every language", () => {
    const en = flatten(STRETCH_TEXT.en);
    for (const lang of SITE_LANGS) {
      const t = flatten(STRETCH_TEXT[lang]);
      expect(Object.keys(t).sort(), lang).toEqual(Object.keys(en).sort());
      for (const [k, v] of Object.entries(en)) {
        expect(t[k]?.trim(), `${lang}.${k}`).toBeTruthy();
        expect(holes(t[k] ?? ""), `${lang}.${k}`).toBe(holes(v));
      }
      expect(STRETCH_FOOTER[lang], lang).toBe(appLine(lang, "str.hub"));
    }
  });

  it.each(SITE_LANGS)(
    "renders every page in %s with valid links and metadata",
    (lang) => {
      const known = new Set(siteRoutes().map((r) => r.path));
      const problems = new Set<string>();
      const titles = new Map<string, string>();
      const pages: { path: string; el: ReactElement; meta: Metadata }[] = [
        { path: STRETCH_INDEX, el: <StretchIndexView lang={lang} />, meta: stretchIndexMeta(lang) },
        ...allStretchPages().map((p) => ({
          path: `/stretches/${p.slug}/`,
          el: <StretchLibraryView lang={lang} slug={p.slug} />,
          meta: stretchMeta(lang, p.slug),
        })),
      ];
      for (const p of pages) {
        const path = localPath(lang, p.path);
        const doc = parse(p.el);
        const main = doc.querySelector("main")!;
        if (main.querySelectorAll("h1").length !== 1) problems.add(`${path}: h1 count`);
        const text = main.textContent ?? "";
        const bad = text.match(/undefined|NaN|\{\w+\}|\b(?:str|warm)\.[a-z-]+/);
        if (bad) problems.add(`${path}: unexpected text ${bad[0]}`);
        if (!main.querySelector('a[href="/app/#/stretch"]')) problems.add(`${path}: no app stretch library link`);
        for (const a of main.querySelectorAll("a[href]")) {
          const href = a.getAttribute("href")!;
          if (!href.startsWith("/") || href.startsWith("/app/")) continue;
          const clean = href.split(/[?#]/)[0]!;
          if (!known.has(clean)) problems.add(`${path}: broken link ${href}`);
        }
        for (const img of main.querySelectorAll("img")) if (!img.hasAttribute("alt")) problems.add(`${path}: image without alt`);
        const title = titleOf(p.meta);
        const desc = p.meta.description ?? "";
        if (!title || title.length > 65) problems.add(`${path}: title (${title.length}) ${title}`);
        if (desc.length < 70 || desc.length > 160) problems.add(`${path}: description (${desc.length}) ${desc}`);
        if (p.meta.alternates?.canonical !== path) problems.add(`${path}: canonical`);
        if (titles.has(title)) problems.add(`${path}: same title as ${titles.get(title)}: ${title}`);
        titles.set(title, path);
        const slug = p.path.split("/")[2];
        const found = slug ? findStretchPage(slug) : undefined;
        if (found?.type === "stretch") {
          const s = found.stretch;
          if (main.querySelector("h1")?.textContent !== appLine(lang, s.textKey)) problems.add(`${path}: name`);
          if (!text.includes(appLine(lang, `${s.textKey}.how`))) problems.add(`${path}: instructions`);
        }
      }
      expect([...problems]).toEqual([]);
    },
    120000,
  );

  it("is linked from stretching posts, muscle pages, exercise pages and the footer", () => {
    const known = new Set(siteRoutes().map((r) => r.path));
    for (const post of BLOG_H) {
      const links = [...JSON.stringify(post.body).matchAll(/\]\((\/stretches\/[^)]*)\)/g)].map((m) => m[1]!);
      expect(links.length, post.slug).toBeGreaterThan(0);
      for (const l of links) expect(known.has(l), `${post.slug} ${l}`).toBe(true);
    }
    const muscle = parse(<MuscleView lang="es" slug={muscleSlug("glutes")} />);
    expect(muscle.querySelector('main a[href="/es/stretches/hips/"]')).toBeTruthy();
    expect(muscle.querySelector('footer a[href="/es/stretches/"]')).toBeTruthy();
    const squat = parse(<StretchLinks exercise={EXERCISE_BY_ID.get("back-squat")!} />);
    expect(squat.querySelector('a[href="/stretches/warm-up-before-squats/"]')).toBeTruthy();
    const index = parse(<StretchIndexView lang="en" />);
    for (const s of STRETCHES) expect(index.querySelector(`main a[href="${publicStretchPath(s.id)}"]`), s.id).toBeTruthy();
  });
});
