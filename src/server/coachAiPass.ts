// The Coach AI Pass: an add-on that raises Liftsmith coach to 150 credits a month (docs/decisions/liftsmith-coach.md,
// docs/decisions/money.md "Coach AI Pass"). It never counts as Pro, so it's kept in its own tables:
// - on the web, a Stripe subscription to STRIPE_PRICE_COACH_AI_MONTHLY or STRIPE_PRICE_COACH_AI_ANNUAL (both must be
//   set for the web to sell it); the Stripe webhook sends those subscriptions here instead of stripe_subscriptions;
// - on Google Play and the App Store, RevenueCat's `coach_ai` entitlement (or a product id naming coach_ai), which the
//   RevenueCat webhook sends here instead of `entitlements`. An install counts for the account that synced from it last.
// Until the prices and store products exist nothing is sold, and the app shows the Pass's prices with "Coming soon".
import { LATEST_INSTALL } from "./access";
import { query, run } from "./db";
import { newerSub } from "./stripe";

type Env = Record<string, string | undefined>;

/** RevenueCat's entitlement for the Pass. */
export const COACH_AI_ENTITLEMENT = "coach_ai";

/** The Pass's two web prices, when both are set. */
export function coachAiPrices(env: Env = process.env): { monthly: string; annual: string } | null {
  const monthly = env.STRIPE_PRICE_COACH_AI_MONTHLY?.trim();
  const annual = env.STRIPE_PRICE_COACH_AI_ANNUAL?.trim();
  return monthly && annual ? { monthly, annual } : null;
}

interface SubLike {
  items?: { data?: { price?: { id?: string } }[] };
  metadata?: Record<string, string | undefined> | null;
}

/** Whether a Stripe subscription is a Coach AI Pass: its price is one of the Pass's, or checkout marked it so. */
export function isCoachAiSub(sub: SubLike, env: Env = process.env): boolean {
  const id = sub.items?.data?.[0]?.price?.id;
  const prices = coachAiPrices(env);
  if (id && prices && (id === prices.monthly || id === prices.annual)) return true;
  return sub.metadata?.product === "coachAi";
}

/** Whether a RevenueCat event is about the Pass (its entitlement, or a product id naming it). */
export function isCoachAiStore(entitlementIds: readonly string[] | null | undefined, productId: string | null | undefined): boolean {
  if (entitlementIds?.includes(COACH_AI_ENTITLEMENT)) return true;
  return /coach[_-]?ai/i.test(productId ?? "");
}

/** Statuses that keep a web Pass on (the same as Pro's, stripe.ts PRO_STATUSES). */
const LIVE = new Set(["trialing", "active", "past_due"]);
const GRACE_MS = 3 * 24 * 3600_000;

/** Keeps a web Pass's latest state; an older event never overwrites a newer one, nor a same-second one move it back (stripe.ts). */
export async function storeStripePass(
  sub: { id: string; status: string },
  accountId: string,
  periodEnd: number | null,
  at: number,
): Promise<void> {
  await run(
    `INSERT INTO coach_ai_passes (id, account_id, status, period_end, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET status = excluded.status, period_end = COALESCE(excluded.period_end, period_end), updated_at = excluded.updated_at
     WHERE ${newerSub("coach_ai_passes")}`,
    [sub.id, accountId, sub.status, periodEnd, at],
  );
}

/** Keeps a store Pass's latest state for an install. */
export async function storeStorePass(appUserId: string, active: boolean, expiresAt: number | null, at: number): Promise<void> {
  await run(
    `INSERT INTO coach_ai_store (app_user_id, active, expires_at, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(app_user_id) DO UPDATE SET active = excluded.active, expires_at = COALESCE(excluded.expires_at, expires_at), updated_at = excluded.updated_at
     WHERE excluded.updated_at >= coach_ai_store.updated_at`,
    [appUserId, active ? 1 : 0, expiresAt, at],
  );
}

/** Whether the account holds a live Pass from any store. */
export async function hasCoachAiPass(accountId: string, now = Date.now()): Promise<boolean> {
  const web = await query<{ status: string; period_end: number | null }>(
    "SELECT status, period_end FROM coach_ai_passes WHERE account_id = ?",
    [accountId],
  );
  if (web.some((r) => LIVE.has(String(r.status)) && (r.period_end == null || Number(r.period_end) + GRACE_MS > now))) return true;
  const store = await query<{ n: number }>(
    `SELECT COUNT(*) AS n FROM account_installs ai JOIN coach_ai_store c ON c.app_user_id = ai.install_id
     WHERE ai.account_id = ? AND c.active = 1 AND (c.expires_at IS NULL OR c.expires_at > ?) AND ${LATEST_INSTALL}`,
    [accountId, now],
  );
  return Number(store[0]?.n ?? 0) > 0;
}
