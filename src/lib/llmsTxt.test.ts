import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { landingPath, LANDINGS } from "@/content/landings";

import { HELP, helpPath } from "./faqs";
import { LLMS_EXTRA_PATHS, llmsTxt } from "./llmsTxt";
import { siteRoutes, TOOL_PAGES } from "./seo";
import { SITE_URL } from "./site";

const FILE = join(process.cwd(), "public/llms.txt");
const text = llmsTxt();
const links = [...text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => m[2]!);

describe("llms.txt", () => {
  it("follows the llms.txt shape: H1, summary, then H2 file lists", () => {
    expect(text.startsWith("# Liftsmith\n\n> ")).toBe(true);
    expect(text).toContain(`Base URL: ${SITE_URL}/`);
    expect(text).toMatch(/^## Start here$/m);
    expect(text).toMatch(/^## Sitemaps$/m);
    expect(text.split("\n").filter((l) => l.startsWith("# "))).toEqual(["# Liftsmith"]);
  });

  it("matches the committed public file", () => {
    expect(readFileSync(FILE, "utf8")).toBe(text);
  });

  it("stays short enough for a model to read in one go", () => {
    expect(text.length).toBeGreaterThan(2_000);
    expect(text.length).toBeLessThan(24_000);
  });

  it("never names the maker", () => {
    expect(text.toLowerCase()).not.toMatch(/melvin/);
  });

  it("lists every public tool, help topic and indexed landing", () => {
    for (const t of TOOL_PAGES) expect(text, t.path).toContain(`](${t.path})`);
    for (const t of HELP) expect(text, t.id).toContain(`](${helpPath(t)})`);
    for (const l of LANDINGS.filter((x) => !x.noindex)) expect(text, landingPath(l)).toContain(`](${landingPath(l)})`);
  });

  it("links only to pages that exist, or to discovery files and other sitemaps", () => {
    const allowed = new Set<string>([...siteRoutes().map((r) => r.path), ...LLMS_EXTRA_PATHS, "/app/"]);
    for (const href of links) {
      if (href.startsWith("https://") || href.startsWith("mailto:")) continue;
      const path = href.startsWith("http") ? new URL(href).pathname : href;
      expect(allowed.has(path), href).toBe(true);
    }
  });
});
