// The public stretching and mobility library: /stretches/, each stretch, body-area collections and warm-up routines,
// in every site language. Server only (docs/decisions/stretching.md "Public stretching library").
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { Crumbs, CtaBanner, CtaInline, JsonLd, LinkGrid, SitePage } from "@/components/site/SiteChrome";
import { StretchDemo } from "@/components/site/StretchDemo";
import { ARTICLES } from "@/content/articles";
import { LOCAL_GUIDES } from "@/content/exerciseGuides/i18n";
import { bestFor } from "@/lib/bestFor";
import { BRAND } from "@/lib/brand";
import { stretchMotion, stretchView } from "@/lib/demo/stretchMotions";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { stretchFaultIds } from "@/lib/formFaults";
import type { Message } from "@/lib/i18n";
import { ogImage } from "@/lib/ogImages";
import { pageMeta } from "@/lib/pageMeta";
import { muscleSlug } from "@/lib/seo";
import { APP_PATH, SITE_URL } from "@/lib/site";
import { fill, localPath, type SiteLang } from "@/lib/siteLang";
import { demoId, routineSeconds, stretch, STRETCHES, stretchSeconds, type Stretch } from "@/lib/stretches";
import {
  allStretchPages,
  collectionsOf,
  collectionStretches,
  findStretchPage,
  publicStretchPath,
  relatedStretches,
  STRETCH_COLLECTIONS,
  STRETCH_GUIDES,
  STRETCH_INDEX,
  STRETCH_STILLS,
  stretchPath,
  WARMUP_ROUTINES,
  type StretchCollection,
  type WarmupRoutine,
} from "@/lib/stretchLibrary";
import type { Equipment, Muscle } from "@/lib/types";
import { WEB_TWIN } from "@/lib/webTwins";
import { demoWords, equipmentLabels, exerciseNames, faultWords, muscleLabels } from "@/locales/site/fromApp";
import { MUSCLE_TEXT } from "@/locales/site/muscle";
import { STRETCH_TEXT } from "@/locales/site/stretches";
import * as phase from "@/locales/text/phase";
import * as str from "@/locales/text/str";
import * as warm from "@/locales/text/warm";

type Catalogue = { en: Record<string, Message> } & Partial<Record<SiteLang, Partial<Record<string, Message>>>>;

/** One line of the app's own catalogues in a language (English where a line is missing). */
export function appLine(lang: SiteLang, key: string): string {
  const cat: Catalogue = key.startsWith("warm.") ? warm : str;
  const m = cat[lang]?.[key] ?? cat.en[key];
  return typeof m === "string" ? m : (m?.other ?? "");
}

const H1 = "mt-3 text-3xl font-extrabold tracking-tight md:text-5xl";
const H2 = "text-2xl font-bold tracking-tight";
const TEXT_LINK = "text-accent underline underline-offset-2";
const CHIP = "press inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm hover:border-accent/60";
const APP_LIBRARY = `${APP_PATH}#/stretch`;

function context(lang: SiteLang) {
  const t = STRETCH_TEXT[lang];
  const muscles = muscleLabels(lang);
  const gear = equipmentLabels(lang);
  const join = (items: string[]) => new Intl.ListFormat(lang, { type: "conjunction" }).format(items);
  const name = (s: Stretch) => appLine(lang, s.textKey);
  const how = (s: Stretch) => appLine(lang, `${s.textKey}.how`);
  const dose = (s: Stretch) =>
    fill(appLine(lang, s.reps ? (s.eachSide ? "str.repsEach" : "str.reps") : s.eachSide ? "str.secsEach" : "str.secs"), {
      n: s.reps ?? s.seconds,
    });
  const muscleText = (ms: readonly Muscle[]) => (ms.length ? join(ms.map((m) => muscles[m])) : t.wholeBody);
  const equipment = (s: Stretch) => {
    const setup = STRETCH_GUIDES[s.id]?.setup;
    const items = [...(s.needs ?? []).map((e: Equipment) => gear[e]), ...(setup ? [t.setup[setup]] : [])];
    return items.length ? join(items) : t.noEquipment;
  };
  const href = (path: string) => localPath(lang, path);
  const sHref = (s: Stretch) => href(publicStretchPath(s.id));
  const card = (s: Stretch, body = true) => ({
    href: sHref(s),
    title: name(s),
    meta: `${dose(s)} · ${s.kind === "warm" ? t.warmKind : t.coolKind}`,
    ...(body ? { body: how(s) } : {}),
  });
  const minutes = (list: readonly Stretch[]) => Math.max(1, Math.round(routineSeconds(list) / 60));
  const liftHref = (id: string) => {
    const real = WEB_TWIN[id] ?? id;
    return lang !== "en" && LOCAL_GUIDES[lang][real] ? localPath(lang, `/exercises/${real}/`) : `/exercises/${real}/`;
  };
  const liftCard = (id: string) => {
    const e = EXERCISE_BY_ID.get(WEB_TWIN[id] ?? id)!;
    const n = lang === "en" ? e.name : (exerciseNames(lang, [e.id])[e.id] ?? e.name);
    const path = liftHref(e.id);
    return {
      href: path,
      title: n,
      ...(lang !== "en" && !path.startsWith(`/${lang}/`) ? { meta: t.english } : {}),
    };
  };
  return { t, muscles, join, name, how, dose, muscleText, equipment, href, sHref, card, minutes, liftCard };
}

type Ctx = ReturnType<typeof context>;

const pick = (candidates: string[], min: number, max: number) =>
  candidates.find((c) => c.length >= min && c.length <= max) ?? candidates[candidates.length - 1]!;

const routineList = (r: WarmupRoutine) => r.stretches.map((id) => stretch(id)!);

export const stretchParams = () => allStretchPages().map((p) => ({ slug: p.slug }));

function meta(lang: SiteLang, path: string, title: string, description: string): Metadata {
  return pageMeta({ title, description, path, ...(lang === "en" ? { translated: true } : { lang }) });
}

export function stretchIndexMeta(lang: SiteLang): Metadata {
  const t = STRETCH_TEXT[lang];
  return meta(lang, STRETCH_INDEX, t.indexTitle, pick([fill(t.indexDesc, { n: STRETCHES.length }), t.descOneFallback], 70, 160));
}

export function stretchMeta(lang: SiteLang, slug: string): Metadata {
  const p = findStretchPage(slug);
  if (!p) return {};
  const c = context(lang);
  const { t } = c;
  const path = stretchPath(slug);
  if (p.type === "stretch") {
    const s = p.stretch;
    const v = { name: c.name(s), dose: c.dose(s), muscles: c.muscleText(s.for) };
    return meta(
      lang,
      path,
      pick([fill(t.titleOne, v), fill(t.titleOneShort, v), v.name], 1, 60),
      pick(
        [
          fill(t.descOne, v),
          fill(t.descOne, { ...v, muscles: c.muscleText(s.for.slice(0, 2)) }),
          fill(t.descOneShort, v),
          t.descOneFallback,
        ],
        70,
        160,
      ),
    );
  }
  if (p.type === "collection") {
    const v = { name: t.collections[p.collection.id].name, n: collectionStretches(p.collection).length };
    return meta(
      lang,
      path,
      pick([fill(t.collectionTitle, v), v.name], 1, 60),
      pick([fill(t.collectionDesc, v), t.collectionDescShort], 70, 160),
    );
  }
  const r = p.routine;
  const v = { name: t.routineText[r.id].name, n: r.stretches.length, min: c.minutes(routineList(r)) };
  return meta(lang, path, pick([fill(t.routineTitle, v), v.name], 1, 60), pick([fill(t.routineDesc, v), t.routineDescShort], 70, 160));
}

function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section className="mt-10" id={id}>
      <h2 className={H2}>{title}</h2>
      {children}
    </section>
  );
}

type Faq = [string, string][];

function Questions({ c, faq }: { c: Ctx; faq: Faq }) {
  return (
    <section className="mt-10 max-w-3xl">
      <h2 className={H2}>{c.t.faq}</h2>
      <dl className="mt-4 space-y-5">
        {faq.map(([q, a]) => (
          <div key={q}>
            <dt className="font-semibold">{q}</dt>
            <dd className="mt-1 leading-relaxed text-muted">{a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const faqLd = (lang: SiteLang, faq: Faq) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: lang,
  mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

function listLd(c: Ctx, lang: SiteLang, name: string, path: string, list: readonly Stretch[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    inLanguage: lang,
    name,
    url: `${SITE_URL}${localPath(lang, path)}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: list.length,
      itemListElement: list.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}${c.sHref(s)}`,
        name: c.name(s),
      })),
    },
  };
}

function Inline({ c }: { c: Ctx }) {
  return (
    <CtaInline
      cta="stretches-mid"
      title={fill(c.t.appTitle, { app: BRAND.name })}
      body={fill(c.t.appBody, { app: BRAND.name })}
      button={c.t.appButton}
      href={APP_LIBRARY}
      label={c.t.appButton}
    />
  );
}

function End({ lang }: { lang: SiteLang }) {
  const t = MUSCLE_TEXT[lang].indexEnd;
  return <CtaBanner cta="stretches-end" lang={lang} title={t.title} body={fill(t.body, { app: BRAND.name })} />;
}

function Reading({ c, lang, slugs }: { c: Ctx; lang: SiteLang; slugs: string[] }) {
  const items = slugs.flatMap((slug) => {
    const a = ARTICLES.find((x) => x.slug === slug);
    return a ? [{ href: `/${a.kind === "guide" ? "guides" : "blog"}/${a.slug}/`, title: a.title }] : [];
  });
  if (!items.length) return null;
  return (
    <Section title={lang === "en" ? c.t.readingEn : c.t.reading}>
      <LinkGrid items={items} />
    </Section>
  );
}

function Demo({ c, lang, s }: { c: Ctx; lang: SiteLang; s: Stretch }) {
  const phases: Record<string, string> = {};
  if (lang !== "en") {
    const cat = phase as unknown as Catalogue;
    for (const row of stretchMotion(demoId(s.id))?.phases ?? []) {
      const label = row[3];
      const word = label.replace(/ · [\d.]+s$/, "");
      const key = `phase.${word
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`;
      const m = cat[lang]?.[key];
      if (typeof m === "string") phases[word] = m;
    }
  }
  const still = STRETCH_STILLS[s.id];
  return (
    <div>
      <StretchDemo
        id={s.id}
        name={c.name(s)}
        highlight={Object.fromEntries(s.for.map((m, i) => [m, i === 0 ? 1 : 0.6]))}
        view={stretchView(s.id) ?? "three"}
        labels={c.muscles}
        words={demoWords(lang)}
        phases={phases}
        fallbackImage={still ? `/stills/${still}.webp` : `/stills/stretch-${s.id}.webp`}
      />
      <p className="mt-2 text-xs text-muted">{c.t.demoNote}</p>
    </div>
  );
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="card mt-6 grid gap-4 p-5 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-sm text-muted">{k}</dt>
          <dd className="mt-1 font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Chips({ items }: { items: { href: string; label: string }[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {items.map((i) => (
        <li key={i.href}>
          <Link href={i.href} className={CHIP}>
            {i.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

const routineCard = (c: Ctx, r: WarmupRoutine, body = false) => ({
  href: c.href(stretchPath(r.id)),
  title: c.t.routineText[r.id].name,
  meta: `${fill(c.t.minutes, { min: c.minutes(routineList(r)) })} · ${fill(c.t.count, { n: r.stretches.length })}`,
  ...(body ? { body: c.t.routineText[r.id].intro } : {}),
});

function OneStretch({ lang, s }: { lang: SiteLang; s: Stretch }) {
  const c = context(lang);
  const { t } = c;
  const guide = STRETCH_GUIDES[s.id]!;
  const name = c.name(s);
  const path = publicStretchPath(s.id);
  const url = `${SITE_URL}${c.href(path)}`;
  const v = { name, muscles: c.muscleText(s.for), dose: c.dose(s), equipment: c.equipment(s) };
  const related = relatedStretches(s);
  const alt = related[0]!;
  const areas = collectionsOf(s);
  const routines = WARMUP_ROUTINES.filter((r) => r.stretches.includes(s.id) || r.cool.includes(s.id));
  const faults = faultWords(lang, stretchFaultIds(s));
  const lifts = s.for.length
    ? [
        ...new Set(
          s.for.flatMap((m) =>
            bestFor(m)
              .slice(0, 2)
              .map((b) => b.e.id),
          ),
        ),
      ].slice(0, 3)
    : [];
  const intro = s.pulse ? fill(t.pulseIntro, v) : fill(s.kind === "warm" ? t.warmIntroOne : t.coolIntroOne, v);
  const when = s.pulse ? t.pulseWhen : s.kind === "warm" ? t.warmWhen : t.coolWhen;
  const faq: Faq = [
    [fill(t.qMuscles, v), s.for.length ? fill(t.aMuscles, v) : fill(t.aPulse, v)],
    [fill(t.qDose, v), fill(t.aDose, v)],
    [fill(t.qEquip, v), fill(t.aEquip, v)],
    [fill(t.qAlt, v), fill(t.aAlt, { name: c.name(alt), dose: c.dose(alt), equipment: c.equipment(alt) })],
  ];
  const still = STRETCH_STILLS[s.id];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      inLanguage: lang,
      name,
      description: intro,
      url,
      image: [`${SITE_URL}/stills/${still ?? `stretch-${s.id}`}.webp`, `${SITE_URL}${ogImage(path)}`],
      tool: (s.needs ?? []).map((e) => ({ "@type": "HowToTool", name: equipmentLabels(lang)[e] })),
      step: [
        { "@type": "HowToStep", position: 1, text: c.how(s) },
        { "@type": "HowToStep", position: 2, text: `${t.dose}: ${c.dose(s)}.` },
      ],
    },
    faqLd(lang, faq),
  ];
  return (
    <SitePage kind="stretch" lang={lang} path={path}>
      <JsonLd data={jsonLd} />
      <Crumbs lang={lang} items={[{ href: c.href(STRETCH_INDEX), label: appLine(lang, "str.hub") }, { label: name }]} />
      <h1 className={H1}>{name}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{intro}</p>
      {s.pulse && s.for.length > 0 && (
        <p className="mt-2 max-w-2xl text-muted">
          {t.muscles}: {c.muscleText(s.for)}
        </p>
      )}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <Demo c={c} lang={lang} s={s} />
        <div>
          <h2 className={H2}>{t.howTitle}</h2>
          <p className="mt-4 text-lg leading-relaxed">{c.how(s)}</p>
          <Facts
            rows={[
              [t.muscles, c.muscleText(s.for)],
              [t.dose, c.dose(s)],
              [t.equipment, c.equipment(s)],
              [t.position, t.positions[guide.position]],
              [t.kind, s.kind === "warm" ? t.warmKind : t.coolKind],
            ]}
          />
        </div>
      </div>

      <Section title={t.tipsTitle}>
        <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed">
          {lang === "en" && (
            <>
              <li>{guide.tip}</li>
              <li>{guide.adjust}</li>
            </>
          )}
          <li>{t.positionTips[guide.position]}</li>
          {areas[0] && <li>{t.collections[areas[0].id].tip}</li>}
          <li>{t.safety}</li>
        </ul>
      </Section>

      <Section title={t.whenTitle}>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted">{when}</p>
        <p className="mt-2 max-w-3xl leading-relaxed text-muted">
          {s.eachSide ? `${t.sides} ` : ""}
          {fill(t.totalTime, { n: stretchSeconds(s) })}
        </p>
      </Section>

      <Section title={t.mistakes}>
        <dl className="mt-4 grid gap-3 md:grid-cols-3">
          {faults.map((f) => (
            <div key={f.id} className="card p-4">
              <dt className="font-semibold">{f.what}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted">
                {f.fix} {f.why}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Inline c={c} />

      <Section title={fill(t.compareTitle, { name: c.name(alt) })}>
        <p className="mt-3 max-w-3xl text-muted">{fill(t.compareIntro, { name: c.name(alt) })}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[s, alt].map((x) => (
            <div key={x.id} className="card p-4">
              <h3 className="font-semibold">
                {x.id === s.id ? (
                  c.name(x)
                ) : (
                  <Link href={c.sHref(x)} className={TEXT_LINK}>
                    {c.name(x)}
                  </Link>
                )}
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                {(
                  [
                    [t.kind, x.kind === "warm" ? t.warmKind : t.coolKind],
                    [t.muscles, c.muscleText(x.for)],
                    [t.dose, c.dose(x)],
                    [t.equipment, c.equipment(x)],
                    [t.position, t.positions[STRETCH_GUIDES[x.id]!.position]],
                  ] as const
                ).map(([k, val]) => (
                  <div key={k}>
                    <dt className="inline text-muted">{k}: </dt>
                    <dd className="inline">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Section>

      {related.length > 1 && (
        <Section title={t.related}>
          <LinkGrid items={related.slice(1).map((x) => c.card(x))} />
        </Section>
      )}

      {areas.length > 0 && (
        <Section title={t.areas}>
          <Chips items={areas.map((a) => ({ href: c.href(stretchPath(a.id)), label: t.collections[a.id].name }))} />
        </Section>
      )}

      {routines.length > 0 && (
        <Section title={t.inRoutines}>
          <LinkGrid items={routines.map((r) => routineCard(c, r))} />
        </Section>
      )}

      {lifts.length > 0 && (
        <Section title={t.strength}>
          <LinkGrid items={lifts.map(c.liftCard)} />
        </Section>
      )}

      <Questions c={c} faq={faq} />
      <End lang={lang} />
    </SitePage>
  );
}

function Collection({ lang, col }: { lang: SiteLang; col: StretchCollection }) {
  const c = context(lang);
  const { t } = c;
  const words = t.collections[col.id];
  const list = collectionStretches(col);
  const warmList = list.filter((s) => s.kind === "warm");
  const coolList = list.filter((s) => s.kind === "cool");
  const path = stretchPath(col.id);
  const routines = WARMUP_ROUTINES.filter((r) => r.muscles.some((m) => col.muscles.includes(m)));
  const first = warmList[0] ?? list[0]!;
  const faq: Faq = [
    [t.qBefore, t.aBefore],
    [t.qDaily, t.aDaily],
  ];
  return (
    <SitePage kind="stretch-collection" lang={lang} path={path}>
      <JsonLd data={[listLd(c, lang, words.name, path, list), faqLd(lang, faq)]} />
      <Crumbs lang={lang} items={[{ href: c.href(STRETCH_INDEX), label: appLine(lang, "str.hub") }, { label: words.name }]} />
      <h1 className={H1}>{words.name}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{words.intro}</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <Demo c={c} lang={lang} s={first} />
        <div>
          <h2 className={H2}>{t.chooseTitle}</h2>
          <p className="mt-3 leading-relaxed text-muted">{t.choose}</p>
          <p className="mt-3 leading-relaxed text-muted">{words.tip}</p>
          <p className="mt-3 leading-relaxed text-muted">{t.safety}</p>
        </div>
      </div>
      <Section title={appLine(lang, "str.kind.warm")}>
        <p className="mt-2 text-muted">{t.warmIntro}</p>
        <LinkGrid items={warmList.map((s) => c.card(s))} />
      </Section>
      <Inline c={c} />
      <Section title={appLine(lang, "str.kind.cool")}>
        <p className="mt-2 text-muted">{t.coolIntro}</p>
        <LinkGrid items={coolList.map((s) => c.card(s))} />
      </Section>
      {routines.length > 0 && (
        <Section title={t.routines}>
          <LinkGrid items={routines.map((r) => routineCard(c, r))} />
        </Section>
      )}
      <Section title={t.strength}>
        <LinkGrid items={col.lifts.filter((id) => EXERCISE_BY_ID.has(id)).map(c.liftCard)} />
        <Chips
          items={col.muscles
            .filter((m) => bestFor(m).length > 0)
            .map((m) => ({ href: c.href(`/muscles/${muscleSlug(m)}/`), label: c.muscles[m] }))}
        />
      </Section>
      <Section title={t.byArea}>
        <Chips
          items={STRETCH_COLLECTIONS.filter((x) => x.id !== col.id).map((x) => ({
            href: c.href(stretchPath(x.id)),
            label: t.collections[x.id].name,
          }))}
        />
      </Section>
      <Questions c={c} faq={faq} />
      <Reading
        c={c}
        lang={lang}
        slugs={
          col.id === "hips"
            ? ["stretches-for-tight-hips", "dynamic-vs-static-stretching"]
            : ["stretches-after-lifting", "rest-day-stretching-routine"]
        }
      />
      <End lang={lang} />
    </SitePage>
  );
}

function Routine({ lang, r }: { lang: SiteLang; r: WarmupRoutine }) {
  const c = context(lang);
  const { t } = c;
  const words = t.routineText[r.id];
  const list = routineList(r);
  const path = stretchPath(r.id);
  const url = `${SITE_URL}${c.href(path)}`;
  const gear = [...new Set(list.flatMap((s) => s.needs ?? []))];
  const equipment = gear.length ? c.join(gear.map((e) => equipmentLabels(lang)[e])) : t.noEquipment;
  const min = c.minutes(list);
  const lift = c.liftCard(r.lift);
  const running = r.id === "warm-up-before-running";
  const faq: Faq = [
    [t.qShort, t.aShort],
    [t.qBefore, t.aBefore],
  ];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      inLanguage: lang,
      name: words.name,
      description: words.intro,
      url,
      totalTime: `PT${routineSeconds(list)}S`,
      image: `${SITE_URL}${ogImage(path)}`,
      tool: gear.map((e) => ({ "@type": "HowToTool", name: equipmentLabels(lang)[e] })),
      step: list.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: c.name(s),
        text: `${c.how(s)} (${c.dose(s)})`,
        url: `${url}#step-${i + 1}`,
      })),
    },
    faqLd(lang, faq),
  ];
  const areas = STRETCH_COLLECTIONS.filter((a) => a.muscles.some((m) => r.muscles.includes(m))).slice(0, 4);
  return (
    <SitePage kind="stretch-routine" lang={lang} path={path}>
      <JsonLd data={jsonLd} />
      <Crumbs lang={lang} items={[{ href: c.href(STRETCH_INDEX), label: appLine(lang, "str.hub") }, { label: words.name }]} />
      <h1 className={H1}>{words.name}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{words.intro}</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <Demo c={c} lang={lang} s={list[1] ?? list[0]!} />
        <div>
          <Facts
            rows={[
              [t.duration, fill(t.minutes, { min })],
              [t.equipment, equipment],
              [t.muscles, c.muscleText(r.muscles)],
            ]}
          />
          <p className="mt-4 leading-relaxed text-muted">{words.tip}</p>
          <p className="mt-3 leading-relaxed text-muted">{t.safety}</p>
        </div>
      </div>

      <Section title={t.sequence}>
        <ol className="mt-4 space-y-3">
          {list.map((s, i) => {
            const ms = s.for.filter((m) => r.muscles.includes(m));
            return (
              <li key={s.id} id={`step-${i + 1}`} className="card flex gap-4 p-4">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/15 font-bold text-accent">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold">
                    <Link href={c.sHref(s)} className={TEXT_LINK}>
                      {c.name(s)}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm font-medium">
                    {c.dose(s)}
                    {s.needs?.length ? ` · ${c.equipment(s)}` : ""}
                  </p>
                  <p className="mt-2 leading-relaxed text-muted">{c.how(s)}</p>
                  <p className="mt-2 text-sm text-muted">
                    {s.pulse ? appLine(lang, "str.why.pulse") : fill(t.reason, { muscles: c.muscleText(ms.length ? ms : s.for) })}
                  </p>
                  {s.needs?.includes("bands") && <p className="mt-2 text-sm text-muted">{t.substitute}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </Section>

      <Inline c={c} />

      <Section title={t.afterTitle}>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted">{running ? t.runNext : t.liftNext}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          <li>
            <Link href={lift.href} className={CHIP}>
              {t.mainLift}: {lift.title}
              {lift.meta ? ` (${lift.meta})` : ""}
            </Link>
          </li>
          {!running && (
            <li>
              <Link href={c.href("/tools/warm-up-calculator/")} className={CHIP}>
                {t.calculator}
              </Link>
            </li>
          )}
        </ul>
      </Section>

      <Section title={t.coolAfter}>
        <LinkGrid items={r.cool.map((id) => c.card(stretch(id)!))} />
      </Section>

      {areas.length > 0 && (
        <Section title={t.areas}>
          <Chips items={areas.map((a) => ({ href: c.href(stretchPath(a.id)), label: t.collections[a.id].name }))} />
        </Section>
      )}

      <Section title={t.otherRoutines}>
        <LinkGrid items={WARMUP_ROUTINES.filter((x) => x.id !== r.id).map((x) => routineCard(c, x))} />
      </Section>

      <Questions c={c} faq={faq} />
      <End lang={lang} />
    </SitePage>
  );
}

export function StretchLibraryView({ lang, slug }: { lang: SiteLang; slug: string }) {
  const p = findStretchPage(slug);
  if (!p) notFound();
  if (p.type === "stretch") return <OneStretch lang={lang} s={p.stretch} />;
  if (p.type === "collection") return <Collection lang={lang} col={p.collection} />;
  return <Routine lang={lang} r={p.routine} />;
}

export function StretchIndexView({ lang }: { lang: SiteLang }) {
  const c = context(lang);
  const { t } = c;
  const faq: Faq = [
    [t.qBefore, t.aBefore],
    [t.qDaily, t.aDaily],
  ];
  return (
    <SitePage kind="stretches" lang={lang} path={STRETCH_INDEX}>
      <JsonLd data={[listLd(c, lang, t.indexH1, STRETCH_INDEX, STRETCHES), faqLd(lang, faq)]} />
      <Crumbs lang={lang} items={[{ label: appLine(lang, "str.hub") }]} />
      <h1 className={H1}>{t.indexH1}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{fill(t.indexIntro, { n: STRETCHES.length })}</p>

      <Section title={t.byArea}>
        <LinkGrid
          items={STRETCH_COLLECTIONS.map((col) => ({
            href: c.href(stretchPath(col.id)),
            title: t.collections[col.id].name,
            meta: fill(t.count, { n: collectionStretches(col).length }),
          }))}
        />
      </Section>

      <Section title={t.routines}>
        <p className="mt-2 text-muted">{t.routinesIntro}</p>
        <LinkGrid items={WARMUP_ROUTINES.map((r) => routineCard(c, r, true))} />
      </Section>

      <Inline c={c} />

      <Section title={appLine(lang, "str.kind.warm")}>
        <p className="mt-2 text-muted">{t.warmIntro}</p>
        <LinkGrid items={STRETCHES.filter((s) => s.kind === "warm").map((s) => c.card(s, false))} />
      </Section>

      <Section title={appLine(lang, "str.kind.cool")}>
        <p className="mt-2 text-muted">{t.coolIntro}</p>
        <LinkGrid items={STRETCHES.filter((s) => s.kind === "cool").map((s) => c.card(s, false))} />
      </Section>

      <Questions c={c} faq={faq} />
      <Reading
        c={c}
        lang={lang}
        slugs={["stretches-after-lifting", "dynamic-vs-static-stretching", "rest-day-stretching-routine", "stretches-for-tight-hips"]}
      />
      <End lang={lang} />
    </SitePage>
  );
}
