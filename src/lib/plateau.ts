import { blockWeek, muscleSets } from "./block";
import { estimate, weightForReps } from "./e1rm";
import { eventLog, feedbackFor } from "./eventIndex";
import { exercise, EXERCISE_BY_ID } from "./exercises";
import { alternatives, injuredTarget, restFor, type Plan, type PlanItem } from "./generator";
import { t } from "./i18n";
import { activeInjuries, effectFor, type Injury } from "./injury";
import { roundLoad } from "./loads";
import { bodyMode, modeAvoids, type BodyMode } from "./pregnancy";
import { planSessions, repRange, sessionsOf, target, TIMED } from "./progression";
import { MUSCLES, type AppEvent, type Gym, type Muscle, type Profile, type SetEvent } from "./types";

// Plateau detective (Melvin picked it, 2026-11-09). When a lift's estimated one-rep max hasn't moved
// for three weeks or more, look through the lifter's own data for the likely reason, say what we
// found with the numbers behind it, and offer a three-week fix that changes the plan. Afterwards we
// check whether it worked. Other apps just draw a flat line.

const DAY = 86400_000;
const WEEK = 7 * DAY;
/** A lift counts as stalled after this long without a new best. */
export const STALL_MS = 3 * WEEK;
/** How long a fix runs. */
export const FIX_MS = 3 * WEEK;

export type FixKind = "reset" | "reps" | "volume" | "rest" | "variation";

export interface PlateauFix {
  exerciseId: string;
  kind: FixKind;
  startedAt: number;
  until: number;
  /** Best estimated one-rep max (kg) when the fix started, to check whether it worked. */
  from: number;
  /** For a variation: the exercise used instead. */
  swapTo?: string;
}

export interface Cause {
  kind: "missed" | "volume" | "rest" | "hard" | "readiness" | "food" | "sameReps" | "none";
  /** What we saw, with the numbers. */
  text: string;
  fix: FixKind;
}

export interface Plateau {
  exerciseId: string;
  /** Weeks since the last best. */
  weeks: number;
  /** Best estimated one-rep max, kg. */
  best: number;
  bestAt: number;
  causes: Cause[];
  /** The fix we suggest (from the strongest cause). */
  fix: FixKind;
}

/** Each fix's name and what it does, translated on each read. */
const fixText = (k: FixKind) => ({
  get title() {
    return t(`fix.${k}`);
  },
  get what() {
    return t(`fix.${k}.what`);
  },
});
export const FIX_TEXT: Record<FixKind, { title: string; what: string }> = {
  reset: fixText("reset"),
  reps: fixText("reps"),
  volume: fixText("volume"),
  rest: fixText("rest"),
  variation: fixText("variation"),
};

/** Best estimated one-rep max per session for a lift, oldest first (injury-light and deload weeks skipped). */
function series(
  events: readonly AppEvent[],
  exerciseId: string,
  profile: Pick<Profile, "blockStart" | "blockWeeks" | "experience">,
): { at: number; e1: number; sets: SetEvent[] }[] {
  return planSessions(events, exerciseId, profile)
    .map((sets) => ({ at: sets[0]!.at, e1: Math.max(...sets.map((s) => (s.weight > 0 ? estimate(s.weight, s.reps) : 0))), sets }))
    .filter((s) => s.e1 > 0)
    .reverse();
}

/** Eating well under maintenance over the last week (insights.ts, from a food app): calories a day under, and logged days. */
export interface Eating {
  gap: number;
  days: number;
}

export function findPlateaus(
  events: readonly AppEvent[],
  profile: Profile,
  now: number,
  fixes: readonly PlateauFix[] = [],
  eating: Eating | null = null,
): Plateau[] {
  const out: Plateau[] = [];
  const ids = eventLog(events).byExercise.keys();
  for (const id of ids) {
    const ex = EXERCISE_BY_ID.get(id);
    if (!ex || ex.load === "bodyweight" || TIMED.has(id)) continue;
    // Already being fixed (or fixed recently): leave it alone.
    if (fixes.some((f) => f.exerciseId === id && now < f.until + WEEK)) continue;
    const s = series(events, id, profile);
    if (s.length < 5) continue;
    const recent = s.filter((x) => x.at >= now - STALL_MS);
    // Still training it: at least 2 sessions in the stall window and one in the last 2 weeks.
    if (recent.length < 2 || recent.at(-1)!.at < now - 2 * WEEK) continue;
    // The last real improvement: the first session that came within 1% of the all-time best.
    const best = Math.max(...s.map((x) => x.e1));
    const bestAt = s.find((x) => x.e1 >= best / 1.01)!.at;
    if (now - bestAt < STALL_MS) continue;
    // A deload week isn't a plateau.
    if (blockWeek(profile, now).deload) continue;
    const since = s.filter((x) => x.at > bestAt);
    if (since.length < 2) continue;
    const causes = diagnose(events, profile, id, since, bestAt, now, eating);
    out.push({ exerciseId: id, weeks: Math.floor((now - bestAt) / WEEK), best, bestAt, causes, fix: causes[0]!.fix });
  }
  return out.sort((a, b) => b.weeks - a.weeks);
}

// Hard-set volume per muscle as a prefix sum in time order, so each stalled lift asks "since this best" in a
// binary search instead of reading every set again.
const VOLUME = new WeakMap<readonly AppEvent[], { n: number; by: Map<Muscle, { at: number; cum: number }[]> }>();

function muscleVolume(events: readonly AppEvent[]): Map<Muscle, { at: number; cum: number }[]> {
  const hit = VOLUME.get(events);
  if (hit && hit.n === events.length) return hit.by;
  const adds: { at: number; m: Muscle; n: number }[] = [];
  for (const e of eventLog(events).sets) {
    if (e.partId === "rehab") continue;
    const x = EXERCISE_BY_ID.get(e.exerciseId);
    if (!x) continue;
    for (const m of x.primary) adds.push({ at: e.at, m, n: 1 });
    for (const m of x.secondary) adds.push({ at: e.at, m, n: 0.5 });
  }
  adds.sort((a, b) => a.at - b.at);
  const by = new Map<Muscle, { at: number; cum: number }[]>();
  for (const m of MUSCLES) by.set(m, []);
  for (const a of adds) {
    const list = by.get(a.m)!;
    list.push({ at: a.at, cum: (list.at(-1)?.cum ?? 0) + a.n });
  }
  VOLUME.set(events, { n: events.length, by });
  return by;
}

/** Hard sets for `muscle` strictly after `from` (primary 1, secondary 0.5), rehab left out. */
function setsAfter(events: readonly AppEvent[], muscle: Muscle, from: number): number {
  const list = muscleVolume(events).get(muscle);
  if (!list?.length) return 0;
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid]!.at <= from) lo = mid + 1;
    else hi = mid;
  }
  const before = lo === 0 ? 0 : list[lo - 1]!.cum;
  return list[list.length - 1]!.cum - before;
}

function diagnose(
  events: readonly AppEvent[],
  profile: Profile,
  id: string,
  since: { at: number; sets: SetEvent[] }[],
  from: number,
  now: number,
  eating: Eating | null = null,
): Cause[] {
  const ex = exercise(id);
  const sets = since.flatMap((x) => x.sets);
  const causes: (Cause & { weight: number })[] = [];

  const missed = sets.filter((s) => !s.challenge && s.reps < s.targetReps).length;
  const missShare = missed / Math.max(1, sets.filter((s) => !s.challenge).length);
  if (missShare >= 0.3)
    causes.push({ kind: "missed", fix: "reset", weight: missShare * 3, text: t("cause.missed", { missed, count: sets.length }) });

  const hard = feedbackFor(events, id).filter((e) => e.at > from && e.rating < 0).length;
  if (hard >= 2) causes.push({ kind: "hard", fix: "reset", weight: 1 + hard * 0.4, text: t("cause.hard", { count: hard }) });

  // Weekly hard sets for the main muscle against this block's target.
  const weeks = Math.max(1, Math.round((now - from) / WEEK));
  const muscle = ex.primary[0]!;
  const perWeek = setsAfter(events, muscle, from) / weeks;
  const want = muscleSets(blockWeek(profile, now).setsPerMuscle, muscle);
  if (perWeek < want * 0.7)
    causes.push({
      kind: "volume",
      fix: "volume",
      weight: 1.5 * (1 - perWeek / want) + 0.5,
      text: t("cause.volume", { sets: Math.round(perWeek), want }),
    });

  const rests = sets.map((s) => s.restSec).filter((r): r is number => typeof r === "number" && r > 0);
  const planned = restFor(ex, profile.goal, profile.training);
  if (rests.length >= 3) {
    const avg = rests.reduce((a, b) => a + b, 0) / rests.length;
    if (avg < planned * 0.75)
      causes.push({ kind: "rest", fix: "rest", weight: 1.2, text: t("cause.rest", { sec: Math.round(avg), planned }) });
  }

  const reads = eventLog(events)
    .starts.filter((e) => e.at > from && typeof e.readiness === "number")
    .map((e) => e.readiness!);
  if (reads.length >= 3) {
    const avg = reads.reduce((a, b) => a + b, 0) / reads.length;
    if (avg < 42) causes.push({ kind: "readiness", fix: "reset", weight: 1, text: t("cause.readiness", { avg: Math.round(avg) }) });
  }

  // Eating well under maintenance (2026-11-15): strength rarely climbs in a deficit, so a small step back that
  // rebuilds with the reps is the fair fix, and the note says holding strength on a cut is a win.
  if (eating && eating.gap >= 300)
    causes.push({
      kind: "food",
      fix: "reset",
      weight: 1.3 + Math.min(1, eating.gap / 1000),
      text: t("cause.food", { gap: `${Math.round(eating.gap / 10) * 10} kcal`, count: eating.days }),
    });

  const ranges = new Set(sets.map((s) => s.targetReps));
  const [lo, hi] = repRange(ex, profile.goal, profile.training);
  if (since.length >= 4 && [...ranges].every((r) => r >= lo && r <= hi))
    causes.push({ kind: "sameReps", fix: "reps", weight: 0.8, text: t("cause.sameReps", { lo, hi }) });

  causes.sort((a, b) => b.weight - a.weight);
  if (!causes.length) return [{ kind: "none", fix: "variation", text: t("cause.none") }];
  return causes.map((c) => ({ kind: c.kind, text: c.text, fix: c.fix }));
}

/** Starts a fix for a plateau. A variation's swap leaves out what active injuries or pregnancy mode skip. */
export function startFix(
  p: Plateau,
  kind: FixKind,
  gym: Gym | null,
  now: number,
  hurt: readonly Injury[] = [],
  mode: BodyMode | null = null,
  excluded: readonly string[] = [],
): PlateauFix {
  const swapTo =
    kind === "variation" ? alternatives(p.exerciseId, gym, excluded, hurt, mode).find((e) => e.load !== "bodyweight")?.id : undefined;
  return { exerciseId: p.exerciseId, kind, startedAt: now, until: now + FIX_MS, from: p.best, swapTo };
}

/** Fixes still running today. */
export function activeFixes(fixes: readonly PlateauFix[] | undefined, now: number): PlateauFix[] {
  return (fixes ?? []).filter((f) => now >= f.startedAt && now < f.until);
}

/** How a finished fix went: the best since it started against where it was. */
export function fixResult(
  f: PlateauFix,
  events: readonly AppEvent[],
  profile: Pick<Profile, "blockStart" | "blockWeeks" | "experience"> = {
    blockStart: 0,
    blockWeeks: 4,
    experience: "intermediate",
  },
): { gain: number; worked: boolean } | null {
  const after = series(events, f.exerciseId, profile).filter((x) => x.at >= f.startedAt);
  if (!after.length) return null;
  const best = Math.max(...after.map((x) => x.e1));
  const gain = best / f.from - 1;
  return { gain, worked: gain > 0.005 };
}

/**
 * Applies running fixes to a freshly generated plan. Kept outside the generator so the plan logic
 * stays one thing: the generator decides what to train, a fix only adjusts how. An injury or pregnancy
 * mode outranks a fix: an item kept lighter for an injury keeps its load and sets (a fix that would change
 * them is left out), a mode's set cap holds, and a new load or a swap goes through the same injury and mode
 * rules the plan was built with.
 */
export function applyFixes(
  plan: Plan,
  fixes: readonly PlateauFix[] | undefined,
  events: readonly AppEvent[],
  profile: Profile,
  gym: Gym,
  now: number,
): Plan {
  const live = activeFixes(fixes, now);
  if (!live.length || plan.week.deload) return plan;
  const hurt = activeInjuries(events, now);
  const mode = bodyMode(profile, now);
  const maxSets = mode?.maxSets ?? 5;
  const items = plan.items.map((item): PlanItem => {
    const f = live.find((x) => x.exerciseId === item.exerciseId);
    if (!f) return item;
    const ex = exercise(item.exerciseId);
    // Lighter for an injury (not only the mode's share): the injury sets the load and the work, so no fix moves them.
    const injured = effectFor(ex, hurt)?.action === "light";
    switch (f.kind) {
      case "volume":
        if (injured || item.injuryPct || item.sets >= maxSets) return item;
        return {
          ...item,
          sets: Math.min(maxSets, item.sets + 1),
          target: { ...item.target, note: `${item.target.note} · ${t("note.fixSet")}` },
        };
      case "rest":
        return { ...item, restSec: item.restSec + 60, target: { ...item.target, note: `${item.target.note} · ${t("note.fixRest")}` } };
      case "reset": {
        // Already lighter for an injury or the mode: a reset on top would take it down twice.
        if (item.injuryPct) return item;
        // Only the first session of the fix drops; double progression rebuilds from there.
        const doneSince = sessionsOf(events, ex.id).some((s) => s[0]!.at >= f.startedAt);
        if (doneSince) return item;
        const kg = roundLoad(
          f.from > 0 ? weightForReps(f.from * 0.9, item.target.reps, item.target.rir) : item.target.weight * 0.9,
          ex,
          gym,
        ).kg;
        return {
          ...item,
          target: { ...item.target, weight: Math.min(kg, item.target.weight), note: t("note.fixReset") },
        };
      }
      case "reps": {
        const [lo] = repRange(ex, profile.goal, profile.training);
        const reps = lo <= 6 ? 10 : 5;
        const recent = sessionsOf(events, ex.id)[0];
        const e1 = recent ? Math.max(...recent.map((s) => estimate(s.weight, s.reps))) : f.from;
        if (injured) return item;
        const kg = roundLoad(weightForReps(e1, reps, item.target.rir), ex, gym).kg;
        const fixed = { ...item.target, weight: kg, reps, note: t("note.fixReps", { reps }) };
        // The new load is the usual one at the new reps: the mode takes its share of it, as the plan did.
        return { ...item, ...safeTarget(ex, fixed, hurt, gym, mode) };
      }
      case "variation": {
        if (injured) return item;
        const excluded = profile.training?.excluded ?? [];
        const taken = [...plan.items.map((i) => i.exerciseId), ...excluded];
        const picked = f.swapTo ? EXERCISE_BY_ID.get(f.swapTo) : undefined;
        // The swap picked when the fix started may be one an injury, pregnancy mode or exclusions now skip: pick again around them.
        const ok = (e: typeof picked) =>
          !!e &&
          !excluded.includes(e.id) &&
          e.needs.every((n) => gym.equipment.includes(n)) &&
          effectFor(e, hurt)?.action !== "skip" &&
          !modeAvoids(e, mode);
        const alt = ok(picked)
          ? picked
          : alternatives(ex.id, gym, taken, hurt, mode).find((e) => e.load !== "bodyweight" && e.id !== f.swapTo);
        if (!alt || taken.includes(alt.id)) return item;
        const next = target(alt, events, profile, gym, now);
        const safe = safeTarget(alt, next, hurt, gym, mode);
        return {
          ...item,
          exerciseId: alt.id,
          sets: Math.min(item.sets, maxSets),
          injuryPct: safe.injuryPct,
          mode: safe.mode,
          target: safe.injuryPct || safe.mode ? safe.target : { ...safe.target, note: t("note.fixSwap", { name: alt.name, was: ex.name }) },
        };
      }
    }
  });
  return { ...plan, items };
}

/** A fix's new target through the injury and mode rules (injuredTarget), with the item fields they set. */
function safeTarget(
  ex: Parameters<typeof injuredTarget>[0],
  tg: PlanItem["target"],
  hurt: readonly Injury[],
  gym: Gym,
  mode: BodyMode | null,
): Pick<PlanItem, "target" | "injuryPct" | "mode"> {
  if (!hurt.length && !mode) return { target: tg };
  const r = injuredTarget(ex, tg, hurt, gym, mode);
  return { target: r.target, injuryPct: r.injuryPct, mode: r.mode };
}
