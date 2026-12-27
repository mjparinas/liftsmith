// Step 2 of the Google Play listing art: frames the raw screens from play-capture.mjs with a caption, and
// draws the 1024×500 feature graphic. Everything is HTML rendered by Playwright, in the app's own tokens and
// font, so the art follows the visual design system. Output in store/play/:
//   phone/NN-name.jpg     1080×1920 (9:16, the size Play needs for promotion)
//   tablet-7/NN-name.jpg  1080×1920
//   tablet-10/NN-name.jpg 1440×2560
//   chromebook/NN-name.jpg 1920×1080 (16:9 landscape, Chromebook screenshots)
//   feature-graphic.png   1024×500
//   phone-<lang>/NN-name.jpg the phone shots for a translated listing, from store/play/raw/<lang>/
// And App Store Connect iPhone 6.1"/6.3" shots (1179×2556) in store/appstore/iphone-6.1/ — same captions,
// taller canvas so nothing is padded or cover-cropped from the Play set.
// Captions live in SHOTS below and in docs/PLAY_LISTING.md; keep them the same. The translated captions live
// in play-captions.json and docs/PLAY_LISTING_TRANSLATIONS.md (playListing.test.ts checks they match).
//   node scripts/play-compose.mjs                   # English, plus every language whose raw shots exist
//   PLAY_LANG=es,ja node scripts/play-compose.mjs   # only those translations
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = "store/play";
const RAW = `${ROOT}/raw`;

// The first two are what Play shows before a visitor scrolls: the planned workout, then logging a set.
export const PHONE_SHOTS = [
  ["today", "Your workout, already planned", "Built from your gym, your recovery and your training block"],
  ["workout", "One tap logs the set", "Target weight, plates per side and a 3D demo of every lift"],
  ["today-plan", "Every exercise says why", "Recovery, weekly sets and last time, in plain words"],
  ["why", "Why this weight?", "Tap to see the rule behind every number", "bottom"],
  ["rest", "The rest timer runs itself", "Load the next set's plates while you rest", "bottom"],
  ["recovery", "See what's recovered", "Every muscle, from your own sets"],
  ["progress", "Your coach says what to do next", "Spot stalls and short muscles early, fix them in one tap"],
  ["done", "PRs, levels and badges", "Every workout moves you forward"],
];
export const TABLET_SHOTS = [
  ["today-tablet", "Your workout, already planned", "Built from your gym, your recovery and your training block"],
  ["today-plan-tablet", "Every exercise says why", "Recovery, weekly sets and last time, in plain words"],
  ["recovery-tablet", "See what's recovered", "Every muscle, from your own sets"],
  ["progress-tablet", "Your coach says what to do next", "Spot stalls and short muscles early, fix them in one tap"],
  ["progress-dots-tablet", "One-rep max, DOTS and PRs", "Estimated from every set you log"],
  ["tdee-result-tablet", "Calories that keep up with you", "TDEE from your weigh-ins and how often you train"],
  ["achievements-tablet", "Quests, streaks and 150+ badges", "Streaks count weeks, so rest days never break them"],
];

export const CHROMEBOOK_SHOTS = [
  ["today-desktop", "Your workout, already planned", "Built from your gym, your recovery and your training block"],
  ["today-plan-desktop", "Every exercise says why", "Recovery, weekly sets and last time, in plain words"],
  ["workout-desktop", "One tap logs the set", "Target weight, plates per side and a 3D demo of every lift"],
  ["recovery-desktop", "See what's recovered", "Every muscle, from your own sets"],
  ["progress-desktop", "Your coach says what to do next", "Spot stalls and short muscles early, fix them in one tap"],
  ["progress-dots-desktop", "One-rep max, DOTS and PRs", "Estimated from every set you log"],
  ["tdee-result-desktop", "Calories that keep up with you", "TDEE from your weigh-ins and how often you train"],
  ["achievements-desktop", "Quests, streaks and 150+ badges", "Streaks count weeks, so rest days never break them"],
];

const TOKENS = `
  :root { --bg:#080b10; --ink:#eef2f7; --muted:#94a1b2; --accent:#4c8dff; --violet:#a78bfa; --cyan:#38d6e8; --ember:#ff8a3d; --mint:#34d399; --line:#232d3a; }
  * { margin:0; box-sizing:border-box; }
  html, body { width:100%; height:100%; background:var(--bg); color:var(--ink); font-family:"Inter","Roboto",system-ui,sans-serif; -webkit-font-smoothing:antialiased; overflow:hidden; }
  .aurora { position:absolute; inset:0; background:
    radial-gradient(60% 40% at 15% 0%, rgba(76,141,255,.35), transparent 70%),
    radial-gradient(50% 35% at 90% 10%, rgba(167,139,250,.28), transparent 70%),
    radial-gradient(70% 40% at 50% 100%, rgba(56,214,232,.10), transparent 70%); }
  .grad { background:linear-gradient(100deg,#5b9cff,#9b86ff); -webkit-background-clip:text; background-clip:text; color:transparent; }
`;

function frameHtml(img, title, sub, { tablet = false, pos = "top", lang = "en", tall = false } = {}) {
  // tall = App Store iPhone 6.1"/6.3" (1179×2556): same look as Play, extra height under the phone bleed.
  const w = tall ? 900 : tablet ? 860 : 800;
  const capPad = tall ? 56 : 72;
  const capTop = tall ? 100 : 110;
  const h1 = tall ? 60 : 68;
  const subSize = tall ? 30 : 36;
  const devTop = tall ? 460 : tablet ? 470 : 500;
  const winH = tall ? 2000 : tablet ? 1500 : 1470;
  const radius = tall ? 58 : tablet ? 44 : 64;
  const winRadius = tall ? 46 : tablet ? 28 : 50;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${TOKENS}
    :lang(ja) body { font-family:"Inter","Roboto","Hiragino Sans","Noto Sans CJK JP","Noto Sans JP","Yu Gothic",system-ui,sans-serif; }
    :lang(ja) h1, :lang(ja) p { line-break:strict; word-break:auto-phrase; }
    :lang(ko) body { font-family:"Inter","Roboto","Apple SD Gothic Neo","Noto Sans CJK KR","Noto Sans KR",system-ui,sans-serif; }
    :lang(ko) h1, :lang(ko) p { word-break:keep-all; }
    .cap { position:absolute; left:${capPad}px; right:${capPad}px; top:${capTop}px; text-align:center; }
    h1 { font-size:${h1}px; line-height:1.05; font-weight:800; letter-spacing:-0.02em; }
    p { margin-top:26px; font-size:${subSize}px; line-height:1.3; color:var(--muted); }
    .dev { position:absolute; left:50%; top:${devTop}px; width:${w}px; transform:translateX(-50%);
      border-radius:${radius}px; padding:${tablet && !tall ? 18 : 16}px; background:linear-gradient(160deg,#2a3443,#121821);
      box-shadow:0 0 0 2px #3a4656, 0 40px 120px rgba(0,0,0,.6), 0 0 160px rgba(76,141,255,.18); }
    .win { height:${winH}px; overflow:hidden; border-radius:${winRadius}px; }
    .dev img { display:block; width:100%; height:100%; object-fit:cover; object-position:${pos}; }
  </style></head><body><div class="aurora"></div>
    <div class="cap"><h1>${title}</h1><p>${sub}</p></div>
    <div class="dev"><div class="win"><img src="${img}"></div></div>
  </body></html>`;
}

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

/** The first phone screenshot: a larger phone showing only the real plan and its Start workout button. */
function planHtml(dir, title, sub, { lang = "en", tall = false } = {}) {
  const plan = `${dir}/plan-part.png`;
  const size = pngSize(plan);
  const { rows } = JSON.parse(fs.readFileSync(`${dir}/plan-part.json`, "utf8"));
  const start = fs.existsSync(`${dir}/start-part.png`) ? `${dir}/start-part.png` : null;
  const width = tall ? 1050 : 960;
  const top = tall ? 400 : 350;
  const canvas = tall ? 2556 : 1920;
  const inner = width - 32 - 56;
  const scale = inner / size.width;
  const available = canvas - top - 32 - 100 - (start ? 190 : 0);
  // End on a whole exercise row whenever at least two fit.
  let cut = size.height;
  const fitting = rows.map((r) => Math.min(size.height, r * 2)).filter((r) => r * scale <= available);
  if (fitting.length) cut = fitting[fitting.length - 1];
  else cut = Math.min(size.height, available / scale);
  const height = Math.round(cut * scale);
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${TOKENS}
    :lang(ja) body { font-family:"Inter","Roboto","Hiragino Sans","Noto Sans CJK JP","Noto Sans JP","Yu Gothic",system-ui,sans-serif; }
    :lang(ja) h1, :lang(ja) p { line-break:strict; word-break:auto-phrase; }
    :lang(ko) body { font-family:"Inter","Roboto","Apple SD Gothic Neo","Noto Sans CJK KR","Noto Sans KR",system-ui,sans-serif; }
    :lang(ko) h1, :lang(ko) p { word-break:keep-all; }
    .cap { position:absolute; left:56px; right:56px; top:64px; height:${top - 84}px; display:flex; flex-direction:column; justify-content:center; text-align:center; }
    h1 { font-size:70px; line-height:1.05; font-weight:800; letter-spacing:-0.02em; }
    p { margin-top:20px; font-size:34px; line-height:1.3; color:var(--muted); }
    .dev { position:absolute; left:50%; top:${top}px; width:${width}px; height:${canvas - top + 80}px; transform:translateX(-50%);
      border-radius:64px; padding:16px; background:linear-gradient(160deg,#2a3443,#121821);
      box-shadow:0 0 0 2px #3a4656, 0 40px 120px rgba(0,0,0,.6), 0 0 160px rgba(76,141,255,.18); }
    .win { height:100%; overflow:hidden; border-radius:50px; background:var(--bg); padding:48px 28px 0; }
    .plan { height:${height}px; overflow:hidden; border-radius:0 0 28px 28px; }
    .plan img { display:block; width:100%; }
    .start { display:block; width:100%; margin-top:40px; }
  </style></head><body><div class="aurora"></div>
    <div class="cap"><h1>${title}</h1><p>${sub}</p></div>
    <div class="dev"><div class="win"><div class="plan"><img src="${url(plan)}"></div>
    ${start ? `<img class="start" src="${url(start)}">` : ""}</div></div>
  </body></html>`;
}

/** The second phone screenshot shows the whole workout screen, including the Log set button at its foot. */
function workoutHtml(dir, title, sub, { lang = "en", tall = false } = {}) {
  const file = `${dir}/workout.png`;
  const size = pngSize(file);
  const canvas = tall ? 2556 : 1920;
  const top = tall ? 400 : 330;
  const height = canvas - top - 36;
  const innerH = height - 32;
  const innerW = Math.round((innerH * size.width) / size.height);
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${TOKENS}
    :lang(ja) body { font-family:"Inter","Roboto","Hiragino Sans","Noto Sans CJK JP","Noto Sans JP","Yu Gothic",system-ui,sans-serif; }
    :lang(ja) h1, :lang(ja) p { line-break:strict; word-break:auto-phrase; }
    :lang(ko) body { font-family:"Inter","Roboto","Apple SD Gothic Neo","Noto Sans CJK KR","Noto Sans KR",system-ui,sans-serif; }
    :lang(ko) h1, :lang(ko) p { word-break:keep-all; }
    .cap { position:absolute; left:56px; right:56px; top:64px; height:${top - 84}px; display:flex; flex-direction:column; justify-content:center; text-align:center; }
    h1 { font-size:70px; line-height:1.05; font-weight:800; letter-spacing:-0.02em; }
    p { margin-top:20px; font-size:34px; line-height:1.3; color:var(--muted); }
    .dev { position:absolute; left:50%; top:${top}px; width:${innerW + 32}px; transform:translateX(-50%);
      border-radius:64px; padding:16px; background:linear-gradient(160deg,#2a3443,#121821);
      box-shadow:0 0 0 2px #3a4656, 0 40px 120px rgba(0,0,0,.6), 0 0 160px rgba(76,141,255,.18); }
    .win { height:${innerH}px; overflow:hidden; border-radius:50px; background:var(--bg); }
    .win img { display:block; width:100%; height:100%; object-fit:contain; }
  </style></head><body><div class="aurora"></div>
    <div class="cap"><h1>${title}</h1><p>${sub}</p></div>
    <div class="dev"><div class="win"><img src="${url(file)}"></div></div>
  </body></html>`;
}

function phoneHtml(dir, name, title, sub, opts = {}) {
  if (name === "workout") return workoutHtml(dir, title, sub, opts);
  if (name === "today" && fs.existsSync(`${dir}/plan-part.png`) && fs.existsSync(`${dir}/plan-part.json`))
    return planHtml(dir, title, sub, opts);
  return frameHtml(url(`${dir}/${name}.png`), title, sub, opts);
}

/** Removes numbered phone shots from the previous order, so no old file stays beside the new one. */
function clearPhone(dir) {
  const keep = new Set(PHONE_SHOTS.map(([name], i) => `${String(i + 1).padStart(2, "0")}-${name}.jpg`));
  for (const f of fs.readdirSync(dir)) if (/^\d\d-[\w-]+\.jpg$/.test(f) && !keep.has(f)) fs.rmSync(`${dir}/${f}`);
}

/** A landscape Chromebook shot: the caption on the left, the app in a window on the right,
 * cropped to the middle 4:3 of the 1280×720 capture so the app column reads at a useful size. */
function desktopHtml(img, title, sub) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${TOKENS}
    .cap { position:absolute; left:100px; top:0; bottom:0; width:520px; display:flex; flex-direction:column; justify-content:center; }
    h1 { font-size:64px; line-height:1.06; font-weight:800; letter-spacing:-0.02em; }
    p { margin-top:26px; font-size:32px; line-height:1.35; color:var(--muted); }
    .dev { position:absolute; right:80px; top:50%; width:1150px; transform:translateY(-50%); border-radius:26px; padding:14px;
      background:linear-gradient(160deg,#2a3443,#121821); box-shadow:0 0 0 2px #3a4656, 0 40px 120px rgba(0,0,0,.6), 0 0 160px rgba(76,141,255,.18); }
    .bar { height:30px; display:flex; align-items:center; gap:9px; padding:0 8px 12px; }
    .bar i { width:12px; height:12px; border-radius:50%; background:#3a4656; }
    .win { aspect-ratio:4/3; overflow:hidden; border-radius:14px; }
    .win img { display:block; width:100%; height:100%; object-fit:cover; object-position:center top; }
  </style></head><body><div class="aurora"></div>
    <div class="cap"><h1>${title}</h1><p>${sub}</p></div>
    <div class="dev"><div class="bar"><i></i><i></i><i></i></div><div class="win"><img src="${img}"></div></div>
  </body></html>`;
}

function featureHtml(icon, shots) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${TOKENS}
    .l { position:absolute; left:64px; top:0; bottom:0; width:470px; display:flex; flex-direction:column; justify-content:center; }
    .brand { display:flex; align-items:center; gap:20px; }
    .brand img { width:88px; height:88px; border-radius:22px; box-shadow:0 0 0 1px #2a3443; }
    .brand b { font-size:56px; font-weight:800; letter-spacing:-0.02em; }
    h1 { margin-top:30px; font-size:44px; line-height:1.08; font-weight:800; letter-spacing:-0.02em; }
    p { margin-top:16px; font-size:22px; line-height:1.35; color:var(--muted); }
    .ph { position:absolute; width:250px; border-radius:30px; padding:8px; background:linear-gradient(160deg,#2a3443,#121821);
      box-shadow:0 0 0 1px #3a4656, 0 30px 80px rgba(0,0,0,.6); }
    .ph img { display:block; width:100%; border-radius:23px; }
  </style></head><body><div class="aurora"></div>
    <div class="l">
      <div class="brand"><img src="${icon}"><b>Liftsmith</b></div>
      <h1>Your next set,<br><span class="grad">already planned.</span></h1>
      <p>Adaptive strength workouts that explain every weight.</p>
    </div>
    <div class="ph" style="left:560px;top:120px;transform:rotate(-6deg)"><img src="${shots[0]}"></div>
    <div class="ph" style="left:760px;top:40px;transform:rotate(4deg)"><img src="${shots[1]}"></div>
  </body></html>`;
}

const url = (f) => "file://" + path.resolve(f);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
async function render(html, out, { width, height, scale = 1 }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  const tmp = path.resolve(`${ROOT}/.render.html`);
  fs.writeFileSync(tmp, html);
  await page.goto(url(tmp));
  await page.waitForLoadState("networkidle");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, ...(out.endsWith(".jpg") ? { type: "jpeg", quality: 92 } : {}) });
  await ctx.close();
  fs.rmSync(tmp);
  console.log(`  ${out}`);
}

const n = (i) => String(i + 1).padStart(2, "0");
const CAPTIONS = JSON.parse(fs.readFileSync(new URL("./play-captions.json", import.meta.url), "utf8"));
const only = process.env.PLAY_LANG?.split(",").filter(Boolean);
for (const lang of only ?? Object.keys(CAPTIONS)) {
  if (!fs.existsSync(`${RAW}/${lang}/today.png`)) {
    if (only) throw new Error(`no raw shots for ${lang}: run PLAY_LANG=${lang} node scripts/play-capture.mjs first`);
    continue;
  }
  for (const [i, [name, , , pos]] of PHONE_SHOTS.entries()) {
    const [title, sub] = CAPTIONS[lang][i];
    await render(phoneHtml(`${RAW}/${lang}`, name, title, sub, { pos, lang }), `${ROOT}/phone-${lang}/${n(i)}-${name}.jpg`, {
      width: 1080,
      height: 1920,
    });
  }
  clearPhone(`${ROOT}/phone-${lang}`);
}
if (only) {
  await browser.close();
  process.exit(0);
}
for (const [i, [name, title, sub, pos]] of PHONE_SHOTS.entries()) {
  await render(phoneHtml(RAW, name, title, sub, { pos }), `${ROOT}/phone/${n(i)}-${name}.jpg`, {
    width: 1080,
    height: 1920,
  });
}
clearPhone(`${ROOT}/phone`);
// App Store Connect: iPhone 6.1" / 6.3" (1179×2556). Same raw screens, native tall frame — never resize Play JPGs.
const ASC = "store/appstore/iphone-6.1";
for (const [i, [name, title, sub, pos]] of PHONE_SHOTS.entries()) {
  await render(phoneHtml(RAW, name, title, sub, { pos, tall: true }), `${ASC}/${n(i)}-${name}.jpg`, {
    width: 1179,
    height: 2556,
  });
}
clearPhone(ASC);
if (process.env.PLAY_PHONE_ONLY) {
  await browser.close();
  process.exit(0);
}
for (const [i, [name, title, sub]] of TABLET_SHOTS.entries()) {
  const raw = `${RAW}/${name}.png`;
  if (!fs.existsSync(raw)) {
    console.log(`  skip tablet ${name} (no raw — finish play-capture.mjs)`);
    continue;
  }
  const html = frameHtml(url(raw), title, sub, { tablet: true });
  const base = name.replace(/-tablet$/, "");
  await render(html, `${ROOT}/tablet-7/${n(i)}-${base}.jpg`, { width: 1080, height: 1920 });
  await render(html, `${ROOT}/tablet-10/${n(i)}-${base}.jpg`, { width: 1080, height: 1920, scale: 4 / 3 });
}
for (const [i, [name, title, sub]] of CHROMEBOOK_SHOTS.entries()) {
  const raw = `${RAW}/${name}.png`;
  if (!fs.existsSync(raw)) {
    console.log(`  skip chromebook ${name.replace(/-desktop$/, "")} (no raw — finish play-capture.mjs)`);
    continue;
  }
  await render(desktopHtml(url(raw), title, sub), `${ROOT}/chromebook/${n(i)}-${name.replace(/-desktop$/, "")}.jpg`, {
    width: 1920,
    height: 1080,
  });
}
if (fs.existsSync(`${RAW}/today.png`) && fs.existsSync(`${RAW}/workout.png`)) {
  const icon = fs.existsSync(`${ROOT}/icon-512.png`) ? `${ROOT}/icon-512.png` : "public/icon.svg";
  await render(featureHtml(url(icon), [url(`${RAW}/today.png`), url(`${RAW}/workout.png`)]), `${ROOT}/feature-graphic.png`, {
    width: 1024,
    height: 500,
  });
}
await browser.close();
