import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { SITE_LANGS } from "./siteLang";
import { SW_OPEN, swOpenHash } from "./swOpen";

// public/sw.js is a plain script with no imports, so it's read as text here.
const sw = readFileSync(join(process.cwd(), "public/sw.js"), "utf8");

/** The OFFLINE map's entries: language code and its four lines. */
function offlineEntries(): Map<string, string[]> {
  const block = sw.match(/const OFFLINE = \{([\s\S]*?)\n\};/)?.[1] ?? "";
  const out = new Map<string, string[]>();
  for (const m of block.matchAll(/^\s*(\w+): \[(.*)\],?$/gm)) {
    out.set(
      m[1]!,
      [...m[2]!.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]!),
    );
  }
  return out;
}

describe("the website's offline page (public/sw.js)", () => {
  it("speaks every site language, each with its title, line and two buttons", () => {
    const entries = offlineEntries();
    expect([...entries.keys()].sort()).toEqual([...SITE_LANGS].sort());
    for (const [lang, lines] of entries) {
      expect(lines, lang).toHaveLength(4);
      for (const l of lines) expect(l.trim(), lang).not.toBe("");
    }
  });

  it("keeps website pages in their own trimmed cache, apart from the app's", () => {
    expect(sw).toMatch(/const SHELL = "liftsmith-v1"/);
    expect(sw).toMatch(/const PAGES_MAX = \d+/);
    expect(sw).toContain("trim(PAGES, PAGES_MAX)");
  });

  it("runs no script and loads nothing from elsewhere", () => {
    expect(sw).toContain("default-src 'none'");
    expect(sw).not.toMatch(/<script/i);
  });

  it("tells an open app where a notification tap goes", () => {
    expect(sw).toContain(`type: "${SW_OPEN}"`);
  });
});

describe("the open message from the service worker", () => {
  const origin = "https://www.getliftsmith.com";

  it("opens the screen in an app address on this site", () => {
    expect(swOpenHash({ type: SW_OPEN, url: `${origin}/app/#/workout` }, origin)).toBe("#/workout");
    expect(swOpenHash({ type: SW_OPEN, url: `${origin}/app/` }, origin)).toBe("#/today");
    expect(swOpenHash({ type: SW_OPEN, url: "/app/#/friends" }, origin)).toBe("#/friends");
  });

  it("ignores other messages, other sites and website pages", () => {
    expect(swOpenHash({ type: "other", url: `${origin}/app/#/workout` }, origin)).toBeNull();
    expect(swOpenHash({ type: SW_OPEN, url: "https://evil.example/app/#/workout" }, origin)).toBeNull();
    expect(swOpenHash({ type: SW_OPEN, url: `${origin}/blog/` }, origin)).toBeNull();
    expect(swOpenHash(null, origin)).toBeNull();
    expect(swOpenHash({ type: SW_OPEN, url: 3 }, origin)).toBeNull();
  });
});
