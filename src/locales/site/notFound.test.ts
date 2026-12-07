import { describe, expect, it } from "vitest";

import { SITE_LANGS } from "@/lib/siteLang";

import { langOfPath, NOT_FOUND, type NotFoundWords } from "./notFound";

const keys: (keyof NotFoundWords)[] = ["title", "line", "didYouMean", "where", "tools", "programs", "exercises", "app", "home"];

describe("the 404 page's words", () => {
  it("has every site language, and every line in each", () => {
    for (const lang of SITE_LANGS) {
      const w = NOT_FOUND[lang];
      expect(w, lang).toBeDefined();
      for (const k of keys) {
        const v = w[k];
        if (Array.isArray(v)) {
          expect(v[0]?.trim(), `${lang}.${k}[0]`).toBeTruthy();
          expect(v[1]?.trim(), `${lang}.${k}[1]`).toBeTruthy();
        } else {
          expect(String(v).trim(), `${lang}.${k}`).toBeTruthy();
        }
      }
    }
  });

  it("puts the suggested page's name in every language's Did you mean line, once", () => {
    for (const lang of SITE_LANGS) expect(NOT_FOUND[lang].didYouMean.split("{name}"), lang).toHaveLength(2);
  });

  it("reads the language from a missing address's first segment", () => {
    expect(langOfPath("/de/old-page/")).toBe("de");
    expect(langOfPath("/ja/missing")).toBe("ja");
    expect(langOfPath("/tools/")).toBeUndefined();
    expect(langOfPath("/en/nope/")).toBeUndefined();
    expect(langOfPath("/")).toBeUndefined();
  });
});
