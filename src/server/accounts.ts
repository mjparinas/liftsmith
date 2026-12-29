// Optional accounts (AGENTS.md "Accounts and sign-in"). An account exists only to sync and back up the
// lifter's own data; the app works fully without one. Sign-in is Google, Apple, or a six-digit code sent by
// email. Each method is an identity on the account, and methods with the same verified email land on the
// same account. The device gets a random session token; the server keeps only its hash.
import { createHash, createPrivateKey, randomBytes, randomInt, sign } from "node:crypto";

import { accessFor, type Access } from "./access";
import { seesAdminRow } from "./adminAuth";
import { assistantDeletes, isAssistantToken } from "./assistantAuth";
import { coachCleanup } from "./coach";
import { coachAiDeletes } from "./coachAi";
import { endPair, forgetCoachPay } from "./coachPay";
import { programCleanup } from "./coachPrograms";
import { communityCleanup } from "./community";
import { forgetAll } from "./connect";
import { batch, query, rateLimit, run } from "./db";
import { earnedDeletes } from "./earnedPro";
import { dropVideosOf } from "./formVideos";
import { claimDeletes } from "./gymClaims";
import { classDeletes } from "./gymClasses";
import { gymDeletes } from "./gymDirectory";
import { extrasDeletes } from "./gymExtras";
import { visitDeletes } from "./gymInsights";
import { placeReportDeletes } from "./gymPlaceReports";
import { placeDeletes } from "./gymPlaces";
import { posterDeletes } from "./gymPosters";
import { clientIp } from "./http";
import { verifiedEmail, verifyIdToken, type Claims, type Provider } from "./idToken";
import { allowStrangerMail } from "./mailCap";
import { programReviewCleanup } from "./programReviews";
import { codeMail } from "./reminderEmails";
import { forgetReminderSubs } from "./remindersDb";
import { isReviewEmail, reviewCodeMatches } from "./review";
import { libraryCleanup } from "./routineLibrary";
import { socialDeletes } from "./social";
import { forgetStripe } from "./stripe";
import { teamDeletes } from "./teams";
import { sessionDeletes } from "./teamSessions";
import { dropVoicesOf } from "./voiceMessages";

export const SESSION_MS = 365 * 86_400_000;
/** How often use pushes the expiry forward again (sliding renewal on every platform: web, Android and iOS). */
export const RENEW_MS = 86_400_000;
const CODE_MS = 10 * 60_000;
const CODE_TRIES = 5;
const CODES_A_DAY = 5;

const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const token = () => randomBytes(32).toString("base64url");
const newId = () => randomBytes(12).toString("base64url");

export interface AccountInfo {
  id: string;
  email: string | null;
  providers: string[];
  createdAt: number;
  /** Pro on the account from any source: the review account, a lifetime code, the web (Stripe) or a linked store subscription (access.ts). */
  pro: boolean;
  proVia: Access["via"];
  sub: Access["sub"];
  /** The account's verified address is on ADMIN_EMAILS or SUPPORT_EMAILS (adminAuth.ts), so the app shows Settings ›
   *  Admin panel. It opens the panel and nothing else: the panel still asks for its own sign-in and two-step. */
  staff: boolean;
}

export type Platform = "web" | "android" | "ios";
export const platformOf = (v: unknown): Platform => (v === "android" || v === "ios" ? v : "web");

export async function accountInfo(id: string): Promise<AccountInfo | null> {
  const rows = await query<{ email: string | null; created_at: number }>("SELECT email, created_at FROM accounts WHERE id = ?", [id]);
  if (!rows[0]) return null;
  const ids = await query<{ provider: string }>("SELECT DISTINCT provider FROM account_identities WHERE account_id = ? ORDER BY provider", [
    id,
  ]);
  const email = rows[0].email ? String(rows[0].email) : null;
  return {
    id,
    email,
    providers: ids.map((r) => String(r.provider)),
    createdAt: Number(rows[0].created_at),
    ...(await access(id, email)),
  };
}

async function access(id: string, email: string | null): Promise<Pick<AccountInfo, "pro" | "proVia" | "sub" | "staff">> {
  const a = await accessFor(id, email);
  return { pro: a.pro, proVia: a.via, sub: a.sub, staff: !!email && seesAdminRow(email.trim().toLowerCase()) };
}

/** The account's Pro and where it comes from (access.ts). Sync sends it on every round. */
export async function accountAccess(id: string): Promise<Pick<AccountInfo, "pro" | "proVia" | "sub" | "staff">> {
  const rows = await query<{ email: string | null }>("SELECT email FROM accounts WHERE id = ?", [id]);
  return access(id, rows[0]?.email ? String(rows[0].email) : null);
}

/** Whether the account has Pro from any source. */
export async function accountPro(id: string): Promise<boolean> {
  return (await accountAccess(id)).pro;
}

/** Finds or makes the account for an identity, joining accounts by verified email. */
async function accountFor(
  provider: string,
  subject: string,
  email: string | null,
  now: number,
  extra: { appleRefresh?: string | null } = {},
): Promise<string> {
  const known = await query<{ account_id: string }>("SELECT account_id FROM account_identities WHERE provider = ? AND subject = ?", [
    provider,
    subject,
  ]);
  if (known[0]) {
    const id = String(known[0].account_id);
    if (extra.appleRefresh)
      await run("UPDATE account_identities SET apple_refresh = ? WHERE provider = ? AND subject = ?", [
        extra.appleRefresh,
        provider,
        subject,
      ]);
    return id;
  }
  let id: string | null = null;
  if (email) {
    const same = await query<{ id: string }>("SELECT id FROM accounts WHERE email = ? ORDER BY created_at LIMIT 1", [email]);
    id = same[0] ? String(same[0].id) : null;
  }
  const stmts = [];
  if (!id) {
    id = newId();
    stmts.push({ sql: "INSERT INTO accounts (id, email, created_at, last_seen) VALUES (?, ?, ?, ?)", args: [id, email, now, now] });
  }
  stmts.push({
    sql: "INSERT INTO account_identities (provider, subject, account_id, email, created_at, apple_refresh) VALUES (?, ?, ?, ?, ?, ?)",
    args: [provider, subject, id, email, now, extra.appleRefresh ?? null],
  });
  await batch(stmts);
  return id;
}

async function startSession(accountId: string, platform: Platform, now: number): Promise<{ token: string; account: AccountInfo }> {
  const t = token();
  await run(
    "INSERT INTO account_sessions (token_hash, account_id, created_at, expires_at, last_seen, platform) VALUES (?, ?, ?, ?, ?, ?)",
    [hash(t), accountId, now, now + SESSION_MS, now, platform],
  );
  await run("UPDATE accounts SET last_seen = ? WHERE id = ?", [now, accountId]);
  return { token: t, account: (await accountInfo(accountId))! };
}

export type Result = { code: number; body: Record<string, unknown> };

export interface ProviderInput {
  idToken: string;
  nonce: string;
  /** Apple's one-time authorization code, exchanged for a refresh token so deleting the account can revoke it. */
  code?: string;
  platform: Platform;
}

export interface Deps {
  verify?: typeof verifyIdToken;
  appleRefresh?: (code: string, clientId: string) => Promise<string | null>;
  now?: number;
}

export async function signInWith(p: Provider, input: ProviderInput, deps: Deps = {}): Promise<Result> {
  const now = deps.now ?? Date.now();
  const v = await (deps.verify ?? verifyIdToken)(p, input.idToken, input.nonce);
  if (!v.ok) return { code: 401, body: { error: "That sign-in didn't work. Try again.", reason: v.error } };
  const c: Claims = v.claims;
  // Google always has a verified email; Apple gives one (perhaps a private relay address) on first sign-in.
  const email = verifiedEmail(c);
  let refresh: string | null = null;
  if (p === "apple" && input.code) refresh = await (deps.appleRefresh ?? appleRefreshToken)(input.code, c.aud).catch(() => null);
  const id = await accountFor(p, c.sub, email, now, { appleRefresh: refresh });
  return { code: 200, body: await startSession(id, input.platform, now) };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const cleanEmail = (v: unknown): string | null => {
  const e = typeof v === "string" ? v.trim().toLowerCase() : "";
  return e.length <= 254 && EMAIL_RE.test(e) ? e : null;
};

/** Sends one email: the plain text, and its HTML twin in the app's email layout (reminderEmails.ts). */
export type SendMail = (to: string, subject: string, text: string, html?: string) => Promise<boolean>;

export function resendMail(): SendMail | null {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || process.env.FEEDBACK_FROM;
  if (!key || !from) return null;
  return async (to, subject, text, html) => {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text, ...(html ? { html } : {}) }),
    });
    return r.ok;
  };
}

const hasAccount = async (email: string) =>
  (await query("SELECT 1 FROM accounts WHERE email = ? UNION ALL SELECT 1 FROM account_identities WHERE email = ? LIMIT 1", [email, email]))
    .length > 0;

/** Emails a six-digit sign-in code. Answers the same whether or not the address has an account. */
export async function startEmail(email: string, mail: SendMail | null, now = Date.now(), ip?: string): Promise<Result> {
  // The store review account signs in with its fixed code (review.ts): nothing to send, and nothing is sent.
  if (isReviewEmail(email)) return { code: 200, body: { ok: true } };
  // An address with no account could be anyone's, so those share a cap (mailCap.ts). Over it, the answer is the
  // same and nothing is sent or changed: saying "busy" would tell which addresses have accounts.
  if (!(await hasAccount(email)) && !(await allowStrangerMail("code", email, ip, now))) return { code: 200, body: { ok: true } };
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  // One statement, so parallel requests can't all read the same count and slip past five codes a day.
  const claimed = await query<{ sent: number }>(
    `INSERT INTO account_codes (email, code_hash, expires_at, tries, sent, window_start) VALUES (?, ?, ?, 0, 1, ?)
     ON CONFLICT(email) DO UPDATE SET
       code_hash = excluded.code_hash,
       expires_at = excluded.expires_at,
       tries = 0,
       sent = CASE WHEN account_codes.window_start < ? THEN 1 ELSE account_codes.sent + 1 END,
       window_start = CASE WHEN account_codes.window_start < ? THEN excluded.window_start ELSE account_codes.window_start END
     WHERE account_codes.window_start < ? OR account_codes.sent < ?
     RETURNING sent`,
    [email, hash(`${email}:${code}`), now + CODE_MS, now, now - 86_400_000, now - 86_400_000, now - 86_400_000, CODES_A_DAY],
  );
  if (!claimed.length) return { code: 429, body: { error: "Too many codes for this address today. Try again tomorrow." } };
  const m = codeMail({
    subject: `${code} is your Liftsmith sign-in code`,
    title: "Your sign-in code",
    intro: "Type this code in Liftsmith to sign in.",
    code,
    note: "It works once, for 10 minutes.",
    ignore: "If you didn't ask for it, ignore this email: nobody can sign in without the code.",
  });
  if (!mail) {
    // Local development only: there's no email, so hand the code back.
    if (process.env.NODE_ENV !== "production") return { code: 200, body: { ok: true, devCode: code } };
    return { code: 503, body: { error: "Email sign-in isn't set up yet." } };
  }
  const ok = await mail(email, m.subject, m.text, m.html).catch(() => false);
  if (!ok) return { code: 502, body: { error: "Couldn't send the email. Try again in a minute." } };
  return { code: 200, body: { ok: true } };
}

export async function verifyEmail(email: string, code: string, platform: Platform, now = Date.now()): Promise<Result> {
  // The store review account: its fixed code from Vercel, reusable, for this one address only (review.ts).
  // Guesses are held back by the verify route's per-network limit and the code's 12+ digits (a trillion or more).
  // No limit on the address itself, on purpose: anyone could then lock the store reviewers out mid-review.
  if (isReviewEmail(email)) {
    if (!reviewCodeMatches(email, code)) return { code: 401, body: { error: "That code didn't match." } };
    const id = await accountFor("email", email, email, now);
    return { code: 200, body: await startSession(id, platform, now) };
  }
  const rows = await query<{ code_hash: string; expires_at: number; tries: number }>(
    "SELECT code_hash, expires_at, tries FROM account_codes WHERE email = ?",
    [email],
  );
  const r = rows[0];
  const wrong = { code: 401, body: { error: "That code didn't match. Check the latest email, or ask for a new code." } };
  if (!r || Number(r.expires_at) < now || Number(r.tries) >= CODE_TRIES)
    return { code: 401, body: { error: "That code has expired. Ask for a new one." } };
  // Count the try before comparing, in one statement, so parallel guesses can't all pass the tries check.
  const counted = await query(
    "UPDATE account_codes SET tries = tries + 1 WHERE email = ? AND tries < ? AND expires_at >= ? RETURNING tries",
    [email, CODE_TRIES, now],
  );
  if (!counted.length) return { code: 401, body: { error: "That code has expired. Ask for a new one." } };
  if (hash(`${email}:${code.trim()}`) !== String(r.code_hash)) return wrong;
  // One use only: whoever clears it first gets the session.
  const used = await query(
    "UPDATE account_codes SET expires_at = 0 WHERE email = ? AND code_hash = ? AND expires_at >= ? RETURNING email",
    [email, r.code_hash, now],
  );
  if (!used.length) return { code: 401, body: { error: "That code has expired. Ask for a new one." } };
  const id = await accountFor("email", email, email, now);
  return { code: 200, body: await startSession(id, platform, now) };
}

/** The signed-in account behind a request's Bearer token. Null only when the token is unknown or expired; a database
 *  error throws, so callers can answer "try again" instead of signing the device out. */
export async function sessionOf(req: Request, now = Date.now()): Promise<{ accountId: string; session: string } | null> {
  const auth = req.headers.get("authorization") ?? "";
  const t = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  // An AI assistant's token (assistantAuth.ts) is never an app session, even if one somehow matched.
  if (!t || t.length > 200 || isAssistantToken(t)) return null;
  const h = hash(t);
  const rows = await query<{ account_id: string; expires_at: number; last_seen: number }>(
    "SELECT account_id, expires_at, last_seen FROM account_sessions WHERE token_hash = ?",
    [h],
  );
  const s = rows[0];
  if (!s || Number(s.expires_at) < now) return null;
  // Sliding expiry, written at most once a day. A failed write only delays the renewal to the next request: the
  // session is still good, so it must never turn into a sign-out.
  if (now - Number(s.last_seen) > RENEW_MS) {
    try {
      await run("UPDATE account_sessions SET last_seen = ?, expires_at = ? WHERE token_hash = ?", [now, now + SESSION_MS, h]);
      await run("UPDATE accounts SET last_seen = ? WHERE id = ?", [now, s.account_id]);
    } catch {
      // Renewed next time.
    }
  }
  return { accountId: String(s.account_id), session: h };
}

export async function signOut(session: string): Promise<void> {
  await run("DELETE FROM account_sessions WHERE token_hash = ?", [session]);
}

/** Deletes the account and everything synced to it, and revokes Apple's token (Apple requires both). */
export async function deleteAccount(accountId: string, revoke: (refresh: string) => Promise<unknown> = appleRevoke): Promise<void> {
  const apple = await query<{ apple_refresh: string | null }>(
    "SELECT apple_refresh FROM account_identities WHERE account_id = ? AND provider = 'apple'",
    [accountId],
  );
  for (const a of apple) if (a.apple_refresh) await Promise.resolve(revoke(String(a.apple_refresh))).catch(() => null);
  // Connected apps (Strava, Garmin Connect, Oura, Whoop, Withings, Polar, Concept2): revoked at each service and forgotten.
  await forgetAll(accountId).catch(() => null);
  // A web subscription (Stripe) is cancelled, so a deleted account is never charged again. Failures throw: swallowing
  // them would leave Stripe billing after the account and its portal link are gone.
  await forgetStripe(accountId);
  // Monthly coaching plans this account pays or is paid end now (coachPay.ts).
  await forgetCoachPay(accountId).catch(() => null);
  // Form videos and coach voice messages: the files in Vercel Blob as well as the rows.
  await dropVideosOf(accountId).catch(() => null);
  await dropVoicesOf(accountId).catch(() => null);
  // Reminder emails (remindersDb.ts): otherwise weekly/monthly and win-back keep going to a deleted account.
  await forgetReminderSubs(accountId).catch(() => null);
  await batch([
    { sql: "DELETE FROM account_installs WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM sync_events WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM sync_usage WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM sync_records WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM account_sessions WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM account_identities WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM account_notes WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM share_links WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM forged_links WHERE account_id = ?", args: [accountId] },
    ...socialDeletes(accountId),
    ...coachCleanup(accountId),
    ...programReviewCleanup(accountId),
    ...programCleanup(accountId),
    ...libraryCleanup(accountId),
    ...earnedDeletes(accountId),
    ...sessionDeletes(accountId),
    ...teamDeletes(accountId),
    ...gymDeletes(accountId),
    ...placeDeletes(accountId),
    ...placeReportDeletes(accountId),
    ...claimDeletes(accountId),
    ...extrasDeletes(accountId),
    ...visitDeletes(accountId),
    ...classDeletes(accountId),
    ...posterDeletes(accountId),
    ...communityCleanup(accountId),
    // Connected AI assistants (assistantAuth.ts): their links, tokens, and the plan and summaries kept for them.
    ...assistantDeletes(accountId),
    // Liftsmith coach chat, credits and Pass rows (coachAi.ts). Pass Stripe rows are already cancelled and dropped in forgetStripe.
    ...coachAiDeletes(accountId),
    { sql: "DELETE FROM accounts WHERE id = ?", args: [accountId] },
  ]);
}

/**
 * Admin "Reset account" (Melvin, 2026-11-14: "reset an account (clear everything, but keep their login
 * information)"; docs/decisions/moderation.md). Clears what the lifter made: synced workouts, body data and settings,
 * shared links, Friends, coaching links and chats, shared gym setups, and connected apps (revoked at each service).
 * Keeps the account, its sign-in methods, staff notes, and everything that pays or proves Pro: store purchases on its
 * installs, a web subscription, the coach's Stripe Connect account, earned Pro, school team membership and gym
 * ownership. Monthly Connect plans for coaching pairs end with the links (so nobody keeps paying after the link is
 * gone); past payment rows for those pairs go with them. Every device is signed out, which wipes it (the app's
 * signed-out path, signOutDevice.ts), so the old data can't sync back; the lifter signs in again to an empty account.
 * A suspended or banned Friends profile stays, so a reset can't undo it.
 */
export async function resetAccount(accountId: string): Promise<void> {
  await forgetAll(accountId).catch(() => null);
  const [p] = await query("SELECT suspended FROM social_profiles WHERE account_id = ?", [accountId]);
  const keepProfile = Number(p?.suspended ?? 0) !== 0;
  await dropVideosOf(accountId).catch(() => null);
  await dropVoicesOf(accountId).catch(() => null);
  // End monthly Connect plans before coach_links go: otherwise clients keep paying with no coach link left.
  const pairs = await query<{ coach_id: string; client_id: string }>(
    "SELECT coach_id, client_id FROM coach_links WHERE coach_id = ? OR client_id = ?",
    [accountId, accountId],
  );
  for (const pair of pairs) await endPair(String(pair.coach_id), String(pair.client_id)).catch(() => null);
  await batch([
    { sql: "DELETE FROM sync_events WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM sync_usage WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM sync_records WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM account_sessions WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM share_links WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM forged_links WHERE account_id = ?", args: [accountId] },
    ...socialDeletes(accountId).filter((x) => !(keepProfile && x.sql.startsWith("DELETE FROM social_profiles"))),
    ...coachCleanup(accountId),
    ...gymDeletes(accountId),
    // Connected AI assistants end too: they were connected to the data that's gone (assistantAuth.ts).
    ...assistantDeletes(accountId),
    // Liftsmith coach transcript and usage (Pass purchases stay with billing; wipe messages and taste/month counters).
    { sql: "DELETE FROM coach_ai_messages WHERE account_id = ?", args: [accountId] },
    { sql: "DELETE FROM coach_ai_usage WHERE account_id = ?", args: [accountId] },
  ]);
}

// --- Sign in with Apple's REST API: the client secret, the code exchange and revoking on delete. ---

/** APPLE_TEAM_ID, APPLE_KEY_ID and APPLE_PRIVATE_KEY (a Sign in with Apple .p8 key). Without them nothing is exchanged or revoked. */
export function appleClientSecret(clientId: string, env: NodeJS.ProcessEnv = process.env, now = Date.now()): string | null {
  const team = env.APPLE_TEAM_ID;
  const kid = env.APPLE_KEY_ID;
  const pem = env.APPLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!team || !kid || !pem) return null;
  const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const iat = Math.floor(now / 1000);
  const data = `${enc({ alg: "ES256", kid })}.${enc({ iss: team, iat, exp: iat + 300, aud: "https://appleid.apple.com", sub: clientId })}`;
  const sig = sign("sha256", Buffer.from(data), { key: createPrivateKey(pem), dsaEncoding: "ieee-p1363" });
  return `${data}.${sig.toString("base64url")}`;
}

async function appleRefreshToken(code: string, clientId: string): Promise<string | null> {
  const secret = appleClientSecret(clientId);
  if (!secret) return null;
  const r = await fetch("https://appleid.apple.com/auth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, client_secret: secret, code, grant_type: "authorization_code" }),
  });
  if (!r.ok) return null;
  const body = (await r.json()) as { refresh_token?: string };
  // Kept with the client id it belongs to, which revoking needs.
  return body.refresh_token ? `${clientId} ${body.refresh_token}` : null;
}

async function appleRevoke(stored: string): Promise<void> {
  const [clientId, refresh] = stored.split(" ");
  const secret = clientId && refresh ? appleClientSecret(clientId) : null;
  if (!secret) return;
  await fetch("https://appleid.apple.com/auth/revoke", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, client_secret: secret, token: refresh, token_type_hint: "refresh_token" }),
  });
}

/** A per-address hourly limit for the sign-in routes (shared across instances). */
export async function limited(req: Request, route: string, limit: number): Promise<boolean> {
  const ip = clientIp(req);
  try {
    return !(await rateLimit(`auth:${route}:${ip}`, limit, 3_600_000));
  } catch {
    return false;
  }
}
