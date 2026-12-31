import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";

import { joinCoach, makeInvite } from "./coach";
import {
  checkoutFor,
  clientPrices,
  dashboardUrl,
  endPair,
  feeFor,
  forgetCoachPay,
  onboardUrl,
  payConfig,
  paymentsOf,
  refreshAccount,
  refreshCoachFees,
  setPrice,
  stopMonthly,
  storeConnectEvent,
  verifyConnect,
  type ConnectEvent,
  type PayConfig,
} from "./coachPay";
import { query, resetDb, run } from "./db";
import { setFlag } from "./flags";
import { saveToken, setPushSender, type PushMessage } from "./push";
import { storeStripeEvent, type StripeEvent } from "./stripe";

const NOW = 1_800_000_000_000;
const CFG: PayConfig = { secret: "sk_test_x", webhook: "whsec_test" };

const calls: { url: string; body: string; account?: string; method: string }[] = [];
let charges = true;
const fake = async (url: string, init: RequestInit) => {
  const h = (init.headers ?? {}) as Record<string, string>;
  calls.push({ url, body: String(init.body ?? ""), account: h["Stripe-Account"], method: String(init.method) });
  const json = (x: unknown) => new Response(JSON.stringify(x), { status: 200 });
  if (url.endsWith("/accounts")) return json({ id: "acct_1", charges_enabled: false, default_currency: "cad" });
  if (url.endsWith("/account_links")) return json({ url: "https://connect.stripe.com/setup/x" });
  if (url.includes("/accounts/acct_1")) return json({ id: "acct_1", charges_enabled: charges, default_currency: "cad" });
  if (url.endsWith("/checkout/sessions")) return json({ url: "https://checkout.stripe.com/c/x" });
  return json({});
};

const sent: PushMessage[] = [];
beforeEach(async () => {
  await resetDb();
  calls.length = 0;
  sent.length = 0;
  charges = true;
  setPushSender(async (m) => {
    sent.push(m);
    return "ok";
  });
  await makeInvite("coach", NOW, "CCCCDDDD");
  await joinCoach("client", "CCCCDDDD", NOW);
  await saveToken("coach", "tok-coach-0123456789abcdef", "ios", "en", NOW);
});

const ready = async () => {
  await onboardUrl(CFG, "coach", "coach@example.com", NOW, fake);
  await refreshAccount(CFG, "coach", NOW, fake);
};

describe("setting up", () => {
  it("needs the Connect webhook secret as well as the key", () => {
    expect(payConfig({ STRIPE_SECRET_KEY: "sk_test_1" })).toBeNull();
    expect(payConfig({ STRIPE_SECRET_KEY: "pk_test_1", STRIPE_CONNECT_WEBHOOK_SECRET: "whsec" })).toBeNull();
    expect(payConfig({ STRIPE_SECRET_KEY: "sk_test_1", STRIPE_CONNECT_WEBHOOK_SECRET: "whsec" })).toEqual({
      secret: "sk_test_1",
      webhook: "whsec",
    });
  });

  it("makes one account with the full Stripe dashboard and links to Stripe's setup pages", async () => {
    expect(await onboardUrl(CFG, "coach", "coach@example.com", NOW, fake)).toBe("https://connect.stripe.com/setup/x");
    await onboardUrl(CFG, "coach", "coach@example.com", NOW, fake);
    expect(calls.filter((c) => c.url.endsWith("/accounts"))).toHaveLength(1);
    expect(calls[0]!.body).toContain(`${encodeURIComponent("controller[stripe_dashboard][type]")}=full`);
    expect(calls[0]!.body).toContain(`${encodeURIComponent("controller[losses][payments]")}=stripe`);
    expect(calls[0]!.body).toContain(`${encodeURIComponent("controller[fees][payer]")}=account`);
    expect(calls[0]!.body).not.toContain("type=express");
    charges = false;
    expect(await refreshAccount(CFG, "coach", NOW, fake)).toEqual({ ready: false, currency: "cad" });
    // Open Stripe goes to Stripe's own dashboard; there are no login links for a full-dashboard account.
    expect(await dashboardUrl("coach")).toBe("https://dashboard.stripe.com/");
    expect(await dashboardUrl("nobody")).toBeNull();
  });
});

describe("prices and paying", () => {
  it("a price needs a Stripe account and a real client, and a client only sees it once payments work", async () => {
    expect(await setPrice("coach", "client", 60, "session", NOW)).toEqual({ error: "noAccount" });
    charges = false;
    await onboardUrl(CFG, "coach", null, NOW, fake);
    expect(await setPrice("coach", "stranger", 60, "session", NOW)).toEqual({ error: "notClient" });
    expect(await setPrice("coach", "client", 0, "session", NOW)).toEqual({ error: "bad" });
    expect(await setPrice("coach", "client", 60, "session", NOW)).toMatchObject({ amount: 60, currency: "cad", kind: "session" });
    expect(await clientPrices("client")).toEqual([]);
    charges = true;
    await refreshAccount(CFG, "coach", NOW, fake);
    expect(await clientPrices("client")).toMatchObject([{ coachId: "coach", amount: 60 }]);
  });

  it("checkout runs on the coach's own account, in cents, with the pair in the metadata", async () => {
    await ready();
    await setPrice("coach", "client", 62.5, "session", NOW);
    expect(await checkoutFor(CFG, "client", "coach", fake)).toBe("https://checkout.stripe.com/c/x");
    const c = calls.find((x) => x.url.endsWith("/checkout/sessions"))!;
    expect(c.account).toBe("acct_1");
    const q = new URLSearchParams(c.body);
    expect(q.get("mode")).toBe("payment");
    expect(q.get("line_items[0][price_data][unit_amount]")).toBe("6250");
    expect(q.get("metadata[client]")).toBe("client");
    expect(q.get("payment_intent_data[application_fee_amount]")).toBeNull();
    expect(await checkoutFor(CFG, "stranger", "coach", fake)).toEqual({ error: "notClient" });
  });

  it("a monthly plan is a subscription, and Liftsmith's share only applies when set", async () => {
    await ready();
    await setPrice("coach", "client", 200, "month", NOW);
    await checkoutFor(CFG, "client", "coach", fake, 5);
    const q = new URLSearchParams(calls.find((x) => x.url.endsWith("/checkout/sessions"))!.body);
    expect(q.get("mode")).toBe("subscription");
    expect(q.get("line_items[0][price_data][recurring][interval]")).toBe("month");
    expect(q.get("subscription_data[application_fee_percent]")).toBe("5");
  });

  it("keeps 2% only from a coach on plain Pro once coach plans are on", async () => {
    expect(await feeFor("coach", NOW)).toBe(0);
    await setFlag("coachPlans", true, 100, "test", NOW);
    expect(await feeFor("coach", NOW)).toBe(2);
    await setFlag("coachPayFee", 1, 100, "test", NOW);
    expect(await feeFor("coach", NOW)).toBe(1);
    await ready();
    await setPrice("coach", "client", 60, "session", NOW);
    await checkoutFor(CFG, "client", "coach", fake);
    const q = new URLSearchParams(calls.find((x) => x.url.endsWith("/checkout/sessions"))!.body);
    expect(q.get("payment_intent_data[application_fee_amount]")).toBe("60");
  });

  it("takes nothing from a coach on the Coach plan", async () => {
    await setFlag("coachPlans", true, 100, "test", NOW);
    const ev: StripeEvent = {
      id: "evt_plan",
      type: "customer.subscription.created",
      created: Math.floor(NOW / 1000),
      livemode: true,
      data: {
        object: {
          id: "sub_1",
          customer: "cus_1",
          status: "active",
          metadata: { account_id: "coach" },
          items: { data: [{ current_period_end: Math.floor((NOW + 30 * 86_400_000) / 1000), price: { id: "price_ca" } }] },
        },
      },
    };
    await storeStripeEvent(
      ev,
      {
        prices: { monthly: "price_m", annual: "price_a" },
        coachPrices: { coach: { monthly: "price_cm", annual: "price_ca" } },
        live: true,
      },
      NOW,
    );
    expect(await feeFor("coach", NOW)).toBe(0);
  });
});

const event = (type: string, object: Record<string, unknown>, account = "acct_1"): ConnectEvent => ({
  id: `evt_${type}`,
  type,
  account,
  data: { object },
});

describe("the Connect webhook", () => {
  it("checks the signature with the Connect secret", () => {
    const t = Math.floor(NOW / 1000);
    const sig = createHmac("sha256", CFG.webhook).update(`${t}.{}`).digest("hex");
    expect(verifyConnect("{}", `t=${t},v1=${sig}`, CFG, t)).toBe(true);
    expect(verifyConnect("{}", `t=${t},v1=${sig}`, { ...CFG, webhook: "other" }, t)).toBe(false);
  });

  it("records a paid session once and tells the coach", async () => {
    await ready();
    const paid = event("checkout.session.completed", {
      id: "cs_1",
      mode: "payment",
      payment_status: "paid",
      payment_intent: "pi_1",
      amount_total: 6000,
      currency: "cad",
      metadata: { coach: "coach", client: "client" },
    });
    await storeConnectEvent(paid, NOW);
    await storeConnectEvent(paid, NOW);
    expect((await paymentsOf("coach", "client")).payments).toMatchObject([{ id: "pi_1", amount: 60, kind: "session" }]);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.body).toContain("$60.00");
  });

  it("ignores payments from an account that isn't that coach's", async () => {
    await ready();
    await storeConnectEvent(
      event(
        "checkout.session.completed",
        {
          id: "cs_2",
          mode: "payment",
          payment_status: "paid",
          amount_total: 100,
          currency: "cad",
          metadata: { coach: "coach", client: "client" },
        },
        "acct_other",
      ),
      NOW,
    );
    expect((await paymentsOf("coach", "client")).payments).toEqual([]);
  });

  it("follows a monthly plan: started, paid, failing, stopping, and ended when they part", async () => {
    await ready();
    const m = { coach: "coach", client: "client" };
    await storeConnectEvent(
      event("checkout.session.completed", { id: "cs_3", mode: "subscription", subscription: "sub_1", metadata: m }),
      NOW,
    );
    await storeConnectEvent(
      event("invoice.paid", {
        id: "in_1",
        amount_paid: 20000,
        currency: "cad",
        parent: { subscription_details: { metadata: m } },
        lines: { data: [{ period: { end: NOW / 1000 + 2_592_000 } }] },
      }),
      NOW,
    );
    expect((await paymentsOf("coach", "client")).sub).toMatchObject({ status: "active", until: NOW + 2_592_000_000 });
    await storeConnectEvent(event("invoice.payment_failed", { id: "in_2", parent: { subscription_details: { metadata: m } } }), NOW);
    expect((await paymentsOf("coach", "client")).sub?.status).toBe("past_due");
    expect(await stopMonthly(CFG, "client", "coach", fake)).toBe(true);
    expect(calls.at(-1)).toMatchObject({ method: "POST", account: "acct_1" });
    expect((await paymentsOf("coach", "client")).sub?.ending).toBe(true);
    await endPair("coach", "client", CFG, fake);
    expect(calls.at(-1)).toMatchObject({ method: "DELETE", url: expect.stringContaining("/subscriptions/sub_1") });
    expect(await paymentsOf("coach", "client")).toEqual({ price: null, sub: null, payments: [] });
  });

  it("deleting an account ends its plans and forgets its Stripe link", async () => {
    await ready();
    await storeConnectEvent(
      event("checkout.session.completed", {
        id: "cs_4",
        mode: "subscription",
        subscription: "sub_2",
        metadata: { coach: "coach", client: "client" },
      }),
      NOW,
    );
    await forgetCoachPay("coach", CFG, fake);
    expect(calls.some((c) => c.method === "DELETE")).toBe(true);
    expect(await query("SELECT * FROM coach_stripe")).toEqual([]);
  });

  it("refuses a second checkout while a monthly plan is live or ending", async () => {
    await ready();
    await setPrice("coach", "client", 200, "month", NOW);
    await storeConnectEvent(
      event("checkout.session.completed", {
        id: "cs_live",
        mode: "subscription",
        subscription: "sub_live",
        metadata: { coach: "coach", client: "client" },
      }),
      NOW,
      CFG,
      fake,
    );
    expect(await checkoutFor(CFG, "client", "coach", fake)).toEqual({ error: "subscribed" });
    await stopMonthly(CFG, "client", "coach", fake);
    expect((await paymentsOf("coach", "client")).sub?.ending).toBe(true);
    expect(await checkoutFor(CFG, "client", "coach", fake)).toEqual({ error: "subscribed" });
  });

  it("a later checkout cancels the older live subscription for the same pair and clears stale until", async () => {
    await ready();
    const m = { coach: "coach", client: "client" };
    await storeConnectEvent(
      event("checkout.session.completed", { id: "cs_a", mode: "subscription", subscription: "sub_old", metadata: m }),
      NOW,
      CFG,
      fake,
    );
    await storeConnectEvent(
      event("invoice.paid", {
        id: "in_old",
        subscription: "sub_old",
        amount_paid: 20000,
        currency: "cad",
        parent: { subscription_details: { subscription: "sub_old", metadata: m } },
        lines: { data: [{ period: { end: NOW / 1000 + 2_592_000 } }] },
      }),
      NOW,
    );
    await storeConnectEvent(
      event("checkout.session.completed", { id: "cs_b", mode: "subscription", subscription: "sub_new", metadata: m }),
      NOW + 1,
      CFG,
      fake,
    );
    expect(calls.some((c) => c.method === "DELETE" && c.url.includes("/subscriptions/sub_old"))).toBe(true);
    expect((await paymentsOf("coach", "client")).sub).toMatchObject({ status: "active", until: null });
    expect((await query("SELECT sub_id FROM coach_subs"))[0]).toEqual({ sub_id: "sub_new" });
    // Late invoice events for the old subscription do not overwrite the new one.
    await storeConnectEvent(
      event("invoice.payment_failed", {
        id: "in_old_fail",
        subscription: "sub_old",
        parent: { subscription_details: { subscription: "sub_old", metadata: m } },
      }),
      NOW + 2,
    );
    expect((await paymentsOf("coach", "client")).sub).toMatchObject({ status: "active", until: null });
  });

  it("refreshCoachFees updates the application fee on live monthly plans", async () => {
    await ready();
    await setFlag("coachPlans", true, 100, "test", NOW);
    await setFlag("coachPayFee", 2, 100, "test", NOW);
    // Plain Pro (web) so feeFor is 2%, not a Coach plan's 0.
    const pro: StripeEvent = {
      id: "evt_pro_fee",
      type: "customer.subscription.created",
      created: Math.floor(NOW / 1000),
      livemode: true,
      data: {
        object: {
          id: "sub_pro",
          customer: "cus_pro",
          status: "active",
          metadata: { account_id: "coach" },
          items: { data: [{ current_period_end: Math.floor((NOW + 30 * 86_400_000) / 1000), price: { id: "price_a" } }] },
        },
      },
    };
    await storeStripeEvent(pro, { prices: { monthly: "price_m", annual: "price_a" }, live: true }, NOW);
    await storeConnectEvent(
      event("checkout.session.completed", {
        id: "cs_fee",
        mode: "subscription",
        subscription: "sub_fee",
        metadata: { coach: "coach", client: "client" },
      }),
      NOW,
      CFG,
      fake,
    );
    calls.length = 0;
    expect(await refreshCoachFees("coach", CFG, fake, NOW)).toBe(1);
    expect(
      calls.some((c) => c.method === "POST" && c.url.includes("/subscriptions/sub_fee") && c.body.includes("application_fee_percent=2")),
    ).toBe(true);
    // Upgrading to Coach (0% fee) explicitly sends application_fee_percent= to clear the fee on Stripe.
    await setFlag("coachPlans", false, 100, "test", NOW);
    calls.length = 0;
    expect(await refreshCoachFees("coach", CFG, fake, NOW)).toBe(1);
    expect(
      calls.some(
        (c) => c.method === "POST" && c.url.includes("/subscriptions/sub_fee") && /(^|&)application_fee_percent=(&|$)/.test(c.body),
      ),
    ).toBe(true);
    await run("UPDATE coach_subs SET status = 'canceled' WHERE sub_id = ?", ["sub_fee"]);
    expect(await refreshCoachFees("coach", CFG, fake, NOW)).toBe(0);
  });
});
