// /printables/ and each blank template's page (docs/decisions/printable-plans.md).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { printableBySlug, printablePath, PRINTABLES, PRINTABLES_PATH } from "@/content/printables";
import { faqJsonLd } from "@/lib/faqs";
import { pageMeta } from "@/lib/pageMeta";
import { PRINTABLE_CSS, printableHtml } from "@/lib/printableTemplates";
import { SITE_URL } from "@/lib/site";

import { InfoPage, Section } from "./InfoPage";
import { PrintableButton } from "./PrintableButton";
import { CtaBanner, CtaInline, JsonLd, LinkGrid } from "./SiteChrome";

const HUB_TITLE = "Free printable workout logs and fitness templates";
const HUB_DESCRIPTION =
  "Print free blank fitness templates: a weekly workout log, body measurement tracker, client check-in form, personal best tracker and more.";

export const printablesHubMeta = (): Metadata => pageMeta({ title: HUB_TITLE, description: HUB_DESCRIPTION, path: PRINTABLES_PATH });

export const printableParams = () => PRINTABLES.map((p) => ({ template: p.slug }));

export function printableMeta(slug: string): Metadata {
  const p = printableBySlug(slug);
  if (!p) return {};
  return pageMeta({ title: p.title, description: p.description, path: printablePath(p.slug) });
}

const card = (p: (typeof PRINTABLES)[number]) => ({ href: printablePath(p.slug), title: p.name, body: p.summary });

export function PrintablesHub() {
  return (
    <InfoPage
      kind="printables"
      wide
      title="Printable workout logs and fitness templates"
      intro="Free blank sheets for recording your training, tracking changes and checking in with clients. Print them at home or save them as PDFs. No account needed."
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: HUB_TITLE,
          description: HUB_DESCRIPTION,
          url: `${SITE_URL}${PRINTABLES_PATH}`,
          inLanguage: "en",
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: PRINTABLES.length,
            itemListElement: PRINTABLES.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.name,
              url: `${SITE_URL}${printablePath(p.slug)}`,
            })),
          },
        }}
      />
      <Section title="Choose a template" id="templates">
        <LinkGrid items={PRINTABLES.map(card)} />
      </Section>
      <CtaInline
        cta="printables-mid"
        title="Keep your workouts on your phone"
        body="Liftsmith's free workout logger records your sets and reps and starts your rest timer."
      />
      <Section title="Want a workout already filled in?" id="filled-in">
        <p>
          Every one of our <Link href="/programs/">workout programs</Link> has a printable version with the exercises, sets, reps and rest.
          For a single exercise over a month, try a <Link href="/challenges/">30-day challenge</Link> and print its calendar.
        </p>
      </Section>
      <Section title="Printing tips" id="printing">
        <ul>
          <li>Each template fits on one page of Letter or A4 paper, printed in portrait orientation.</li>
          <li>To keep a digital copy, choose Save as PDF in the print window.</li>
          <li>Print several copies at once and keep them in a folder to build a record over time.</li>
        </ul>
      </Section>
      <CtaBanner
        cta="printables-end"
        title="Log your next workout in Liftsmith"
        body="Record your sets, see your progress and get a plan for the equipment you have."
      />
    </InfoPage>
  );
}

export function PrintableView({ slug }: { slug: string }) {
  const p = printableBySlug(slug);
  if (!p) notFound();
  const path = printablePath(p.slug);
  return (
    <InfoPage kind="printables" wide title={p.title} intro={p.intro} crumbs={[{ href: PRINTABLES_PATH, label: "Printable templates" }]}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: p.title,
            description: p.description,
            url: `${SITE_URL}${path}`,
            inLanguage: "en",
            isAccessibleForFree: true,
            datePublished: "2026-12-27",
          },
          faqJsonLd(p.faq),
        ]}
      />
      <Section title="Preview and print" id="preview">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <PrintableButton />
          <p className="text-sm text-muted">Free, one page. Prints on Letter or A4 paper.</p>
        </div>
        <noscript>
          <p className="text-sm text-muted">Use your browser&apos;s Print command to print this template.</p>
        </noscript>
        <style>{PRINTABLE_CSS}</style>
        <div className="pt-desk mt-2" dangerouslySetInnerHTML={{ __html: printableHtml(p) }} />
        {p.blocks.some((b) => b.kind === "table") && (
          <p className="text-sm text-muted min-[761px]:hidden print:hidden">Scroll the preview sideways to see every column.</p>
        )}
      </Section>

      <Section title="How to use this template" id="how-to-use">
        <ol className="grid gap-4 sm:grid-cols-2">
          {p.steps.map((s, i) => (
            <li key={s.title} className="card p-5">
              <p className="display text-xl text-accent" aria-hidden>
                {i + 1}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={p.example.title} id="example">
        <p>{p.example.body}</p>
      </Section>

      <CtaInline
        cta="printable-mid"
        title={p.slug === "personal-trainer-client-check-in" ? "Coach your clients in Liftsmith" : "Track your training in Liftsmith"}
        body={
          p.slug === "personal-trainer-client-check-in"
            ? "Coaching in Liftsmith is part of Pro. Your clients can join and log their workouts for free."
            : "The free workout logger keeps every set, so you can look back at any session without carrying paper."
        }
        {...(p.slug === "personal-trainer-client-check-in" ? { href: "/app/#/trainer", button: "Open coaching" } : {})}
      />

      <Section title="Tips for keeping a useful record" id="tips">
        <ul>
          {p.tips.map((t) => (
            <li key={t.title}>
              <strong>{t.title}.</strong> {t.body}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Related guides and tools" id="related">
        <LinkGrid items={p.related} />
      </Section>

      <Section title="Questions" id="faq">
        <div className="space-y-3">
          {p.faq.map((f) => (
            <div key={f.q} className="card p-5">
              <h3 className="text-lg font-semibold">{f.q}</h3>
              <p className="mt-1.5 text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="More printable templates" id="more">
        <LinkGrid items={PRINTABLES.filter((x) => x.slug !== p.slug).map(card)} />
      </Section>

      <CtaBanner
        cta="printable-end"
        title="Log your next workout in Liftsmith"
        body="Record your sets, see your progress and get a plan for the equipment you have."
      />
    </InfoPage>
  );
}
