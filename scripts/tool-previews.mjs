// Preview thumbnails for every public tool on /tools/ (public/tool-previews/<slug>.webp, 800×500 WebP).
// Captures each tool's real rendered output panel from its live page and composites it onto a Midnight Forge
// stage, so every card on /tools/ previews what the tool actually produces. Re-run after a visible change to
// a tool, or with ONLY=<slug>,<slug> for a subset:
//   npm run build:static && node scripts/tool-previews.mjs
//   node scripts/tool-previews.mjs http://localhost:3000
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

import { base } from "./helpers.mjs";

const OUT = "public/tool-previews";
const W = 800;
const H = 500;
// Horizontal and top/bottom stage padding around the captured tool card.
const PAD_X = 28;
const PAD_Y = 24;
const MAX_W = W - PAD_X * 2;
const MAX_H = H - PAD_Y * 2;

/**
 * Capture plan for each tool in TOOL_PAGES (src/lib/seo.ts).
 * - width: CSS viewport width used while photographing the output card (narrower = larger, crisper typography).
 * - target: CSS selector (or function returning a Locator) for the real result card to photograph.
 * - align: "center" floats compact cards in the middle of the stage; "top" anchors taller outputs near the top
 *   with a soft bottom fade into the stage background so no text is harshly cut off.
 * - maxCropHeight: optional CSS pixel cap before scaling so tall tables keep readable text size.
 */
const TOOLS = [
  {
    slug: "workout-generator",
    viewportWidth: 500,
    target: (page) => page.locator("#gen-workout"),
    align: "top",
    maxCropHeight: 335,
  },
  {
    slug: "plate-calculator",
    viewportWidth: 460,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "center",
    // 130 kg loads 25 + 20 + 10 per side (red, blue, green Olympic plates), making the bar drawing unmistakable.
    prepare: async (page) => {
      const input = page.locator("#target");
      await input.fill("130");
      await input.blur();
    },
  },
  {
    slug: "one-rep-max-calculator",
    viewportWidth: 440,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "top",
    maxCropHeight: 310,
  },
  {
    slug: "warm-up-calculator",
    viewportWidth: 470,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "center",
  },
  {
    slug: "rpe-chart",
    viewportWidth: 680,
    target: (page) => page.locator('[aria-label="RPE chart"]'),
    align: "top",
    maxCropHeight: 390,
  },
  {
    slug: "strength-standards",
    viewportWidth: 460,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "top",
    maxCropHeight: 315,
  },
  {
    slug: "dots-calculator",
    viewportWidth: 440,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "center",
  },
  {
    slug: "tdee-calculator",
    viewportWidth: 500,
    target: (page) => page.locator('[data-testid="tdee-value"]').locator("xpath=ancestor::div[contains(@class,'card')][1]"),
    align: "top",
    maxCropHeight: 375,
  },
  {
    slug: "wilks-calculator",
    viewportWidth: 520,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "center",
  },
  {
    slug: "macro-calculator",
    viewportWidth: 500,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "top",
    maxCropHeight: 355,
  },
  {
    slug: "body-fat-calculator",
    viewportWidth: 440,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "top",
    maxCropHeight: 310,
  },
  {
    slug: "ffmi-calculator",
    viewportWidth: 440,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "top",
    maxCropHeight: 310,
  },
  {
    slug: "heart-rate-zone-calculator",
    viewportWidth: 460,
    target: (page) => page.locator('[aria-live="polite"]').first(),
    align: "top",
    maxCropHeight: 320,
  },
  {
    slug: "interval-timer",
    viewportWidth: 440,
    target: (page) => page.locator('[role="timer"]').locator("xpath=ancestor::div[contains(@class,'card')][1]"),
    align: "center",
  },
  {
    slug: "training-max-calculator",
    viewportWidth: 460,
    target: (page) => page.locator("main .card").nth(1),
    align: "top",
    maxCropHeight: 315,
  },
  ...["lifting-goal-calculator", "weight-converter", "protein-calculator"].map((slug) => ({
    slug,
    viewportWidth: 460,
    target: (page) => page.locator('[data-testid="tool-result"]'),
    align: "top",
    maxCropHeight: 315,
  })),
  ...[
    ["30-second-chair-stand-test", "65", "15"],
    ["one-leg-balance-test", "65", "32"],
    ["dead-hang-test", "40", "60"],
  ].map(([slug, age, value]) => ({
    slug,
    viewportWidth: 460,
    target: (page) => page.locator('[data-testid="fitness-result-card"]'),
    align: "top",
    maxCropHeight: 420,
    prepare: async (page) => {
      await page.locator("#fitness-age").fill(age);
      await page.getByRole("button", { name: "Women", exact: true }).click();
      await page.locator("#fitness-result").fill(value);
    },
  })),
];

/** Deep Midnight Forge canvas with a subtle top-right cobalt glow matching globals.css. */
const stageSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="c" cx="84%" cy="10%" r="68%">
      <stop offset="0" stop-color="#4c8dff" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#4c8dff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="v" cx="12%" cy="100%" r="55%">
      <stop offset="0" stop-color="#8b7bff" stop-opacity="0.1"/>
      <stop offset="1" stop-color="#8b7bff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#080b10"/>
  <rect width="${W}" height="${H}" fill="url(#c)"/>
  <rect width="${W}" height="${H}" fill="url(#v)"/>
</svg>`);

/** Soft bottom fade into #080b10 for outputs that continue below the frame. */
const fadeSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#080b10" stop-opacity="0"/>
      <stop offset="0.72" stop-color="#080b10" stop-opacity="0"/>
      <stop offset="0.91" stop-color="#080b10" stop-opacity="0.82"/>
      <stop offset="1" stop-color="#080b10" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#f)"/>
</svg>`);

fs.mkdirSync(OUT, { recursive: true });
const only = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
const list = TOOLS.filter((t) => !only || only.has(t.slug));

const server = await base();
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({
  viewport: { width: 500, height: 1400 },
  deviceScaleFactor: 2,
  colorScheme: "dark",
  reducedMotion: "reduce",
});
const page = await ctx.newPage();

try {
  for (const tool of list) {
    await page.setViewportSize({ width: tool.viewportWidth, height: 1400 });
    await page.goto(`${server.url}/tools/${tool.slug}/`, { waitUntil: "networkidle", timeout: 60_000 });
    await page.evaluate(() => document.fonts.ready);
    // Transparent page ground + omitBackground preserves each .card's real anti-aliased CSS border-radius without clipping artifacts.
    await page.addStyleTag({
      content:
        "html, body { background: transparent !important; background-image: none !important; } nextjs-portal, [data-nextjs-dialog-overlay], .fixed { display: none !important; } *, *::before, *::after { animation: none !important; transition: none !important; }",
    });
    if (tool.prepare) await tool.prepare(page);
    await page.waitForTimeout(150);

    const loc = tool.target(page);
    await loc.scrollIntoViewIfNeeded();
    const box = await loc.boundingBox();
    if (!box) throw new Error(`Missing target element on /tools/${tool.slug}/`);

    const overflowed = tool.maxCropHeight != null && box.height > tool.maxCropHeight + 8;
    const cropH = overflowed ? tool.maxCropHeight : box.height;
    const png = await page.screenshot({
      omitBackground: true,
      clip: { x: Math.floor(box.x), y: Math.floor(box.y), width: Math.ceil(box.width), height: Math.ceil(cropH) },
    });

    const isTop = tool.align === "top" || overflowed;
    const targetH = isTop ? H - PAD_Y : MAX_H;
    const resized = await sharp(png)
      .resize({ width: MAX_W, height: targetH, fit: "inside", withoutEnlargement: false })
      .ensureAlpha()
      .toBuffer();
    const meta = await sharp(resized).metadata();
    const cw = meta.width;
    const ch = meta.height;

    const left = Math.round((W - cw) / 2);
    const top = isTop ? PAD_Y : Math.round((H - ch) / 2);

    const layers = [{ input: resized, left, top }];
    if (overflowed) layers.push({ input: fadeSvg, left: 0, top: 0 });

    const outPath = path.join(OUT, `${tool.slug}.webp`);
    await sharp(stageSvg).composite(layers).webp({ quality: 84 }).toFile(outPath);
    console.log(`  ${outPath} (${cw}×${ch}${overflowed ? ", faded" : ""})`);
  }
} finally {
  await browser.close();
  server.close();
}
