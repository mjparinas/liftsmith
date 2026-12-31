import { autoPair } from "./autoSuperset";
import { blockWeek, muscleSets, weekStart, type BlockWeek } from "./block";
import { eventLog } from "./eventIndex";
import { available, englishName, EXERCISE_BY_ID, EXERCISES, LADDER_ONLY } from "./exercises";
import { t } from "./i18n";
import { activeInjuries, effectFor, lighten, skippedIds, type Injury } from "./injury";
import { roundLoad, stepLoad } from "./loads";
import { BASE_FRESH, CLASSIC, draw, isFresh, pickWeights, popularity, type SwapCache } from "./pickWeights";
import { bodyMode, modeAvoids, modeSkipped, modeTarget, type BodyMode } from "./pregnancy";
import { repRange, target, TIMED, type Target } from "./progression";
import { dayKey, hash, rng } from "./random";
import type { Call } from "./readiness";
import { recovery } from "./recovery";
import { perSide } from "./sides";
import { groupedSeconds } from "./superset";
import { PRIORITY_VOLUME } from "./training";
import {
  LARGE_MUSCLES,
  MUSCLES,
  type AppEvent,
  type Exercise,
  type Gym,
  type ItemPart,
  type Muscle,
  type Pattern,
  type Profile,
} from "./types";
import { WARMUP_REST, warmupFor, warmupsOn, withWarmups, type WarmupSet } from "./warmup";

// Builds today's workout: only exercises this gym can do, aimed at the muscles that are both
// recovered and furthest below this week's set target, sized to fit the minutes asked for.
// The same day and gym always give the same order, so moving the length slider adds or drops
// exercises at the end instead of reshuffling the whole plan.

export interface PlanItem {
  exerciseId: string;
  sets: number;
  restSec: number;
  focus: Muscle;
  target: Target;
  /** Challenge: the last set is as many good reps as possible at the target weight. */
  challenge?: boolean;
  /** Kept lighter for an injury, at this share of the usual load (injury.ts). */
  injuryPct?: number;
  /** Lighter or eased for pregnancy or after birth (pregnancy.ts); with `injuryPct` when the load came down. */
  mode?: BodyMode["kind"];
  /** Lighter sets before the working sets (warmup.ts). */
  warmup?: WarmupSet[];
  /** A rehab or cardio part added beside the lifting at Start (sessions-with-parts.md, stage 5). Missing: the main part. */
  part?: ItemPart;
  // ---- Set by a program (programs.ts); the adaptive plan leaves them out.
  /** The program lift these sets count for, saved on each set so a swap keeps its progress. */
  slot?: string;
  /** A target for each working set, when they differ (ramps, percentages, a last set for max reps). */
  setTargets?: SetTarget[];
  /** Short scheme for lists, such as "5 × 5" or "5, 5, 5+". */
  scheme?: string;
  /** Tier or role, such as "T1" or "Main lift". */
  label?: string;
  /** Superset: neighbours with the same group are done back to back (superset.ts). */
  group?: string;
  /** An automatic superset shortened this exercise's rest; this is its rest on its own, used again if the pair is split (autoSuperset.ts). */
  soloRest?: number;
  /** Eased for the first week back after a break or a fresh month (freshStart.ts): a set fewer, 2+ reps in reserve. */
  fresh?: boolean;
  /** Swapped in because this exercise's equipment was taken ("Machine taken", takenSwap.ts): the one it stands in for. */
  takenFrom?: string;
  /** Picked first because its area had no direct work for this many days (`overdue`); shown as the reason. */
  overdue?: number;
  /** A lift off the usual list, picked on purpose to change things up (`changeUpDue`); shown in its reason. */
  changeUp?: boolean;
  /** Already re-aimed before its first set from an earlier finished exercise in this workout (midAdjust.ts). */
  midNudged?: boolean;
}

export interface SetTarget {
  /** Kilograms (per hand for dumbbells). */
  weight: number;
  /** Reps, or the minimum when `amrap`. Seconds for holds. */
  reps: number;
  /** As many good reps as possible. */
  amrap?: boolean;
  /** Lighter for the first session back after a break (layoff.ts); the program rebuilds from it. */
  comeback?: boolean;
}

export interface Plan {
  gymId: string;
  minutes: number;
  estMinutes: number;
  week: BlockWeek;
  /** The day's call the plan was built with (readiness.ts). */
  call: Call;
  challenge: boolean;
  items: PlanItem[];
  /** Set when a program built the plan: which program, which day of it, and a line for Today. */
  program?: { id: string; day: number; dayName: string; note: string; fixed: boolean };
  /** Set when the plan is a saved routine instead of the adaptive plan (routines.ts). */
  routineId?: string;
  /** A rehab routine from the lifter's physio: injuries don't change it, and pain is asked after each exercise's sets. */
  rehab?: boolean;
}

export interface GenerateInput {
  gym: Gym;
  profile: Profile;
  events: readonly AppEvent[];
  minutes: number;
  now: number;
  /** Exercises to leave out (e.g. swapped away this session). */
  exclude?: readonly string[];
  /** Today's push / normal / recover call, after any override by the lifter. */
  call?: Call;
  challenge?: boolean;
  /** A split day (programs.ts): only these muscles, and only exercises whose main muscles are all in it. */
  muscles?: readonly Muscle[];
  /** Where the lifter's taste swaps are kept between plans (pickWeights.ts); the device's own by default. */
  cache?: SwapCache;
}

const KEEP = { consistent: 0.75, balanced: 0.5, variable: 0.25 } as const;

/**
 * With automatic supersets the plan picks exercises for this much more time than asked for, because the pairs
 * share their rests; then it's trimmed back to the real length (autoSuperset.ts).
 */
export const SUPERSET_ROOM = 1.3;

/** Rest between sets: the lifter's time for this exercise, then their compound or isolation default, then by goal. */
export function restFor(ex: Exercise, goal: Profile["goal"], training?: Profile["training"]): number {
  const own = training?.exercises?.[ex.id]?.rest;
  if (own) return own;
  const kind = ex.compound ? training?.rest?.compound : training?.rest?.isolation;
  if (kind) return kind;
  if (ex.load === "bodyweight" && !ex.compound) return 45;
  if (!ex.compound) return 75;
  if (ex.load === "bodyweight") return 75;
  return goal === "strength" ? 180 : 120;
}

export function setSeconds(ex: Exercise, reps: number): number {
  // Holds and carries: lead-in, then the seconds. Each-side timed work counts both sides and the 5 s switch.
  if (TIMED.has(ex.id)) return (perSide(ex.id) ? reps * 2 + 5 : reps) + 15;
  return 25 + reps * 3.5;
}

/** How long one exercise takes: setup, warm-up sets and their rests, working sets and the rests between them. */
export function itemSeconds(item: Pick<PlanItem, "exerciseId" | "sets" | "restSec" | "target" | "warmup">): number {
  const ex = EXERCISE_BY_ID.get(item.exerciseId)!;
  const warm = (item.warmup ?? []).reduce((s, w) => s + setSeconds(ex, w.reps) + WARMUP_REST, 0);
  return 60 + warm + item.sets * setSeconds(ex, item.target.reps) + (item.sets - 1) * item.restSec; // 60 s to set up
}

/** The whole plan: every exercise plus the rest before each one after the first. */
export function planSeconds(items: readonly Pick<PlanItem, "exerciseId" | "sets" | "restSec" | "target" | "warmup" | "group">[]): number {
  return groupedSeconds(items, (n) => itemSeconds(items[n]!));
}

/** Hard sets per muscle since `since` (and before `until`, when given); secondary muscles count half. */
export function weeklySets(events: readonly AppEvent[], since: number, until = Infinity): Record<Muscle, number> {
  const out = Object.fromEntries(MUSCLES.map((m) => [m, 0])) as Record<Muscle, number>;
  for (const e of eventLog(events).sets) {
    // Rehab, cardio and bonus drop/rest-pause sets aren't hard volume for the week's muscle targets
    // (same idea as recovery and gradedSet).
    if (e.at < since || e.at >= until || e.partId === "rehab" || e.partId === "cardio" || e.tag) continue;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex || ex.cardio) continue;
    for (const m of ex.primary) out[m] += 1;
    for (const m of ex.secondary) out[m] += 0.5;
  }
  return out;
}

/** Exercises swapped away as "not available here" in the last two weeks at this gym. */
export function avoided(events: readonly AppEvent[], gymId: string, now: number): Set<string> {
  const gymOf = new Map<string, string>();
  const out = new Set<string>();
  for (const e of events) {
    if (e.type === "sessionStart") gymOf.set(e.sessionId, e.gymId);
    if (e.type === "swap" && e.avoid && (e.gymId ?? gymOf.get(e.sessionId)) === gymId && now - e.at < 14 * 86400_000) out.add(e.from);
  }
  return out;
}

/** The exercises used most recently for each muscle, newest first. */
export function recentFor(events: readonly AppEvent[]): Map<Muscle, string[]> {
  const out = new Map<Muscle, string[]>();
  const sets = eventLog(events).sets;
  for (let i = sets.length - 1; i >= 0; i--) {
    const e = sets[i]!;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex) continue;
    for (const m of ex.primary) {
      const list = out.get(m) ?? [];
      if (!list.includes(ex.id)) list.push(ex.id);
      out.set(m, list);
    }
  }
  return out;
}

/** Where an exercise goes in the plan: loaded compounds first, then bodyweight compounds, isolation work, and core and carries last. */
export function orderRank(e: Exercise): number {
  return e.pattern === "core" || e.pattern === "carry" ? 3 : e.compound ? (e.load === "bodyweight" ? 1 : 0) : 2;
}

function order(a: Exercise, b: Exercise): number {
  return orderRank(a) - orderRank(b);
}

/** How many recent lifting sessions `directGap` looks back when boosting neglected muscles. */
export const GAP_CAP = 4;
/** Score boost per missed lifting session without direct work for a muscle (up to GAP_CAP). */
export const GAP_STEP = 0.12;

/**
 * How many recent lifting days have passed since each muscle last had a direct (primary) set,
 * from 0 (trained on the most recent lifting day, or no history yet) up to GAP_CAP. Ignores cardio
 * and rehab parts. Keeps muscles like chest, biceps and triceps from staying buried across weeks or
 * spaced-out sessions when weekly sets reset and recovery is back near 100%.
 */
export function directGap(events: readonly AppEvent[], now: number): Record<Muscle, number> {
  const seen = new Map<string, { at: number; muscles: Set<Muscle> }>();
  for (const e of eventLog(events).sets) {
    if (e.at > now || e.partId === "rehab") continue;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex || ex.pattern === "cardio") continue;
    const key = dayKey(e.at);
    let s = seen.get(key);
    if (!s) {
      s = { at: e.at, muscles: new Set() };
      seen.set(key, s);
    }
    if (e.at > s.at) s.at = e.at;
    for (const m of ex.primary) s.muscles.add(m);
  }
  const sessions = [...seen.values()].sort((a, b) => b.at - a.at).slice(0, GAP_CAP);
  const out = Object.fromEntries(MUSCLES.map((m) => [m, sessions.length])) as Record<Muscle, number>;
  for (let i = 0; i < sessions.length; i++) {
    for (const m of sessions[i]!.muscles) if (out[m] > i) out[m] = i;
  }
  return out;
}

/**
 * The areas of the body that get direct work at least once every two weeks, whatever recovery and the week's
 * set targets say (Melvin, 2026-12-03: "within a two-week period, the whole body is worked out"). One exercise
 * for any muscle of an area covers it. Legs are four areas, not one (Melvin, the same day: "split that up into
 * more categories like calves, thighs and glutes"), so a squat alone doesn't tick off the hamstrings or calves.
 * Rear delts and the lower back are areas of their own too (Melvin, the same day: "can we split out rear delts,
 * lower back"): presses and lateral raises covered "shoulders" without touching the rear delts, and only
 * deadlifts, good mornings and back extensions train the lower back directly.
 */
export const COVER_GROUPS: readonly (readonly Muscle[])[] = [
  ["chest"],
  ["lats", "upperBack"],
  ["frontDelts", "sideDelts"],
  ["rearDelts"],
  ["biceps"],
  ["triceps"],
  ["quads"],
  ["hamstrings"],
  ["glutes"],
  ["calves"],
  ["abs", "obliques"],
  ["lowerBack"],
];
const COVER_OF = new Map<Muscle, readonly Muscle[]>(COVER_GROUPS.flatMap((g) => g.map((m) => [m, g] as const)));
/**
 * Days without direct work after which an area goes first in the next workout. Under 14 so that a lifter who
 * trains once or twice a week still gets to it inside two weeks.
 */
export const DUE_DAYS = 9;

const dayStart = (ms: number): number => new Date(ms).setHours(0, 0, 0, 0);

/**
 * The muscles whose area (COVER_GROUPS) is due: calendar days since the area last had a direct (primary) set,
 * for every muscle of an area at DUE_DAYS or more. An area never trained counts from the lifter's first lifting
 * set, so nothing is due before there's history. Ignores cardio and rehab parts, like `directGap`.
 */
export function overdue(events: readonly AppEvent[], now: number): Partial<Record<Muscle, number>> {
  const last = new Map<readonly Muscle[], number>();
  let first = Infinity;
  for (const e of eventLog(events).sets) {
    if (e.at > now || e.partId === "rehab") continue;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex || ex.pattern === "cardio") continue;
    if (e.at < first) first = e.at;
    for (const m of ex.primary) {
      const g = COVER_OF.get(m);
      if (g && e.at > (last.get(g) ?? -Infinity)) last.set(g, e.at);
    }
  }
  const out: Partial<Record<Muscle, number>> = {};
  if (first === Infinity) return out;
  for (const g of COVER_GROUPS) {
    const days = Math.round((dayStart(now) - dayStart(last.get(g) ?? first)) / 86400_000);
    if (days >= DUE_DAYS) for (const m of g) out[m] = days;
  }
  return out;
}

const DELTS: ReadonlySet<Muscle> = new Set(["frontDelts", "sideDelts", "rearDelts"]);
const ARMS: ReadonlySet<Muscle> = new Set(["biceps", "triceps"]);

/**
 * Muscles worth training today, best first: muscles of an area that is due (`overdue`) lead, longest wait
 * first, whatever their recovery; then those recovered enough (READY, or 40% on a split day, where only the
 * day's muscles count), then scored by recovery, how much of the muscle's own set target for the week is left
 * (`muscleSets`), muscle tier (`TIER`),
 * how many recent sessions went by without direct work, and priority, plus a little seeded noise so ties
 * don't always break the same way.
 */
export function rankMuscles(
  rec: Record<Muscle, number>,
  done: Record<Muscle, number>,
  setsPerMuscle: number,
  prio: ReadonlySet<Muscle>,
  day: ReadonlySet<Muscle> | null,
  random: () => number,
  gap?: Readonly<Record<Muscle, number>>,
  due?: Readonly<Partial<Record<Muscle, number>>>,
): Muscle[] {
  return MUSCLES.filter((m) => (!day || day.has(m)) && (due?.[m] !== undefined || rec[m] >= (day ? 40 : READY)))
    .map((m) => {
      // Priority muscles (Settings) aim for a third more sets this week and rank ahead.
      const own = muscleSets(setsPerMuscle, m);
      const goal = own * (prio.has(m) ? PRIORITY_VOLUME : 1);
      const left = Math.max(0, goal - done[m]) / own;
      const tier = TIER[m];
      const stale = 1 + GAP_STEP * Math.min(GAP_CAP, Math.max(0, gap?.[m] ?? 0));
      return { m, wait: due?.[m] ?? 0, score: (rec[m] / 100) * (0.25 + left) * tier * stale * (prio.has(m) ? 1.5 : 1) + random() * 0.05 };
    })
    .sort((a, b) => b.wait - a.wait || b.score - a.score)
    .map((x) => x.m);
}

/**
 * Bodyweight compounds that have a loaded version of their own in the library (Reverse lunge and Dumbbell
 * reverse lunge, Step-up and Barbell step-up): the loaded ids, found by the library's id prefixes.
 */
export const LOADED_TWINS: ReadonlyMap<string, readonly string[]> = new Map(
  EXERCISES.filter((e) => e.load === "bodyweight" && e.compound)
    .map((e) => [e.id, ["db-", "kb-", "barbell-"].map((p) => p + e.id).filter((id) => EXERCISE_BY_ID.has(id))] as const)
    .filter(([, twins]) => twins.length > 0),
);

/**
 * When a loaded version of a bodyweight move is also on offer, the plan picks the loaded one, so a gym with
 * dumbbells gets a Dumbbell reverse lunge with weights, not a bodyweight Reverse lunge (Melvin, 2026-11-17).
 * The bodyweight move stays when the lifter keeps it (a favourite, or swapped into it), and never joins its
 * loaded version already in the day (`used`).
 */
export function preferLoaded(cands: readonly Exercise[], keep: (id: string) => boolean, used: ReadonlySet<string> = new Set()): Exercise[] {
  const ids = new Set([...cands.map((c) => c.id), ...used]);
  return cands.filter((c) => keep(c.id) || !(LOADED_TWINS.get(c.id) ?? []).some((id) => ids.has(id)));
}

/**
 * Chest is the one big muscle of the upper-body push, while legs have three big muscles and the back two, each
 * with a turn of its own; a little more weight keeps chest from being the area a short workout runs out of room for.
 */
export const CHEST_TIER = 1.35;
/**
 * Biceps and triceps rank just under the big muscles and ahead of the shoulders (Melvin, 2026-12-03: "increase
 * the probability" of them). Presses and rows count half a set toward them and tire them a little, so at the
 * plain weight of 1 they were in a third of workouts; at 1.2 it's about two in five. From 1.25 they pass the big
 * muscles and a first workout becomes chest, curls and pushdowns.
 */
export const ARM_TIER = 1.2;
const BIG_MUSCLES: ReadonlySet<Muscle> = new Set(["chest", "lats", "upperBack", "quads", "hamstrings", "glutes"]);
/**
 * How far ahead a muscle starts in the day's ranking. Glutes and front delts sit a step below their neighbours
 * (Melvin, 2026-12-03, after a critique of the plan): every squat, deadlift and lunge is glute work and every
 * press is front delt work, so with a turn of their own as well the glutes had twice the quads' weekly sets.
 */
export const TIER: Record<Muscle, number> = {
  chest: CHEST_TIER,
  lats: 1.25,
  upperBack: 1.25,
  quads: 1.25,
  hamstrings: 1.25,
  glutes: 1,
  biceps: ARM_TIER,
  triceps: ARM_TIER,
  sideDelts: 1,
  rearDelts: 1,
  frontDelts: 0.75,
  abs: 0.75,
  obliques: 0.75,
  calves: 0.75,
  traps: 0.75,
  lowerBack: 0.75,
  forearms: 0.6,
  adductors: 0.6,
};

/** Recovery (recovery.ts) a muscle needs before the adaptive plan trains it again; 40% on a split day. */
export const READY = 55;

/**
 * Hours a muscle rests after direct work before the adaptive plan gives it another lift: about two days for the
 * large muscles and one for the small (Melvin, 2026-12-03, after a critique of the plan). recovery.ts fades
 * fatigue over 72 and 48 hours, but three or four sets left a muscle above the READY gate the next morning, so
 * a big muscle had direct work on back-to-back days in over half of them. Under 48 so a Monday evening workout
 * doesn't block Wednesday morning. A split day and an area that is due are exempt. (Counting a loaded compound's
 * sets for more and raising the gate to 70% were tried with this rule in place and changed nothing measurable,
 * so the recovery map is as it was.)
 */
export const REST_HOURS = { large: 40, small: 18 };

/** When each muscle last had a direct (primary) set, rehab and cardio aside. */
export function lastDirect(events: readonly AppEvent[], now: number): Map<Muscle, number> {
  const out = new Map<Muscle, number>();
  for (const e of eventLog(events).sets) {
    if (e.at > now || e.partId === "rehab") continue;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex || ex.pattern === "cardio") continue;
    for (const m of ex.primary) if (e.at > (out.get(m) ?? -Infinity)) out.set(m, e.at);
  }
  return out;
}

/** The movements a full-body workout holds one compound lift of, so it never has two deadlifts or two rows. */
const MOVES: ReadonlySet<Pattern> = new Set<Pattern>(["squat", "hinge", "lunge", "hpush", "vpush", "hpull", "vpull"]);

/**
 * Bodyweight lifts that are standard strength work in any gym, so they aren't picked less often the way push-ups
 * and other bodyweight moves are (Melvin, 2026-12-03: "good point on pull-ups, chin-ups, dips, hanging leg
 * raises and back extensions are penalised the same as push-ups").
 */
export const BODYWEIGHT_CLASSICS: ReadonlySet<string> = new Set(["pull-up", "chin-up", "dip", "hanging-leg-raise", "back-extension"]);

/** How often last time's main lift for a big muscle comes back, by the Exercise variety setting (`anchor` in generate). */
export const ANCHOR_KEEP = { consistent: 0.9, balanced: 0.75, variable: 0.5 } as const;

/**
 * Flat and incline chest presses. Incline is a chest press (front delts help), the same as flat bench, so it
 * does not cover the shoulder area. After a chest day the next one takes the other angle when the gym has both,
 * so one press does not lock in (Melvin, 2026-12-24).
 */
export const CHEST_FLAT: ReadonlySet<string> = new Set(["bench-press", "db-bench-press", "machine-chest-press", "smith-bench-press"]);
export const CHEST_INCLINE: ReadonlySet<string> = new Set([
  "incline-bench-press",
  "db-incline-press",
  "db-low-incline-press",
  "db-incline-neutral-press",
  "db-incline-alternating-press",
  "smith-incline-press",
  "incline-machine-press",
  "cable-incline-press",
  "band-incline-press",
]);

/** The other chest-press angle, when last time's lift was a flat or incline press. */
export function otherChestAngle(id: string): ReadonlySet<string> | undefined {
  if (CHEST_FLAT.has(id)) return CHEST_INCLINE;
  if (CHEST_INCLINE.has(id)) return CHEST_FLAT;
  return undefined;
}
/** How much likelier a lift is drawn for each further area that is due and that it also trains. */
export const COVER_BONUS = 1;
/** Lifting days that go by after a change-up before the next one may come, by the Exercise variety setting. */
export const CHANGE_GAP = { consistent: 6, balanced: 3, variable: 2 } as const;
/** Once that many have gone by, the chance a workout gets its change-up. */
export const CHANGE_ODDS = 0.5;

/**
 * Whether today may hold a change-up (one lift off the usual list): not for a lifter in their first weeks, and
 * only when none of the last `gap` lifting days had a lift that isn't a staple, a common variation or the
 * lifter's own choice. Unusual lifts used to be drawn by pure chance, so one could open the workout, two could
 * land together, or none for months.
 */
export function changeUpDue(events: readonly AppEvent[], now: number, gap: number, usual: (id: string) => boolean): boolean {
  const days = new Map<string, boolean>();
  const sets = eventLog(events).sets;
  for (let i = sets.length - 1; i >= 0 && days.size <= gap; i--) {
    const e = sets[i]!;
    if (e.at > now || e.partId === "rehab") continue;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex || ex.pattern === "cardio") continue;
    const key = dayKey(e.at);
    if (!days.has(key) && days.size === gap) break;
    days.set(key, (days.get(key) ?? false) || !usual(e.exerciseId));
  }
  return days.size >= gap && ![...days.values()].some(Boolean);
}

/**
 * A gym with weights to lift. Dumbbells or a barbell are enough (a dumbbells-only gym used to count as bare, so
 * push-ups stood in for the dumbbell bench press).
 */
export function stocked(gym: Pick<Gym, "equipment">): boolean {
  return gym.equipment.length > 4 || gym.equipment.includes("dumbbells") || gym.equipment.includes("barbell");
}

/**
 * Given a choice, the plan prefers a weighted exercise to a bodyweight one (Melvin, 2026-12-03): in a gym with
 * weights a bodyweight move is drawn, and kept from last time, this much as often. Not when the lifter chose it
 * (a favourite, or swapped into it), and not in a gym without weights, where there is no choice.
 */
export const BODYWEIGHT_SHARE = 0.2;

/** A bodyweight move the plan picks less often: in a gym with weights, not the lifter's own choice, not a classic. */
export function light(ex: Exercise, gym: Pick<Gym, "equipment">, own = false): boolean {
  return ex.load === "bodyweight" && !own && !BODYWEIGHT_CLASSICS.has(ex.id) && stocked(gym);
}

/**
 * How strongly the day's draw leans to one candidate: big compounds first in round one (barbell most),
 * weighted lifts over bodyweight ones in a gym with weights unless the lifter chose the move (`own`), then the
 * lifter's own pick weight (pickWeights.ts).
 */
export function drawWeight(ex: Exercise, compoundFirst: boolean, gym: Gym, pickWeight: number, own = false): number {
  return (compoundFirst && ex.compound ? (ex.load === "barbell" ? 4 : 3) : 1) * (light(ex, gym, own) ? BODYWEIGHT_SHARE : 1) * pickWeight;
}

/**
 * Leftover time: an extra set on the earliest exercises, priority muscles first, up to five sets, never on a
 * deload, an easy day or a lift kept lighter for an injury. A set count the lifter chose is kept as it is.
 * Changes the items in place and returns the new total seconds.
 */
export function addLeftoverSets(
  items: readonly PlanItem[],
  opts: {
    prio: ReadonlySet<Muscle>;
    fixed: (id: string) => boolean;
    deload: boolean;
    call: Call;
    budget: number;
    total: number;
    /** Most sets an exercise may have (pregnancy.ts); five without it. */
    cap?: number;
  },
): number {
  let total = opts.total;
  if (opts.deload || opts.call === "recover") return total;
  const first = (i: PlanItem): number => Number(opts.prio.has(i.focus)) * 2 + Number(BIG_MUSCLES.has(i.focus));
  for (const item of [...items].sort((a, b) => first(b) - first(a))) {
    if (opts.fixed(item.exerciseId) || item.injuryPct) continue;
    const ex = EXERCISE_BY_ID.get(item.exerciseId)!;
    const extra = setSeconds(ex, item.target.reps) + item.restSec;
    if (item.sets < Math.min(5, opts.cap ?? 5) && total + extra <= opts.budget) {
      item.sets += 1;
      total += extra;
    }
  }
  return total;
}

/** Takes sets off the end, one at a time and never below two per exercise, until the plan fits the budget. */
export function trimToFit(items: readonly PlanItem[], budget: number): PlanItem[] {
  const out = [...items];
  for (let i = out.length - 1; i >= 0 && planSeconds(out) > budget;) {
    if (out[i]!.sets > 2) out[i] = { ...out[i]!, sets: out[i]!.sets - 1 };
    else i--;
  }
  return out;
}

export function generate({
  gym,
  profile,
  events,
  minutes,
  now,
  exclude = [],
  call: asked = "normal",
  challenge: challengeAsked = false,
  muscles,
  cache,
}: GenerateInput): Plan {
  const day = muscles ? new Set(muscles) : null;
  // Pregnancy and after birth (pregnancy.ts): no push days or challenges, and some exercises left out.
  const mode = bodyMode(profile, now);
  const call: Call = mode && asked === "push" ? "normal" : asked;
  const challenge = challengeAsked && !mode;
  const week = blockWeek(profile, now);
  const rec = recovery(events, now);
  const done = weeklySets(events, weekStart(profile, now));
  const hurt = activeInjuries(events, now);
  const training = profile.training;
  const skip = new Set([
    ...exclude,
    ...(training?.excluded ?? []),
    ...avoided(events, gym.id, now),
    ...skippedIds(EXERCISES, hurt),
    ...modeSkipped(EXERCISES, mode),
  ]);
  const pool = available(gym.equipment).filter(
    (e) => !skip.has(e.id) && !e.custom && e.pattern !== "cardio" && !LADDER_ONLY.has(e.id) && (!day || e.primary.every((m) => day.has(m))),
  );
  const random = rng(hash(dayKey(now) + gym.id));
  const favs = new Set(training?.favourites ?? []);
  const prio = new Set(training?.priorities ?? []);
  const recent = recentFor(events);
  // How likely each exercise is to be picked for this lifter: popularity, likes and swaps (pickWeights.ts).
  const prefs = pickWeights(events, profile, now, cache);
  const budget = minutes * 60;
  // Automatic supersets (Settings › Training › Adaptive workouts): pairs share their rest, so more fits.
  const pairs = !!training?.supersets;
  const warmups = warmupsOn(profile);
  const room = pairs ? Math.round(budget * SUPERSET_ROOM) : budget;

  // Muscles ranked by how ready they are, how much of this week's target is left, and how long since
  // they last had direct work. A split day trains its muscles unless they're actually fatigued (40%),
  // not only when fresh.
  // An area with no direct work for DUE_DAYS goes first, so the whole body is trained inside two weeks.
  const due = overdue(events, now);
  const worked = lastDirect(events, now);
  /** Rested long enough since its last direct work (REST_HOURS); always on a split day or when its area is due. */
  const rested = (m: Muscle): boolean =>
    !!day ||
    due[m] !== undefined ||
    now - (worked.get(m) ?? -Infinity) >= (LARGE_MUSCLES.has(m) ? REST_HOURS.large : REST_HOURS.small) * 3600_000;
  const ranked = rankMuscles(rec, done, week.setsPerMuscle, prio, day, random, directGap(events, now), due).filter(rested);

  const items: PlanItem[] = [];
  const used = new Set<string>();
  let total = 0;
  const warmed = new Set<Muscle>();

  /** A move the lifter chose: a favourite, or one they swapped into. */
  const own = (id: string): boolean => favs.has(id) || prefs.taste(id).into > 0;

  /** A lift off the usual list: not a staple, a common variation or the lifter's own choice. */
  const odd = (id: string): boolean => popularity(id) === "niche" && !own(id);
  // At most one change-up a workout, never among its first two lifts, and only every few workouts (changeUpDue).
  const changeUp =
    !day &&
    !isFresh(events, profile.experience, now) &&
    changeUpDue(events, now, CHANGE_GAP[profile.variability], (id) => !odd(id)) &&
    random() < CHANGE_ODDS;
  let changed = false;
  /** The areas that are due and that nothing picked so far trains. */
  const open = (): (readonly Muscle[])[] =>
    COVER_GROUPS.filter(
      (g) => due[g[0]!] !== undefined && !items.some((i) => EXERCISE_BY_ID.get(i.exerciseId)!.primary.some((p) => g.includes(p))),
    );

  const pick = (m: Muscle, compoundFirst: boolean, tried: ReadonlySet<string>): Exercise | undefined => {
    const fits = pool.filter(
      (e) =>
        e.primary.includes(m) &&
        !used.has(e.id) &&
        !tried.has(e.id) &&
        // A second draw, after a lift didn't fit, is among loaded lifts only: a retry isn't a way into push-ups.
        (!tried.size || !light(e, gym, own(e.id))) &&
        e.primary.every((p) => (rec[p] >= 40 && rested(p)) || due[p] !== undefined),
    );
    // One compound lift per movement, so a workout never has two deadlifts or two rows. A split day trains few
    // muscles and needs its bench press and its incline press; an area that is due still gets its lift.
    const moves = new Set(
      items.map((i) => EXERCISE_BY_ID.get(i.exerciseId)!).flatMap((e) => (e.compound && MOVES.has(e.pattern) ? [e.pattern] : [])),
    );
    const apart = day ? fits : fits.filter((e) => !(e.compound && moves.has(e.pattern)));
    let cands = preferLoaded(apart.length || due[m] === undefined ? apart : fits, own, used);
    // The change-up takes one slot from the third lift on; everywhere else the usual lifts, when there are any.
    const unusual = cands.filter((c) => odd(c.id));
    const fresh = changeUp && !changed && items.length >= 2 && unusual.length > 0;
    const usual = cands.filter((c) => !odd(c.id));
    // A muscle with nothing usual left to do today waits: an odd lift isn't a fallback, unless the area is due or
    // this gym has nothing usual for the muscle at all (a bodyweight gym's pulling work).
    if (!fresh && !usual.length && due[m] === undefined && pool.some((e) => e.primary.includes(m) && !odd(e.id))) return undefined;
    cands = fresh ? unusual : usual.length ? usual : cands;
    // A big muscle's first lift of the day is a compound (a press, not a fly) whenever one is on offer.
    if (compoundFirst && BIG_MUSCLES.has(m)) {
      const heavy = cands.filter((c) => c.compound || own(c.id));
      if (heavy.length) cands = heavy;
      // Chest's first lift is a weighted press when the gym has one: the dip is a classic, but it was standing
      // in for the bench press ("I rarely see chest with weights").
      const loaded = cands.filter((c) => c.load !== "bodyweight" || own(c.id));
      if (m === "chest" && loaded.length && stocked(gym)) cands = loaded;
    }
    // Arms get their direct work from curls and extensions. Their compounds (dips, chin-ups, close-grip presses)
    // are a big muscle's lift: as an arm's first lift they would count as the day's chest or back work and keep
    // the press or the row out of the workout.
    if (compoundFirst && ARMS.has(m)) {
      const direct = cands.filter((c) => own(c.id) || !c.primary.some((p) => BIG_MUSCLES.has(p)));
      if (direct.length) cands = direct;
    }
    if (!cands.length) return undefined;
    const big = compoundFirst && !ARMS.has(m);
    // A lift that also trains another area that is due is likelier, so one deadlift settles hamstrings, glutes
    // and lower back instead of three small lifts taking a short workout.
    const others = compoundFirst ? open().filter((g) => !g.includes(m)) : [];
    // Only for a staple or the lifter's own lift, so it's a deadlift or a row that gains, not an odd combination.
    const extra = (e: Exercise): number =>
      popularity(e.id) === "staple" || own(e.id) ? others.filter((g) => e.primary.some((p) => g.includes(p))).length : 0;
    if (!fresh) {
      const last = recent.get(m) ?? [];
      const kept = (e: Exercise): number => Math.min(1, prefs.taste(e.id).factor) * (light(e, gym, own(e.id)) ? BODYWEIGHT_SHARE : 1);
      const favHere = cands.some((c) => favs.has(c.id));
      // Chest keeps a staple press, and takes the other angle when the gym has both, so flat bench and incline
      // share the slot. A favourite still wins. Other big muscles keep last time's staple compound.
      const lastChest = m === "chest" && big ? last.find((id) => otherChestAngle(id)) : undefined;
      const rotated = lastChest ? cands.filter((c) => otherChestAngle(lastChest)!.has(c.id)) : [];
      const sameLoad = lastChest ? rotated.filter((c) => c.load === EXERCISE_BY_ID.get(lastChest)?.load) : [];
      const anglePool = sameLoad.length ? sameLoad : rotated;
      const nextAngle = anglePool.find((c) => CLASSIC.has(c.id)) ?? anglePool.find((c) => popularity(c.id) === "staple") ?? anglePool[0];
      if (nextAngle && !favHere && prefs.taste(nextAngle.id).factor >= 1 && random() < ANCHOR_KEEP[profile.variability] * kept(nextAngle))
        return nextAngle;
      // Anchor lifts: the staple compound this muscle had last comes back most of the time, so the main lifts
      // recur week after week and their progress shows. A lift the lifter keeps swapping away is no anchor.
      // Chest tries the other angle first; if that misses, last time's press can still come back.
      const anchor = big
        ? last
            .map((id) =>
              cands.find((c) => c.id === id && c.compound && (popularity(id) === "staple" || own(id)) && prefs.taste(id).factor >= 1),
            )
            .find(Boolean)
        : undefined;
      if (anchor && (!favHere || favs.has(anchor.id)) && random() < ANCHOR_KEEP[profile.variability] * kept(anchor)) return anchor;
      const prev = last.map((id) => cands.find((c) => c.id === id)).find(Boolean);
      // A favourite that fits beats keeping last time's exercise, unless last time's was a favourite too.
      // Last time's pick is kept only when it's at least a common lift for this lifter, so one unusual pick
      // doesn't stick (usability audit, 2026-11-13), and less often after it was swapped away.
      // A bodyweight move is kept from last time as rarely as it is drawn, so push-ups don't stand in for
      // weighted chest work week after week.
      const keep = prev ? KEEP[profile.variability] * kept(prev) : 0;
      if (prev && (!favHere || favs.has(prev.id)) && random() < keep && prefs.weight(prev.id) >= BASE_FRESH.common) return prev;
    }
    // A draw in proportion to each exercise's weight (drawWeight).
    const weighted = cands.map((c) => ({
      item: c,
      w: drawWeight(c, big, gym, fresh ? 1 : prefs.weight(c.id), own(c.id)) * (1 + COVER_BONUS * extra(c)),
    }));
    return draw(weighted, random());
  };

  /** Adds an exercise for `m` if one fits the time left; false when the one picked doesn't. */
  const add = (m: Muscle, compoundFirst: boolean, waited: number | undefined, tried: Set<string>): boolean => {
    const ex = pick(m, compoundFirst, tried);
    if (!ex) return true;
    tried.add(ex.id);
    const t = injuredTarget(ex, target(ex, events, profile, gym, now), hurt, gym, mode);
    // The lifter's set count (for this exercise, then for every exercise) replaces the automatic one.
    const chosen = training?.exercises?.[ex.id]?.sets ?? training?.sets;
    // A big muscle's compound lift gets a fourth set from 45 minutes: big muscles take more weekly sets than small.
    const baseSets = chosen ?? (ex.compound && BIG_MUSCLES.has(m) && minutes >= 45 ? 4 : 3);
    let sets = Math.min(mode?.maxSets ?? Infinity, week.deload ? Math.max(2, Math.round(baseSets * week.volume)) : baseSets);
    const warmup = warmups ? warmupFor(ex, t.target.weight, gym, warmed) : [];
    const restSec = restFor(ex, profile.goal, training);
    const build = (n: number): PlanItem => ({
      exerciseId: ex.id,
      sets: n,
      restSec,
      focus: m,
      target: t.target,
      injuryPct: t.injuryPct,
      ...(t.mode ? { mode: t.mode } : {}),
      warmup: warmup.length ? warmup : undefined,
      ...(waited !== undefined ? { overdue: waited } : {}),
      ...(odd(ex.id) && changeUp && !changed && items.length >= 2 ? { changeUp: true } : {}),
    });
    let item = build(sets);
    let cost = itemSeconds(item) + (items.length ? restSec : 0);
    // When a lift barely misses the time left, fit fewer sets (two of an isolation lift, three of a compound,
    // whose warm-ups aren't worth two sets) instead of skipping it and filling the remaining minutes with quick
    // bodyweight or core work.
    const least = ex.compound ? 3 : 2;
    if (total + cost > room && chosen === undefined && ex.pattern !== "core" && ex.pattern !== "carry") {
      while (sets > least && total + cost > room) {
        sets -= 1;
        item = build(sets);
        cost = itemSeconds(item) + (items.length ? restSec : 0);
      }
    }
    if (total + cost > room) return false;
    total += cost;
    if (item.changeUp) changed = true;
    for (const p of ex.primary) warmed.add(p);
    used.add(ex.id);
    items.push(item);
    return true;
  };

  /**
   * A lift that doesn't fit gets two more draws for the same muscle before the muscle is passed over, so a
   * short workout's last slot goes to a quicker loaded lift more often than to whatever was cheap.
   */
  const tryAdd = (m: Muscle, compoundFirst: boolean, waited?: number): void => {
    const tried = new Set<string>();
    for (let n = 0; n < 3 && !add(m, compoundFirst, waited, tried); n++);
  };

  // Round one: one exercise per ranked muscle, compounds favoured. Round two: second exercises.
  for (const round of [true, false]) {
    for (const m of ranked) {
      if (room - total < 240) break;
      // A due area needs one exercise for any of its muscles, and a muscle that a lift already in the plan trains
      // as a main muscle (glutes after a squat) has had its first lift: both wait for round two.
      const area: readonly Muscle[] = round && due[m] !== undefined ? COVER_OF.get(m)! : [m];
      const covered = items.some((i) => EXERCISE_BY_ID.get(i.exerciseId)!.primary.some((p) => area.includes(p)));
      if (round && covered) continue;
      // The shoulder is three muscles, each with a turn of its own: one of them leads in round one, so
      // shoulders don't take three of a workout's first picks while chest, a single muscle, gets one.
      // A delt that is due (the rear delts are an area of their own) still gets its turn.
      if (round && DELTS.has(m) && due[m] === undefined && items.some((i) => DELTS.has(i.focus))) continue;
      tryAdd(m, round, round ? due[m] : undefined);
    }
  }

  // Leftover time: an extra set on the earliest exercises, priority muscles first.
  const fixed = (id: string) => (training?.exercises?.[id]?.sets ?? training?.sets) !== undefined;
  // With supersets, extra sets wait until the pairs are made and the plan is back to its real length.
  if (!pairs) addLeftoverSets(items, { prio, fixed, deload: week.deload, call, budget, total, cap: mode?.maxSets });

  items.sort((a, b) => order(EXERCISE_BY_ID.get(a.exerciseId)!, EXERCISE_BY_ID.get(b.exerciseId)!));
  // The change-up never opens the workout: it comes third at the earliest.
  const at = items.findIndex((i) => i.changeUp);
  if (at >= 0 && at < 2 && items.length > 2) items.splice(2, 0, ...items.splice(at, 1));
  applyCall(items, call, challenge && call === "push" && !week.deload, gym, profile.goal, training);
  // Sorting and the day's call change which lift comes first and its weight, so the warm-ups are
  // worked out again in the final order. If that tips the plan over the time asked for, extra
  // sets come off the end first.
  const warm = warmups ? withWarmups(items, gym, (id) => EXERCISE_BY_ID.get(id)!) : items;
  let final: PlanItem[];
  if (pairs) {
    final = fitPaired(warm, budget, {
      goal: profile.goal,
      bigAlone: training?.bigAlone,
      ownRest: (id) => !!training?.exercises?.[id]?.rest,
    });
    addLeftoverSets(final, { prio, fixed, deload: week.deload, call, budget, total: planSeconds(final), cap: mode?.maxSets });
    final = trimToFit(final, budget);
  } else final = trimToFit(warm, budget);
  const est = planSeconds(final);
  return { gymId: gym.id, minutes, estMinutes: Math.round(est / 60), week, call, challenge: final.some((i) => i.challenge), items: final };
}

/**
 * Automatic supersets, sized to the time asked for: pairs the exercises, then while the plan runs more than 5%
 * over (or trimming sets can't bring it down to the time), drops the last exercise left on its own (or the last one, once everything is paired),
 * re-pairing each time, and finally trims sets the usual way.
 */
export function fitPaired(items: readonly PlanItem[], budget: number, opts: Parameters<typeof autoPair>[1]): PlanItem[] {
  let kept = [...items];
  let paired = autoPair(kept, opts);
  // A small overrun comes off as sets; a bigger one costs an exercise, so the rest keep three or more sets.
  while (kept.length > 2 && (planSeconds(paired) > budget * 1.05 || planSeconds(trimToFit(paired, budget)) > budget)) {
    // An exercise picked because its area was due (`overdue`) is the last to go.
    const alone = paired.findLast((i) => !i.group && !i.overdue) ?? paired.findLast((i) => !i.overdue) ?? paired.at(-1)!;
    kept = kept.filter((i) => i.exerciseId !== alone.exerciseId);
    paired = autoPair(kept, opts);
  }
  return trimToFit(paired, budget);
}

/**
 * Today's target for an exercise after any injury: the usual one, or lighter when the lifter chose that. In pregnancy
 * or after birth (pregnancy.ts) the mode's share and reps in reserve apply too; the lighter of the two wins.
 */
export function injuredTarget(
  ex: Exercise,
  t: Target,
  hurt: readonly Injury[],
  gym: Gym,
  mode: BodyMode | null = null,
): { target: Target; injuryPct?: number; mode?: BodyMode["kind"] } {
  const eff = effectFor(ex, hurt);
  const injured = eff?.action === "light" ? { target: lighten(t, ex, eff.pct, gym), injuryPct: eff.pct } : { target: t };
  if (!mode || (injured.injuryPct !== undefined && injured.injuryPct <= mode.pct)) {
    return mode ? { ...injured, target: { ...injured.target, rir: Math.max(injured.target.rir, mode.minRir) }, mode: mode.kind } : injured;
  }
  const m = modeTarget(t, ex, mode, gym);
  return { target: m.target, injuryPct: m.pct, mode: mode.kind };
}

/**
 * Injuries on a plan built elsewhere (a fixed program day or a saved routine): exercises an injury
 * skips are swapped for the closest one that isn't skipped (keeping the program lift's sets and reps
 * when both are counted the same way), or dropped; lighter ones are scaled, set by set. The adaptive
 * plan does this as it picks.
 */
export function injuryPass(
  plan: Plan,
  events: readonly AppEvent[],
  profile: Profile,
  gym: Gym,
  now: number,
  extraSkip: readonly string[] = [],
): Plan {
  const hurt = activeInjuries(events, now);
  const mode = bodyMode(profile, now);
  if (!hurt.length && !mode) return plan;
  const items: PlanItem[] = [];
  for (const item of plan.items) {
    let ex = EXERCISE_BY_ID.get(item.exerciseId)!;
    let next: PlanItem = item;
    if (effectFor(ex, hurt)?.action === "skip" || modeAvoids(ex, mode)) {
      const alt = alternatives(
        ex.id,
        gym,
        [...extraSkip, ...(profile.training?.excluded ?? []), ...items.map((i) => i.exerciseId), ...plan.items.map((i) => i.exerciseId)],
        hurt,
        mode,
      ).find((e) => !LADDER_ONLY.has(e.id));
      if (!alt) continue;
      const from = ex;
      ex = alt;
      const t = target(alt, events, profile, gym, now);
      // A hold swapped for reps (or the other way) can't keep the old count: 30 seconds is not 30 reps.
      const sameCount = TIMED.has(from.id) === TIMED.has(alt.id) && !!from.cardio === !!alt.cardio;
      next = {
        ...item,
        exerciseId: alt.id,
        target: sameCount ? { ...t, reps: item.target.reps, note: item.target.note } : t,
        warmup: undefined,
        setTargets: item.setTargets?.map((x) => ({ ...x, weight: t.weight, reps: sameCount ? x.reps : t.reps })),
      };
    }
    const eff = effectFor(ex, hurt);
    if (eff?.action === "light") {
      const lit = (w: number, reps: number) => lighten({ weight: w, reps, rir: next.target.rir, note: "" }, ex, eff.pct, gym);
      next = {
        ...next,
        target: lighten(next.target, ex, eff.pct, gym),
        setTargets: next.setTargets?.map((x) => ({
          ...x,
          weight: lit(x.weight, x.reps).weight,
          reps: lit(x.weight, x.reps).reps,
          amrap: undefined,
        })),
        injuryPct: eff.pct,
        challenge: undefined,
        warmup: undefined,
      };
    }
    // Pregnancy and after birth: the mode's share, reps in reserve and set count, set by set, and no challenge.
    if (mode && (next.injuryPct === undefined || next.injuryPct > mode.pct)) {
      // Already lighter for an injury: scale what's left to reach the mode's share of the usual load.
      const by = next.injuryPct ? { ...mode, pct: Math.round((mode.pct * 100) / next.injuryPct) } : mode;
      const m = { ...modeTarget(next.target, ex, by, gym, mode.pct), pct: by.pct < 100 ? mode.pct : undefined };
      const lit = (w: number, reps: number) => modeTarget({ weight: w, reps, rir: next.target.rir, note: "" }, ex, by, gym).target;
      next = {
        ...next,
        target: m.target,
        sets: Math.min(next.sets, mode.maxSets),
        setTargets: next.setTargets?.slice(0, mode.maxSets).map((x) => ({
          ...x,
          weight: lit(x.weight, x.reps).weight,
          reps: lit(x.weight, x.reps).reps,
          amrap: undefined,
        })),
        injuryPct: m.pct,
        mode: mode.kind,
        challenge: undefined,
        ...(m.pct ? { warmup: undefined } : {}),
      };
    } else if (mode)
      next = {
        ...next,
        target: { ...next.target, rir: Math.max(next.target.rir, mode.minRir) },
        sets: Math.min(next.sets, mode.maxSets),
        setTargets: next.setTargets?.slice(0, mode.maxSets).map((x) => ({ ...x, amrap: undefined })),
        mode: mode.kind,
        challenge: undefined,
      };
    items.push(next);
  }
  return { ...plan, items, challenge: items.some((i) => i.challenge) };
}

/**
 * Turns the day's call into the plan: easy days drop a set and a step of load; push days advance the first eligible
 * compound (+1 rep, or a load step up at the top of the rep range) and go one rep closer to failure.
 */
export function applyCall(
  items: PlanItem[],
  call: Call,
  challenge: boolean,
  gym: Gym,
  goal: Profile["goal"] = "muscle",
  training?: Profile["training"],
) {
  if (call === "recover") {
    for (const item of items) {
      const ex = EXERCISE_BY_ID.get(item.exerciseId)!;
      item.sets = Math.max(2, item.sets - 1);
      if (item.injuryPct) continue; // already lighter for the injury
      if (ex.load === "bodyweight" || TIMED.has(ex.id)) {
        // Cardio and long timed work: cut about 15% of the seconds. Short holds keep a small absolute cut.
        const timed = TIMED.has(ex.id);
        const longOrCardio = timed && (!!ex.cardio || item.target.reps >= 60);
        const reps = longOrCardio ? Math.max(3, Math.round(item.target.reps * 0.85)) : Math.max(3, item.target.reps - 2);
        item.target = {
          ...item.target,
          reps,
          rir: item.target.rir + 1,
          note: t(timed ? "note.timedEasy" : "note.easyReps"),
        };
      } else
        item.target = {
          ...item.target,
          weight: stepLoad(item.target.weight, -1, ex, gym),
          rir: item.target.rir + 1,
          note: t("note.easyLighter"),
        };
    }
    return;
  }
  if (call !== "push") return;
  // Never push or challenge an exercise kept lighter for an injury, pregnancy, fresh start or comeback.
  const first = items.find(
    (i) =>
      EXERCISE_BY_ID.get(i.exerciseId)!.compound && !TIMED.has(i.exerciseId) && !i.injuryPct && !i.mode && !i.fresh && !i.target.comeback,
  );
  if (!first) return;
  const ex = EXERCISE_BY_ID.get(first.exerciseId)!;
  const nextRir = Math.max(0, first.target.rir - 1);
  if (challenge) {
    first.challenge = true;
    first.target = { ...first.target, rir: nextRir, note: t("note.challenge") };
    return;
  }
  const [lo, hi] = repRange(ex, goal, training);
  const joinNote = (base: string, add: string) => (base ? `${base} · ${add}` : add);
  if (ex.load !== "bodyweight" && first.target.reps >= hi) {
    const up = roundLoad(stepLoad(first.target.weight, 1, ex, gym), ex, gym).kg;
    if (up > first.target.weight + 1e-6) {
      first.target = {
        ...first.target,
        weight: up,
        reps: lo,
        rir: nextRir,
        note: joinNote(first.target.note, t("note.pushWeight")),
      };
      return;
    }
  }
  first.target = {
    ...first.target,
    reps: first.target.reps + 1,
    rir: nextRir,
    note: joinNote(first.target.note, t("note.push")),
  };
}

/**
 * Swaps for an exercise: same main muscles, doable at this gym, best match first. With active injuries,
 * exercises they skip are left out and ones that avoid the injured area come first.
 */
export function alternatives(
  exerciseId: string,
  gym: Gym | null,
  skip: readonly string[] = [],
  hurt: readonly Injury[] = [],
  mode: BodyMode | null = null,
): Exercise[] {
  const ex = EXERCISE_BY_ID.get(exerciseId);
  if (!ex) return [];
  const pool = gym ? available(gym.equipment) : [...EXERCISE_BY_ID.values()];
  const eff = (e: Exercise) => effectFor(e, hurt);
  return pool
    .filter(
      (e) =>
        e.id !== ex.id &&
        !skip.includes(e.id) &&
        // Cardio swaps for cardio, strength for strength.
        !e.cardio === !ex.cardio &&
        e.primary.some((m) => ex.primary.includes(m)) &&
        eff(e)?.action !== "skip" &&
        !modeAvoids(e, mode),
    )
    .map((e) => {
      const shared =
        e.primary.filter((m) => ex.primary.includes(m)).length * 3 + e.secondary.filter((m) => ex.secondary.includes(m)).length;
      const clear = hurt.length && !eff(e) ? 10 : 0;
      return { e, s: shared + (e.pattern === ex.pattern ? 2 : 0) + (e.compound === ex.compound ? 1 : 0) + clear };
    })
    .sort((a, b) => b.s - a.s || englishName(a.e).localeCompare(englishName(b.e)))
    .map((x) => x.e);
}
