// Public pages added on 2026-12-27 (stretches). Keep this module free of imports that reach src/lib/seo.ts.
import { isSiteLang, languageAlternates, localPath, SITE_LANGS } from "../siteLang";
import { allStretchPages, findStretchPage, STRETCH_INDEX, stretchPath } from "../stretchLibrary";

export interface AddedRoute {
  path: string;
  priority: number;
  date?: string;
  languages?: Record<string, string>;
}

export function routes(): AddedRoute[] {
  const pages = [
    { path: STRETCH_INDEX, priority: 0.8 },
    ...allStretchPages().map((p) => ({ path: stretchPath(p.slug), priority: p.type === "stretch" ? 0.6 : 0.7 })),
  ];
  return pages.flatMap(({ path, priority }) => {
    const languages = languageAlternates(path);
    return SITE_LANGS.map((lang) => ({ path: localPath(lang, path), priority, date: "2026-12-27", languages }));
  });
}

/** Preview cards: the index and each kind share an existing stretching article's card, or a relevant muscle or lift's. */
export function og(path: string): string | undefined {
  const all = path.split("/").filter(Boolean);
  const seg = all.length > 1 && isSiteLang(all[0]!) ? all.slice(1) : all;
  if (seg[0] !== "stretches") return undefined;
  if (seg.length === 1) return "articles/dynamic-vs-static-stretching.jpg";
  if (seg.length !== 2) return undefined;
  const p = findStretchPage(seg[1]!);
  if (!p) return undefined;
  if (p.type === "routine") return `exercises/${p.routine.lift}.jpg`;
  if (p.type === "collection") return `muscles/${p.collection.muscles[0]!.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}.jpg`;
  const m = p.stretch.for[0];
  if (!m) return p.stretch.id === "rower" ? "articles/how-to-warm-up-for-lifting.jpg" : "exercises/jumping-jacks.jpg";
  return `muscles/${m.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}.jpg`;
}
