// Writes src/locales/text/pushExtras.ts — title/body variants for remote pushes (all ten languages).
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "src");
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) specifier = pathToFileURL(path.join(src, specifier.slice(2))).href;
    return next(specifier, context);
  },
});

const { en, es, fr, de, it, ja, pt, ko, pl, tr } = await import(pathToFileURL(path.join(src, "locales/text/push.ts")).href);

const LANGS = ["en", "es", "fr", "de", "it", "ja", "pt", "ko", "pl", "tr"];
const catalogs = { en, es, fr, de, it, ja, pt, ko, pl, tr };

const skip = new Set(["push.channel", "push.someone"]);
const baseKeys = Object.keys(en).filter((k) => k.startsWith("push.") && !skip.has(k) && !k.includes(".title") && !k.includes(".v"));

const catTitles = {
  en: {
    friends: ["Friends", "From Friends", "Friends activity"],
    coaching: ["Coaching", "From your coach", "Client update"],
    gym: ["Your gym", "Gym update", "From your gym"],
    club: ["Club", "From your club", "Crew"],
    community: ["Community", "Roadmap", "Liftsmith community"],
    pro: ["Liftsmith", "Pro reward", "Good news"],
  },
  es: {
    friends: ["Amigos", "De Amigos", "Actividad"],
    coaching: ["Entrenador", "De tu entrenador", "Cliente"],
    gym: ["Tu gimnasio", "Del gimnasio", "Gimnasio"],
    club: ["Club", "De tu club", "Grupo"],
    community: ["Comunidad", "Hoja de ruta", "Comunidad"],
    pro: ["Liftsmith", "Pro", "Buenas noticias"],
  },
  fr: {
    friends: ["Amis", "D’amis", "Activité"],
    coaching: ["Coaching", "De votre coach", "Client"],
    gym: ["Salle", "De la salle", "Gym"],
    club: ["Club", "Du club", "Groupe"],
    community: ["Communauté", "Feuille de route", "Communauté"],
    pro: ["Liftsmith", "Pro", "Bonne nouvelle"],
  },
  de: {
    friends: ["Freunde", "Von Freunden", "Aktivität"],
    coaching: ["Coaching", "Vom Coach", "Kunde"],
    gym: ["Studio", "Vom Studio", "Gym"],
    club: ["Club", "Vom Club", "Crew"],
    community: ["Community", "Roadmap", "Community"],
    pro: ["Liftsmith", "Pro", "Gute Nachricht"],
  },
  it: {
    friends: ["Amici", "Da amici", "Attività"],
    coaching: ["Coaching", "Dal coach", "Cliente"],
    gym: ["Palestra", "Dalla palestra", "Gym"],
    club: ["Club", "Dal club", "Gruppo"],
    community: ["Community", "Roadmap", "Community"],
    pro: ["Liftsmith", "Pro", "Buone notizie"],
  },
  ja: {
    friends: ["フレンド", "フレンドから", "アクティビティ"],
    coaching: ["コーチング", "コーチから", "クライアント"],
    gym: ["ジム", "ジムから", "ジム"],
    club: ["クラブ", "クラブから", "クルー"],
    community: ["コミュニティ", "ロードマップ", "コミュニティ"],
    pro: ["Liftsmith", "Pro", "お知らせ"],
  },
  pt: {
    friends: ["Amigos", "Dos amigos", "Atividade"],
    coaching: ["Treino", "Do treinador", "Cliente"],
    gym: ["Ginásio", "Do ginásio", "Gym"],
    club: ["Clube", "Do clube", "Grupo"],
    community: ["Comunidade", "Roteiro", "Comunidade"],
    pro: ["Liftsmith", "Pro", "Boas notícias"],
  },
  ko: {
    friends: ["친구", "친구 알림", "활동"],
    coaching: ["코칭", "코치", "클라이언트"],
    gym: ["체육관", "체육관 소식", "Gym"],
    club: ["클럽", "클럽 소식", "크루"],
    community: ["커뮤니티", "로드맵", "커뮤니티"],
    pro: ["Liftsmith", "Pro", "소식"],
  },
  pl: {
    friends: ["Znajomi", "Od znajomych", "Aktywność"],
    coaching: ["Coaching", "Od trenera", "Klient"],
    gym: ["Siłownia", "Z siłowni", "Gym"],
    club: ["Klub", "Z klubu", "Ekipa"],
    community: ["Społeczność", "Plan", "Społeczność"],
    pro: ["Liftsmith", "Pro", "Nowość"],
  },
  tr: {
    friends: ["Arkadaşlar", "Arkadaşlardan", "Etkinlik"],
    coaching: ["Koçluk", "Koçundan", "Danışan"],
    gym: ["Spor salonu", "Salondan", "Gym"],
    club: ["Kulüp", "Kulüpten", "Ekip"],
    community: ["Topluluk", "Yol haritası", "Topluluk"],
    pro: ["Liftsmith", "Pro", "Haber"],
  },
};

function cat(key) {
  const k = key.replace("push.", "");
  if (["gymNews", "gymIssue", "gymTrainer"].includes(k)) return "gym";
  if (k.startsWith("coach") || k === "teamInvite") return "coaching";
  if (k.startsWith("club") || k.startsWith("crew")) return "club";
  if (k.startsWith("community")) return "community";
  if (k.startsWith("referral")) return "pro";
  return "friends";
}

function altBodies(lang, base) {
  const b = String(base);
  const suffix = {
    en: " Open the app to see it.",
    es: " Ábrelo en la app.",
    fr: " Ouvre l’app.",
    de: " In der App öffnen.",
    it: " Apri nell’app.",
    ja: " アプリで開いてください。",
    pt: " Abre no app.",
    ko: " 앱에서 열어보세요.",
    pl: " Otwórz w aplikacji.",
    tr: " Uygulamada aç.",
  }[lang];
  const v1 = b.endsWith(".") || b.endsWith("。") ? `${b.slice(0, -1)}${suffix}` : `${b}${suffix}`;
  return [v1, b];
}

const extras = {};
for (const lang of LANGS) {
  const titles = catTitles[lang];
  extras[lang] = {};
  for (const [catKey, triple] of Object.entries(titles)) {
    extras[lang][`push.title.${catKey}`] = triple[0];
    extras[lang][`push.title.${catKey}.1`] = triple[1];
    extras[lang][`push.title.${catKey}.2`] = triple[2];
  }
  for (const key of baseKeys) {
    const base = catalogs[lang][key] ?? en[key];
    const [v1, v2] = altBodies(lang, base);
    extras[lang][`${key}.v0`] = String(base);
    extras[lang][`${key}.v1`] = v1;
    extras[lang][`${key}.v2`] = v2;
    const c = cat(key);
    const t = titles[c];
    extras[lang][`${key}.title0`] = t[0];
    extras[lang][`${key}.title1`] = t[1];
    extras[lang][`${key}.title2`] = t[2];
  }
}

const exportName = (lang) => (lang === "en" ? "pushExtrasEn" : `pushExtras${lang[0].toUpperCase()}${lang.slice(1)}`);
let out = "// Generated by scripts/generate-push-extras.mjs — push title/body variants (all languages).\n";
for (const lang of LANGS) {
  out += `export const ${exportName(lang)} = ${JSON.stringify(extras[lang], null, 2)} as const;\n\n`;
}
fs.writeFileSync(path.join(src, "locales/text/pushExtras.ts"), out);
console.log(`push extras: ${baseKeys.length} kinds × ${LANGS.length} languages`);