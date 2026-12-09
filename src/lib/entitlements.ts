import { hasPro } from "./billing";

// What the lifter's plan unlocks (AGENTS.md "Money"). Pro comes from the store subscription (billing.ts);
// while billing isn't live on a device (the web app, builds without a RevenueCat key), everyone has Pro.
//
// Free: the logger, plate graphic, rest timer, live notification, classic 5x5, and on the web dashboard
// the overview, calendar, history, PR list, trophies, past-workout logging and share links.
// Pro: adaptive programming, the recovery map and advanced stats (on the dashboard: one-rep max trends,
// weekly sets per muscle against the target, and per-exercise detail).

// Programs (Melvin, 2026-11-09): every fixed program (classic 5x5, novice 3x5, 5x5 plus arms,
// ramping 5x5, tiered, training max waves, bodyweight skills) is free; the adaptive splits
// (push/pull/legs, upper/lower) are Pro.
// Official Plans shelf (2026-12-04): ~30 free starter plans; the rest of the ~200 catalogue is Pro (`planLibrary`).
// Coaching (Melvin picked them, 2026-11-09): "why this weight", workout remix links, what to buy next and
// machine settings are free; changing the plan mid-workout, the plateau detective and the goal-date
// planner are Pro.
// Adaptive programming (the generator, RIR blocks, deloads and readiness calls) and the recovery map are Pro;
// without Pro, Today follows a free fixed program (store.ts applyAccess).
// Health twin (Melvin, 2026-11-09): seeing every number, trend and reason is free; sleep, HRV, resting
// heart rate and breathing rate changing today's call ("healthReadiness") is Pro.
// Labs, the experimental features (camera rep counting among them; "labs", 2026-11-10), is Pro.
// Free vs Pro rebalance (Melvin picked it, 2026-11-12; docs/decisions/money.md): advanced stats are Pro in the
// app too (weekly sets per muscle, one-rep max trend lines, an exercise's trend); the cloud connections (Strava,
// Garmin Connect, Oura, Whoop, Withings, Polar, Concept2) are Pro, while Health Connect and Apple Health stay free; "Short on
// time" is free, the rest of changing the plan mid-workout stays Pro; free lifters get one adaptive workout a
// week (freeAdaptive.ts) and a free program that fits their gym (freeProgramFor in programs.ts).
// Trainer mode out of Labs (Melvin picked it, 2026-11-12; docs/decisions/trainer-mode.md): coaching clients is its own
// Pro feature; being someone's client stays free for everyone.
// Connect an AI assistant (Melvin, 2026-12-04; docs/decisions/ai-assistant.md): the lifter's own assistant reads their
// training through the read-only MCP server; needs an account and an adult, and pauses (link kept) without Pro.
// Liftsmith coach (Melvin, 2026-12-08; docs/decisions/liftsmith-coach.md): the in-app AI chat. Pro and Lifetime get 20
// credits a month; free lifters get a one-time taste of 5 after their first workout (the server counts both).
// One line per feature, so two changes adding one don't touch the same line. Every feature listed is Pro.
export const PRO_FEATURES = [
  "adaptive",
  "recoveryMap",
  "advancedStats",
  "adaptiveSplits",
  "planLibrary",
  "replan",
  "plateauDetective",
  "goalPlanner",
  "healthReadiness",
  "labs",
  "cloudConnections",
  "coaching",
  "voiceAmy",
  "assistantLink",
  "liftsmithCoach",
] as const;
export type Feature = (typeof PRO_FEATURES)[number];
const PRO: ReadonlySet<Feature> = new Set(PRO_FEATURES);

/** Whether the lifter has Pro: a store subscription or trial, or billing not live here. */
export function isPro(): boolean {
  return hasPro();
}

export function can(feature: Feature, pro = isPro()): boolean {
  return !PRO.has(feature) || pro;
}
