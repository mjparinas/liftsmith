// Public lifting goal and comeback calculators. Each builds a temporary workout history in memory and hands it
// to the app's own engine (goals.ts, layoff.ts), so the website and the app give the same numbers. Nothing is stored.
import { defaultProfile, makeGym } from "./defaults";
import { estimate } from "./e1rm";
import { EXERCISE_BY_ID } from "./exercises";
import { forecast, project, TYPICAL_MONTHLY } from "./goals";
import { layoff, RAMP_SESSIONS } from "./layoff";
import { roundLoad } from "./loads";
import { stringToolQuery, toKg, validNum } from "./publicToolQuery";
import type { Experience, SetEvent, Unit } from "./types";

const DAY = 86_400_000;
const MONTH = 30.44 * DAY;
// A fixed moment: only the differences between times matter, and the server and browser render the same result.
const NOW = Date.UTC(2026, 5, 17, 12);

export const GOAL_LIFTS = [
  ["bench-press", "Bench press"],
  ["back-squat", "Squat"],
  ["deadlift", "Deadlift"],
  ["overhead-press", "Overhead press"],
  ["barbell-row", "Barbell row"],
] as const;
export type GoalLift = (typeof GOAL_LIFTS)[number][0];

export const EXPERIENCE_OPTIONS = [
  ["new", "New"],
  ["intermediate", "Intermediate"],
  ["advanced", "Advanced"],
] as const;

export type GoalToolState = {
  unit: Unit;
  lift: GoalLift;
  weight: string;
  reps: string;
  target: string;
  exp: Experience;
};

export const GOAL_DEFAULTS: GoalToolState = {
  unit: "lb",
  lift: "bench-press",
  weight: "175",
  reps: "5",
  target: "225",
  exp: "intermediate",
};

export function goalQuery(defaults: GoalToolState = GOAL_DEFAULTS) {
  return stringToolQuery(
    defaults,
    { unit: "u", lift: "l", weight: "w", reps: "r", target: "t", exp: "e" },
    { unit: ["kg", "lb"], lift: GOAL_LIFTS.map(([id]) => id), exp: EXPERIENCE_OPTIONS.map(([id]) => id) },
    ["weight", "target"],
  );
}

function setEvent(id: string, exerciseId: string, weight: number, reps: number, at: number): SetEvent {
  return { type: "set", id, sessionId: id, exerciseId, weight, reps, targetReps: reps, rir: 0, at };
}

export interface GoalResult {
  current: number;
  target: number;
  /** Weeks to the goal: faster, likely and slower pace. Null when it's more than five years away. */
  fast: number | null;
  likely: number | null;
  slow: number | null;
  rate: number;
  checkpoints: { months: number; low: number; mid: number; high: number }[];
}

export function liftingGoal(o: {
  lift: string;
  weight: number;
  reps: number;
  target: number;
  unit: Unit;
  exp: Experience;
  /** The unit of the target, when it differs from the unit of the weight. */
  targetUnit?: Unit;
}): GoalResult {
  const weight = toKg(o.weight, o.unit);
  const target = toKg(o.target, o.targetUnit ?? o.unit);
  const profile = { ...defaultProfile(NOW), experience: o.exp, unit: o.unit };
  const events = [setEvent("goal", o.lift, weight, o.reps, NOW)];
  const f = forecast({ exerciseId: o.lift, kg: target, by: NOW + 12 * MONTH }, events, profile, NOW);
  const build = Math.min(6, Math.max(3, profile.blockWeeks));
  const share = build / (build + 1);
  const weeks = (rate: number): number | null => {
    if (f.now >= target) return 0;
    for (let w = 1; w <= 260; w++) if (project(f.now, rate, (w * 7 * DAY) / MONTH, o.exp, share) >= target) return w;
    return null;
  };
  return {
    current: f.now,
    target,
    fast: weeks(f.rate * 1.5),
    likely: f.likelyAt === null ? null : Math.round((f.likelyAt - NOW) / (7 * DAY)),
    slow: weeks(f.rate * 0.5),
    rate: TYPICAL_MONTHLY[o.exp],
    checkpoints: [3, 6, 12].map((months) => ({
      months,
      low: project(f.now, f.rate * 0.5, months, o.exp, share),
      mid: project(f.now, f.rate, months, o.exp, share),
      high: project(f.now, f.rate * 1.5, months, o.exp, share),
    })),
  };
}

export const MAX_LIFT: Record<Unit, number> = { kg: 600, lb: 1320 };

export function goalFromState(s: GoalToolState, fixedTarget?: { value: number; unit: Unit }): GoalResult | null {
  const weight = validNum(s.weight, 1, MAX_LIFT[s.unit]);
  const reps = validNum(s.reps, 1, 12, true);
  const target = fixedTarget ? fixedTarget.value : validNum(s.target, 1, MAX_LIFT[s.unit]);
  if (weight === null || reps === null || target === null) return null;
  return liftingGoal({ lift: s.lift, weight, reps, target, unit: s.unit, exp: s.exp, targetUnit: fixedTarget?.unit });
}

export function weeksText(w: number | null): string {
  if (w === null) return "Over 5 years";
  if (w === 0) return "Reached";
  if (w < 9) return `${w} ${w === 1 ? "week" : "weeks"}`;
  const months = Math.round((w * 7) / 30.44);
  if (months < 24) return `${w} weeks`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return `${years} ${years === 1 ? "year" : "years"}${rest ? `, ${rest} ${rest === 1 ? "month" : "months"}` : ""}`;
}

export const estimatedMax = (weight: number, reps: number, unit: Unit) => estimate(toKg(weight, unit), reps);

// --- Returning after a break ---------------------------------------------------------------------------------

export const RETURN_EQUIPMENT = [
  ["barbell", "Barbell", "bench-press"],
  ["dumbbell", "Dumbbell (one hand)", "db-bench-press"],
  ["machine", "Machine or cable", "leg-press"],
] as const;
export type ReturnEquipment = (typeof RETURN_EQUIPMENT)[number][0];

export type ReturnToolState = { unit: Unit; weight: string; days: string; done: string; eq: ReturnEquipment };
export const RETURN_DEFAULTS: ReturnToolState = { unit: "kg", weight: "100", days: "21", done: "0", eq: "barbell" };
export const returnQuery = stringToolQuery(
  RETURN_DEFAULTS,
  { unit: "u", weight: "w", days: "d", done: "s", eq: "eq" },
  { unit: ["kg", "lb"], done: ["0", "1", "2", "3"], eq: RETURN_EQUIPMENT.map(([id]) => id) },
  ["weight"],
);

export interface ReturnSession {
  /** 0 for the first session back. */
  index: number;
  cut: number;
  kg: number;
}

export function returnWeights(o: { weight: number; unit: Unit; days: number; eq: ReturnEquipment }): {
  before: number;
  cut: number;
  weeks: number;
  sessions: ReturnSession[];
} {
  const before = toKg(o.weight, o.unit);
  const id = RETURN_EQUIPMENT.find(([eq]) => eq === o.eq)![2];
  const ex = EXERCISE_BY_ID.get(id)!;
  const gym = makeGym("commercial", o.unit, "tool");
  // The public calculator doesn't know the visitor's gym: extend the rack and plates for lifters above the default kit.
  const dbStep = o.unit === "kg" ? 2 : 5;
  while (gym.dumbbells[gym.dumbbells.length - 1]! < o.weight) gym.dumbbells.push(gym.dumbbells[gym.dumbbells.length - 1]! + dbStep);
  const plateTotal = gym.plates.reduce((sum, p) => sum + p.weight * p.count, 0);
  if (o.weight > plateTotal) {
    const extra = Math.ceil((o.weight - plateTotal) / gym.plates[0]!.weight / 2) * 2 + 2;
    gym.plates[0] = { ...gym.plates[0]!, count: gym.plates[0]!.count + extra };
  }
  const start = NOW - (o.days + 10) * DAY;
  const back = start + o.days * DAY;
  const events: SetEvent[] = [setEvent("before", id, before, 5, start)];
  const first = layoff(ex, events, back);
  const sessions: ReturnSession[] = [];
  for (let i = 0; i <= RAMP_SESSIONS; i++) {
    const lay = layoff(ex, [...events], back + i * DAY);
    const cut = lay?.today ?? 0;
    sessions.push({ index: i, cut, kg: cut > 0 ? roundLoad(before * (1 - cut), ex, gym).kg : before });
    events.push(setEvent(`back-${i}`, id, before, 5, back + i * DAY));
  }
  return { before, cut: first?.cut ?? 0, weeks: first?.weeks ?? 0, sessions };
}
