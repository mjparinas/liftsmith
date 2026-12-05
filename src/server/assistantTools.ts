// The tools a connected AI assistant can call (docs/decisions/ai-assistant.md "Tools"). Every one only reads: none
// writes to the account or anywhere else (the only write a call makes is the link's "last read" time and the rate
// limit's count). Each tool names the scope it needs; a link without it doesn't see the tool. Answers are compact
// JSON in the lifter's unit and time zone, at most about 40,000 characters, and long lists come in pages.
import { activeInjuries, injuries, PART_LABEL } from "@/lib/injury";
import { fromCm, lengthUnit } from "@/lib/measure";
import { TIMED } from "@/lib/progression";
import type { AppEvent, SetEvent } from "@/lib/types";
import { weightIn } from "@/lib/unitMath";

import type { Scope } from "./assistantAuth";
import { dayIn, eventsBetween, findExercise, inZone, lifterOf, timeIn } from "./assistantData";
import { todaysPlan } from "./assistantPlan";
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

/** The sets of one workout, grouped by exercise in the order done (warm-ups left out), with the lifter's notes. */
function workoutDetail(row: WorkoutRow, events: readonly AppEvent[], snap: Snapshot) {
  const w = (kg: number) => weightIn(kg, snap.unit);
  const sets = events.filter((e): e is SetEvent => e.type === "set" && e.sessionId === row.sessionId);
  const byEx = new Map<string, SetEvent[]>();
  for (const s of sets) byEx.set(s.exerciseId, [...(byEx.get(s.exerciseId) ?? []), s]);
  let name = "";
  let note = "";
  const exNotes = new Map<string, string>();
  const ratings = new Map<string, number>();
  for (const e of events) {
    if (e.type === "sessionNote" && e.sessionId === row.sessionId) {
      name = e.name ?? name;
      note = e.text ?? note;
    } else if (e.type === "note" && e.sessionId === row.sessionId) exNotes.set(e.exerciseId, e.text);
    else if (e.type === "feedback" && e.sessionId === row.sessionId) ratings.set(e.exerciseId, e.rating);
  }
  const feel = (r: number | undefined) => (r === -1 ? "too hard" : r === 1 ? "too easy" : r === 0 ? "about right" : undefined);
  return {
    ...(name ? { name } : {}),
    ...(note ? { note: note.slice(0, 500) } : {}),
    exercises: [...byEx].map(([id, list]) => {
      const timed = TIMED.has(id);
      return {
        exercise: snap.names[id] ?? id,
        // [weight, reps] per set; for holds, carries and cardio the second number is seconds.
        sets: list.map((s) => [w(s.weight), s.reps, ...(s.tag ? [s.tag] : [])]),
        ...(timed ? { secondsNotReps: true } : {}),
        ...(exNotes.get(id) ? { note: exNotes.get(id)!.slice(0, 300) } : {}),
        ...(feel(ratings.get(id)) ? { felt: feel(ratings.get(id)) } : {}),
      };
    }),
  };
}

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
      ...(details ? workoutDetail(r, events, snap) : { exercises: r.exercises.map((id) => snap.names[id] ?? id) }),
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
  return {
    exercise: snap.names[id] ?? id,
    unit: snap.unit,
    ...(best ? { estimatedMax: { ...best, id: undefined } } : {}),
    timesTrained: snap.workouts.filter((r) => r.exercises.includes(id)).length,
    sessions: rows.map((r, i) => {
      const d = workoutDetail(r, spans[i] ?? [], snap);
      return { start: timeIn(r.start, snap.tz), ...d.exercises.find((e) => e.exercise === (snap.names[id] ?? id)) };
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
  const days = intArg(a.days, 7, 730, 180);
  const l = await lifterOf(ctx.accountId, ctx.now);
  const events = await eventsBetween(ctx.accountId, ctx.scopes, ctx.now - days * DAY, ctx.now + DAY);
  const len = lengthUnit(l.unit);
  return {
    lengthUnit: len,
    bodyFat: events.flatMap((e) => (e.type === "bodyweight" && e.bodyFat !== undefined ? [{ on: dayIn(e.at, l.tz), pct: e.bodyFat }] : [])),
    measurements: events.flatMap((e) =>
      e.type === "measure" ? [{ on: dayIn(e.at, l.tz), site: e.site, value: Math.round(fromCm(e.cm, l.unit) * 10) / 10 }] : [],
    ),
  };
}

const HEALTH_LABEL: Record<string, string> = {
  sleep: "sleepHours",
  hrv: "hrvMs",
  restingHr: "restingHeartRate",
  breathing: "breathingRate",
  steps: "steps",
  vo2max: "vo2max",
};

async function recoveryReadings(ctx: ToolContext, a: Record<string, unknown>) {
  const days = intArg(a.days, 1, 90, 14);
  const l = await lifterOf(ctx.accountId, ctx.now);
  const events = await eventsBetween(ctx.accountId, ctx.scopes, ctx.now - days * DAY, ctx.now + DAY);
  // The newest reading of each metric per day wins (as on the phone, a re-read day keeps its latest number).
  const byDay = new Map<string, Record<string, number>>();
  for (const e of events) {
    if (e.type !== "health") continue;
    const key = HEALTH_LABEL[e.metric];
    if (!key) continue;
    byDay.set(e.day, { ...(byDay.get(e.day) ?? {}), [key]: Math.round(e.value * 10) / 10 });
  }
  return {
    days: [...byDay].sort(([x], [y]) => (x < y ? 1 : -1)).map(([day, v]) => ({ day, ...v })),
    checkIns: events.flatMap((e) =>
      e.type === "feel"
        ? [
            {
              at: timeIn(e.at, l.tz),
              energy: e.energy === -1 ? "low" : e.energy === 1 ? "great" : "okay",
              ...(e.sore ? { sore: true } : {}),
              ...(e.unwell ? { unwell: true } : {}),
            },
          ]
        : [],
    ),
  };
}

async function injuryList(ctx: ToolContext) {
  const l = await lifterOf(ctx.accountId, ctx.now);
  const events = await eventsBetween(ctx.accountId, ctx.scopes, ctx.now - 730 * DAY, ctx.now + DAY);
  return inZone(l, () => {
    const active = new Set(activeInjuries(events, ctx.now).map((i) => i.id));
    return {
      injuries: injuries(events, ctx.now)
        .slice(0, 20)
        .map((i) => ({
          part: PART_LABEL[i.part],
          since: dayIn(i.since, l.tz),
          active: active.has(i.id),
          ...(i.healedAt ? { healed: dayIn(i.healedAt, l.tz) } : {}),
          ...(i.returning ? { gradedReturn: true } : {}),
          painLast30Days: i.pain.filter((p) => p.at >= ctx.now - 30 * DAY).map((p) => ({ on: dayIn(p.at, l.tz), score: p.score })),
          painScale: "0 none to 10 worst",
        })),
    };
  });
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
      "Finished workouts, newest first, with every exercise's sets as [weight, reps]. Up to 20 a page: pass nextCursor back as cursor for older ones, or before (YYYY-MM-DD) to start from a date. Filter by exercise name. details=false gives just the summary lines.",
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
      "One exercise's history: best and today's estimated one-rep max, the heaviest weight for each rep count, and its last sessions set by set.",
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
    description: "Body fat readings and tape measurements (waist, hips, arms and more), shared by the lifter's choice.",
    scope: "body",
    inputSchema: { type: "object", properties: { days: daysArg(7, 730, 180) }, additionalProperties: false },
    run: bodyComposition,
  },
  {
    name: "get_recovery",
    title: "Recovery readings",
    description:
      "Sleep, HRV, resting heart rate, breathing rate, steps and VO2 max by day from the lifter's health app, and their pre-workout check-ins, shared by the lifter's choice.",
    scope: "recovery",
    inputSchema: { type: "object", properties: { days: daysArg(1, 90, 14) }, additionalProperties: false },
    run: recoveryReadings,
  },
  {
    name: "get_injuries",
    title: "Injuries and pain",
    description:
      "Injuries the lifter logged (active and healed) and their pain ratings over the last 30 days, shared by the lifter's choice.",
    scope: "injuries",
    inputSchema: noArgs,
    run: injuryList,
  },
];

/** The tools a link with these scopes may call. */
export const toolsFor = (scopes: readonly Scope[]) => TOOLS.filter((t) => scopes.includes(t.scope));
