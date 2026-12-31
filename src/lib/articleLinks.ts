// Internal links on translated articles: the reader's language when that page exists, otherwise the English page.
import { siteRoutes } from "./seo";
import { APP_PATH } from "./site";
import { isSiteLang, localPath, type SiteLang } from "./siteLang";

export interface LocalizedLink {
  href: string;
  /** The link leads to a public page that exists only in English. */
  english: boolean;
}

let known: Set<string> | undefined;

export function articleLinkResolver(lang: SiteLang): (href: string) => LocalizedLink {
  const paths = lang === "en" ? new Set<string>() : (known ??= new Set(siteRoutes().map((r) => r.path)));
  return (href) => {
    if (lang === "en" || !href.startsWith("/") || href.startsWith("//")) return { href, english: false };
    const cut = href.search(/[?#]/);
    const path = cut < 0 ? href : href.slice(0, cut);
    const suffix = cut < 0 ? "" : href.slice(cut);
    if (path === APP_PATH || path.startsWith(APP_PATH) || path === "/app") return { href, english: false };
    const first = path.split("/")[1] ?? "";
    if (first !== "en" && isSiteLang(first)) return { href, english: false };
    const normalized = path.endsWith("/") ? path : `${path}/`;
    const translated = localPath(lang, normalized);
    if (paths.has(translated)) return { href: `${translated}${suffix}`, english: false };
    return { href, english: true };
  };
}
