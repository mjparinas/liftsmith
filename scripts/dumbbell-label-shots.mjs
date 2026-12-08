// One-off experiment shots: hex dumbbells with white weight stamps on /lab/dumbbell-labels/.
//   node scripts/dumbbell-label-shots.mjs   # needs npm run dev on :3000 (or BASE_URL)
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const OUT = "e2e-shots/dumbbell-labels";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}),
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1100, height: 1600 }, deviceScaleFactor: 1 });
await page.addInitScript(() => {
  window.__liftsmithForceWebGL = true;
});
await page.goto(`${BASE}/lab/dumbbell-labels/`, { waitUntil: "networkidle", timeout: 120_000 });
await page.waitForSelector("canvas", { timeout: 60_000 });
// Wait for stills to finish drawing (all five captions present with images).
await page.waitForFunction(
  () => {
    const figs = [...document.querySelectorAll("figure img")];
    return figs.length >= 5 && figs.every((img) => img.complete && img.naturalWidth > 0);
  },
  null,
  { timeout: 180_000 },
);

await page
  .locator("section")
  .nth(0)
  .screenshot({ path: path.join(OUT, "live.png") });
const figures = page.locator("figure");
const n = await figures.count();
for (let i = 0; i < n; i++) {
  const name = (await figures.nth(i).locator("figcaption").innerText()).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  await figures.nth(i).screenshot({ path: path.join(OUT, `${String(i + 1).padStart(2, "0")}-${name}.png`) });
}
await page.screenshot({ path: path.join(OUT, "full-page.png"), fullPage: true });
console.log(`Wrote ${n + 2} shots to ${OUT}`);
await browser.close();
