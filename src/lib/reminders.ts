"use client";

// The phone side of reminders and lifecycle messages (messages.ts has the rules).
//  - Push: local notifications scheduled on the phone for the next two weeks, so they work offline and
//    with no account or server. Rescheduled when the app opens, comes back to the foreground, a
//    workout ends, or a setting changes. Android and iOS through @capacitor/local-notifications, on a
//    separate "Reminders" channel on Android so it can be muted on its own.
//  - Email: an opt-in subscription on the server (/api/reminders/) to the signed-in account's email. The
//    request carries the account's session, so the server knows the address is verified and starts at once;
//    an older subscription to another address stays double opt-in. The phone sends only the fields the planner needs (PlanInput), plus recap totals and the newest best, never set-by-set workouts or health data.
//    The subscription id and its secret stay in this device's storage.
//  - Web: browsers can't schedule a notification while the page is closed without a push server, so
//    the web app offers email reminders only (documented in AGENTS.md).
import { LocalNotifications } from "@capacitor/local-notifications";

import { useAccount } from "./auth";
import { storePro } from "./billing";
import { trainingDays } from "./calendar";
import type { Stats } from "./derive";
import { exercise } from "./exercises";
import { game, goalStreak } from "./game";
import { gameChromeOn } from "./gameChrome";
import { activeCommit, closestOpenLoop, peakWindow } from "./habits";
import { currentLang, inSentence, list, t } from "./i18n";
import { isNative } from "./juice";
import {
  addDays,
  dayStart,
  parts,
  plan,
  proState,
  weekStartIn,
  zoned,
  type Message,
  type MessageKind,
  type PlanInput,
  type Totals,
} from "./messages";
import { rehabInjuries, rehabRoutine, rehabTimes } from "./partExtras";
import { currentSeason, seasonReminder, seasonsOn } from "./seasons";
import { SITE_URL } from "./site";
import { isTeen } from "./teen";
import { MUSCLE_LABEL, type AppEvent, type Profile } from "./types";
import { isUnlocked } from "./unlocks";
import { shownStart, usualOn, usualReminderTimes, usualTimes } from "./usualTime";
import { planReminders } from "./weekPlan";

export const HORIZON_DAYS = 14;
const DAY = 86_400_000;
export const CHANNEL_ID = "reminders";
export const SUB_KEY = "liftsmith.mailSub";

export const deviceTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

/** Today's planned workout, for the welcome/first-workout emails and open-loop push reminders (App.tsx provides it). */
let nextPlan: () => { names: string[]; minutes: number; items?: { exerciseId: string; sets: number }[] } | null = () => null;
export const provideNextPlan = (f: typeof nextPlan) => {
  nextPlan = f;
};

/** The lifter's first day of the week (Settings › Workout preferences): 0 Sunday, else Monday. */
const firstDayOf = (profile: Pick<Profile, "training">): 0 | 1 => (profile.training?.weekStart === 0 ? 0 : 1);

/** Workouts, sets, weight lifted (kg), new bests and minutes between two instants, from the derived sessions. */
export function totalsBetween(stats: Stats, start: number, end: number): Totals {
  const s = stats.sessions.filter((x) => x.start >= start && x.start < end);
  return {
    start,
    workouts: s.length,
    sets: s.reduce((a, x) => a + x.sets, 0),
    volumeKg: Math.round(s.reduce((a, x) => a + x.volume, 0)),
    prs: s.reduce((a, x) => a + x.prs, 0),
    minutes: Math.round(s.reduce((a, x) => a + x.seconds, 0) / 60),
  };
}

/** Calendar-year totals for Forged (docs/decisions/forged.md). */
export function yearTotals(stats: Stats, now: number, tz: string): Totals {
  const p = parts(now + 12 * 3600_000, tz);
  const year = p.m === 1 && p.d <= 14 ? p.y - 1 : p.y;
  const start = zoned(year, 1, 1, 0, 0, tz);
  const end = zoned(year + 1, 1, 1, 0, 0, tz);
  return totalsBetween(stats, start, end);
}

/** What only the emails use: the week so far, last month, last year, the newest best and today's plan before the first workout. */
export function emailExtras(profile: Profile, stats: Stats, now: number, tz = deviceTz()): Partial<PlanInput> {
  const monday = weekStartIn(now, tz, firstDayOf(profile));
  const p = parts(now, tz);
  const thisMonth = zoned(p.y, p.m, 1, 0, 0, tz);
  const lastMonth = dayStart(addDays(thisMonth, -1, tz), tz);
  const lastMonthStart = zoned(parts(lastMonth, tz).y, parts(lastMonth, tz).m, 1, 0, 0, tz);
  const newest = stats.prs.reduce<Stats["prs"][number] | null>((a, x) => (!a || x.at > a.at ? x : a), null);
  let best: PlanInput["best"];
  try {
    if (newest) best = { at: newest.at, name: exercise(newest.exerciseId).name, weightKg: newest.weight, reps: newest.reps };
  } catch {
    best = undefined; // an exercise that's no longer in the library
  }
  const next = stats.sessions.length ? null : nextPlan();
  return {
    unit: profile.unit === "lb" ? "lb" : "kg",
    week: totalsBetween(stats, monday, now + 1),
    lastMonth: totalsBetween(stats, lastMonthStart, thisMonth),
    lastYear: yearTotals(stats, now, tz),
    best,
    next: next?.names.length ? { names: next.names.slice(0, 6), minutes: next.minutes } : undefined,
  };
}

/** The planner's input from the lifter's profile and stats: a handful of numbers, nothing more. */
/** The physio's rehab for the push planner, while an injury it's for is active (it never goes to the server). */
export function rehabInput(profile: Profile, events: readonly AppEvent[], now: number): PlanInput["rehab"] {
  const r = rehabRoutine(profile);
  if (!r || !rehabInjuries(events, r, now).length) return undefined;
  return {
    name: r.name,
    ...(r.perWeek ? { perWeek: r.perWeek } : {}),
    times: rehabTimes(events, r.id).filter((at) => at > now - 14 * DAY),
  };
}

/** The training season for both planners, while seasons are on and unlocked (Settings › Look and feel; unlocks.ts). */
export function seasonInput(profile: Profile, events: readonly AppEvent[], stats: Stats, now: number): PlanInput["season"] {
  if (!seasonsOn(profile) || !isUnlocked("seasons", profile, stats.sessions.length)) return undefined;
  return seasonReminder(currentSeason(events, stats, profile, now)) ?? undefined;
}

/** The closest open loop today's workout can close, phrased for a push notification (habits.ts). */
export function openLoopLine(profile: Profile, stats: Stats, events: readonly AppEvent[], now: number): string | undefined {
  const np = nextPlan();
  const planStub = np?.items?.length ? { items: np.items as import("./generator").PlanItem[] } : null;
  const g = game(events, stats, profile, now);
  const chrome = gameChromeOn(profile);
  const loop = closestOpenLoop({
    events,
    stats,
    profile,
    plan: chrome ? planStub : null,
    achievementsList: chrome ? g.achievements : [],
    now,
  });
  if (!loop) return undefined;
  if (loop.kind === "mastery") {
    return t("hb.loop.mastery", { count: loop.setsLeft, name: loop.exerciseName, star: loop.star });
  }
  if (loop.kind === "badge") {
    return loop.unit === "workouts"
      ? t("hb.loop.badgeWorkouts", { name: loop.name, tier: loop.tierLabel })
      : t("hb.loop.badgeSets", { count: loop.left, name: loop.name, tier: loop.tierLabel });
  }
  return t("hb.loop.goal", { days: loop.daysPerWeek });
}

/** Peak-window framing for a push notification when big muscles are 95%+ fresh today (habits.ts). */
export function peakWindowLine(profile: Profile, stats: Stats, events: readonly AppEvent[], now: number): string | undefined {
  const pw = peakWindow(events, stats, profile, now);
  if (!pw) return undefined;
  const text = list(pw.muscles.map((m) => inSentence(MUSCLE_LABEL[m], true)));
  const muscles = text.charAt(0).toLocaleUpperCase() + text.slice(1);
  return t("hb.peak.push", { muscles, pct: pw.avgPct });
}

export function planInput(profile: Profile, stats: Stats, now: number, channel: "push" | "email", tz = deviceTz()): PlanInput {
  const starts = stats.sessions.map((s) => s.start);
  const first = firstDayOf(profile);
  const monday = weekStartIn(now, tz, first);
  const lastYear = yearTotals(stats, now, tz);
  const weekDays = new Set(starts.filter((t) => t >= monday).map((t) => dayStart(t, tz))).size;
  const g = goalStreak(stats, profile, now);
  const prefs = profile.messages;
  const weekPlan = planReminders(profile, now);
  return {
    tz,
    days: trainingDays(profile),
    time: profile.calendar?.time ?? "18:00",
    daysPerWeek: profile.daysPerWeek,
    startedAt: prefs?.startedAt ?? profile.blockStart,
    lastWorkoutAt: starts.length ? Math.max(...starts) : undefined,
    firstWorkoutAt: starts.length ? Math.min(...starts) : undefined,
    weekDays,
    weekStart: monday,
    firstDay: first,
    // goalStreak counts this week once it's met (while earning last week back, only once it's one past the goal);
    // the planner wants the weeks before it.
    streakWeeks: g.weeks - (!g.earnBack && g.thisWeek >= Math.max(1, profile.daysPerWeek) ? 1 : 0),
    // Earn the week back: this week's streak warning counts the goal plus the extra day.
    ...(g.earnBack ? { earnBack: true as const } : {}),
    pro: storePro(now) ?? proState(profile.pro, now),
    teen: isTeen(profile, now) || undefined,
    kinds: (channel === "push" ? prefs?.push : prefs?.email?.kinds) ?? {},
    lang: currentLang(),
    lastYear,
    ...(weekPlan ? { weekPlan } : {}),
  };
}

/** A stable 31-bit notification id for a message key (iOS and Android both want an integer). */
export function notificationId(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % 2_000_000_000) + 1000; // ids under 1000 are left for other notifications
}

// --- Push (local notifications) ---

export const pushSupported = () => isNative();

export async function pushAllowed(): Promise<boolean> {
  if (!pushSupported()) return false;
  try {
    return (await LocalNotifications.checkPermissions()).display === "granted";
  } catch {
    return false;
  }
}

export async function askPush(): Promise<boolean> {
  if (!pushSupported()) return false;
  try {
    return (await LocalNotifications.requestPermissions()).display === "granted";
  } catch {
    return false;
  }
}

let channelMade = false;

/** The push planner's input, the same for scheduling and for Settings › Reminders' preview. */
export function pushInput(profile: Profile, stats: Stats, now: number, events?: readonly AppEvent[]): PlanInput {
  const rehab = events ? rehabInput(profile, events, now) : undefined;
  const season = events ? seasonInput(profile, events, stats, now) : undefined;
  const commit = activeCommit(profile, now) ?? undefined;
  const loop = events ? openLoopLine(profile, stats, events, now) : undefined;
  const peak = events ? peakWindowLine(profile, stats, events, now) : undefined;
  const base = planInput(profile, stats, now, "push");
  const dayTimes = events ? usualReminderTimes(profile, events, base.tz, now) : {};
  return {
    ...base,
    ...(Object.keys(dayTimes).length ? { dayTimes } : {}),
    ...(rehab ? { rehab } : {}),
    ...(season ? { season } : {}),
    ...(commit ? { commit } : {}),
    ...(loop ? { openLoop: loop } : {}),
    ...(peak ? { peakWindow: peak } : {}),
  };
}

/** The next workout reminder schedulePush would set, for the preview in Settings › Reminders; null when none is due. */
export function nextReminder(profile: Profile, stats: Stats, now: number, events?: readonly AppEvent[]): Message | null {
  const msgs = plan(pushInput(profile, stats, now, events), now + 60_000, now + HORIZON_DAYS * DAY, "push");
  return msgs.filter((m) => m.kind === "reminder").sort((a, b) => a.at - b.at)[0] ?? null;
}

/** Replaces every pending reminder with the plan for the next two weeks. Returns what was scheduled. */
export async function schedulePush(profile: Profile, stats: Stats, now = Date.now(), events?: readonly AppEvent[]): Promise<Message[]> {
  if (!pushSupported() || !profile.onboarded) return [];
  try {
    const pending = await LocalNotifications.getPending();
    const ours = pending.notifications.filter((n) => (n.extra as { liftsmith?: boolean } | undefined)?.liftsmith);
    if (ours.length) await LocalNotifications.cancel({ notifications: ours.map((n) => ({ id: n.id })) });
    if (!(await pushAllowed())) return [];
    const msgs = plan(pushInput(profile, stats, now, events), now + 60_000, now + HORIZON_DAYS * DAY, "push");
    if (!msgs.length) return [];
    if (!channelMade) {
      // Android only; iOS has no channels and the plugin ignores this there.
      await LocalNotifications.createChannel({
        id: CHANNEL_ID,
        name: "Reminders",
        description: "Workout and rehab reminders, streak alerts and offers you turned on",
        importance: 3,
      }).catch(() => {});
      channelMade = true;
    }
    if (msgs.some((m) => m.quick)) await registerQuickAction();
    await LocalNotifications.schedule({
      notifications: msgs.map((m) => ({
        id: notificationId(m.key),
        title: m.title,
        body: m.body,
        channelId: CHANNEL_ID,
        // Inexact is fine for a reminder, and never sends the lifter to the "Alarms" settings screen.
        isExactNotification: false,
        schedule: { at: new Date(m.at), allowWhileIdle: true },
        extra: { liftsmith: true, route: m.route, kind: m.kind },
        ...(m.quick ? { actionTypeId: QUICK_TYPE } : {}),
      })),
    });
    return msgs;
  } catch {
    return [];
  }
}

// Just 1 lift on the notification (habit hooks, Melvin 2026-12-02): streak warnings and comebacks (`Message.quick`)
// carry a button that opens the app straight into a one-lift workout. One action type, registered with the button's
// words in the app's language each time reminders are scheduled. The plugin draws it on both phones: Android opens the
// activity, iOS needs `foreground` to do the same. Nothing else registers action types (iOS keeps one set).
export const QUICK_TYPE = "ls-quick";
export const QUICK_ACTION = "one-lift";

async function registerQuickAction(): Promise<void> {
  await LocalNotifications.registerActionTypes({
    types: [{ id: QUICK_TYPE, actions: [{ id: QUICK_ACTION, title: t("hb.one.notif"), foreground: true }] }],
  }).catch(() => {});
}

/** What a tap on a reminder asks for: the screen it points to, and whether it was the Just 1 lift button. */
export function reminderTap(a: { actionId?: string; notification: { extra?: unknown } }): { route: string; oneLift: boolean } | null {
  const extra = a.notification.extra as { liftsmith?: boolean; route?: string } | undefined;
  if (!extra?.liftsmith || !extra.route) return null;
  return { route: extra.route, oneLift: a.actionId === QUICK_ACTION };
}

/** Taps on a reminder open the screen it points to (and say if it was Just 1 lift). Returns an unsubscribe function. */
export function onReminderTap(cb: (route: string, oneLift: boolean) => void): () => void {
  if (!pushSupported()) return () => {};
  const h = LocalNotifications.addListener("localNotificationActionPerformed", (a) => {
    const tap = reminderTap(a);
    if (tap) cb(tap.route, tap.oneLift);
  });
  return () => void h.then((x) => x.remove()).catch(() => {});
}

// --- Email subscription ---

export interface MailSub {
  id: string;
  token: string;
}

export type MailStatus = "pending" | "confirmed" | "unsubscribed";

export const remindersUrl = () => (isNative() || typeof location === "undefined" ? `${SITE_URL}/api/reminders/` : "/api/reminders/");

function randomHex(bytes: number): string {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function mailSub(): MailSub | null {
  try {
    const s = JSON.parse(localStorage.getItem(SUB_KEY) ?? "null") as MailSub | null;
    return s?.id && s.token ? s : null;
  } catch {
    return null;
  }
}

function ensureSub(): MailSub {
  const s = mailSub() ?? { id: randomHex(16), token: randomHex(32) };
  try {
    localStorage.setItem(SUB_KEY, JSON.stringify(s));
  } catch {}
  return s;
}

/** The body the server stores. Only these fields, nothing about workouts beyond the planner's numbers. */
export function subscriptionBody(
  profile: Profile,
  stats: Stats,
  now: number,
  sub: MailSub,
  resubscribe = false,
  events?: readonly AppEvent[],
) {
  const email = profile.messages?.email;
  const i = { ...planInput(profile, stats, now, "email"), ...emailExtras(profile, stats, now) };
  const season = events ? seasonInput(profile, events, stats, now) : undefined;
  // The weekly email names the time the lifter usually starts once it's learned (usualTime.ts), so the web gets it too.
  const usual = events && usualOn(profile) ? usualTimes(events, i.tz, now).overall : null;
  return {
    id: sub.id,
    token: sub.token,
    email: email?.address ?? "",
    kinds: i.kinds,
    consentAt: email?.consentAt ?? now,
    resubscribe,
    tz: i.tz,
    days: i.days,
    time: usual !== null ? shownStart(usual) : i.time,
    daysPerWeek: i.daysPerWeek,
    startedAt: i.startedAt,
    lastWorkoutAt: i.lastWorkoutAt ?? null,
    firstWorkoutAt: i.firstWorkoutAt ?? null,
    weekDays: i.weekDays,
    weekStart: i.weekStart,
    firstDay: i.firstDay === 0 ? 0 : 1,
    streakWeeks: i.streakWeeks,
    earnBack: i.earnBack ?? false,
    pro: i.pro,
    teen: i.teen ?? false,
    lang: i.lang,
    unit: i.unit,
    week: i.week,
    lastMonth: i.lastMonth,
    lastYear: i.lastYear,
    best: i.best ?? null,
    next: i.next ?? null,
    season: season ?? null,
    weekPlan: i.weekPlan ?? null,
  };
}

/**
 * Sends the subscription to the server (creates it, or updates the schedule). Returns the server's
 * status, or null when offline or the server isn't set up (the next sync tries again).
 */
export async function syncEmail(
  profile: Profile,
  stats: Stats,
  opts: { resubscribe?: boolean; now?: number; events?: readonly AppEvent[] } = {},
): Promise<MailStatus | null> {
  if (!profile.messages?.email?.address) return null;
  const sub = ensureSub();
  // The account's session tells the server the address is the account's own, already verified.
  const token = useAccount.getState().account?.token;
  try {
    const r = await fetch(remindersUrl(), {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(subscriptionBody(profile, stats, opts.now ?? Date.now(), sub, opts.resubscribe, opts.events)),
    });
    if (!r.ok) return null;
    return ((await r.json()) as { status: MailStatus }).status;
  } catch {
    return null;
  }
}

/** Stops every email and deletes the address from the server. Local settings are cleared by the caller. */
export async function deleteEmail(): Promise<boolean> {
  const sub = mailSub();
  if (!sub) return true;
  try {
    const r = await fetch(remindersUrl(), { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub) });
    if (!r.ok && r.status !== 404) return false;
  } catch {
    return false;
  }
  try {
    localStorage.removeItem(SUB_KEY);
  } catch {}
  return true;
}

/**
 * Email is on by default (Melvin, 2026-11-14: "Email me setting should be on by default for all users"): once a
 * signed-in adult's device has synced with the account (so a fresh phone doesn't start a second subscription before
 * the account's settings arrive), the account's verified address is subscribed unless the lifter turned email off.
 * Under-18s start with it off and can turn it on. Returns the new prefs, or null when nothing should change.
 */
export function autoEmailPrefs(
  profile: Profile,
  email: string | null,
  synced: boolean,
  now = Date.now(),
): NonNullable<Profile["messages"]> | null {
  const prefs = profile.messages ?? { push: {} };
  if (!email || !synced || !profile.onboarded || prefs.email || prefs.emailOff || isTeen(profile, now)) return null;
  return { ...prefs, startedAt: prefs.startedAt ?? now, email: { address: email, consentAt: now, status: "pending", kinds: {} } };
}

/** Turns email on by default (autoEmailPrefs) and makes this device the one that keeps the subscription up to date. */
export function startDefaultEmail(profile: Profile, synced: boolean, save: (m: NonNullable<Profile["messages"]>) => void): boolean {
  const next = autoEmailPrefs(profile, accountEmail(), synced);
  if (!next) return false;
  ensureSub();
  save(next);
  return true;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export type { MessageKind };

// --- Keeping both in step with the lifter's data ---

let timer: ReturnType<typeof setTimeout> | undefined;
let lastEmailBody = "";

/** The signed-in account's email, lower case, or null when signed out or the account has none. */
export const accountEmail = () => useAccount.getState().account?.email?.trim().toLowerCase() || null;

/**
 * Reschedules push reminders and updates the email subscription a moment after anything changes
 * (debounced, so a burst of logged sets does it once). Email only goes out when the address is
 * confirmed or pending, and only when something the server uses has changed. A subscription still
 * waiting for confirmation moves to the signed-in account's address, which the server confirms at once.
 */
export function refreshReminders(
  get: () => { profile: Profile; stats: Stats; events?: readonly AppEvent[] },
  onStatus?: (s: MailStatus, address: string) => void,
  delay = 1500,
) {
  clearTimeout(timer);
  const run = async () => {
    const { profile: p, stats, events } = get();
    await schedulePush(p, stats, Date.now(), events);
    const saved = p.messages?.email;
    if (!saved?.address || saved.status === "unsubscribed") return;
    // Email prefs sync with the account, but each device's subscription id lives only in localStorage. A phone that
    // inherited "Email me" from another device used to skip syncing here (no SUB_KEY yet), so a stale browser or
    // old phone kept planning "0 of 3 workouts done this week" after this one had already trained.
    const sub = ensureSub();
    const mine = accountEmail();
    const email = mine && saved.status === "pending" ? { ...saved, address: mine } : saved;
    const profile = email === saved ? p : { ...p, messages: { ...p.messages!, email } };
    const now = Date.now();
    const body = JSON.stringify({ ...subscriptionBody(profile, stats, now, sub, false, events), consentAt: 0, signedIn: !!mine });
    if (body === lastEmailBody) return;
    const status = await syncEmail(profile, stats, { now, events });
    if (status) {
      lastEmailBody = body;
      if (status !== saved.status || email.address !== saved.address) onStatus?.(status, email.address);
    }
  };
  timer = setTimeout(() => void run(), delay);
}
