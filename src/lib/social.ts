"use client";

// Friends and the workout feed, the app side (server: src/server/social.ts; decision record docs/decisions/friends.md).
// Everything goes through one route, POST /api/social/, with the account token. Pure web code: the phones call
// it on SITE_URL like sync does, so Android, iOS and the web app get it together.
import { create } from "zustand";

import type { MessageKey } from "@/locales/en";

import { api, AuthError, readAccount } from "./auth";
import type { SessionSummary } from "./derive";
import { estimate } from "./e1rm";
import { EXERCISE_BY_ID } from "./exercises";
import { flag } from "./flags";
import { t } from "./i18n";
import { TIMED } from "./progression";
import { encodeRoutine } from "./routineShare";
import { musclesWorked } from "./shareCards";
import { SITE_URL } from "./site";
import { cached, fetchPart, fetchParts, keep } from "./socialCache";
import {
  SOCIAL_LIMITS,
  type Audience,
  type FeedPost,
  type ModerationNotice,
  type PostBody,
  type PostExercise,
  type PostSet,
  type ShowcaseLift,
  type SocialProfile,
} from "./socialTypes";
import type { AppEvent } from "./types";

export async function social<T = Record<string, unknown>>(op: string, body: Record<string, unknown> = {}): Promise<T> {
  const account = readAccount();
  if (!account) throw new AuthError("signedOut", 401);
  return api<T>("/api/social/", { token: account.token, body: { op, ...body } });
}

/** Whether Friends shows at all: the admin switch (flag `social`). */
export const socialOn = () => flag("social") !== false;

/** The words for a refusal from the server. */
export function socialError(e: unknown): string {
  const code = e instanceof AuthError ? e.message : "";
  const known: Record<string, MessageKey> = {
    offline: "friends.err.offline",
    slow: "friends.err.slow",
    handle: "friends.err.handle",
    handleTaken: "friends.err.handleTaken",
    "name.link": "friends.err.link",
    "name.words": "friends.err.words",
    "comment.link": "friends.err.link",
    "comment.words": "friends.err.words",
    "caption.link": "friends.err.link",
    "caption.words": "friends.err.words",
    "message.link": "friends.err.link",
    "message.words": "friends.err.words",
    "message.empty": "friends.err.failed",
    "gif.off": "chat.gifOff",
    "gif.rated": "chat.gifRated",
    "gif.bad": "chat.gifFailed",
    "gif.gone": "chat.gifFailed",
    "crew.link": "friends.err.link",
    "crew.words": "friends.err.words",
    "crew.when": "crew.err.when",
    "crew.over": "crew.err.over",
    crewFull: "crew.err.full",
    crewMinor: "crew.teen",
    "tagline.link": "friends.err.link",
    "tagline.words": "friends.err.words",
    teen: "friends.homeGym.teen",
    gym: "friends.err.gym",
    noOne: "friends.err.noOne",
    cheersOff: "social.err.cheersOff",
    gone: "friends.err.gone",
    suspended: "friends.err.suspended",
    off: "friends.err.off",
    old: "friends.err.old",
    notFriends: "friends.err.notFriends",
    code: "friends.err.code",
    invite: "friends.err.invite",
    self: "friends.err.inviteSelf",
    tooMany: "friends.err.tooManyChallenges",
    club: "friends.err.club",
    clubs: "friends.err.clubs",
    clubFull: "friends.err.clubFull",
    notTraining: "social.err.notTraining",
    signedOut: "friends.err.signedOut",
    "Signed out. Sign in again.": "friends.err.signedOut",
  };
  return t(known[code] ?? "friends.err.failed");
}

export interface SocialMe {
  profile: SocialProfile | null;
  suspended?: boolean;
  /** Under 18 (school teams or the birth year in settings): no home gym on the profile. */
  teen?: boolean;
  /** A warning, suspension or ban staff want the lifter to know about (docs/decisions/moderation.md). */
  notice?: ModerationNotice | null;
  followers?: number;
  following?: number;
  requests?: number;
  unread?: number;
}

interface SocialState {
  me: SocialMe | null;
  /** The last refresh failed (offline, or the server said no). */
  error: string | null;
  loading: boolean;
}

export const useSocial = create<SocialState>(() => ({ me: null, error: null, loading: false }));

// Whatever changes the lifter's own state (joining, a setting, leaving) is kept for the next launch too.
useSocial.subscribe((st, prev) => {
  const account = st.me !== prev.me && st.me ? readAccount() : null;
  if (account) keep(account.id, "me", st.me);
});

let inflight: Promise<void> | null = null;
/**
 * Reads the lifter's own Friends state. Signed out, it's simply nothing. The copy from last time (socialCache.ts)
 * shows at once while it's asked for again.
 */
export function refreshSocial(): Promise<void> {
  return refreshWith(async (account) => {
    const me = await fetchPart(account, "me", () => social<SocialMe>("me"));
    useSocial.setState({ me, error: null });
  });
}

/**
 * Opening the Friends tab: the lifter's own state, the first page of the feed, training now and suggestions in one
 * request ("home", src/server/social.ts), so nothing waits for anything else. Each part of the tab joins this
 * request instead of asking for itself. Before joining it's only `me`; a server without "home" gets `me` alone and
 * each part fetches itself.
 */
export function loadHome(): Promise<void> {
  return refreshWith(async (account) => {
    try {
      const r = await fetchParts(
        account,
        HOME_PARTS,
        () => social<{ me?: SocialMe; feed?: unknown; training?: unknown; suggest?: unknown } & SocialMe>("home"),
        (r) => {
          if (r.me) return { me: r.me, feed: r.feed, training: r.training, suggest: r.suggest };
          // Not joined yet: the answer is `me` itself. Anything else is a server that doesn't know "home".
          if ("profile" in r) return { me: r };
          throw new AuthError("Unknown op.", 400);
        },
      );
      useSocial.setState({ me: (r?.me as SocialMe | undefined) ?? null, error: null });
    } catch (e) {
      if (!(e instanceof AuthError) || e.message !== "Unknown op.") throw e;
      const me = await fetchPart(account, "me", () => social<SocialMe>("me"));
      useSocial.setState({ me, error: null });
    }
  });
}
const HOME_PARTS = ["me", "feed", "training", "suggest"];

function refreshWith(load: (account: string) => Promise<void>): Promise<void> {
  const account = readAccount();
  if (!account || !socialOn()) {
    useSocial.setState({ me: null, error: null, loading: false });
    return Promise.resolve();
  }
  const kept = cached<SocialMe>(account.id, "me");
  if (kept && !useSocial.getState().me) useSocial.setState({ me: kept });
  inflight ??= (async () => {
    useSocial.setState({ loading: true });
    try {
      await load(account.id);
    } catch (e) {
      useSocial.setState({ error: socialError(e) });
    } finally {
      useSocial.setState({ loading: false });
      inflight = null;
    }
  })();
  return inflight;
}

/** A public profile's web page (src/server/publicProfile.ts). */
export const publicPageUrl = (handle: string) => `${SITE_URL}/u/${handle}/`;
/** The link a lifter shares: their public page when the profile is public, else the profile in the app. */
export const profileUrl = (handle: string, isPublic = false) => (isPublic ? publicPageUrl(handle) : `${SITE_URL}/app/#/person/${handle}`);

/**
 * The post for a finished workout: per exercise every set, the best set (by estimated one-rep max) and whether it
 * was a new best, the totals, and the muscles worked. Weights only while the lifter shows weights. Nothing else
 * from the log goes on it.
 */
export function postBodyFor(events: readonly AppEvent[], s: SessionSummary, weights: boolean): PostBody {
  const by = new Map<
    string,
    { n: number; sets: PostSet[]; best: { w: number; r: number; d?: number; score: number } | null; top: number }
  >();
  // The best estimated one-rep max on each exercise before this workout, the same rule Progress uses for new bests.
  const before = new Map<string, number>();
  for (const e of events) {
    if (e.type !== "set" || e.weight <= 0 || TIMED.has(e.exerciseId)) continue;
    if (e.sessionId === s.sessionId || e.at >= s.start) continue;
    before.set(e.exerciseId, Math.max(before.get(e.exerciseId) ?? 0, estimate(e.weight, e.reps)));
  }
  for (const e of events) {
    if (e.type !== "set" || e.sessionId !== s.sessionId) continue;
    const row = by.get(e.exerciseId) ?? { n: 0, sets: [], best: null, top: 0 };
    row.n++;
    if (row.sets.length < SOCIAL_LIMITS.setsEach)
      row.sets.push({ w: weights ? e.weight : null, r: e.reps, ...(e.distanceM ? { d: e.distanceM } : {}) });
    const score = e.distanceM ?? (e.weight > 0 ? estimate(e.weight, e.reps) : e.reps);
    if (!row.best || score > row.best.score) row.best = { w: e.weight, r: e.reps, ...(e.distanceM ? { d: e.distanceM } : {}), score };
    if (e.weight > 0 && !TIMED.has(e.exerciseId)) row.top = Math.max(row.top, estimate(e.weight, e.reps));
    by.set(e.exerciseId, row);
  }
  const exercises: PostExercise[] = [...by.entries()].slice(0, SOCIAL_LIMITS.exercises).map(([id, row]) => {
    const prev = before.get(id);
    return {
      id,
      name: (EXERCISE_BY_ID.get(id)?.name ?? id).slice(0, 60),
      sets: row.n,
      w: weights ? (row.best?.w ?? 0) : null,
      r: row.best?.r ?? 0,
      ...(row.best?.d ? { d: row.best.d } : {}),
      log: row.sets,
      ...(prev !== undefined && row.top > prev + 0.01 ? { pr: true } : {}),
    };
  });
  return {
    v: 1,
    seconds: Math.round(s.seconds),
    sets: s.sets,
    volume: weights ? Math.round(s.volume) : null,
    prs: s.prs,
    muscles: musclesWorked(s.exercises, 6),
    exercises,
  };
}

export async function postWorkout(
  events: readonly AppEvent[],
  s: SessionSummary,
  weights: boolean,
  extra: { caption?: string; audience?: Audience; partners?: string[] } = {},
): Promise<string> {
  const r = await social<{ id: string }>("post", { workoutId: s.sessionId, at: s.start, body: postBodyFor(events, s, weights), ...extra });
  return r.id;
}

/**
 * The lifter's best lifts for their profile's showcase: the three exercises with the highest estimated one-rep
 * max, each with the set behind it. Loaded sets only (no cardio, no sets done lighter for an injury).
 */
export function bestLifts(events: readonly AppEvent[], count = 3): ShowcaseLift[] {
  const best = new Map<string, { lift: ShowcaseLift; score: number }>();
  for (const e of events) {
    if (e.type !== "set" || e.weight <= 0 || e.reps < 1 || e.reps > 100 || e.injuryPct || e.distanceM) continue;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex || ex.cardio) continue;
    const score = estimate(e.weight, e.reps);
    const had = best.get(e.exerciseId);
    const lift = { id: e.exerciseId, w: Math.round(e.weight * 100) / 100, r: e.reps, at: Math.round(e.at) };
    if (!had || score > had.score) best.set(e.exerciseId, { lift, score });
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score || a.lift.id.localeCompare(b.lift.id))
    .slice(0, count)
    .map((x) => x.lift);
}

const sameLifts = (a: readonly ShowcaseLift[], b: readonly ShowcaseLift[]) =>
  a.length === b.length && a.every((x, i) => x.id === b[i]!.id && x.w === b[i]!.w && x.r === b[i]!.r);

/**
 * What the server should hold for this lifter but doesn't yet: the avatar picked in the Locker (or Friends
 * settings), the best lifts, and the level and streak, all worked out on the device. Null when nothing changed, so nothing is sent.
 */
export function profileChanges(
  p: SocialProfile,
  avatar: string,
  lifts: readonly ShowcaseLift[],
  stats: { level: number; streak: number; forgeScore: number | null } | null = null,
  title: string | null = null,
): Record<string, unknown> | null {
  const out: Record<string, unknown> = {};
  if ((avatar || "") !== (p.avatar || "")) out.avatar = avatar;
  if (title !== null && title !== (p.title || "")) out.title = title;
  if (!sameLifts(p.lifts, lifts)) out.lifts = lifts;
  if (stats && stats.level !== (p.level ?? 0)) out.level = stats.level;
  if (stats && stats.streak !== (p.streak ?? 0)) out.streak = stats.streak;
  // −1 on the server means none / hidden; only send while the lifter opted in.
  const wantForge = p.showForge && stats?.forgeScore !== null && stats?.forgeScore !== undefined ? stats.forgeScore : -1;
  if (wantForge !== (p.forgeScore ?? -1)) out.forgeScore = wantForge;
  return Object.keys(out).length ? out : null;
}

/**
 * A friend's posted workout as a routine link code: the exercises in order with their set counts, ready for the
 * shared-routine preview's Save. Custom exercises the app doesn't know are left out. Null when none are left.
 */
export function postRoutineCode(post: Pick<FeedPost, "name" | "body">): string | null {
  const items = post.body.exercises.filter((e) => EXERCISE_BY_ID.has(e.id)).map((e) => ({ exerciseId: e.id, sets: e.sets }));
  if (!items.length) return null;
  return encodeRoutine({ name: t("friends.post.routineName", { name: post.name }), items });
}
