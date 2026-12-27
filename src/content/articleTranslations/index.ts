// Server-only loader for translated articles. Each language is its own module, loaded only when a page needs it.
// Client components must never import this file: pages pass the rendered article to the browser.
import { topicOf } from "@/content/blogTopics";
import { articleImages } from "@/lib/articleImages";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { articlePath } from "@/lib/seo";
import { TRANSLATED_ARTICLES } from "@/lib/seoAdditions/translations";
import { fill } from "@/lib/siteLang";
import { exerciseNames, muscleLabels } from "@/locales/site/fromApp";

import { ARTICLE_BY_SLUG, ARTICLES, readMinutes, type Article } from "../articles";
import { applyArticleFields, articleCtas } from "./fields";
import type { LanguageArticles, LocalizedArticle, TranslationLang } from "./types";

export const TRANSLATION_LANGS: readonly TranslationLang[] = ["es", "fr", "de", "it", "ja", "pt", "ko", "pl", "tr"];

const LOADERS: Record<TranslationLang, () => Promise<{ default: LanguageArticles }>> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  it: () => import("./it"),
  ja: () => import("./ja"),
  pt: () => import("./pt"),
  ko: () => import("./ko"),
  pl: () => import("./pl"),
  tr: () => import("./tr"),
};

export async function loadLanguageArticles(lang: TranslationLang): Promise<LanguageArticles> {
  return (await LOADERS[lang]()).default;
}

export function originalArticle(kind: Article["kind"], slug: string): Article | undefined {
  const a = ARTICLE_BY_SLUG.get(`${kind}/${slug}`);
  return a && TRANSLATED_ARTICLES.some((t) => t.path === articlePath(a)) ? a : undefined;
}

export function translatedSlugs(kind: Article["kind"]): { slug: string }[] {
  const section = kind === "guide" ? "guides" : "blog";
  return TRANSLATED_ARTICLES.filter((t) => t.path.split("/")[1] === section).map((t) => ({ slug: t.path.split("/")[2]! }));
}

/** Three other articles in the same language: same tag first, then guides, then the newest. */
export function translatedRelated(a: Article, lang: TranslationLang, data: LanguageArticles): Article[] {
  const others = ARTICLES.filter(
    (x) => x !== a && TRANSLATED_ARTICLES.some((t) => t.path === articlePath(x)) && data.articles[articlePath(x)],
  );
  const score = (x: Article) => (x.tag === a.tag ? 2 : 0) + (x.kind === "guide" ? 1 : 0);
  return others
    .sort((x, y) => score(y) - score(x) || y.date.localeCompare(x.date) || x.slug.localeCompare(y.slug))
    .slice(0, 3)
    .map((x) => applyArticleFields(x, data.articles[articlePath(x)]!.text));
}

export async function loadTranslatedArticle(
  lang: TranslationLang,
  kind: Article["kind"],
  slug: string,
): Promise<{ original: Article; article: Article; related: Article[]; local: LocalizedArticle } | undefined> {
  const original = originalArticle(kind, slug);
  if (!original) return undefined;
  const data = await loadLanguageArticles(lang);
  const path = articlePath(original);
  const translation = data.articles[path];
  if (!translation) throw new Error(`Missing ${lang} translation for ${path}`);
  const { words } = data;
  const article = applyArticleFields(original, translation.text);
  for (const c of articleCtas(original)) {
    if (!words.cta[c]) throw new Error(`Missing ${lang} call to action ${c} for ${path}`);
  }
  const topic = original.kind === "blog" ? topicOf(original) : undefined;
  if (topic && !words.topics[topic.slug]) throw new Error(`Missing ${lang} topic ${topic.slug} for ${path}`);

  // Pictures are chosen from the English original, so every language shows the same ones in the same places.
  const sourcePictures = articleImages(original);
  const ids = [
    ...new Set([
      ...original.body.flatMap((b) => ("exercises" in b ? b.exercises : [])),
      ...sourcePictures.flatMap((p) => (p.kind === "figure" ? [p.src.split("/").pop()!.replace(".webp", "")] : [])),
    ]),
  ];
  const names = exerciseNames(lang, ids);
  const muscles = muscleLabels(lang);
  const list = new Intl.ListFormat(lang, { style: "long", type: "conjunction" });
  const exercises: LocalizedArticle["exercises"] = {};
  for (const id of ids) {
    const e = EXERCISE_BY_ID.get(id)!;
    exercises[id] = { name: names[id] ?? e.name, muscles: e.primary.map((m) => muscles[m]).join(", ") };
  }
  const pictures = sourcePictures.map((p) => {
    let alt: string;
    let caption: string;
    if (p.kind === "figure") {
      const id = p.src.split("/").pop()!.replace(".webp", "");
      const e = EXERCISE_BY_ID.get(id)!;
      const vars = { name: exercises[id]!.name, muscles: list.format(e.primary.map((m) => muscles[m])) };
      alt = fill(words.figureAlt, vars);
      caption = fill(words.figureCaption, vars);
    } else {
      const id = p.src.split("/").pop()!.replace(".webp", "");
      const s = words.screens[id];
      alt = translation.images?.[`${p.src}.alt`] ?? s?.alt ?? "";
      caption = translation.images?.[`${p.src}.caption`] ?? s?.caption ?? "";
    }
    alt = translation.images?.[`${p.src}.alt`] ?? alt;
    caption = translation.images?.[`${p.src}.caption`] ?? caption;
    if (!alt.trim() || !caption.trim()) throw new Error(`Missing ${lang} picture text for ${path}: ${p.src}`);
    return { ...p, alt, caption };
  });

  return {
    original,
    article,
    related: translatedRelated(original, lang, data),
    local: { lang, words, pictures, minutes: readMinutes(original), exercises },
  };
}
