import type { Equipment, Experience, Goal as ProfileGoal } from "../types";

// First-party Plans shelf (docs/decisions/official-plans.md): ~200 named workouts and multi-week programs
// that ship in the app, separate from UGC library rows and Stripe coach programs.

export const PLAN_GOALS = ["strength", "muscle", "fitness", "fatLoss", "sport"] as const;
export type PlanGoal = (typeof PLAN_GOALS)[number];

export const PLAN_LEVELS = ["beginner", "intermediate", "advanced", "any"] as const;
export type PlanLevel = (typeof PLAN_LEVELS)[number];

/** Soft ranking tags used for search, filters and profile matching. Never shown as trademarked program names. */
export const PLAN_FOCI = [
  "fullBody",
  "push",
  "pull",
  "legs",
  "glutes",
  "chest",
  "arms",
  "back",
  "shoulders",
  "powerlifting",
  "olympic",
  "home",
  "machine",
  "barbell",
  "dumbbell",
  "bodyweight",
  "seniors",
  "teens",
  "busy",
  "hypertrophy",
  "strength",
  "peaking",
  "upperLower",
  "ppl",
] as const;
export type PlanFocus = (typeof PLAN_FOCI)[number];

/**
 * Quick filter chips under search on `#/plans`. Body areas and common intents people browse for.
 * Labels live in `opl.focus.<id>` — never trademarked names.
 */
export const PLAN_TAG_FILTERS = [
  "glutes",
  "chest",
  "arms",
  "legs",
  "back",
  "shoulders",
  "fullBody",
  "home",
  "busy",
  "hypertrophy",
  "strength",
  "powerlifting",
] as const satisfies readonly PlanFocus[];
export type PlanTagFilter = (typeof PLAN_TAG_FILTERS)[number];

/** Tags shown on plan cards (body areas first). Equipment/split tags stay for search and ranking. */
export const PLAN_CARD_TAGS = [
  "glutes",
  "chest",
  "arms",
  "legs",
  "back",
  "shoulders",
  "fullBody",
  "push",
  "pull",
  "home",
  "busy",
  "hypertrophy",
  "strength",
  "powerlifting",
  "machine",
  "bodyweight",
  "dumbbell",
  "barbell",
  "seniors",
  "teens",
] as const satisfies readonly PlanFocus[];

export type PlanKind = "workout" | "program";
export type PlanTier = "free" | "pro";

export interface PlanLift {
  exerciseId: string;
  sets: number;
}

export interface PlanDay {
  /** Day label in English (Workout A, Push, Upper A…). */
  name: string;
  items: PlanLift[];
}

export interface OfficialPlan {
  id: string;
  kind: PlanKind;
  tier: PlanTier;
  /** Display title (English in v1; UI chrome is translated). */
  title: string;
  /** One or two sentences about the plan. */
  about: string;
  /** Who benefits most — shown on the card. */
  forWhom: string;
  goal: PlanGoal;
  level: PlanLevel;
  daysPerWeek: number;
  /** 1 for single workouts; 4–12 for multi-week programs. */
  weeks: number;
  /** Rough session length. */
  minutes: number;
  equipment: Equipment[];
  focus: PlanFocus[];
  /** Editorial popularity 1–100; higher floats toward the top before personalization. */
  popularity: number;
  /** Search aliases (may include famous names for matching only — never used as the title). */
  aka: string[];
  days: PlanDay[];
}

export type PlanSort = "forYou" | "popular" | "new";

export interface PlanSearch {
  q: string;
  goal: PlanGoal | null;
  level: PlanLevel | null;
  /** Hard filter: workout vs multi-week program. */
  kind?: PlanKind | null;
  /** Hard filter: days a week on the plan (exact). */
  days?: number | null;
  /** Quick tag filter (glutes, chest, arms…); null = any. */
  focus: PlanFocus | null;
  /** Gym equipment for Fits my gym; null = ignore. */
  have: readonly Equipment[] | null;
  sort: PlanSort;
  /** Liked plan ids (profile.likedPlans) — always float to the top. */
  liked: readonly string[];
  experience?: Experience;
  profileGoal?: ProfileGoal;
  sex?: "male" | "female";
  /** Age in years, when known. */
  age?: number;
  priorities?: readonly string[];
  daysPerWeek?: number;
  minutes?: number;
  /** Global save/open counts (from `/api/plans/stats/`) soft-boost For you and Popular. */
  usage?: Readonly<Record<string, { saves: number; opens: number }>>;
}

export interface RankedPlan extends OfficialPlan {
  score: number;
  liked: boolean;
  /** Why it ranked for this lifter (short English reason for the "Matches you" chip). */
  matchWhy?: string;
}
