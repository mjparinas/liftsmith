// The tools a connected AI assistant can call (docs/decisions/ai-assistant.md "Tools"). Every one only reads: none
// writes to the account or anywhere else (the only write a call makes is the link's "last read" time and the rate
// limit's count). Each tool names the scope it needs; a link without it doesn't see the tool. Answers are compact
// JSON in the lifter's unit and time zone, at most about 40,000 characters, and long lists come in pages.
import type { AppEvent } from "@/lib/types";
import { weightIn } from "@/lib/unitMath";

import type { Scope } from "./assistantAuth";
import { dayIn, eventsBetween, findExercise, gymsOf, lifterOf, timeIn } from "./assistantData";
import { todaysPlan } from "./assistantPlan";
import {
  bodyRead,
  customExercisesRead,
  foodRead,
  gymsRead,
  injuriesRead,
  progressRead,
  recoveryRead,
  stretchesRead,
  trainingContext,
  workoutDetail,
} from "./assistantReads";
import { snapshotFor, type Snapshot, type WorkoutRow } from "./assistantSnapshot";

export const MAX_CHARS = 40_000;
const DAY = 86_400_000;

export interface ToolContext {
  accountId: string;
  scopes: readonly Scope[];
  now: number;
}

export interface ToolDef {
  name: string;
  title: string;
  description: string;
  scope: Scope;
  inputSchema: Record<string, unknown>;
  run: (ctx: ToolContext, args: Record<string, unknown>) => Promise<unknown>;
}

/** A tool's answer that is a message to pass on, not data (no plan yet, an unknown exercise). */
export class ToolMessage extends Error {}

const intArg = (v: unknown, lo: number, hi: number, fallback: number) =>
  typeof v === "number" && Number.isInteger(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
const noArgs = { type: "object", properties: {}, additionalProperties: false };
const daysArg = (lo: number, hi: number, d: number) => ({
  type: "integer",
  minimum: lo,
  maximum: hi,
  default: d,
  description: `How many days back, ${lo} to ${hi}.`,
});

const summaryOf = (r: WorkoutRow, snap: Snapshot) => ({
  start: timeIn(r.start, snap.tz),
  minutes: Math.round(r.seconds / 60),
  sets: r.sets,
  volume: r.volume,
  newBests: r.prs,
});

async function listWorkouts(ctx: ToolContext, a: Record<string, unknown>) {
  const snap = await snapshotFor(ctx.accountId, ctx.scopes, ctx.now);
  const limit = intArg(a.limit, 1, 20, 10);
  const details = a.details !== false;
  let rows = snap.workouts;
  if (typeof a.cursor === "string" && /^\d{1,15}$/.test(a.cursor)) rows = rows.filter((r) => r.start < Number(a.cursor));
  else if (typeof a.before === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a.before))
    rows = rows.filter((r) => dayIn(r.start, snap.tz) < a.before!);
  if (typeof a.exercise === "string" && a.exercise.trim()) {
    const id = findExercise(a.exercise, snap.names);
    if (!id) throw new ToolMessage(`No exercise called "${a.exercise.slice(0, 80)}" in this lifter's log.`);
    rows = rows.filter((r) => r.exercises.includes(id));
  }
  const page = rows.slice(0, limit);
  let events: AppEvent[] = [];
  const detailOpts = details
    ? { scopes: ctx.scopes, gyms: await gymsOf(ctx.accountId), routines: (await lifterOf(ctx.accountId, ctx.now)).profile.routines }
    : null;
  if (details && page.length) {
    const from = Math.min(...page.map((r) => r.start)) - 60_000;
    const to = Math.max(...page.map((r) => r.start + r.seconds * 1000)) + 3 * 3_600_000;
    events = await eventsBetween(ctx.accountId, ctx.scopes, from, to);
  }
  const out: Record<string, unknown>[] = [];
  let size = 200;
  for (const r of page) {
    const item = {
      ...summaryOf(r, snap),
      ...(details && detailOpts
        ? workoutDetail(r, events, snap, detailOpts)
        : { exercises: r.exercises.map((id) => snap.names[id] ?? id) }),
    };
    size += JSON.stringify(item).length;
    if (out.length && size > MAX_CHARS - 2_000) break;
    out.push(item);
  }
  const last = page[out.length - 1];
  const more = rows.length > out.length;
  return {
    unit: snap.unit,
    timeZone: snap.tz,
    workouts: out,
    ...(more && last ? { nextCursor: String(last.start) } : {}),
    totalWorkouts: snap.workouts.length,
  };
}

async function exerciseHistory(ctx: ToolContext, a: Record<string, unknown>) {
  const snap = await snapshotFor(ctx.accountId, ctx.scopes, ctx.now);
  const id = findExercise(a.exercise, snap.names);
  if (!id) throw new ToolMessage(`No exercise matches "${String(a.exercise ?? "").slice(0, 80)}".`);
  const rows = snap.workouts.filter((r) => r.exercises.includes(id)).slice(0, intArg(a.sessions, 1, 20, 8));
  const best = snap.bests.find((b) => b.id === id);
  // Each session's own span, read by time, so a lift trained twice a year doesn't read the months between.
  const spans = await Promise.all(
    rows.map((r) => eventsBetween(ctx.accountId, ctx.scopes, r.start - 60_000, r.start + r.seconds * 1000 + 3 * 3_600_000)),
  );
  const detailOpts = {
    scopes: ctx.scopes,
    gyms: await gymsOf(ctx.accountId),
    routines: (await lifterOf(ctx.accountId, ctx.now)).profile.routines,
  };
  const custom = (await customExercisesRead(ctx.accountId, ctx.scopes)).exercises.find((e) => e.name === (snap.names[id] ?? id));
  return {
    exercise: snap.names[id] ?? id,
    unit: snap.unit,
    ...(best ? { estimatedMax: { ...best, id: undefined } } : {}),
    ...(custom ? { custom: true, primary: custom.primary, secondary: custom.secondary, load: custom.load } : {}),
    timesTrained: snap.workouts.filter((r) => r.exercises.includes(id)).length,
    sessions: rows.map((r, i) => {
      const d = workoutDetail(r, spans[i] ?? [], snap, detailOpts);
      return {
        start: timeIn(r.start, snap.tz),
        ...(d.name ? { workout: d.name } : {}),
        ...d.exercises.find((e) => e.exercise === (snap.names[id] ?? id)),
      };
    }),
  };
}

async function bodyWeight(ctx: ToolContext, a: Record<string, unknown>) {
  const days = intArg(a.days, 7, 730, 90);
  const l = await lifterOf(ctx.accountId, ctx.now);
  const events = await eventsBetween(ctx.accountId, ctx.scopes, ctx.now - days * DAY, ctx.now + DAY);
  const list = events.flatMap((e) => (e.type === "bodyweight" ? [e] : []));
  return {
    unit: l.unit,
    weighIns: list.map((e) => ({
      on: dayIn(e.at, l.tz),
      weight: Math.round(weightIn(e.kg, l.unit) * 10) / 10,
      ...(e.bodyFat !== undefined && ctx.scopes.includes("body") ? { bodyFatPct: e.bodyFat } : {}),
    })),
  };
}

async function bodyComposition(ctx: ToolContext, a: Record<string, unknown>) {
  return bodyRead(ctx.accountId, ctx.scopes, ctx.now, intArg(a.days, 7, 730, 180));
}

async function recoveryReadings(ctx: ToolContext, a: Record<string, unknown>) {
  return recoveryRead(ctx.accountId, ctx.scopes, ctx.now, intArg(a.days, 1, 90, 14));
}

async function injuryList(ctx: ToolContext) {
  return injuriesRead(ctx.accountId, ctx.scopes, ctx.now);
}

/** Every tool, in the order an assistant sees them. */
export const TOOLS: readonly ToolDef[] = [
  {
    name: "get_overview",
    title: "Training overview",
    description:
      "Start here. The lifter's goal and experience, units and time zone, weekly workout goal and streak, where they are in their training block (deload or build week, reps in reserve), totals, last workout and body weight. Numbers match the Liftsmith app.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => {
      const s = await snapshotFor(ctx.accountId, ctx.scopes, ctx.now);
      return { ...s.overview, coachNotes: s.notes.length, summaryBuilt: timeIn(s.builtAt, s.tz) };
    },
  },
  {
    name: "get_todays_plan",
    title: "Today's workout",
    description:
      "Today's planned workout as the Liftsmith app shows it: each exercise with sets, reps, weight, rest and the reason it was picked, the day's push, as-planned or easy call, and the block week. The app sends it when it's opened, so it can be missing early in the day.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => {
      const p = await todaysPlan(ctx.accountId, ctx.scopes, ctx.now);
      if ("none" in p)
        throw new ToolMessage(
          p.none === "noPlan"
            ? "There's no workout planned for today (a rest day, or today's workout is done)."
            : "Today's plan hasn't reached Liftsmith yet. It's sent when the lifter opens the Liftsmith app (phone or web) while signed in.",
        );
      const l = await lifterOf(ctx.accountId, ctx.now);
      return { ...p.plan, sentAt: timeIn(p.updated, l.tz) };
    },
  },
  {
    name: "list_workouts",
    title: "Workouts",
    description:
      "Finished workouts, newest first, with every exercise's sets as [weight, reps], planned weight and reps, warm-ups, swaps, stretches, gym, the day's call and notes. Up to 20 a page: pass nextCursor back as cursor for older ones, or before (YYYY-MM-DD) to start from a date. Filter by exercise name. details=false gives just the summary lines. Heart rate is included only when recovery is shared; a lighter injury load only when injuries are shared.",
    scope: "training",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "integer", minimum: 1, maximum: 20, default: 10 },
        cursor: { type: "string", description: "nextCursor from the previous page." },
        before: { type: "string", description: "Only workouts before this local date, YYYY-MM-DD." },
        exercise: { type: "string", description: "Only workouts with this exercise (name or part of it)." },
        details: { type: "boolean", default: true },
      },
      additionalProperties: false,
    },
    run: listWorkouts,
  },
  {
    name: "get_exercise_history",
    title: "Exercise history",
    description:
      "One exercise's history: best and today's estimated one-rep max, the heaviest weight for each rep count, and its last sessions set by set, including custom exercises the lifter made.",
    scope: "training",
    inputSchema: {
      type: "object",
      properties: {
        exercise: { type: "string", description: 'The exercise\'s name, e.g. "bench press".' },
        sessions: { type: "integer", minimum: 1, maximum: 20, default: 8 },
      },
      required: ["exercise"],
      additionalProperties: false,
    },
    run: exerciseHistory,
  },
  {
    name: "get_personal_bests",
    title: "Estimated maxes and bests",
    description:
      "Every loaded lift's best and current estimated one-rep max (the app's own estimate) and the heaviest weight for each rep count, plus the newest personal bests.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => {
      const s = await snapshotFor(ctx.accountId, ctx.scopes, ctx.now);
      return { unit: s.unit, lifts: s.bests.slice(0, 60).map((b) => ({ ...b, id: undefined })), newestBests: s.recentBests };
    },
  },
  {
    name: "get_weekly_sets",
    title: "Sets per muscle",
    description:
      "This week's hard sets for each muscle against its goal for the week (the goal follows the training block), and the last eight weeks' sets per muscle.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => (await snapshotFor(ctx.accountId, ctx.scopes, ctx.now)).weekly,
  },
  {
    name: "get_coach_notes",
    title: "Coach's notes",
    description:
      "Liftsmith's coach's notes: what it noticed (fatigue building, stalled lifts, muscles short of their sets, the weekly goal at risk, what's working), the numbers behind it and one thing to do. Empty when nothing needs doing.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => ({ notes: (await snapshotFor(ctx.accountId, ctx.scopes, ctx.now)).notes }),
  },
  {
    name: "get_body_weight",
    title: "Body weight",
    description: "Weigh-ins over the last days (90 by default), in the lifter's unit.",
    scope: "training",
    inputSchema: { type: "object", properties: { days: daysArg(7, 730, 90) }, additionalProperties: false },
    run: bodyWeight,
  },
  {
    name: "get_body_composition",
    title: "Body fat and measurements",
    description:
      "Body fat readings, tape measurements (waist, hips, arms and more) and fitness tests (dead hang, one-leg stand, chair stand), shared by the lifter's choice.",
    scope: "body",
    inputSchema: { type: "object", properties: { days: daysArg(7, 730, 180) }, additionalProperties: false },
    run: bodyComposition,
  },
  {
    name: "get_recovery",
    title: "Recovery readings",
    description:
      "Sleep, HRV, resting heart rate, breathing rate, steps and VO2 max by day from the lifter's health app, pre-workout check-ins, workouts from other apps, and fitness age, shared by the lifter's choice.",
    scope: "recovery",
    inputSchema: { type: "object", properties: { days: daysArg(1, 90, 14) }, additionalProperties: false },
    run: recoveryReadings,
  },
  {
    name: "get_injuries",
    title: "Injuries and pain",
    description:
      "Injuries the lifter logged (active and healed), what each one does to exercises, graded return, and pain ratings, shared by the lifter's choice.",
    scope: "injuries",
    inputSchema: noArgs,
    run: injuryList,
  },
  {
    name: "get_training_context",
    title: "Training context",
    description:
      "How the lifter's plan is set up: adaptive, a program, a routine or a coach program; priorities, favourites, rest and rep preferences, known maxes, goals with their forecast, plateau fixes, saved routines, this week's planned days, the active gym and the training block.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => trainingContext(ctx.accountId, ctx.scopes, ctx.now),
  },
  {
    name: "get_gyms",
    title: "Gyms and equipment",
    description:
      "The lifter's gyms: name, equipment, bars, plates, dumbbells, kettlebells and machine step. Saved positions are never included.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => gymsRead(ctx.accountId, ctx.now),
  },
  {
    name: "get_progress",
    title: "Progress",
    description:
      "Derived progress: Forge Score and the lift to bring up, DOTS when squat, bench and deadlift all have a max, lift mastery stars, muscle recovery, recent lift trends with the next target and why, and stretch days.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => progressRead(ctx.accountId, ctx.scopes, ctx.now),
  },
  {
    name: "get_stretches",
    title: "Stretches",
    description: "Stretch sessions over the last days (30 by default): when, whether warm-up or cool-down, and how long.",
    scope: "training",
    inputSchema: { type: "object", properties: { days: daysArg(1, 180, 30) }, additionalProperties: false },
    run: async (ctx, a) => stretchesRead(ctx.accountId, ctx.scopes, ctx.now, intArg(a.days, 1, 180, 30)),
  },
  {
    name: "get_custom_exercises",
    title: "Custom exercises",
    description: "Exercises the lifter made: name, the muscles they work, how they are loaded, and whether they are a compound.",
    scope: "training",
    inputSchema: noArgs,
    run: async (ctx) => customExercisesRead(ctx.accountId, ctx.scopes),
  },
  {
    name: "get_food",
    title: "Food totals",
    description:
      "Daily calories, protein, carbs and fat a food app wrote to Health Connect or Apple Health, the week's average, the lifter's targets, and recent TDEE snapshots. Shared only when the lifter turns food on.",
    scope: "food",
    inputSchema: { type: "object", properties: { days: daysArg(7, 90, 21) }, additionalProperties: false },
    run: async (ctx, a) => foodRead(ctx.accountId, ctx.scopes, ctx.now, intArg(a.days, 7, 90, 21)),
  },
];

/** The tools a link with these scopes may call. */
export const toolsFor = (scopes: readonly Scope[]) => TOOLS.filter((t) => scopes.includes(t.scope));
