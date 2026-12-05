// One answer to "does this Liftsmith account have Pro, and through what?" (docs/decisions/money.md, "One Pro, any
// platform"). Pro can come from:
// - the store review account (review.ts) or a lifetime code (pro_grants, creators.ts): Pro with nothing to manage;
// - a web subscription through Stripe (stripe.ts), managed in Stripe's customer portal;
// - months earned from invites, coaching 3+ training clients, or running a club with 5+ members training (earnedPro.ts);
// - a Google Play or App Store subscription (RevenueCat's webhook keeps `entitlements` per install), once a phone that
//   holds it has synced while signed in to the account (account_installs, written by the sync route);
// - a high school coach's proven school address, or a place on their team for an athlete aged 13 to 18 (teams.ts).
// Sync sends the answer on every round, so a web subscription unlocks the phones and a store one unlocks the web app.
import { isCoachTier } from "@/lib/coachPlans";

import { lifetimeGrantOf } from "./creators";
import { query, run } from "./db";
import { clubEarnsPro, coachEarnsPro, earnedUntil } from "./earnedPro";
import { accountHasPro } from "./review";
import { webSub, type WebSub } from "./stripe";
import { schoolPro } from "./teams";

export type ProVia =
  | "review"
  | "code"
  | "lifetime"
  | "web"
  | "play"
  | "appstore"
  | "referral"
  | "coach"
  | "club"
  | "school"
  | "team";

export interface AccountSub extends WebSub {
  store: "web" | "play" | "appstore";
}

export interface Access {
  pro: boolean;
  via: ProVia | null;
  /** The paid subscription behind it, when there is one (for the Pro screen's status and Manage). */
  sub: AccountSub | null;
}

const SAFE_ID = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * A phone's store subscription counts only for the account that synced from it last (Melvin, 2026-11-13, after the
 * security audit): signing out wipes the phone, so it holds one person at a time, and someone who once signed in on
 * another person's phone doesn't keep that person's Pro. Older links stay, for trial eligibility (stripe.ts).
 * Use with the alias `ai` for account_installs.
 */
export const LATEST_INSTALL = "ai.at = (SELECT MAX(o.at) FROM account_installs o WHERE o.install_id = ai.install_id)";

/** Links an install to the account it synced under, so that install's store subscription counts for the account. */
export async function linkInstall(accountId: string, installId: unknown, now = Date.now()): Promise<void> {
  if (typeof installId !== "string" || !SAFE_ID.test(installId)) return;
  await run(
    `INSERT INTO account_installs (account_id, install_id, at) VALUES (?, ?, ?)
     ON CONFLICT(account_id, install_id) DO UPDATE SET at = excluded.at`,
    [accountId, installId, now],
  );
}

/** The newest live store subscription on any install linked to the account, where it was the install's latest account. */
async function storeSub(accountId: string, now: number): Promise<AccountSub | null> {
  const rows = await query<{
    plan: string | null;
    period: string | null;
    store: string | null;
    expires_at: number | null;
    tier: string | null;
  }>(
    `SELECT e.plan, e.period, e.store, e.expires_at, e.tier FROM account_installs ai JOIN entitlements e ON e.app_user_id = ai.install_id
     WHERE ai.account_id = ? AND e.active = 1 AND (e.expires_at IS NULL OR e.expires_at > ?)
       AND ${LATEST_INSTALL} ORDER BY e.expires_at DESC LIMIT 1`,
    [accountId, now],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    store: r.store === "appstore" ? "appstore" : "play",
    plan: r.plan === "annual" || r.plan === "monthly" ? r.plan : null,
    tier: isCoachTier(r.tier) ? r.tier : "pro",
    trial: r.period === "TRIAL",
    expiresAt: r.expires_at == null ? null : Number(r.expires_at),
    willRenew: true,
    status: "active",
  };
}

export async function accessFor(accountId: string, email: string | null, now = Date.now()): Promise<Access> {
  if (accountHasPro(email)) return { pro: true, via: "review", sub: null };
  const grant = await lifetimeGrantOf(accountId);
  if (grant) return { pro: true, via: grant.via, sub: null };
  const web = await webSub(accountId, now);
  if (web) return { pro: true, via: "web", sub: { ...web, store: "web" } };
  const store = await storeSub(accountId, now);
  if (store) return { pro: true, via: store.store, sub: store };
  // Earned, not bought (earnedPro.ts): months from friends' invites, then coaching 3+ clients who are training,
  // then a club the lifter started with 5+ members who each trained in the last 14 days.
  const until = await earnedUntil(accountId);
  if (until != null && until > now) return { pro: true, via: "referral", sub: null };
  if (await coachEarnsPro(accountId, now)) return { pro: true, via: "coach", sub: null };
  if (await clubEarnsPro(accountId, now)) return { pro: true, via: "club", sub: null };
  // School teams (teams.ts): free for verified high school coaches and their athletes aged 13 to 18.
  const school = await schoolPro(accountId, now);
  if (school) return { pro: true, via: school, sub: null };
  return { pro: false, via: null, sub: null };
}

/** Whether the account already pays somewhere (or has Pro for good), so the web shouldn't sell it a second plan. */
export async function alreadyPro(accountId: string, email: string | null, now = Date.now()): Promise<Access | null> {
  const a = await accessFor(accountId, email, now);
  return a.pro ? a : null;
}
