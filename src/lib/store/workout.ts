import { track } from "../analytics";
import { startDistance } from "../cardio";
import { scheduledRoutine } from "../coachSchedule";
import { derive } from "../derive";
import { workoutEventIds } from "../editHistory";
import { markJoke, plateJoke, seenJokes } from "../eggs";
import { can } from "../entitlements";
import { exercise } from "../exercises";
import { injuredTarget, planSeconds, restFor, setSeconds, type Plan, type PlanItem, type SetTarget } from "../generator";
import { noteVisit, visitFor } from "../gymVisits";
import { makeOneLiftPlan } from "../habits";
import { t } from "../i18n";
import { activeInjuries } from "../injury";
import { roundLoad } from "../loads";
import { deleteEvents } from "../localdb";
import {
  effortBias,
  exerciseSignal,
  holdsBack,
  midAdjust,
  midAdjustNext,
  patchItem,
  pickNextAdjustIndex,
  type MidSuggest,
} from "../midAdjust";
import { cardioItem, extraOffer, rehabItems, type ExtraOffer } from "../partExtras";
import { pickWeights } from "../pickWeights";
import { bodyMode } from "../pregnancy";
import { target, TIMED } from "../progression";
import { noteRatingCool } from "../rateApp";
import { moveItem } from "../reorder";
import { doLater, fitToTime } from "../replan";
import { creditGiver } from "../routineGift";
import { partDefaults } from "../routines";
import { doneParts, enterPart, movePart, planParts, type LivePart, type LivePartKind } from "../sessions";
import { implementsFor } from "../sides";
import { afterSet, linksOf, toggleLink } from "../superset";
import { takenPick } from "../takenSwap";
import { cancelTimer } from "../timerRun";
import { toast } from "../toast";
import { toggleExcluded } from "../training";
import type { AppEvent, Gym, LoadKind, Muscle, Profile, Rating, Routine, SetTag } from "../types";
import { WARMUP_REST, warmupFor, warmupsOn } from "../warmup";
import { persistActive, setsDone, uid, type Ctx } from "./shared";

// The workout in progress: start, log sets, rest, swaps, supersets, finish. Kept in localStorage too,
// so killing the app mid-set loses nothing.
// One slice of the app's state (store.ts puts them together).

export interface Active {
  sessionId: string;
  startedAt: number;
  plan: Plan;
  /** Index into plan.items of the exercise on screen. */
  index: number;
  /** Working values for the next set (kg, reps), editable with the steppers. */
  weight: number;
  reps: number;
  /**
   * Per-side exercises (sides.ts) when the sides differ: the right side's reps, with `reps` then the
   * left. Unset means both sides did `reps`, which keeps logging to one tap.
   */
  repsR?: number;
  /** Cardio logged with distance: metres for the next set, editable with a stepper. */
  distanceM?: number;
  /** Cardio from a Bluetooth gym machine (Labs): average watts for the next set, filled in by the machine. */
  powerW?: number;
  restUntil: number | null;
  restTotal: number;
  /** Exercise whose feedback chip is showing. */
  askFeedback: string | null;
  /** Heart rate samples (bpm) and when each arrived (ms after startedAt), at most one a second. */
  hr: number[];
  hrAt: number[];
  /** When the current set's work started: the end of the last rest, or the start of the workout. */
  setStart: number;
  /** Seconds rested before the current set, recorded when the rest ends. */
  lastRest?: number;
  /** When the last rest began (the previous Log set). */
  restStart?: number;
  /** Last time the lifter did anything; a workout idle for AUTO_END_MS ends itself. */
  lastAt: number;
  /** Warm-up sets done for the exercise on screen (warmup.ts). Missing in workouts saved before warm-ups. */
  warm?: number;
  /** True after the lifter explicitly tapped "Skip warm-up" on the exercise on screen (so reconcileActive doesn't rewind it). */
  warmSkipped?: boolean;
  /** The heart-rate rest timer lab cut this rest (`restStart` says which one): the reading and seconds saved. */
  hrCut?: { restStart: number; bpm: number; start: number; saved: number };
  /** Rest auto-start is off: the rest (seconds) waiting for a tap on Start rest. */
  restReady?: number;
  /**
   * Today's max lab: what the camera saw on the set being done (its last full rep's speed in m/s, and a
   * failed attempt after it), written onto the set at Log set. Cleared by every Log set.
   */
  setSpeed?: { exerciseId: string; speed: number; failed: boolean; mean?: number };
  /**
   * The set on screen is a bonus drop or rest-pause set (extraSet), and the weight and reps to go back to
   * afterwards when the exercise has planned sets left.
   */
  tag?: SetTag;
  tagReturn?: { weight: number; reps: number };
  /** The plan position the lifter had moved on to before a bonus set took them back (for Cancel). */
  tagFrom?: number;
  /**
   * Workouts with parts (sessions-with-parts.md): the warm-up, lifting (or rehab) and cool-down planned at Start, in
   * order, and which one is on. Missing on workouts started before parts: the whole workout is lifting.
   */
  parts?: LivePart[];
  part?: number;
  /** Remaining exercises held back when started via "Just 1 lift" (habits.ts), unfolded by expandWorkout(). */
  keepGoing?: PlanItem[];
  /**
   * Weight and reps mid-adjust last wrote onto the set card. Cleared when the lifter nudges the steppers, so a later
   * effort rating doesn't stomp their override (midAdjust.ts).
   */
  midSnap?: { weight: number; reps: number };
}

/** The part on now: warm-up, lifting, rehab or cool-down. A workout without parts is lifting. */
export function partNow(a: Pick<Active, "parts" | "part"> | null | undefined): LivePartKind {
  return a?.parts?.[a.part ?? 0]?.kind ?? "lift";
}

/** True while a warm-up or cool-down is on, when Log set and +30 s have nothing to do. */
export function stretching(a: Pick<Active, "parts" | "part"> | null | undefined): boolean {
  const k = partNow(a);
  return k === "warm" || k === "cool";
}

/** The pause before a rest-pause set. */
export const REST_PAUSE_SEC = 15;

/** True while the exercise on screen still has warm-up sets to do. */
export function warmingUp(a: Pick<Active, "plan" | "index" | "warm">): boolean {
  const w = a.plan.items[a.index]?.warmup?.length ?? 0;
  return (a.warm ?? 0) < w;
}

/** A workout left running ends itself this long after the last activity (Melvin, 2026-11-09). */
export const AUTO_END_MS = 3 * 3600_000;

/** Stats for the heart rate samples between two moments. */
export function hrWindow(a: Pick<Active, "hr" | "hrAt" | "startedAt">, from: number, to: number) {
  const xs = a.hr.filter((_, i) => a.startedAt + a.hrAt[i] >= from && a.startedAt + a.hrAt[i] <= to);
  if (!xs.length) return {};
  return { hrAvg: Math.round(xs.reduce((s, x) => s + x, 0) / xs.length), hrMax: Math.max(...xs), hrEnd: xs[xs.length - 1] };
}

/** The part an exercise of the plan belongs to: its own (rehab or cardio beside the lifting), else the plan's. */
export function itemPartKind(plan: Pick<Plan, "rehab">, item: Pick<PlanItem, "part">): LivePartKind {
  return item.part ?? (plan.rehab ? "rehab" : "lift");
}

/**
 * Moves the workout's part along with the exercise on screen (stage 5): reaching the first rehab or cardio exercise
 * closes the lifting and starts that part. Only between exercise parts; a warm-up or cool-down moves on by itself.
 */
function followPart(a: Active, index: number, now: number): Pick<Active, "parts" | "part"> {
  const item = a.plan.items[index];
  const cur = a.part ?? 0;
  const kind = a.parts?.[cur]?.kind;
  if (!a.parts || !item || !kind || kind === "warm" || kind === "cool") return { parts: a.parts, part: a.part };
  const to = a.parts.findIndex((p) => p.kind === itemPartKind(a.plan, item));
  if (to < 0 || to === cur) return { parts: a.parts, part: a.part };
  return { parts: movePart(a.parts, cur, to, now), part: to };
}

/** Puts the plan item at `index` on screen: its warm-ups (unless started) and its first set's weight and reps. */
export function loadItem(events: AppEvent[], a: Active, index: number, now = Date.now()): Active {
  const item = a.plan.items[index];
  if (!item) return { ...a, index, warm: 0 };
  if (a.parts) a = { ...a, ...followPart(a, index, now) };
  // Coming back to an exercise that's already started skips its warm-ups.
  const done = setsDone(events, a.sessionId, item.exerciseId);
  const started = done > 0;
  const warm = started ? (item.warmup?.length ?? 0) : 0;
  const first = !started && item.warmup?.[0];
  const t = item.setTargets?.[Math.min(done, item.setTargets.length - 1)] ?? item.target;
  const distanceM = startDistance(exercise(item.exerciseId), events);
  return {
    ...a,
    index,
    warm,
    warmSkipped: undefined,
    weight: first ? first.weight : t.weight,
    reps: first ? first.reps : t.reps,
    distanceM,
    powerW: undefined,
  };
}

/** How long Undo stays offered after Log set when there's no rest to wait through. */
export const UNDO_MS = 10_000;

/** What one Log set writes and where the workout goes next. */
export interface Logged {
  evs: AppEvent[];
  next: Active;
}

/**
 * The workout after swapping the exercise on screen for `toId`, without saving anything: Swap, "Machine taken" and the
 * sets the watches step through with the phone app asleep (sessionAhead.ts takenStep) all use it, so they agree.
 */
export function swappedActive(
  a: Active,
  events: AppEvent[],
  profile: Profile,
  g: Gym,
  toId: string,
  taken = false,
  now = Date.now(),
): Active {
  const item = a.plan.items[a.index];
  const from = exercise(item.exerciseId);
  const to = exercise(toId);
  const t = injuredTarget(to, target(to, events, profile, g, now), activeInjuries(events), g, bodyMode(profile, now));
  const done = setsDone(events, a.sessionId, item.exerciseId);
  const newItem: PlanItem = {
    ...item,
    exerciseId: toId,
    target: t.target,
    injuryPct: t.injuryPct,
    mode: t.mode,
    sets: Math.max(1, item.sets - done),
    // Swapped again while the first was taken: it still stands in for the exercise that was planned.
    takenFrom: taken ? (item.takenFrom ?? item.exerciseId) : undefined,
  };
  // A program keeps its sets and reps (and the lift the sets count for) when both are counted the same
  // way; only the weight changes, to what the new exercise usually takes. A hold swapped for reps (or
  // the other way) takes the new exercise's own count: 30 seconds is not 30 reps. A ladder step keeps bodyweight.
  if (item.setTargets) {
    const rest = item.setTargets.slice(Math.min(done, item.setTargets.length - 1));
    const sameCount = TIMED.has(from.id) === TIMED.has(to.id) && !!from.cardio === !!to.cardio;
    newItem.setTargets = rest.map((x) => ({ ...x, weight: t.target.weight, reps: sameCount ? x.reps : t.target.reps }));
    newItem.target = sameCount ? { ...t.target, reps: rest[0].reps, note: item.target.note } : t.target;
    newItem.sets = rest.length;
  }
  // The new exercise gets its own warm-ups, unless working sets were already done.
  const warmed = new Set(a.plan.items.slice(0, a.index).flatMap((i) => exercise(i.exerciseId).primary));
  const wu = done || !warmupsOn(profile) ? [] : warmupFor(exercise(toId), t.target.weight, g, warmed);
  newItem.warmup = wu.length ? wu : undefined;
  const items = [...a.plan.items];
  items[a.index] = newItem;
  return loadItem(events, { ...a, plan: { ...a.plan, items } }, a.index, now);
}

/**
 * A rest that ran out before the next set was logged but was never closed (Log set tapped on the lock screen or a watch
 * while the app slept, replayed when it opened): closed where it ran out, as the workout screen does at the time, so the
 * set's own duration and the rest before it are measured from there and not from the set before.
 */
export function closeRanOutRest(a: Active, now: number): Active {
  if (!a.restUntil || a.restUntil > now || a.setStart >= a.restUntil) return a;
  return {
    ...a,
    restUntil: null,
    restReady: undefined,
    setStart: a.restUntil,
    lastRest: a.restStart ? Math.round((a.restUntil - a.restStart) / 1000) : a.lastRest,
  };
}

/**
 * Log set without the store: the event it writes and the workout after it, at `now`. The store's logSet uses it, and
 * so does the lock-screen notification's look-ahead (sessionAhead.ts), which runs it on a copy to know what the next
 * sets are before the lifter taps Log set with the app closed. `gym` and `profile` let later sets of the same exercise
 * adapt from how this one went (midAdjust.ts); without them, straight sets keep the dialled-in numbers as before.
 */
export function afterLog(
  given: Active,
  events: AppEvent[],
  autoRest: boolean,
  now: number,
  newId: () => string = uid,
  gym?: Gym,
  profile?: Pick<Profile, "goal" | "training">,
): Logged | null {
  const a = closeRanOutRest(given, now);
  const item = a.plan.items[a.index];
  if (!item) return null;
  const ex = exercise(item.exerciseId);
  if (warmingUp(a)) {
    // A warm-up set: its own event, a short rest, then the next warm-up or the working weight.
    const wid = newId();
    const warmEv: AppEvent = {
      type: "warmup",
      id: wid,
      at: now,
      sessionId: a.sessionId,
      exerciseId: item.exerciseId,
      weight: a.weight,
      reps: a.reps,
    };
    const warm = (a.warm ?? 0) + 1;
    const nextWarm = item.warmup![warm];
    const next: Active = {
      ...a,
      setSpeed: undefined,
      warm,
      weight: nextWarm ? nextWarm.weight : item.target.weight,
      reps: nextWarm ? nextWarm.reps : item.target.reps,
      lastAt: now,
      restStart: now,
      lastRest: undefined,
      setStart: now,
      restTotal: WARMUP_REST,
      restUntil: autoRest ? now + WARMUP_REST * 1000 : null,
      restReady: autoRest ? undefined : WARMUP_REST,
    };
    return { evs: [warmEv], next };
  }
  const already = setsDone(events, a.sessionId, item.exerciseId);
  const planned: SetTarget = item.setTargets?.[Math.min(already, item.setTargets.length - 1)] ?? item.target;
  // A set takes seconds to a couple of minutes; a longer gap means the lifter rested past the
  // timer, so the duration is left out rather than guessed.
  const duration = (now - a.setStart) / 1000;
  // Logged before the rest timer ran out: the set started at some unknown point during the rest.
  const earlyLog = !!a.restUntil && a.restUntil > now;
  const plausible = !earlyLog && duration >= 3 && duration <= Math.max(180, 3 * setSeconds(ex, a.reps));
  const sid = newId();
  const setEv: AppEvent = {
    type: "set",
    id: sid,
    at: now,
    sessionId: a.sessionId,
    exerciseId: item.exerciseId,
    weight: a.weight,
    reps: a.repsR !== undefined ? Math.min(a.reps, a.repsR) : a.reps,
    ...(a.repsR !== undefined && a.repsR !== a.reps ? { repsL: a.reps, repsR: a.repsR } : {}),
    implements: ex.load === "dumbbell" || ex.load === "kettlebell" ? implementsFor(ex) : undefined,
    targetReps: planned.reps,
    ...(ex.cardio === "distance" && a.distanceM !== undefined ? { distanceM: a.distanceM } : {}),
    ...(ex.cardio && a.powerW !== undefined ? { powerW: a.powerW } : {}),
    rir: planned.amrap ? 0 : item.target.rir,
    targetWeight: planned.weight,
    amrap: planned.amrap,
    comeback: planned.comeback,
    slot: item.slot,
    startedAt: a.setStart,
    durationSec: plausible ? Math.round(duration) : undefined,
    restSec: earlyLog && a.restStart ? Math.round((now - a.restStart) / 1000) : a.lastRest,
    ...hrWindow(a, a.setStart, now),
    challenge: item.challenge && already + 1 === item.sets ? true : undefined,
    injuryPct: item.injuryPct,
    superset: item.group,
    tag: a.tag,
    ...(item.part ? { partId: item.part } : {}),
    ...(a.setSpeed?.exerciseId === item.exerciseId
      ? {
          endSpeed: Math.round(a.setSpeed.speed * 1000) / 1000,
          ...(a.setSpeed.mean !== undefined ? { meanSpeed: a.setSpeed.mean } : {}),
          failedRep: a.setSpeed.failed ? (true as const) : undefined,
        }
      : {}),
  };
  const all = [...events, setEv];
  // Alone, the next set is the same exercise until its sets are done. In a superset it's the
  // next exercise of the round (superset.ts).
  const items = a.plan.items;
  // A bonus set doesn't move the plan on: the planned set count stays where it was.
  const step = afterSet(items, a.index, (i) =>
    i === a.index ? already + (a.tag ? 0 : 1) : setsDone(all, a.sessionId, items[i].exerciseId),
  );
  let next: Active = {
    ...a,
    setSpeed: undefined,
    repsR: undefined,
    powerW: undefined,
    lastAt: now,
    restStart: now,
    lastRest: undefined,
    setStart: now,
    restReady: undefined,
    tag: undefined,
    tagReturn: undefined,
    tagFrom: undefined,
  };
  if (a.tag && a.tagReturn) next = { ...next, ...a.tagReturn };
  next = { ...next, midSnap: undefined };
  // Programs with a different target for each set (ramps, percentages) load the next one. Straight sets adapt from
  // how this set went (midAdjust.ts), or keep the dialled-in numbers when there's no gym to step with.
  const nextT = item.setTargets?.[already + 1];
  const prevT = item.setTargets?.[already];
  if (!a.tag && step.index === a.index) {
    const ramp = nextT && prevT && (nextT.weight !== prevT.weight || nextT.reps !== prevT.reps);
    if (ramp) {
      next = { ...next, weight: nextT.weight, reps: nextT.reps };
    } else if (setEv.type === "set" && item.part !== "rehab" && profile) {
      const plannedNext: SetTarget = nextT ?? { weight: item.target.weight, reps: item.target.reps };
      const plannedPrev: SetTarget = prevT ?? { weight: item.target.weight, reps: item.target.reps };
      const suggest = midAdjust(setEv, plannedNext, plannedPrev, ex, gym, profile, 0, holdsBack(item, a.plan.week));
      if (suggest) next = withMidSuggest(next, a.index, already + 1, suggest);
    }
  }
  if (step.finished && !a.tag) next.askFeedback = item.exerciseId; // Exercise finished: ask how it felt.
  if (step.index !== a.index) {
    next = loadItem(all, next, Math.min(step.index, items.length), now);
    // Upcoming fresh exercise adapts from how the one just finished went: same-muscle first, or whole-session fatigue.
    if (step.finished && !a.tag && profile) {
      const sessionSets = all.filter(
        (e): e is Extract<AppEvent, { type: "set" }> => e.type === "set" && e.sessionId === a.sessionId && !e.tag,
      );
      const doneSets = sessionSets.filter((e) => e.exerciseId === item.exerciseId);
      const signal = exerciseSignal(doneSets, all);
      let hardFinished = 0;
      for (const pi of next.plan.items) {
        const ps = sessionSets.filter((e) => e.exerciseId === pi.exerciseId);
        if (ps.length >= pi.sets && exerciseSignal(ps, all) === -1) hardFinished++;
      }
      const targetIdx = pickNextAdjustIndex(
        next.plan.items,
        a.index,
        signal,
        (i) => setsDone(all, a.sessionId, next.plan.items[i]!.exerciseId) === 0,
        hardFinished,
      );
      if (targetIdx !== null) {
        const ni = next.plan.items[targetIdx]!;
        const nextEx = exercise(ni.exerciseId);
        const suggest = midAdjustNext(ni, signal, nextEx, gym, profile, next.plan.week);
        if (suggest) next = withMidSuggest(next, targetIdx, 0, suggest);
      }
    }
  }
  const last = next.index >= items.length;
  next.restTotal = last ? 0 : step.rest;
  next.restUntil = last || !autoRest ? null : now + step.rest * 1000;
  // Auto-start off: the rest waits for Start rest. The set's clock still runs from Log set.
  if (!last && !autoRest && step.rest > 0) next.restReady = step.rest;
  return { evs: [setEv], next };
}

/** Write a mid-adjust suggestion onto plan item `index` from set `from`, and snap the set card when it's that item. */
function withMidSuggest(a: Active, index: number, from: number, suggest: MidSuggest): Active {
  const item = a.plan.items[index];
  if (!item) return a;
  const items = [...a.plan.items];
  items[index] = patchItem(item, from, suggest);
  const onCard = a.index === index && !warmingUp(a);
  return {
    ...a,
    plan: { ...a.plan, items },
    ...(onCard ? { weight: suggest.weight, reps: suggest.reps, midSnap: { weight: suggest.weight, reps: suggest.reps } } : {}),
  };
}

export interface PartPicksToday {
  /** False: lifting off for today, only the other parts (Melvin, 2026-11-14). */
  lift?: boolean;
  warm?: boolean;
  cool?: boolean;
  rehab?: boolean;
  cardio?: boolean;
  cardioId?: string;
  cardioMin?: number;
}

/** Which of Today's parts are on: the picks over their defaults. Shared by Today's split, the picks and Start. */
export interface PartsOn {
  warm: boolean;
  cool: boolean;
  /** Off only when lifting was switched off and cardio or rehab is on, so there's always something to do. */
  lift: boolean;
  rehab: boolean;
  cardio: boolean;
  offer: ExtraOffer;
}

export function partsOn(
  picks: PartPicksToday,
  profile: Profile,
  routine: Routine | undefined,
  plan: { rehab?: boolean },
  g: Gym,
  events: readonly AppEvent[],
  now: number,
): PartsOn {
  const dflt = partDefaults(routine, profile.training?.warmFirst);
  const offer = extraOffer(profile, routine, plan, g, events, now);
  const rehab = !!offer.rehab && (picks.rehab ?? offer.rehab.due.due);
  const cardio = !!offer.cardio && (picks.cardio ?? offer.cardioOn);
  const lift = plan.rehab || picks.lift !== false || (!rehab && !cardio);
  return { warm: picks.warm ?? dflt.warm, cool: picks.cool ?? dflt.cool, lift, rehab, cardio, offer };
}

export interface WorkoutSlice {
  active: Active | null;
  /**
   * The last Log set, for Undo: the workout as it was before it and the events it wrote. Offered until
   * the rest after it ends (or UNDO_MS with no rest), or the next set is logged. Not saved: a reload drops it.
   */
  undoable: { prev: Active; ids: string[]; until: number } | null;
  /**
   * Takes back the last Log set: its set (or warm-up) is deleted and the set card shows its numbers again.
   * If that Log set cut a rest that still has time left, that rest comes back with the time remaining.
   */
  undoLast(): void;
  /** Moves exercise `from` to `to` (indexes into the plan), on Today's plan or among those still to come mid-workout. */
  moveExercise(from: number, to: number): void;
  /** A note on an exercise (empty clears it for next time). */
  addNote(exerciseId: string, text: string): void;
  /** How many reps the lifter says they had left on a logged set. */
  rateEffort(setId: string, rir: number): void;
  /** Creates the lifter's own exercise and returns its id. */
  addCustomExercise(e: { name: string; primary: Muscle; load: LoadKind; compound: boolean }): string;
  autoEnd(now?: number): boolean;
  /** Starts today's plan, or the plan given (a shared workout), with the parts picked on Today. */
  start(plan?: Plan): void;
  /**
   * Today's picks for the next workout's parts, over their defaults: the warm-up and cool-down (Settings › Workout or
   * the routine), the physio's rehab beside the lifting (on when due) and cardio after it (its exercise and minutes).
   * Cleared by Start.
   */
  partPicks: PartPicksToday;
  /** Switches a part on Today; lifting can be off only while cardio or rehab is on (one turns on to keep it so). */
  pickPart(kind: "lift" | "warm" | "cool" | "rehab" | "cardio", on: boolean): void;
  /** Today's cardio part: which exercise and how many minutes. */
  pickCardio(change: { exerciseId?: string; minutes?: number }): void;
  /** Moves on to the next part (skipping the one on now when `skip`). Returns the part now on, or null at the end. */
  nextPart(skip?: boolean): LivePartKind | null;
  /**
   * Finish pressed before the cool-down: goes straight to it, leaving any rehab or cardio not reached out (they were
   * never started, so they aren't recorded). False when the workout has no cool-down to go to.
   */
  toCoolDown(): boolean;
  /** Fits the rest of the workout into this many minutes; returns what changed. */
  shortOnTime(minutes: number): string[];
  /** Moves the current exercise after the next one (equipment busy). */
  later(): void;
  /** Logs the set on screen; `at` is when it was tapped (a lock-screen tap replayed when the app opens), else now. */
  logSet(at?: number): void;
  /** What the camera saw on the set being done (today's max lab), saved with it at Log set. */
  noteSetSpeed(exerciseId: string, speed: number, failed: boolean, mean?: number): void;
  /**
   * Between sets: a bonus drop set (about 75% of the set just logged, no rest) or rest-pause set (same
   * weight after a 15 s pause) of the exercise just done. Undefined cancels one that's on screen.
   */
  extraSet(kind: SetTag | undefined): void;
  adjust(weight: number, reps: number): void;
  /** Right side's reps on a per-side exercise; undefined goes back to "both sides the same". */
  adjustRight(reps: number | undefined): void;
  /** Sets the next cardio set's distance (metres). */
  adjustDistance(m: number): void;
  /** A Bluetooth gym machine (Labs) filled in the cardio set on screen: seconds, and metres and watts when it has them. */
  machineSet(v: { seconds: number; distanceM?: number; powerW?: number }): void;
  addRest(sec: number): void;
  skipRest(): void;
  /** Ends the rest early at `until` (heart-rate rest timer lab), shortening restTotal by the same amount. */
  cutRest(until: number, why: { bpm: number; start: number }): void;
  /** Starts the rest timer by hand (when auto-start is off in Workout preferences). */
  startRest(): void;
  /** Skip the rest of the warm-ups and go to the working weight. */
  skipWarmup(): void;
  feedback(r: Rating): void;
  /** `taken`: the equipment was busy ("Machine taken"), so the new exercise says why it's there (why.ts workoutWhy). */
  swap(toId: string, avoid: boolean, taken?: boolean, exclude?: boolean): void;
  /** Marks an exercise as not available at the active gym, the same avoid swap Pick weights already reads. */
  markUnavailable(exerciseId: string): boolean;
  /** "Machine taken" from the watch or the phone (takenSwap.ts): swaps to the best pick. Pro, like working around
   *  taken equipment. Returns the new exercise's id, or null when there's nothing to swap to. */
  takenSwap(): string | null;
  /** Adds an exercise at the end of the workout in progress (the exercise browser's "Add an exercise"). */
  addExercise(exerciseId: string): void;
  goTo(index: number): void;
  /** Link exercise `index` with the next one as a superset, or split them. Works on Today's plan and mid-workout. */
  toggleSuperset(index: number): void;
  /** Starts a 1-exercise "Just 1 lift" session from Today's plan, holding the rest in reserve (habits.ts). */
  startOneLift(): boolean;
  /** Unfolds the exercises held back from a "Just 1 lift" start ("I'm warmed up — keep going"). */
  expandWorkout(): boolean;
  /** `skip`: the part on now (a cool-down) was skipped, so it isn't recorded. */
  finish(opts?: { at?: number; auto?: boolean; skip?: boolean }): AppEvent | null;
  discard(): void;
  pushHr(bpm: number): void;
}

export function workoutSlice(c: Ctx): WorkoutSlice {
  const { set, get, commit, gym } = c;
  return {
    active: null,
    undoable: null,
    partPicks: {},

    pickPart(kind, on) {
      let picks: PartPicksToday = { ...get().partPicks, [kind]: on };
      const g = gym();
      const { preview, profile, events } = get();
      if (g && preview) {
        const routine = profile.routines?.find((x) => x.id === preview.routineId) ?? scheduledRoutine(preview.routineId);
        const was = partsOn(picks, profile, routine, preview, g, events, Date.now());
        // Lifting off needs cardio or rehab to do: switching it off turns the cardio on, and switching the last of
        // them off brings the lifting back (Melvin, 2026-11-14: "only do cardio and stretch").
        if (kind === "lift" && !on && !was.rehab && !was.cardio && was.offer.cardio) picks = { ...picks, cardio: true };
        if ((kind === "cardio" || kind === "rehab") && !on && picks.lift === false && !was.rehab && !was.cardio)
          picks = { ...picks, lift: true };
      }
      set({ partPicks: picks });
      // A part's minutes come out of the lifting (sessionSplit.ts), so the plan is sized again.
      if (!get().active) get().replan();
    },

    pickCardio(change) {
      set({
        partPicks: {
          ...get().partPicks,
          cardio: true,
          ...(change.exerciseId ? { cardioId: change.exerciseId } : {}),
          ...(change.minutes ? { cardioMin: change.minutes } : {}),
        },
      });
      if (!get().active) get().replan();
    },

    toCoolDown() {
      const a = get().active;
      if (!a?.parts) return false;
      const cur = a.part ?? 0;
      const ci = a.parts.findIndex((p) => p.kind === "cool");
      if (ci <= cur) return false;
      const now = Date.now();
      // Every part still open (the lifting, or one gone back to) closes now; the cool-down starts.
      const parts = movePart(a.parts, cur, ci, now).map((p, i) =>
        i !== ci && p.start !== undefined && p.end === undefined ? { ...p, end: now } : p,
      );
      const next: Active = { ...a, parts, part: ci, lastAt: now };
      set({ active: next });
      persistActive(next);
      return true;
    },

    nextPart(skip = false) {
      const a = get().active;
      if (!a?.parts) return null;
      const i = (a.part ?? 0) + 1;
      if (i >= a.parts.length) return null;
      const now = Date.now();
      const parts = enterPart(a.parts, i, now, skip);
      const kind = parts[i]!.kind;
      // The first set's time starts when the lifting does, not when the warm-up did.
      const next: Active = {
        ...a,
        parts,
        part: i,
        lastAt: now,
        ...(kind === "lift" || kind === "rehab" || kind === "cardio" ? { setStart: now } : {}),
      };
      set({ active: next });
      persistActive(next);
      return kind;
    },

    undoLast() {
      const u = get().undoable;
      const a = get().active;
      if (!u || !a || a.sessionId !== u.prev.sessionId || Date.now() > u.until) {
        set({ undoable: null });
        return;
      }
      // The set's own reps-left rating goes with it.
      const ids = [
        ...u.ids,
        ...get()
          .events.filter((e) => e.type === "effort" && u.ids.includes(e.setId))
          .map((e) => e.id),
      ];
      const events = get().events.filter((e) => !ids.includes(e.id));
      const now = Date.now();
      // Log set during rest (often by accident) starts a new rest. Undo puts the set card back, and if the
      // rest it cut still has time left, that rest too — remaining seconds as if it had kept counting.
      const restLeft = !!u.prev.restUntil && u.prev.restUntil > now;
      const restWaiting = u.prev.restReady != null && !u.prev.restUntil;
      const restored: Active =
        restLeft || restWaiting ? { ...u.prev, lastAt: now } : { ...u.prev, lastAt: now, restUntil: null, restReady: undefined };
      // Rest already ran out: close it where it ended, so the next set's clock isn't the whole rest.
      const next: Active = restLeft || restWaiting ? restored : closeRanOutRest({ ...u.prev, lastAt: now }, now);
      set({ events, stats: derive(events, now), active: next, undoable: null });
      void deleteEvents(ids);
      persistActive(next);
      track("feature", { name: "undo_set" });
    },

    moveExercise(from, to) {
      const a = get().active;
      if (a) {
        // Only what's still to come: the exercise on screen and the ones done stay where they are.
        if (from <= a.index || to <= a.index) return;
        const next = { ...a, plan: { ...a.plan, items: moveItem(a.plan.items, from, to) }, lastAt: Date.now() };
        set({ active: next });
        persistActive(next);
        track("feature", { name: "reorder", detail: "workout" });
        return;
      }
      const p = get().preview;
      if (!p) return;
      const items = moveItem(p.items, from, to);
      // The order and every pair's link are kept, so a rebuild of the same plan comes back as it was left.
      const links = linksOf(items).map((on, i) => `${on ? "" : "!"}${items[i].exerciseId}>${items[i + 1].exerciseId}`);
      set({ order: items.map((i) => i.exerciseId), links, preview: { ...p, items, estMinutes: Math.round(planSeconds(items) / 60) } });
      track("feature", { name: "reorder", detail: "today" });
    },

    addNote(exerciseId, text) {
      const a = get().active;
      commit([{ type: "note", id: uid(), at: Date.now(), sessionId: a?.sessionId ?? "", exerciseId, text: text.trim().slice(0, 500) }]);
    },

    rateEffort(setId, rir) {
      if (get().events.some((e) => e.type === "effort" && e.setId === setId)) return;
      const rated = Math.max(0, Math.min(4, Math.round(rir)));
      commit([{ type: "effort", id: uid(), at: Date.now(), setId, rir: rated }]);
      // During rest, re-aim the next set of this exercise from how hard it felt — only if the lifter hasn't
      // nudged the steppers since mid-adjust (or Log set) pre-filled them.
      const a = get().active;
      const g = gym();
      const logged = get().events.find((e): e is Extract<AppEvent, { type: "set" }> => e.type === "set" && e.id === setId);
      if (!a || !logged || warmingUp(a) || a.tag || stretching(a)) return;
      const item = a.plan.items[a.index];
      if (!item || item.exerciseId !== logged.exerciseId || item.part === "rehab") return;
      const done = setsDone(get().events, a.sessionId, item.exerciseId);
      if (done >= item.sets) return;
      const snap = a.midSnap;
      if (snap && (a.weight !== snap.weight || a.reps !== snap.reps)) return;
      if (!snap) {
        // No mid-adjust yet: only rewrite when the card still matches the planned next target.
        const planned = item.setTargets?.[done] ?? item.target;
        if (Math.abs(a.weight - planned.weight) > 1e-6 || a.reps !== planned.reps) return;
      }
      const plannedNext: SetTarget = item.setTargets?.[done] ?? { weight: item.target.weight, reps: item.target.reps };
      const plannedPrev: SetTarget = item.setTargets?.[Math.max(0, done - 1)] ?? { weight: item.target.weight, reps: item.target.reps };
      const bias = effortBias(logged.rir, rated);
      if (bias === 0) return;
      const suggest = midAdjust(
        logged,
        plannedNext,
        plannedPrev,
        exercise(item.exerciseId),
        g,
        get().profile,
        bias,
        holdsBack(item, a.plan.week),
      );
      if (!suggest || (!suggest.note && suggest.weight === a.weight && suggest.reps === a.reps)) return;
      const next = withMidSuggest(a, a.index, done, suggest);
      set({ active: next });
      persistActive(next);
    },

    addCustomExercise({ name, primary, load, compound }) {
      const id = `custom-${uid().slice(0, 12)}`;
      commit([
        {
          type: "customExercise",
          id: uid(),
          at: Date.now(),
          exercise: { id, name: name.trim().slice(0, 60) || "My exercise", primary: [primary], secondary: [], load, compound },
        },
      ]);
      return id;
    },

    autoEnd(now = Date.now()) {
      const a = get().active;
      if (!a || now - a.lastAt < AUTO_END_MS) return false;
      // End it where the lifter stopped, not hours later, so duration and stats stay true.
      get().finish({ at: Math.min(now, a.lastAt + 60_000), auto: true });
      return true;
    },

    shortOnTime(minutes) {
      const a = get().active;
      if (!a) return [];
      const item = a.plan.items[a.index];
      const done = item ? setsDone(get().events, a.sessionId, item.exerciseId) : 0;
      const fit = fitToTime(a.plan.items, a.index, done, minutes);
      const next = { ...a, plan: { ...a.plan, items: fit.items }, lastAt: Date.now() };
      set({ active: next });
      persistActive(next);
      track("feature", { name: "replan", detail: "time" });
      return fit.changes;
    },

    later() {
      const a = get().active;
      if (!a) return;
      const item = a.plan.items[a.index];
      // Only before its first set: once started, finishing it is quicker than coming back.
      if (!item || setsDone(get().events, a.sessionId, item.exerciseId) > 0) return;
      cancelTimer();
      const next = loadItem(
        get().events,
        { ...a, plan: { ...a.plan, items: doLater(a.plan.items, a.index) }, lastAt: Date.now() },
        a.index,
      );
      set({ active: next });
      persistActive(next);
      track("feature", { name: "replan", detail: "later" });
    },

    start(given) {
      // A warm-up's Start workout (or a second Start) must not replace a workout already running.
      if (get().active) return;
      const base = given ?? get().preview;
      const g = gym();
      if (!base || !g || !base.items.length) return;
      if (base.routineId?.startsWith("coach-schedule-") && !scheduledRoutine(base.routineId)) {
        get().pickRoutine(null);
        return;
      }
      let plan: Plan = base;
      const sessionId = uid();
      const now = Date.now();
      const r = get().readiness;
      const picks = get().partPicks;
      const routine = plan.routineId
        ? (get().profile.routines?.find((x) => x.id === plan.routineId) ?? scheduledRoutine(plan.routineId, now))
        : undefined;
      // Rehab beside the lifting and cardio after it (stage 5): added to the end of the plan, each exercise marked
      // with its part, so the workout runs them like any exercise and the sets say which part they were.
      const { events, profile } = get();
      const on = partsOn(picks, profile, routine, plan, g, events, now);
      const offer = on.offer;
      const rehab = offer.rehab && on.rehab ? rehabItems(offer.rehab.routine, g, events, profile, now) : [];
      // Today's split may have cut the cardio so lifting keeps its floor (sessionSplit.ts): that's what runs.
      const split = given ? null : get().split;
      const cardioPick = offer.cardio && {
        exerciseId: picks.cardioId ?? offer.cardio.exerciseId,
        minutes: split?.cardio || (picks.cardioMin ?? offer.cardio.minutes),
      };
      const cardio = cardioPick && on.cardio ? cardioItem(cardioPick, g, events, profile, now) : null;
      // Lifting off: the workout is only the other parts, so the lifting exercises are left out.
      const lifting = on.lift ? plan.items : [];
      if (rehab.length || cardio || !on.lift) {
        const items = [...lifting, ...rehab, ...(cardio ? [cardio] : [])];
        plan = { ...plan, items, estMinutes: Math.round(planSeconds(items) / 60) };
      }
      if (!plan.items.length) return;
      const planned = planParts(
        {
          lift: on.lift,
          warm: on.warm,
          cool: on.cool,
          ...(rehab.length && offer.rehab ? { rehab: offer.rehab.routine.id } : {}),
          ...(cardio ? { cardio: cardio.exerciseId } : {}),
        },
        !!plan.rehab,
      );
      const parts = planned.length > 1 || !on.lift ? enterPart(planned, 0, now) : undefined;
      const overridden = get().callOverride !== null && get().callOverride !== r?.call;
      const a = loadItem(
        get().events,
        {
          sessionId,
          startedAt: now,
          plan,
          index: 0,
          weight: 0,
          reps: 0,
          restUntil: null,
          restTotal: 0,
          askFeedback: null,
          hr: [],
          hrAt: [],
          setStart: now,
          lastAt: now,
          ...(parts ? { parts, part: 0 } : {}),
        },
        0,
      );
      commit([
        {
          type: "sessionStart",
          id: uid(),
          at: now,
          sessionId,
          gymId: g.id,
          minutes: plan.minutes,
          call: plan.call,
          readiness: r?.score,
          callOverridden: get().callOverride !== null && get().callOverride !== r?.call,
          challenge: plan.challenge,
          program: plan.program ? { id: plan.program.id, day: plan.program.day } : undefined,
          routine: plan.routineId,
          ...(parts ? { plan: planned.map((p) => ({ kind: p.kind, ...(p.ref ? { ref: p.ref } : {}) })) } : {}),
        },
      ]);
      set({ callOverride: null, links: [], order: [], routineId: null, undoable: null, tryAdaptive: false, partPicks: {} });
      set({ active: a });
      persistActive(a);
      track("workout_start", {
        minutes: plan.minutes,
        exercises: plan.items.length,
        call: plan.call ?? "normal",
        overridden,
        gymKind: g.equipment.length ? "equipped" : "bodyweight",
      });
    },

    startOneLift() {
      if (get().active) return false;
      const base = get().preview;
      if (!base) return false;
      const split = makeOneLiftPlan(base);
      if (!split) return false;
      get().start(split.starter);
      const a = get().active;
      if (!a) return false;
      const next: Active = { ...a, keepGoing: split.rest };
      set({ active: next });
      persistActive(next);
      track("feature", { name: "one_lift_start" });
      return true;
    },

    expandWorkout() {
      const a = get().active;
      if (!a?.keepGoing?.length) return false;
      const prevLen = a.plan.items.length;
      const items = [...a.plan.items, ...a.keepGoing];
      const now = Date.now();
      const plan = { ...a.plan, items, estMinutes: Math.round(planSeconds(items) / 60) };
      const next = loadItem(get().events, { ...a, plan, keepGoing: undefined, lastAt: now }, prevLen, now);
      set({ active: next });
      persistActive(next);
      track("feature", { name: "one_lift_expand", detail: String(a.keepGoing.length) });
      return true;
    },

    noteSetSpeed(exerciseId, speed, failed, mean) {
      const a = get().active;
      if (!a || !(speed > 0) || warmingUp(a)) return;
      const next = { ...a, setSpeed: { exerciseId, speed, failed, ...(mean !== undefined ? { mean } : {}) } };
      set({ active: next });
      persistActive(next);
    },

    logSet(at) {
      const a = get().active;
      // A lock-screen Log set tapped during a warm-up or cool-down has no set to log.
      if (!a || stretching(a)) return;
      const now = at ?? Date.now();
      const r = afterLog(a, get().events, get().profile.training?.autoRest !== false, now, uid, gym(), get().profile);
      if (!r) return;
      commit(r.evs);
      set({
        active: r.next,
        undoable: {
          prev: { ...a, hr: a.hr.slice(), hrAt: a.hrAt.slice() },
          ids: r.evs.map((e) => e.id),
          until: Math.max(now + UNDO_MS, r.next.restUntil ?? 0),
        },
      });
      persistActive(r.next);
      // Plate math (an easter egg, eggs.ts): exactly 420 or 1,337 on a working set gets a joke, once per device.
      const logged = r.evs.find((e) => e.type === "set");
      if (logged?.type === "set" && !at) {
        const joke = plateJoke(logged.weight, get().profile, seenJokes(), now);
        if (joke) {
          markJoke(joke);
          toast(t(`egg.joke.${joke}`));
        }
      }
    },

    extraSet(kind) {
      const a = get().active;
      if (!a) return;
      const now = Date.now();
      if (!kind) {
        if (!a.tag) return;
        const next: Active = { ...a, ...(a.tagReturn ?? {}), tag: undefined, tagReturn: undefined, lastAt: now };
        // Back to where the plan was: the exercise after the one the bonus set was for, if that one's done.
        const back = a.tagFrom !== undefined ? loadItem(get().events, { ...next, index: a.tagFrom }, a.tagFrom) : next;
        set({ active: { ...back, tagFrom: undefined } });
        persistActive({ ...back, tagFrom: undefined });
        return;
      }
      const last = [...get().events].reverse().find((e) => e.type === "set" && e.sessionId === a.sessionId);
      if (last?.type !== "set") return;
      const index = a.plan.items.findIndex((i) => i.exerciseId === last.exerciseId);
      if (index < 0) return;
      const ex = exercise(last.exerciseId);
      const g = gym();
      const lighter = last.weight * 0.75;
      const weight = kind === "drop" && ex.load !== "bodyweight" ? (g ? roundLoad(lighter, ex, g).kg : Math.round(lighter)) : last.weight;
      const reps = kind === "drop" ? Math.max(1, last.targetReps) : Math.max(2, Math.round(last.reps / 3));
      const pause = kind === "restPause" ? REST_PAUSE_SEC : 0;
      const next: Active = {
        ...a,
        index,
        warm: a.plan.items[index]?.warmup?.length ?? 0,
        weight,
        reps,
        repsR: undefined,
        tag: kind,
        // Coming back to the same exercise keeps what was dialled in for its next planned set.
        tagReturn:
          index === a.index
            ? { weight: a.tag ? (a.tagReturn?.weight ?? a.weight) : a.weight, reps: a.tag ? (a.tagReturn?.reps ?? a.reps) : a.reps }
            : undefined,
        tagFrom: index === a.index ? undefined : (a.tagFrom ?? a.index),
        askFeedback: null,
        restTotal: pause,
        restUntil: pause ? now + pause * 1000 : null,
        restStart: now,
        restReady: undefined,
        setStart: pause ? now + pause * 1000 : now,
        lastAt: now,
      };
      set({ active: next });
      persistActive(next);
      track("feature", { name: "set_tag", detail: kind });
    },

    adjust(weight, reps) {
      const a = get().active;
      if (!a) return;
      const next = { ...a, weight: Math.max(0, weight), reps: Math.max(1, reps), midSnap: undefined, lastAt: Date.now() };
      set({ active: next });
      persistActive(next);
    },

    adjustDistance(m) {
      const a = get().active;
      if (!a) return;
      const next = { ...a, distanceM: Math.max(0, Math.round(m)), lastAt: Date.now() };
      set({ active: next });
      persistActive(next);
    },

    machineSet(v) {
      const a = get().active;
      const item = a?.plan.items[a.index];
      if (!a || !item) return;
      const ex = exercise(item.exerciseId);
      if (!ex.cardio) return;
      const next: Active = {
        ...a,
        reps: Math.max(1, Math.round(v.seconds)),
        ...(ex.cardio === "distance" && v.distanceM !== undefined ? { distanceM: Math.max(0, Math.round(v.distanceM)) } : {}),
        powerW: v.powerW,
        lastAt: Date.now(),
      };
      set({ active: next });
      persistActive(next);
    },

    adjustRight(reps) {
      const a = get().active;
      if (!a) return;
      const next = { ...a, repsR: reps === undefined ? undefined : Math.max(0, reps), lastAt: Date.now() };
      set({ active: next });
      persistActive(next);
    },

    addRest(sec) {
      const a = get().active;
      if (!a?.restUntil || stretching(a)) return;
      const next = { ...a, restUntil: a.restUntil + sec * 1000, restTotal: a.restTotal + sec };
      set({ active: next });
      persistActive(next);
    },

    skipWarmup() {
      const a = get().active;
      if (!a || !warmingUp(a)) return;
      const item = a.plan.items[a.index];
      const next: Active = {
        ...a,
        warm: item.warmup!.length,
        warmSkipped: true,
        weight: item.target.weight,
        reps: item.target.reps,
        restUntil: null,
        setStart: Date.now(),
        lastAt: Date.now(),
      };
      set({ active: next });
      persistActive(next);
    },

    skipRest() {
      const a = get().active;
      if (!a) return;
      // Rest is over (timer ran out or Skip): the next set's work starts now. Late Log set while the app slept is
      // closed where the timer ran out in afterLog (closeRanOutRest), not here.
      const now = Date.now();
      const next = {
        ...a,
        restUntil: null,
        restReady: undefined,
        setStart: now,
        lastRest: a.restStart ? Math.round((now - a.restStart) / 1000) : a.lastRest,
      };
      set({ active: next });
      persistActive(next);
    },

    cutRest(until, why) {
      const a = get().active;
      if (!a?.restUntil || !a.restStart || until >= a.restUntil) return;
      // restTotal shrinks with restUntil, so the ring and the native rest bar (restUntil - restTotal) stay right.
      const saved = Math.round((a.restUntil - until) / 1000);
      const next: Active = {
        ...a,
        restUntil: until,
        restTotal: Math.max(1, a.restTotal - saved),
        hrCut: { restStart: a.restStart, bpm: why.bpm, start: why.start, saved },
      };
      set({ active: next });
      persistActive(next);
    },

    startRest() {
      const a = get().active;
      if (!a?.restReady) return;
      const now = Date.now();
      // The rest counts from Log set (restStart), so a late tap still records the real rest taken.
      const next: Active = { ...a, restUntil: now + a.restReady * 1000, restTotal: a.restReady, restReady: undefined, lastAt: now };
      set({ active: next });
      persistActive(next);
    },

    feedback(rating) {
      const a = get().active;
      if (!a?.askFeedback) return;
      if (rating !== 0)
        commit([{ type: "feedback", id: uid(), at: Date.now(), sessionId: a.sessionId, exerciseId: a.askFeedback, rating }]);
      const next = { ...a, askFeedback: null, lastAt: Date.now() };
      set({ active: next });
      persistActive(next);
    },

    markUnavailable(exerciseId) {
      const gymId = get().profile.activeGymId;
      if (!gymId || !exerciseId) return false;
      const a = get().active;
      const starts = get().events.filter((e) => e.type === "sessionStart" && e.gymId === gymId);
      const last = starts.at(-1);
      const sessionId = a?.sessionId ?? (last && last.type === "sessionStart" ? last.sessionId : "");
      commit([{ type: "swap", id: uid(), at: Date.now(), sessionId, gymId, from: exerciseId, to: exerciseId, avoid: true }]);
      if (!a) get().replan();
      return true;
    },

    swap(toId, avoid, taken = false, exclude = false) {
      const a = get().active;
      const g = gym();
      if (!a || !g) return;
      const item = a.plan.items[a.index];
      const fromId = item.exerciseId;
      cancelTimer();
      const next = swappedActive(a, get().events, get().profile, g, toId, taken);
      commit([{ type: "swap", id: uid(), at: Date.now(), sessionId: a.sessionId, gymId: g.id, from: fromId, to: toId, avoid }]);
      if (exclude && !get().profile.training?.excluded?.includes(fromId)) {
        get().setProfile({ training: toggleExcluded(get().profile.training, fromId) });
      }
      track("feature", { name: "swap", detail: exclude ? "exclude" : avoid ? "not available here" : taken ? "taken" : "swap" });
      set({ active: next });
      persistActive(next);
    },

    takenSwap() {
      const a = get().active;
      const g = gym();
      if (!a || !g || !can("replan")) return null;
      const { events, profile } = get();
      const now = Date.now();
      const to = takenPick(
        a.plan.items[a.index],
        a.plan.items.map((i) => i.exerciseId),
        g,
        activeInjuries(events),
        bodyMode(profile, now),
        pickWeights(events, profile, now),
      );
      if (to) get().swap(to, false, true);
      return to;
    },

    addExercise(exerciseId) {
      const a = get().active;
      const g = gym();
      if (!a || !g) return;
      const ex = exercise(exerciseId);
      const { profile, events } = get();
      const t = injuredTarget(ex, target(ex, events, profile, g, Date.now()), activeInjuries(events), g, bodyMode(profile, Date.now()));
      // Cardio is one long set; anything else gets the usual three.
      const sets = ex.cardio ? 1 : 3;
      const warmed = new Set(a.plan.items.flatMap((i) => exercise(i.exerciseId).primary));
      const wu = warmupsOn(profile) ? warmupFor(ex, t.target.weight, g, warmed) : [];
      const item: PlanItem = {
        exerciseId,
        sets,
        restSec: restFor(ex, profile.goal, profile.training),
        focus: ex.primary[0]!,
        target: t.target,
        ...(t.injuryPct ? { injuryPct: t.injuryPct } : {}),
        ...(t.mode ? { mode: t.mode } : {}),
        ...(wu.length ? { warmup: wu } : {}),
      };
      const items = [...a.plan.items, item];
      track("feature", { name: "add_exercise", detail: ex.cardio ? "cardio" : ex.pattern });
      // When every planned exercise is done, go straight to the new one.
      const finished = a.index >= a.plan.items.length;
      const plan = { ...a.plan, items, estMinutes: Math.round(planSeconds(items) / 60) };
      const next = finished
        ? loadItem(get().events, { ...a, plan, lastAt: Date.now() }, items.length - 1)
        : { ...a, plan, lastAt: Date.now() };
      set({ active: next });
      persistActive(next);
    },

    toggleSuperset(index) {
      const a = get().active;
      if (a) {
        const items = toggleLink(a.plan.items, index);
        const next = { ...a, plan: { ...a.plan, items }, lastAt: Date.now() };
        set({ active: next });
        persistActive(next);
        return;
      }
      const p = get().preview;
      if (!p || index < 0 || index >= p.items.length - 1) return;
      const items = toggleLink(p.items, index);
      // Remember this pair's choice only; other pairs keep theirs.
      const key = `${items[index].exerciseId}>${items[index + 1].exerciseId}`;
      const on = linksOf(items)[index];
      const links = [...get().links.filter((k) => k !== key && k !== `!${key}`), on ? key : `!${key}`];
      track("feature", { name: "superset", detail: on ? "link" : "split" });
      set({ links, preview: { ...p, items, estMinutes: Math.round(planSeconds(items) / 60) } });
    },

    goTo(index) {
      const a = get().active;
      if (!a) return;
      const next = loadItem(get().events, a, index);
      set({ active: next });
      persistActive(next);
    },

    finish(opts = {}) {
      const a = get().active;
      if (!a) return null;
      const at = opts.at ?? Date.now();
      const inWindow = a.hrAt.map((t) => a.startedAt + t <= at);
      const hr = a.hr.filter((_, i) => inWindow[i]);
      const sets = get().events.filter((e) => e.type === "set" && e.sessionId === a.sessionId);
      const sum = (k: "durationSec" | "restSec") => sets.reduce((s, e) => s + ((e.type === "set" && e[k]) || 0), 0);
      const end: AppEvent = {
        type: "sessionEnd",
        id: uid(),
        at,
        sessionId: a.sessionId,
        seconds: Math.max(0, Math.round((at - a.startedAt) / 1000)),
        avgHr: hr.length ? Math.round(hr.reduce((s, x) => s + x, 0) / hr.length) : undefined,
        maxHr: hr.length ? Math.max(...hr) : undefined,
        minHr: hr.length ? Math.min(...hr) : undefined,
        workSec: sets.length ? sum("durationSec") : undefined,
        restSec: sets.length ? sum("restSec") : undefined,
        auto: opts.auto || undefined,
        ...(a.parts
          ? { parts: doneParts(opts.skip ? a.parts.map((p, i) => (i === (a.part ?? 0) ? { ...p, skipped: true } : p)) : a.parts, at) }
          : {}),
      };
      const evs: AppEvent[] = [end];
      if (hr.length)
        evs.push({
          type: "hrSeries",
          id: uid(),
          at,
          sessionId: a.sessionId,
          start: a.startedAt,
          t: a.hrAt.filter((_, i) => inWindow[i]).map((t) => Math.round(t / 1000)),
          bpm: hr,
        });
      commit(evs);
      // One anonymous visit for the gym's owner insights, when it's a real gym and the lifter left it on (gymVisits.ts).
      noteVisit(visitFor(get(), a.sessionId, a.startedAt, at));
      // A routine a friend gave tells them, once a day, that it was trained (routineGift.ts).
      void creditGiver(get().events, a.sessionId, at);
      // Counts and length only: no weights, reps or heart rate leave the device.
      track("workout_finish", {
        sets: sets.length,
        minutes: Math.round((end.type === "sessionEnd" ? end.seconds : 0) / 60),
        auto: !!opts.auto,
        exercises: new Set(sets.map((e) => (e.type === "set" ? e.exerciseId : ""))).size,
        challenge: !!a.plan.challenge,
      });
      set({ active: null, undoable: null });
      persistActive(null);
      const nc = get().profile.nextCommit;
      if (nc && at >= nc.at - 18 * 3_600_000) get().setProfile({ nextCommit: undefined });
      get().replan();
      return end;
    },

    discard() {
      const a = get().active;
      if (!a) return;
      // Same sweep as deleting a finished workout: every event on the session, plus each set's reps-left rating
      // (effort has no sessionId). Stats, PRs, XP, crates and streaks are derived again from what's left.
      const ids = workoutEventIds(get().events, a.sessionId);
      track("workout_discard", { sets: get().events.filter((e) => e.type === "set" && e.sessionId === a.sessionId).length });
      // Cool off store-rating asks after a discarded workout (rateApp.ts).
      noteRatingCool("discard");
      const gone = new Set(ids);
      const events = get().events.filter((e) => !gone.has(e.id));
      set({ events, stats: derive(events, Date.now()), active: null, undoable: null });
      void deleteEvents(ids);
      persistActive(null);
      get().replan();
    },

    pushHr(bpm) {
      const a = get().active;
      if (!a) return;
      // At most one sample a second (straps send about one), kept for the whole workout.
      const t = Date.now() - a.startedAt;
      const last = a.hrAt.length - 1;
      const same = last >= 0 && t - a.hrAt[last] < 1000;
      // Mutate hrAt in place (no React effect keys on it) and avoid the double slice+spread copy on `hr`,
      // while keeping `hr` a fresh array reference so HeartReadout's LiveTrend effect updates on each reading.
      if (same) a.hrAt[last] = t;
      else a.hrAt.push(t);
      const hr = a.hr.slice();
      if (same) hr[last] = bpm;
      else hr.push(bpm);
      const next = { ...a, hr };
      set({ active: next });
      // Saved every 15 samples so a crash or a killed app keeps the stream.
      if (!same && hr.length % 15 === 0) persistActive(next);
    },
  };
}
