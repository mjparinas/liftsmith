import { TIER_LABEL, type Achievement, type Tier } from "./achievements";
import type { Stats } from "./derive";
import { EXERCISE_BY_ID } from "./exercises";
import { goalStreak, type Streak } from "./game";
import { planSeconds, type Plan, type PlanItem } from "./generator";
import { masteryOf, setCounts } from "./mastery";
import { todayFeel, type Readiness } from "./readiness";
import { recovery } from "./recovery";
import { LARGE_MUSCLES, MUSCLES, type AppEvent, type Muscle, type Profile } from "./types";

// Habit hooks (Melvin, 2026-11-28): five behavioral tools pointed strictly at hitting the lifter's
// own weekly goal, never past recovery or onto Fatigued muscles:
//  1. Foot-in-the-door ("Just 1 lift"): a 10-minute single-compound starter with "keep going" after.
//  2. Explicit pre-commitment ("Lock in next session"): stored on Profile.nextCommit.
//  3. Goal-gradient / open loops: the closest mastery star, badge or weekly goal today's session closes.
//  4. Peak-window framing: honest readiness urgency when recovered big muscles peak (95%+).
//  5. Identity labeling: real consistency patterns (weekday chain, weekly-goal run, time-of-day habit).

const DAY = 86_400_000;
const HOUR = 3_600_000;
const WEEK = 7 * DAY;

/** Same local calendar day. */
function sameLocalDay(a: number, b: number): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}

// --- 1. Foot-in-the-door ("Just 1 lift") ------------------------------------------------------

/** Picks the single best starter lift from today's plan (first compound, else first item), capped at 3 sets. */
export function pickOneLift(plan: Plan): PlanItem | null {
  if (plan.items.length < 2) return null;
  const base = plan.items.find((it) => EXERCISE_BY_ID.get(it.exerciseId)?.compound) ?? plan.items[0];
  if (!base) return null;
  const sets = Math.min(base.sets, 3);
  const { group: _g, ...plain } = base;
  void _g;
  return {
    ...plain,
    sets,
    ...(plain.setTargets ? { setTargets: plain.setTargets.slice(0, sets) } : {}),
  };
}

/**
 * Splits today's plan into a 1-exercise "Just 1 lift" starter and the remaining exercises held in reserve,
 * so the lifter can tap "I'm warmed up — keep going" after the first lift or finish cleanly.
 */
export function makeOneLiftPlan(plan: Plan): { starter: Plan; rest: PlanItem[] } | null {
  const one = pickOneLift(plan);
  if (!one) return null;
  const rest = plan.items.filter((it) => it.exerciseId !== one.exerciseId);
  if (!rest.length) return null;
  const mins = Math.max(8, Math.round(planSeconds([one]) / 60));
  return {
    starter: {
      ...plan,
      items: [one],
      minutes: mins,
      estMinutes: mins,
    },
    rest,
  };
}

/**
 * Offer "Just 1 lift" when starting friction is high: low readiness / low energy, streak or weekly goal at
 * risk, 7+ quiet days, or a scheduled training day within 2 hours of (or past) the lifter's workout time.
 */
export function shouldOfferOneLift({
  now,
  profile,
  events,
  stats,
  preview,
  streak,
  readiness,
  days,
}: {
  now: number;
  profile: Pick<Profile, "calendar" | "daysPerWeek">;
  events: readonly AppEvent[];
  stats: Stats;
  preview: Plan | null;
  streak: Pick<Streak, "atRisk" | "needed">;
  readiness: Readiness | null;
  /** Scheduled training weekdays (0 = Sunday); defaults to profile.calendar?.days. */
  days?: readonly number[];
}): boolean {
  if (!preview || preview.items.length < 2 || preview.rehab) return false;
  const last = stats.sessions[0]?.start;
  if (last && sameLocalDay(last, now)) return false;
  if (readiness?.call === "recover") return true;
  if (todayFeel(events, now)?.energy === -1) return true;
  if (streak.atRisk && streak.needed > 0) return true;
  if (last && now - last >= 7 * DAY) return true;
  const d = new Date(now);
  const schedDays = days ?? profile.calendar?.days ?? [];
  if (schedDays.includes(d.getDay()) && streak.needed > 0) {
    const [h = 18, m = 0] = (profile.calendar?.time ?? "18:00").split(":").map(Number);
    const sched = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime();
    if (now >= sched - 2 * HOUR) return true;
  }
  return false;
}

// --- 3. Explicit pre-commitment ("Lock in next session") --------------------------------------

/** The active locked-in session if it hasn't passed yet (with a 6-hour grace window on its day). */
export function activeCommit(profile: Pick<Profile, "nextCommit">, now: number): { at: number; setAt: number } | null {
  const c = profile.nextCommit;
  if (!c || !(c.at > 0)) return null;
  if (now > c.at + 6 * HOUR) return null;
  return c;
}

export function commitIsToday(commit: { at: number } | null, now: number): boolean {
  return !!commit && sameLocalDay(commit.at, now);
}

// --- 4. Goal-gradient & Zeigarnik "open loops" ------------------------------------------------

export type OpenLoop =
  | { kind: "mastery"; exerciseId: string; exerciseName: string; setsLeft: number; star: number }
  | { kind: "badge"; id: string; name: string; tier: Tier; tierLabel: string; left: number; unit: "workouts" | "sets" }
  | { kind: "goal"; daysPerWeek: number };

/**
 * Finds the single closest open loop that today's workout can close:
 *  1. A lift mastery star reachable within today's planned sets for that exercise.
 *  2. A workout-count or set-count achievement badge 1 session (or today's sets) away.
 *  3. One workout left to hit the weekly days-per-week goal.
 */
export function closestOpenLoop({
  events,
  stats,
  profile,
  plan,
  achievementsList,
  now,
}: {
  events: readonly AppEvent[];
  stats: Stats;
  profile: Profile;
  plan?: Pick<Plan, "items"> | null;
  achievementsList?: readonly Achievement[];
  now: number;
}): OpenLoop | null {
  const items = plan?.items ?? [];
  if (items.length) {
    const counts = setCounts(events);
    let bestMastery: { exerciseId: string; exerciseName: string; setsLeft: number; star: number } | null = null;
    for (const it of items) {
      const ex = EXERCISE_BY_ID.get(it.exerciseId);
      if (!ex || ex.cardio) continue;
      const m = masteryOf(counts, it.exerciseId);
      if (m.next === null) continue;
      const left = m.next - m.sets;
      if (left > 0 && left <= it.sets) {
        if (!bestMastery || left < bestMastery.setsLeft) {
          bestMastery = { exerciseId: it.exerciseId, exerciseName: ex.name, setsLeft: left, star: m.stars + 1 };
        }
      }
    }
    if (bestMastery) return { kind: "mastery", ...bestMastery };
  }

  if (achievementsList?.length) {
    const todaySets = items.reduce((n, it) => n + it.sets, 0) || 12;
    for (const a of achievementsList) {
      if (a.hidden || !a.next || a.value <= 0) continue;
      const left = a.next.at - a.value;
      if (a.id === "workouts" && left === 1) {
        return { kind: "badge", id: a.id, name: a.name, tier: a.next.tier, tierLabel: TIER_LABEL[a.next.tier], left: 1, unit: "workouts" };
      }
      if (a.id === "sets" && left > 0 && left <= todaySets) {
        return { kind: "badge", id: a.id, name: a.name, tier: a.next.tier, tierLabel: TIER_LABEL[a.next.tier], left, unit: "sets" };
      }
    }
  }

  const streak = goalStreak(stats, profile, now);
  if (streak.needed === 1 && streak.thisWeek > 0) {
    return { kind: "goal", daysPerWeek: Math.max(1, profile.daysPerWeek) };
  }
  return null;
}

// --- 5. Peak-window framing -------------------------------------------------------------------

export interface PeakWindow {
  muscles: Muscle[];
  avgPct: number;
}

/**
 * Honest urgency from the recovery model: when a lifter has recent training (in the last 14 days),
 * hasn't trained today, still needs days for their weekly goal, and at least two big muscles have
 * climbed back to 95%+ recovery.
 */
export function peakWindow(events: readonly AppEvent[], stats: Stats, profile: Profile, now: number): PeakWindow | null {
  if (stats.sessions.length < 2) return null;
  const last = stats.sessions[0]?.start;
  if (!last || sameLocalDay(last, now) || now - last > 14 * DAY) return null;
  const streak = goalStreak(stats, profile, now);
  if (streak.needed <= 0) return null;
  const rec = recovery(events, now);
  const fresh = MUSCLES.filter((m) => LARGE_MUSCLES.has(m) && rec[m] >= 95).sort((a, b) => rec[b] - rec[a]);
  if (fresh.length < 2) return null;
  const top = fresh.slice(0, 3);
  const avgPct = Math.round(top.reduce((s, m) => s + rec[m], 0) / top.length);
  return { muscles: top, avgPct };
}

// --- 6. Identity labeling ---------------------------------------------------------------------

export type IdentityPattern =
  | { kind: "weekday"; weekday: number; weeks: number }
  | { kind: "goal"; daysPerWeek: number; weeks: number }
  | { kind: "timeOfDay"; slot: "morning" | "evening"; count: number; total: number };

/** Local week index (Monday- or Sunday-based) for consecutive-week checks. */
function localWeekKey(ms: number, firstDay: 0 | 1): number {
  const d = new Date(ms);
  const mid = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = (d.getDay() + 7 - firstDay) % 7;
  return Math.round((mid - diff * DAY) / WEEK);
}

/**
 * Reflects real, earned training identity back to the lifter:
 *  1. Weekday anchor: trained on the same weekday 4+ consecutive weeks (ending this week or last week).
 *  2. Weekly-goal identity: met their days-per-week goal 3+ weeks running.
 *  3. Time-of-day identity: 70%+ of their last 10 workouts started in the morning (<10:00) or evening (17:00+).
 */
export function identityPattern(stats: Stats, profile: Profile, now: number): IdentityPattern | null {
  if (stats.sessions.length < 4) return null;
  const first: 0 | 1 = profile.training?.weekStart === 0 ? 0 : 1;
  const curW = localWeekKey(now, first);

  // 1. Weekday chain (same weekday 4+ weeks running).
  const byDay = new Map<number, Set<number>>();
  for (const s of stats.sessions) {
    const wd = new Date(s.start).getDay();
    let set = byDay.get(wd);
    if (!set) {
      set = new Set();
      byDay.set(wd, set);
    }
    set.add(localWeekKey(s.start, first));
  }
  let bestChain: { weekday: number; weeks: number } | null = null;
  for (const [wd, weeks] of byDay) {
    const startW = weeks.has(curW) ? curW : weeks.has(curW - 1) ? curW - 1 : null;
    if (startW === null) continue;
    let run = 0;
    while (weeks.has(startW - run)) run++;
    if (run >= 4 && (!bestChain || run > bestChain.weeks)) bestChain = { weekday: wd, weeks: run };
  }
  if (bestChain) return { kind: "weekday", ...bestChain };

  // 2. Weekly goal streak identity (3+ weeks running).
  const streak = goalStreak(stats, profile, now);
  if (streak.weeks >= 3) {
    return { kind: "goal", daysPerWeek: Math.max(1, profile.daysPerWeek), weeks: streak.weeks };
  }

  // 3. Time-of-day identity (last 10 workouts, >= 70% morning or evening).
  const recent = stats.sessions.slice(0, 10);
  if (recent.length >= 10) {
    const morning = recent.filter((s) => new Date(s.start).getHours() < 10).length;
    if (morning >= 7) return { kind: "timeOfDay", slot: "morning", count: morning, total: recent.length };
    const evening = recent.filter((s) => new Date(s.start).getHours() >= 17).length;
    if (evening >= 7) return { kind: "timeOfDay", slot: "evening", count: evening, total: recent.length };
  }
  return null;
}
