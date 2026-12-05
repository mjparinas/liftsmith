import type { Profile } from "./types";

// Keep it simple (Melvin, 2026-12-04): one switch hides game chrome on Today, Done and the workout screen while
// XP, seasons, quests, crates and badges keep accruing from events. Lean mode stays motion-only; Training seasons
// folds under this master. Awards stays in the tab bar as a destination. docs/decisions/engagement-and-juice.md
// "Keep it simple"; docs/research/gamification-opt-out-2026-12-04.md.

/** True when Settings › Look and feel › Keep it simple is on. Off by default. */
export const keepItSimple = (p: Pick<Profile, "delight">) => p.delight?.simple === true;

/** Game chrome on Today, Done, workout stars and season reminders. False while Keep it simple is on. */
export const gameChromeOn = (p: Pick<Profile, "delight">) => !keepItSimple(p);
