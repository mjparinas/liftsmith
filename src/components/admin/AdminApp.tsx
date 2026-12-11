"use client";

// The admin panel (/admin/, server build only). Modelled on Gradelings' panel: one row of filters, tabs for
// each area, tiles for the headline numbers and charts below. Sign-in is an emailed one-time link.
import { useCallback, useEffect, useState } from "react";

import { Icon } from "@/components/app/icons";
import { SECTION_LABEL } from "@/components/titles";
import type { Metrics, StoreRevenue } from "@/lib/adminMetrics";
import { ADMIN_TABS, type AdminTab } from "@/lib/adminTabs";
import { CODE_KINDS, type CodeKind } from "@/lib/creatorCode";
import { HOLD_DAYS, MIN_PAYOUT, STORE_FEE, type CodeStatus, type CreatorRow, type Payout } from "@/lib/creatorMetrics";
import type { InboxItem } from "@/server/inbox";

import { AdminAuthCard, AdminShell } from "./AdminChrome";
import { AskAiButton, AskAiPanel } from "./Ai";
import { AiSpend } from "./AiSpend";
import { Automations } from "./Automations";
import { BingSearch } from "./BingSearch";
import { BarList, Card, CohortTable, fmtDay, fmtInt, fmtPct, fmtUsd, Funnel, LineChart, StackedBars, Table, Tile } from "./charts";
import { Community } from "./Community";
import { Flags } from "./Flags";
import { GymPlaceReports } from "./GymPlaceReports";
import { GymPlaces } from "./GymPlaces";
import { GymReports } from "./GymReports";
import { Inbox } from "./Inbox";
import { Installs } from "./Installs";
import { Log } from "./Log";
import { MaintenanceBanner, useMaintenance } from "./Maintenance";
import { NeedsYou } from "./NeedsYou";
import { Pins } from "./Pins";
import { Reports } from "./Reports";
import { RunningCosts } from "./RunningCosts";
import { SearchConsole } from "./SearchConsole";
import { Seasons } from "./Seasons";
import { AdminSkeleton, CardBones, Loading, TabSkeleton, TileBones } from "./Skeletons";
import { System } from "./System";
import { countryName } from "./time";
import { Todo } from "./Todo";
import { summarizeTodo, todoBadge, type TodoSummary } from "./todoCount";
import { loadTwoFactor, sessionGate, TwoFactorGate, type TwoFactorInfo } from "./TwoFactor";
import { Users } from "./Users";

type Staff = { email: string; role: "admin" | "support" };
type Data = Metrics & { staff: Staff };

const TABS = ADMIN_TABS;
type Tab = AdminTab;
const PERIODS = [7, 28, 90, 365] as const;
/** The tabs whose numbers follow the period picker; the picker is hidden on the rest, where it would do nothing. */
/** The tabs drawn from the one stats answer (the others load their own). */
const STATS_TABS = new Set<Tab>(["Overview", "Traffic", "Acquisition", "Funnel", "Retention", "Engagement", "Devices", "Revenue"]);
const PERIOD_TABS = new Set<Tab>(["Overview", "Traffic", "Acquisition", "Funnel", "Engagement", "Devices", "Revenue", "Codes"]);
/** Tabs that fetch their own data — still usable when the stats payload fails. */
const WORK_WITHOUT_STATS = new Set<Tab>([
  "To Do",
  "Inbox",
  "Reports",
  "Community",
  "Gyms",
  "Pins",
  "Users",
  "Installs",
  "Flags",
  "Seasons",
  "Automations",
  "System",
  "Log",
]);

/** Where the panel is: a tab, and an account (Users) or install (Installs) open on it. In the address as ?tab=&open=. */
type View = { tab: Tab; open: string | null; q?: string };
const isTab = (t: string | null): t is Tab => t != null && (TABS as readonly string[]).includes(t);
function readView(): View {
  if (typeof location === "undefined") return { tab: "Overview", open: null };
  const q = new URLSearchParams(location.search);
  const t = q.get("tab");
  const tab = isTab(t) ? t : "Overview";
  const open = q.get("open");
  const search = tab === "Users" ? q.get("q")?.slice(0, 200) || undefined : undefined;
  return {
    tab,
    open: open && /^[A-Za-z0-9_-]{8,64}$/.test(open) && (tab === "Users" || tab === "Installs" || tab === "Inbox") ? open : null,
    ...(search ? { q: search } : {}),
  };
}
export function viewUrl(v: View): string {
  const q = new URLSearchParams();
  if (v.tab !== "Overview") q.set("tab", v.tab);
  if (v.open) q.set("open", v.open);
  if (v.q && v.tab === "Users") q.set("q", v.q);
  const s = q.toString();
  return `/admin/${s ? `?${s}` : ""}`;
}
const STORE_LABEL: Record<string, string> = {
  play: "Google Play",
  appstore: "App Store",
  web: "Web",
  other: "Other",
  android: "Android",
  ios: "iOS",
};
const delta = (a: number, b: number) => (b > 0 ? (a - b) / b : null);
/** A rate's change in points against the period before, when both periods have one. */
const pts = (a: number | null, b: number | null) => (a == null || b == null ? null : a - b);
const when = (t: number) => new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/**
 * One search box for the whole panel: an email (or part of one) opens Users with that search; an install id or an
 * account id opens its page.
 */
function HeaderSearch({ navigate }: { navigate: (v: View) => void }) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const find = async () => {
    const term = q.trim();
    if (!term) return;
    setBusy(true);
    try {
      if (!term.includes("@") && /^[A-Za-z0-9_-]{8,64}$/.test(term)) {
        const id = encodeURIComponent(term);
        if ((await fetch(`/api/admin/installs/?id=${id}`)).ok) return navigate({ tab: "Installs", open: term });
        if ((await fetch(`/api/admin/users/?id=${id}`)).ok) return navigate({ tab: "Users", open: term });
      }
      navigate({ tab: "Users", open: null, q: term });
    } finally {
      setBusy(false);
      setQ("");
    }
  };
  return (
    <form
      role="search"
      className="relative order-last w-full sm:order-none sm:w-auto"
      onSubmit={(e) => {
        e.preventDefault();
        void find();
      }}
    >
      <label htmlFor="admin-find" className="sr-only">
        Find an email, account or install
      </label>
      <input
        id="admin-find"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        disabled={busy}
        placeholder="Find an email, account or install id"
        className="w-full rounded-full border border-line/70 bg-surface/70 py-2 pl-9 pr-3 text-sm placeholder:text-faint focus:border-accent sm:w-72"
      />
      <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
    </form>
  );
}

/** The emailed-link sign-in. A real form, so Enter in the email box sends the link. */
export function SignIn() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(
    typeof location !== "undefined" && location.search.includes("link=expired")
      ? "That link has expired or was already used. Ask for a new one."
      : null,
  );
  const [dev, setDev] = useState<string | null>(null);
  const send = async () => {
    const r = await fetch("/api/admin/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const j = (await r.json().catch(() => ({}))) as { message?: string; error?: string; devLink?: string };
    setMsg(j.message ?? j.error ?? "Something went wrong.");
    setDev(j.devLink ?? null);
  };
  return (
    <AdminAuthCard title="Sign in" sub="We'll email you a link that signs you in once.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label className="block text-sm font-semibold" htmlFor="admin-email">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full rounded-2xl border border-line bg-bg/60 px-4 py-3 focus:border-accent"
        />
        <button type="submit" className="btn-primary press mt-4 w-full rounded-2xl px-5 py-3 font-bold">
          Email me a link
        </button>
      </form>
      {msg && (
        <p className="mt-4 text-sm text-muted" role="status">
          {msg}
        </p>
      )}
      {dev && (
        <a className="mt-2 block break-all text-sm text-accent" href={dev}>
          Development sign-in link
        </a>
      )}
    </AdminAuthCard>
  );
}

function StoreTable({ rows, all, assumed }: { rows: StoreRevenue[]; all: StoreRevenue; assumed: Metrics["revenue"]["assumed"] }) {
  const cols = ["All", ...rows.map((r) => STORE_LABEL[r.store])];
  const xs = [all, ...rows];
  const line = (label: string, f: (r: StoreRevenue) => string, a?: string) => [label, ...xs.map(f), a ?? ""];
  return (
    <Table
      columns={["Measure", ...cols, "Forecast assumes"]}
      rows={[
        line("Downloads a week", (r) => String(r.downloadsPerWeek)),
        line("Setup wizard completion", (r) => fmtPct(r.wizardCompletion)),
        line("Trial starts", (r) => fmtInt(r.trialStarts)),
        line("Trial to paid", (r) => `${fmtPct(r.trialToPaid)} (${r.trialsEnded} ended)`, fmtPct(assumed.trialToPaid)),
        line(
          "Download to paid, day 35",
          (r) => `${fmtPct(r.downloadToPaidD35)} (of ${fmtInt(r.d35Cohort)})`,
          fmtPct(assumed.downloadToPaidD35),
        ),
        line("Annual share of new paid", (r) => `${fmtPct(r.annualShare, 0)} (${r.paidStarts})`, fmtPct(assumed.annualShare, 0)),
        line("Monthly churn (30 days)", (r) => fmtPct(r.monthlyChurn), fmtPct(assumed.monthlyChurn, 0)),
        line(
          "Annual first renewal",
          (r) => `${fmtPct(r.annualFirstRenewal, 0)} (${r.annualDue} due)`,
          fmtPct(assumed.annualFirstRenewal, 0),
        ),
        line("Refund rate (90 days)", (r) => fmtPct(r.refundRate), fmtPct(assumed.refundRate)),
        line("Revenue per install, day 14", (r) => fmtUsd(r.revenuePerInstallD14, 2)),
        line("Revenue per install, day 60", (r) => fmtUsd(r.revenuePerInstallD60, 2), fmtUsd(assumed.revenuePerInstallD60, 2)),
        line("Realized price, monthly ($6.99)", (r) => fmtUsd(r.realisedMonthly, 2)),
        line("Realized price, annual ($39.99)", (r) => fmtUsd(r.realisedAnnual, 2), `${fmtPct(assumed.realisedPrice, 0)} of list`),
        line("Paying subscribers", (r) => fmtInt(r.paying)),
        line("Gross MRR", (r) => fmtUsd(r.grossMrr)),
        line("Net MRR (after 15% fee, refunds, VAT)", (r) => fmtUsd(r.netMrr)),
        [
          "Billing-failure cancellations",
          fmtPct(all.billingFailureShare),
          fmtPct(rows[0]?.billingFailureShare),
          "n/a",
          "n/a",
          "Play: 31% of cancels (benchmark)",
        ],
      ]}
    />
  );
}

const blank = {
  kind: "creator" as CodeKind,
  code: "",
  name: "",
  contact: "",
  rate: "30",
  months: "12",
  note: "",
  active: true,
  trialDays: "30",
  offering: "creator30",
  endsAt: "",
  maxUses: "",
};
const dayOf = (ms: number | null) => (ms == null ? "" : new Date(ms).toISOString().slice(0, 10));
const KIND_LABEL: Record<CodeKind, string> = { creator: "Creator", promo: "Promo", lifetime: "Lifetime Pro" };
const STATUS: Record<CodeStatus, { label: string; tone: string; order: number }> = {
  live: { label: "Live", tone: "text-good", order: 0 },
  "used-up": { label: "Used up", tone: "text-warn", order: 1 },
  ended: { label: "Ended", tone: "text-bad", order: 2 },
  paused: { label: "Paused", tone: "text-muted", order: 3 },
};
/** What a code gives the person who uses it. */
const givesOf = (r: CreatorRow) =>
  r.kind === "lifetime" ? "Pro for life" : r.trialDays == null ? `Offering ${r.offering}` : `${r.trialDays}-day trial`;

/**
 * Codes (docs/decisions/marketing-and-growth.md): creators' codes, with what they brought in and what each creator
 * is owed, and promo codes of our own (no commission), each with its own trial or offering, end date and limit.
 */
function Creators({ admin, days }: { admin: boolean; days: number }) {
  const [data, setData] = useState<{ rows: CreatorRow[]; payouts: Payout[] } | null>(null);
  const [version, setVersion] = useState(0);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/admin/creators/?days=${days}`)
      .then(async (r) => {
        if (!live) return;
        if (r.ok) {
          setData(await r.json());
          setFailed(null);
        } else setFailed(`Couldn't load the codes (error ${r.status}). Reload to try again.`);
      })
      .catch(() => {
        if (live) setFailed("Couldn't load the codes. Check the connection and reload.");
      });
    return () => {
      live = false;
    };
  }, [version, days]);
  const post = async (body: unknown) => {
    const r = await fetch("/api/admin/creators/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = (await r.json().catch(() => ({}))) as { error?: string };
    setMsg(r.ok ? "Saved." : (j.error ?? "Something went wrong."));
    if (r.ok) setVersion((v) => v + 1);
    return r.ok;
  };
  const save = async () => {
    const body = {
      action: "save",
      ...form,
      rate: Number(form.rate) / 100,
      months: Number(form.months),
      // A promo with no trial gives what its offering gives (a discount).
      trialDays: form.trialDays.trim() || null,
      endsAt: form.endsAt ? `${form.endsAt}T23:59:59Z` : null,
      maxUses: form.maxUses.trim() || null,
    };
    if (await post(body)) setForm(blank);
  };
  const edit = (c: CreatorRow) => {
    document.getElementById("code-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setForm({
      kind: c.kind,
      code: c.code,
      name: c.name,
      contact: c.contact ?? "",
      rate: String(Math.round(c.rate * 1000) / 10),
      months: String(c.months),
      note: c.note ?? "",
      active: c.active,
      trialDays: c.trialDays == null ? "" : String(c.trialDays),
      offering: c.offering,
      endsAt: dayOf(c.endsAt),
      maxUses: c.maxUses == null ? "" : String(c.maxUses),
    });
  };
  const pay = async (c: CreatorRow) => {
    const amount = window.prompt(`Record a payout to ${c.name}. Amount paid in USD (owed: ${fmtUsd(c.owed, 2)}):`, c.owed.toFixed(2));
    if (!amount) return;
    const note = window.prompt("Note (PayPal or Wise reference), optional:") ?? "";
    await post({ action: "payout", code: c.code, usd: Number(amount), note });
  };
  if (!data)
    return failed ? (
      <p role="alert" className="text-bad">
        {failed}
      </p>
    ) : (
      <Loading label="Loading codes" className="space-y-4">
        <TileBones n={5} cols="grid-cols-2 md:grid-cols-5" />
        <CardBones title="All codes" body="table" />
      </Loading>
    );
  const rows = data.rows;
  const creators = rows.filter((r) => r.kind === "creator");
  // Live codes first, then used up, ended and paused; newest first within each.
  const listed = rows.slice().sort((a, b) => STATUS[a.status].order - STATUS[b.status].order || b.createdAt - a.createdAt);
  const sum = (f: (r: CreatorRow) => number) => rows.reduce((t, r) => t + f(r), 0);
  // Promo and lifetime codes are ours: no creator, contact or commission.
  const promo = form.kind !== "creator";
  const lifetime = form.kind === "lifetime";
  const field = (label: string, key: Exclude<keyof typeof blank, "kind" | "active">, hint?: string, type = "text") => (
    <label className="block text-sm">
      <span className="text-xs text-muted">{label}</span>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        placeholder={hint}
        className="card mt-1 w-full px-3 py-2"
      />
    </label>
  );
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Tile
          label="Live codes"
          value={fmtInt(rows.filter((r) => r.status === "live").length)}
          sub={`${rows.filter((r) => r.kind === "creator").length} creators · ${rows.filter((r) => r.kind === "promo").length} promo · ${rows.filter((r) => r.kind === "lifetime").length} lifetime`}
        />
        <Tile
          label={`Code sign-ups, ${days} days`}
          value={fmtInt(sum((r) => r.signupsPeriod))}
          sub={`${fmtInt(sum((r) => r.signups))} all time`}
        />
        <Tile label="Paying subscribers" value={fmtInt(sum((r) => r.paying))} sub={`${fmtInt(sum((r) => r.trials))} trials`} />
        <Tile
          label="Commission earned"
          value={fmtUsd(
            sum((r) => r.earned),
            2,
          )}
          sub={`${fmtUsd(
            sum((r) => r.paid),
            2,
          )} paid`}
        />
        <Tile
          label="Owed now"
          value={fmtUsd(
            sum((r) => Math.max(0, r.owed)),
            2,
          )}
          sub={`${rows.filter((r) => r.payable).length} ready to pay`}
        />
      </div>
      <Card
        title="All codes"
        subtitle="Every code, whether people can use it now, and how much of its limit is used. Live codes take new sign-ups; a paused, ended or used-up code doesn't, but people who already used it keep what it gave. Uses are installs that claimed the code, or accounts that redeemed a lifetime code."
      >
        <Table
          columns={["Code", "Kind", "Label or name", "Status", "Gives", "Uses", "Limit", "Left", "Ends", "Created", "Last used", ""]}
          empty="No codes yet. Add the first one below."
          rows={listed.map((r) => [
            <code key="c" className="text-xs">
              {r.code}
            </code>,
            KIND_LABEL[r.kind],
            r.name,
            <span key="s" className={`font-semibold ${STATUS[r.status].tone}`}>
              {STATUS[r.status].label}
            </span>,
            givesOf(r),
            fmtInt(r.signups),
            r.maxUses == null ? "No limit" : fmtInt(r.maxUses),
            r.usesLeft == null ? "—" : fmtInt(r.usesLeft),
            r.endsAt == null ? "Never" : dayOf(r.endsAt),
            dayOf(r.createdAt),
            r.lastUsed ? when(r.lastUsed) : "Not yet",
            admin ? (
              <button key="e" type="button" className="text-xs text-accent underline" onClick={() => edit(r)}>
                Edit
              </button>
            ) : (
              ""
            ),
          ])}
        />
      </Card>
      <Card
        title="Creator commission"
        subtitle={`Commission is the rate times our net revenue (the store price less its ${Math.round(STORE_FEE * 100)}% fee) for each subscriber's first months after their first payment. Revenue counts once it's ${HOLD_DAYS} days old, so refunds can't be paid out; a refund takes its share back. Pay monthly once someone is owed ${fmtUsd(MIN_PAYOUT)} or more.`}
        right={
          <a className="text-xs text-accent underline" href="/api/admin/creators/?format=csv">
            Payout list (CSV)
          </a>
        }
      >
        <Table
          columns={["Code", "Name", "Share", "Sign-ups", "Trials", "Paying", "Refunds", "Gross", "Earned", "Paid", "Owed", "Last paid", ""]}
          empty="No creators' codes yet. Add one below."
          rows={creators.map((r) => [
            <code key="c" className="text-xs">
              {r.code}
            </code>,
            <span key="n">
              {r.name}
              {!r.active && <span className="ml-1 text-xs text-muted">(paused)</span>}
            </span>,
            `${Math.round(r.rate * 100)}% · ${r.months} mo`,
            fmtInt(r.signups),
            fmtInt(r.trials),
            fmtInt(r.paying),
            fmtInt(r.refunds),
            fmtUsd(r.gross, 2),
            fmtUsd(r.earned, 2),
            fmtUsd(r.paid, 2),
            <span key="o" className={r.payable ? "font-semibold text-good" : ""}>
              {fmtUsd(r.owed, 2)}
            </span>,
            r.lastPayout ? when(r.lastPayout) : "—",
            // Editing is in All codes above; here only the payout.
            admin && r.owed > 0 ? (
              <button key="a" type="button" className="text-xs text-accent underline" onClick={() => void pay(r)}>
                Record payout
              </button>
            ) : (
              ""
            ),
          ])}
        />
      </Card>
      {admin && (
        <Card
          id="code-form"
          title={form.code && rows.some((r) => r.code === form.code.toUpperCase()) ? `Edit ${form.code.toUpperCase()}` : "Add a code"}
          subtitle="Its link is www.getliftsmith.com/c/<code>, or people type it under Settings › Redeem a code. The trial and offering decide what it gives: a longer trial through creator30, or a discount through any RevenueCat offering whose store products carry it (set those up in RevenueCat, Play Console and App Store Connect first). On Google Play, tag the code's offer with the offering id and rc-ignore-offer."
        >
          <div className="mb-3 flex gap-2 text-sm" role="group" aria-label="Kind of code">
            {CODE_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={form.kind === k}
                onClick={() => setForm({ ...form, kind: k, ...(k !== "creator" && form.trialDays === "30" ? { trialDays: "" } : {}) })}
                className={`press rounded-xl border px-3 py-1.5 ${form.kind === k ? "border-accent text-accent" : "border-line text-muted"}`}
              >
                {k === "creator"
                  ? "Creator's code (earns commission)"
                  : k === "promo"
                    ? "Promo code (ours, no commission)"
                    : "Lifetime Pro (free for good, needs sign-in)"}
              </button>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {field(
              lifetime ? "Code (10+ letters and digits, hard to guess)" : "Code",
              "code",
              lifetime ? "PALS-7Q4K-X2M9" : promo ? "SUMMER26" : "LIFT-ALEX",
            )}
            {field(promo ? "Label (only shown here)" : "Name or handle", "name", promo ? "Summer sale 2026" : "@alexlifts")}
            {!promo && field("Contact (email or handle)", "contact")}
            {!promo && field("Commission %", "rate")}
            {!promo && field("Months per subscriber", "months")}
            {!lifetime && field("Trial days (blank: the offering's own terms)", "trialDays", promo ? "blank for a discount" : "30")}
            {!lifetime && field("RevenueCat offering", "offering", "creator30")}
            {field("Ends (optional)", "endsAt", "", "date")}
            {field(lifetime ? "Most accounts (optional)" : "Most uses (optional)", "maxUses", lifetime ? "3" : "500")}
            {field("Note", "note", promo ? "Newsletter, 2026-12" : "Agreement signed 2026-11-09")}
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
            Active (a paused or ended code stops working for new sign-ups; people who already used it keep what it gave)
          </label>
          <div className="mt-3 flex gap-3">
            <button type="button" onClick={() => void save()} className="press rounded-xl btn-primary px-4 py-2 font-semibold">
              Save code
            </button>
            <button type="button" onClick={() => setForm(blank)} className="press rounded-xl px-4 py-2 text-muted">
              Clear
            </button>
          </div>
          {msg && (
            <p role="status" className="mt-2 text-sm text-muted">
              {msg}
            </p>
          )}
        </Card>
      )}
      <Card title="Payouts" subtitle="Recorded after paying by PayPal or Wise.">
        <Table
          columns={["When", "Code", "Amount", "By", "Note"]}
          rows={data.payouts.map((p) => [when(p.paidAt), p.code, fmtUsd(p.usd, 2), p.admin, p.note ?? ""])}
          empty="No payouts yet."
        />
      </Card>
    </div>
  );
}

export function AdminApp() {
  const [days, setDays] = useState<(typeof PERIODS)[number]>(28);
  // The tab Ask AI was opened on. Its answer belongs to that tab, so moving to another tab closes it, and it asks
  // again only when the button is pressed (Melvin, 2026-11-18).
  const [askTab, setAskTab] = useState<string | null>(null);
  // The server draws the panel without an address, so the first paint is Overview's and the address's own tab
  // follows straight after (reading it during the first render would not match the server's HTML).
  const [view, setView] = useState<View>({ tab: "Overview", open: null });
  const tab = view.tab;
  if (askTab != null && askTab !== tab) setAskTab(null);
  const askOpen = askTab === tab;
  const [data, setData] = useState<Data | null>(null);
  // The period the shown numbers are for: a new period keeps the header and tabs and shows the tab's skeleton
  // until its numbers arrive, instead of last period's numbers under the new label.
  const [dataDays, setDataDays] = useState<number | null>(null);
  const [state, setState] = useState<"loading" | "signin" | "twofactor" | "ok" | "error">("loading");
  const [twoFactor, setTwoFactor] = useState<TwoFactorInfo | null>(null);
  /** Staff identity kept when stats fail, so the shell and Work tabs still have Sign out and role. */
  const [staff, setStaff] = useState<Staff | null>(null);
  const [statsEpoch, setStatsEpoch] = useState(0);
  // Maintenance mode's state, for the banner on every tab and the switch on System.
  const maintenance = useMaintenance();
  const [counts, setCounts] = useState<Partial<Record<Tab, number>>>({});
  const setCount = useCallback((t: Tab, n: number) => setCounts((c) => (c[t] === n ? c : { ...c, [t]: n })), []);
  // The To Do count is the to-do list as last read, less the mail the Inbox has since archived, done or answered.
  const [todo, setTodo] = useState<TodoSummary | null>(null);
  const [mail, setMail] = useState<InboxItem[]>([]);
  const todoList = useCallback((j: unknown) => {
    const s = summarizeTodo(j);
    if (s) setTodo(s);
  }, []);
  const refreshTodo = useCallback(() => {
    void fetch("/api/admin/todo/")
      .then((r) => (r.ok ? r.json() : null))
      .then(todoList)
      .catch(() => {});
  }, [todoList]);
  const badges: Partial<Record<Tab, number>> = todo ? { ...counts, "To Do": todoBadge(todo, mail) } : counts;
  const inboxCount = useCallback((n: number) => setCount("Inbox", n), [setCount]);
  const reportsCount = useCallback((n: number) => setCount("Reports", n), [setCount]);
  // Each tab (and an open account or install) has its own address, and every move is in the browser history,
  // so Back, Forward, a reload and a shared link all land on the same place (as in Gradelings).
  const navigate = useCallback((next: View) => {
    setView(next);
    const url = viewUrl(next);
    if (url !== location.pathname + location.search) history.pushState(null, "", url);
  }, []);
  const setTab = useCallback((t: Tab) => navigate({ tab: t, open: null }), [navigate]);
  const openIn = useCallback((t: Tab) => (id: string | null) => navigate({ tab: t, open: id }), [navigate]);
  useEffect(() => {
    const back = () => setView(readView());
    back();
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  const go = useCallback((t: string) => (TABS as readonly string[]).includes(t) && setTab(t as Tab), [setTab]);
  // The tab counts, once signed in: mail waiting for an answer, and everything on the to-do list.
  useEffect(() => {
    if (state !== "ok") return;
    let live = true;
    const read = (url: string, f: (j: Record<string, unknown>) => number | null) =>
      fetch(url)
        .then(async (r) => (r.ok ? f((await r.json()) as Record<string, unknown>) : null))
        .catch(() => null);
    void read("/api/admin/inbox/?count=1", (j) => (typeof j.waiting === "number" ? j.waiting : null)).then(
      (n) => live && n != null && inboxCount(n),
    );
    void fetch("/api/admin/todo/")
      .then(async (r) => (r.ok ? ((await r.json()) as unknown) : null))
      .catch(() => null)
      .then((j) => live && j != null && todoList(j));
    void read("/api/admin/reports/", (j) => (Array.isArray(j.reports) ? j.reports.length : null)).then(
      (n) => live && n != null && reportsCount(n),
    );
    return () => {
      live = false;
    };
  }, [state, inboxCount, todoList, reportsCount]);
  useEffect(() => {
    let live = true;
    const fail = async () => {
      const info = await loadTwoFactor();
      if (!live) return;
      if (info) setStaff({ email: info.email, role: info.role });
      setState("error");
    };
    const stats = () => fetch(`/api/admin/stats/?days=${days}`);
    stats()
      // A lone 404 is asked again once before it counts, so one odd answer doesn't look like a sign-out.
      .then((r) => (r.status === 404 ? new Promise<void>((done) => setTimeout(done, 1500)).then(stats) : r))
      .then(async (r) => {
        if (!live) return;
        if (r.status === 404) {
          // Signed in with the link but not past the second step yet, or not signed in at all.
          const gate = await sessionGate();
          if (!live) return;
          setTwoFactor(gate.info);
          if (gate.info) setStaff({ email: gate.info.email, role: gate.info.role });
          return setState(gate.state);
        }
        if (!r.ok) return fail();
        const j = (await r.json()) as Data;
        if (!live) return;
        setData(j);
        setStaff(j.staff);
        setDataDays(days);
        setState("ok");
      })
      .catch(() => live && void fail());
    return () => {
      live = false;
    };
  }, [days, statsEpoch]);

  if (state === "signin") return <SignIn />;
  if (state === "twofactor" && twoFactor) return <TwoFactorGate info={twoFactor} />;

  const who = data?.staff ?? staff;
  const signOut = () =>
    void fetch("/api/admin/logout/", { method: "POST" }).then(() => {
      setData(null);
      setStaff(null);
      setState("signin");
    });
  const retryStats = () => {
    setState("loading");
    setStatsEpoch((n) => n + 1);
  };

  const workPanels = (isAdmin: boolean, me: string) => (
    <>
      {tab === "Users" && (
        <Users
          key={view.q ?? ""}
          admin={isAdmin}
          me={me}
          open={view.open}
          setOpen={openIn("Users")}
          initialQuery={view.q}
          onSchoolsChanged={refreshTodo}
        />
      )}
      {tab === "Installs" && <Installs admin={isAdmin} open={view.open} setOpen={openIn("Installs")} />}
      {tab === "To Do" && <Todo admin={isAdmin} go={go} onList={todoList} />}
      {tab === "Inbox" && <Inbox admin={isAdmin} onCount={inboxCount} onMail={setMail} open={view.open} setOpen={openIn("Inbox")} />}
      {tab === "Reports" && (
        <>
          <Reports admin={isAdmin} onCount={reportsCount} />
          <GymReports admin={isAdmin} />
          <GymPlaceReports admin={isAdmin} />
        </>
      )}
      {tab === "Community" && <Community admin={isAdmin} />}
      {tab === "Gyms" && <GymPlaces admin={isAdmin} />}
      {tab === "Flags" && <Flags admin={isAdmin} />}
      {tab === "Seasons" && <Seasons admin={isAdmin} />}
      {tab === "Pins" && <Pins admin={isAdmin} />}
      {tab === "Automations" && <Automations admin={isAdmin} />}
      {tab === "AI" && (
        <AiSpend
          admin={isAdmin}
          goUser={(q) => {
            if (!q.includes("@") && /^[A-Za-z0-9_-]{8,64}$/.test(q)) navigate({ tab: "Users", open: q });
            else navigate({ tab: "Users", open: null, q });
          }}
        />
      )}
      {tab === "System" && <System admin={isAdmin} maintenance={maintenance} />}
      {tab === "Log" && <Log />}
    </>
  );

  if (state === "error") {
    return (
      <AdminShell tab={tab} onTab={go} badges={badges} staff={who ?? undefined} onSignOut={who ? signOut : undefined}>
        <div className="card mt-4 space-y-3 p-4" role="alert">
          <p className="text-sm text-muted">
            The stats didn&apos;t load. You&apos;re still signed in. Try again, or open To Do, Inbox or Reports — those load on their own.
            If it keeps happening, check the database (DATABASE_URL or TURSO_DATABASE_URL).
          </p>
          <button type="button" className="btn press btn-primary px-4 py-2 font-semibold" onClick={retryStats}>
            Try again
          </button>
          {!WORK_WITHOUT_STATS.has(tab) && (
            <p className="text-sm text-muted">This tab needs the stats payload. Switch to a Work tab while it retries.</p>
          )}
        </div>
        {who && WORK_WITHOUT_STATS.has(tab) && <div className="mt-4 space-y-4">{workPanels(who.role === "admin", who.email)}</div>}
      </AdminShell>
    );
  }

  if (!data) return <AdminSkeleton tab={tab} />;
  // Tabs drawn from the stats answer, while a new period's answer is on its way.
  const stale = dataDays !== days && STATS_TABS.has(tab);
  const o = data.overview;
  const rev = data.revenue;
  const site = data.site;

  return (
    <AdminShell
      tab={tab}
      onTab={go}
      badges={badges}
      staff={data.staff}
      onSignOut={signOut}
      tools={
        <>
          <HeaderSearch navigate={navigate} />
          {PERIOD_TABS.has(tab) && (
            <div className="flex gap-1 rounded-full border border-line/70 bg-surface/70 p-1" role="group" aria-label="Period">
              {PERIODS.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={days === p}
                  onClick={() => setDays(p)}
                  className={`press rounded-full px-3 py-1 text-sm font-semibold ${days === p ? "btn-primary" : "text-muted hover:text-ink"}`}
                >
                  {p === 365 ? "1 year" : `${p} days`}
                </button>
              ))}
            </div>
          )}
          {data.staff.role === "admin" && <AskAiButton open={askOpen} toggle={() => setAskTab(askOpen ? null : tab)} />}
        </>
      }
    >
      {askOpen && data.staff.role === "admin" && (
        <div className="mt-4">
          <AskAiPanel
            key={tab}
            tab={tab}
            metrics={STATS_TABS.has(tab) && !stale ? data : undefined}
            go={go}
            close={() => setAskTab(null)}
          />
        </div>
      )}
      <div data-admin-page className="mt-4 space-y-4">
        <MaintenanceBanner state={maintenance[0]} admin={data.staff.role === "admin"} changed={maintenance[1]} />
        {stale && <TabSkeleton tab={tab} />}
        {!stale && tab === "Overview" && (
          <>
            <NeedsYou go={go} onList={todoList} />
            {/* Four action-linked KPIs; the rest sit under More metrics so Overview stays a triage desk. */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Tile label="New installs" value={fmtInt(o.installs)} delta={delta(o.installs, o.prevInstalls)} sub="vs the period before" />
              <Tile
                label="Active today / week / month"
                value={`${fmtInt(o.dau)} / ${fmtInt(o.wau)} / ${fmtInt(o.mau)}`}
                sub={`stickiness ${fmtPct(o.stickiness, 0)} (DAU/MAU)`}
              />
              <Tile label="Workouts finished" value={fmtInt(o.workouts)} delta={delta(o.workouts, o.prevWorkouts ?? 0)} />
              <Tile label="MRR gross / net" value={`${fmtUsd(o.grossMrr)} / ${fmtUsd(o.netMrr)}`} sub={`${fmtInt(o.paying)} paying`} />
            </div>
            <details className="card group p-3">
              <summary className="cursor-pointer text-sm font-semibold text-muted marker:text-accent hover:text-ink">More metrics</summary>
              <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                <Tile
                  label="Site visitors"
                  value={fmtInt(o.visitors)}
                  delta={delta(o.visitors, o.prevVisitors)}
                  sub="daily unique, summed"
                />
                <Tile
                  label="Finished setup"
                  value={fmtPct(o.setupRate, 0)}
                  points={pts(o.setupRate, o.prevSetupRate)}
                  sub={o.minutesToSetup != null ? `median ${o.minutesToSetup} min after install` : undefined}
                />
                <Tile
                  label="Started a workout"
                  value={fmtPct(o.firstWorkoutRate, 0)}
                  points={pts(o.firstWorkoutRate, o.prevFirstWorkoutRate)}
                  sub={o.hoursToFirstWorkout != null ? `median ${o.hoursToFirstWorkout} h after install` : undefined}
                />
                <Tile label="Trial starts" value={fmtInt(o.trialStarts)} delta={delta(o.trialStarts, o.prevTrialStarts)} />
              </div>
              <p className="mt-2 text-xs text-faint">Traffic, Funnel and Revenue tabs have the full breakdowns.</p>
            </details>
            <Card title="New installs a day" subtitle="By store.">
              <StackedBars
                rows={data.installsDaily}
                keys={["play", "appstore", "web", "other"]}
                labels={STORE_LABEL}
                label="New installs a day by store"
              />
            </Card>
            <Card title="Active installs a day" subtitle="Installs that opened the app or did anything, by platform.">
              <LineChart
                rows={data.activeDaily}
                x="day"
                lines={[
                  { key: "android", label: "Android" },
                  { key: "ios", label: "iOS" },
                  { key: "web", label: "Web" },
                ]}
                xLabel={fmtDay}
                label="Active installs a day"
              />
            </Card>
          </>
        )}

        {!stale && tab === "Traffic" && (
          // A search section that isn't set up yet moves below the site's own numbers (order-last), so the setup
          // steps don't push what's there off the screen.
          <div className="flex flex-col gap-4">
            <SearchConsole days={days} />
            <BingSearch days={days} />
            <h2 className={`pt-4 ${SECTION_LABEL}`}>Visits to the website</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Tile label="Visitors" value={fmtInt(site.visitors)} delta={delta(site.visitors, site.prevVisitors)} />
              <Tile label="Page views" value={fmtInt(site.views)} delta={delta(site.views, site.prevViews)} />
              <Tile label="Pages a visitor" value={site.viewsPerVisitor == null ? "—" : String(site.viewsPerVisitor)} />
              <Tile label="Call-to-action clicks" value={fmtInt(site.ctaTotal)} sub={`${fmtPct(site.ctaRate)} of visitors`} />
            </div>
            <Card title="Visitors and page views" subtitle="Public pages only, cookieless; a visitor counts once a day. Bots are left out.">
              <LineChart
                rows={site.daily}
                x="day"
                lines={[
                  { key: "visitors", label: "Visitors" },
                  { key: "views", label: "Page views" },
                ]}
                xLabel={fmtDay}
                label="Visitors and page views a day"
              />
            </Card>
            <div className="grid gap-4 md:grid-cols-2">
              <Card title="Top pages">
                <BarList rows={site.pages} />
              </Card>
              <Card title="Referrers" subtitle="The site that linked to us.">
                <BarList rows={site.referrers} />
              </Card>
              <Card title="UTM source / medium">
                <BarList rows={site.sources} />
              </Card>
              <Card title="Campaigns">
                <BarList rows={site.campaigns} empty="No tagged campaigns yet." />
              </Card>
              <Card title="Countries">
                <BarList rows={site.countries.map((c) => ({ ...c, key: countryName(c.key) }))} />
              </Card>
              <Card title="Devices">
                <BarList rows={site.devices} />
              </Card>
              <Card title="Browsers">
                <BarList rows={site.browsers} />
              </Card>
              <Card title="Operating systems">
                <BarList rows={site.os} />
              </Card>
            </div>
            <Card title="Call-to-action clicks" subtitle="Open the app, Google Play and App Store links, by the page they were on.">
              <Table
                columns={["Click", "Page", "Clicks"]}
                rows={site.ctas.map((c) => [c.key, c.path, fmtInt(c.n)])}
                empty="No clicks yet."
              />
            </Card>
          </div>
        )}

        {!stale && tab === "Acquisition" && (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Tile label="New installs" value={fmtInt(o.installs)} />
              <Tile label="From Apple Search Ads" value={fmtInt(data.acquisition.searchAds)} />
              <Tile label="Tagged campaigns" value={fmtInt(data.acquisition.campaigns.reduce((s, c) => s + c.n, 0))} />
              <Tile label="Countries" value={fmtInt(data.devices.countries.length)} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Card
                title="Where installs came from"
                subtitle="Play install referrer tags, Apple Search Ads, or the first website visit for web installs."
              >
                <BarList rows={data.acquisition.sources} />
              </Card>
              <Card title="Campaigns">
                <BarList
                  rows={data.acquisition.campaigns}
                  empty="Tag store and site links with utm_source, utm_medium and utm_campaign to see them here."
                />
              </Card>
              <Card title="Referring sites (web installs)">
                <BarList rows={data.acquisition.referrers} />
              </Card>
              <Card title="Countries">
                <BarList rows={data.devices.countries.map((c) => ({ ...c, key: countryName(c.key) }))} />
              </Card>
              <Card title="Stores">
                <BarList rows={data.devices.stores.map((s) => ({ ...s, key: STORE_LABEL[s.key] ?? s.key }))} />
              </Card>
              <Card title="Languages">
                <BarList rows={data.devices.locales} />
              </Card>
            </div>
          </>
        )}

        {!stale && tab === "Funnel" && (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <Card
                title="Getting going"
                subtitle="The installs made in the period, and how far each got. Each step counts only those that passed the one before."
              >
                <Funnel steps={data.funnel} />
              </Card>
              <Card title="Paying" subtitle="The same installs: saw the paywall (it's offered at the end of setup), started a trial, paid.">
                <Funnel steps={data.moneyFunnel} />
              </Card>
            </div>
            <Card
              title="Website to web app"
              subtitle="Visitors in the period. Store installs are credited by their store link's tags instead (Acquisition)."
            >
              <Funnel steps={data.siteFunnel} />
            </Card>
            <div className="grid gap-4 md:grid-cols-3">
              {Object.entries(data.funnelByStore).map(([s, f]) => (
                <Card key={s} title={STORE_LABEL[s]}>
                  <Funnel steps={f.activation} />
                  <div className="my-4 border-t border-line" />
                  <Funnel steps={f.money.slice(1)} />
                </Card>
              ))}
            </div>
            <Card
              title="The first two weeks: trial to paid"
              subtitle="Trials started by the period's installs, and whether they trained in the 14 days after."
            >
              <Funnel steps={data.trialFunnel} />
            </Card>
            <Card
              title="Trials that ended, by what happened in them"
              subtitle="Did training in the trial, and seeing what Pro did (the trial notes and the paywall recap), lead to paying?"
            >
              <Table
                columns={["", "Trials", "Paid", "Trial to paid"]}
                rows={data.trialSplit.map((r) => [r.key, fmtInt(r.trials), fmtInt(r.paid), fmtPct(r.rate, 0)])}
              />
            </Card>
            <Card title="Setup wizard, step by step" subtitle="Installs that reached each step.">
              <Funnel steps={data.onboarding.map((s) => ({ key: `${s.step + 1}. ${s.name}`, n: s.n }))} />
            </Card>
          </>
        )}

        {!stale && tab === "Retention" && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <Tile label="Day 1" value={fmtPct(data.retention.d1, 0)} sub="back on day 1 or later" />
              <Tile label="Day 7" value={fmtPct(data.retention.d7, 0)} sub="back on day 7 or later" />
              <Tile label="Day 30" value={fmtPct(data.retention.d30, 0)} sub="back on day 30 or later" />
            </div>
            <Card
              title="Weekly cohorts"
              subtitle="Each row is a week's installs; each cell the share that used the app in that week after installing (W0 is the install week)."
            >
              <CohortTable rows={data.retention.cohorts} />
            </Card>
          </>
        )}

        {!stale && tab === "Engagement" && (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Tile
                label="Workouts finished"
                value={fmtInt(data.engagement.finished)}
                sub={data.engagement.perActiveInstall != null ? `${data.engagement.perActiveInstall} a monthly active install` : undefined}
              />
              <Tile label="Average length" value={data.engagement.avgMinutes == null ? "—" : `${data.engagement.avgMinutes} min`} />
              <Tile label="Average sets" value={data.engagement.avgSets == null ? "—" : String(data.engagement.avgSets)} />
              <Tile label="Ended by themselves" value={fmtPct(data.engagement.autoEnded, 0)} sub={`${fmtInt(data.engagement.prs)} PRs`} />
            </div>
            <Card title="Workouts finished a day">
              <LineChart
                rows={data.engagement.workoutsDaily}
                x="day"
                lines={[{ key: "n", label: "Workouts" }]}
                xLabel={fmtDay}
                label="Workouts finished a day"
              />
            </Card>
            <div className="grid gap-4 md:grid-cols-2">
              <Card title="Screens viewed">
                <BarList rows={data.engagement.screens} />
              </Card>
              <Card title="Features used" subtitle="Installs that used each feature.">
                <BarList rows={data.engagement.features} />
              </Card>
              <Card title="Permissions" subtitle="Granted and refused, when the app asked.">
                <Table
                  columns={["Permission", "Granted", "Refused", "Rate"]}
                  rows={data.engagement.permissions.map((p) => [
                    p.key,
                    fmtInt(p.granted),
                    fmtInt(p.denied),
                    fmtPct(p.granted + p.denied ? p.granted / (p.granted + p.denied) : null, 0),
                  ])}
                />
              </Card>
            </div>
          </>
        )}

        {!stale && tab === "Devices" && (
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Platforms">
              <BarList rows={data.devices.platforms.map((s) => ({ ...s, key: STORE_LABEL[s.key] ?? s.key }))} />
            </Card>
            <Card title="Operating system versions">
              <BarList rows={data.devices.os} />
            </Card>
            <Card title="Device models">
              <BarList rows={data.devices.models} />
            </Card>
            <Card title="Manufacturers">
              <BarList rows={data.devices.manufacturers} />
            </Card>
            <Card title="App versions in use" subtitle="Installs active in the period.">
              <BarList rows={data.devices.versions} />
            </Card>
            <Card title="Phones and tablets">
              <BarList rows={data.devices.formFactors} />
            </Card>
          </div>
        )}

        {!stale && tab === "Revenue" && (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Tile label="Gross MRR" value={fmtUsd(rev.all.grossMrr)} />
              <Tile label="Net MRR" value={fmtUsd(rev.all.netMrr)} sub="after store fee, refunds and VAT" />
              <Tile label="Paying subscribers" value={fmtInt(rev.all.paying)} />
              <Tile label="Paywall views" value={fmtInt(rev.paywallViews)} sub={`${fmtInt(rev.all.trialStarts)} trials`} />
            </div>
            <RunningCosts admin={data.staff.role === "admin"} netMrr={rev.all.netMrr} />
            <Card
              title="Forecast against actual"
              subtitle="Gross MRR by month since launch, log scale. Dashed: the forecast's conservative, base and optimistic cases."
            >
              {rev.forecast.length ? (
                <LineChart
                  rows={rev.forecast}
                  x="month"
                  lines={[
                    { key: "actual", label: "Actual" },
                    { key: "lo", label: "Conservative", dashed: true },
                    { key: "mid", label: "Base", dashed: true },
                    { key: "hi", label: "Optimistic", dashed: true },
                  ]}
                  xLabel={(m) => `M${m}`}
                  yFormat={(v) => fmtUsd(v)}
                  log
                  height={220}
                  label="Gross MRR against the forecast"
                />
              ) : (
                <p className="text-sm text-muted">Starts with the first store install (or set LAUNCH_DATE).</p>
              )}
            </Card>
            <Card
              title="Forecast inputs by store"
              subtitle="The numbers the revenue forecast depends on, measured. Subscription numbers come from the app's purchase events until store server notifications land with billing."
            >
              <StoreTable rows={rev.byStore} all={rev.all} assumed={rev.assumed} />
            </Card>
            <Card title="Gross MRR over the period">
              <LineChart
                rows={rev.mrrDaily}
                x="day"
                lines={[{ key: "gross", label: "Gross MRR" }]}
                xLabel={fmtDay}
                yFormat={(v) => fmtUsd(v)}
                label="Gross MRR over the period"
              />
            </Card>
          </>
        )}

        {tab === "Codes" && <Creators admin={data.staff.role === "admin"} days={days} />}
        {workPanels(data.staff.role === "admin", data.staff.email)}
      </div>
    </AdminShell>
  );
}
