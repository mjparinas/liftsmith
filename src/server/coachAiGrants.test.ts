import { beforeEach, describe, expect, it, vi } from "vitest";

import * as spendRoute from "@/app/api/admin/ai-spend/route.api";
import * as usersRoute from "@/app/api/admin/users/route.api";

import { finishSignIn, startSignIn } from "./adminAuth";
import { accountsByEmail, coachGrantView, hasCoachUnlimited, listCoachUnlimited, provisionCoachUnlimited } from "./coachAiGrants";
import { query, resetDb, run } from "./db";

const NOW = Date.UTC(2026, 11, 10, 20);
const SITE = "https://www.getliftsmith.com";

async function cookieFor(email: string) {
  const r = await startSignIn(new Request(`${SITE}/api/admin/login/`, { method: "POST" }), email);
  const { devLink } = (await r.json()) as { devLink: string };
  const done = await finishSignIn(new Request(devLink));
  return `ls_admin=${/ls_admin=([^;]+)/.exec(done.headers.get("set-cookie") ?? "")![1]}`;
}
const post = (path: string, cookie: string, body: unknown) =>
  new Request(`${SITE}${path}`, { method: "POST", headers: { cookie, origin: SITE }, body: JSON.stringify(body) });
const get = (path: string, cookie: string) => new Request(`${SITE}${path}`, { headers: { cookie } });

beforeEach(async () => {
  await resetDb();
  vi.stubEnv("ADMIN_EMAILS", "owner@example.com");
  vi.stubEnv("SUPPORT_EMAILS", "help@example.com");
  vi.stubEnv("RESEND_API_KEY", "");
  await run("INSERT INTO accounts (id, email, created_at, last_seen) VALUES (?, ?, ?, ?)", [
    "acct-owner-01",
    "lifter@example.com",
    NOW,
    NOW,
  ]);
});

describe("unlimited coach token grants", () => {
  it("finds an account by email, turns unlimited on, and lists it", async () => {
    expect(await accountsByEmail("LIFTER@example.com")).toEqual([{ id: "acct-owner-01", email: "lifter@example.com" }]);
    const r = await provisionCoachUnlimited({ email: "lifter@example.com", on: true }, "owner@example.com", NOW);
    expect(r).toMatchObject({ ok: true, accountId: "acct-owner-01" });
    expect(await hasCoachUnlimited("acct-owner-01")).toBe(true);
    expect(await listCoachUnlimited()).toEqual([
      { accountId: "acct-owner-01", email: "lifter@example.com", grantedBy: "owner@example.com", grantedAt: NOW },
    ]);
    const view = await coachGrantView("acct-owner-01", NOW);
    expect(view.unlimited).toBe(true);
    expect(view.creditsLeft).toBeGreaterThan(1000);
    await provisionCoachUnlimited({ id: "acct-owner-01", on: false }, "owner@example.com", NOW + 1);
    expect(await hasCoachUnlimited("acct-owner-01")).toBe(false);
    expect(await listCoachUnlimited()).toEqual([]);
  });

  it("refuses an unknown email and a missing account", async () => {
    expect(await provisionCoachUnlimited({ email: "nobody@example.com", on: true }, "owner@example.com")).toMatchObject({
      ok: false,
      status: 404,
    });
    expect(await provisionCoachUnlimited({ id: "acct-missing1", on: true }, "owner@example.com")).toMatchObject({
      ok: false,
      status: 404,
    });
  });

  it("lets an admin grant from Users and from AI, and refuses support", async () => {
    const owner = await cookieFor("owner@example.com");
    const help = await cookieFor("help@example.com");
    expect(
      (await usersRoute.POST(post("/api/admin/users/", help, { action: "coachUnlimited", id: "acct-owner-01", on: true }))).status,
    ).toBe(403);
    const granted = await usersRoute.POST(post("/api/admin/users/", owner, { action: "coachUnlimited", id: "acct-owner-01", on: true }));
    expect(granted.status).toBe(200);
    expect(((await granted.json()) as { coach: { unlimited: boolean } }).coach.unlimited).toBe(true);
    const page = await usersRoute.GET(get("/api/admin/users/?id=acct-owner-01", owner));
    expect(((await page.json()) as { coach: { unlimited: boolean } }).coach.unlimited).toBe(true);
    expect(
      (await spendRoute.POST(post("/api/admin/ai-spend/", help, { action: "coachUnlimited", email: "lifter@example.com", on: false })))
        .status,
    ).toBe(404);
    const off = await spendRoute.POST(
      post("/api/admin/ai-spend/", owner, { action: "coachUnlimited", email: "lifter@example.com", on: false }),
    );
    expect(off.status).toBe(200);
    expect(await hasCoachUnlimited("acct-owner-01")).toBe(false);
    const report = await spendRoute.GET(get("/api/admin/ai-spend/", owner));
    expect(((await report.json()) as { unlimited: unknown[] }).unlimited).toEqual([]);
    expect((await query("SELECT action FROM admin_audit WHERE action LIKE 'account.coach%'")).map((r) => r.action)).toEqual([
      "account.coachUnlimited",
      "account.coachLimited",
    ]);
  });
});
