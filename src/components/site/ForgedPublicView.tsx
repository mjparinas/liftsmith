"use client";

// The public Forged year page: the same flipbook as the app, ending on Try Liftsmith (docs/decisions/forged.md).
import { useEffect, useState } from "react";

import { ForgedBook } from "@/components/app/ForgedBook";
import { SiteHeader } from "@/components/site/SiteChrome";
import type { ForgedPublicPayload } from "@/lib/forgedPublic";
import { storyFromPublic } from "@/lib/forgedStory";
import { LANGS, loadLanguage, setLanguage, t, type Lang } from "@/lib/i18n";
import { cleanInvite, INVITE_PARAM, withInvite } from "@/lib/inviteLink";
import { APP_PATH, SITE_URL } from "@/lib/site";
import { isSiteLang, localPath, type SiteLang } from "@/lib/siteLang";
import { useLang } from "@/lib/useLang";

function asLang(lang: string): Lang {
  return (LANGS as readonly string[]).includes(lang) ? (lang as Lang) : "en";
}

/** The app path, with the sharer's invite when this page was opened from their link. */
export function forgedAppHref(invite: string): string {
  const absolute = withInvite(new URL(APP_PATH, SITE_URL).href, cleanInvite(invite));
  try {
    const u = new URL(absolute);
    return `${u.pathname}${u.search}`;
  } catch {
    return invite ? `${APP_PATH}?${INVITE_PARAM}=${cleanInvite(invite)}` : APP_PATH;
  }
}

export function ForgedPublicView({
  lang,
  payload,
  invite = "",
}: {
  /** Language the link was published in. */
  lang: string;
  payload: ForgedPublicPayload | null;
  invite?: string;
}) {
  const shown = useLang();
  const [ready, setReady] = useState(false);
  const siteLang: SiteLang = isSiteLang(lang) ? lang : "en";
  const href = forgedAppHref(invite);

  useEffect(() => {
    const choice = asLang(lang);
    setLanguage(choice);
    let live = true;
    void loadLanguage(choice).then(() => {
      if (live) setReady(true);
    });
    return () => {
      live = false;
    };
  }, [lang]);

  return (
    <div className="aurora min-h-dvh bg-bg text-ink" lang={siteLang} data-lang={shown}>
      <SiteHeader lang={siteLang} quietStart startHref={href} />
      <main className="mx-auto w-full max-w-lg px-5 pb-10">
        {!ready ? (
          <div className="card mt-6 min-h-[70dvh]" aria-hidden />
        ) : payload ? (
          <ForgedBook
            mode="public"
            story={storyFromPublic(payload)}
            onBack={() => {
              window.location.assign(localPath(siteLang, "/"));
            }}
            appHref={href}
          />
        ) : (
          <div className="card mx-auto mt-10 max-w-lg p-8 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight">{t("link.gone")}</h1>
            <p className="mt-2 text-muted">{t("link.goneBody")}</p>
            <a
              href={href}
              data-cta="forged-gone"
              className="btn btn-primary press mt-6 inline-flex min-h-11 items-center justify-center rounded-2xl px-5 py-3 font-semibold"
            >
              {t("link.get")}
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
