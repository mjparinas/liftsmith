import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticleView, relatedTo } from "@/components/site/ArticleView";
import { SitePage } from "@/components/site/SiteChrome";
import { ARTICLE_BY_SLUG, ARTICLES } from "@/content/articles";
import { pageMeta } from "@/lib/pageMeta";
import { articlesOf } from "@/lib/seo";
import { hasArticleTranslation } from "@/lib/seoAdditions/translations";

export const dynamicParams = false;
export const generateStaticParams = () => articlesOf("guide").map((a) => ({ slug: a.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = ARTICLE_BY_SLUG.get(`guide/${(await params).slug}`);
  if (!a) return {};
  return pageMeta({
    title: a.title,
    description: a.description,
    path: `/guides/${a.slug}/`,
    ...(hasArticleTranslation(`/guides/${a.slug}/`) ? { translated: true } : {}),
    type: "article",
    published: a.date,
    modified: a.updated ?? a.date,
  });
}

export default async function GuidePage({ params }: Props) {
  const a = ARTICLE_BY_SLUG.get(`guide/${(await params).slug}`);
  if (!a) notFound();
  return (
    <SitePage kind="guide" path={hasArticleTranslation(`/guides/${a.slug}/`) ? `/guides/${a.slug}/` : undefined}>
      <ArticleView a={a} related={relatedTo(a, ARTICLES)} />
    </SitePage>
  );
}
