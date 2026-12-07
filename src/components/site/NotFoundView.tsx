"use client";

// The 404 page's body (src/app/not-found.tsx): the app's own 3D lifter doing a shrug, a plain line, the closest real page
// to the mistyped address when there's a confident one, and the places most people were headed. One static file answers
// every missing address, so the words come in all ten site languages and the page picks by the address ("/de/…" reads
// German), then by the language the visitor last chose on the site. The server draws English, so the page reads fully
// before any script runs. The figure stands still for reduced motion (engine.ts).
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";

import { LiftDemoCore } from "@/components/demo/LiftDemoCore";
import { closestPage, unpackPages, type PackedPages } from "@/lib/closestPage";
import { APP_PATH } from "@/lib/site";
import { localPath, readSiteLang, type SiteLang } from "@/lib/siteLang";
import { langOfPath, NOT_FOUND } from "@/locales/site/notFound";

const noSubscribe = () => () => {};
const browserLang = (): SiteLang => langOfPath(window.location.pathname) ?? readSiteLang() ?? "en";
const browserPath = () => window.location.pathname;

export function NotFoundView({ pages }: { pages: PackedPages }) {
  const lang = useSyncExternalStore<SiteLang>(noSubscribe, browserLang, () => "en");
  const path = useSyncExternalStore(noSubscribe, browserPath, () => "");
  const pick = useMemo(() => (path ? closestPage(path, unpackPages(pages)) : undefined), [path, pages]);
  const w = NOT_FOUND[lang];
  const [before, after = ""] = w.didYouMean.split("{name}");
  // Programs have a page in every language; the tools index and the exercise library are English.
  const places: { href: string; words: [string, string]; cta: string }[] = [
    { href: "/tools/", words: w.tools, cta: "tools" },
    { href: localPath(lang, "/programs/"), words: w.programs, cta: "programs" },
    { href: "/exercises/", words: w.exercises, cta: "exercises" },
    { href: APP_PATH, words: w.app, cta: "app" },
  ];
  return (
    <div lang={lang === "en" ? undefined : lang} className="grid items-center gap-8 md:grid-cols-2 [&>*]:min-w-0">
      <div>
        <p className="display text-sm font-bold tracking-widest text-accent">404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">{w.title}</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">{w.line}</p>
        {pick && (
          <p className="mt-6 text-lg font-semibold">
            {before}
            {/* A plain link: some suggestions are pages the server draws (gyms, community), outside Next's router. */}
            <a
              href={pick.local ? localPath(lang, pick.path) : pick.path}
              data-cta="404-suggest"
              className="text-accent underline underline-offset-2"
            >
              {pick.name}
            </a>
            {after}
          </p>
        )}
        <p className="mt-8 font-semibold">{w.where}</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {places.map((p) => (
            <li key={p.cta}>
              {/* The app is its own document (a hash-routed page), so it's a plain link like the header's. */}
              {p.href === APP_PATH ? (
                <a href={p.href} data-cta={`404-${p.cta}`} className="card press block h-full p-4">
                  <span className="font-semibold text-accent">{p.words[0]}</span>
                  <span className="mt-1 block text-sm text-muted">{p.words[1]}</span>
                </a>
              ) : (
                <Link href={p.href} data-cta={`404-${p.cta}`} className="card press block h-full p-4">
                  <span className="font-semibold text-accent">{p.words[0]}</span>
                  <span className="mt-1 block text-sm text-muted">{p.words[1]}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-6">
          <Link href={localPath(lang, "/")} className="inline-flex min-h-11 items-center text-accent underline underline-offset-2">
            {w.home}
          </Link>
        </p>
      </div>
      <div className="mx-auto w-full max-w-sm">
        <LiftDemoCore exerciseId="shrug" labels={{}} fps={30} maxDpr={1.5} />
      </div>
    </div>
  );
}
