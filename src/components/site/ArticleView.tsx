// One guide or blog post: title, a call to action right under the intro, the body with its own calls to
// action, related exercises, questions, related reading and the big banner at the end.
import dynamic from "next/dynamic";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { CTA_COPY, readMinutes, type Article, type Block, type CtaTopic } from "@/content/articles";
import type { LocalizedArticle } from "@/content/articleTranslations/types";
import { topicOf, topicPath } from "@/content/blogTopics";
import { articleImages, heroSrc } from "@/lib/articleImages";
import { articleLinkResolver, type LocalizedLink } from "@/lib/articleLinks";
import { BRAND } from "@/lib/brand";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { ogImage } from "@/lib/ogImages";
import { articlePath, MUSCLE_NAME } from "@/lib/seo";
import { APP_PATH, SITE_URL } from "@/lib/site";
import { fill, localPath } from "@/lib/siteLang";
import { siteText } from "@/locales/site";

import { ArticleHero, ImageGroup, placeImages } from "./ArticleImages";
import { Crumbs, CtaBanner, CtaButton, CtaInline, JsonLd, LinkGrid } from "./SiteChrome";

// Loaded only where it's rendered, so other articles don't carry the calculator.
const ReturnWeightCalculator = dynamic(() => import("./ReturnWeightCalculator").then((m) => m.ReturnWeightCalculator));

interface ViewContext {
  local: LocalizedArticle;
  link: (href: string) => LocalizedLink;
}

/** A link's label, followed by a note when it leads to an English-only page. */
function linkLabel(label: string, link: LocalizedLink, ctx?: ViewContext): string {
  return ctx && link.english ? `${label} (${ctx.local.words.inEnglish})` : label;
}

/** [label](/path/) and **bold** inside a line of text. */
export function rich(text: string, ctx?: ViewContext): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) {
      const link = ctx ? ctx.link(m[2]!) : { href: m[2]!, english: false };
      out.push(
        <Link
          key={i++}
          href={link.href}
          {...(link.english ? { hrefLang: "en" } : {})}
          {...(ctx && link.href.startsWith(APP_PATH) ? { prefetch: false } : {})}
          className={`font-medium text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent${link.href.startsWith("https://") ? " [overflow-wrap:anywhere]" : ""}`}
        >
          {linkLabel(m[1], link, ctx)}
        </Link>,
      );
    } else
      out.push(
        <strong key={i++} className="font-semibold text-ink">
          {m[3]}
        </strong>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Every link inside an article's text, for the tests. */
export function linksIn(text: string): string[] {
  return [...text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((m) => m[1]);
}

function ctaFor(topic: CtaTopic, ctx?: ViewContext) {
  const c = CTA_COPY[topic];
  if (!ctx) return c;
  const t = ctx.local.words.cta[topic];
  if (!t) throw new Error(`Missing ${ctx.local.lang} call to action: ${topic}`);
  const link = c.href ? ctx.link(c.href) : undefined;
  return {
    title: t.title,
    body: t.body,
    button: link ? linkLabel(t.button, link, ctx) : t.button,
    href: link?.href,
  };
}

function BlockView({ b, a, n, ctx }: { b: Block; a: Article; n: number; ctx?: ViewContext }) {
  if ("h2" in b) return <h2 className="mt-10 text-2xl font-bold tracking-tight">{b.h2}</h2>;
  if ("p" in b) return <p className="mt-4 leading-relaxed text-muted">{rich(b.p, ctx)}</p>;
  if ("ul" in b)
    return (
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        {b.ul.map((x, i) => (
          <li key={i}>{rich(x, ctx)}</li>
        ))}
      </ul>
    );
  if ("ol" in b)
    return (
      <ol className="mt-4 list-decimal space-y-2 pl-6 leading-relaxed text-muted">
        {b.ol.map((x, i) => (
          <li key={i}>{rich(x, ctx)}</li>
        ))}
      </ol>
    );
  if ("tip" in b)
    return (
      <p className="card mt-6 border-l-4 border-l-accent p-4 leading-relaxed">
        <span className="font-semibold">{ctx ? `${ctx.local.words.tip} ` : "Tip: "}</span>
        <span className="text-muted">{rich(b.tip, ctx)}</span>
      </p>
    );
  if ("cta" in b) {
    const c = ctaFor(b.cta, ctx);
    return (
      <CtaInline
        cta={`${a.kind}-mid${n ? `-${n + 1}` : ""}`}
        title={c.title}
        body={c.body}
        button={c.button}
        href={c.href}
        label={ctx?.local.words.tryApp}
      />
    );
  }
  return (
    <LinkGrid
      items={b.exercises.map((id) => {
        const e = EXERCISE_BY_ID.get(id)!;
        if (!ctx) return { href: `/exercises/${id}/`, title: e.name, meta: e.primary.map((m) => MUSCLE_NAME[m]).join(", ") };
        const link = ctx.link(`/exercises/${id}/`);
        const words = ctx.local.exercises[id];
        return {
          href: link.href,
          title: linkLabel(words?.name ?? e.name, link, ctx),
          meta: words?.muscles ?? e.primary.map((m) => MUSCLE_NAME[m]).join(", "),
        };
      })}
    />
  );
}

const DATE_LOCALE = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  ja: "ja-JP",
  pt: "pt-BR",
  ko: "ko-KR",
  pl: "pl-PL",
  tr: "tr-TR",
} as const;

const longDate = (d: string, lang: keyof typeof DATE_LOCALE = "en") =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString(DATE_LOCALE[lang], { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export function ArticleView({ a, related, local }: { a: Article; related: Article[]; local?: LocalizedArticle }) {
  const lang = local?.lang ?? "en";
  const w = local?.words;
  const ctx: ViewContext | undefined = local ? { local, link: articleLinkResolver(local.lang) } : undefined;
  const target = (href: string, label: string) => {
    const link = ctx ? ctx.link(href) : { href, english: false };
    return { href: link.href, label: linkLabel(label, link, ctx) };
  };
  const url = `${SITE_URL}${localPath(lang, articlePath(a))}`;
  const pictures = local ? local.pictures : articleImages(a);
  const shownPictures = ctx
    ? pictures.map((p) => {
        if (!p.href) return p;
        const link = ctx.link(p.href);
        const caption = link.english ? p.caption.replace(/([.。]?)$/, (end) => ` (${local!.words.inEnglish})${end}`) : p.caption;
        return { ...p, href: link.href, caption };
      })
    : pictures;
  const topic = a.kind === "blog" ? topicOf(a) : undefined;
  const nav = siteText(lang).chrome.nav;
  const section = a.kind === "guide" ? target("/guides/", ctx ? nav.guides : "Guides") : target("/blog/", ctx ? nav.blog : "Blog");
  const top = ctaFor(a.cta, ctx);
  const jsonLd: object[] = [
    {
      "@context": "https://schema.org",
      "@type": a.kind === "guide" ? "Article" : "BlogPosting",
      ...(local ? { inLanguage: lang } : {}),
      headline: a.title,
      description: a.description,
      datePublished: a.date,
      dateModified: a.updated ?? a.date,
      mainEntityOfPage: url,
      url,
      image: [`${SITE_URL}${ogImage(articlePath(a))}`, ...pictures.map((p) => `${SITE_URL}${p.src}`)],
      author: { "@type": "Organization", name: BRAND.name, url: SITE_URL },
      publisher: {
        "@type": "Organization",
        name: BRAND.name,
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` },
      },
    },
  ];
  if (a.faq?.length)
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      ...(local ? { inLanguage: lang } : {}),
      mainEntity: a.faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } })),
    });
  let ctas = 0;
  const [intro, ...rest] = a.body;
  const placed = placeImages(rest, shownPictures);
  return (
    <article>
      <JsonLd data={jsonLd} />
      <Crumbs
        lang={lang}
        items={
          topic
            ? [section, target(topicPath(topic), w?.topics[topic.slug] ?? topic.name), { label: a.title }]
            : [section, { label: a.title }]
        }
      />
      <p className="mt-6 text-sm font-semibold tracking-wide text-accent uppercase">{a.tag}</p>
      <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight md:text-5xl">{a.title}</h1>
      <p className="mt-3 text-sm text-muted">
        <time dateTime={a.date}>{longDate(a.date, lang)}</time>
        {a.updated && a.updated !== a.date ? (
          <>
            {" "}
            · {w ? w.updated : "Updated"} <time dateTime={a.updated}>{longDate(a.updated, lang)}</time>
          </>
        ) : null}{" "}
        · {w ? fill(w.minutes, { n: local!.minutes }) : `${readMinutes(a)} min read`}
      </p>
      <ArticleHero a={a} alt={w ? fill(w.heroAlt, { title: a.title }) : undefined} />
      <div className="max-w-3xl">
        {intro && <BlockView b={intro} a={a} n={0} ctx={ctx} />}
        {/* Call to action at the top: for readers who already know what they want. */}
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-4">
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-semibold">
              {top.title}
              {lang === "ja" ? "。" : "."}
            </span>{" "}
            <span className="text-muted">{w ? w.free : "Free to start, no account needed."}</span>
          </p>
          <CtaButton cta={`${a.kind}-top`} href={top.href}>
            {top.button}
          </CtaButton>
        </div>
        {rest.map((b, i) => {
          const n = "cta" in b ? ctas++ : 0;
          const group = placed.get(i);
          return (
            <Fragment key={i}>
              {!local && a.slug === "getting-back-into-lifting" && "h2" in b && b.h2 === "A plan that eases you in" ? (
                <ReturnWeightCalculator />
              ) : null}
              <BlockView b={b} a={a} n={n} ctx={ctx} />
              {group && <ImageGroup images={group} />}
            </Fragment>
          );
        })}
        {a.faq?.length ? (
          <section className="mt-10">
            <h2 className="text-2xl font-bold tracking-tight">{w ? w.questions : "Questions"}</h2>
            <dl className="mt-4 space-y-5">
              {a.faq.map(([q, ans]) => (
                <div key={q}>
                  <dt className="font-semibold">{q}</dt>
                  <dd className="mt-1 text-muted">{ctx ? rich(ans, ctx) : ans}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
        <p className="mt-10 text-sm text-muted">
          {w ? (
            rich(w.editorial, ctx)
          ) : (
            <>
              How we write and check our articles: <Link href="/editorial-standards/">editorial standards</Link>.
            </>
          )}
        </p>
      </div>
      <CtaBanner cta={`${a.kind}-end`} lang={lang} title={top.title} body={top.body} button={top.button} href={top.href} />
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">{w ? w.keepReading : "Keep reading"}</h2>
          <LinkGrid
            items={related.map((r) => {
              const t = target(articlePath(r), r.title);
              return { href: t.href, title: t.label, body: r.description, meta: r.tag, image: heroSrc(r) };
            })}
          />
        </section>
      )}
    </article>
  );
}

/** Up to three other articles: same tag first, then guides, then the newest. */
export function relatedTo(a: Article, all: Article[]): Article[] {
  const others = all.filter((x) => x !== a);
  const score = (x: Article) => (x.tag === a.tag ? 2 : 0) + (x.kind === "guide" ? 1 : 0);
  return [...others].sort((x, y) => score(y) - score(x) || y.date.localeCompare(x.date) || x.slug.localeCompare(y.slug)).slice(0, 3);
}
