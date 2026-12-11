// Admin › AI: one answer for Anthropic spend across Liftsmith coach and the admin helpers (docs/decisions/admin-ai.md,
// docs/decisions/liftsmith-coach.md). Coach usage is per-account in coach_ai_usage (credits, $ and tokens); admin helpers
// keep day totals and per-model counters in admin_settings. Nothing here changes a cap or a credit.
import { COACH_AI, creditState, monthlyPool, monthOfDay } from "@/lib/coachAiRules";

import { accessFor } from "./access";
import { AI_MODEL, aiConfigured, aiDay, aiStatus } from "./ai";
import { hasCoachUnlimited } from "./coachAiGrants";
import { hasCoachAiPass } from "./coachAiPass";
import { query } from "./db";

const TOP = 40;
const DAYS = 30;

export interface TokenTotals {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
}

export interface DaySpend {
  day: string;
  turns: number;
  spendUsd: number;
  tokens: TokenTotals;
}

export interface ModelSpend {
  model: string;
  label: string;
  spendUsd: number;
  calls: number;
  tokens: TokenTotals;
}

export interface CoachUserSpend {
  accountId: string;
  email: string | null;
  monthUsed: number;
  monthSpendUsd: number;
  monthTokens: TokenTotals;
  dayTurns: number;
  daySpendUsd: number;
  tasteUsed: number;
  pro: boolean;
  pass: boolean;
  creditsLeft: number;
  pool: number;
  source: "month" | "taste" | "grant" | null;
  blocked: string | null;
  unlimited: boolean;
}

export interface AiSpendReport {
  configured: boolean;
  coach: {
    model: string;
    price: { inputPerM: number; outputPerM: number; cacheReadPerM: number };
    pools: { pro: number; pass: number; taste: number; dayTurns: number; dayUsd: number };
    today: { turns: number; spendUsd: number; accounts: number; tokens: TokenTotals };
    month: { credits: number; spendUsd: number; accounts: number; tokens: TokenTotals };
    byDay: DaySpend[];
    topUsers: CoachUserSpend[];
  };
  admin: {
    on: boolean;
    cap: number;
    today: { spendUsd: number; calls: number };
    byModel: ModelSpend[];
    byDay: { day: string; spendUsd: number; calls: number }[];
  };
  combined: { todayUsd: number; monthUsd: number };
}

const emptyTokens = (): TokenTotals => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });

const tokensOf = (r: {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_read?: number | null;
  cache_write?: number | null;
}): TokenTotals => ({
  input: Number(r.input_tokens ?? 0),
  output: Number(r.output_tokens ?? 0),
  cacheRead: Number(r.cache_read ?? 0),
  cacheWrite: Number(r.cache_write ?? 0),
});

const addTokens = (a: TokenTotals, b: TokenTotals): TokenTotals => ({
  input: a.input + b.input,
  output: a.output + b.output,
  cacheRead: a.cacheRead + b.cacheRead,
  cacheWrite: a.cacheWrite + b.cacheWrite,
});

const usd = (micros: number) => Math.round(Number(micros) || 0) / 1_000_000;

/** Pacific calendar days ending on `now`, oldest first (for charts). */
function pacificDays(now: number, n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(aiDay(now - i * 86_400_000));
  return out;
}

async function coachDayRows(prefix: string): Promise<
  {
    period: string;
    turns: number;
    micros: number;
    accounts: number;
    input_tokens: number;
    output_tokens: number;
    cache_read: number;
    cache_write: number;
  }[]
> {
  return query(
    `SELECT period, SUM(count) AS turns, SUM(micros) AS micros, COUNT(*) AS accounts,
       SUM(input_tokens) AS input_tokens, SUM(output_tokens) AS output_tokens,
       SUM(cache_read) AS cache_read, SUM(cache_write) AS cache_write
     FROM coach_ai_usage WHERE period LIKE ? GROUP BY period`,
    [`${prefix}%`],
  );
}

async function coachMonthCredits(month: string): Promise<{ credits: number; accounts: number }> {
  const [r] = await query<{ credits: number; accounts: number }>(
    "SELECT COALESCE(SUM(count), 0) AS credits, COUNT(*) AS accounts FROM coach_ai_usage WHERE period = ?",
    [`m:${month}`],
  );
  return { credits: Number(r?.credits ?? 0), accounts: Number(r?.accounts ?? 0) };
}

async function topCoachAccounts(month: string, day: string, now: number): Promise<CoachUserSpend[]> {
  const monthRows = await query<{ account_id: string; count: number }>(
    "SELECT account_id, count FROM coach_ai_usage WHERE period = ? AND count > 0 ORDER BY count DESC LIMIT ?",
    [`m:${month}`, TOP],
  );
  const tasteExtra = await query<{ account_id: string; count: number }>(
    `SELECT account_id, count FROM coach_ai_usage WHERE period = 'taste' AND count > 0
     AND account_id NOT IN (SELECT account_id FROM coach_ai_usage WHERE period = ? AND count > 0)
     ORDER BY count DESC LIMIT ?`,
    [`m:${month}`, Math.max(0, TOP - monthRows.length)],
  );
  const ids = [...monthRows, ...tasteExtra].map((r) => r.account_id);
  if (!ids.length) return [];

  const placeholders = ids.map(() => "?").join(",");
  const [emails, days, tastes, monthSpend] = await Promise.all([
    query<{ id: string; email: string | null }>(`SELECT id, email FROM accounts WHERE id IN (${placeholders})`, ids),
    query<{
      account_id: string;
      count: number;
      micros: number;
      input_tokens: number;
      output_tokens: number;
      cache_read: number;
      cache_write: number;
    }>(
      `SELECT account_id, count, micros, input_tokens, output_tokens, cache_read, cache_write
       FROM coach_ai_usage WHERE period = ? AND account_id IN (${placeholders})`,
      [`d:${day}`, ...ids],
    ),
    query<{ account_id: string; count: number }>(
      `SELECT account_id, count FROM coach_ai_usage WHERE period = 'taste' AND account_id IN (${placeholders})`,
      ids,
    ),
    query<{
      account_id: string;
      micros: number;
      input_tokens: number;
      output_tokens: number;
      cache_read: number;
      cache_write: number;
    }>(
      `SELECT account_id, SUM(micros) AS micros, SUM(input_tokens) AS input_tokens, SUM(output_tokens) AS output_tokens,
         SUM(cache_read) AS cache_read, SUM(cache_write) AS cache_write
       FROM coach_ai_usage WHERE period LIKE ? AND account_id IN (${placeholders}) GROUP BY account_id`,
      [`d:${month}-%`, ...ids],
    ),
  ]);

  const emailOf = new Map(emails.map((e) => [e.id, e.email]));
  const dayOf = new Map(days.map((d) => [d.account_id, d]));
  const tasteOf = new Map(tastes.map((t) => [t.account_id, Number(t.count)]));
  const spendOf = new Map(monthSpend.map((s) => [s.account_id, s]));
  const monthUsedOf = new Map(monthRows.map((m) => [m.account_id, Number(m.count)]));

  const users: CoachUserSpend[] = [];
  for (const id of ids) {
    const email = emailOf.get(id) ?? null;
    const [pro, pass, unlimited] = await Promise.all([
      accessFor(id, email, now).then((a) => a.pro),
      hasCoachAiPass(id, now),
      hasCoachUnlimited(id),
    ]);
    const monthUsed = monthUsedOf.get(id) ?? 0;
    const tasteUsed = tasteOf.get(id) ?? 0;
    const d = dayOf.get(id);
    const s = spendOf.get(id);
    const credits = creditState({
      pro,
      pass,
      workouts: 1,
      tasteUsed,
      monthUsed,
      dayTurns: Number(d?.count ?? 0),
      dayMicros: Number(d?.micros ?? 0),
      unlimited,
    });
    users.push({
      accountId: id,
      email,
      monthUsed,
      monthSpendUsd: usd(Number(s?.micros ?? 0)),
      monthTokens: s ? tokensOf(s) : emptyTokens(),
      dayTurns: Number(d?.count ?? 0),
      daySpendUsd: usd(Number(d?.micros ?? 0)),
      tasteUsed,
      pro,
      pass,
      creditsLeft: credits.left,
      pool: credits.pool || monthlyPool(pro, pass) || COACH_AI.tasteCredits,
      source: credits.source,
      blocked: credits.blocked,
      unlimited,
    });
  }
  users.sort((a, b) => b.monthSpendUsd - a.monthSpendUsd || b.monthUsed - a.monthUsed || b.tasteUsed - a.tasteUsed);
  return users;
}

function adminModelFromKeys(day: string, rows: { key: string; value: string }[]): ModelSpend[] {
  const models: { short: string; model: string; label: string }[] = [
    { short: "haiku", model: AI_MODEL.fast, label: "Haiku 5.5" },
    { short: "sonnet", model: AI_MODEL.write, label: "Sonnet 5.5" },
  ];
  const val = (k: string) => Number(rows.find((r) => r.key === k)?.value ?? 0) || 0;
  return models
    .map((m) => ({
      model: m.model,
      label: m.label,
      spendUsd: usd(val(`ai_m:${m.short}:spend:${day}`)),
      calls: val(`ai_m:${m.short}:calls:${day}`),
      tokens: {
        input: val(`ai_m:${m.short}:in:${day}`),
        output: val(`ai_m:${m.short}:out:${day}`),
        cacheRead: val(`ai_m:${m.short}:cache_r:${day}`),
        cacheWrite: val(`ai_m:${m.short}:cache_w:${day}`),
      },
    }))
    .filter((m) => m.calls > 0 || m.spendUsd > 0);
}

/** Everything Admin › AI needs in one round of queries. */
export async function aiSpendReport(now = Date.now()): Promise<AiSpendReport> {
  const day = aiDay(now);
  const month = monthOfDay(day);
  const dayList = pacificDays(now, DAYS);

  const [status, dayAgg, monthCredits, adminKeys, topUsers] = await Promise.all([
    aiStatus(now),
    coachDayRows("d:"),
    coachMonthCredits(month),
    query<{ key: string; value: string }>(
      "SELECT key, value FROM admin_settings WHERE key LIKE 'ai_spend:%' OR key LIKE 'ai_calls:%' OR key LIKE 'ai_m:%'",
    ),
    topCoachAccounts(month, day, now),
  ]);

  const byPeriod = new Map(dayAgg.map((r) => [String(r.period).slice(2), r]));
  const coachByDay: DaySpend[] = dayList.map((d) => {
    const r = byPeriod.get(d);
    return {
      day: d,
      turns: Number(r?.turns ?? 0),
      spendUsd: usd(Number(r?.micros ?? 0)),
      tokens: r ? tokensOf(r) : emptyTokens(),
    };
  });

  const todayRow = byPeriod.get(day);
  const monthDays = dayAgg.filter((r) => String(r.period).startsWith(`d:${month}-`));
  const monthTokens = monthDays.reduce((acc, r) => addTokens(acc, tokensOf(r)), emptyTokens());
  const monthSpend = monthDays.reduce((n, r) => n + Number(r.micros ?? 0), 0);

  const spendKey = (d: string) => adminKeys.find((k) => k.key === `ai_spend:${d}`);
  const callsKey = (d: string) => adminKeys.find((k) => k.key === `ai_calls:${d}`);
  const adminByDay = dayList.map((d) => ({
    day: d,
    spendUsd: usd(Number(spendKey(d)?.value ?? 0)),
    calls: Number(callsKey(d)?.value ?? 0) || 0,
  }));

  const coachToday = {
    turns: Number(todayRow?.turns ?? 0),
    spendUsd: usd(Number(todayRow?.micros ?? 0)),
    accounts: Number(todayRow?.accounts ?? 0),
    tokens: todayRow ? tokensOf(todayRow) : emptyTokens(),
  };

  return {
    configured: aiConfigured(),
    coach: {
      model: AI_MODEL.fast,
      price: { inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01 },
      pools: {
        pro: COACH_AI.proCredits,
        pass: COACH_AI.passCredits,
        taste: COACH_AI.tasteCredits,
        dayTurns: COACH_AI.dayTurns,
        dayUsd: COACH_AI.dayMicros / 1_000_000,
      },
      today: coachToday,
      month: {
        credits: monthCredits.credits,
        spendUsd: usd(monthSpend),
        accounts: monthCredits.accounts,
        tokens: monthTokens,
      },
      byDay: coachByDay,
      topUsers,
    },
    admin: {
      on: status.on,
      cap: status.cap,
      today: { spendUsd: status.spent, calls: status.calls },
      byModel: adminModelFromKeys(day, adminKeys),
      byDay: adminByDay,
    },
    combined: {
      todayUsd: coachToday.spendUsd + status.spent,
      monthUsd: usd(monthSpend) + adminByDay.filter((d) => d.day.startsWith(month)).reduce((n, d) => n + d.spendUsd, 0),
    },
  };
}
