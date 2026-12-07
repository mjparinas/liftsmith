import { date, list, t } from "./i18n";
import { proImpact, type ProImpact } from "./trialRecap";
import type { AppEvent, Profile } from "./types";

// What Pro has done for a paying member, on the Pro screen (delight pass, 2026-12-07; docs/decisions/delightful-extras.md):
// "Pro since March: 84 adaptive workouts, 31 weights raised, 9 days eased for recovery". The same count as the trial's
// recap (trialRecap.ts proImpact), over everything since Pro started. Derived from events, never stored.

/**
 * When Pro started, as well as the app knows: the trial's start (a trial that turned into a subscription), or for a
 * subscription bought straight away, when the paywall first offered it. Null when the profile can't say (Pro from a
 * code, a coach or a school), and the line stays hidden.
 */
export function proStart(pro: Profile["pro"]): number | null {
  if (pro?.trialStartedAt) return pro.trialStartedAt;
  if (pro?.subscribed && pro.offeredAt) return pro.offeredAt;
  return null;
}

export function proSinceImpact(events: readonly AppEvent[], since: number, now: number): ProImpact {
  return proImpact(events, { start: since, end: now + 1 });
}

/** The line, or "" with nothing to say (no adaptive workouts yet). */
export function proSinceLine(impact: ProImpact, since: number, now: number): string {
  if (!impact.workouts) return "";
  const sameYear = new Date(since).getFullYear() === new Date(now).getFullYear();
  const when = date(since, sameYear ? { month: "long" } : { month: "long", year: "numeric" });
  const parts = [t("dls.pro.workouts", { count: impact.workouts })];
  if (impact.raised) parts.push(t("dls.pro.raised", { count: impact.raised }));
  if (impact.eased) parts.push(t("dls.pro.eased", { count: impact.eased }));
  return t("dls.pro.since", { when, what: list(parts) });
}
