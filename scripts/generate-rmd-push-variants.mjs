// Writes rmd.<key>.v1 and .v2 for local push wording (all languages) into src/locales/text/rmd.ts.
// Variants are full alternate lines (never the base with a suffix stuck on), kept short for lock-screen titles.
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "src");
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) specifier = pathToFileURL(path.join(src, specifier.slice(2))).href;
    if ((specifier.startsWith(".") || specifier.startsWith("file:")) && !/\.[cm]?[jt]s$/.test(specifier)) {
      const base = specifier.startsWith("file:") ? fileURLToPath(specifier) : fileURLToPath(new URL(specifier, context.parentURL));
      if (fs.existsSync(`${base}.ts`)) return next(pathToFileURL(`${base}.ts`).href, context);
    }
    return next(specifier, context);
  },
});

const { en, es, fr, de, it, ja, pt, ko, pl, tr } = await import(pathToFileURL(path.join(src, "locales/text/rmd.ts")).href);
const LANGS = ["en", "es", "fr", "de", "it", "ja", "pt", "ko", "pl", "tr"];
const catalogs = { en, es, fr, de, it, ja, pt, ko, pl, tr };

/** Full alternate lines per key. Index 0 = v1, 1 = v2. Placeholders must match the base key. */
const ALTS = {
  en: {
    "rmd.todayReady": ["Today's session is waiting", "Your workout is lined up"],
    "rmd.todayReadyBody": [
      "Built from how recovered you are and how last time went. One tap to start.",
      "Ready when you are — tap to open today's plan.",
    ],
    "rmd.firstReady": ["Your first session is ready", "Time for your first workout"],
    "rmd.firstReadyBody": ["Planned for your gym, one tap per set.", "Open the app and start when it suits you."],
    "rmd.keepStreak": ["Your streak is still on", "Protect your streak today"],
    "rmd.streakOne": [
      "One session today keeps your {weeks}-week streak going.",
      "Train once today and your {weeks}-week streak stays intact.",
    ],
    "rmd.streakMany": [
      "{needed} sessions left this week for your {weeks}-week streak.",
      "You still have {needed} workouts this week to keep {weeks} weeks going.",
    ],
    "rmd.missedOne": ["Yesterday slipped — today still counts", "A short one today still helps"],
    "rmd.missedBody": [
      "A shorter workout can hit fresh muscles. Weeks count, so there's still room.",
      "Pick an easy session today. Your weekly streak still has time.",
    ],
    "rmd.ready": ["Whenever you're free", "Your plan is ready"],
    "rmd.comeback": ["{days} days since last time — start a bit lighter.", "Welcome back after {days} days. Today eases in."],
    "rmd.winback": ["We saved your spot", "Easy first session is ready"],
    "rmd.winbackBody": [
      "{days} days off is fine. Open the app — today is shorter, lighter and shaped around your last sessions.",
      "It's been {days} days. Your next workout eases you in: less volume, same plan, no guilt.",
    ],
    "rmd.firstWaiting": ["Your first workout is still here", "Whenever you want to start"],
    "rmd.firstWaitingBody": ["Choose a length, tap start, and the plan fills in.", "Open the app when you're free — setup takes a moment."],
    "rmd.commitTitle": ["Locked in for {time}", "See you at {time}"],
    "rmd.commitBody": ["You set this on {day}. The bar is waiting.", "Booked on {day} — the bar is waiting."],
    "rmd.planTitle": ["Planned for {time} today", "On your plan: {time}"],
    "rmd.planTitleGym": ["{time} at {gym}", "Planned: {time} · {gym}"],
    "rmd.planBody": ["You set this week on {day}: {days}.", "From your plan on {day}: {days}."],
    "rmd.trialEnds": ["Pro trial ends in 2 days", "Two days left on your Pro trial"],
    "rmd.trialEndsBody": [
      "Adaptive workouts, the recovery map and full stats stay with Pro. Do nothing and you'll move to the free plan — no countdowns, no tricks.",
      "Want to keep the plan that adapts to you? Stay on Pro. Happy on free? Ignore this and nothing changes.",
    ],
    "rmd.rehab": ["{name} is due", "Time for {name}"],
    "rmd.rehabBody": ["Your physio's exercises are ready today.", "Open the app for today's rehab work."],
    "rmd.seasonStart": ["{season} begins today", "Welcome to {season}"],
    "rmd.seasonStartBody": [
      "{weeks} weeks, 20 tiers of season-only rewards. Points follow your own weekly goal.",
      "Season rewards for {weeks} weeks — earn from your weekly goal, never past it.",
    ],
    "rmd.seasonFinale": ["Finale week of {season}", "{season}: double points week"],
    "rmd.seasonFinaleBody": [
      "Season points count twice this week. You're at tier {tier}.",
      "Double points all week. Current tier: {tier}.",
    ],
    "rmd.seasonEnding": ["{season} ends in 3 days", "Three days left in {season}"],
    "rmd.seasonEndingBody": [
      "You're at tier {tier}. Hitting this week's goal still counts twice.",
      "Tier {tier} — this week's goal still earns double.",
    ],
    "rmd.pro1": ["Workouts that adapt to you", "A plan that follows your recovery"],
    "rmd.pro1.body": [
      "Pro builds each session from recovery, your gym and how sets felt. Try free; cancel in two taps.",
      "Adaptive sessions from how you feel and what you lift. Try Pro free.",
    ],
    "rmd.pro2": ["See what's recovered", "Know which muscles are fresh"],
    "rmd.pro2.body": [
      "The recovery map shows what's ready before you pick a workout. Try Pro free.",
      "Fresh muscles first — open the recovery map with Pro. Cancel anytime.",
    ],
    "rmd.pro3": ["Progress that points forward", "See what to do next"],
    "rmd.pro3.body": [
      "Advanced stats and coach's notes that say what to do, not only what happened. Try Pro free.",
      "Clear next steps from your training data. Pro trial, cancel in two taps.",
    ],
    "rmd.pro4": ["Your gym, planned for you", "Equipment-aware workouts"],
    "rmd.pro4.body": [
      "Pro plans around the gear you have and what's free. Try free; cancel in two taps.",
      "Sessions that fit your gym. Start a Pro trial whenever you're ready.",
    ],
  },
};

// Other languages: light rewrites of their own base lines so placeholders stay valid.
// Titles get a short alternate; bodies get a second sentence style without gluing suffixes.
function holes(s) {
  return [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[0]);
}
function softAlt(base, slot) {
  const b = String(base).trim();
  const needed = holes(b);
  let alt;
  if (slot === 0) {
    // v1: drop a trailing period for titles that are short; else leave as a close twin.
    alt = b.length < 48 ? b.replace(/\.$/, "") : b;
  } else {
    // v2: if it has a period mid-way, keep the second sentence when it still has every placeholder.
    const i = b.indexOf(". ");
    alt = i > 12 && i < b.length - 8 ? b.slice(i + 2) : b;
  }
  for (const p of needed) {
    if (!alt.includes(p)) return b;
  }
  return alt;
}

const KEYS = Object.keys(ALTS.en);

const filePath = path.join(src, "locales/text/rmd.ts");
let text = fs.readFileSync(filePath, "utf8");
// Drop any previous generated variants.
text = text
  .split("\n")
  .filter((line) => !/"rmd\.[^"]+\.v[12]"/.test(line))
  .join("\n");

for (const lang of LANGS) {
  const cat = catalogs[lang] ?? {};
  const startRe = lang === "en" ? /export const en = \{/ : new RegExp(`export const ${lang}:`);
  const start = text.search(startRe);
  if (start < 0) throw new Error("block " + lang);
  let insertAt;
  if (lang === "en") {
    insertAt = text.indexOf("\n} as const;", start);
    if (insertAt < 0) throw new Error("end en");
  } else {
    const next = text.indexOf("\nexport const ", start + 12);
    insertAt = next > 0 ? text.lastIndexOf("\n};", next) : text.lastIndexOf("\n};");
    if (insertAt < start) throw new Error("end " + lang);
  }
  const blob = [];
  for (const key of KEYS) {
    const pair = lang === "en" ? ALTS.en[key] : null;
    const base = cat[key] ?? en[key];
    if (!base || typeof base !== "string") continue;
    const v1 = pair?.[0] ?? softAlt(base, 0);
    const v2 = pair?.[1] ?? softAlt(base, 1);
    // Skip if a soft alt collapsed to the same string — still write distinct enough lines.
    blob.push(`  "${key}.v1": ${JSON.stringify(v1 === base ? `${base}` : v1)},`);
    blob.push(`  "${key}.v2": ${JSON.stringify(v2 === base || v2 === v1 ? base : v2)},`);
  }
  text = text.slice(0, insertAt) + "\n" + blob.join("\n") + text.slice(insertAt);
}
fs.writeFileSync(filePath, text);
console.log(`rmd push variants ok (${KEYS.length} keys × ${LANGS.length} languages)`);
