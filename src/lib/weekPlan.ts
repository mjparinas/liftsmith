import { trainingDays } from "./calendar";
import type { Profile, WeekPlan, WeekPlanDay } from "./types";

// Plan my week (Melvin, 2026-11-29): the lifter picks this week's days, a time for each and the gym, and their
// reminders quote the plan back to them ("Your plan for this week, made on Sunday: ..."). A commitment device used
// openly: the lifter writes the plan, the app only repeats it, never guilt or a count of what was missed. Stored on
// the profile (`weekPlans`, synced like the rest of it), one plan per calendar week, at most this week and next.
// Details in docs/decisions/week-plan.md.

export type { WeekPlan, WeekPlanDay };

/** Planned times stay inside the reminder hours (messages.ts REMINDER_HOURS), so a reminder can go out at them. */
export const PLAN_HOURS = { min: 6, max: 21 } as const;
/** The time stepper moves by this many minutes. */
export const PLAN_STEP = 15;

/** The lifter's first day of the week (Settings › Workout preferences): 0 Sunday, else Monday. */
export const firstDayOf = (p: Pick<Profile, "training">): 0 | 1 => (p.training?.weekStart === 0 ? 0 : 1);

/** Local midnight at the start of `ms`'s day. */
export function dayStartLocal(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Local midnight `n` days after the local midnight `day` (daylight saving safe). */
export function addLocalDays(day: number, n: number): number {
  const d = new Date(day);
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Local midnight of the first day of the week holding `ms`. */
export function weekOf(ms: number, first: 0 | 1): number {
  const d = new Date(dayStartLocal(ms));
  return addLocalDays(d.getTime(), -((d.getDay() + 7 - first) % 7));
}

/** The seven local midnights of the week starting `week`. */
export const weekDays = (week: number): number[] => Array.from({ length: 7 }, (_, i) => addLocalDays(week, i));

/** "HH:MM" of a time. */
export function hhmm(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** The instant `time` ("HH:MM") on the local day starting `day`, kept inside the planning hours. */
export function atLocal(day: number, time: string): number {
  const [h = 18, m = 0] = time.split(":").map(Number);
  const mins = Math.min(PLAN_HOURS.max * 60, Math.max(PLAN_HOURS.min * 60, h * 60 + m));
  const d = new Date(day);
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return d.getTime();
}

/** A planned time moved by `steps` of PLAN_STEP minutes on its own day, within the planning hours. */
export function stepTime(at: number, steps: number): number {
  const d = new Date(at);
  const mins = d.getHours() * 60 + d.getMinutes() + steps * PLAN_STEP;
  const kept = Math.min(PLAN_HOURS.max * 60, Math.max(PLAN_HOURS.min * 60, Math.round(mins / PLAN_STEP) * PLAN_STEP));
  return atLocal(dayStartLocal(at), `${Math.floor(kept / 60)}:${kept % 60}`);
}

/** The plan for the week starting `week`, if there is one. Days are regrouped by the current week start. */
export function planFor(profile: Pick<Profile, "weekPlans" | "training">, week: number): WeekPlan | null {
  return rekeyPlans(profile.weekPlans, firstDayOf(profile))?.find((p) => p.week === week) ?? null;
}

/** True when two stored plan lists have the same weeks, days and times. */
export function samePlans(a: readonly WeekPlan[] | undefined, b: readonly WeekPlan[] | undefined): boolean {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  return a.every((p, i) => {
    const q = b[i]!;
    return (
      p.week === q.week &&
      p.setAt === q.setAt &&
      p.days.length === q.days.length &&
      p.days.every((d, j) => d.at === q.days[j]!.at && d.gymId === q.days[j]!.gymId && d.gym === q.days[j]!.gym)
    );
  });
}

/**
 * Rewrites stored week keys after the lifter changes Monday ↔ Sunday, so Today still finds the plan.
 * Days are grouped by the week that holds that calendar day: a Sunday-start Sunday belongs to the previous
 * Monday week, and the Monday after it belongs to the next one.
 */
export function rekeyPlans(plans: readonly WeekPlan[] | undefined, first: 0 | 1): WeekPlan[] | undefined {
  if (!plans?.length) return plans ? [...plans] : undefined;
  const buckets = new Map<number, WeekPlan>();
  for (const p of plans) {
    for (const d of p.days) {
      const week = weekOf(d.at, first);
      const hit = buckets.get(week);
      if (!hit) buckets.set(week, { week, days: [d], setAt: p.setAt });
      else {
        if (!hit.days.some((x) => dayStartLocal(x.at) === dayStartLocal(d.at))) hit.days.push(d);
        hit.setAt = Math.max(hit.setAt, p.setAt);
      }
    }
  }
  return [...buckets.values()].map((p) => ({ ...p, days: [...p.days].sort((a, b) => a.at - b.at) })).sort((a, b) => a.week - b.week);
}

/** This week's plan. */
export const currentPlan = (profile: Pick<Profile, "weekPlans" | "training">, now: number) =>
  planFor(profile, weekOf(now, firstDayOf(profile)));

/** Today's planned session, if any stored plan has one today (even after a Monday ↔ Sunday change). */
export function plannedToday(profile: Pick<Profile, "weekPlans" | "training">, now: number): WeekPlanDay | null {
  const today = dayStartLocal(now);
  const fromWeek = currentPlan(profile, now)?.days.find((d) => dayStartLocal(d.at) === today);
  if (fromWeek) return fromWeek;
  for (const p of profile.weekPlans ?? []) {
    const hit = p.days.find((d) => dayStartLocal(d.at) === today);
    if (hit) return hit;
  }
  return null;
}

/** Which week the sheet opens on: next week on the last day of this one, else this week. */
export function defaultWeek(now: number, first: 0 | 1): number {
  const week = weekOf(now, first);
  return dayStartLocal(now) === addLocalDays(week, 6) ? addLocalDays(week, 7) : week;
}

/**
 * A starting point for the sheet, and where it came from (said under the title, so the pre-fill says why):
 * the week's own plan, else last week's plan moved on a week, else the lifter's training days and time at their
 * gym. Days already gone are left out.
 */
export function draftPlan(
  profile: Pick<Profile, "weekPlans" | "calendar" | "daysPerWeek" | "activeGymId" | "training">,
  week: number,
  now: number,
  gymName?: (id: string) => string | undefined,
): { plan: WeekPlan; from: "saved" | "last" | "days" } {
  const today = dayStartLocal(now);
  const keep = (d: WeekPlanDay) => dayStartLocal(d.at) >= today;
  const saved = planFor(profile, week);
  if (saved) return { plan: { ...saved, days: saved.days.filter(keep) }, from: "saved" };
  const last = planFor(profile, addLocalDays(week, -7));
  const gym = profile.activeGymId
    ? { gymId: profile.activeGymId, ...(gymName?.(profile.activeGymId) ? { gym: gymName(profile.activeGymId) } : {}) }
    : {};
  if (last?.days.length) {
    const days = last.days.map((d) => {
      const day = addLocalDays(dayStartLocal(d.at), 7);
      return { ...d, at: atLocal(day, hhmm(d.at)) };
    });
    return { plan: { week, days: days.filter(keep), setAt: now }, from: "last" };
  }
  const wanted = trainingDays(profile);
  const time = profile.calendar?.time ?? "18:00";
  const days = weekDays(week)
    .filter((d) => wanted.includes(new Date(d).getDay()))
    .map((d) => ({ at: atLocal(d, time), ...gym }));
  return { plan: { week, days: days.filter(keep), setAt: now }, from: "days" };
}

/**
 * The profile's plans after saving `plan`: it replaces that week's, weeks before this one are dropped, and only
 * this week and next are kept. A plan with no days removes that week's plan.
 */
export function savePlan(profile: Pick<Profile, "weekPlans" | "training">, plan: WeekPlan, now: number): WeekPlan[] {
  const first = firstDayOf(profile);
  const thisWeek = weekOf(now, first);
  const days = [...plan.days].sort((a, b) => a.at - b.at);
  const others = (rekeyPlans(profile.weekPlans, first) ?? []).filter((p) => p.week !== plan.week && p.week >= thisWeek);
  const next = days.length ? [...others, { ...plan, days, setAt: now }] : others;
  return next.sort((a, b) => a.week - b.week).slice(0, 2);
}

/** Turns a day on or off in a draft: on takes the time of the nearest planned day (or the lifter's time) and the same gym. */
export function toggleDay(plan: WeekPlan, day: number, fallback: { time: string; gymId?: string; gym?: string }): WeekPlan {
  const has = plan.days.find((d) => dayStartLocal(d.at) === day);
  if (has) return { ...plan, days: plan.days.filter((d) => d !== has) };
  const near = [...plan.days].sort((a, b) => Math.abs(a.at - day) - Math.abs(b.at - day))[0];
  const time = near ? hhmm(near.at) : fallback.time;
  const gym = near
    ? { ...(near.gymId ? { gymId: near.gymId } : {}), ...(near.gym ? { gym: near.gym } : {}) }
    : { ...(fallback.gymId ? { gymId: fallback.gymId } : {}), ...(fallback.gym ? { gym: fallback.gym } : {}) };
  return { ...plan, days: [...plan.days, { at: atLocal(day, time), ...gym }].sort((a, b) => a.at - b.at) };
}

/** How a plan's day count sits against the weekly goal, for the sheet's one line. */
export function planFit(count: number, goal: number): "none" | "under" | "goal" | "over" {
  if (count === 0) return "none";
  const g = Math.max(1, goal);
  return count < g ? "under" : count === g ? "goal" : "over";
}

/** Each planned day's state this week, from the workouts' start times: done, today, coming up or gone by. */
export function planDays(
  plan: WeekPlan,
  starts: readonly number[],
  now: number,
): { day: WeekPlanDay; state: "done" | "today" | "next" | "past" }[] {
  const today = dayStartLocal(now);
  const trained = new Set(starts.map(dayStartLocal));
  return plan.days.map((day) => {
    const d = dayStartLocal(day.at);
    const state = trained.has(d) ? "done" : d === today ? "today" : d > today ? "next" : "past";
    return { day, state };
  });
}

/** Whether Today offers to plan: once a workout is done, no plan for the week the sheet would open on, not waved away. */
export function offerPlan(
  profile: Pick<Profile, "weekPlans" | "training">,
  workouts: number,
  now: number,
  dismissedWeek: number | null,
): number | null {
  if (workouts < 1) return null;
  const week = defaultWeek(now, firstDayOf(profile));
  if (planFor(profile, week) || dismissedWeek === week) return null;
  return week;
}

/**
 * What the reminder planner gets (messages.ts PlanInput.weekPlan): the weeks that have a plan, so the plan replaces the
 * usual training days there, and every planned session in them with its gym's name. Undefined when nothing's planned.
 */
export function planReminders(
  profile: Pick<Profile, "weekPlans" | "training">,
  now: number,
): { weeks: number[]; sessions: { at: number; gym?: string }[]; setAt: number } | undefined {
  const first = firstDayOf(profile);
  const thisWeek = weekOf(now, first);
  const plans = (rekeyPlans(profile.weekPlans, first) ?? []).filter((p) => p.week >= thisWeek && p.days.length);
  if (!plans.length) return undefined;
  return {
    weeks: plans.map((p) => p.week),
    sessions: plans.flatMap((p) => p.days.map((d) => ({ at: d.at, ...(d.gym ? { gym: d.gym.slice(0, 80) } : {}) }))).slice(0, 14),
    setAt: Math.max(...plans.map((p) => p.setAt)),
  };
}

/**
 * The next training session at or after `from`: in a planned week its next planned session, past a planned week
 * with nothing left the next week's plan or, without one, `usual(from)` from the start of that week; in a week with no
 * plan, `usual(from)`. `usual` gives the next start on the lifter's training days (calendar.ts nextStart).
 */
export function nextPlanned(
  profile: Pick<Profile, "weekPlans" | "training">,
  from: number,
  now: number,
  usual: (from: number) => number | null,
): number | null {
  const first = firstDayOf(profile);
  const plans = (rekeyPlans(profile.weekPlans, first) ?? []).filter((p) => p.week >= weekOf(now, first));
  let at = from;
  for (let i = 0; i < 3; i++) {
    const week = weekOf(at, first);
    const plan = plans.find((p) => p.week === week);
    if (!plan) {
      const u = usual(at);
      // The usual day may land in a later week that has a plan of its own.
      if (u === null || weekOf(u, first) === week || !plans.some((p) => p.week === weekOf(u, first))) return u;
      at = weekOf(u, first);
      continue;
    }
    const next = plan.days
      .map((d) => d.at)
      .filter((x) => x >= at)
      .sort((a, b) => a - b)[0];
    if (next !== undefined) return next;
    at = addLocalDays(week, 7);
  }
  return null;
}

/** The weekdays a plan trains on (0 = Sunday), for code that reads training days (Just 1 lift). */
export function planWeekdays(profile: Pick<Profile, "weekPlans" | "training" | "calendar" | "daysPerWeek">, now: number): number[] {
  const p = currentPlan(profile, now);
  return p ? p.days.map((d) => new Date(d.at).getDay()) : trainingDays(profile);
}
