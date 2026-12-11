// Admin grants of unlimited Liftsmith Coach credits (docs/decisions/liftsmith-coach.md). One row per account.
// Unlimited skips the monthly pool and the day's turn and spend caps. Usage is still recorded. The per-minute
// rate limit, the adult check and the feature flag still apply.
import { COACH_AI, creditState, monthlyPool, monthOfDay } from "@/lib/coachAiRules";

import { accessFor } from "./access";
import { aiDay } from "./ai";
import { hasCoachAiPass } from "./coachAiPass";
import { query, run } from "./db";

export interface CoachGrantRow {
  accountId: string;
  email: string | null;
  grantedBy: string;
  grantedAt: number;
}

export interface CoachGrantView {
  unlimited: boolean;
  grantedBy: string | null;
  grantedAt: number | null;
  monthUsed: number;
  dayTurns: number;
  daySpendUsd: number;
  tasteUsed: number;
  creditsLeft: number;
  pool: number;
  blocked: string | null;
  pro: boolean;
  pass: boolean;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function hasCoachUnlimited(accountId: string): Promise<boolean> {
  const [r] = await query<{ unlimited: number }>("SELECT unlimited FROM coach_ai_grants WHERE account_id = ?", [accountId]);
  return Number(r?.unlimited ?? 0) === 1;
}

export async function setCoachUnlimited(accountId: string, on: boolean, by: string, now = Date.now()): Promise<void> {
  await run(
    `INSERT INTO coach_ai_grants (account_id, unlimited, granted_by, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(account_id) DO UPDATE SET unlimited = excluded.unlimited, granted_by = excluded.granted_by, updated_at = excluded.updated_at`,
    [accountId, on ? 1 : 0, by, now],
  );
}

export async function listCoachUnlimited(): Promise<CoachGrantRow[]> {
  const rows = await query<{ account_id: string; email: string | null; granted_by: string; updated_at: number }>(
    `SELECT g.account_id, a.email, g.granted_by, g.updated_at
     FROM coach_ai_grants g LEFT JOIN accounts a ON a.id = g.account_id
     WHERE g.unlimited = 1 ORDER BY g.updated_at DESC LIMIT 200`,
  );
  return rows.map((r) => ({
    accountId: String(r.account_id),
    email: r.email == null ? null : String(r.email),
    grantedBy: String(r.granted_by),
    grantedAt: Number(r.updated_at),
  }));
}

/** Accounts whose address, or a sign-in method's address, matches. */
export async function accountsByEmail(email: string): Promise<{ id: string; email: string | null }[]> {
  const e = email.trim().toLowerCase();
  if (!EMAIL.test(e) || e.length > 200) return [];
  const rows = await query<{ id: string; email: string | null }>(
    `SELECT id, email FROM accounts WHERE lower(email) = ?
     UNION
     SELECT a.id, a.email FROM accounts a JOIN account_identities i ON i.account_id = a.id WHERE lower(i.email) = ?`,
    [e, e],
  );
  return rows.map((r) => ({ id: String(r.id), email: r.email == null ? null : String(r.email) }));
}

export async function coachGrantView(accountId: string, now = Date.now()): Promise<CoachGrantView> {
  const day = aiDay(now);
  const month = monthOfDay(day);
  const [grant] = await query<{ unlimited: number; granted_by: string; updated_at: number }>(
    "SELECT unlimited, granted_by, updated_at FROM coach_ai_grants WHERE account_id = ?",
    [accountId],
  );
  const unlimited = Number(grant?.unlimited ?? 0) === 1;
  const rows = await query<{ period: string; count: number; micros: number }>(
    "SELECT period, count, micros FROM coach_ai_usage WHERE account_id = ? AND period IN (?, ?, ?)",
    [accountId, `d:${day}`, `m:${month}`, "taste"],
  );
  const row = (k: string) => rows.find((r) => r.period === k);
  const [emailRow] = await query<{ email: string | null }>("SELECT email FROM accounts WHERE id = ?", [accountId]);
  const email = emailRow?.email ? String(emailRow.email) : null;
  const [access, pass] = await Promise.all([accessFor(accountId, email, now), hasCoachAiPass(accountId, now)]);
  const monthUsed = Number(row(`m:${month}`)?.count ?? 0);
  const tasteUsed = Number(row("taste")?.count ?? 0);
  const dayTurns = Number(row(`d:${day}`)?.count ?? 0);
  const dayMicros = Number(row(`d:${day}`)?.micros ?? 0);
  const credits = creditState({
    pro: access.pro,
    pass,
    workouts: 1,
    tasteUsed,
    monthUsed,
    dayTurns,
    dayMicros,
    unlimited,
  });
  return {
    unlimited,
    grantedBy: unlimited && grant ? String(grant.granted_by) : null,
    grantedAt: unlimited && grant ? Number(grant.updated_at) : null,
    monthUsed,
    dayTurns,
    daySpendUsd: Math.round(dayMicros) / 1_000_000,
    tasteUsed,
    creditsLeft: credits.left,
    pool: credits.pool || monthlyPool(access.pro, pass) || COACH_AI.tasteCredits,
    blocked: credits.blocked,
    pro: access.pro,
    pass,
  };
}

export type GrantResult = { ok: true; accountId: string; email: string | null } | { ok: false; status: number; error: string };

/** Turn unlimited coach credits on or off for one account, found by id or by email. */
export async function provisionCoachUnlimited(
  input: { id?: unknown; email?: unknown; on: unknown },
  by: string,
  now = Date.now(),
): Promise<GrantResult> {
  if (typeof input.on !== "boolean") return { ok: false, status: 400, error: "Say whether unlimited tokens are on." };
  let accountId = typeof input.id === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(input.id) ? input.id : null;
  let email: string | null = null;
  if (!accountId) {
    if (typeof input.email !== "string" || !input.email.trim()) return { ok: false, status: 400, error: "Which account?" };
    const found = await accountsByEmail(input.email);
    if (!found.length) return { ok: false, status: 404, error: "No account with that email." };
    if (found.length > 1) return { ok: false, status: 409, error: "More than one account uses that email. Open the account in Users." };
    accountId = found[0]!.id;
    email = found[0]!.email;
  } else {
    const [a] = await query<{ email: string | null }>("SELECT email FROM accounts WHERE id = ?", [accountId]);
    if (!a) return { ok: false, status: 404, error: "No account with that id." };
    email = a.email == null ? null : String(a.email);
  }
  await setCoachUnlimited(accountId, input.on, by, now);
  return { ok: true, accountId, email };
}
