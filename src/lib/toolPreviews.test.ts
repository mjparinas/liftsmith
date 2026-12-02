import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { TOOL_PAGES } from "./seo";
import { toolPreviewSrc, toolSlug } from "./toolPreviews";

const pub = (p: string) => path.join(process.cwd(), "public", p);

describe("tool preview thumbnails", () => {
  it("has a preview image on disk for every tool in TOOL_PAGES (run node scripts/tool-previews.mjs)", () => {
    const missing = TOOL_PAGES.map((t) => toolPreviewSrc(t.path)).filter((src) => !fs.existsSync(pub(src)));
    expect(missing).toEqual([]);
  });

  it("keeps no orphan preview images outside TOOL_PAGES", () => {
    const dir = pub("tool-previews");
    const expected = new Set(TOOL_PAGES.map((t) => `${toolSlug(t.path)}.webp`));
    const onDisk = fs.readdirSync(dir).filter((f) => f.endsWith(".webp"));
    expect(onDisk.filter((f) => !expected.has(f))).toEqual([]);
  });

  it("maps tool paths and slugs to /tool-previews/<slug>.webp", () => {
    expect(toolPreviewSrc("/tools/plate-calculator/")).toBe("/tool-previews/plate-calculator.webp");
    expect(toolPreviewSrc("rpe-chart")).toBe("/tool-previews/rpe-chart.webp");
  });
});
