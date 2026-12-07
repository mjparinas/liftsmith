// The 404 page's "Did you mean …?" (docs/decisions/public-pages-and-seo.md "The 404 page"): the closest real page to a
// mistyped address, from a packed list the server writes into the page (not-found.tsx), so the browser loads no
// exercise catalogue. Nothing is suggested unless the match is a confident one.

/** A section's prefix ("/exercises/"), its pages as "slug" or "slug|Name" joined by ";", and 1 when every one of them
 * has a page in each site language. */
export type PackedPages = readonly (readonly [prefix: string, entries: string, local?: 1])[];

export interface PagePick {
  /** The English path. */
  path: string;
  name: string;
  local?: true;
}

/** "bench-press" → "Bench press": the name a slug gets when it isn't packed with one. */
const slugName = (slug: string) => {
  const s = slug.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** Packs one section's pages, leaving out names that read the same as their slug. */
export function packPages(prefix: string, pages: readonly { slug: string; name: string }[], local = false): PackedPages[number] {
  const entries = pages.map((p) => (p.name === slugName(p.slug) ? p.slug : `${p.slug}|${p.name.replace(/[|;]/g, " ")}`)).join(";");
  return local ? [prefix, entries, 1] : [prefix, entries];
}

export function unpackPages(packed: PackedPages): PagePick[] {
  return packed.flatMap(([prefix, entries, local]) =>
    entries
      ? entries.split(";").map((e) => {
          const [slug = "", name] = e.split("|");
          const page: PagePick = { path: slug ? `${prefix}${slug}/` : prefix, name: name ?? slugName(slug) };
          if (local) page.local = true;
          return page;
        })
      : [],
  );
}

const LANGS = new Set(["es", "fr", "de", "it", "ja", "pt", "ko", "pl", "tr", "en"]);
const words = (s: string) => s.split(/[^a-z0-9]+/).filter((w) => w.length >= 2);

function parts(path: string): { section: string; slug: string } {
  let segs: string[];
  try {
    segs = decodeURIComponent(path).toLowerCase().split("/").filter(Boolean);
  } catch {
    segs = path.toLowerCase().split("/").filter(Boolean);
  }
  if (segs.length && LANGS.has(segs[0]!)) segs = segs.slice(1);
  segs = segs.map((s) => s.replace(/\.(html?|php|aspx?)$/, ""));
  if (segs.length <= 1) return { section: "", slug: segs[0] ?? "" };
  return { section: segs[0]!, slug: segs.slice(1).join("-") };
}

function distance(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length]!;
}

/** 1 for the same string, falling to 0 as the edits approach the longer one's length. */
const likeness = (a: string, b: string) => (a || b ? 1 - distance(a, b) / Math.max(a.length, b.length) : 1);

function wordMatch(q: string, c: string): number {
  if (q === c) return 1;
  if (q.length >= 3 && c.length >= 3 && (c.startsWith(q) || q.startsWith(c))) return 0.9;
  const l = likeness(q, c);
  return l >= 0.75 ? l : 0;
}

/** How sure we'd be at this score: below it, nothing is suggested. */
export const SURE = 0.72;

/** How close a mistyped path is to a page: the slug spelled nearly the same, or its words found in the page's slug or name. */
export function pageScore(path: string, page: PagePick): number {
  const q = parts(path);
  const c = parts(page.path);
  if (q.slug.length < 3) return 0;
  const qw = words(q.slug);
  const cSlug = words(c.slug);
  const cw = [...new Set([...cSlug, ...words(page.name.toLowerCase())])];
  let byWords = 0;
  if (qw.length && cSlug.length) {
    const found = qw.map((w) => Math.max(0, ...cw.map((x) => wordMatch(w, x))));
    const cover = found.reduce((a, b) => a + b, 0) / qw.length;
    byWords = found.every((f) => f > 0) ? cover * (0.75 + 0.25 * Math.min(1, qw.length / cSlug.length)) : cover * 0.6;
  }
  let score = Math.max(likeness(q.slug, c.slug), byWords);
  if (q.section) score += likeness(q.section, c.section) >= 0.7 ? 0.1 : -0.1;
  else if (c.section) score -= 0.15;
  return score;
}

/** The closest page to a missing address, or none when nothing is close enough to be sure. */
export function closestPage(path: string, pages: readonly PagePick[]): PagePick | undefined {
  let best: PagePick | undefined;
  let top = SURE;
  for (const p of pages) {
    const s = pageScore(path, p);
    if (s > top) {
      top = s;
      best = p;
    }
  }
  return best;
}
