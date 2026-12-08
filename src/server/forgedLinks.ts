// Opt-in public Forged year links (docs/decisions/forged.md). The interactive page is the React flipbook
// at /forged/<id>/; this module stores the snapshot and the title the page advertises.
import { forgedYearLabel } from "@/lib/forged";
import { parsePublicPayload, type ForgedPublicPayload } from "@/lib/forgedPublic";
import { isMsgLang, type MsgLang } from "@/lib/messageText";
import { SITE_URL } from "@/lib/site";
import * as forgedText from "@/locales/text/forged";
import * as link from "@/locales/text/link";

import { query, rateLimit, run } from "./db";
import { isId, newId } from "./shareLinks";

export { isId };

export const LIMITS = {
  perAccount: 20,
  perDay: 10,
  /** Stored JSON snapshot. Rich charts (days, muscles, monthly volume) need more than the first slim pages. */
  payload: 32_768,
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

export function idFrom(req: Request): string {
  const u = new URL(req.url);
  const found = [...u.searchParams.getAll("id"), /\/forged\/([^/]+)/.exec(u.pathname)?.[1] ?? ""].map((x) => x.replace(/\/+$/, ""));
  return found.find(isId) ?? "";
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

/** Where /api/forged/page/ sends the browser. Null when the id isn't a link id. Keeps ?invite=. */
export function forgedPageRedirect(url: string): string | null {
  const id = idFrom(new Request(url));
  if (!isId(id)) return null;
  const from = new URL(url);
  const dest = new URL(`/forged/${id}/`, from.origin);
  const invite = from.searchParams.get("invite");
  if (invite) dest.searchParams.set("invite", invite);
  return `${dest.pathname}${dest.search}`;
}

export type ForgedPageMeta = {
  title: string;
  description: string;
  url: string;
};

/** Title and description for /forged/<id>/ (noindex). The page itself is the React flipbook. */
export function forgedPageMeta(row: ForgedLinkRow | null): ForgedPageMeta {
  const lang = row?.lang ?? "en";
  if (!row) {
    return {
      title: `${sayLink(lang, "link.gone")} · Liftsmith`,
      description: sayLink(lang, "link.goneBody"),
      url: SITE_URL,
    };
  }
  return {
    title: `${sayForged(lang, "forged.summary", { year: forgedYearLabel(row.payload.year) })} · Liftsmith`,
    description: sayForged(lang, "forged.kicker"),
    url: forgedUrl(row.id),
  };
}
