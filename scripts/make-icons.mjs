#!/usr/bin/env node
// Draws every Liftsmith icon from two marks (decision in AGENTS.md, "App icon and favicon").
//
// Large mark (home / store / splash): soft anvil with a one-plate loaded barbell ("smith" + "lift").
// Small mark (favicon 16/32/48, Safari pinned tab, notification badge): harder anvil + thick bar, no
// plates, so the silhouette survives at tab size. Both share the brand blue-to-violet gradient on the
// deep navy background, with a soft top glow. One script feeds every platform, so they can't drift:
//   web       public/icon.svg, favicon.ico (small mark), apple-touch-icon.png, icon-192/512.png,
//             icon-maskable-512.png, icon-mono.svg (small mark), icon-badge.png (small mark),
//             public/splash/*.png (iOS home-screen startup)
//   Android   adaptive icon (vector background with the glow, foreground and a monochrome layer for
//             Android 13+ themed icons), legacy square and round PNGs, splash screens
//   iOS       AppIcon with light, dark and tinted images (iOS 18), splash
//   themes    the earned icons (themes.ts: forge, glacier, aurora, royal) on both platforms, each
//             with its own colours and the same dark, tinted and monochrome variants
// Run it after changing the mark: node scripts/make-icons.mjs (needs Playwright's Chromium and
// ImageMagick for favicon.ico).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const RES = path.join(ROOT, "android/app/src/main/res");
const XC = path.join(ROOT, "ios/App/App/Assets.xcassets");
const PUB = path.join(ROOT, "public");

// Large mark on a 1024 grid (soft simplified): one plate per side, soft radii, anvil-led.
// Bounding box about 190..818 by 168..822, centred on 504, 495.
const MARK = `
  <rect x="210" y="286" width="590" height="48" rx="16"/>
  <rect x="268" y="168" width="88" height="280" rx="16"/>
  <rect x="668" y="168" width="88" height="280" rx="16"/>
  <path d="M190 470C190 460 200 454 214 454C292 454 336 444 372 444L798 444Q818 444 818 464L818 536Q818 556 798 556C728 556 676 582 650 628L640 668L720 708Q736 718 736 738L736 802Q736 822 716 822L308 822Q288 822 288 802L288 738Q288 718 304 708L384 668L374 628C356 590 314 566 262 550C210 534 190 504 190 470Z"/>`;
const CX = 504;
const CY = 495;
// Distance from the mark's centre to its farthest corner (anvil base corners).
const REACH = 454;

// Small mark (favicon / mono / badge): anvil + thick bar only — harder edges, no plate gaps.
const MARK_SMALL = `
  <rect x="180" y="268" width="664" height="72" rx="4"/>
  <path d="M190 468C190 454 204 444 222 444H802C820 444 834 458 834 476V554C834 572 820 586 802 586C720 586 664 624 636 686L622 732L748 794V852C748 870 734 884 716 884H308C290 884 276 870 276 852V794L402 732L388 686C362 614 300 578 222 578C204 578 190 564 190 546V468Z"/>`;
const CX_SMALL = 507;
const CY_SMALL = 576;

// Default: the app's own tokens (globals.css: --color-bg, --grad-a/b/c, --color-accent).
// Themes: the colours scripts/make-theme-icons.py used, matching THEMES in src/lib/themes.ts.
const PALETTES = {
  default: { bg: "#080b10", glow: "#4c8dff", stops: ["#5b9cff", "#7f8bff", "#9b86ff"] },
  forge: { bg: "#140d0a", glow: "#ff7a3d", stops: ["#ffb15c", "#ff8a45", "#ff5a2e"] },
  glacier: { bg: "#08121a", glow: "#5fd4ff", stops: ["#c8f2ff", "#84dcff", "#3fc4ff"] },
  aurora: { bg: "#0b0d18", glow: "#3ee0a8", stops: ["#3ee0a8", "#64a6d4", "#8b6bff"] },
  royal: { bg: "#120b1b", glow: "#e0a42a", stops: ["#ffe08a", "#f0c25a", "#e0a42a"] },
  // Season 1, Ember (src/lib/seasons.ts): the free track's icon and the Pro bonus row's.
  ember: { bg: "#140a07", glow: "#ff6a3d", stops: ["#ffc06a", "#ff7a3d", "#e8402a"] },
  embergold: { bg: "#130d06", glow: "#ffb02e", stops: ["#fff0b0", "#ffcf5a", "#ff9a1f"] },
  // Seasons 2 to 6 (2027): each kit's free and Pro icons.
  tempest: { bg: "#0b0c17", glow: "#7c83ff", stops: ["#c9ccff", "#8f95ff", "#5a4fe8"] },
  tempestsilver: { bg: "#0c0e12", glow: "#d3dae6", stops: ["#ffffff", "#d3dae6", "#8e99a6"] },
  bloom: { bg: "#140a12", glow: "#ff7ae0", stops: ["#ffd0f2", "#ff8ae6", "#d24fd0"] },
  bloommeadow: { bg: "#08130c", glow: "#5be37a", stops: ["#d4ffb0", "#6fe885", "#22b866"] },
  solstice: { bg: "#121007", glow: "#ffe95c", stops: ["#fffbd0", "#ffe95c", "#ffb83d"] },
  solsticedusk: { bg: "#150a0e", glow: "#ff5f7e", stops: ["#ffc2a8", "#ff7a8a", "#d63a6e"] },
  maple: { bg: "#150909", glow: "#ff4d4d", stops: ["#ffb08a", "#ff5c4d", "#c41e2e"] },
  maplecopper: { bg: "#130d09", glow: "#e0915c", stops: ["#ffd2a8", "#e0915c", "#a8572e"] },
  obsidian: { bg: "#0a0812", glow: "#9d6bff", stops: ["#d8c4ff", "#9d6bff", "#5a2fd0"] },
  obsidianice: { bg: "#070e12", glow: "#a8f0ff", stops: ["#ffffff", "#a8f0ff", "#4fc4e8"] },
};
const TINT_STOPS = ["#ffffff", "#f2f2f2", "#d9d9d9"];

/** The mark scaled by `s` about its centre and moved to the middle of a 1024 canvas. */
function placed(s, fill, { small = false } = {}) {
  const mark = small ? MARK_SMALL : MARK;
  const cx = small ? CX_SMALL : CX;
  const cy = small ? CY_SMALL : CY;
  return `<g fill="${fill}" transform="translate(512 512) scale(${s}) translate(${-cx} ${-cy})">${mark}</g>`;
}

function defs(p, stops = p.stops) {
  return `<defs>
    <linearGradient id="g" gradientUnits="userSpaceOnUse" x1="190" y1="168" x2="818" y2="822">
      <stop offset="0" stop-color="${stops[0]}"/><stop offset=".55" stop-color="${stops[1]}"/><stop offset="1" stop-color="${stops[2]}"/>
    </linearGradient>
    <radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="512" cy="0" r="920">
      <stop offset="0" stop-color="${p.glow}" stop-opacity=".28"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

/**
 * One icon as SVG on a 1024 canvas.
 * kind: full (background and mark), mark (mark only, transparent), tint (grey mark, transparent),
 * mono (white mark, transparent). `scale` shrinks the mark for safe zones; `radius` rounds the corners.
 * `small` swaps in the favicon silhouette (anvil + thick bar).
 */
function svg(p, { kind = "full", scale = 1, radius = 0, small = false } = {}) {
  const bg =
    kind === "full"
      ? `<rect width="1024" height="1024" rx="${radius}" fill="${p.bg}"/><rect width="1024" height="1024" rx="${radius}" fill="url(#glow)"/>`
      : "";
  const fill = kind === "mono" ? "#ffffff" : "url(#g)";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${defs(p, kind === "tint" ? TINT_STOPS : p.stops)}${bg}${placed(scale, fill, { small })}</svg>`;
}

/** Splash: the mark small in the middle of a plain background, any aspect ratio. */
function splash(p, w, h) {
  const s = (Math.min(w, h) * 0.26) / 628;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs(p)}<rect width="${w}" height="${h}" fill="${p.bg}"/><g transform="translate(${w / 2} ${h / 2}) scale(${s}) translate(${-CX} ${-CY})"><g fill="url(#g)">${MARK}</g></g></svg>`;
}

// Android adaptive icons: 108 dp canvas, of which the launcher always shows the middle 66 dp circle.
const SAFE = (33 / 108) * 1024; // safe radius on a 1024 canvas
const FG_SCALE = (SAFE * 0.9) / REACH;
// Web maskable icons keep a centre circle of 40% radius.
const MASKABLE_SCALE = (0.4 * 1024 * 0.96) / REACH;
const DENSITY = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

let page;
async function png(svgText, file, size, { opaque = false } = {}) {
  const [w, h] = Array.isArray(size) ? size : [size, size];
  await page.setViewportSize({ width: w, height: h });
  const inner = svgText.replace(/width="\d+" height="\d+"/, `width="${w}" height="${h}"`);
  await page.setContent(`<html><body style="margin:0;background:transparent">${inner}</body></html>`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, omitBackground: !opaque, clip: { x: 0, y: 0, width: w, height: h } });
}

function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

/** The adaptive icon's background: the theme colour with the top glow, as a vector (sharp at any size). */
function backgroundXml(p) {
  const hex = (c, a) => `#${a}${c.slice(1)}`;
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- Drawn by scripts/make-icons.mjs -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:pathData="M0,0h108v108h-108z" android:fillColor="${p.bg}" />
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient android:type="radial" android:centerX="54" android:centerY="0" android:gradientRadius="97"
                android:startColor="${hex(p.glow, "57")}" android:endColor="${hex(p.glow, "00")}" />
        </aapt:attr>
    </path>
</vector>
`;
}

function adaptiveXml(name) {
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- Drawn by scripts/make-icons.mjs -->
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/${name}_background"/>
    <foreground android:drawable="@mipmap/${name}_foreground"/>
    <monochrome android:drawable="@mipmap/${name}_monochrome"/>
</adaptive-icon>
`;
}

function iosContents(prefix) {
  const img = (file, appearance) => ({
    ...(appearance ? { appearances: [{ appearance: "luminosity", value: appearance }] } : {}),
    filename: `${prefix}${file}`,
    idiom: "universal",
    platform: "ios",
    size: "1024x1024",
  });
  return (
    JSON.stringify(
      { images: [img(".png"), img("-dark.png", "dark"), img("-tinted.png", "tinted")], info: { author: "xcode", version: 1 } },
      null,
      2,
    ) + "\n"
  );
}

async function androidSet(name, p, { legacy }) {
  for (const [dens, k] of Object.entries(DENSITY)) {
    const dir = path.join(RES, `mipmap-${dens}`);
    await png(svg(p, { kind: "mark", scale: FG_SCALE }), path.join(dir, `${name}_foreground.png`), 108 * k);
    await png(svg(p, { kind: "mono", scale: FG_SCALE }), path.join(dir, `${name}_monochrome.png`), 108 * k);
    if (legacy) {
      // Android 7 (API 24-25) has no adaptive icons: a rounded square and a circle.
      await png(svg(p, { scale: 0.8, radius: 180 }), path.join(dir, `${name}.png`), 48 * k);
      await png(svg(p, { scale: 0.74, radius: 512 }), path.join(dir, `${name}_round.png`), 48 * k);
    }
  }
  write(path.join(RES, `drawable/${name}_background.xml`), backgroundXml(p));
  write(path.join(RES, `mipmap-anydpi-v26/${name}.xml`), adaptiveXml(name));
}

async function iosSet(dir, prefix, p) {
  const d = path.join(XC, dir);
  for (const f of fs.readdirSync(d)) if (f.endsWith(".png")) fs.rmSync(path.join(d, f));
  // iOS masks the corners itself, so the image is a full square with no transparency.
  await png(svg(p, { scale: 1.0 }), path.join(d, `${prefix}.png`), 1024, { opaque: true });
  // Dark: iOS draws its own dark background behind a transparent image.
  await png(svg(p, { kind: "mark", scale: 1.0 }), path.join(d, `${prefix}-dark.png`), 1024);
  // Tinted: a grey image that iOS tints with the user's colour.
  await png(svg(p, { kind: "tint", scale: 1.0 }), path.join(d, `${prefix}-tinted.png`), 1024);
  write(path.join(d, "Contents.json"), iosContents(prefix));
}

/** iOS Safari home-screen startup images (apple-touch-startup-image). Web / PWA only; native shells use Capacitor splash. */
const STARTUP = [
  { file: "iphone-1290x2796.png", w: 1290, h: 2796 }, // 14 Pro Max / 15 Plus
  { file: "iphone-1179x2556.png", w: 1179, h: 2556 }, // 14 Pro / 15
  { file: "iphone-1170x2532.png", w: 1170, h: 2532 }, // 12 / 13 / 14
  { file: "iphone-1125x2436.png", w: 1125, h: 2436 }, // X / 11 Pro
  { file: "iphone-828x1792.png", w: 828, h: 1792 }, // 11 / XR
  { file: "iphone-750x1334.png", w: 750, h: 1334 }, // 8 / SE
  { file: "ipad-2048x2732.png", w: 2048, h: 2732 }, // 12.9"
  { file: "ipad-1668x2388.png", w: 1668, h: 2388 }, // 11"
];

/** Notification badge and iOS startup images for the installed web app. */
async function webPwa(p) {
  // Badge is tiny in the status tray — use the small silhouette.
  await png(svg(p, { kind: "mono", scale: 0.9, small: true }), path.join(PUB, "icon-badge.png"), 96);
  const dir = path.join(PUB, "splash");
  fs.mkdirSync(dir, { recursive: true });
  for (const s of STARTUP) await png(splash(p, s.w, s.h), path.join(dir, s.file), [s.w, s.h], { opaque: true });
}

async function main() {
  // PW_CHROMIUM: a Chromium binary when the installed Playwright has no browser of its own.
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  page = await browser.newPage();
  const p = PALETTES.default;

  // ONLY=ember,embergold draws just those theme icons (a new season's), leaving every other file as it is.
  // ONLY=web-pwa redraws the notification badge and iOS home-screen startup images only.
  if (process.env.ONLY) {
    if (process.env.ONLY === "web-pwa") {
      await webPwa(p);
      await browser.close();
      return;
    }
    for (const name of process.env.ONLY.split(",")) {
      const tp = PALETTES[name];
      if (!tp || name === "default") throw new Error(`No theme icon called ${name}`);
      await androidSet(`ic_launcher_${name}`, tp, { legacy: false });
      await iosSet(`AppIcon-${name}.appiconset`, "icon", tp);
    }
    await browser.close();
    return;
  }

  // Web. Large mark for store/home assets; small mark for favicon, Safari pinned tab, and badge.
  write(path.join(PUB, "icon.svg"), svg(p, { radius: 224 }).replace(/ width="1024" height="1024"/, "") + "\n");
  write(
    path.join(PUB, "icon-mono.svg"),
    svg(p, { kind: "mono", small: true })
      .replace(/ width="1024" height="1024"/, "")
      .replace("#ffffff", "#000000") + "\n",
  );
  await png(svg(p), path.join(PUB, "apple-touch-icon.png"), 180, { opaque: true });
  await png(svg(p, { radius: 224 }), path.join(PUB, "icon-192.png"), 192);
  await png(svg(p, { radius: 224 }), path.join(PUB, "icon-512.png"), 512);
  await png(svg(p, { scale: MASKABLE_SCALE }), path.join(PUB, "icon-maskable-512.png"), 512, { opaque: true });
  await webPwa(p);
  const tmp = fs.mkdtempSync(path.join(ROOT, ".icons-"));
  try {
    const sizes = [16, 32, 48];
    // Favicon uses the small silhouette, scaled up slightly so the anvil fills the tile.
    for (const s of sizes) await png(svg(p, { radius: 224, scale: 1.08, small: true }), path.join(tmp, `${s}.png`), s);
    const convert = process.env.IM_CONVERT || (fs.existsSync("/opt/homebrew/bin/magick") ? "/opt/homebrew/bin/magick" : "convert");
    const args = convert.endsWith("magick")
      ? ["convert", ...sizes.map((s) => path.join(tmp, `${s}.png`)), path.join(PUB, "favicon.ico")]
      : [...sizes.map((s) => path.join(tmp, `${s}.png`)), path.join(PUB, "favicon.ico")];
    execFileSync(convert, args);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // Android and iOS, the default icon and each earned theme icon.
  await androidSet("ic_launcher", p, { legacy: true });
  write(path.join(RES, "mipmap-anydpi-v26/ic_launcher_round.xml"), adaptiveXml("ic_launcher"));
  await iosSet("AppIcon.appiconset", "icon", p);
  for (const [name, tp] of Object.entries(PALETTES)) {
    if (name === "default") continue;
    await androidSet(`ic_launcher_${name}`, tp, { legacy: false });
    await iosSet(`AppIcon-${name}.appiconset`, "icon", tp);
  }

  // The watch apps use the default icon: the Wear OS app gets the phone's launcher files, the Apple Watch app
  // the iOS light image (watchOS draws it in a circle and needs it opaque).
  const WEAR = path.join(ROOT, "android/wear/src/main/res");
  for (const dens of Object.keys(DENSITY)) {
    for (const f of ["ic_launcher", "ic_launcher_round", "ic_launcher_foreground", "ic_launcher_monochrome"]) {
      fs.mkdirSync(path.join(WEAR, `mipmap-${dens}`), { recursive: true });
      fs.copyFileSync(path.join(RES, `mipmap-${dens}`, `${f}.png`), path.join(WEAR, `mipmap-${dens}`, `${f}.png`));
    }
    // Splash needs a bitmap: mipmap-anydpi round icons are adaptive XML, which Wear's launch screen may skip.
    fs.mkdirSync(path.join(WEAR, `drawable-${dens}`), { recursive: true });
    fs.copyFileSync(
      path.join(RES, `mipmap-${dens}`, "ic_launcher_round.png"),
      path.join(WEAR, `drawable-${dens}`, "watch_splash_icon.png"),
    );
  }
  fs.mkdirSync(path.join(WEAR, "mipmap-anydpi"), { recursive: true });
  for (const f of ["ic_launcher", "ic_launcher_round"])
    fs.copyFileSync(path.join(RES, "mipmap-anydpi-v26", `${f}.xml`), path.join(WEAR, "mipmap-anydpi", `${f}.xml`));
  fs.copyFileSync(path.join(RES, "drawable/ic_launcher_background.xml"), path.join(WEAR, "drawable/ic_launcher_background.xml"));
  fs.copyFileSync(
    path.join(XC, "AppIcon.appiconset/icon.png"),
    path.join(ROOT, "ios/App/LiftsmithWatch/Assets.xcassets/AppIcon.appiconset/icon.png"),
  );

  // Splash screens: the same files Capacitor made, redrawn in the brand colours.
  for (const dir of fs.readdirSync(RES)) {
    const f = path.join(RES, dir, "splash.png");
    if (!dir.startsWith("drawable") || !fs.existsSync(f)) continue;
    const [w, h] = execFileSync("identify", ["-format", "%w %h", f]).toString().split(" ").map(Number);
    await png(splash(p, w, h), f, [w, h], { opaque: true });
  }
  for (const f of fs.readdirSync(path.join(XC, "Splash.imageset"))) {
    if (f.endsWith(".png")) await png(splash(p, 2732, 2732), path.join(XC, "Splash.imageset", f), 2732, { opaque: true });
  }
  // Android 12+ splash screen API icon (styles.xml windowSplashScreenAnimatedIcon → @drawable/ic_splash_icon).
  // Transparent mark on a square so it sits on liftsmith_bg; density PNGs win over drawable/ic_splash_icon.xml.
  for (const [dens, scale] of Object.entries(DENSITY)) {
    const size = Math.round(288 * scale);
    await png(svg(p, { kind: "mark", scale: FG_SCALE }), path.join(RES, `drawable-${dens}`, "ic_splash_icon.png"), size);
  }
  await browser.close();
}

await main();
