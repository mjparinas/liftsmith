// Opt-in public Forged year flipbook (docs/decisions/forged.md). Plain HTML, CSS-only pages, no scripts.
import { forgedYearLabel, monthRibbonTone } from "@/lib/forged";
import { parsePublicPayload, type ForgedPublicPayload } from "@/lib/forgedPublic";
import { isMsgLang, type MsgLang } from "@/lib/messageText";
import { SHARE_PAGE_CSP } from "@/lib/securityHeaders";
import { APP_PATH, SITE_URL } from "@/lib/site";
import { localPath } from "@/lib/siteLang";
import { siteText } from "@/locales/site";
import * as forgedText from "@/locales/text/forged";
import * as link from "@/locales/text/link";

import { query, rateLimit, run } from "./db";
import { isId, newId } from "./shareLinks";
import { esc, framePage, GONE_MASCOT, say as sayPub } from "./siteFrame";

export { isId };

export const LIMITS = {
  perAccount: 20,
  perDay: 10,
  /** Stored JSON snapshot. */
  payload: 8_192,
};
export const MAX_BODY = LIMITS.payload + 2_000;

export interface ForgedLinkRow {
  id: string;
  year: number;
  lang: MsgLang;
  name: string | null;
  payload: ForgedPublicPayload;
  createdAt: number;
}

export const forgedUrl = (id: string) => `${SITE_URL}/forged/${id}/`;

type ForgedKey = keyof typeof forgedText.en;
const FORGED_CATALOG: Record<MsgLang, Partial<Record<ForgedKey, unknown>>> = {
  en: forgedText.en,
  es: forgedText.es,
  fr: forgedText.fr,
  de: forgedText.de,
  it: forgedText.it,
  ja: forgedText.ja,
  pt: forgedText.pt,
  ko: forgedText.ko,
  pl: forgedText.pl,
  tr: forgedText.tr,
};
const sayForged = (lang: MsgLang, key: ForgedKey, vars: Record<string, string | number> = {}) =>
  String(FORGED_CATALOG[lang][key] ?? forgedText.en[key]).replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all));

type LinkKey = keyof typeof link.en;
const LINK_CATALOG: Record<MsgLang, Partial<Record<LinkKey, unknown>>> = {
  en: link.en,
  es: link.es,
  fr: link.fr,
  de: link.de,
  it: link.it,
  ja: link.ja,
  pt: link.pt,
  ko: link.ko,
  pl: link.pl,
  tr: link.tr,
};
const sayLink = (lang: MsgLang, key: LinkKey, vars: Record<string, string> = {}) =>
  String(LINK_CATALOG[lang][key] ?? link.en[key]).replace(/\{(\w+)\}/g, (all, k: string) => vars[k] ?? all);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export function idFrom(req: Request): string {
  const u = new URL(req.url);
  const found = [...u.searchParams.getAll("id"), /\/forged\/([^/]+)/.exec(u.pathname)?.[1] ?? ""].map((x) => x.replace(/\/+$/, ""));
  return found.find(isId) ?? "";
}

function fmtNum(n: number): string {
  return n.toLocaleString("en");
}

function fmtTonnageKg(kg: number): string {
  if (kg >= 100_000) return `${fmtNum(Math.round(kg / 1000))} t`;
  if (kg >= 1000) return `${fmtNum(Math.round((kg / 1000) * 10) / 10)} t`;
  return `${fmtNum(Math.round(kg))} kg`;
}

function monthLong(lang: MsgLang, monthIndex: number, year: number): string {
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en" : lang, { month: "long" }).format(new Date(year, monthIndex, 1));
  } catch {
    return MONTHS[monthIndex] ?? "";
  }
}

function parseCreate(body: unknown): { payload: ForgedPublicPayload; lang: MsgLang } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Bad request." };
  const b = body as Record<string, unknown>;
  const payload = parsePublicPayload(b.payload ?? b);
  if ("error" in payload) return payload;
  const lang = isMsgLang(b.lang) ? b.lang : "en";
  const raw = JSON.stringify(payload);
  if (raw.length > LIMITS.payload) return { error: "The story is too big." };
  return { payload, lang };
}

export async function createForgedLink(
  accountId: string,
  data: { payload: ForgedPublicPayload; lang: MsgLang },
  now = Date.now(),
  id = newId(),
): Promise<ForgedLinkRow | "slow" | "full"> {
  if (!(await rateLimit(`forged:${accountId}`, LIMITS.perDay, 86_400_000, now))) return "slow";
  const [c] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM forged_links WHERE account_id = ?", [accountId]);
  if (Number(c?.n ?? 0) >= LIMITS.perAccount) return "full";
  const json = JSON.stringify(data.payload);
  await run(
    `INSERT INTO forged_links (id, account_id, created_at, year, lang, name, payload)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, accountId, now, data.payload.year, data.lang, data.payload.name ?? "", json],
  );
  return {
    id,
    year: data.payload.year,
    lang: data.lang,
    name: data.payload.name,
    payload: data.payload,
    createdAt: now,
  };
}

export function parseCreateRequest(body: unknown) {
  return parseCreate(body);
}

type DbRow = {
  id: string;
  year: number;
  lang: string;
  name: string;
  payload: string;
  created_at: number;
};

function toRow(r: DbRow): ForgedLinkRow | null {
  try {
    const payload = parsePublicPayload(JSON.parse(String(r.payload)));
    if ("error" in payload) return null;
    return {
      id: String(r.id),
      year: Number(r.year),
      lang: isMsgLang(r.lang) ? r.lang : "en",
      name: String(r.name || "") || null,
      payload,
      createdAt: Number(r.created_at),
    };
  } catch {
    return null;
  }
}

const COLS = "id, year, lang, name, payload, created_at";

export async function getForgedLink(id: string): Promise<ForgedLinkRow | null> {
  if (!isId(id)) return null;
  const [r] = await query<DbRow>(`SELECT ${COLS} FROM forged_links WHERE id = ?`, [id]);
  return r ? toRow(r) : null;
}

export async function listForgedLinks(accountId: string): Promise<ForgedLinkRow[]> {
  const rows = await query<DbRow>(`SELECT ${COLS} FROM forged_links WHERE account_id = ? ORDER BY created_at DESC`, [accountId]);
  return rows.map(toRow).filter((x): x is ForgedLinkRow => x !== null);
}

export async function deleteForgedLink(accountId: string, id: string): Promise<boolean> {
  return (await run("DELETE FROM forged_links WHERE id = ? AND account_id = ?", [id, accountId])) > 0;
}

function ribbon(byMonth: readonly number[] | null, best: number | null): string {
  const segs = MONTHS.map((m, i) => {
    const tone = monthRibbonTone(i, byMonth, best);
    const bg =
      tone === "best" ? "var(--ember)" : tone === "active" ? "color-mix(in srgb, var(--accent) 55%, transparent)" : "var(--raised)";
    return `<span class="ribbon-seg" style="background:${bg}" title="${esc(m)}"></span>`;
  }).join("");
  return `<div class="ribbon-meta"><span>${esc(MONTHS[0]!)}</span><span>${esc(MONTHS[11]!)}</span></div><div class="ribbon">${segs}</div>`;
}

function monthGrid(payload: ForgedPublicPayload): string {
  return payload.workoutsByMonth
    .map((n, i) => {
      const best = payload.bestMonth === i ? ' style="box-shadow:inset 0 0 0 1px var(--ember)"' : "";
      return `<div class="month-cell"${best}><span class="month-label">${MONTHS[i]}</span><span class="month-num">${n || "—"}</span></div>`;
    })
    .join("");
}

function pageShell(
  index: number,
  total: number,
  payload: ForgedPublicPayload,
  inner: string,
  opts: { byMonth?: readonly number[] | null; best?: number | null } = {},
): string {
  const byMonth = opts.byMonth === undefined ? payload.workoutsByMonth : opts.byMonth;
  const best = opts.best === undefined ? payload.bestMonth : opts.best;
  return `<section class="forge-page" id="forge-page-${index}" aria-label="${esc(String(index + 1))}">
<div class="ribbon-block" aria-hidden="true">${ribbon(byMonth, best)}</div>
<div class="forge-page-body">${inner}</div>
<nav class="forge-pager" aria-label="Pages">
${index > 0 ? `<label class="forge-prev" for="forge-pg-${index - 1}">‹</label>` : '<span class="forge-prev dim">‹</span>'}
<span class="forge-dots">${Array.from({ length: total }, (_, i) => `<label class="forge-dot${i === index ? " on" : ""}" for="forge-pg-${i}" aria-label="${i + 1}"></label>`).join("")}</span>
${index < total - 1 ? `<label class="forge-next" for="forge-pg-${index + 1}">›</label>` : '<span class="forge-next dim">›</span>'}
</nav></section>`;
}

function flipbookHtml(lang: MsgLang, row: ForgedLinkRow): string {
  const p = row.payload;
  const total = 6;
  const year = forgedYearLabel(p.year);
  const pages: string[] = [];

  pages.push(
    pageShell(
      0,
      total,
      p,
      `<p class="forge-kicker">${esc(sayForged(lang, "forged.kicker"))}</p>
<h1 class="forge-h1">Forged <span class="forge-accent">${esc(year)}</span></h1>
<p class="muted">${esc(sayForged(lang, "forged.coverLine"))}</p>
${p.name ? `<p class="forge-name">${esc(p.name)}</p>` : ""}
<p class="forge-brand">Liftsmith</p>`,
    ),
  );

  pages.push(
    pageShell(
      1,
      total,
      p,
      `<h2 class="forge-h2">${esc(sayForged(lang, "forged.showedUp", { year }))}</h2>
<p class="forge-big">${fmtNum(p.workouts)}</p>
<p class="forge-label">${esc(sayForged(lang, "forged.workouts"))}</p>
<div class="month-grid">${monthGrid(p)}</div>
<div class="forge-cols">
<div><p class="forge-mid">${fmtNum(p.hours)}</p><p class="forge-small muted">${esc(sayForged(lang, "forged.hours"))}</p></div>
${
  p.longestStreakWeeks > 0
    ? `<div><p class="forge-mid">${esc(sayForged(lang, "forged.streak", { n: p.longestStreakWeeks }))}</p></div>`
    : ""
}
</div>`,
    ),
  );

  const liftedLines = [
    `<h2 class="forge-h2">${esc(sayForged(lang, "forged.lifted"))}</h2>`,
    p.showWeights && p.volumeKg != null
      ? `<p class="forge-big">${esc(fmtTonnageKg(p.volumeKg))}</p>`
      : `<p class="forge-big">${fmtNum(p.sets)}</p><p class="forge-label">${esc("sets")}</p>`,
    p.showWeights && p.likeA ? `<p class="muted">${esc(sayForged(lang, "forged.liftedLike", { thing: p.likeA }))}</p>` : "",
    p.bestMonth !== null
      ? `<p class="forge-foot ember">${esc(sayForged(lang, "forged.bestMonthLine", { month: monthLong(lang, p.bestMonth, p.year) }))}</p>`
      : "",
  ].join("");
  pages.push(pageShell(2, total, p, liftedLines));

  const improved = p.improved
    .map((row) => `<p class="gain-line">${esc(sayForged(lang, "forged.gainLine", { name: row.name, pct: row.pct }))}</p>`)
    .join("");
  pages.push(
    pageShell(
      3,
      total,
      p,
      `<h2 class="forge-h2">${esc(sayForged(lang, "forged.stronger"))}</h2>
<p class="forge-big">${esc(sayForged(lang, "forged.prs", { n: fmtNum(p.prs) }))}</p>
${improved ? `<div class="gains"><p class="forge-small muted">${esc(sayForged(lang, "forged.improved"))}</p>${improved}</div>` : ""}`,
    ),
  );

  pages.push(
    pageShell(
      4,
      total,
      p,
      `<p class="forge-kicker">${esc(sayForged(lang, "forged.persona.kicker"))}</p>
<h2 class="forge-h2 forge-h1">${esc(sayForged(lang, `forged.persona.${p.persona}` as ForgedKey))}</h2>
<p class="muted forge-lead">${esc(sayForged(lang, `forged.persona.${p.persona}.d` as ForgedKey))}</p>`,
    ),
  );

  const summaryLines = [
    `<li>${fmtNum(p.workouts)} ${esc(sayForged(lang, "forged.workouts"))}</li>`,
    p.showWeights && p.volumeKg != null ? `<li>${esc(fmtTonnageKg(p.volumeKg))}</li>` : `<li>${fmtNum(p.sets)} sets</li>`,
    `<li>${esc(sayForged(lang, `forged.persona.${p.persona}` as ForgedKey))}</li>`,
  ].join("");
  pages.push(
    pageShell(
      5,
      total,
      p,
      `<h2 class="forge-h1">${esc(sayForged(lang, "forged.summary", { year }))}</h2>
<ul class="forge-summary muted">${summaryLines}</ul>`,
    ),
  );

  const inputs = Array.from(
    { length: total },
    (_, i) => `<input type="radio" name="forge-pg" id="forge-pg-${i}" class="forge-pg"${i === 0 ? " checked" : ""}>`,
  ).join("");

  return `<div class="forge-book">${inputs}<div class="forge-deck">${pages.join("")}</div></div>`;
}

export const PAGE_CSP = SHARE_PAGE_CSP;

export const PAGE_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Content-Security-Policy": PAGE_CSP,
  "X-Robots-Tag": "noindex",
  "Cache-Control": "public, max-age=60, s-maxage=300",
};

export function pageHtml(row: ForgedLinkRow | null): string {
  const lang = row?.lang ?? "en";
  const start = siteText(lang).chrome.startFree;
  if (!row) {
    return framePage(
      lang,
      `${sayLink(lang, "link.gone")} · Liftsmith`,
      '<meta name="robots" content="noindex">',
      `<main id="main" class="wrap gone"><div class="card center">${GONE_MASCOT}<h1>${esc(sayLink(lang, "link.gone"))}</h1>
<p class="muted">${esc(sayLink(lang, "link.goneBody"))}</p><a class="btn btn-primary" href="${APP_PATH}">${esc(start)}</a></div></main>`,
      FORGE_STYLE,
      "share",
    );
  }
  const p = row.payload;
  const title = `${sayForged(lang, "forged.summary", { year: forgedYearLabel(p.year) })} · Liftsmith`;
  const desc = sayForged(lang, "forged.kicker");
  const url = forgedUrl(row.id);
  const meta = `<meta name="robots" content="noindex"><meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Liftsmith"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">`;
  const features = `${localPath(lang, "/")}#features`;
  const book = flipbookHtml(lang, row);
  return framePage(
    lang,
    title,
    meta,
    `<main id="main" class="wrap forge-wrap">
${book}
<section class="card try forge-try" aria-labelledby="try-h"><h2 id="try-h" class="try-h">${esc(sayLink(lang, "link.try.recap"))}</h2><p class="muted">${esc(sayPub(lang, "pub.ctaBody"))}</p>
<a class="btn btn-primary" href="${APP_PATH}">${esc(sayLink(lang, "link.get"))}</a><a class="quiet" href="${esc(features)}">${esc(sayPub(lang, "pub.ctaFeatures"))} ›</a></section></main>`,
    FORGE_STYLE,
    "share",
  );
}

const FORGE_STYLE = `
.forge-wrap{display:grid;gap:20px;padding-top:20px;padding-bottom:48px;justify-items:center}
.forge-book{width:min(100%,26rem);position:relative}
.forge-pg{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0)}
.forge-deck{position:relative}
.forge-page{display:none;min-height:28rem;padding:20px;border-radius:20px;border:1px solid var(--line);
background:linear-gradient(165deg,rgb(28 36 52/.95),rgb(12 16 24/.98));box-shadow:0 20px 50px -24px rgb(0 0 0/.75)}
${Array.from({ length: 6 }, (_, i) => `#forge-pg-${i}:checked ~ .forge-deck #forge-page-${i}{display:flex;flex-direction:column}`).join("")}
.ribbon-block{margin-bottom:16px}.ribbon-meta{display:flex;justify-content:space-between;font-size:.65rem;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--faint);margin-bottom:4px}.ribbon{display:flex;gap:3px}.ribbon-seg{flex:1;height:6px;border-radius:999px}
.forge-kicker{font-size:.75rem;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:0}
.forge-h1{font-size:clamp(1.75rem,6vw,2.5rem);font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:.5rem 0}
.forge-h2{font-size:1.25rem;font-weight:700;margin:0 0 12px}
.forge-accent{color:var(--accent)}
.forge-big{font-size:2.5rem;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.02em;margin:12px 0 4px}
.forge-mid{font-size:1.5rem;font-weight:700;font-variant-numeric:tabular-nums;margin:0}
.forge-label,.forge-small{font-size:.75rem;text-transform:uppercase;letter-spacing:.06em;font-weight:600}
.forge-brand{margin-top:auto;padding-top:24px;font-size:.75rem;color:var(--faint)}
.forge-name{margin-top:12px;font-weight:600}
.month-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 0}
.month-cell{display:block;padding:6px 4px;border-radius:12px;background:rgb(255 255 255/.04);text-align:center}
.month-label{font-size:.62rem;text-transform:uppercase;color:var(--faint);display:block}
.month-num{font-size:.875rem;font-weight:700;font-variant-numeric:tabular-nums;display:block}
.forge-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:auto;padding-top:16px}
.forge-foot{margin-top:auto;padding-top:20px;font-weight:600}.ember{color:var(--ember)}
.gains{margin-top:16px}.gain-line{font-size:.875rem;margin:4px 0}
.forge-lead{font-size:1.05rem;line-height:1.45}
.forge-summary{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:6px;font-size:.9375rem}
.forge-pager{display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:20px;gap:8px}
.forge-prev,.forge-next{display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--raised);cursor:pointer;font-size:1.25rem;font-weight:700}
.forge-prev.dim,.forge-next.dim{opacity:.35;pointer-events:none}
.forge-dots{display:flex;gap:6px;flex:1;justify-content:center}
.forge-dot{display:block;width:8px;height:8px;border-radius:999px;background:var(--line);cursor:pointer}
.forge-dot.on{background:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 40%,transparent)}
.forge-try{width:min(100%,26rem)}
:root{--accent:#4c8dff;--ember:#ff8a3d;--raised:rgb(255 255 255/.06);--faint:rgb(255 255 255/.45)}
`;
