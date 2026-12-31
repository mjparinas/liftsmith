import { blockWeek, inDeload } from "./block";
import { estimate } from "./e1rm";
import { eventLog, feedbackFor, setsOfExercise } from "./eventIndex";
import { EXERCISE_BY_ID, EXERCISES } from "./exercises";
import { inSentence, t } from "./i18n";
import { layoff } from "./layoff";
import { roundLoad, stepLoad } from "./loads";
import type { AppEvent, Exercise, Goal, Gym, Profile, SetEvent, TrainingPrefs } from "./types";

// What weight and reps to suggest for an exercise today.
//
// Double progression on top of the block's RIR target: when every set last time hit its target,
// add a rep; at the top of the rep range, add weight and go back to the bottom. A miss by two or
// more reps on any set drops the weight a step. Post-exercise feedback nudges it one step more.

/** Holds and carries are counted in seconds. */
export const TIMED = new Set([
  "db-lateral-raise-hold",
  "db-shrug-hold",
  "db-biceps-hold",
  "kb-bottoms-up-hold",
  "lateral-squat-walk",
  "adductor-ball-squeeze",
  "db-hollow-hold",
  "ring-plank",
  "slider-mountain-climber",
  "kb-mixed-carry",
  "db-mixed-carry",
  "sled-lateral-drag",
  "zercher-carry",
  "front-rack-barbell-carry",
  "overhead-barbell-carry",
  "med-ball-bear-hug-carry",
  "kb-goblet-march",
  "rower-intervals",
  "ski-erg-intervals",
  "stair-climber-intervals",
  "backward-treadmill-walk",
  "sled-sprint",
  "jump-rope-crossover",
  "jump-rope-boxer-skip",
  "battle-rope-alternating-waves",
  "battle-rope-double-waves",
  "battle-rope-circles",
  "battle-rope-side-slams",
  "battle-rope-jumping-jack",
  "squat-jump-180",
  "lateral-hop",
  "single-leg-lateral-hop",
  "seated-box-jump",
  "lateral-box-jump",
  "box-step-over",
  "line-hops",
  "lateral-plank-walk",
  "duck-walk",
  "jog-in-place",
  "march-in-place",
  "step-jack",
  "boxer-shuffle",
  "treadmill-intervals",
  "stair-climber-side-step",
  "elliptical-backward",
  "burpee-tuck-jump",
  "kb-burpee-deadlift",
  "med-ball-burpee",
  "push-up-bottom-hold",
  "ring-support-hold",
  "parallel-bar-support-hold",
  "kb-waiter-carry",
  "wall-handstand-hold",
  "active-hang",
  "one-arm-hang",
  "back-extension-hold",
  "db-farmers-hold",
  "glute-bridge-hold",
  "single-leg-wall-sit",
  "split-squat-hold",
  "deep-squat-hold",
  "calf-raise-hold",
  "pogo-jumps",
  "side-plank-star",
  "long-lever-plank",
  "full-tension-plank",
  "reverse-plank",
  "v-sit-hold",
  "cable-pallof-hold",
  "dead-bug-hold",
  "bird-dog-hold",
  "superman-hold",
  "knee-plank",
  "incline-plank",
  "kneeling-side-plank",
  "cross-body-mountain-climber",
  "hanging-l-hold",
  "suitcase-hold",
  "db-suitcase-carry",
  "db-rack-carry",
  "db-overhead-carry",
  "db-farmers-march",
  "kb-crossbody-carry",
  "goblet-carry",
  "kb-goblet-carry",
  "trap-bar-carry",
  "bike-sprint",
  "rower-sprint",
  "ski-erg-sprint",
  "treadmill-sprint",
  "hill-sprint",
  "stair-run",
  "sled-drag",
  "battle-rope-slam",
  "crab-walk",
  "lateral-bear-crawl",
  "backward-bear-crawl",
  "sprawl",
  "burpee-broad-jump",
  "burpee-box-jump",
  "burpee-pull-up",
  "half-burpee",
  "lateral-burpee",
  "seal-jack",
  "cross-jack",
  "squat-jack",
  "plank-to-squat",
  "frog-jump",
  "in-and-out-jumps",
  "fast-feet",
  "carioca",
  "skipping-drill",
  "power-skip",
  "shadow-boxing",
  "jump-rope-high-knees",
  "jump-rope-single-leg",
  "recumbent-bike",
  "rucking",
  "hiking",
  "step-aerobics",
  "elliptical-intervals",
  "incline-treadmill-run",
  "treadmill-walk",
  "tuck-front-lever",
  "planche-lean",
  "tuck-planche",
  "frog-stand",
  "freestanding-handstand",
  "ring-l-sit",
  "flexed-arm-hang",
  "prone-cobra",
  "db-pinch-hold",
  "towel-hang",
  "kb-bottoms-up-carry",
  "short-copenhagen-plank",
  "high-plank",
  "bear-plank",
  "suitcase-march",
  "tuck-l-sit",
  "band-pallof-hold",
  "sprint",
  "skater-jumps",
  "tuck-jump",
  "squat-thrust",
  "star-jump",
  "lateral-shuffle",
  "butt-kicks",
  "plank-jack",
  "plank",
  "side-plank",
  "superman",
  "copenhagen-plank",
  "farmers-carry",
  "kb-suitcase-carry",
  "kb-rack-carry",
  "kb-overhead-carry",
  "db-farmers-walk-heavy",
  "dead-hang",
  "l-sit",
  "hollow-hold",
  "wall-sit",
  // Cardio is timed too: reps are the seconds it took.
  ...EXERCISES.filter((e) => e.cardio).map((e) => e.id),
]);

/**
 * A set that says whether the lifter hit the plan: a planned set, not a bonus drop or rest-pause set (those
 * aim below the plan's reps by design) and not cardio (its "target" is only last time's, to repeat or beat).
 * Readiness, coach's notes, quests and achievements count hit or missed reps on these only.
 */
export function gradedSet(s: Pick<SetEvent, "exerciseId" | "tag" | "challenge">): boolean {
  return !s.tag && !s.challenge && !EXERCISE_BY_ID.get(s.exerciseId)?.cardio;
}

/**
 * Notes that talk about reps, and their versions for timed sets (holds, carries, intervals), which are
 * counted in seconds. A timed set never hears "one more rep".
 */
const TIMED_NOTE = {
  "note.oneMoreRep": "note.timedLonger",
  "note.sameAgain": "note.timedSame",
  "note.deloadEasy": "note.timedDeload",
  "note.missedTwo": "note.timedShort",
  "note.topOfRange": "note.timedTop",
} as const;

/** The note for a target, in seconds for a timed exercise. */
export function noteFor(ex: Pick<Exercise, "id">, key: keyof typeof TIMED_NOTE): string {
  return t(TIMED.has(ex.id) ? TIMED_NOTE[key] : key);
}

/** A first cardio session's time (seconds), and its range. */
export const CARDIO_START_SEC = 20 * 60;

/**
 * The rep range for double progression. The lifter's own range for this exercise wins, then their
 * range for compound or isolation lifts (loaded exercises only: bodyweight work keeps adding reps),
 * then the default for their goal. Holds stay in seconds and ignore both.
 */
export function repRange(ex: Exercise, goal: Goal, training?: TrainingPrefs): [number, number] {
  if (ex.cardio) return [5 * 60, 90 * 60];
  if (TIMED.has(ex.id)) return [20, 45];
  const own = training?.exercises?.[ex.id]?.reps;
  if (own) return own;
  const kind = ex.compound ? training?.reps?.compound : training?.reps?.isolation;
  if (kind && ex.load !== "bodyweight") return kind;
  if (ex.load === "bodyweight") return ex.compound ? [6, 15] : [10, 20];
  if (!ex.compound) return goal === "strength" ? [8, 12] : [10, 15];
  return goal === "strength" ? [4, 6] : goal === "muscle" ? [6, 10] : [8, 12];
}

export function epley(weight: number, reps: number, rir = 0): number {
  return weight * (1 + (reps + rir) / 30);
}

export function weightFor(e1rm: number, reps: number, rir: number): number {
  return e1rm / (1 + (reps + rir) / 30);
}

export interface Target {
  /** Kilograms (per hand for dumbbells). */
  weight: number;
  reps: number;
  rir: number;
  /** Why it changed, for the small note under the numbers. */
  note: string;
  /** Eased back after a break (layoff.ts): the first session back or the ramp up from it. */
  comeback?: boolean;
}

/** Sets of one exercise grouped by session, newest first. */
export function sessionsOf(events: readonly AppEvent[], exerciseId: string): SetEvent[][] {
  const by = new Map<string, SetEvent[]>();
  for (const e of setsOfExercise(events, exerciseId)) {
    // Drop and rest-pause sets are bonus work, not the plan's sets: progression reads the planned ones. Rehab done
    // beside the lifting is lighter by design and never moves the main lifts (sessions-with-parts.md, stage 5).
    // Challenge and AMRAP sets aim past the plan on purpose, so they don't move the next target either (same idea as gradedSet).
    if (e.tag || e.partId === "rehab" || e.challenge || e.amrap) continue;
    const list = by.get(e.sessionId) ?? [];
    list.push(e);
    by.set(e.sessionId, list);
  }
  return [...by.values()].sort((a, b) => b[0]!.at - a[0]!.at);
}

/**
 * Reps-left ratings on last session's sets, against what the plan aimed for: two or more reps
 * easier on average counts as "too easy", one or more harder (closer to failure) as "too hard".
 */
export function effortSignal(events: readonly AppEvent[], sets: readonly SetEvent[]): number {
  const rir = eventLog(events).effortRir;
  let sum = 0;
  let n = 0;
  for (const s of sets) {
    const r = rir.get(s.id);
    if (r === undefined) continue;
    sum += r - s.rir;
    n++;
  }
  if (!n) return 0;
  const mean = sum / n;
  return mean >= 2 ? 1 : mean <= -1 ? -1 : 0;
}

function lastFeedback(events: readonly AppEvent[], exerciseId: string, sessionId: string): number {
  const list = feedbackFor(events, exerciseId);
  for (let i = list.length - 1; i >= 0; i--) if (list[i]!.sessionId === sessionId) return list[i]!.rating;
  return 0;
}

// ---- First-session starting weights (Melvin, 2026-11-09: a 145 lb "experienced" lifter was offered
// a 175 lb squat). An exercise's `start` is a share of body weight the lifter can do for about 10
// reps; that gives an estimated one-rep max, scaled down by experience, sex and age, and the first
// session aims two reps further from failure than the block asks. Known maxes from setup replace the
// estimate for that lift and its close relatives. The first logged session then recalibrates.

/** Share of the table estimate by experience. Conservative: self-reported experience runs high. */
export const LEVEL = { new: 0.55, intermediate: 0.8, advanced: 1 } as const;
/** Extra reps in reserve for a first session. */
export const FIRST_RIR = 2;
/** Lifts that can be entered in setup, by the movement pattern they stand in for. */
export const KNOWN_LIFTS = { squat: "back-squat", hpush: "bench-press", hinge: "deadlift", vpush: "overhead-press" } as const;

const UPPER = new Set(["chest", "frontDelts", "sideDelts", "rearDelts", "biceps", "triceps", "forearms", "lats", "upperBack", "traps"]);
const COUSIN_WINDOW_MS = 180 * 86400_000;
const COUSIN_MAX_RTF = 20;
/** Margin when transferring an estimated 1RM from a logged cousin lift to a brand-new variation. */
export const COUSIN_TRANSFER = 0.88;

/** Strength relative to the table, by sex: unknown sits between the two. */
export function sexFactor(ex: Exercise, sex: Profile["sex"]): number {
  const upper = ex.primary.some((m) => UPPER.has(m));
  if (sex === "male") return 1;
  if (sex === "female") return upper ? 0.6 : 0.75;
  return upper ? 0.8 : 0.88;
}

export function ageFactor(birthYear: number | undefined, now: number): number {
  if (!birthYear) return 1;
  const age = new Date(now).getFullYear() - birthYear;
  if (age < 18) return 0.8;
  if (age < 40) return 1;
  if (age < 50) return 0.92;
  if (age < 60) return 0.84;
  if (age < 70) return 0.75;
  return 0.65;
}

/**
 * Estimates a brand-new lift's 1RM from the closest recently logged cousin lift (same movement pattern and shared
 * primary muscle for compounds, or same primary muscle for isolations), scaled by their relative `start` ratios.
 */
export function cousinStart(
  ex: Exercise,
  events: readonly AppEvent[],
  now: number,
  ignoreSessionId?: string,
): { e1rm: number; from: Exercise } | null {
  if (!events.length || ex.cardio || ex.load === "bodyweight" || TIMED.has(ex.id) || ex.start <= 0) return null;
  const log = eventLog(events);
  let best: { e1rm: number; from: Exercise; score: number } | null = null;
  for (const [id, sets] of log.byExercise) {
    if (id === ex.id) continue;
    const c = EXERCISE_BY_ID.get(id);
    if (!c || c.cardio || c.load === "bodyweight" || TIMED.has(c.id) || c.start <= 0) continue;
    const matches = ex.compound
      ? c.compound && c.pattern === ex.pattern && c.primary.some((m) => ex.primary.includes(m))
      : !c.compound && c.primary[0] !== undefined && c.primary[0] === ex.primary[0];
    if (!matches) continue;
    const bySession = new Map<string, number>();
    for (const s of sets) {
      if (s.sessionId === ignoreSessionId || s.at > now || now - s.at > COUSIN_WINDOW_MS) continue;
      if (s.injuryPct || s.partId === "rehab" || s.weight <= 0 || s.reps < 1) continue;
      const rated = log.effortRir.get(s.id);
      const rir =
        rated !== undefined
          ? Math.max(0, Math.min(4, rated))
          : s.amrap || s.challenge || (s.targetReps > 0 && s.reps < s.targetReps)
            ? 0
            : Math.max(0, Math.min(4, s.rir - Math.max(0, s.reps - s.targetReps)));
      const rtf = s.reps + rir;
      if (rtf > COUSIN_MAX_RTF) continue;
      const est = estimate(s.weight, rtf);
      if (est > (bySession.get(s.sessionId) ?? 0)) bySession.set(s.sessionId, est);
    }
    if (!bySession.size) continue;
    const top = [...bySession.values()].sort((a, b) => b - a).slice(0, 3);
    const mean = top.reduce((a, b) => a + b, 0) / top.length;
    const shared = c.primary.filter((m) => ex.primary.includes(m)).length;
    const score = (c.load === ex.load ? 4 : 0) + shared * 3 + Math.min(3, bySession.size);
    const scaled = mean * (ex.start / c.start) * COUSIN_TRANSFER;
    if (!best || score > best.score || (score === best.score && scaled > best.e1rm)) {
      best = { e1rm: scaled, from: c, score };
    }
  }
  return best ? { e1rm: best.e1rm, from: best.from } : null;
}

/** Whether a new build block stepped RIR back up by 2+ from the last build session (after a peak week + deload). */
export function isNewBlockEase(
  wk: { deload: boolean; rir: number },
  past: readonly (readonly SetEvent[])[],
  bigMiss: boolean,
  fb: number,
): boolean {
  const lastSet = past[0]?.[0];
  return !wk.deload && past.length >= 2 && !bigMiss && fb <= 0 && !!lastSet && wk.rir - lastSet.rir >= 2;
}

/** Estimated one-rep max (kg, per hand for dumbbells) for a lift the lifter has never logged. */
export function startE1rm(ex: Exercise, profile: Profile, now: number, events: readonly AppEvent[] = []): number {
  const direct = profile.knownMaxes?.[ex.id];
  if (direct && direct > 0) return direct;
  const cousin = cousinStart(ex, events, now);
  if (cousin) return cousin.e1rm;
  const ref = KNOWN_LIFTS[ex.pattern as keyof typeof KNOWN_LIFTS];
  const known = ref ? profile.knownMaxes?.[ref] : undefined;
  if (known && known > 0) {
    if (ex.id === ref) return known;
    const refEx = EXERCISE_BY_ID.get(ref);
    // A relative of an entered lift (front squat from back squat, dumbbell press from bench):
    // scale by the two `start` shares, with a margin because the ratio is rough.
    if (refEx && refEx.start > 0) return known * (ex.start / refEx.start) * 0.85;
  }
  const tenRm = ex.start * profile.bodyweight;
  return epley(tenRm, 10) * LEVEL[profile.experience] * sexFactor(ex, profile.sex) * ageFactor(profile.birthYear, now);
}

/**
 * Today's target, then eased after a break (layoff.ts): the first session back starts lighter, and
 * the next two close the gap to the pre-break weight unless normal progression is already past it or
 * the last session was a struggle. Deload weeks keep their own lighter weight.
 */
export function target(ex: Exercise, events: readonly AppEvent[], profile: Profile, gym: Gym, now: number): Target {
  const base = baseTarget(ex, events, profile, gym, now);
  if (ex.load === "bodyweight" || blockWeek(profile, now).deload) return base;
  const lay = layoff(ex, events, now, profile);
  if (!lay) return base;
  const w = roundLoad(lay.before * (1 - lay.today), ex, gym).kg;
  if (lay.done === 0) {
    const [lo, hi] = repRange(ex, profile.goal, profile.training);
    const last = planSessions(events, ex.id, profile)[0];
    const reps = Math.min(hi, Math.max(lo, last?.[0]!.targetReps ?? lo));
    return {
      weight: w,
      reps,
      rir: base.rir,
      note: t("note.comeback", { count: lay.weeks, pct: Math.round(lay.cut * 100) }),
      comeback: true,
    };
  }
  const struggled = base.note === t("note.tooHard") || base.note === noteFor(ex, "note.missedTwo");
  if (!struggled && w > base.weight + 1e-6) return { ...base, weight: w, note: t("note.rampBack"), comeback: true };
  return base;
}

/**
 * Sessions of an exercise that set the next target, newest first: not the ones done lighter for an injury, and not
 * the ones in a deload week (the lighter weight there was on purpose). When every session so far was a deload one
 * (a lifter who started in a deload week), those are all there is, so they still count.
 */
export function planSessions(
  events: readonly AppEvent[],
  exerciseId: string,
  profile: Pick<Profile, "blockStart" | "blockWeeks" | "experience">,
): SetEvent[][] {
  const healthy = sessionsOf(events, exerciseId).filter((ss) => !ss.every((x) => x.injuryPct));
  const built = healthy.filter((ss) => !inDeload(profile, ss[0]!.at));
  return built.length ? built : healthy;
}

function baseTarget(ex: Exercise, events: readonly AppEvent[], profile: Profile, gym: Gym, now: number): Target {
  const wk = blockWeek(profile, now);
  const [lo, hi] = repRange(ex, profile.goal, profile.training);
  const rir = wk.rir;
  // Sessions done lighter for an injury or in a deload week don't count: the plan picks up from before them, so a
  // deload's lighter weight never becomes next week's base, and a second deload session isn't 90% of the first.
  const past = planSessions(events, ex.id, profile);
  const last = past[0];

  // Cardio repeats what was done last time (the lifter sets the pace); a first session is 20 minutes.
  if (ex.cardio) {
    if (!last) return { weight: 0, reps: CARDIO_START_SEC, rir, note: t("note.cardioFirst") };
    return { weight: Math.max(...last.map((s) => s.weight)), reps: last[0]!.reps, rir, note: t("note.cardioAgain") };
  }

  if (ex.load === "bodyweight") {
    if (!last) return { weight: 0, reps: lo, rir, note: t("note.firstLevel") };
    const best = Math.max(...last.map((s) => s.reps));
    const hit = last.every((s) => s.reps >= s.targetReps);
    const fb = lastFeedback(events, ex.id, last[0]!.sessionId) || effortSignal(events, last);
    if (wk.deload) return { weight: 0, reps: lo, rir, note: noteFor(ex, "note.deloadEasy") };
    if (isNewBlockEase(wk, past, false, fb) && last[0]!.targetReps > lo) {
      const eased = Math.max(lo, last[0]!.targetReps - 2);
      return {
        weight: 0,
        reps: eased,
        rir,
        note: TIMED.has(ex.id) ? t("note.timedNewBlock") : t("note.newBlock", { count: rir }),
      };
    }
    let reps = hit ? last[0]!.targetReps + 1 : last[0]!.targetReps;
    if (fb > 0) reps += 1;
    if (fb < 0) reps = Math.max(lo, reps - 2);
    reps = Math.min(Math.max(lo, reps), Math.max(hi, best + 1));
    return { weight: 0, reps, rir, note: hit ? noteFor(ex, "note.oneMoreRep") : noteFor(ex, "note.sameAgain") };
  }

  if (!last) {
    const directKnown = !!profile.knownMaxes?.[ex.id];
    const cousin = directKnown ? null : cousinStart(ex, events, now);
    const e1 = cousin ? cousin.e1rm : startE1rm(ex, profile, now);
    const reps = lo;
    const known = directKnown || !!profile.knownMaxes?.[KNOWN_LIFTS[ex.pattern as keyof typeof KNOWN_LIFTS]];
    return {
      weight: roundLoad(weightFor(e1, reps, rir + FIRST_RIR), ex, gym).kg,
      reps,
      rir,
      note: cousin ? t("note.fromLift", { name: inSentence(cousin.from.name, true) }) : known ? t("note.fromNumbers") : t("note.cautious"),
    };
  }

  const lastWeight = Math.max(...last.map((s) => s.weight));
  const lastTarget = last[0]!.targetReps;
  const allHit = last.every((s) => s.reps >= s.targetReps);
  const bigMiss = last.some((s) => s.reps <= s.targetReps - 2);
  const fb = lastFeedback(events, ex.id, last[0]!.sessionId) || effortSignal(events, last);

  // After the first session, if it showed the cautious start was light (felt too easy, two or more
  // reps over target, or the lifter raised the weight), jump to what the logged sets show instead of
  // one step at a time. Capped at +25% to stay safe.
  const light =
    fb > 0 || last.some((s) => s.reps >= s.targetReps + 2 || (s.targetWeight !== undefined && s.weight > s.targetWeight + 1e-6));
  if (past.length === 1 && light && !wk.deload && !bigMiss && fb >= 0) {
    // The first session aimed FIRST_RIR further from failure: "too easy" means that margin was real.
    const extra = fb > 0 ? FIRST_RIR : 0;
    const shown = Math.max(...last.map((s) => epley(s.weight, s.reps, s.rir + extra)));
    const w = roundLoad(Math.min(weightFor(shown, lo, rir), lastWeight * 1.25), ex, gym).kg;
    if (w > stepLoad(lastWeight, 1, ex, gym) + 1e-6) return { weight: w, reps: lo, rir, note: t("note.calibrated") };
  }

  if (wk.deload) {
    const w = roundLoad(lastWeight * 0.9, ex, gym).kg;
    return { weight: w, reps: lo, rir, note: t("note.deloadLighter") };
  }

  // Starting a new build block after a peak week (RIR 0–1 → RIR 3): reset reps to the bottom of the range (or step
  // weight down one notch when already near the bottom) so leaving 3 reps in reserve is achievable and builds past
  // the last block's peak over the coming weeks.
  if (isNewBlockEase(wk, past, bigMiss, fb)) {
    const easeWeight = (allHit && lastTarget >= hi) || lastTarget > lo + 1 ? lastWeight : stepLoad(lastWeight, -1, ex, gym);
    return {
      weight: roundLoad(easeWeight, ex, gym).kg,
      reps: lo,
      rir,
      note: TIMED.has(ex.id) ? t("note.timedNewBlock") : t("note.newBlock", { count: rir }),
    };
  }

  const steppedUp = stepLoad(lastWeight, 1, ex, gym);
  const canStepUp = steppedUp > lastWeight + 1e-6;
  let weight = lastWeight;
  // At the gym's heaviest available load, keep progressing reps past the top of the range rather than resetting.
  let reps = canStepUp ? Math.min(hi, Math.max(lo, lastTarget)) : Math.max(lo, lastTarget);
  let note = noteFor(ex, "note.sameAgain");
  if (bigMiss || fb < 0) {
    weight = stepLoad(lastWeight, -1, ex, gym);
    reps = lo;
    note = fb < 0 ? t("note.tooHard") : noteFor(ex, "note.missedTwo");
  } else if (allHit && (lastTarget >= hi || fb > 0)) {
    if (canStepUp) {
      weight = steppedUp;
      reps = lo;
      note = fb > 0 && lastTarget < hi ? t("note.feltEasy") : noteFor(ex, "note.topOfRange");
    } else {
      reps = Math.max(hi, lastTarget) + 1;
      note = noteFor(ex, "note.oneMoreRep");
    }
  } else if (allHit) {
    reps = Math.min(hi, lastTarget + 1);
    note = noteFor(ex, "note.oneMoreRep");
  }
  return { weight: roundLoad(weight, ex, gym).kg, reps, rir, note };
}
