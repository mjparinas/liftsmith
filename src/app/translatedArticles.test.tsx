// @vitest-environment jsdom
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { localArticleRoute } from "@/components/site/LocalArticleView";
import { loadLanguageArticles, loadTranslatedArticle, originalArticle, TRANSLATION_LANGS } from "@/content/articleTranslations";
import { articleCtas, articleFields, articleFingerprint } from "@/content/articleTranslations/fields";
import { articleImages } from "@/lib/articleImages";
import { articleLinkResolver } from "@/lib/articleLinks";
import { ogImage } from "@/lib/ogImages";
import { siteRoutes } from "@/lib/seo";
import { TRANSLATED_ARTICLES } from "@/lib/seoAdditions/translations";
import { languageAlternates, localPath, SITE_LANGS } from "@/lib/siteLang";

import * as EnglishBlog from "./blog/[slug]/page";
import * as EnglishGuide from "./guides/[slug]/page";

const ROOT = resolve(__dirname, "../..");
const links = (s: string) => [...s.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((m) => m[1]!);
const parse = (path: string) => {
  const [, section, slug] = path.split("/");
  return { kind: section === "guides" ? ("guide" as const) : ("blog" as const), slug: slug! };
};

afterEach(cleanup);

describe("translated articles", () => {
  it("registers every selected article in every language and in the sitemap", () => {
    const routes = new Map(siteRoutes().map((r) => [r.path, r]));
    for (const { path, date } of TRANSLATED_ARTICLES) {
      const { kind, slug } = parse(path);
      const a = originalArticle(kind, slug);
      expect(a, path).toBeDefined();
      expect(date, path).toBe(a!.updated ?? a!.date);
      for (const lang of SITE_LANGS) {
        const p = localPath(lang, path);
        expect(routes.get(p)?.languages, p).toEqual(languageAlternates(path));
        expect(ogImage(p), p).toBe(ogImage(path));
        if (lang !== "en") {
          const section = kind === "guide" ? "guides" : "blog";
          expect(existsSync(join(ROOT, "src/app", lang, section, "[slug]/page.tsx")), p).toBe(true);
        }
      }
    }
  });

  for (const lang of TRANSLATION_LANGS) {
    it(`${lang}: translates every field and keeps the original links`, async () => {
      const data = await loadLanguageArticles(lang);
      expect(Object.keys(data.articles).sort()).toEqual(TRANSLATED_ARTICLES.map((a) => a.path).sort());
      for (const { path } of TRANSLATED_ARTICLES) {
        const { kind, slug } = parse(path);
        const a = originalArticle(kind, slug)!;
        const t = data.articles[path]!;
        const source = articleFields(a);
        expect(t.source, `${lang} ${path}: the English article changed; update its translation`).toBe(articleFingerprint(a));
        expect(Object.keys(t.text).sort(), `${lang} ${path}`).toEqual(Object.keys(source).sort());
        for (const [key, english] of Object.entries(source)) {
          const translated = t.text[key]!;
          const where = `${lang} ${path} ${key}`;
          expect(translated.trim(), where).not.toBe("");
          expect(links(translated), where).toEqual(links(english));
          expect(translated.split("**").length, where).toBe(english.split("**").length);
        }
        expect(t.text.title, path).not.toBe(a.title);
        expect((t.text.seoTitle ?? t.text.title)!.length, `${lang} ${path} title`).toBeLessThanOrEqual(60);
        expect(t.text.description!.length, `${lang} ${path} description`).toBeGreaterThanOrEqual(70);
        expect(t.text.description!.length, `${lang} ${path} description`).toBeLessThanOrEqual(160);
        for (const c of articleCtas(a)) {
          const cta = data.words.cta[c];
          expect(cta, `${lang} ${path} ${c}`).toBeDefined();
          for (const v of Object.values(cta!)) expect(v.trim()).not.toBe("");
        }
      }
    });

    it(`${lang}: renders complete pages with localized links, pictures and metadata`, async () => {
      const routes = new Set(siteRoutes().map((r) => r.path));
      for (const { path } of TRANSLATED_ARTICLES) {
        const { kind, slug } = parse(path);
        const route = localArticleRoute(lang, kind);
        const params = Promise.resolve({ slug });
        const loaded = (await loadTranslatedArticle(lang, kind, slug))!;
        const meta = await route.generateMetadata({ params });
        expect(meta.alternates?.canonical).toBe(localPath(lang, path));
        expect(meta.alternates?.languages).toEqual(languageAlternates(path));
        expect(meta.description).toBe(loaded.article.description);

        const { container } = render(await route.Page({ params }));
        expect(container.querySelector(`[lang="${lang}"]`)).not.toBeNull();
        const article = container.querySelector("article")!;
        expect(article.querySelector("h1")?.textContent).toBe(loaded.article.title);
        for (const [q] of loaded.article.faq ?? []) expect(article.textContent).toContain(q);
        for (const c of articleCtas(loaded.original)) expect(article.textContent).toContain(loaded.local.words.cta[c]!.title);

        const pictures = [...article.querySelectorAll("figure img")];
        expect(pictures.length).toBeGreaterThanOrEqual(3);
        expect(pictures.length).toBeLessThanOrEqual(6);
        expect(pictures.map((i) => i.getAttribute("src"))).toEqual(articleImages(loaded.original).map((p) => p.src));
        for (const img of article.querySelectorAll("img")) {
          if (img.closest("h1")) continue;
          const src = img.getAttribute("src");
          if (img.getAttribute("alt") === "") {
            // Related reading thumbnails sit beside the title in the same link.
            expect(src).toMatch(/^\/og\/articles\//);
          } else {
            expect(img.getAttribute("alt")?.trim()).toBeTruthy();
          }
        }

        for (const link of article.querySelectorAll("a[href^='/']")) {
          const href = link.getAttribute("href")!;
          const raw = href.split(/[?#]/)[0]!;
          const bare = raw.endsWith("/") ? raw : `${raw}/`;
          if (bare.startsWith("/app/")) continue;
          expect(routes.has(bare), `${lang} ${path} → ${href}`).toBe(true);
          if (bare.startsWith(`/${lang}/`)) continue;
          expect(routes.has(localPath(lang, bare)), `${lang} ${path}: ${href} has a translated page`).toBe(false);
          const text = `${link.textContent} ${link.closest("figure")?.querySelector("figcaption")?.textContent ?? ""}`;
          expect(text, `${lang} ${path} → ${href}`).toContain(loaded.local.words.inEnglish);
        }

        // Next adds trailing slashes in the build; the test renderer leaves them out.
        const switcher = [...container.querySelectorAll("footer nav a[hreflang]")].map((a) => {
          const href = a.getAttribute("href") ?? "";
          return href.endsWith("/") ? href : `${href}/`;
        });
        expect(switcher).toEqual(SITE_LANGS.map((l) => localPath(l, path)));
        cleanup();
      }
    });
  }

  it("adds hreflang and the language switcher to translated articles' English pages only", async () => {
    for (const { path } of TRANSLATED_ARTICLES) {
      const { kind, slug } = parse(path);
      const page = kind === "guide" ? EnglishGuide : EnglishBlog;
      const params = Promise.resolve({ slug });
      const meta = await page.generateMetadata({ params });
      expect(meta.alternates?.canonical).toBe(path);
      expect(meta.alternates?.languages).toEqual(languageAlternates(path));
      const { container } = render(await page.default({ params }));
      expect(container.querySelectorAll("footer nav a[hreflang]")).toHaveLength(SITE_LANGS.length);
      cleanup();
    }
    const params = Promise.resolve({ slug: "deload-week" });
    const meta = await EnglishGuide.generateMetadata({ params });
    expect(meta.alternates?.languages).toBeUndefined();
    expect(await localArticleRoute("es", "guide").generateMetadata({ params })).toEqual({});
  });

  it("preserves anchors and external links and marks English-only destinations", () => {
    const resolveLink = articleLinkResolver("es");
    expect(resolveLink("/guides/progressive-overload/#start")).toEqual({ href: "/es/guides/progressive-overload/#start", english: false });
    expect(resolveLink("/guides/deload-week/")).toEqual({ href: "/guides/deload-week/", english: true });
    expect(resolveLink("/app/")).toEqual({ href: "/app/", english: false });
    expect(resolveLink("https://example.com/")).toEqual({ href: "https://example.com/", english: false });
    expect(resolveLink("#start")).toEqual({ href: "#start", english: false });
  });

  it("links to every translated article from its language's home page", async () => {
    for (const lang of TRANSLATION_LANGS) {
      const { localArticleList } = await import("@/components/site/LocalArticleLinks");
      const list = await localArticleList(lang);
      expect(list.items.map((i) => i.href)).toEqual(TRANSLATED_ARTICLES.map((a) => localPath(lang, a.path)));
    }
  });

  it("keeps translated article content out of client bundles", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name)) files.push(p);
      }
    };
    walk("src");
    const cache = new Map<string, string[]>();
    const deps = (file: string): string[] => {
      if (cache.has(file)) return cache.get(file)!;
      const src = readFileSync(join(ROOT, file), "utf8");
      const out: string[] = [];
      const specs = [
        ...[...src.matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?from\s+"([^"]+)";/gms)]
          .filter((m) => {
            const names = /^import\s+\{([^}]*)\}/.exec(m[0])?.[1];
            return !names?.split(",").every((n) => !n.trim() || n.trim().startsWith("type "));
          })
          .map((m) => m[1]!),
        ...[...src.matchAll(/import\(\s*"([^"]+)"\s*\)/g)].map((m) => m[1]!),
      ];
      for (const spec of specs) {
        const base = spec.startsWith("@/") ? join("src", spec.slice(2)) : spec.startsWith(".") ? join(dirname(file), spec) : null;
        if (!base) continue;
        for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) {
          if (existsSync(join(ROOT, base + ext))) {
            out.push(base + ext);
            break;
          }
        }
      }
      cache.set(file, out);
      return out;
    };
    const clients = files.filter((f) => /^\s*["']use client["']/.test(readFileSync(join(ROOT, f), "utf8")));
    const seen = new Set<string>();
    const stack = [...clients];
    while (stack.length) {
      const f = stack.pop()!;
      if (seen.has(f)) continue;
      seen.add(f);
      stack.push(...deps(f));
    }
    expect([...seen].filter((f) => f.startsWith("src/content/articleTranslations/"))).toEqual([]);
  }, 60000);
});
