"use client";

// Asks for a store rating at a happy moment (growth plan item 1, Melvin 2026-11-12; docs/decisions/growth.md).
// The stores' own prompt only: Play In-App Review on Android (StoreReviewPlugin.java), SKStoreReviewController
// on iOS (StoreReviewPlugin in DelightPlugins.swift). Nothing on the web, which has no store. The stores decide
// whether the prompt actually shows and never tell us, so we only remember that we asked. We never ask for a
// good rating, never reward one, and never ask during a set: the Done screen (and a 30-day challenge milestone)
// call this after the celebration. 2026-12-08: wider happy moments, a cool-off after a bad moment, and Settings ›
// Help › Rate Liftsmith opens the listing when the lifter asks.
import { isNative } from "./juice";
import { STORE_LINKS } from "./site";

const KEY = "liftsmith.ratingAsked";
const COOL_KEY = "liftsmith.ratingCool";
const DAY = 86_400_000;
/** Earliest ask: a week after the first workout, and three workouts in. */
export const RATING_MIN_DAYS = 7;
export const RATING_MIN_WORKOUTS = 3;
/** At most once every 90 days (Apple shows it at most three times a year anyway). */
export const RATING_GAP_DAYS = 90;
/** Don't ask for this long after a discard, feedback, closed paywall, crash, or a trial that just lapsed. */
export const RATING_COOL_DAYS = 14;

export type RatingCoolReason = "discard" | "feedback" | "paywall" | "crash";

export interface RatingMoment {
  /** Finished workouts, this one included (or the count so far for a challenge ask). */
  workouts: number;
  /** Start of the first workout ever. */
  firstAt: number;
  /** New personal bests in this workout. */
  prs: number;
  levelUp: boolean;
  /** Badges earned in this workout. */
  badges: number;
  /** Weekly goal closed by this workout. */
  goalMet?: boolean;
  /** Earn-the-week-back saved by this workout. */
  earnedBack?: boolean;
  /** A new season tier from this workout. */
  seasonTierUp?: boolean;
  /** A season challenge finished by this workout. */
  seasonChallenge?: boolean;
  /** Workout-count milestone (10, 25, 50…). */
  workoutMilestone?: boolean;
  /** 30-day challenge day 7 / 15 / 21 / 30. */
  challengeMilestone?: boolean;
  /** When we last asked, if ever. */
  lastAsked: number | null;
  /** When we last cooled off after a bad moment, if ever. */
  coolAt: number | null;
  /** A store or tracked trial ended within the cool-off window. */
  trialLapsed: boolean;
  now: number;
}

/** A finished workout (or challenge day) that just went well. */
export function isHappyRatingMoment(
  m: Pick<
    RatingMoment,
    "prs" | "levelUp" | "badges" | "goalMet" | "earnedBack" | "seasonTierUp" | "seasonChallenge" | "workoutMilestone" | "challengeMilestone"
  >,
): boolean {
  return (
    m.prs > 0 ||
    m.levelUp ||
    m.badges > 0 ||
    !!m.goalMet ||
    !!m.earnedBack ||
    !!m.seasonTierUp ||
    !!m.seasonChallenge ||
    !!m.workoutMilestone ||
    !!m.challengeMilestone
  );
}

/** True when this moment is a good time to ask: well into using the app, something just went well, and nothing cooled us off. */
export function shouldAskRating(m: RatingMoment): boolean {
  if (m.workouts < RATING_MIN_WORKOUTS) return false;
  if (m.now - m.firstAt < RATING_MIN_DAYS * DAY) return false;
  if (m.lastAsked != null && m.now - m.lastAsked < RATING_GAP_DAYS * DAY) return false;
  if (m.coolAt != null && m.now - m.coolAt < RATING_COOL_DAYS * DAY) return false;
  if (m.trialLapsed) return false;
  return isHappyRatingMoment(m);
}

export function lastRatingAsk(): number | null {
  try {
    const v = Number(localStorage.getItem(KEY));
    return v > 0 ? v : null;
  } catch {
    return null;
  }
}

/** Remember a bad moment so we don't ask for a rating while it's still fresh. */
export function noteRatingCool(reason: RatingCoolReason, now = Date.now()): void {
  try {
    localStorage.setItem(COOL_KEY, JSON.stringify({ at: now, reason }));
  } catch {
    // Without storage the ask path already refuses; nothing else to do.
  }
}

export function lastRatingCool(setupDeclinedAt?: number): number | null {
  try {
    const raw = localStorage.getItem(COOL_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { at?: unknown; reason?: unknown };
    // Older versions recorded choosing the free plan during setup as a paywall cool-off.
    if (v.reason === "paywall" && typeof v.at === "number" && setupDeclinedAt != null && Math.abs(v.at - setupDeclinedAt) < 2000)
      return null;
    return typeof v.at === "number" && v.at > 0 ? v.at : null;
  } catch {
    return null;
  }
}

/**
 * A trial that ended in the cool-off window. `store` is `storePro()`'s answer; `profileTrial` is the setup/profile
 * trial when the store hasn't said yet.
 */
export function trialLapsedRecently(
  now: number,
  store: { state: "free"; since: number } | { state: "trial" | "pro" } | null | undefined,
  profileTrial: { startedAt: number; days: number; subscribed?: boolean } | null | undefined,
): boolean {
  if (store?.state === "free" && now - store.since < RATING_COOL_DAYS * DAY) return true;
  if (profileTrial && !profileTrial.subscribed) {
    const end = profileTrial.startedAt + profileTrial.days * DAY;
    if (now > end && now - end < RATING_COOL_DAYS * DAY) return true;
  }
  return false;
}

type Plugin = { request(): Promise<unknown> };
const plugin = (): Plugin | undefined =>
  typeof window !== "undefined"
    ? (window as unknown as { Capacitor?: { Plugins?: { StoreReview?: Plugin } } }).Capacitor?.Plugins?.StoreReview
    : undefined;

const platform = (): string | undefined =>
  typeof window !== "undefined"
    ? (window as unknown as { Capacitor?: { getPlatform?: () => string } }).Capacitor?.getPlatform?.()
    : undefined;

/** The store listing for this platform (Play on Android and the web; App Store on iOS when the URL is set). */
export function storeListingUrl(): string | null {
  const p = platform();
  if (p === "ios") return STORE_LINKS.appStore;
  if (p === "android") return STORE_LINKS.googlePlay;
  return STORE_LINKS.googlePlay ?? STORE_LINKS.appStore;
}

/** Settings › Help shows Rate Liftsmith when we have a listing URL to open. */
export const canRateInSettings = (): boolean => !!storeListingUrl();

/** Opens the store listing in the in-app browser (or a new tab on the web). User-initiated; not the system prompt. */
export async function openStoreListing(): Promise<boolean> {
  const url = storeListingUrl();
  if (!url) return false;
  if (isNative()) {
    const { Browser } = await import("@capacitor/browser");
    await Browser.open({ url });
    return true;
  }
  window.open(url, "_blank", "noopener");
  return true;
}

export type AskInput = Omit<RatingMoment, "lastAsked" | "coolAt" | "trialLapsed"> & {
  trialLapsed?: boolean;
  /** When the lifter chose the free plan during setup (older versions stored a cool-off then). */
  setupDeclinedAt?: number;
};

/** Shows the store's rating prompt if the moment is right. Returns whether it asked. */
export async function maybeAskRating(m: AskInput): Promise<boolean> {
  const p = plugin();
  if (!p || !isNative()) return false;
  if (
    !shouldAskRating({
      ...m,
      lastAsked: lastRatingAsk(),
      coolAt: lastRatingCool(m.setupDeclinedAt),
      trialLapsed: m.trialLapsed ?? false,
    })
  )
    return false;
  try {
    localStorage.setItem(KEY, String(m.now));
  } catch {
    // Without storage we could ask every workout, so don't ask at all.
    return false;
  }
  try {
    await p.request();
    return true;
  } catch {
    return false;
  }
}

let deferred: ReturnType<typeof setTimeout> | undefined;

/**
 * The lifter left Done before the 3.5 s celebration ended. Keep that happy moment for up to two minutes and ask
 * once they are on Today (or back on Done), visible, with no workout or dialog open.
 */
export function deferRating(read: () => AskInput | null, safe: () => boolean, delay = 1000): void {
  if (!plugin() || !isNative()) return;
  clearTimeout(deferred);
  const until = Date.now() + 2 * 60_000;
  const tick = () => {
    deferred = undefined;
    const m = read();
    if (!m || Date.now() > until) return;
    if (!safe() || document.visibilityState === "hidden" || document.querySelector('[role="dialog"], [role="alertdialog"], dialog[open]')) {
      deferred = setTimeout(tick, 1000);
      return;
    }
    void maybeAskRating(m);
  };
  deferred = setTimeout(tick, delay);
}
