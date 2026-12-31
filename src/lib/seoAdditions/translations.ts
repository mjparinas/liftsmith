// Public pages added on 2026-12-27 (translations). Keep this module free of imports that reach src/lib/seo.ts.
// Only the list of translated articles lives here; their text is loaded on the server by src/content/articleTranslations.
import { languageAlternates, localPath, SITE_LANGS } from "../siteLang";

export interface AddedRoute {
  path: string;
  priority: number;
  date?: string;
  languages?: Record<string, string>;
}

/** English paths of the articles translated into every other site language. Dates match the English articles. */
export const TRANSLATED_ARTICLES: readonly { path: string; date: string }[] = [
  { path: "/blog/beginner-gym-workout-plan/", date: "2026-11-09" },
  { path: "/blog/30-minute-strength-workout/", date: "2026-11-09" },
  { path: "/blog/home-gym-dumbbell-workout/", date: "2026-11-09" },
  { path: "/blog/no-equipment-strength-workout/", date: "2026-11-09" },
  { path: "/guides/progressive-overload/", date: "2026-11-09" },
];

const PATHS = new Set(TRANSLATED_ARTICLES.map((a) => a.path));

export const hasArticleTranslation = (path: string): boolean => PATHS.has(path);

export function routes(): AddedRoute[] {
  return TRANSLATED_ARTICLES.flatMap(({ path, date }) => {
    const languages = languageAlternates(path);
    const priority = path.startsWith("/guides/") ? 0.7 : 0.6;
    return SITE_LANGS.map((lang) => ({ path: localPath(lang, path), priority, date, languages }));
  });
}

/** Each translated article shares its English article's preview card. */
export function og(path: string): string | undefined {
  for (const a of TRANSLATED_ARTICLES) {
    for (const lang of SITE_LANGS) {
      if (lang !== "en" && path === localPath(lang, a.path)) return `articles/${a.path.split("/")[2]}.jpg`;
    }
  }
  return undefined;
}
