// A translated blog post or guide (/<lang>/blog/<slug>/, /<lang>/guides/<slug>/), shared by every language's routes.
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { Article } from "@/content/articles";
import { loadTranslatedArticle, translatedSlugs } from "@/content/articleTranslations";
import type { TranslationLang } from "@/content/articleTranslations/types";
import { pageMeta } from "@/lib/pageMeta";
import { articlePath } from "@/lib/seo";

import { ArticleView } from "./ArticleView";
import { SitePage } from "./SiteChrome";

type Props = { params: Promise<{ slug: string }> };

export function localArticleRoute(lang: TranslationLang, kind: Article["kind"]) {
  async function generateMetadata({ params }: Props): Promise<Metadata> {
    const loaded = await loadTranslatedArticle(lang, kind, (await params).slug);
    if (!loaded) return {};
    const a = loaded.article;
    return pageMeta({
      title: a.seoTitle ?? a.title,
      ...(kind === "blog" ? { shareTitle: a.title } : {}),
      description: a.description,
      path: articlePath(a),
      lang,
      type: "article",
      published: a.date,
      modified: a.updated ?? a.date,
    });
  }

  async function Page({ params }: Props) {
    const loaded = await loadTranslatedArticle(lang, kind, (await params).slug);
    if (!loaded) notFound();
    return (
      <SitePage kind={kind} lang={lang} path={articlePath(loaded.article)}>
        <ArticleView a={loaded.article} related={loaded.related} local={loaded.local} />
      </SitePage>
    );
  }

  return { generateStaticParams: () => translatedSlugs(kind), generateMetadata, Page };
}
