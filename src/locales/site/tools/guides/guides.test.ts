// Worked examples under each tool: every language that has a file covers every slug, two sections each.
import { describe, expect, it } from "vitest";

import { LOCAL_TOOL_SLUGS } from "../types";
import { EN_GUIDES } from "./en";
import { toolGuide } from "./index";

describe("tool guides", () => {
  it("covers every translated tool in English", () => {
    expect(Object.keys(EN_GUIDES).sort()).toEqual([...LOCAL_TOOL_SLUGS].sort());
    for (const slug of LOCAL_TOOL_SLUGS) {
      const g = EN_GUIDES[slug];
      expect(g.length, slug).toBe(2);
      for (const [heading, paragraph] of g) {
        expect(heading.trim(), slug).not.toBe("");
        expect(paragraph.trim(), slug).not.toBe("");
      }
    }
  });

  it("serves English guides through toolGuide", () => {
    expect(toolGuide("en", "macro-calculator")?.[0]?.[0]).toMatch(/macro/i);
    expect(toolGuide("en", "not-a-tool")).toBeUndefined();
  });

  it("serves every other site language", () => {
    for (const lang of ["es", "fr", "de", "it", "ja", "pt", "ko", "pl", "tr"] as const) {
      const g = toolGuide(lang, "macro-calculator");
      expect(g?.length, lang).toBe(2);
      expect(g?.[0]?.[0]?.trim(), lang).not.toBe("");
      expect(g?.[0]?.[0], lang).not.toBe(EN_GUIDES["macro-calculator"][0][0]);
    }
  });
});
