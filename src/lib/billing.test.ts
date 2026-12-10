import { afterEach, describe, expect, it } from "vitest";

import { useAccount } from "./auth";
import {
  codeOption,
  entActive,
  entFromInfo,
  freeDaysOf,
  hasPro,
  IGNORE_TAG,
  OFFLINE_GRACE_MS,
  planOf,
  proMember,
  proMonth,
  setBillingLive,
  storePro,
  trialDaysOf,
  type Entitlement,
} from "./billing";
import { can } from "./entitlements";

const NOW = Date.UTC(2026, 10, 9);
const DAY = 86_400_000;
const ent = (over: Partial<Entitlement> = {}): Entitlement => ({
  active: true,
  trial: false,
  plan: "annual",
  expiresAt: NOW + 30 * DAY,
  willRenew: true,
  ...over,
});

afterEach(() => {
  setBillingLive(false);
  useAccount.setState({ account: null });
});

describe("Pro from the store", () => {
  it("gives everyone Pro while billing isn't live", () => {
    expect(hasPro(NOW)).toBe(true);
    expect(can("adaptive")).toBe(true);
    expect(can("recoveryMap")).toBe(true);
  });

  it("follows the entitlement once billing is live, keeping the free features free", () => {
    setBillingLive(true, null);
    expect(hasPro(NOW)).toBe(false);
    expect(can("adaptive")).toBe(false);
    expect(can("recoveryMap")).toBe(false);
    setBillingLive(true, ent());
    expect(hasPro(NOW)).toBe(true);
  });

  it("gives Pro to an account the server gives it to (the store review account), without a purchase", () => {
    setBillingLive(true, null);
    const account = { token: "t", id: "a", email: "review@getliftsmith.com", providers: ["email"], via: "email" as const };
    useAccount.setState({ account });
    expect(hasPro(NOW)).toBe(false);
    useAccount.setState({ account: { ...account, pro: true } });
    expect(hasPro(NOW)).toBe(true);
    expect(can("adaptive")).toBe(true);
  });

  it("allows a few days past the last expiry seen, for a renewal the phone hasn't heard about offline", () => {
    const e = ent({ expiresAt: NOW });
    expect(entActive(e, NOW + OFFLINE_GRACE_MS - 1)).toBe(true);
    expect(entActive(e, NOW + OFFLINE_GRACE_MS + 1)).toBe(false);
    expect(entActive(ent({ expiresAt: null }), NOW + 400 * DAY)).toBe(true);
    expect(entActive(ent({ active: false }), NOW)).toBe(false);
  });

  it("reads the plan from store product ids", () => {
    expect(planOf("pro_annual")).toBe("annual");
    expect(planOf("pro:annual")).toBe("annual");
    expect(planOf("pro_monthly")).toBe("monthly");
    expect(planOf("pro:monthly")).toBe("monthly");
    expect(planOf("something")).toBeUndefined();
  });

  it("maps RevenueCat's customer info, including a trial and family sharing", () => {
    const info = {
      entitlements: {
        all: {
          pro: {
            isActive: true,
            willRenew: true,
            periodType: "TRIAL",
            expirationDateMillis: NOW + 14 * DAY,
            store: "PLAY_STORE",
            productIdentifier: "pro",
            productPlanIdentifier: "annual",
            ownershipType: "FAMILY_SHARED",
          },
        },
      },
      managementURL: "https://play.google.com/store/account/subscriptions",
    };
    expect(entFromInfo(info)).toEqual({
      active: true,
      trial: true,
      plan: "annual",
      expiresAt: NOW + 14 * DAY,
      willRenew: true,
      store: "PLAY_STORE",
      family: true,
      manageUrl: info.managementURL,
    });
    expect(entFromInfo({ entitlements: { all: {} } })).toBeNull();
  });

  it("reads free-trial lengths from the intro price, and ignores paid intro offers", () => {
    expect(trialDaysOf({ price: 0, periodUnit: "DAY", periodNumberOfUnits: 14 })).toBe(14);
    expect(trialDaysOf({ price: 0, periodUnit: "WEEK", periodNumberOfUnits: 1 })).toBe(7);
    expect(trialDaysOf({ price: 0.99, periodUnit: "MONTH", periodNumberOfUnits: 1 })).toBeNull();
    expect(trialDaysOf(null)).toBeNull();
  });

  it("tells reminders about a store trial, Pro, or a lapsed plan", () => {
    expect(storePro(NOW, { live: false, ent: ent() })).toBeUndefined();
    expect(storePro(NOW, { live: true, ent: ent({ trial: true, expiresAt: NOW + DAY }) })).toEqual({ state: "trial", endsAt: NOW + DAY });
    expect(storePro(NOW, { live: true, ent: ent() })).toEqual({ state: "pro" });
    expect(storePro(NOW, { live: true, ent: ent({ active: false, expiresAt: NOW - DAY }) })).toEqual({
      state: "free",
      since: NOW - DAY,
      lapsedPaid: true,
    });
    expect(storePro(NOW, { live: true, ent: ent({ active: false, expiresAt: NOW - DAY, trial: true }) })).toEqual({
      state: "free",
      since: NOW - DAY,
      lapsedPaid: false,
    });
  });
});

describe("Pro member (the Pro badge and rewards)", () => {
  it("is never everyone-has-Pro: a build without billing gives no badge", () => {
    expect(hasPro(NOW)).toBe(true);
    expect(proMember(NOW)).toBe(false);
  });

  it("follows a store subscription or trial, with the offline grace", () => {
    setBillingLive(true, null);
    expect(proMember(NOW)).toBe(false);
    setBillingLive(true, ent({ trial: true }));
    expect(proMember(NOW)).toBe(true);
    setBillingLive(true, ent({ expiresAt: NOW - OFFLINE_GRACE_MS - 1 }));
    expect(proMember(NOW)).toBe(false);
  });

  it("follows Pro on the account (a lifetime code or the web), even where billing isn't live", () => {
    const account = { token: "t", id: "a", email: "lifter@example.com", providers: ["email"], via: "email" as const };
    useAccount.setState({ account });
    expect(proMember(NOW)).toBe(false);
    useAccount.setState({ account: { ...account, pro: true } });
    expect(proMember(NOW)).toBe(true);
  });

  it("logs Pro by calendar month", () => {
    expect(proMonth(new Date(2026, 0, 31, 23).getTime())).toBe("2026-01");
    expect(proMonth(new Date(2026, 10, 1, 0, 5).getTime())).toBe("2026-11");
  });
});

describe("errorText", () => {
  it("joins the RevenueCat code, message and the store's reason without repeats", async () => {
    const { errorText } = await import("./billing");
    expect(
      errorText({
        code: "23",
        readableErrorCode: "CONFIGURATION_ERROR",
        message: "There is an issue with your configuration.",
        underlyingErrorMessage: "None of the products could be fetched",
      }),
    ).toBe("CONFIGURATION_ERROR · There is an issue with your configuration. · None of the products could be fetched");
    expect(errorText("plain")).toBe("plain");
    expect(errorText(null)).toBe("unknown error");
    expect(errorText({ message: "x".repeat(400) })).toHaveLength(300);
  });
});

describe("a code's own offer on Google Play", () => {
  const opt = (id: string, tags: string[], isBasePlan = false) => ({ id, tags, isBasePlan });
  const options = [
    opt("monthly", [], true),
    opt("monthly:trial-14-monthly", []),
    opt("monthly:trial-30-monthly", [IGNORE_TAG, "creator30"]),
  ];

  it("picks the offer tagged with the code's offering, never the base plan", () => {
    expect(codeOption(options, "creator30")?.id).toBe("monthly:trial-30-monthly");
    expect(codeOption([opt("monthly", ["creator30"], true)], "creator30")).toBeNull();
  });

  it("keeps the default without a code, or when Play doesn't offer it to this person", () => {
    expect(codeOption(options, null)).toBeNull();
    expect(codeOption(options, "promo_half")).toBeNull();
    expect(codeOption(null, "creator30")).toBeNull();
  });

  it("reads the free trial's length", () => {
    expect(freeDaysOf({ freePhase: { billingPeriod: { unit: "DAY", value: 30 } } })).toBe(30);
    expect(freeDaysOf({ freePhase: { billingPeriod: { unit: "MONTH", value: 1 } } })).toBe(30);
    expect(freeDaysOf({ freePhase: null })).toBeNull();
    expect(freeDaysOf(null)).toBeNull();
  });
});
