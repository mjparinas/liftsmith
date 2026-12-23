import { beforeEach, describe, expect, it } from "vitest";

import { startEmail } from "./accounts";
import { query, resetDb, run } from "./db";
import { allowStrangerMail, network, STRANGER_CAPS } from "./mailCap";

const NOW = 1_800_000_000_000;
const HOUR = 3_600_000;

beforeEach(async () => {
  await resetDb();
});

/** Fills the shared hourly cap from many networks, as a botnet would. */
async function flood(kind: "code" | "confirm", now = NOW) {
  for (let i = 0; i < STRANGER_CAPS.perHour; i++) expect(await allowStrangerMail(kind, `x${i}@b.co`, `10.0.0.${i}`, now)).toBe(true);
}

describe("email to strangers", () => {
  it("stops new addresses at the hourly cap without saying so, and opens again next hour", async () => {
    await flood("code");
    const r = await startEmail("new@b.co", null, NOW, "10.9.9.9");
    expect(r).toEqual({ code: 200, body: { ok: true } });
    expect(await query("SELECT 1 FROM account_codes WHERE email = ?", ["new@b.co"])).toHaveLength(0);
    expect((await startEmail("new@b.co", null, NOW + HOUR + 1, "10.9.9.9")).body.devCode).toBeDefined();
  });

  it("never holds back an address that has an account", async () => {
    await run("INSERT INTO accounts (id, email, created_at, last_seen) VALUES (?, ?, ?, ?)", ["a1", "me@b.co", NOW, NOW]);
    await flood("code");
    expect((await startEmail("me@b.co", null, NOW, "10.9.9.9")).body.devCode).toBeDefined();
  });

  it("turns one network away before it can use up the shared cap", async () => {
    for (let i = 0; i < STRANGER_CAPS.perHour * 2; i++) await allowStrangerMail("code", `x${i}@b.co`, "10.0.0.1", NOW);
    expect(await allowStrangerMail("code", "new@b.co", "10.0.0.2", NOW)).toBe(true);
  });

  it("limits confirmations to one address, whatever network asks", async () => {
    for (let i = 0; i < STRANGER_CAPS.addressPerDay; i++)
      expect(await allowStrangerMail("confirm", "v@b.co", `10.0.0.${i}`, NOW)).toBe(true);
    expect(await allowStrangerMail("confirm", "v@b.co", "10.0.0.99", NOW)).toBe(false);
  });

  it("keeps the two kinds apart and stops at the daily cap", async () => {
    for (let h = 0; h < 4; h++)
      for (let i = 0; i < STRANGER_CAPS.perHour; i++) await allowStrangerMail("code", "x@b.co", undefined, NOW + h * (HOUR + 1));
    expect(await allowStrangerMail("code", "x@b.co", undefined, NOW + 5 * HOUR)).toBe(false);
    expect(await allowStrangerMail("confirm", "x@b.co", undefined, NOW + 5 * HOUR)).toBe(true);
  });

  it("counts an IPv6 /64 as one network", () => {
    expect(network("2001:db8:1:2:aaaa::1")).toBe(network("2001:0db8:0001:0002:bbbb:cccc:dddd:eeee"));
    expect(network("2001:db8::1")).toBe("2001:db8:0:0");
    expect(network("203.0.113.7")).toBe("203.0.113.7");
  });
});
