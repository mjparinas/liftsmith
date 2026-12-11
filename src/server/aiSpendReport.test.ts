import type Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const pro = vi.hoisted(() => ({ on: new Set<string>() }));
vi.mock("./access", async (orig) => ({
  ...(await orig<typeof import("./access")>()),
  accessFor: async (accountId: string) => ({
    pro: pro.on.has(accountId),
    via: pro.on.has(accountId) ? ("web" as const) : null,
    sub: null,
  }),
}));

const { askClaude } = await import("./ai");
const { aiSpendReport } = await import("./aiSpendReport");
const { addCoachSpend, reserveTurn } = await import("./coachAi");
const { query, resetDb, run } = await import("./db");

const NOW = Date.parse("2026-12-08T20:00:00-08:00");

beforeEach(async () => {
  await resetDb();
  pro.on.clear();
  vi.stubEnv("ANTHROPIC_API_KEY", "sk-test");
  await run("INSERT INTO accounts (id, email, created_at, last_seen) VALUES (?, ?, ?, ?)", ["acct-pro-1", "pro@example.com", NOW, NOW]);
  pro.on.add("acct-pro-1");
});
afterEach(() => vi.unstubAllEnvs());

describe("Admin › AI spend report", () => {
  it("sums coach turns, $ and tokens, and lists the account with credits left", async () => {
    expect(await reserveTurn("acct-pro-1", "month", 20, NOW)).toBe(true);
    await addCoachSpend("acct-pro-1", 1_500, NOW, { input: 2_000, output: 300, cacheRead: 1_000, cacheWrite: 0 });

    const r = await aiSpendReport(NOW);
    expect(r.configured).toBe(true);
    expect(r.coach.model).toBe("claude-haiku-5-5");
    expect(r.coach.today.turns).toBe(1);
    expect(r.coach.today.spendUsd).toBeCloseTo(0.0015, 6);
    expect(r.coach.today.tokens).toMatchObject({ input: 2_000, output: 300, cacheRead: 1_000 });
    expect(r.coach.month.credits).toBe(1);
    expect(r.coach.topUsers[0]).toMatchObject({
      accountId: "acct-pro-1",
      email: "pro@example.com",
      monthUsed: 1,
      creditsLeft: 19,
      pool: 20,
      pro: true,
      unlimited: false,
    });
    expect(r.combined.todayUsd).toBeCloseTo(0.0015, 6);
  });

  it("breaks admin helper spend out by model once a call lands", async () => {
    const client = {
      beta: {
        messages: {
          create: () =>
            Promise.resolve({
              stop_reason: "end_turn",
              content: [{ type: "text", text: "ok" }],
              usage: { input_tokens: 500, output_tokens: 50, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
            }),
        },
      },
    } as unknown as Anthropic;
    await askClaude({
      task: "page",
      system: "x",
      user: "y",
      client,
      now: NOW,
      model: "claude-haiku-5-5",
    });

    const keys = await query<{ key: string; value: string }>("SELECT key, value FROM admin_settings WHERE key LIKE 'ai_m:%'");
    expect(keys.some((k) => k.key.includes("haiku") && k.key.includes("spend"))).toBe(true);

    const r = await aiSpendReport(NOW);
    expect(r.admin.today.calls).toBe(1);
    expect(r.admin.byModel).toEqual([
      expect.objectContaining({
        model: "claude-haiku-5-5",
        calls: 1,
        tokens: expect.objectContaining({ input: 500, output: 50 }),
      }),
    ]);
  });
});
