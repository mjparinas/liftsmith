// Connecting an AI assistant to a lifter's account (Melvin approved it, 2026-12-04; docs/decisions/ai-assistant.md).
// Our own small OAuth 2.1 server for one resource, the read-only MCP endpoint at /api/mcp/:
// - Discovery: Protected Resource Metadata (RFC 9728) and Authorization Server Metadata (RFC 8414), served from
//   /.well-known/ through rewrites, and a 401 from /api/mcp/ that points at them.
// - Clients identify by a Client ID Metadata Document (assistantClient.ts). No dynamic registration, no secrets.
// - Authorization code with PKCE (S256 only), redirect address matched exactly, the resource named (RFC 8707).
// - Consent happens inside the web app (#/assistant-consent/<id>), where the lifter is signed in with the app's own
//   Bearer session; the page sends Allow or Deny here and the browser goes back to the assistant.
// - Tokens are random and stored only as SHA-256 hashes, like account sessions: an access token lasts an hour and is
//   bound to the MCP resource, a refresh token 60 days and is replaced at every use. A refresh token presented a second
//   time means it was copied, so the whole link ends. An authorization code works once.
// - The two kinds of token never cross: assistant tokens carry a prefix that sessionOf (accounts.ts) refuses, and
//   /api/mcp/ looks only in assistant_tokens, so an app session can't read through MCP and an assistant can't sync.
// - Each link needs Pro and an adult on every request (assistantMcp.ts); at most 5 per account; the admin flag
//   `assistantLink` turns the whole thing off.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import { allowed, FLAGS } from "@/lib/flags";
import { SITE_URL } from "@/lib/site";

import { accessFor } from "./access";
import { checkClientDoc, clientUrl, fetchClientDoc, redirectMatches } from "./assistantClient";
import { batch, query, run } from "./db";
import { isMinor } from "./teams";

export const SCOPES = ["training", "body", "recovery", "injuries", "food"] as const;
export type Scope = (typeof SCOPES)[number];
/** What the lifter can choose at consent; training is always on. */
export const OPT_IN: readonly Scope[] = ["body", "recovery", "injuries", "food"];

export const REQUEST_MS = 10 * 60_000;
export const CODE_MS = 5 * 60_000;
export const ACCESS_MS = 60 * 60_000;
export const REFRESH_MS = 60 * 86_400_000;
export const MAX_LINKS = 5;

/** Prefixes of our two assistant tokens; sessionOf refuses anything that starts with them. */
export const ACCESS_PREFIX = "lsa_";
export const REFRESH_PREFIX = "lsr_";
export const isAssistantToken = (t: string) => t.startsWith(ACCESS_PREFIX) || t.startsWith(REFRESH_PREFIX);

const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const rand = (n = 32) => randomBytes(n).toString("base64url");

// ---------- Addresses ----------

/** The site's own origin: the configured address, or the request's own while developing. */
export function siteOrigin(req?: Request): string {
  if (process.env.NODE_ENV !== "production" && req && !process.env.NEXT_PUBLIC_SITE_URL) return new URL(req.url).origin;
  return SITE_URL.replace(/\/+$/, "");
}
export const resourceOf = (origin: string) => `${origin}/api/mcp/`;
export const consentUrl = (origin: string, id: string) => `${origin}/app/#/assistant-consent/${id}`;
/** Where the 401 sends a client to learn how to sign in. */
export const resourceMetadataUrl = (origin: string) => `${origin}/.well-known/oauth-protected-resource/api/mcp/`;

/** RFC 9728: the MCP endpoint and who signs in for it. */
export function protectedResourceMetadata(origin: string) {
  return {
    resource: resourceOf(origin),
    authorization_servers: [origin],
    scopes_supported: [...SCOPES],
    bearer_methods_supported: ["header"],
    resource_name: "Liftsmith",
    resource_documentation: `${origin}/features/`,
  };
}

/** RFC 8414, with the CIMD flag MCP clients look for. No registration endpoint: client ids are metadata addresses. */
export function authorizationServerMetadata(origin: string) {
  return {
    issuer: origin,
    authorization_endpoint: `${origin}/api/assistant/authorize/`,
    token_endpoint: `${origin}/api/assistant/token/`,
    revocation_endpoint: `${origin}/api/assistant/revoke/`,
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    revocation_endpoint_auth_methods_supported: ["none"],
    scopes_supported: [...SCOPES],
    authorization_response_iss_parameter_supported: true,
    client_id_metadata_document_supported: true,
    service_documentation: `${origin}/features/`,
  };
}

// ---------- The kill switch ----------

/** The admin flag `assistantLink` (default on). A broken stored value counts as the default. */
export async function assistantOn(): Promise<boolean> {
  const [row] = await query<{ value: string }>("SELECT value FROM feature_flags WHERE name = 'assistantLink'");
  if (!row) return FLAGS.assistantLink.default;
  try {
    const v = JSON.parse(String(row.value)) as unknown;
    return allowed("assistantLink", v) ? v === true : FLAGS.assistantLink.default;
  } catch {
    return FLAGS.assistantLink.default;
  }
}

// ---------- Authorize ----------

export type AuthorizeResult =
  /** Shown to the person in the browser; nothing is sent to the assistant (its redirect couldn't be trusted yet). */
  { kind: "page"; status: number; message: string } | { kind: "redirect"; url: string };

export interface AuthorizeDeps {
  fetchDoc?: (url: URL) => Promise<unknown>;
  now?: number;
}

const B64URL = /^[A-Za-z0-9_-]+$/;

/** Builds the redirect back to the assistant, with our issuer (RFC 9207) so it can tell which server answered. */
function back(redirect: string, params: Record<string, string>, origin: string): string {
  const u = new URL(redirect);
  for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v);
  u.searchParams.set("iss", origin);
  return u.toString();
}

/** Whether a `resource` names our MCP endpoint (with or without its trailing slash). Missing means ours. */
export function resourceOk(raw: unknown, origin: string): boolean {
  if (raw === undefined || raw === null || raw === "") return true;
  const want = resourceOf(origin);
  return raw === want || raw === want.replace(/\/$/, "");
}

/** GET /api/assistant/authorize/: checks the request and the assistant, keeps it, and sends the browser to consent. */
export async function authorize(p: URLSearchParams, origin: string, deps: AuthorizeDeps = {}): Promise<AuthorizeResult> {
  const now = deps.now ?? Date.now();
  const page = (message: string, status = 400): AuthorizeResult => ({ kind: "page", status, message });
  if (!(await assistantOn())) return page("Connecting an AI assistant is switched off for now. Try again later.", 503);
  const clientId = p.get("client_id") ?? "";
  const url = clientUrl(clientId);
  if (!url) return page("This assistant's client_id must be an HTTPS address of its metadata document.");
  let raw: unknown;
  try {
    raw = await (deps.fetchDoc ?? fetchClientDoc)(url);
  } catch {
    return page("Couldn't read this assistant's metadata document. Try again in a moment.", 502);
  }
  const doc = checkClientDoc(raw, clientId);
  if (typeof doc === "string") return page(doc);
  const redirect = p.get("redirect_uri");
  if (!redirectMatches(doc, redirect)) return page("This redirect_uri isn't one the assistant's metadata lists.");
  // From here on, errors go back to the assistant, as OAuth asks.
  const state = p.get("state") ?? "";
  const fail = (error: string, description: string): AuthorizeResult => ({
    kind: "redirect",
    url: back(redirect, { error, error_description: description, state }, origin),
  });
  if (state.length > 500) return fail("invalid_request", "state is too long");
  if (p.get("response_type") !== "code") return fail("unsupported_response_type", "Only response_type=code");
  const challenge = p.get("code_challenge") ?? "";
  if (p.get("code_challenge_method") !== "S256" || challenge.length < 43 || challenge.length > 128 || !B64URL.test(challenge))
    return fail("invalid_request", "PKCE with code_challenge_method=S256 is required");
  const resource = p.get("resource");
  if (!resourceOk(resource, origin)) return fail("invalid_target", "Unknown resource");
  const id = rand(24);
  // Old requests and codes go here, where new ones are made (an expired code can't be traded, so reuse needn't be seen).
  await run("DELETE FROM assistant_requests WHERE expires_at < ?", [now]);
  await run("DELETE FROM assistant_codes WHERE expires_at < ?", [now - CODE_MS]);
  await run(
    `INSERT INTO assistant_requests (id, client_id, client_name, redirect_uri, state, challenge, resource, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, clientId, doc.name, redirect, state, challenge, resourceOf(origin), now + REQUEST_MS],
  );
  return { kind: "redirect", url: consentUrl(origin, id) };
}

// ---------- Consent (the web app, signed in) ----------

interface RequestRow {
  id: string;
  client_id: string;
  client_name: string;
  redirect_uri: string;
  state: string;
  challenge: string;
  resource: string;
  expires_at: number;
  used_at: number | null;
}

const hostOf = (u: string) => {
  try {
    return new URL(u).host;
  } catch {
    return "";
  }
};

export interface ConsentInfo {
  name: string;
  /** Where the assistant's metadata lives (its client_id's host). */
  site: string;
  /** Where Allow sends the browser. */
  redirect: string;
  /** What this account already lets this assistant read, when it's connected already. */
  existing: Scope[] | null;
  pro: boolean;
  minor: boolean;
  /** Already at MAX_LINKS other assistants. */
  full: boolean;
}

async function liveRequest(id: unknown, now: number): Promise<RequestRow | null> {
  if (typeof id !== "string" || id.length > 64 || !B64URL.test(id)) return null;
  const [r] = await query<RequestRow>("SELECT * FROM assistant_requests WHERE id = ?", [id]);
  return r && r.used_at == null && Number(r.expires_at) >= now ? r : null;
}

async function emailOf(accountId: string): Promise<string | null> {
  const [r] = await query<{ email: string | null }>("SELECT email FROM accounts WHERE id = ?", [accountId]);
  return r?.email ? String(r.email) : null;
}

export const parseScopes = (s: unknown): Scope[] =>
  typeof s === "string" ? SCOPES.filter((x) => s.split(" ").includes(x)) : (["training"] as Scope[]);

/** What the consent screen shows, or null when the request is unknown, used or older than ten minutes. */
export async function consentInfo(accountId: string, id: unknown, now = Date.now()): Promise<ConsentInfo | null> {
  const r = await liveRequest(id, now);
  if (!r) return null;
  const links = await query<{ client_id: string; scopes: string }>("SELECT client_id, scopes FROM assistant_links WHERE account_id = ?", [
    accountId,
  ]);
  const mine = links.find((l) => l.client_id === r.client_id);
  return {
    name: String(r.client_name),
    site: hostOf(String(r.client_id)),
    redirect: hostOf(String(r.redirect_uri)),
    existing: mine ? parseScopes(mine.scopes) : null,
    pro: (await accessFor(accountId, await emailOf(accountId), now)).pro,
    minor: await isMinor(accountId, now),
    full: !mine && links.length >= MAX_LINKS,
  };
}

export interface Decision {
  allow: boolean;
  /** The opt-ins the lifter switched on; anything else is ignored. */
  body?: unknown;
  recovery?: unknown;
  injuries?: unknown;
  food?: unknown;
  /** The browser's time zone, so weeks and days match the app's (assistantData.ts). */
  tz?: unknown;
}

export type DecideResult = { redirect: string } | { error: "expired" | "pro" | "minor" | "full" | "off" };

/** IANA zone names only, checked by Intl. */
export function cleanTz(v: unknown): string {
  if (typeof v !== "string" || v.length > 64 || !/^[A-Za-z0-9_+\-/]+$/.test(v)) return "";
  try {
    new Intl.DateTimeFormat("en", { timeZone: v });
    return v;
  } catch {
    return "";
  }
}

/** The lifter's Allow or Deny. Allow makes (or updates) the link and a one-use code for the assistant. */
export async function decide(accountId: string, id: unknown, d: Decision, origin: string, now = Date.now()): Promise<DecideResult> {
  const r = await liveRequest(id, now);
  if (!r) return { error: "expired" };
  const redirect = String(r.redirect_uri);
  if (!d.allow) {
    const used = await query("UPDATE assistant_requests SET used_at = ? WHERE id = ? AND used_at IS NULL RETURNING id", [now, r.id]);
    if (!used.length) return { error: "expired" };
    return {
      redirect: back(redirect, { error: "access_denied", error_description: "The lifter said no", state: String(r.state) }, origin),
    };
  }
  if (!(await assistantOn())) return { error: "off" };
  if (await isMinor(accountId, now)) return { error: "minor" };
  if (!(await accessFor(accountId, await emailOf(accountId), now)).pro) return { error: "pro" };
  const links = await query<{ id: string; client_id: string }>("SELECT id, client_id FROM assistant_links WHERE account_id = ?", [
    accountId,
  ]);
  const mine = links.find((l) => l.client_id === r.client_id);
  if (!mine && links.length >= MAX_LINKS) return { error: "full" };
  // One use: whoever marks it first goes on; a second Allow from another tab gets "expired".
  const used = await query("UPDATE assistant_requests SET used_at = ? WHERE id = ? AND used_at IS NULL AND expires_at >= ? RETURNING id", [
    now,
    r.id,
    now,
  ]);
  if (!used.length) return { error: "expired" };
  const scopes: Scope[] = ["training", ...OPT_IN.filter((s) => d[s as "body" | "recovery" | "injuries" | "food"] === true)];
  const linkId = mine ? String(mine.id) : rand(12);
  const code = rand();
  const tz = cleanTz(d.tz);
  await batch([
    {
      sql: `INSERT INTO assistant_links (id, account_id, client_id, name, host, scopes, created_at, last_used) VALUES (?, ?, ?, ?, ?, ?, ?, NULL)
            ON CONFLICT (account_id, client_id) DO UPDATE SET name = excluded.name, host = excluded.host, scopes = excluded.scopes`,
      args: [linkId, accountId, r.client_id, r.client_name, hostOf(redirect), scopes.join(" "), now],
    },
    {
      sql: `INSERT INTO assistant_codes (code_hash, link_id, client_id, redirect_uri, challenge, resource, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [hash(code), linkId, r.client_id, redirect, r.challenge, r.resource, now + CODE_MS],
    },
    // Changed scopes change what the assistant may see, so its old summaries go.
    { sql: "DELETE FROM assistant_snapshots WHERE account_id = ?", args: [accountId] },
    ...(tz
      ? [
          {
            sql: `INSERT INTO assistant_plans (account_id, tz, updated_at) VALUES (?, ?, ?)
                  ON CONFLICT (account_id) DO UPDATE SET tz = excluded.tz`,
            args: [accountId, tz, now],
          },
        ]
      : []),
  ]);
  return { redirect: back(redirect, { code, state: String(r.state) }, origin) };
}

// ---------- Token endpoint ----------

export type TokenResult =
  | { status: 200; body: { access_token: string; token_type: "Bearer"; expires_in: number; refresh_token: string; scope: string } }
  | { status: 400 | 401 | 503; body: { error: string; error_description?: string } };

const oauthError = (error: string, description?: string, status: 400 | 401 | 503 = 400): TokenResult => ({
  status,
  body: { error, ...(description ? { error_description: description } : {}) },
});

/** PKCE S256: base64url(SHA-256(verifier)) equals the challenge, compared in constant time. */
export function pkceOk(verifier: unknown, challenge: string): boolean {
  if (typeof verifier !== "string" || verifier.length < 43 || verifier.length > 128 || !/^[A-Za-z0-9._~-]+$/.test(verifier)) return false;
  const a = Buffer.from(createHash("sha256").update(verifier).digest("base64url"));
  const b = Buffer.from(challenge);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function issue(linkId: string, resource: string, scopes: string, now: number): Promise<TokenResult> {
  const access = ACCESS_PREFIX + rand();
  const refresh = REFRESH_PREFIX + rand();
  await batch([
    {
      sql: "INSERT INTO assistant_tokens (token_hash, link_id, kind, resource, expires_at) VALUES (?, ?, 'access', ?, ?)",
      args: [hash(access), linkId, resource, now + ACCESS_MS],
    },
    {
      sql: "INSERT INTO assistant_tokens (token_hash, link_id, kind, resource, expires_at) VALUES (?, ?, 'refresh', ?, ?)",
      args: [hash(refresh), linkId, resource, now + REFRESH_MS],
    },
    // Tidy as we go: this link's expired tokens (used refresh tokens included, once they'd have expired anyway).
    { sql: "DELETE FROM assistant_tokens WHERE link_id = ? AND expires_at < ?", args: [linkId, now] },
  ]);
  return {
    status: 200,
    body: { access_token: access, token_type: "Bearer", expires_in: ACCESS_MS / 1000, refresh_token: refresh, scope: scopes },
  };
}

/** Ends a link: its tokens and codes go, then the link. */
export function linkDeletes(linkId: string) {
  return [
    { sql: "DELETE FROM assistant_tokens WHERE link_id = ?", args: [linkId] },
    { sql: "DELETE FROM assistant_codes WHERE link_id = ?", args: [linkId] },
    { sql: "DELETE FROM assistant_links WHERE id = ?", args: [linkId] },
  ];
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** A token or revoke request's fields, from a form (as OAuth asks) or JSON body of at most 8 KB. */
export async function oauthFields(req: Request): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get("content-length") ?? 0) > 8_000) return null;
  const raw = await req.text();
  if (raw.length > 8_000) return null;
  if ((req.headers.get("content-type") ?? "").includes("application/json")) {
    try {
      const v = JSON.parse(raw) as unknown;
      return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
  return Object.fromEntries(new URLSearchParams(raw));
}

/** POST /api/assistant/token/: an authorization code or a refresh token for a new pair of tokens. */
export async function token(p: Record<string, unknown>, origin: string, now = Date.now()): Promise<TokenResult> {
  if (!(await assistantOn())) return oauthError("temporarily_unavailable", "Switched off for now", 503);
  const grant = str(p.grant_type);
  const clientId = str(p.client_id);
  if (!resourceOk(p.resource, origin)) return oauthError("invalid_target");
  if (grant === "authorization_code") {
    const code = str(p.code);
    if (!code || code.length > 100) return oauthError("invalid_grant");
    const h = hash(code);
    const [c] = await query<{
      link_id: string;
      client_id: string;
      redirect_uri: string;
      challenge: string;
      resource: string;
      expires_at: number;
    }>("UPDATE assistant_codes SET used_at = ? WHERE code_hash = ? AND used_at IS NULL AND expires_at >= ? RETURNING *", [now, h, now]);
    if (!c) {
      // A code used twice may have been stolen on the way: the tokens it gave are withdrawn (RFC 6749 4.1.2).
      const [old] = await query<{ link_id: string }>("SELECT link_id FROM assistant_codes WHERE code_hash = ? AND used_at IS NOT NULL", [
        h,
      ]);
      if (old) await run("DELETE FROM assistant_tokens WHERE link_id = ?", [old.link_id]);
      return oauthError("invalid_grant", "The code is unknown, used or expired");
    }
    if (c.client_id !== clientId) return oauthError("invalid_grant", "client_id doesn't match");
    if (c.redirect_uri !== str(p.redirect_uri)) return oauthError("invalid_grant", "redirect_uri doesn't match");
    if (!pkceOk(p.code_verifier, String(c.challenge))) return oauthError("invalid_grant", "code_verifier doesn't match");
    const [link] = await query<{ scopes: string }>("SELECT scopes FROM assistant_links WHERE id = ?", [c.link_id]);
    if (!link) return oauthError("invalid_grant", "The connection was removed");
    return issue(String(c.link_id), String(c.resource), String(link.scopes), now);
  }
  if (grant === "refresh_token") {
    const t = str(p.refresh_token);
    if (!t.startsWith(REFRESH_PREFIX) || t.length > 100) return oauthError("invalid_grant");
    const h = hash(t);
    const [row] = await query<{ link_id: string; resource: string; expires_at: number; used_at: number | null }>(
      "SELECT link_id, resource, expires_at, used_at FROM assistant_tokens WHERE token_hash = ? AND kind = 'refresh'",
      [h],
    );
    if (!row || Number(row.expires_at) < now) return oauthError("invalid_grant", "Unknown or expired refresh token");
    const [link] = await query<{ client_id: string; scopes: string }>("SELECT client_id, scopes FROM assistant_links WHERE id = ?", [
      row.link_id,
    ]);
    if (!link) return oauthError("invalid_grant", "The connection was removed");
    if (link.client_id !== clientId) return oauthError("invalid_grant", "client_id doesn't match");
    // Rotation: the token works once. A second use means someone else has a copy, so the link ends for both.
    const used =
      row.used_at == null
        ? await query("UPDATE assistant_tokens SET used_at = ? WHERE token_hash = ? AND used_at IS NULL RETURNING token_hash", [now, h])
        : [];
    if (!used.length) {
      await batch(linkDeletes(String(row.link_id)));
      return oauthError("invalid_grant", "This refresh token was already used; the connection has ended");
    }
    return issue(String(row.link_id), String(row.resource), String(link.scopes), now);
  }
  return oauthError("unsupported_grant_type");
}

/** POST /api/assistant/revoke/ (RFC 7009): a refresh token ends the link; an access token just stops working. */
export async function revoke(p: Record<string, unknown>): Promise<void> {
  const t = str(p.token);
  if (!t || t.length > 100 || !isAssistantToken(t)) return;
  const [row] = await query<{ link_id: string; kind: string }>("SELECT link_id, kind FROM assistant_tokens WHERE token_hash = ?", [
    hash(t),
  ]);
  if (!row) return;
  const [link] = await query<{ client_id: string }>("SELECT client_id FROM assistant_links WHERE id = ?", [row.link_id]);
  // Only the client the token was issued to may revoke it.
  if (!link || link.client_id !== str(p.client_id)) return;
  if (row.kind === "refresh") await batch(linkDeletes(String(row.link_id)));
  else await run("DELETE FROM assistant_tokens WHERE token_hash = ?", [hash(t)]);
}

// ---------- Reading through MCP ----------

export interface Link {
  id: string;
  accountId: string;
  clientId: string;
  name: string;
  scopes: Scope[];
  lastUsed: number | null;
}

/**
 * The link behind an MCP request's access token, or null: only our access tokens, unexpired, issued for this very
 * resource, on a link that still exists. An app session token is never looked up here.
 */
export async function linkOf(req: Request, origin: string, now = Date.now()): Promise<Link | null> {
  const auth = req.headers.get("authorization") ?? "";
  const t = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!t.startsWith(ACCESS_PREFIX) || t.length > 100) return null;
  const [row] = await query<{
    link_id: string;
    resource: string;
    expires_at: number;
    account_id: string;
    client_id: string;
    name: string;
    scopes: string;
    last_used: number | null;
  }>(
    `SELECT t.link_id, t.resource, t.expires_at, l.account_id, l.client_id, l.name, l.scopes, l.last_used
     FROM assistant_tokens t JOIN assistant_links l ON l.id = t.link_id WHERE t.token_hash = ? AND t.kind = 'access'`,
    [hash(t)],
  );
  if (!row || Number(row.expires_at) < now || row.resource !== resourceOf(origin)) return null;
  return {
    id: String(row.link_id),
    accountId: String(row.account_id),
    clientId: String(row.client_id),
    name: String(row.name),
    scopes: parseScopes(row.scopes),
    lastUsed: row.last_used == null ? null : Number(row.last_used),
  };
}

/** Notes the link was just used (for "Last read" in Settings), at most once a minute. */
export async function touchLink(link: Link, now = Date.now()): Promise<void> {
  if (link.lastUsed != null && now - link.lastUsed < 60_000) return;
  await run("UPDATE assistant_links SET last_used = ? WHERE id = ?", [now, link.id]);
}

// ---------- Settings › Connected apps ----------

export interface LinkInfo {
  id: string;
  name: string;
  host: string;
  scopes: Scope[];
  createdAt: number;
  lastUsed: number | null;
}

export async function linksOf(accountId: string): Promise<LinkInfo[]> {
  const rows = await query<{ id: string; name: string; host: string; scopes: string; created_at: number; last_used: number | null }>(
    "SELECT id, name, host, scopes, created_at, last_used FROM assistant_links WHERE account_id = ? ORDER BY created_at",
    [accountId],
  );
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    host: String(r.host),
    scopes: parseScopes(r.scopes),
    createdAt: Number(r.created_at),
    lastUsed: r.last_used == null ? null : Number(r.last_used),
  }));
}

/** Whether the account has any assistant connected (sync tells the phone, so it sends today's plan). */
export async function hasLink(accountId: string): Promise<boolean> {
  const rows = await query("SELECT 1 FROM assistant_links WHERE account_id = ? LIMIT 1", [accountId]);
  return rows.length > 0;
}

/** Disconnect, from Settings: one of the account's own links. With none left, the plan and summaries go too. */
export async function disconnect(accountId: string, linkId: unknown): Promise<boolean> {
  if (typeof linkId !== "string" || linkId.length > 64) return false;
  const [l] = await query<{ id: string }>("SELECT id FROM assistant_links WHERE id = ? AND account_id = ?", [linkId, accountId]);
  if (!l) return false;
  await batch(linkDeletes(linkId));
  if (!(await hasLink(accountId))) await batch(assistantDataDeletes(accountId));
  else await run("DELETE FROM assistant_snapshots WHERE account_id = ?", [accountId]);
  return true;
}

/** What only exists for connected assistants: the plan the phone sent and the summaries. */
export function assistantDataDeletes(accountId: string) {
  return [
    { sql: "DELETE FROM assistant_snapshots WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM assistant_plans WHERE account_id = ?", args: [accountId] },
  ];
}

/** Deleting or resetting an account ends every assistant link and forgets everything kept for them. */
export function assistantDeletes(accountId: string) {
  const links = "SELECT id FROM assistant_links WHERE account_id = ?";
  return [
    { sql: `DELETE FROM assistant_tokens WHERE link_id IN (${links})`, args: [accountId] },
    { sql: `DELETE FROM assistant_codes WHERE link_id IN (${links})`, args: [accountId] },
    { sql: "DELETE FROM assistant_links WHERE account_id = ?", args: [accountId] },
    ...assistantDataDeletes(accountId),
  ];
}
