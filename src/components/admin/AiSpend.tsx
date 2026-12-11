"use client";

// Admin › AI: Anthropic spend for Liftsmith Coach and the admin helpers (src/server/aiSpendReport.ts).
import { useEffect, useState } from "react";

import type { AiSpendReport, TokenTotals } from "@/server/aiSpendReport";
import type { CoachGrantRow } from "@/server/coachAiGrants";

import { Card, fmtDay, fmtInt, fmtUsd, LineChart, Table, Tile } from "./charts";
import { CardBones, Loading, TileBones } from "./Skeletons";

const DAY_MS = 86_400_000;
const dayNumber = (date: string) => Math.floor(Date.parse(`${date}T00:00:00Z`) / DAY_MS);

const fmtTok = (n: number) =>
  n <= 0 ? "—" : n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(1)}k` : fmtInt(n);

function tokenLine(t: TokenTotals): string {
  if (t.input <= 0 && t.output <= 0 && t.cacheRead <= 0) return "Tokens not recorded yet on older turns";
  const parts = [`${fmtTok(t.input)} in`, `${fmtTok(t.output)} out`];
  if (t.cacheRead > 0) parts.push(`${fmtTok(t.cacheRead)} cache read`);
  if (t.cacheWrite > 0) parts.push(`${fmtTok(t.cacheWrite)} cache write`);
  return parts.join(" · ");
}

function poolLabel(u: AiSpendReport["coach"]["topUsers"][number]): string {
  if (u.unlimited) return "Unlimited";
  if (u.pass && u.pro) return `Pro + Pass (${u.pool})`;
  if (u.pass) return `Pass (${u.pool})`;
  if (u.pro) return `Pro (${u.pool})`;
  return `Taste (${u.pool})`;
}

type SpendPage = AiSpendReport & { unlimited?: CoachGrantRow[] };

export function AiSpend({ goUser, admin = false }: { goUser: (q: string) => void; admin?: boolean }) {
  const [data, setData] = useState<SpendPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    let live = true;
    // Clear error only from the promise so setState stays out of the effect body (react-hooks/set-state-in-effect).
    fetch("/api/admin/ai-spend/")
      .then(async (r) => {
        const j = (await r.json().catch(() => ({}))) as AiSpendReport & { error?: string };
        if (!live) return;
        if (!r.ok) return setError(j.error ?? `Answered ${r.status}.`);
        setError(null);
        setData(j as SpendPage);
      })
      .catch(() => live && setError("Didn't load."));
    return () => {
      live = false;
    };
  }, [round]);

  if (error) {
    return (
      <section className="card p-4">
        <p className="text-sm text-bad" role="alert">
          {error}
        </p>
        <button
          type="button"
          className="press mt-2 rounded-lg border border-line px-3 py-1.5 text-sm"
          onClick={() => {
            setError(null);
            setData(null);
            setRound((n) => n + 1);
          }}
        >
          Try again
        </button>
      </section>
    );
  }
  if (!data) {
    return (
      <Loading label="Loading AI spend" className="space-y-4">
        <TileBones n={4} cols="grid-cols-2 md:grid-cols-4" />
        <CardBones body="chart" />
        <CardBones body="table" />
      </Loading>
    );
  }

  const spendRows = data.coach.byDay.map((d, i) => ({
    day: dayNumber(d.day),
    coach: d.spendUsd,
    admin: data.admin.byDay[i]?.spendUsd ?? 0,
    turns: d.turns,
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="max-w-3xl text-sm text-muted">
          Anthropic API spend for Liftsmith Coach (Haiku, per-account credits) and Admin AI helpers (Haiku + Sonnet, shared daily cap). Same{" "}
          <code className="text-xs">ANTHROPIC_API_KEY</code>
          {data.configured ? " is set" : " is missing"}. Token counts start on new turns after this panel shipped; older rows show spend and
          credits only.
        </p>
        <button
          type="button"
          className="press rounded-lg border border-line px-3 py-1.5 text-sm"
          onClick={() => {
            setError(null);
            setRound((n) => n + 1);
          }}
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="Combined today" value={fmtUsd(data.combined.todayUsd, 4)} sub="coach + admin helpers" />
        <Tile label="Combined this month" value={fmtUsd(data.combined.monthUsd, 2)} sub="Pacific calendar month" />
        <Tile
          label="Coach today"
          value={fmtUsd(data.coach.today.spendUsd, 4)}
          sub={`${fmtInt(data.coach.today.turns)} turns · ${fmtInt(data.coach.today.accounts)} accounts`}
        />
        <Tile
          label="Admin helpers today"
          value={fmtUsd(data.admin.today.spendUsd, 4)}
          sub={`$${data.admin.cap} cap · ${fmtInt(data.admin.today.calls)} calls · ${data.admin.on ? "on" : "off"}`}
        />
      </div>

      <Card title="Spend over 30 days" subtitle="US dollars, Pacific days. Coach is product chat; Admin is panel helpers.">
        <LineChart
          rows={spendRows}
          x="day"
          lines={[
            { key: "coach", label: "Coach" },
            { key: "admin", label: "Admin helpers" },
          ]}
          xLabel={fmtDay}
          yFormat={(v) => fmtUsd(v, v >= 1 ? 2 : 4)}
          label="Anthropic spend a day"
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title="Liftsmith Coach"
          subtitle={`${data.coach.model} · $${data.coach.price.inputPerM}/M in · $${data.coach.price.outputPerM}/M out · cache reads $${data.coach.price.cacheReadPerM}/M`}
        >
          <div className="grid grid-cols-2 gap-3">
            <Tile
              label="Credits this month"
              value={fmtInt(data.coach.month.credits)}
              sub={`${fmtInt(data.coach.month.accounts)} accounts`}
            />
            <Tile label="Spend this month" value={fmtUsd(data.coach.month.spendUsd, 2)} sub={tokenLine(data.coach.month.tokens)} />
            <Tile label="Turns today" value={fmtInt(data.coach.today.turns)} sub={tokenLine(data.coach.today.tokens)} />
            <Tile
              label="Pools"
              value={`${data.coach.pools.pro}/${data.coach.pools.pass}/${data.coach.pools.taste}`}
              sub={`Pro / Pass / taste · day caps ${data.coach.pools.dayTurns} turns · $${data.coach.pools.dayUsd}`}
            />
          </div>
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Turns per day</p>
            <LineChart
              rows={spendRows}
              x="day"
              lines={[{ key: "turns", label: "Turns" }]}
              xLabel={fmtDay}
              yFormat={fmtInt}
              label="Coach turns a day"
            />
          </div>
        </Card>

        <Card title="Admin AI helpers" subtitle="Shared aiDailyCap. Per-model token rows fill in as new helper calls land.">
          <div className="grid grid-cols-2 gap-3">
            <Tile
              label="Today"
              value={fmtUsd(data.admin.today.spendUsd, 4)}
              sub={`${fmtInt(data.admin.today.calls)} of $${data.admin.cap}`}
            />
            <Tile label="Key" value={data.configured ? "Set" : "Missing"} sub={data.admin.on ? "Helpers on" : "Helpers switched off"} />
          </div>
          {data.admin.byModel.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No per-model breakdown yet today. Older spend still shows in the day total above.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line/60 text-sm">
              {data.admin.byModel.map((m) => (
                <li key={m.model} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                  <div>
                    <p className="font-semibold">{m.label}</p>
                    <p className="text-xs text-muted">
                      {m.model} · {fmtInt(m.calls)} calls · {tokenLine(m.tokens)}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold">{fmtUsd(m.spendUsd, 4)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <UnlimitedGrants
        admin={admin}
        rows={data.unlimited ?? []}
        goUser={goUser}
        onChanged={(unlimited) => setData((d) => (d ? { ...d, unlimited } : d))}
      />

      <Card
        title="Coach spend by account"
        subtitle="Top accounts this Pacific month (credits used, or free taste). Open Users to inspect one."
      >
        <Table
          columns={["Account", "Pool", "Credits left", "Month used", "Month $", "Today", "Tokens (month)"]}
          rows={data.coach.topUsers.map((u) => [
            <button
              key={u.accountId}
              type="button"
              className="press text-left font-semibold text-accent underline-offset-2 hover:underline"
              onClick={() => goUser(u.email || u.accountId)}
            >
              {u.email ?? u.accountId}
            </button>,
            poolLabel(u),
            u.unlimited ? "Unlimited" : u.blocked ? `Blocked (${u.blocked})` : fmtInt(u.creditsLeft),
            u.monthUsed > 0 ? fmtInt(u.monthUsed) : u.tasteUsed > 0 ? `${fmtInt(u.tasteUsed)} taste` : "0",
            fmtUsd(u.monthSpendUsd, 4),
            `${fmtInt(u.dayTurns)} · ${fmtUsd(u.daySpendUsd, 4)}`,
            tokenLine(u.monthTokens),
          ])}
          empty="No coach turns this month yet."
        />
      </Card>

      {!data.configured && (
        <p className="text-sm text-warn">
          Set <code>ANTHROPIC_API_KEY</code> in Vercel (Production and Preview) for coach and admin helpers to call Claude.
        </p>
      )}
    </div>
  );
}

function UnlimitedGrants({
  admin,
  rows,
  goUser,
  onChanged,
}: {
  admin: boolean;
  rows: CoachGrantRow[];
  goUser: (q: string) => void;
  onChanged: (rows: CoachGrantRow[]) => void;
}) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const send = async (body: Record<string, unknown>) => {
    setBusy(true);
    const r = await fetch("/api/admin/ai-spend/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = (await r.json().catch(() => ({}))) as { error?: string; unlimited?: CoachGrantRow[] };
    setBusy(false);
    if (!r.ok) {
      setMsg(j.error ?? "That didn't work.");
      return;
    }
    setMsg(body.on ? "Unlimited coach tokens are on for that account." : "Unlimited coach tokens are off for that account.");
    if (j.unlimited) onChanged(j.unlimited);
    if (body.on) setEmail("");
  };
  return (
    <Card
      title="Unlimited coach tokens"
      subtitle="An admin can give one account unlimited Liftsmith Coach credits. The monthly pool and the day's 15-turn and $3 limits stop applying. Usage is still recorded."
    >
      {admin && (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) void send({ action: "coachUnlimited", email: email.trim(), on: true });
          }}
        >
          <div>
            <label htmlFor="coach-unlimited-email" className="block text-xs text-muted">
              Account email
            </label>
            <input
              id="coach-unlimited-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              className="card mt-1 w-64 max-w-full px-2 py-1.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy || !email.trim()}
            className="btn press btn-primary px-3 py-1.5 text-sm font-semibold disabled:opacity-50"
          >
            Give unlimited tokens
          </button>
        </form>
      )}
      {msg && (
        <p role="status" className="mt-2 text-sm text-muted">
          {msg}
        </p>
      )}
      <div className="mt-3">
        <Table
          columns={admin ? ["Account", "Granted by", "When", ""] : ["Account", "Granted by", "When"]}
          rows={rows.map((g) => {
            const cells = [
              <button
                key={g.accountId}
                type="button"
                className="press text-left font-semibold text-accent underline-offset-2 hover:underline"
                onClick={() => goUser(g.email || g.accountId)}
              >
                {g.email ?? g.accountId}
              </button>,
              g.grantedBy,
              new Date(g.grantedAt).toLocaleString("en-US"),
            ];
            if (admin)
              cells.push(
                <button
                  key={`${g.accountId}-off`}
                  type="button"
                  disabled={busy}
                  className="press rounded-lg border border-line px-3 py-1.5 text-sm disabled:opacity-50"
                  onClick={() => void send({ action: "coachUnlimited", id: g.accountId, on: false })}
                >
                  Remove unlimited
                </button>,
              );
            return cells;
          })}
          empty="No account has unlimited coach tokens."
        />
      </div>
    </Card>
  );
}
