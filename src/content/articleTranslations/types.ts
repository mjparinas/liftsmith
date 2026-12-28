import type { CtaTopic } from "@/content/articles";
import type { ArticleImage } from "@/lib/articleImages";
import type { SiteLang } from "@/lib/siteLang";

export type TranslationLang = Exclude<SiteLang, "en">;

export interface ArticleTranslation {
  /** Fingerprint of the English article when it was translated; the tests fail when the English text changes. */
  source: string;
  /** Every readable field of the article, keyed as in `articleFields()`. */
  text: Record<string, string>;
  /** Overrides for a picture's alt text or caption, keyed `<image src>.alt` or `<image src>.caption`. */
  images?: Record<string, string>;
}

export interface ArticleWords {
  tip: string;
  updated: string;
  minutes: string;
  free: string;
  questions: string;
  editorial: string;
  keepReading: string;
  inEnglish: string;
  tryApp: string;
  heroAlt: string;
  figureAlt: string;
  figureCaption: string;
  homeArticles: string;
  topics: Record<string, string>;
  cta: Partial<Record<CtaTopic, { title: string; body: string; button: string }>>;
  screens: Record<string, { alt: string; caption: string }>;
}

export interface LanguageArticles {
  words: ArticleWords;
  articles: Record<string, ArticleTranslation>;
}

export interface LocalizedArticle {
  lang: TranslationLang;
  words: ArticleWords;
  pictures: ArticleImage[];
  minutes: number;
  exercises: Record<string, { name: string; muscles: string }>;
}
