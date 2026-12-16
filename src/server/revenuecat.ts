// RevenueCat webhook (POST /api/billing/revenuecat/): one event format for both stores' server notifications
// (Google Play RTDN and App Store Server Notifications v2 go to RevenueCat; RevenueCat calls us). Each event
// becomes a row in subscription_events, the table the admin Revenue tab replays (adminMetrics.ts), and
// updates the install's row in `entitlements`. The app's own trial_start and purchase events stop being
// mirrored into subscription_events once this is configured (collect.ts), so nothing counts twice.
//
// RevenueCat sends the Authorization header we set in its dashboard; REVENUECAT_WEBHOOK_SECRET must match.
// Docs: https://www.revenuecat.com/docs/integrations/webhooks/event-types-and-fields
import { timingSafeEqual } from "node:crypto";

import { higherTier, tierFromStore, type CoachTier } from "@/lib/coachPlans";

import { isCoachAiStore, storeStorePass } from "./coachAiPass";
import { claimFromStore } from "./creators";
import { batch, query } from "./db";

/** The settings key holding the webhook's last delivery of any kind (time, type, environment). */
export const RC_LAST_DELIVERY = "revenuecat-last-delivery";

export interface RcEvent {
  id: string;
  type: string;
  app_user_id?: string;
  original_app_user_id?: string;
  product_id?: string;
  /** PRODUCT_CHANGE: the product the subscriber is moving to. */
  new_product_id?: string;
  period_type?: string;
  event_timestamp_ms?: number;
  expiration_at_ms?: number | null;
  store?: string;
  environment?: string;
  /** USD, after RevenueCat's conversion; negative for refunds. */
  price?: number | null;
  price_in_purchased_currency?: number | null;
  currency?: string | null;
  country_code?: string | null;
  is_trial_conversion?: boolean;
  is_family_share?: boolean;
  cancel_reason?: string;
  expiration_reason?: string;
  original_transaction_id?: string;
  transaction_id?: string;
  entitlement_ids?: string[] | null;
  /** TRANSFER: App User IDs (and aliases) the purchase is taken from / given to. Lengths need not match. */
  transferred_from?: string[] | null;
  transferred_to?: string[] | null;
  /** Attributes the app set on the subscriber; `creator_code` names the creator who brought them (creator.ts). */
  subscriber_attributes?: Record<string, { value?: string | null } | undefined> | null;
}

export type Kind = "trial_start" | "trial_convert" | "purchase" | "renew" | "cancel" | "uncancel" | "billing_recover" | "refund" | "expire";

/** RevenueCat event → our subscription event kind and reason (AGENTS.md "Analytics": the kinds the Revenue tab reads). */
export function kindOf(e: RcEvent): { kind: Kind; reason?: string } | null {
  switch (e.type) {
    case "INITIAL_PURCHASE":
      return { kind: e.period_type === "TRIAL" ? "trial_start" : "purchase" };
    case "RENEWAL":
      return { kind: e.is_trial_conversion ? "trial_convert" : "renew" };
    case "CANCELLATION":
      // A refund through support shows up as a cancellation with this reason.
      if (e.cancel_reason === "CUSTOMER_SUPPORT") return { kind: "refund" };
      return { kind: "cancel", reason: e.cancel_reason === "BILLING_ERROR" ? "billing" : e.cancel_reason?.toLowerCase() };
    case "UNCANCELLATION":
      return { kind: "uncancel" };
    case "EXPIRATION":
      return { kind: "expire", reason: e.expiration_reason === "BILLING_ERROR" ? "billing" : e.expiration_reason?.toLowerCase() };
    case "SUBSCRIPTION_EXTENDED":
    case "PRODUCT_CHANGE":
    case "BILLING_ISSUE":
    case "TRANSFER":
    case "TEST":
    default:
      return null;
  }
}

/**
 * Moves Pro and Coach AI Pass store rows from every `transferred_from` id onto every `transferred_to` id, then turns
 * the from-ids off. RevenueCat's TRANSFER payload has no product or expiry of its own: we copy what we already stored
 * for the source install(s). Aliases may appear in either array; each listed id is updated so restore can't leave two
 * installs with the same purchase.
 */
async function applyTransfer(e: RcEvent, at: number): Promise<"stored" | "ignored"> {
  const from = [...new Set((e.transferred_from ?? []).filter((id): id is string => typeof id === "string" && id.length > 0))];
  const to = [...new Set((e.transferred_to ?? []).filter((id): id is string => typeof id === "string" && id.length > 0))];
  if (!from.length || !to.length) return "ignored";
  const placeholders = (n: number) => Array.from({ length: n }, () => "?").join(",");
  const [ent] = await query<{
    active: number;
    plan: string | null;
    period: string | null;
    store: string | null;
    expires_at: number | null;
    family: number;
    tier: string | null;
  }>(
    `SELECT active, plan, period, store, expires_at, family, tier FROM entitlements WHERE app_user_id IN (${placeholders(from.length)}) ORDER BY updated_at DESC LIMIT 1`,
    from,
  );
  const [pass] = await query<{ active: number; expires_at: number | null }>(
    `SELECT active, expires_at FROM coach_ai_store WHERE app_user_id IN (${placeholders(from.length)}) ORDER BY updated_at DESC LIMIT 1`,
    from,
  );
  if (!ent && !pass) return "ignored";
  const stmts: { sql: string; args: (string | number | null)[] }[] = [];
  for (const id of from) {
    if (ent)
      stmts.push({
        sql: "UPDATE entitlements SET active = 0, updated_at = ? WHERE app_user_id = ? AND ? >= updated_at",
        args: [at, id, at],
      });
    if (pass)
      stmts.push({
        sql: "UPDATE coach_ai_store SET active = 0, updated_at = ? WHERE app_user_id = ? AND ? >= updated_at",
        args: [at, id, at],
      });
  }
  if (ent) {
    for (const id of to) {
      stmts.push({
        sql: `INSERT INTO entitlements (app_user_id, active, plan, period, store, expires_at, family, updated_at, tier) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(app_user_id) DO UPDATE SET active = excluded.active, plan = COALESCE(excluded.plan, plan), period = COALESCE(excluded.period, period),
              store = excluded.store, expires_at = COALESCE(excluded.expires_at, expires_at), family = excluded.family, updated_at = excluded.updated_at,
              tier = CASE WHEN excluded.tier IS NULL THEN tier ELSE excluded.tier END
              WHERE excluded.updated_at >= entitlements.updated_at`,
        args: [
          id,
          Number(ent.active) ? 1 : 0,
          ent.plan,
          ent.period,
          ent.store,
          ent.expires_at == null ? null : Number(ent.expires_at),
          Number(ent.family) ? 1 : 0,
          at,
          ent.tier,
        ],
      });
    }
  }
  if (pass) {
    for (const id of to) {
      stmts.push({
        sql: `INSERT INTO coach_ai_store (app_user_id, active, expires_at, updated_at) VALUES (?, ?, ?, ?)
              ON CONFLICT(app_user_id) DO UPDATE SET active = excluded.active, expires_at = COALESCE(excluded.expires_at, expires_at), updated_at = excluded.updated_at
              WHERE excluded.updated_at >= coach_ai_store.updated_at`,
        args: [id, Number(pass.active) ? 1 : 0, pass.expires_at == null ? null : Number(pass.expires_at), at],
      });
    }
  }
  if (stmts.length) await batch(stmts);
  return stmts.length ? "stored" : "ignored";
}

export function planOf(productId: string | undefined): "annual" | "monthly" | null {
  if (!productId) return null;
  if (/annual|year/i.test(productId)) return "annual";
  if (/month/i.test(productId)) return "monthly";
  return null;
}

const storeOf = (s: string | undefined) =>
  s === "PLAY_STORE" ? "play" : s === "APP_STORE" || s === "MAC_APP_STORE" ? "appstore" : (s ?? "other").toLowerCase();
const micros = (x: number | null | undefined) => (typeof x === "number" && Number.isFinite(x) ? Math.round(Math.abs(x) * 1_000_000) : null);

/** Whether the request carries the shared secret. */
export function authorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header) return false;
  const got = Buffer.from(header.replace(/^Bearer\s+/i, ""));
  const want = Buffer.from(secret);
  return got.length === want.length && timingSafeEqual(got, want);
}

/**
 * The coach plan tier an event leaves the install on, or null when the event doesn't say. A product change to a higher
 * tier (an upgrade, which the stores apply at once) counts straight away; a move down waits for the renewal that
 * applies it, so nobody loses room before the period they paid for ends.
 */
export function tierOfEvent(e: RcEvent): CoachTier | null {
  if (!e.product_id && !e.entitlement_ids?.length) return null;
  const now = tierFromStore(e.entitlement_ids, e.product_id);
  if (e.type === "PRODUCT_CHANGE" && e.new_product_id) return higherTier(now, tierFromStore(null, e.new_product_id));
  return now;
}

/** Stores one webhook event. Sandbox purchases (testers, App Review) are kept out of the numbers. */
export async function storeRcEvent(e: RcEvent, now = Date.now()): Promise<"stored" | "ignored"> {
  if (!e?.id || !e.type) return "ignored";
  if (e.environment === "SANDBOX") return "ignored";
  const at = e.event_timestamp_ms ?? now;
  // Restore moved the purchase between App User IDs: update our install-keyed rows before anything else.
  if (e.type === "TRANSFER") return applyTransfer(e, at);
  const user = e.app_user_id ?? e.original_app_user_id ?? null;
  const k = kindOf(e);
  const stmts: { sql: string; args: (string | number | null)[] }[] = [];
  if (k) {
    // Family members' shared access isn't a sale.
    const paid = !e.is_family_share && k.kind !== "trial_start" && k.kind !== "cancel" && k.kind !== "uncancel" && k.kind !== "expire";
    const currency = e.currency ? e.currency.toUpperCase().slice(0, 3) : null;
    stmts.push({
      sql: "INSERT OR IGNORE INTO subscription_events (id, at, install_id, subscription, store, kind, plan, price_micros, currency, usd_micros, country, reason, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'store')",
      args: [
        `rc-${e.id}`,
        at,
        user,
        e.original_transaction_id ?? null,
        storeOf(e.store),
        k.kind,
        planOf(e.product_id),
        paid ? micros(e.price_in_purchased_currency) : null,
        paid ? currency : null,
        paid ? micros(e.price) : null,
        e.country_code ? e.country_code.toUpperCase().slice(0, 2) : null,
        k.reason ?? null,
      ],
    });
  }
  // The Coach AI Pass (coachAiPass.ts) is an add-on to Liftsmith coach's credits, never Pro: its own table, not `entitlements`.
  const pass = isCoachAiStore(e.entitlement_ids, e.product_id);
  if (pass && user && (k || e.type === "PRODUCT_CHANGE" || e.type === "SUBSCRIPTION_EXTENDED" || e.type === "BILLING_ISSUE")) {
    const expires = e.expiration_at_ms ?? null;
    const on = !(k?.kind === "expire" || k?.kind === "refund") && (expires == null || expires > now);
    await storeStorePass(user, on, expires, at);
  }
  // Everything that changes access updates the install's entitlement.
  if (!pass && user && (k || e.type === "PRODUCT_CHANGE" || e.type === "SUBSCRIPTION_EXTENDED" || e.type === "BILLING_ISSUE")) {
    const expires = e.expiration_at_ms ?? null;
    const active = k?.kind === "expire" || k?.kind === "refund" ? 0 : expires == null || expires > now ? 1 : 0;
    stmts.push({
      // The tier (coach plans, coachPlans.ts) follows the product the event is about, so an upgrade or downgrade moves it.
      sql: `INSERT INTO entitlements (app_user_id, active, plan, period, store, expires_at, family, updated_at, tier) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(app_user_id) DO UPDATE SET active = excluded.active, plan = COALESCE(excluded.plan, plan), period = COALESCE(excluded.period, period),
            store = excluded.store, expires_at = COALESCE(excluded.expires_at, expires_at), family = excluded.family, updated_at = excluded.updated_at,
            tier = CASE WHEN excluded.tier IS NULL THEN tier ELSE excluded.tier END
            WHERE excluded.updated_at >= entitlements.updated_at`,
      args: [
        user,
        active,
        planOf(e.product_id),
        e.period_type ?? null,
        storeOf(e.store),
        expires,
        e.is_family_share ? 1 : 0,
        at,
        tierOfEvent(e),
      ],
    });
  }
  if (stmts.length) await batch(stmts);
  await claimFromStore(user, e.subscriber_attributes?.creator_code?.value, at);
  return stmts.length || pass ? "stored" : "ignored";
}
