"use client";

// The website's error page body (src/app/error.tsx, global-error.tsx): the curious mascot, a plain line, Try again and
// the status page. Kept light on purpose (no site chrome, no 3D), because something on the page has already failed.
import { useSyncExternalStore } from "react";

import { Mascot } from "@/components/app/Mascot";
import { isSiteLang, localPath, readSiteLang, type SiteLang } from "@/lib/siteLang";
import { SITE_ERROR } from "@/locales/site/siteError";

const noSubscribe = () => () => {};
function browserLang(): SiteLang {
  const first = window.location.pathname.split("/")[1] ?? "";
  return (isSiteLang(first) ? first : undefined) ?? readSiteLang() ?? "en";
}

export function SiteError({ retry }: { retry: () => void }) {
  const lang = useSyncExternalStore<SiteLang>(noSubscribe, browserLang, () => "en");
  const w = SITE_ERROR[lang];
  return (
    <main lang={lang === "en" ? undefined : lang} className="aurora mx-auto min-h-dvh max-w-lg px-5 pt-20 pb-12">
      <div role="alert">
        <Mascot mood="curious" size={88} />
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{w.title}</h1>
        <p className="mt-3 text-lg text-muted">{w.line}</p>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={retry}
          data-cta="error-retry"
          className="press btn-primary inline-flex min-h-12 items-center rounded-2xl px-6 font-semibold"
        >
          {w.retry}
        </button>
        <a
          href="/status/"
          data-cta="error-status"
          className="press inline-flex min-h-12 items-center rounded-2xl border border-line px-6 font-semibold"
        >
          {w.status}
        </a>
      </div>
      <p className="mt-6">
        <a href={localPath(lang, "/")} className="inline-flex min-h-11 items-center text-accent underline underline-offset-2">
          {w.home}
        </a>
      </p>
    </main>
  );
}
