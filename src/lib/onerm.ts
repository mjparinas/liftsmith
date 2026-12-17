import { dedupe } from "./derive";
import { estimate, weightForReps } from "./e1rm";
import { eventLog } from "./eventIndex";
import { EXERCISE_BY_ID } from "./exercises";
import { t } from "./i18n";
import { TIMED } from "./progression";
import { currentKg } from "./tdee";
import type { AppEvent, Profile, SetEvent } from "./types";

// One-rep max estimates for the Progress screen's calculator (Melvin, 2026-11-09: "use the latest research
// and algorithms, use as much existing data as possible").
//
// How a set becomes an estimate:
//  1. Reps to failure = reps done + reps in reserve. The RIR comes from what the lifter said afterwards
//     (an effort event), else from what happened (an AMRAP, challenge or missed set went to failure; extra
//     reps over the target used some of the planned reserve), else the plan's RIR. Imported and web-logged
//     sets have no real RIR, so they get the default and count for less.
//  2. The formula depends on the rep range. Up to 10 reps to failure, Brzycki and Epley are the most
//     accurate of the classic equations (LeSuer 1997, Reynolds 2006); above that Mayhew and Wathan hold up
//     better. Each is averaged with Marzagao's 2026 weight-dependent equation, fitted on 303,494 near-failure
//     sets across 388 exercises, which was 17% more consistent than any classic formula.
//  3. Sets past 20 reps to failure are ignored (every formula drifts badly there), and sets past 12 count
//     for less. So do sets far from failure, because lifters misjudge reserve more the further they are
//     from failure (Refalo 2023).
//  4. Each session's best set is one data point. Today's estimate is a weighted mean of the best three of
//     the last 6 months, weighted for recency (6-week half-life), set quality and reps (closest to a
//     single counts most). Strength holds for about 3 weeks without training and then slowly fades
//     (Bosquet 2013), so older points are marked down about 1% a month after that.
//  5. A max entered at setup is used only while there are no logged sets for that lift.

const DAY = 86400_000;
export const WINDOW_DAYS = 180;
/** Reps to failure past this aren't used at all. */
export const MAX_RTF = 20;
/** Assumed reps in reserve for sets logged without one (web log, CSV import). Same as dashboard.ts's MANUAL_RIR. */
const ASSUMED_RIR = 2;

// The per-set formulas live in e1rm.ts (no imports), so derive.ts and the game can use them without a cycle.
export { allFormulas, estimate, FORMULAS, formulasFor, marzagao, weightForReps, type Formula, type FormulaId } from "./e1rm";

export type RirSource = "reported" | "failure" | "planned" | "assumed";

export interface SetEstimate {
  setId: string;
  sessionId: string;
  at: number;
  weight: number;
  reps: number;
  rir: number;
  rirSource: RirSource;
  rtf: number;
  e1rm: number;
  /** 0 to 1: how much this set's estimate is trusted. */
  quality: number;
}

/** What a logged set says about reps in reserve, and where that came from. */
export function rirOf(s: SetEvent, reported?: number): { rir: number; source: RirSource } {
  if (reported !== undefined) return { rir: Math.max(0, Math.min(4, reported)), source: "reported" };
  if (s.amrap || s.challenge || (s.targetReps > 0 && s.reps < s.targetReps)) return { rir: 0, source: "failure" };
  // Logged live sets carry when they started; web-logged and imported ones don't.
  if (s.startedAt === undefined) return { rir: ASSUMED_RIR, source: "assumed" };
  const extra = Math.max(0, s.reps - s.targetReps);
  return { rir: Math.max(0, Math.min(4, s.rir - extra)), source: "planned" };
}

/** How much a set's estimate is trusted: close to failure, low reps, a known RIR. */
export function qualityOf(rtf: number, rir: number, source: RirSource): number {
  const reps = rtf <= 6 ? 1 : rtf <= 12 ? 1 - (rtf - 6) * 0.05 : 0.7 - (rtf - 12) * 0.06;
  const reserve = 1 / (1 + 0.25 * rir);
  const src = source === "reported" || source === "failure" ? 1 : source === "planned" ? 0.85 : 0.6;
  return Math.max(0.05, reps * reserve * src);
}

/** Sets that can say something about a 1RM: loaded, counted in reps, not done light for an injury. */
function usable(s: SetEvent): boolean {
  const ex = EXERCISE_BY_ID.get(s.exerciseId);
  return !!ex && !TIMED.has(s.exerciseId) && s.weight > 0 && s.reps >= 1 && !s.injuryPct;
}

/** Every usable set of the lifter's history turned into an estimate, oldest first. */
export function setEstimates(events: readonly AppEvent[], exerciseId?: string): SetEstimate[] {
  // Deduped once per list, then one walk groups every lift (eventIndex.ts). A strength score used to sort and
  // scan the whole history again for each exercise done in the last six months.
  const log = eventLog(dedupe(events));
  const effort = log.effortRir;
  const out: SetEstimate[] = [];
  const sets = exerciseId ? (log.byExercise.get(exerciseId) ?? []) : log.sets;
  for (const s of sets) {
    if (!usable(s)) continue;
    const { rir, source } = rirOf(s, effort.get(s.id));
    const rtf = s.reps + rir;
    if (rtf > MAX_RTF) continue;
    out.push({
      setId: s.id,
      sessionId: s.sessionId,
      at: s.at,
      weight: s.weight,
      reps: s.reps,
      rir,
      rirSource: source,
      rtf,
      e1rm: estimate(s.weight, rtf),
      quality: qualityOf(rtf, rir, source),
    });
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Each session's most trusted high estimate (estimate × quality), oldest first: the trend line. */
export function sessionBests(sets: readonly SetEstimate[]): SetEstimate[] {
  const by = new Map<string, SetEstimate>();
  for (const s of sets) {
    const cur = by.get(s.sessionId);
    if (!cur || s.e1rm * (0.5 + 0.5 * s.quality) > cur.e1rm * (0.5 + 0.5 * cur.quality)) by.set(s.sessionId, s);
  }
  return [...by.values()].sort((a, b) => a.at - b.at);
}

/** Share of strength kept after `days` without that point being refreshed: 1 for 3 weeks, then ~1% a month. */
export function detrain(days: number): number {
  return days <= 21 ? 1 : Math.max(0.85, 1 - ((days - 21) / 30) * 0.01);
}

export interface OneRm {
  exerciseId: string;
  /** Kilograms. */
  e1rm: number;
  /** Likely range, kilograms. */
  low: number;
  high: number;
  /** The set the estimate leans on most. */
  basis?: SetEstimate;
  /** "logged" from sets, "setup" from the max entered at setup. */
  source: "logged" | "setup";
  confidence: "high" | "medium" | "low";
  /** Session points used, for the trend chart. */
  trend: { at: number; e1rm: number }[];
  sessions: number;
}

export function oneRm(events: readonly AppEvent[], exerciseId: string, now: number, profile?: Pick<Profile, "knownMaxes">): OneRm | null {
  const bests = sessionBests(setEstimates(events, exerciseId));
  const trend = bests.map((b) => ({ at: b.at, e1rm: Math.round(b.e1rm * 10) / 10 }));
  const recent = bests.filter((b) => b.at >= now - WINDOW_DAYS * DAY);
  if (!recent.length) {
    const known = profile?.knownMaxes?.[exerciseId];
    if (!known) return null;
    return { exerciseId, e1rm: known, low: known * 0.92, high: known * 1.08, source: "setup", confidence: "low", trend, sessions: 0 };
  }
  const scored = recent.map((b) => {
    const days = Math.max(0, (now - b.at) / DAY);
    return { b, value: b.e1rm * detrain(days), weight: b.quality * Math.pow(0.5, days / 42) };
  });
  // The best three sessions (after detraining), so one easy day doesn't drag the estimate down.
  const top = [...scored].sort((a, b) => b.value - a.value).slice(0, 3);
  const wsum = top.reduce((s, x) => s + x.weight, 0);
  const e1rm = top.reduce((s, x) => s + x.value * x.weight, 0) / wsum;
  const basis = [...top].sort((a, b) => b.weight - a.weight)[0]!.b;
  // Error grows with reps to failure and with a guessed RIR; agreeing sessions shrink it.
  const base = basis.rtf <= 5 ? 0.03 : basis.rtf <= 10 ? 0.05 : 0.08;
  const guess = basis.rirSource === "assumed" ? 0.03 : basis.rirSource === "planned" ? 0.01 : 0;
  const values = top.map((x) => x.value);
  const spread = top.length > 1 ? (Math.max(...values) - Math.min(...values)) / e1rm / 2 : 0.02;
  const err = Math.min(0.15, base + guess + spread * 0.5);
  const confidence = err <= 0.05 && top.length >= 2 ? "high" : err <= 0.08 ? "medium" : "low";
  return {
    exerciseId,
    e1rm,
    low: e1rm * (1 - err),
    high: e1rm * (1 + err),
    basis,
    source: "logged",
    confidence,
    trend,
    sessions: recent.length,
  };
}

/** Every exercise with a usable estimate, most sessions first. */
export function allOneRms(events: readonly AppEvent[], now: number, profile?: Pick<Profile, "knownMaxes">): OneRm[] {
  const ids = new Set<string>();
  for (const e of events) if (e.type === "set" && usable(e as SetEvent)) ids.add((e as SetEvent).exerciseId);
  for (const id of Object.keys(profile?.knownMaxes ?? {})) if (EXERCISE_BY_ID.has(id)) ids.add(id);
  return [...ids]
    .map((id) => oneRm(events, id, now, profile))
    .filter((x): x is OneRm => !!x)
    .sort((a, b) => b.sessions - a.sessions || b.e1rm - a.e1rm);
}

/** The usual %1RM training table: reps 1 to 12 at 0 RIR. */
export function repTable(e1rm: number, maxReps = 12): { reps: number; weight: number; pct: number }[] {
  return Array.from({ length: maxReps }, (_, i) => {
    const w = weightForReps(e1rm, i + 1);
    return { reps: i + 1, weight: w, pct: Math.round((w / e1rm) * 100) };
  });
}

// --- DOTS (Melvin, 2026-11-09) ---------------------------------------------------------------------------
// The powerlifting total scaled by body weight, so lifters of any size compare. Coefficients are the
// published DOTS polynomial by Tim Konertz (BVDK), checked against OpenPowerlifting's crates/coefficients/src/dots.rs
// (body weight in kg, clamped to 40–210 kg for men and 40–150 kg for women).

const DOTS_COEF = {
  male: [-307.75076, 24.0900756, -0.1918759221, 0.0007391293, -0.000001093],
  female: [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706],
} as const;

export function dots(totalKg: number, bodyweightKg: number, sex: "male" | "female"): number {
  if (!(totalKg > 0) || !(bodyweightKg > 0)) return 0;
  const bw = Math.min(sex === "male" ? 210 : 150, Math.max(40, bodyweightKg));
  const [a, b, c, d, e] = DOTS_COEF[sex];
  const denom = a + b * bw + c * bw ** 2 + d * bw ** 3 + e * bw ** 4;
  return (totalKg * 500) / denom;
}

/** Rough DOTS levels used by lifters and coaches (not an official scale). */
export function dotsBand(score: number): string {
  if (score >= 500) return t("dots.band.elite");
  if (score >= 400) return t("dots.band.advanced");
  if (score >= 300) return t("dots.band.intermediate");
  if (score >= 200) return t("dots.band.novice");
  return t("dots.band.beginner");
}

export const DOTS_LIFTS = { squat: "back-squat", bench: "bench-press", deadlift: "deadlift" } as const;
export type DotsLift = keyof typeof DOTS_LIFTS;

export interface DotsReport {
  lifts: Record<DotsLift, OneRm | null>;
  total: number;
  bodyweight: number;
  score: number | null;
  sex: "male" | "female";
}

/** DOTS from the lifter's own estimated maxes. Null score until all three lifts have one. */
export function dotsFromData(
  events: readonly AppEvent[],
  profile: Pick<Profile, "bodyweight" | "knownMaxes" | "sex">,
  now: number,
  sex = profile.sex ?? "male",
): DotsReport {
  const lifts = Object.fromEntries(
    (Object.keys(DOTS_LIFTS) as DotsLift[]).map((k) => [k, oneRm(events, DOTS_LIFTS[k], now, profile)]),
  ) as Record<DotsLift, OneRm | null>;
  const total = Object.values(lifts).reduce((s, l) => s + (l?.e1rm ?? 0), 0);
  const bodyweight = currentKg(events, profile);
  const complete = Object.values(lifts).every((l) => !!l);
  return { lifts, total, bodyweight, score: complete ? dots(total, bodyweight, sex) : null, sex };
}
