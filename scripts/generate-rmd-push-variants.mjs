// Appends rmd.<key>.v1 and .v2 for local push wording (all languages) into src/locales/text/rmd.ts.
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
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

const KEYS = [
  "rmd.todayReady",
  "rmd.todayReadyBody",
  "rmd.firstReady",
  "rmd.firstReadyBody",
  "rmd.keepStreak",
  "rmd.streakOne",
  "rmd.streakMany",
  "rmd.missedOne",
  "rmd.missedBody",
  "rmd.ready",
  "rmd.comeback",
  "rmd.winback",
  "rmd.winbackBody",
  "rmd.firstWaiting",
  "rmd.firstWaitingBody",
  "rmd.commitTitle",
  "rmd.commitBody",
  "rmd.planTitle",
  "rmd.planTitleGym",
  "rmd.planBody",
  "rmd.trialEnds",
  "rmd.trialEndsBody",
  "rmd.rehab",
  "rmd.rehabBody",
  "rmd.seasonStart",
  "rmd.seasonStartBody",
  "rmd.seasonFinale",
  "rmd.seasonFinaleBody",
  "rmd.seasonEnding",
  "rmd.seasonEndingBody",
  "rmd.pro1",
  "rmd.pro1.body",
  "rmd.pro2",
  "rmd.pro2.body",
  "rmd.pro3",
  "rmd.pro3.body",
  "rmd.pro4",
  "rmd.pro4.body",
];

const suffix = {
  en: [" Open the app when you’re ready.", " Your plan adjusts when you start."],
  es: [" Abre la app cuando quieras.", " El plan se ajusta al empezar."],
  fr: [" Ouvre l’app quand tu veux.", " Le plan s’ajuste au démarrage."],
  de: [" Öffne die App, wenn es passt.", " Der Plan passt sich beim Start an."],
  it: [" Apri l’app quando vuoi.", " Il piano si adatta quando inizi."],
  ja: [" 準備ができたらアプリを開いてください。", " 始めるとプランが合わせられます。"],
  pt: [" Abre a app quando quiseres.", " O plano ajusta-se ao começar."],
  ko: [" 준비되면 앱을 열어보세요.", " 시작하면 맞춰집니다."],
  pl: [" Otwórz aplikację, gdy będziesz gotowy.", " Plan dopasuje się na starcie."],
  tr: [" Hazır olunca uygulamayı aç.", " Başlayınca plan uyum sağlar."],
};

function alt(base, lang, slot) {
  const b = String(base);
  const s = suffix[lang][slot];
  const end = b.endsWith("。") ? "。" : b.endsWith(".") ? "." : "";
  const core = end ? b.slice(0, -1) : b;
  return `${core}${s}${end}`;
}

const filePath = path.join(src, "locales/text/rmd.ts");
let lines = fs.readFileSync(filePath, "utf8").split("\n");
lines = lines.filter((line) => !/\"rmd\.[^\"]+\.v[12]\"/.test(line));

let text = lines.join("\n");
for (const lang of LANGS) {
  const cat = catalogs[lang] ?? {};
  const enCat = en;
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
    const base = cat[key] ?? enCat[key];
    if (!base || typeof base !== "string") continue;
    blob.push(`  "${key}.v1": ${JSON.stringify(alt(base, lang, 0))},`);
    blob.push(`  "${key}.v2": ${JSON.stringify(alt(base, lang, 1))},`);
  }
  text = text.slice(0, insertAt) + "\n" + blob.join("\n") + text.slice(insertAt);
}
fs.writeFileSync(filePath, text);
console.log("rmd push variants ok");