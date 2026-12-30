// Server side of reminder emails: the subscription, double opt-in, unsubscribe, and the daily job that
// schedules the next day's emails with Resend. The routes under src/app/api/reminders/ and
// src/app/api/cron/reminders/ only add HTTP; everything here is tested with an in-memory store.
//
// What the server keeps per subscription: the email address, which kinds of email are on, when the
// lifter agreed, and the planner's numbers (training days and time, time zone, last and first workout
// times, days trained this week, streak, Pro state, the week's and month's totals, the newest best and the waiting workout's name). No
// set-by-set workouts, body weight or health data. Tokens are
// stored hashed. The subscription has its own table with a nullable account id, so accounts can claim
// it later.
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import {
  addDays,
  atTime,
  dateKey,
  dayStart,
  DEFAULT_ON,
  EMAIL_KINDS,
  KIND_INFO,
  listOf,
  milestone,
  parts,
  plan,
  record,
  validTz,
  type Message,
  type MessageKind,
  type PlanInput,
  type ProState,
  type Totals,
} from "@/lib/messages";
import { isMsgLang, say } from "@/lib/messageText";

import { confirmMail, messageMail, proComebackMail, welcomeMail, type Footer, type Mail } from "./reminderEmails";
import { isMinor } from "./teams";
import { nextTour, NO_TOUR_FLAGS, tourMail, type TourFlags } from "./tour";
import { nextWeekly, NO_FACTS, weeklyMail, weeklyStart, type WeeklyFacts } from "./weekly/send";

export type Status = "pending" | "confirmed" | "unsubscribed";
export type PlanFields = Omit<PlanInput, "kinds">;

export interface Sub {
  id: string;
  accountId: string | null;
  email: string;
  tokenHash: string;
  confirmHash: string | null;
  status: Status;
  kinds: Partial<Record<MessageKind, boolean>>;
  plan: PlanFields;
  consentAt: number;
  createdAt: number;
  updatedAt: number;
  confirmedAt: number | null;
  /** When confirmation emails went out, to cap them at 3 a day. */
  confirmSends: number[];
}

export interface Send {
  subId: string;
  key: string;
  kind: MessageKind | "welcome";
  sendAt: number;
  resendId: string | null;
  status: "scheduled" | "sent" | "cancelled";
}

/** Thursday at 18:00 local, the friend activity email. */
export const FRIENDS_TIME = "18:00";

/** A friend who trained in the last week, for the friend activity email. */
export interface FriendActivity {
  name: string;
  workouts: number;
}

export interface Store {
  get(id: string): Promise<Sub | null>;
  put(s: Sub): Promise<void>;
  remove(id: string): Promise<void>;
  confirmed(): Promise<Sub[]>;
  /** The confirmed subscriptions to one address: one per device the lifter signed in on (schedule() plans only the freshest). */
  confirmedTo(email: string): Promise<Sub[]>;
  sends(subId: string, since: number): Promise<Send[]>;
  putSend(s: Send): Promise<void>;
  removeSends(subId: string): Promise<void>;
  /** Who this account follows (accepted, not blocked or suspended) and how many workouts each posted since `since`.
   *  Missing where there's no Friends data (tests that don't need it). */
  friendActivity?(accountId: string, since: number): Promise<FriendActivity[]>;
  /** The account's roles (coach, physio, school coach, gym staff) and the flags the weekly tips wait for (weekly/send.ts).
   *  Missing where there's no such data: then only the emails for every lifter go out. */
  weeklyFacts?(accountId: string): Promise<WeeklyFacts>;
  /** The flags Getting started's later steps wait for (tour.ts `late`). Missing: none of them go out. */
  tourFlags?(): Promise<TourFlags>;
}

export interface Outgoing extends Mail {
  to: string;
  idempotencyKey: string;
  scheduledAt?: number;
  headers?: Record<string, string>;
}

export interface Mailer {
  send(m: Outgoing): Promise<{ id: string } | null>;
  cancel(id: string): Promise<boolean>;
}

export interface Env {
  siteUrl: string;
  secret: string;
  postalAddress: string;
}

const DAY = 86_400_000;
/** Each schedule run covers a little more than a day, so a late daily job leaves no gap. */
export const WINDOW = 26 * 3600_000;
/** Caps on top of the planner's one a day: three emails a rolling week, one Pro email a fortnight. */
export const CAPS = { perWeek: 3, proEvery: 14 * DAY, confirmPerDay: 3 } as const;

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
const hex = (n: number) => randomBytes(n).toString("hex");

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The unsubscribe token: an HMAC of the subscription id, so it never has to be stored. */
export const unsubToken = (id: string, secret: string) => createHmac("sha256", secret).update(`unsub:${id}`).digest("hex").slice(0, 32);

export const unsubUrl = (env: Env, id: string) => `${env.siteUrl}/api/reminders/unsubscribe/?s=${id}&t=${unsubToken(id, env.secret)}`;

const footer = (env: Env, id: string): Footer => ({ unsubscribeUrl: unsubUrl(env, id), postalAddress: env.postalAddress });

/** RFC 8058 one-click unsubscribe, which Gmail and Yahoo require of bulk senders. */
const listHeaders = (env: Env, id: string) => ({
  "List-Unsubscribe": `<${unsubUrl(env, id)}>`,
  "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
});

// --- Checking what the phone sends ---

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX = (n: number) => new RegExp(`^[0-9a-f]{${n}}$`);
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0;
const optNum = (v: unknown) => v === null || v === undefined || num(v);

export interface SubBody {
  id: string;
  token: string;
  email: string;
  kinds: Partial<Record<MessageKind, boolean>>;
  consentAt: number;
  resubscribe: boolean;
  plan: PlanFields;
}

export function checkBody(b: unknown): { ok: true; body: SubBody } | { ok: false; error: string } {
  if (!b || typeof b !== "object") return { ok: false, error: "Not a subscription" };
  const x = b as Record<string, unknown>;
  if (typeof x.id !== "string" || !HEX(32).test(x.id)) return { ok: false, error: "Bad id" };
  if (typeof x.token !== "string" || !HEX(64).test(x.token)) return { ok: false, error: "Bad token" };
  if (typeof x.email !== "string" || x.email.length > 254 || !EMAIL.test(x.email.trim())) return { ok: false, error: "Bad email" };
  if (!x.kinds || typeof x.kinds !== "object") return { ok: false, error: "Bad kinds" };
  const kinds: SubBody["kinds"] = {};
  for (const [k, v] of Object.entries(x.kinds)) {
    if (!EMAIL_KINDS.includes(k as MessageKind) || typeof v !== "boolean") return { ok: false, error: "Bad kinds" };
    kinds[k as MessageKind] = v;
  }
  if (typeof x.tz !== "string" || x.tz.length > 64 || !validTz(x.tz)) return { ok: false, error: "Bad time zone" };
  if (
    !Array.isArray(x.days) ||
    x.days.length > 7 ||
    !x.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6) ||
    new Set(x.days).size !== x.days.length
  )
    return { ok: false, error: "Bad days" };
  if (typeof x.time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)) return { ok: false, error: "Bad time" };
  if (!Number.isInteger(x.daysPerWeek) || (x.daysPerWeek as number) < 1 || (x.daysPerWeek as number) > 7)
    return { ok: false, error: "Bad days per week" };
  for (const k of ["startedAt", "weekStart", "consentAt"]) if (!num(x[k])) return { ok: false, error: `Bad ${k}` };
  for (const k of ["lastWorkoutAt", "firstWorkoutAt"]) if (!optNum(x[k])) return { ok: false, error: `Bad ${k}` };
  if (!Number.isInteger(x.weekDays) || (x.weekDays as number) < 0 || (x.weekDays as number) > 7)
    return { ok: false, error: "Bad weekDays" };
  if (!Number.isInteger(x.streakWeeks) || (x.streakWeeks as number) < 0 || (x.streakWeeks as number) > 5000)
    return { ok: false, error: "Bad streakWeeks" };
  const p = x.pro as Record<string, unknown> | undefined;
  let pro: ProState;
  if (p?.state === "pro") pro = { state: "pro" };
  else if (p?.state === "trial" && num(p.endsAt)) pro = { state: "trial", endsAt: p.endsAt as number };
  else if (p?.state === "free" && num(p.since))
    pro = { state: "free", since: p.since as number, ...(p.lapsedPaid === true ? { lapsedPaid: true as const } : {}) };
  else return { ok: false, error: "Bad pro" };
  return {
    ok: true,
    body: {
      id: x.id,
      token: x.token,
      email: x.email.trim().toLowerCase(),
      kinds,
      consentAt: x.consentAt as number,
      resubscribe: x.resubscribe === true,
      plan: {
        tz: x.tz,
        days: x.days as number[],
        time: x.time,
        daysPerWeek: x.daysPerWeek as number,
        startedAt: x.startedAt as number,
        lastWorkoutAt: (x.lastWorkoutAt as number | null) ?? undefined,
        firstWorkoutAt: (x.firstWorkoutAt as number | null) ?? undefined,
        weekDays: x.weekDays as number,
        weekStart: x.weekStart as number,
        // Optional so older apps keep Monday weeks, unless the stored week start is a Sunday.
        ...(x.firstDay === 0 ? { firstDay: 0 as const } : x.firstDay === 1 ? { firstDay: 1 as const } : {}),
        streakWeeks: x.streakWeeks as number,
        // Optional so older apps keep working (Earn the week back, game.ts goalStreak).
        ...(x.earnBack === true ? { earnBack: true } : {}),
        pro,
        // Optional so older apps keep working; anything unknown reads as English.
        lang: isMsgLang(x.lang) ? x.lang : undefined,
        teen: x.teen === true || undefined,
        ...extras(x),
      },
    },
  };
}

const str = (v: unknown, max: number) => typeof v === "string" && v.length > 0 && v.length <= max;

function totals(v: unknown): Totals | undefined {
  if (!v || typeof v !== "object") return undefined;
  const t = v as Record<string, unknown>;
  const keys = ["start", "workouts", "sets", "volumeKg", "prs", "minutes"] as const;
  if (!keys.every((k) => num(t[k]) && (t[k] as number) < 1e12)) return undefined;
  return Object.fromEntries(keys.map((k) => [k, Math.round(t[k] as number)])) as unknown as Totals;
}

/** The optional fields only the emails use (recaps, bests, the first workout). Anything malformed is dropped, not
 *  refused, so an older or newer app never loses its reminders over them. */
function extras(x: Record<string, unknown>): Partial<PlanFields> {
  const out: Partial<PlanFields> = {};
  if (x.unit === "kg" || x.unit === "lb") out.unit = x.unit;
  const week = totals(x.week);
  if (week) out.week = week;
  const month = totals(x.lastMonth);
  if (month) out.lastMonth = month;
  const year = totals(x.lastYear);
  if (year) out.lastYear = year;
  const b = x.best as Record<string, unknown> | null | undefined;
  if (
    b &&
    num(b.at) &&
    str(b.name, 80) &&
    num(b.weightKg) &&
    Number.isInteger(b.reps) &&
    (b.reps as number) > 0 &&
    (b.reps as number) < 1000
  )
    out.best = { at: b.at as number, name: b.name as string, weightKg: b.weightKg as number, reps: b.reps as number };
  const n = x.next as Record<string, unknown> | null | undefined;
  if (
    n &&
    Array.isArray(n.names) &&
    n.names.length <= 8 &&
    n.names.every((v) => str(v, 80)) &&
    num(n.minutes) &&
    (n.minutes as number) <= 300
  )
    out.next = { names: n.names as string[], minutes: Math.round(n.minutes as number) };
  const z = x.season as Record<string, unknown> | null | undefined;
  if (
    z &&
    str(z.title, 80) &&
    Number.isInteger(z.weeks) &&
    (z.weeks as number) >= 1 &&
    (z.weeks as number) <= 12 &&
    [z.start, z.finale, z.end].every((v) => num(v) && (v as number) < 1e14) &&
    (z.start as number) <= (z.finale as number) &&
    (z.finale as number) < (z.end as number) &&
    Number.isInteger(z.tier) &&
    (z.tier as number) >= 0 &&
    (z.tier as number) <= 20
  )
    out.season = {
      title: z.title as string,
      weeks: z.weeks as number,
      start: z.start as number,
      finale: z.finale as number,
      end: z.end as number,
      tier: z.tier as number,
    };
  // Plan my week (weekPlan.ts): the planned weeks and sessions, so the weekly email quotes the lifter's own plan.
  const w = x.weekPlan as Record<string, unknown> | null | undefined;
  if (
    w &&
    Array.isArray(w.weeks) &&
    w.weeks.length >= 1 &&
    w.weeks.length <= 2 &&
    w.weeks.every((v) => num(v) && (v as number) < 1e14) &&
    Array.isArray(w.sessions) &&
    w.sessions.length <= 14 &&
    w.sessions.every((v) => {
      const r = v as Record<string, unknown> | null;
      return !!r && typeof r === "object" && num(r.at) && (r.at as number) < 1e14 && (r.gym === undefined || str(r.gym, 80));
    }) &&
    num(w.setAt)
  )
    out.weekPlan = {
      weeks: w.weeks as number[],
      sessions: (w.sessions as { at: number; gym?: string }[]).map((r) => ({ at: r.at, ...(r.gym ? { gym: r.gym } : {}) })),
      setAt: w.setAt as number,
    };
  return out;
}

// --- Handlers ---

export type Result = { code: number; body: { status?: Status; error?: string } };

/** Says whether a confirmation may go to this address: the route passes the shared caps (mailCap.ts). */
export type AllowConfirm = (email: string) => Promise<boolean>;

async function sendConfirm(sub: Sub, store: Store, mail: Mailer, env: Env, now: number, allow: AllowConfirm): Promise<boolean> {
  const recent = sub.confirmSends.filter((t) => now - t < DAY);
  if (recent.length >= CAPS.confirmPerDay || !(await allow(sub.email))) return false;
  const token = hex(32);
  sub.confirmHash = sha256(token);
  sub.confirmSends = [...recent, now];
  await store.put(sub);
  const m = confirmMail(`${env.siteUrl}/api/reminders/confirm/?s=${sub.id}&t=${token}`, sub.plan.lang);
  await mail.send({ ...m, to: sub.email, idempotencyKey: `confirm-${sub.id}-${now}` });
  return true;
}

/** The signed-in account behind the request, when there is one. Its email is already verified (Google, Apple or an
 *  emailed code), so a subscription to that address needs no confirmation email. */
export interface Verified {
  accountId: string;
  email: string;
}

/** POST /api/reminders/: create or update a subscription. */
export async function subscribe(
  body: SubBody,
  store: Store,
  mail: Mailer,
  env: Env,
  now: number,
  verified: Verified | null = null,
  allow: AllowConfirm = async () => true,
): Promise<Result> {
  const prev = await store.get(body.id);
  if (prev && !same(prev.tokenHash, sha256(body.token))) return { code: 403, body: { error: "Not yours" } };
  // The account's own address: the sign-in already proved it's theirs, so there's nothing to confirm.
  const trusted = !!verified && verified.email.trim().toLowerCase() === body.email;
  const accountId = trusted ? verified!.accountId : (prev?.accountId ?? null);
  const plan = await planWithTeen(body.plan, accountId, now);

  if (!prev) {
    const sub: Sub = {
      id: body.id,
      accountId,
      email: body.email,
      tokenHash: sha256(body.token),
      confirmHash: null,
      status: "pending",
      kinds: body.kinds,
      plan,
      consentAt: body.consentAt,
      createdAt: now,
      updatedAt: now,
      confirmedAt: null,
      confirmSends: [],
    };
    if (trusted) return activate(sub, store, mail, env, now);
    if (!(await sendConfirm(sub, store, mail, env, now, allow))) await store.put(sub);
    return { code: 200, body: { status: "pending" } };
  }

  const sub: Sub = { ...prev, accountId, kinds: body.kinds, plan, updatedAt: now };
  const back = prev.status === "unsubscribed" && body.resubscribe;
  if (prev.email !== body.email || back) {
    // A new address, or someone who unsubscribed turning email back on: confirm again before sending anything,
    // unless it's the signed-in account's own address (and, after an unsubscribe, the lifter turned email back on).
    await cancelScheduled(sub, store, mail, now, () => true);
    Object.assign(sub, { email: body.email, status: "pending" as Status, confirmHash: null, confirmedAt: null, consentAt: body.consentAt });
    if (trusted && (prev.status !== "unsubscribed" || back)) return activate(sub, store, mail, env, now);
    if (!(await sendConfirm(sub, store, mail, env, now, allow))) await store.put(sub);
    return { code: 200, body: { status: "pending" } };
  }
  if (prev.status === "pending" && trusted) return activate(sub, store, mail, env, now);
  if (prev.status === "pending" && body.resubscribe) {
    if (!(await sendConfirm(sub, store, mail, env, now, allow))) await store.put(sub);
    return { code: 200, body: { status: "pending" } };
  }
  await store.put(sub);
  if (sub.status === "confirmed") {
    const m = milestone(prev.plan, sub.plan, now);
    const on = sub.kinds.milestone ?? true;
    if (m && on) {
      const done = (await store.sends(sub.id, 0)).some((s) => s.key === m.key);
      if (!done) await deliver(sub, { ...m, kind: "milestone", at: now, route: "stats" }, store, mail, env, now);
    }
    // A new personal best: right away, at most one a week (the app already celebrates each one in the moment).
    const r = record(prev.plan, sub.plan, now);
    if (r && (sub.kinds.records ?? DEFAULT_ON.records)) {
      const recent = (await store.sends(sub.id, now - 7 * DAY)).some((s) => s.kind === "records" && s.status !== "cancelled");
      if (!recent) await deliver(sub, { ...r, kind: "records", at: now, route: "stats" }, store, mail, env, now);
    }
    await schedule(sub, store, mail, env, now);
  }
  return { code: 200, body: { status: sub.status } };
}

/** Confirms a subscription, sends the welcome once and schedules what's due. */
async function activate(sub: Sub, store: Store, mail: Mailer, env: Env, now: number): Promise<Result> {
  Object.assign(sub, { status: "confirmed" as Status, confirmHash: null, confirmedAt: now, updatedAt: now });
  await store.put(sub);
  const sends = await store.sends(sub.id, 0);
  if (!sends.some((s) => s.key === "welcome")) {
    const r = await mail.send({
      ...welcomeMail(footer(env, sub.id), sub.plan.lang, sub.plan.firstWorkoutAt ? undefined : sub.plan.next),
      to: sub.email,
      idempotencyKey: `welcome-${sub.id}`,
      headers: listHeaders(env, sub.id),
    });
    await store.putSend({ subId: sub.id, key: "welcome", kind: "welcome", sendAt: now, resendId: r?.id ?? null, status: "sent" });
  }
  await schedule(sub, store, mail, env, now);
  return { code: 200, body: { status: "confirmed" } };
}

/** DELETE /api/reminders/: the lifter stopped email in the app. Cancels what's scheduled and erases the row. */
export async function remove(id: string, token: string, store: Store, mail: Mailer, now: number): Promise<Result> {
  const sub = await store.get(id);
  if (!sub) return { code: 404, body: { error: "Not found" } };
  if (!same(sub.tokenHash, sha256(token))) return { code: 403, body: { error: "Not yours" } };
  await cancelScheduled(sub, store, mail, now, () => true);
  await store.removeSends(id);
  await store.remove(id);
  return { code: 200, body: {} };
}

/** POST /api/reminders/confirm/: the button on the page the confirmation link opens. */
export async function confirm(
  id: string,
  token: string,
  store: Store,
  mail: Mailer,
  env: Env,
  now: number,
): Promise<"confirmed" | "already" | "invalid"> {
  const sub = await store.get(id);
  if (!sub) return "invalid";
  if (sub.status === "confirmed") return "already";
  if (!sub.confirmHash || !same(sub.confirmHash, sha256(token))) return "invalid";
  await activate(sub, store, mail, env, now);
  return "confirmed";
}

/** POST /api/reminders/unsubscribe/: the page's button, or a mail app's one-click unsubscribe. */
export async function unsubscribe(id: string, token: string, store: Store, mail: Mailer, env: Env, now: number): Promise<boolean> {
  if (!HEX(32).test(id) || !same(unsubToken(id, env.secret), token)) return false;
  const sub = await store.get(id);
  if (!sub) return true; // already gone
  // Stop every device subscription sharing this address, not just the lead device that sent this email.
  const all = new Map<string, Sub>([[sub.id, sub]]);
  for (const s of await store.confirmedTo(sub.email)) all.set(s.id, s);
  for (const s of all.values()) {
    await cancelScheduled(s, store, mail, now, () => true);
    await store.put({ ...s, status: "unsubscribed", updatedAt: now });
  }
  return true;
}

/** The daily job: schedule the next day's emails for every confirmed subscription. */
export async function runDaily(store: Store, mail: Mailer, env: Env, now: number): Promise<{ subs: number; scheduled: number }> {
  let scheduled = 0;
  const subs = await store.confirmed();
  const byEmail = new Map<string, Sub[]>();
  for (const s of subs) {
    let list = byEmail.get(s.email);
    if (!list) byEmail.set(s.email, (list = []));
    list.push(s);
  }
  for (const sub of subs) {
    try {
      scheduled += await schedule(sub, store, mail, env, now, byEmail.get(sub.email));
    } catch (e) {
      console.error(`[reminders] schedule failed for ${sub.id}:`, e instanceof Error ? e.message : e);
    }
  }
  return { subs: subs.length, scheduled };
}

/**
 * Each device a lifter signs in on keeps its own subscription, and each reports the planner's numbers only while the
 * app runs there. A phone left in a drawer, or a browser opened once, still holds last week's numbers, and planned on
 * its own it emailed "0 of 3 workouts done this week" to someone who had trained twice. So one address gets one plan:
 * the subscription that knows the newest workout, then the one with more days already counted this week, then the
 * newer week start; among equals the oldest, so the choice doesn't flip back and forth between devices that are both
 * up to date.
 */
export function freshest(subs: readonly Sub[]): Sub | undefined {
  return [...subs].sort(
    (a, b) =>
      (b.plan.lastWorkoutAt ?? 0) - (a.plan.lastWorkoutAt ?? 0) ||
      b.plan.weekDays - a.plan.weekDays ||
      b.plan.weekStart - a.plan.weekStart ||
      a.createdAt - b.createdAt ||
      a.id.localeCompare(b.id),
  )[0];
}

// --- Scheduling ---

/** Getting started and the weekly tips fill quiet days: they step aside for any other email on their day and don't
 *  count toward the caps (tour.ts, weekly/send.ts). */
const filler = (s: Pick<Send, "kind">) => s.kind === "tour" || s.kind === "weekly";

/** Whether a message would break a cap, given what was already sent or scheduled. */
export function capped(m: Pick<Message, "kind" | "at">, sends: readonly Send[], tz: string): boolean {
  // The welcome, the feature tour and the weekly tips don't count: they make way for anything else on their day (schedule()).
  const live = sends.filter((s) => s.status !== "cancelled" && s.kind !== "welcome" && !filler(s));
  if (live.some((s) => dateKey(s.sendAt, tz) === dateKey(m.at, tz))) return true;
  if (live.filter((s) => s.sendAt > m.at - 7 * DAY && s.sendAt <= m.at).length >= CAPS.perWeek) return true;
  if (
    (m.kind === "pro" || m.kind === "proComeback") &&
    live.some((s) => (s.kind === "pro" || s.kind === "proComeback") && Math.abs(m.at - s.sendAt) < CAPS.proEvery)
  )
    return true;
  return false;
}

async function deliver(
  sub: Sub,
  m: Pick<Message, "key" | "kind" | "at" | "title" | "body" | "route" | "streak">,
  store: Store,
  mail: Mailer,
  env: Env,
  now: number,
): Promise<Send | null> {
  const later = m.at - now > 60_000;
  const mailBody =
    m.kind === "proComeback" ? proComebackMail(m, footer(env, sub.id), sub.plan.lang) : messageMail(m, footer(env, sub.id), sub.plan.lang);
  const r = await mail.send({
    ...mailBody,
    to: sub.email,
    idempotencyKey: `${sub.id}-${m.key}`,
    scheduledAt: later ? m.at : undefined,
    headers: listHeaders(env, sub.id),
  });
  if (!r) return null;
  const entry: Send = {
    subId: sub.id,
    key: m.key,
    kind: m.kind,
    sendAt: later ? m.at : now,
    resendId: r.id,
    status: later ? "scheduled" : "sent",
  };
  await store.putSend(entry);
  return entry;
}

function recordSend(list: Send[], entry: Send) {
  const i = list.findIndex((s) => s.key === entry.key);
  if (i >= 0) list[i] = entry;
  else list.push(entry);
}

async function cancelScheduled(sub: Sub, store: Store, mail: Mailer, now: number, which: (s: Send) => boolean, known?: Send[]) {
  const list = known ?? (await store.sends(sub.id, now - DAY));
  for (const s of list) {
    if (s.sendAt < now - DAY || s.status !== "scheduled" || s.sendAt <= now + 60_000 || !which(s)) continue;
    if (s.resendId) await mail.cancel(s.resendId);
    await store.putSend({ ...s, status: "cancelled" });
    if (known) s.status = "cancelled";
  }
}

/**
 * Brings one subscription's scheduled emails in line with its plan for the next day: cancels any that
 * no longer apply (say, a workout was logged) and schedules new ones within the caps.
 */
async function planWithTeen(plan: Sub["plan"], accountId: string | null, now: number): Promise<Sub["plan"]> {
  if (!accountId) return plan;
  // Keep the phone's teen flag until the synced profile has a birth year: isMinor is false when it doesn't know.
  if (plan.teen || (await isMinor(accountId, now))) return { ...plan, teen: true };
  return plan;
}

export async function schedule(sub: Sub, store: Store, mail: Mailer, env: Env, now: number, siblings?: readonly Sub[]): Promise<number> {
  if (sub.status !== "confirmed") return 0;
  if (sub.accountId) {
    const plan = await planWithTeen(sub.plan, sub.accountId, now);
    if (!!plan.teen !== !!sub.plan.teen) {
      sub = { ...sub, plan };
      await store.put(sub);
    } else sub = { ...sub, plan };
  }
  // Another device's subscription to the same address knows more: it plans, and anything this one scheduled goes.
  const all = siblings ?? (await store.confirmedTo(sub.email));
  const lead = freshest([sub, ...all.filter((s) => s.id !== sub.id)]);
  if (lead && lead.id !== sub.id) {
    await cancelScheduled(sub, store, mail, now, () => true);
    return 0;
  }
  for (const other of all) if (other.id !== sub.id) await cancelScheduled(other, store, mail, now, () => true);
  const tz = sub.plan.tz;
  const msgs = plan({ ...sub.plan, kinds: sub.kinds }, now, now + WINDOW, "email").filter(
    // No promotional email to under-18s (Pro offers; the tour below).
    (m) => KIND_INFO[m.kind].email && !(sub.plan.teen && (m.kind === "pro" || m.kind === "proComeback")),
  );
  const keys = new Set(msgs.map((m) => m.key));
  // Load all sends for this subscriber once and keep the list in sync across cancellations and new sends.
  const allSends = (await store.sends(sub.id, 0)).map((s) => ({ ...s }));
  // The tour and the weekly tips aren't planned here, so they're never cancelled for being missing from the plan
  // (only to make way, below).
  await cancelScheduled(sub, store, mail, now, (s) => !filler(s) && !keys.has(s.key), allSends);
  // …unless their switch went off (or the account turned out to be under 18) after one was scheduled.
  const off = (k: "tour" | "weekly") => !(sub.kinds[k] ?? DEFAULT_ON[k]) || !!sub.plan.teen;
  await cancelScheduled(
    sub,
    store,
    mail,
    now,
    (s) => (s.kind === "tour" && off("tour")) || (s.kind === "weekly" && off("weekly")),
    allSends,
  );
  const recentSends = () => allSends.filter((s) => s.sendAt >= now - 30 * DAY);
  let n = 0;
  for (const m of msgs) {
    const sends = recentSends();
    if (sends.some((s) => s.key === m.key && s.status !== "cancelled")) continue;
    if (capped(m, sends, tz)) continue;
    // One email a day: a tour or weekly email already scheduled for that day steps aside and goes out on a later day.
    const day = dateKey(m.at, tz);
    await cancelScheduled(sub, store, mail, now, (s) => filler(s) && dateKey(s.sendAt, tz) === day, allSends);
    const sent = await deliver(sub, m, store, mail, env, now);
    if (sent) {
      recordSend(allSends, sent);
      n++;
    }
  }
  // Friend activity: Thursday at 18:00, who the lifter follows trained this week, on a day with nothing else.
  if ((sub.kinds.friends ?? DEFAULT_ON.friends) && sub.accountId && store.friendActivity) {
    for (let day = dayStart(now, tz); day < now + WINDOW; day = addDays(day, 1, tz)) {
      const at = atTime(day, FRIENDS_TIME, tz);
      if (at < now || at >= now + WINDOW || parts(day + 12 * 3600_000, tz).wd !== 4) continue;
      const key = `friends:${dateKey(at, tz)}`;
      const sends = recentSends();
      if (sends.some((s) => s.status !== "cancelled" && !filler(s) && dateKey(s.sendAt, tz) === dateKey(at, tz))) continue;
      if (sends.some((s) => s.key === key && s.status !== "cancelled")) continue;
      const friends = await store.friendActivity(sub.accountId, at - 7 * DAY);
      if (!friends.length) continue;
      const lang = sub.plan.lang;
      const names = friends.slice(0, 5).map((f) => say(lang, "rmd.friendLine", { name: f.name, count: f.workouts }));
      if (friends.length > 5) names.push(say(lang, "rmd.friendsMore", { count: friends.length - 5 }));
      await cancelScheduled(sub, store, mail, now, (s) => filler(s) && dateKey(s.sendAt, tz) === dateKey(at, tz), allSends);
      const m = {
        key,
        kind: "friends" as const,
        at,
        title: say(lang, "rmd.friends"),
        body: say(lang, "rmd.friendsBody", { list: listOf(lang, names) }),
        route: "friends",
      };
      const sent = await deliver(sub, m, store, mail, env, now);
      if (sent) {
        recordSend(allSends, sent);
        n++;
      }
    }
  }
  // The feature tour: the next email in the series, on a day with nothing else (tour.ts).
  const tourFlags = store.tourFlags ? await store.tourFlags().catch(() => NO_TOUR_FLAGS) : NO_TOUR_FLAGS;
  if ((sub.kinds.tour ?? DEFAULT_ON.tour) && !sub.plan.teen) {
    const t = nextTour(allSends, tz, now, now + WINDOW, tourFlags);
    if (t) {
      const r = await mail.send({
        ...tourMail(t, footer(env, sub.id), sub.plan.lang),
        to: sub.email,
        // Dated: a tour email that stepped aside is sent again on another day under the same key.
        idempotencyKey: `${sub.id}-${t.key}-${dateKey(t.at, tz)}`,
        scheduledAt: t.at - now > 60_000 ? t.at : undefined,
        headers: listHeaders(env, sub.id),
      });
      if (r) {
        const entry: Send = { subId: sub.id, key: t.key, kind: "tour", sendAt: t.at, resendId: r.id, status: "scheduled" };
        await store.putSend(entry);
        recordSend(allSends, entry);
        n++;
      }
    }
  }
  // The weekly tips: after Getting started, one a week on a day with nothing else (weekly/send.ts). Never to under-18s.
  if ((sub.kinds.weekly ?? DEFAULT_ON.weekly) && !sub.plan.teen) {
    const start = weeklyStart(allSends, sub.kinds.tour ?? DEFAULT_ON.tour, sub.confirmedAt ?? sub.createdAt, tourFlags);
    if (start !== null && start < now + WINDOW) {
      const facts = sub.accountId && store.weeklyFacts ? await store.weeklyFacts(sub.accountId).catch(() => NO_FACTS) : NO_FACTS;
      const w = nextWeekly(allSends, tz, now, now + WINDOW, start, facts);
      if (w) {
        const r = await mail.send({
          ...weeklyMail(w, footer(env, sub.id), sub.plan.lang, sub.plan.pro),
          to: sub.email,
          // Dated, like the tour: one that stepped aside goes again on another day under the same key.
          idempotencyKey: `${sub.id}-${w.key}-${dateKey(w.at, tz)}`,
          scheduledAt: w.at - now > 60_000 ? w.at : undefined,
          headers: listHeaders(env, sub.id),
        });
        if (r) {
          const entry: Send = { subId: sub.id, key: w.key, kind: "weekly", sendAt: w.at, resendId: r.id, status: "scheduled" };
          await store.putSend(entry);
          recordSend(allSends, entry);
          n++;
        }
      }
    }
  }
  return n;
}

// --- Implementations ---

export function memoryStore(): Store & {
  subs: Map<string, Sub>;
  all: Send[];
  friends: Map<string, FriendActivity[]>;
  facts: Map<string, WeeklyFacts>;
  tour: TourFlags;
} {
  const subs = new Map<string, Sub>();
  const friends = new Map<string, FriendActivity[]>();
  const facts = new Map<string, WeeklyFacts>();
  const tour: TourFlags = { ...NO_TOUR_FLAGS };
  let all: Send[] = [];
  return {
    subs,
    friends,
    facts,
    tour,
    async tourFlags() {
      return tour;
    },
    async friendActivity(accountId) {
      return friends.get(accountId) ?? [];
    },
    async weeklyFacts(accountId) {
      return facts.get(accountId) ?? NO_FACTS;
    },
    get all() {
      return all;
    },
    async get(id) {
      const s = subs.get(id);
      return s ? structuredClone(s) : null;
    },
    async put(s) {
      subs.set(s.id, structuredClone(s));
    },
    async remove(id) {
      subs.delete(id);
    },
    async confirmed() {
      return [...subs.values()].filter((s) => s.status === "confirmed").map((s) => structuredClone(s));
    },
    async confirmedTo(email) {
      return [...subs.values()].filter((s) => s.status === "confirmed" && s.email === email).map((s) => structuredClone(s));
    },
    async sends(subId, since) {
      return all.filter((s) => s.subId === subId && s.sendAt >= since).map((s) => ({ ...s }));
    },
    async putSend(s) {
      all = [...all.filter((x) => !(x.subId === s.subId && x.key === s.key)), { ...s }];
    },
    async removeSends(subId) {
      all = all.filter((s) => s.subId !== subId);
    },
  };
}

/** Resend over its HTTP API (scheduled_at for later sends, idempotency keys against double sends). */
export function resendMailer(apiKey: string, from: string): Mailer {
  return {
    async send(m) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": m.idempotencyKey.slice(0, 256),
        },
        body: JSON.stringify({
          from,
          to: [m.to],
          subject: m.subject,
          text: m.text,
          html: m.html,
          headers: m.headers,
          ...(m.scheduledAt ? { scheduled_at: new Date(m.scheduledAt).toISOString() } : {}),
        }),
      });
      if (!r.ok) return null;
      return (await r.json()) as { id: string };
    },
    async cancel(id) {
      const r = await fetch(`https://api.resend.com/emails/${encodeURIComponent(id)}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      return r.ok;
    },
  };
}

/** The server's settings, or null with what's missing (the routes answer 503 until it's set up). */
export function reminderEnv(
  e: Record<string, string | undefined> = process.env,
): { env: Env; apiKey: string; from: string } | { missing: string[] } {
  const need = {
    RESEND_API_KEY: e.RESEND_API_KEY,
    REMINDER_SECRET: e.REMINDER_SECRET,
    MAIL_FROM: e.MAIL_FROM,
    MAIL_POSTAL_ADDRESS: e.MAIL_POSTAL_ADDRESS,
  };
  const missing = Object.entries(need)
    .filter(([, v]) => !v)
    .map(([k]) => k);
  if (missing.length) return { missing };
  return {
    env: {
      siteUrl: (e.NEXT_PUBLIC_SITE_URL ?? "https://www.getliftsmith.com").replace(/\/$/, ""),
      secret: need.REMINDER_SECRET!,
      postalAddress: need.MAIL_POSTAL_ADDRESS!,
    },
    apiKey: need.RESEND_API_KEY!,
    from: need.MAIL_FROM!,
  };
}
