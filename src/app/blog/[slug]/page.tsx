import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticleView, relatedTo } from "@/components/site/ArticleView";
import { SitePage } from "@/components/site/SiteChrome";
import { ARTICLE_BY_SLUG, ARTICLES } from "@/content/articles";
import { pageMeta } from "@/lib/pageMeta";
import { articlesOf } from "@/lib/seo";
import { hasArticleTranslation } from "@/lib/seoAdditions/translations";

export const dynamicParams = false;
export const generateStaticParams = () => articlesOf("blog").map((a) => ({ slug: a.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = ARTICLE_BY_SLUG.get(`blog/${(await params).slug}`);
  if (!a) return {};
  return pageMeta({
    title: a.seoTitle ?? a.title,
    shareTitle: a.title,
    description: a.description,
    path: `/blog/${a.slug}/`,
    ...(hasArticleTranslation(`/blog/${a.slug}/`) ? { translated: true } : {}),
    type: "article",
    published: a.date,
    modified: a.updated ?? a.date,
  });
}

export default async function BlogPost({ params }: Props) {
  const a = ARTICLE_BY_SLUG.get(`blog/${(await params).slug}`);
  if (!a) notFound();
  return (
    <SitePage kind="blog" path={hasArticleTranslation(`/blog/${a.slug}/`) ? `/blog/${a.slug}/` : undefined}>
      <ArticleView a={a} related={relatedTo(a, ARTICLES)} />
    </SitePage>
  );
}
