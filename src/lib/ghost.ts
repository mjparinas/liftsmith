import { available, exercise } from "./exercises";
import { planSeconds, restFor, type Plan, type PlanItem } from "./generator";
import { t } from "./i18n";
import { sessionsOf, target } from "./progression";
import { withLinks } from "./superset";
import type { AppEvent, Gym, Profile, SetEvent, WarmupEvent } from "./types";

// Ghost mode and "same as last time". The ghost is the lifter's own last session of the same exercise:
// its weights, reps and rests, raced live on the rest timer. Everything here is pure.

export interface GhostSet {
  weight: number;
  reps: number;
  /** Seconds rested before this set, when it was captured. */
  restSec?: number;
  /** Seconds from the ghost's first set being logged to this one. */
  offset: number;
}

export interface Ghost {
  sessionId: string;
  at: number;
  sets: GhostSet[];
  /**
   * Warm-up sets from the same last session, in order. Empty when none were logged (skipped, or an older
   * session before warm-ups). "Last time" on a warm-up uses these, never the working sets.
   */
  warmups: GhostSet[];
}

type Timed = { weight: number; reps: number; at: number; restSec?: number; startedAt?: number };

function asGhostSets(list: readonly Timed[]): GhostSet[] {
  const t0 = list[0]!.at;
  return list.map((s, i) => ({
    weight: s.weight,
    reps: s.reps,
    restSec: s.restSec ?? restFromGap(list, i),
    offset: Math.round((s.at - t0) / 1000),
  }));
}

/** The most recent earlier session of this exercise (not the one running now). */
export function ghostFor(events: readonly AppEvent[], exerciseId: string, currentSessionId?: string): Ghost | null {
  const prior = sessionsOf(events, exerciseId).find((list) => list[0]!.sessionId !== currentSessionId);
  if (!prior) return null;
  const list = [...prior].sort((a, b) => a.at - b.at);
  const sessionId = list[0]!.sessionId;
  const warmups = events
    .filter((e): e is WarmupEvent => e.type === "warmup" && e.sessionId === sessionId && e.exerciseId === exerciseId)
    .sort((a, b) => a.at - b.at);
  return {
    sessionId,
    at: list[0]!.at,
    sets: asGhostSets(list),
    warmups: warmups.length ? asGhostSets(warmups) : [],
  };
}

/** Older events lack restSec: rebuild it from the gap between sets, minus the set's own duration. */
function restFromGap(list: readonly Timed[], i: number): number | undefined {
  if (i === 0) return undefined;
  const s = list[i]!;
  if (s.startedAt) return Math.max(0, Math.round((s.startedAt - list[i - 1]!.at) / 1000));
  return undefined;
}

/** The ghost's working or warm-up set at this index (0-based), if the ghost did that many. */
export function ghostSet(g: Ghost | null, index: number, warming = false): GhostSet | null {
  return (warming ? g?.warmups : g?.sets)?.[index] ?? null;
}

/**
 * Seconds ahead of the ghost (positive) or behind (negative) after `done` sets, measured from each
 * session's first set of the exercise. Null until both have two sets to compare.
 */
export function paceDelta(g: Ghost | null, logged: readonly { at: number }[]): number | null {
  const k = logged.length;
  if (!g || k < 2 || g.sets.length < k) return null;
  const ours = (logged[k - 1].at - logged[0].at) / 1000;
  return Math.round(g.sets[k - 1].offset - ours);
}

/** "0:42 ahead", "1:05 behind", "level". */
export function paceText(delta: number): string {
  if (Math.abs(delta) < 5) return t("ghost.level");
  const a = Math.abs(delta);
  const time = `${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`;
  return t(delta > 0 ? "ghost.ahead" : "ghost.behind", { time });
}

// --- Same as last time -------------------------------------------------------------------------

export interface LastWorkout {
  sessionId: string;
  at: number;
  /** Exercises in the order they were done, with the number of sets. */
  items: { exerciseId: string; sets: number; superset?: string }[];
}

export function lastWorkout(events: readonly AppEvent[], excludeSessionId?: string): LastWorkout | null {
  const sets = events.filter((e): e is SetEvent => e.type === "set" && e.sessionId !== excludeSessionId);
  if (!sets.length) return null;
  const latest = sets.reduce((a, b) => (b.at > a.at ? b : a));
  return workoutOf(events, latest.sessionId);
}

/** One past workout's exercises in the order done, with their set counts (bonus drop and rest-pause sets left out). */
export function workoutOf(events: readonly AppEvent[], sessionId: string): LastWorkout | null {
  const own = events.filter((e): e is SetEvent => e.type === "set" && e.sessionId === sessionId && !e.tag).sort((a, b) => a.at - b.at);
  if (!own.length) return null;
  const order: string[] = [];
  const count = new Map<string, number>();
  const group = new Map<string, string>();
  for (const s of own) {
    if (!count.has(s.exerciseId)) order.push(s.exerciseId);
    count.set(s.exerciseId, (count.get(s.exerciseId) ?? 0) + 1);
    if (s.superset) group.set(s.exerciseId, s.superset);
  }
  return {
    sessionId,
    at: own[0]!.at,
    items: order.map((exerciseId) => ({
      exerciseId,
      sets: count.get(exerciseId)!,
      ...(group.has(exerciseId) ? { superset: group.get(exerciseId) } : {}),
    })),
  };
}

/**
 * Today's plan with the last workout's (or the given past workout's) exercises and set counts, in the same order. Weights and reps
 * still come from progression (so it keeps moving forward), and exercises the gym can't do are left
 * out. Null when nothing from last time can be done here.
 */
export function repeatPlan(
  base: Plan,
  events: readonly AppEvent[],
  profile: Profile,
  gym: Gym,
  now: number,
  sessionId?: string,
): Plan | null {
  const last = sessionId ? workoutOf(events, sessionId) : lastWorkout(events);
  if (!last) return null;
  const can = new Set(available(gym.equipment).map((e) => e.id));
  const kept = last.items.filter((i) => can.has(i.exerciseId));
  const plain: PlanItem[] = kept.map((i) => {
    const ex = exercise(i.exerciseId);
    return {
      exerciseId: ex.id,
      sets: i.sets,
      restSec: restFor(ex, profile.goal, profile.training),
      focus: ex.primary[0],
      target: target(ex, events, profile, gym, now),
    };
  });
  if (!plain.length) return null;
  // Supersets come back as they were, where both exercises are still here and next to each other.
  const items = withLinks(
    plain,
    kept.slice(0, -1).map((k, i) => !!k.superset && k.superset === kept[i + 1].superset),
  );
  const sec = planSeconds(items);
  return { ...base, gymId: gym.id, challenge: false, items, estMinutes: Math.round(sec / 60) };
}

/**
 * The numbers from the same set last time, for the one-tap "same as last time" chip. Warm-ups look
 * up last session's warm-up at that index (no fall-back to a working set, which would mislead).
 * Working sets fall back to the last working set when the index is past what was done.
 */
export function sameAsLast(
  g: Ghost | null,
  setIndex: number,
  warming = false,
): { weight: number; reps: number } | null {
  const s = warming ? ghostSet(g, setIndex, true) : (ghostSet(g, setIndex) ?? g?.sets.at(-1) ?? null);
  return s ? { weight: s.weight, reps: s.reps } : null;
}
