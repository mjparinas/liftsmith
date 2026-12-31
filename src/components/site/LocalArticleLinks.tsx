// Links from a translated home page to the articles available in that language.
import Link from "next/link";

import { loadLanguageArticles } from "@/content/articleTranslations";
import { TRANSLATED_ARTICLES } from "@/lib/seoAdditions/translations";
import { localPath, type SiteLang } from "@/lib/siteLang";

export interface LocalArticleList {
  label: string;
  items: { href: string; title: string }[];
}

export async function localArticleList(lang: Exclude<SiteLang, "en">): Promise<LocalArticleList> {
  const data = await loadLanguageArticles(lang);
  return {
    label: data.words.homeArticles,
    items: TRANSLATED_ARTICLES.flatMap(({ path }) => {
      const t = data.articles[path];
      return t ? [{ href: localPath(lang, path), title: t.text.title! }] : [];
    }),
  };
}

export function LocalArticleLinks({ list }: { list: LocalArticleList }) {
  if (!list.items.length) return null;
  return (
    <nav aria-label={list.label} className="mt-8">
      <h3 className="text-lg font-semibold">{list.label}</h3>
      <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {list.items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="inline-flex min-h-11 items-center text-accent underline-offset-4 hover:underline">
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
