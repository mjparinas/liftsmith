import { CTA_COPY, type Article, type Block, type CtaTopic } from "@/content/articles";

/** Every readable field of an article. Structure, dates, exercise ids and call-to-action topics stay with the English original. */
export function articleFields(a: Article): Record<string, string> {
  const out: Record<string, string> = { title: a.title };
  if (a.seoTitle !== undefined) out.seoTitle = a.seoTitle;
  out.description = a.description;
  out.tag = a.tag;
  a.body.forEach((b, i) => {
    if ("h2" in b) out[`body.${i}.h2`] = b.h2;
    else if ("p" in b) out[`body.${i}.p`] = b.p;
    else if ("tip" in b) out[`body.${i}.tip`] = b.tip;
    else if ("ul" in b) b.ul.forEach((x, j) => (out[`body.${i}.ul.${j}`] = x));
    else if ("ol" in b) b.ol.forEach((x, j) => (out[`body.${i}.ol.${j}`] = x));
  });
  a.faq?.forEach(([q, ans], i) => {
    out[`faq.${i}.q`] = q;
    out[`faq.${i}.a`] = ans;
  });
  return out;
}

export function articleCtas(a: Article): CtaTopic[] {
  return [...new Set([a.cta, ...a.body.flatMap((b) => ("cta" in b ? [b.cta] : []))])];
}

/** A stable fingerprint of the English fields, so an edit to the original shows that its translations need checking. */
export function articleFingerprint(a: Article): string {
  const s = JSON.stringify([
    articleFields(a),
    a.body.filter((b) => "cta" in b || "exercises" in b),
    articleCtas(a).map((c) => CTA_COPY[c]),
  ]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** The English article with every readable field replaced. A missing field fails the build rather than showing English. */
export function applyArticleFields(a: Article, text: Record<string, string>): Article {
  const get = (key: string): string => {
    const v = text[key];
    if (typeof v !== "string" || !v.trim()) throw new Error(`Missing translation for ${a.kind}/${a.slug}: ${key}`);
    return v;
  };
  const body: Block[] = a.body.map((b, i) => {
    if ("h2" in b) return { h2: get(`body.${i}.h2`) };
    if ("p" in b) return { p: get(`body.${i}.p`) };
    if ("tip" in b) return { tip: get(`body.${i}.tip`) };
    if ("ul" in b) return { ul: b.ul.map((_, j) => get(`body.${i}.ul.${j}`)) };
    if ("ol" in b) return { ol: b.ol.map((_, j) => get(`body.${i}.ol.${j}`)) };
    return b;
  });
  return {
    ...a,
    title: get("title"),
    ...(a.seoTitle !== undefined ? { seoTitle: get("seoTitle") } : {}),
    description: get("description"),
    tag: get("tag"),
    body,
    ...(a.faq ? { faq: a.faq.map((_, i): [string, string] => [get(`faq.${i}.q`), get(`faq.${i}.a`)]) } : {}),
  };
}
