import { OFFICIAL_PLANS, type OfficialPlan, type PlanGoal } from "./officialPlans";
import { encodeRoutine } from "./routineShare";
import { routineEquipment, routineMinutes, type Goal as LibraryGoal } from "./routineLibrary";

// Official single-day library seed (docs/decisions/routine-library.md, named-program discovery Phase B).
// Rows are upserted by the server under author "Liftsmith" so `#/library` and `/routines/` leave empty/noindex.

/** Stable account id for seed rows (not a real sign-in account). */
export const LIBRARY_SEED_ACCOUNT = "liftsmithseed";
/** Shown author; matches `isFromLiftsmith`. */
export const LIBRARY_SEED_AUTHOR = "Liftsmith";

export type LibrarySeedGoal = LibraryGoal;
export type LibrarySeedLevel = "beginner" | "intermediate" | "advanced" | "any";

export interface LibrarySeedRow {
  /** 12-char library id (deterministic from `key`). */
  id: string;
  key: string;
  title: string;
  about: string;
  goal: LibrarySeedGoal;
  level: LibrarySeedLevel;
  code: string;
  equipment: string;
  minutes: number;
}

/** Deterministic 12-character alphanumeric id (library id shape). */
export function seedLibraryId(key: string): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  let out = "";
  let x = h >>> 0;
  for (let i = 0; i < 12; i++) {
    out += alphabet[x % 62]!;
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
  }
  return out;
}

const levelOf = (p: OfficialPlan): LibrarySeedLevel => (p.level === "any" ? "beginner" : p.level);

/** Official plan goals match the library's goal enum 1:1. */
const goalOf = (g: PlanGoal): LibrarySeedGoal => g;

function rowFrom(key: string, title: string, about: string, goal: LibrarySeedGoal, level: LibrarySeedLevel, items: { exerciseId: string; sets: number }[]): LibrarySeedRow {
  const routine = { name: title, items };
  return {
    id: seedLibraryId(key),
    key,
    title,
    about,
    goal,
    level,
    code: encodeRoutine(routine),
    equipment: routineEquipment(routine).join(","),
    minutes: routineMinutes(routine),
  };
}

/**
 * ~20–30 official single-day routines from the free Official Plans shelf:
 * every free workout, plus one distinctive day from each free multi-week program.
 */
export function librarySeedRows(plans: readonly OfficialPlan[] = OFFICIAL_PLANS): LibrarySeedRow[] {
  const free = plans.filter((p) => p.tier === "free");
  const out: LibrarySeedRow[] = [];
  const seen = new Set<string>();

  const add = (row: LibrarySeedRow) => {
    if (seen.has(row.code) || seen.has(row.id)) return;
    seen.add(row.code);
    seen.add(row.id);
    out.push(row);
  };

  for (const p of free) {
    if (p.kind === "workout") {
      const day = p.days[0];
      if (!day) continue;
      add(rowFrom(p.id, p.title, p.about, goalOf(p.goal), levelOf(p), day.items));
    }
  }

  // One day per free program (first day), titled with the day name so it reads as a single session.
  for (const p of free) {
    if (p.kind !== "program") continue;
    const day = p.days[0];
    if (!day) continue;
    add(
      rowFrom(
        `${p.id}-day1`,
        `${p.title} · ${day.name}`,
        p.about,
        goalOf(p.goal),
        levelOf(p),
        day.items,
      ),
    );
  }

  // Cap at 30; prefer workouts already added first (they come first in `out`).
  return out.slice(0, 30);
}
