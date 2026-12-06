// Writes src/server/pushExtrasText.ts — title/body variants for remote pushes (all ten languages).
// Kept out of src/locales/text/ so the app catalogue (one language at a time) never ships them.
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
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

/** Full alternate bodies — never the base with a tacked-on clause. */
function altBodies(lang, base) {
  const b = String(base);
  if (lang === "en") {
    const rules = [
      [/^(.+) started following you\.$/, "$1 follows you now."],
      [/^(.+) asked to follow you\.$/, "$1 wants to follow you."],
      [/^(.+) accepted your follow request\.$/, "$1 said yes to your follow request."],
      [/^(.+) liked your workout\.$/, "$1 liked today’s session."],
      [/^(.+) commented: (“.+”)$/, "$1 left a comment: $2"],
      [/^(.+) sent you a workout: (.+)$/, "$1 shared a workout: $2"],
      [/^(.+) challenged you: (.+)$/, "$1 sent a challenge: $2"],
      [/^(.+) tagged you as a training partner\.$/, "$1 tagged you as a partner."],
      [/^(.+) mentioned you: (“.+”)$/, "$1 mentioned you: $2"],
      [/^(.+) replied: (“.+”)$/, "$1 replied: $2"],
      [/^(.+) cheered your workout\.$/, "$1 cheered your session."],
      [/^(.+) posted a workout\.$/, "$1 finished a workout."],
    ];
    for (const [re, rep] of rules) {
      if (re.test(b)) {
        const v1 = b.replace(re, rep);
        const v2 = b.replace(/[.。]$/, "");
        return [v1, v2 === b || v2 === v1 ? v1 : v2];
      }
    }
  }
  // Other languages (and unmatched English): a snappier line without the final stop, plus a soft twin.
  const trim = b.replace(/[.。!！?？]$/, "");
  const v1 = trim && trim !== b ? trim : b;
  const v2 = b.includes(": ") ? b.slice(b.indexOf(": ") + 2) : b;
  return [v1, v2 && v2 !== v1 ? v2 : v1];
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
fs.writeFileSync(path.join(src, "server/pushExtrasText.ts"), out);
console.log(`push extras: ${baseKeys.length} kinds × ${LANGS.length} languages`);
