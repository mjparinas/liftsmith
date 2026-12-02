import Link from "next/link";

import { playLinkWithCode } from "@/lib/creatorCode";
import { APP_PATH, STORE_LINKS } from "@/lib/site";
import { fill, type SiteLang } from "@/lib/siteLang";
import { siteText } from "@/locales/site";

// Google Play and App Store badges in the stores' standard black style. Until a listing exists
// (STORE_LINKS in src/lib/site.ts), that badge is dimmed with "Coming soon" and isn't a link.
// While either store is still soon, a link to the web app sits beside them so nobody hits a dead end.
// TODO before launch: swap these drawn badges for the official artwork from Apple's and Google's badge
// pages (the cloud session that built them couldn't reach either site).

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

function PlayLogo() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
      <path fill="#4285F4" d="M3.6 1.8 13.5 12l-9.9 10.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1z" />
      <path fill="#34A853" d="M3.6 1.8c.3-.2.8-.2 1.2.1l11.9 6.8-3.2 3.3z" />
      <path fill="#EA4335" d="m13.5 12 3.2 3.3-11.9 6.8c-.4.3-.9.3-1.2.1z" />
      <path fill="#FBBC04" d="m16.7 8.7 3.7 2.1c.9.5.9 1.9 0 2.4l-3.7 2.1-3.2-3.3z" />
    </svg>
  );
}

function BrowserLogo() {
  return (
    <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M3 9h18M7 6.5h.01M10 6.5h.01M13 6.5h.01" strokeLinecap="round" />
    </svg>
  );
}

function Badge({
  href,
  store,
  small,
  big,
  logo,
  cta,
  soon,
  comingSoon,
}: {
  href: string | null;
  store: string;
  small: string;
  big: string;
  logo: React.ReactNode;
  cta: string;
  soon: string;
  comingSoon: string;
}) {
  const body = (
    <>
      {logo}
      <span className="flex flex-col leading-none">
        <span className="text-[0.625rem] font-medium tracking-wide">{small}</span>
        <span className="mt-0.5 text-[1.1875rem] font-semibold tracking-tight">{big}</span>
      </span>
    </>
  );
  const cls =
    "inline-flex h-[52px] w-[164px] flex-none items-center gap-2.5 rounded-[10px] border border-[#a6a6a6] bg-black px-3.5 text-white";
  if (href)
    return (
      <a href={href} className={`press ${cls}`} data-cta={cta} rel="noopener">
        {body}
      </a>
    );
  return (
    <span className="relative inline-flex" role="img" aria-label={fill(comingSoon, { store })}>
      <span className={`${cls} opacity-60`} aria-hidden>
        {body}
      </span>
      <span
        aria-hidden
        className="absolute -top-2 -right-2 rounded-full bg-accent px-2 py-0.5 text-[0.625rem] font-bold text-accent-ink uppercase"
      >
        {soon}
      </span>
    </span>
  );
}

/** `place` names where the badges sit, so the beacon counts each placement separately. */
export function StoreBadges({
  className = "",
  webLink = true,
  place,
  code,
  lang = "en",
}: {
  className?: string;
  webLink?: boolean;
  place: string;
  code?: string;
  lang?: SiteLang;
}) {
  const t = siteText(lang).chrome.badges;
  // A creator's code rides through the Play install as its referrer (src/lib/creator.ts).
  const play = STORE_LINKS.googlePlay && code ? playLinkWithCode(STORE_LINKS.googlePlay, code) : STORE_LINKS.googlePlay;
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <Badge
        href={play}
        store="Google Play"
        small={t.playSmall}
        big="Google Play"
        logo={<PlayLogo />}
        cta={`google-play-${place}`}
        soon={t.soon}
        comingSoon={t.comingSoon}
      />
      <Badge
        href={STORE_LINKS.appStore}
        store="App Store"
        small={t.appleSmall}
        big="App Store"
        logo={<AppleLogo />}
        cta={`app-store-${place}`}
        soon={t.soon}
        comingSoon={t.comingSoon}
      />
      {webLink && (
        <Link
          href={APP_PATH}
          prefetch={false}
          className="web-badge press inline-flex h-[52px] w-[164px] flex-none items-center gap-2 rounded-[10px] border border-[#a6a6a6] bg-black px-3 text-white hover:border-white"
          data-cta={`open-app-${place}`}
          aria-label={t.web}
        >
          <BrowserLogo />
          <span className="flex flex-col leading-none">
            <span className="whitespace-nowrap text-[0.5625rem] font-medium tracking-wide">{t.webSmall}</span>
            <span className="mt-0.5 whitespace-nowrap text-[1.125rem] font-semibold tracking-tight">{t.webBig}</span>
          </span>
        </Link>
      )}
    </div>
  );
}
