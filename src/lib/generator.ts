import { autoPair } from "./autoSuperset";
import { blockWeek, weekStart, type BlockWeek } from "./block";
import { available, englishName, EXERCISE_BY_ID, EXERCISES, LADDER_ONLY } from "./exercises";
import { t } from "./i18n";
import { activeInjuries, effectFor, lighten, skippedIds, type Injury } from "./injury";
import { stepLoad } from "./loads";
import { BASE_FRESH, draw, pickWeights, type SwapCache } from "./pickWeights";
import { bodyMode, modeAvoids, modeSkipped, modeTarget, type BodyMode } from "./pregnancy";
import { target, TIMED, type Target } from "./progression";
import { dayKey, hash, rng } from "./random";
import type { Call } from "./readiness";
import { recovery } from "./recovery";
import { groupedSeconds } from "./superset";
import { PRIORITY_VOLUME } from "./training";
import { MUSCLES, type AppEvent, type Exercise, type Gym, type ItemPart, type Muscle, type Profile } from "./types";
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
  return TIMED.has(ex.id) ? reps + 15 : 25 + reps * 3.5;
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

/** Hard sets per muscle since the start of this block week (secondary muscles count half). */
export function weeklySets(events: readonly AppEvent[], since: number): Record<Muscle, number> {
  const out = Object.fromEntries(MUSCLES.map((m) => [m, 0])) as Record<Muscle, number>;
  for (const e of events) {
    if (e.type !== "set" || e.at < since) continue;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex) continue;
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
    if (e.type === "swap" && e.avoid && gymOf.get(e.sessionId) === gymId && now - e.at < 14 * 86400_000) out.add(e.from);
  }
  return out;
}

/** The exercises used most recently for each muscle, newest first. */
export function recentFor(events: readonly AppEvent[]): Map<Muscle, string[]> {
  const out = new Map<Muscle, string[]>();
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i]!;
    if (e.type !== "set") continue;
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
  for (const e of events) {
    if (e.type !== "set" || e.at > now || e.partId === "rehab") continue;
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
 * Muscles worth training today, best first: recovered enough (55%, or 40% on a split day, where only the
 * day's muscles count), then scored by recovery, how much of this week's set target is left, muscle tier,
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
): Muscle[] {
  return MUSCLES.filter((m) => (day ? day.has(m) && rec[m] >= 40 : rec[m] >= 55))
    .map((m) => {
      // Priority muscles (Settings) aim for a third more sets this week and rank ahead.
      const goal = setsPerMuscle * (prio.has(m) ? PRIORITY_VOLUME : 1);
      const left = Math.max(0, goal - done[m]) / setsPerMuscle;
      const tier = BIG_MUSCLES.has(m) ? 1.25 : MINOR_MUSCLES.has(m) ? 0.6 : SUPPORTING_MUSCLES.has(m) ? 0.75 : 1;
      const stale = 1 + GAP_STEP * Math.min(GAP_CAP, Math.max(0, gap?.[m] ?? 0));
      return { m, score: (rec[m] / 100) * (0.25 + left) * tier * stale * (prio.has(m) ? 1.5 : 1) + random() * 0.05 };
    })
    .sort((a, b) => b.score - a.score)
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

const BIG_MUSCLES: ReadonlySet<Muscle> = new Set(["chest", "lats", "upperBack", "quads", "hamstrings", "glutes"]);
const SUPPORTING_MUSCLES: ReadonlySet<Muscle> = new Set(["abs", "obliques", "calves", "traps", "lowerBack"]);
const MINOR_MUSCLES: ReadonlySet<Muscle> = new Set(["forearms", "adductors"]);

/**
 * How strongly the day's draw leans to one candidate: big compounds first in round one (barbell most),
 * free weights over bodyweight in a full gym, then the lifter's own pick weight (pickWeights.ts).
 */
export function drawWeight(ex: Exercise, compoundFirst: boolean, gym: Gym, pickWeight: number): number {
  return (
    (compoundFirst && ex.compound ? (ex.load === "barbell" ? 4 : 3) : 1) *
    (ex.load === "bodyweight" && gym.equipment.length > 4 ? 0.5 : 1) *
    pickWeight
  );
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
  for (const item of [...items].sort((a, b) => Number(opts.prio.has(b.focus)) - Number(opts.prio.has(a.focus)))) {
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
  const skip = new Set([...exclude, ...avoided(events, gym.id, now), ...skippedIds(EXERCISES, hurt), ...modeSkipped(EXERCISES, mode)]);
  const pool = available(gym.equipment).filter(
    (e) => !skip.has(e.id) && !e.custom && e.pattern !== "cardio" && !LADDER_ONLY.has(e.id) && (!day || e.primary.every((m) => day.has(m))),
  );
  const random = rng(hash(dayKey(now) + gym.id));
  const training = profile.training;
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
  const ranked = rankMuscles(rec, done, week.setsPerMuscle, prio, day, random, directGap(events, now));

  const items: PlanItem[] = [];
  const used = new Set<string>();
  let total = 0;
  const warmed = new Set<Muscle>();

  const pick = (m: Muscle, compoundFirst: boolean): Exercise | undefined => {
    const cands = preferLoaded(
      pool.filter((e) => e.primary.includes(m) && !used.has(e.id) && e.primary.every((p) => rec[p] >= 40)),
      (id) => favs.has(id) || prefs.taste(id).into > 0,
      used,
    );
    if (!cands.length) return undefined;
    const prev = (recent.get(m) ?? []).map((id) => cands.find((c) => c.id === id)).find(Boolean);
    // A favourite that fits beats keeping last time's exercise, unless last time's was a favourite too.
    const favHere = cands.some((c) => favs.has(c.id));
    // Last time's pick is kept only when it's at least a common lift for this lifter, so one unusual pick
    // doesn't stick (usability audit, 2026-11-13), and less often after it was swapped away.
    const keep = KEEP[profile.variability] * Math.min(1, prev ? prefs.taste(prev.id).factor : 0);
    if (prev && (!favHere || favs.has(prev.id)) && random() < keep && prefs.weight(prev.id) >= BASE_FRESH.common) return prev;
    // A draw in proportion to each exercise's weight (drawWeight).
    const weighted = cands.map((c) => ({ item: c, w: drawWeight(c, compoundFirst, gym, prefs.weight(c.id)) }));
    return draw(weighted, random());
  };

  const tryAdd = (m: Muscle, compoundFirst: boolean): void => {
    const ex = pick(m, compoundFirst);
    if (!ex) return;
    const t = injuredTarget(ex, target(ex, events, profile, gym, now), hurt, gym, mode);
    // The lifter's set count (for this exercise, then for every exercise) replaces the automatic one.
    const chosen = training?.exercises?.[ex.id]?.sets ?? training?.sets;
    const baseSets = chosen ?? (ex.compound && items.length < 2 && minutes >= 45 ? 4 : 3);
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
    });
    let item = build(sets);
    let cost = itemSeconds(item) + (items.length ? restSec : 0);
    // When a high-ranked isolation muscle (arms, shoulders, calves) barely misses the time left,
    // fit 2 sets instead of skipping it and filling the remaining minutes with quick bodyweight core work.
    if (total + cost > room && chosen === undefined && !ex.compound && ex.pattern !== "core" && ex.pattern !== "carry" && sets > 2) {
      while (sets > 2 && total + cost > room) {
        sets -= 1;
        item = build(sets);
        cost = itemSeconds(item) + (items.length ? restSec : 0);
      }
    }
    if (total + cost > room) return;
    total += cost;
    for (const p of ex.primary) warmed.add(p);
    used.add(ex.id);
    items.push(item);
  };

  // Round one: one exercise per ranked muscle, compounds favoured. Round two: second exercises.
  for (const round of [true, false]) {
    for (const m of ranked) {
      if (room - total < 240) break;
      const covered = items.some((i) => EXERCISE_BY_ID.get(i.exerciseId)!.primary.includes(m));
      if (round && covered) continue;
      tryAdd(m, round);
    }
  }

  // Leftover time: an extra set on the earliest exercises, priority muscles first.
  const fixed = (id: string) => (training?.exercises?.[id]?.sets ?? training?.sets) !== undefined;
  // With supersets, extra sets wait until the pairs are made and the plan is back to its real length.
  if (!pairs) addLeftoverSets(items, { prio, fixed, deload: week.deload, call, budget, total, cap: mode?.maxSets });

  items.sort((a, b) => order(EXERCISE_BY_ID.get(a.exerciseId)!, EXERCISE_BY_ID.get(b.exerciseId)!));
  applyCall(items, call, challenge && call === "push" && !week.deload, gym);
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
    const alone = paired.findLast((i) => !i.group) ?? paired.at(-1)!;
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
  if (!mode || (injured.injuryPct !== undefined && injured.injuryPct <= mode.pct)) return injured;
  const m = modeTarget(t, ex, mode, gym);
  return { target: m.target, injuryPct: m.pct, mode: mode.kind };
}

/**
 * Injuries on a plan built elsewhere (a fixed program day or a saved routine): exercises an injury
 * skips are swapped for the closest one that isn't skipped (keeping the program lift's sets and reps),
 * or dropped; lighter ones are scaled, set by set. The adaptive plan does this as it picks.
 */
export function injuryPass(plan: Plan, events: readonly AppEvent[], profile: Profile, gym: Gym, now: number): Plan {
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
        [...items, ...plan.items].map((i) => i.exerciseId),
        hurt,
        mode,
      ).find((e) => !LADDER_ONLY.has(e.id));
      if (!alt) continue;
      ex = alt;
      const t = target(alt, events, profile, gym, now);
      next = {
        ...item,
        exerciseId: alt.id,
        target: { ...t, reps: item.target.reps, note: item.target.note },
        warmup: undefined,
        setTargets: item.setTargets?.map((x) => ({ ...x, weight: t.weight })),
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
    } else if (mode) next = { ...next, sets: Math.min(next.sets, mode.maxSets), challenge: undefined };
    items.push(next);
  }
  return { ...plan, items, challenge: items.some((i) => i.challenge) };
}

/** Turns the day's call into the plan: easy days drop a set and a step of load, push days go one rep closer to failure on the first lift. */
export function applyCall(items: PlanItem[], call: Call, challenge: boolean, gym: Gym) {
  if (call === "recover") {
    for (const item of items) {
      const ex = EXERCISE_BY_ID.get(item.exerciseId)!;
      item.sets = Math.max(2, item.sets - 1);
      if (item.injuryPct) continue; // already lighter for the injury
      if (ex.load === "bodyweight" || TIMED.has(ex.id))
        item.target = {
          ...item.target,
          reps: Math.max(3, item.target.reps - 2),
          rir: item.target.rir + 1,
          note: t(TIMED.has(ex.id) ? "note.timedEasy" : "note.easyReps"),
        };
      else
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
  // Never push or challenge an exercise kept lighter for an injury.
  const first = items.find((i) => EXERCISE_BY_ID.get(i.exerciseId)!.compound && !TIMED.has(i.exerciseId) && !i.injuryPct);
  if (!first) return;
  if (first.target.rir > 0) first.target = { ...first.target, rir: first.target.rir - 1, note: `${first.target.note} · ${t("note.push")}` };
  if (challenge) {
    first.challenge = true;
    first.target = { ...first.target, note: t("note.challenge") };
  }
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
