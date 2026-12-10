// Extra read-only views for a connected AI assistant (docs/decisions/ai-assistant.md): set detail, the training
// context around the plan, gyms without a saved position, derived progress numbers, stretches, and the opt-in
// health views. Numbers come from the same functions as the app.
import { blockWeek } from "@/lib/block";
import { derive } from "@/lib/derive";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { fitnessAge } from "@/lib/fitnessAge";
import { foodTargets } from "@/lib/foodTargets";
import { forecast } from "@/lib/goals";
import { workoutName } from "@/lib/history";
import { activeInjuries, injuries, PART_LABEL } from "@/lib/injury";
import { liftSessions, liftTrend } from "@/lib/liftPage";
import { masteryOf, setCounts } from "@/lib/mastery";
import { fromCm, lengthUnit } from "@/lib/measure";
import { foodDays, weekIntake } from "@/lib/nutrition";
import { dotsFromData } from "@/lib/onerm";
import { activeFixes } from "@/lib/plateau";
import { programDayLabel, programState } from "@/lib/programs";
import { target, TIMED } from "@/lib/progression";
import { readiness } from "@/lib/readiness";
import { bandOf, recovery } from "@/lib/recovery";
import { scoreFocus, strength } from "@/lib/strength";
import { currentKg } from "@/lib/tdee";
import { healthExternal } from "@/lib/twin";
import {
  MUSCLE_LABEL,
  MUSCLES,
  type AppEvent,
  type EffortEvent,
  type Gym,
  type HrSeriesEvent,
  type PlanSource,
  type Profile,
  type Routine,
  type SessionEndEvent,
  type SessionStartEvent,
  type SetEvent,
  type WarmupEvent,
} from "@/lib/types";
import { weightIn } from "@/lib/unitMath";

import type { Scope } from "./assistantAuth";
import { allEvents, dayIn, eventsBetween, gymsOf, inZone, lifterOf, namesOf, timeIn, withCustomExercises } from "./assistantData";
import type { Snapshot, WorkoutRow } from "./assistantSnapshot";

const DAY = 86_400_000;
const r1 = (n: number) => Math.round(n * 10) / 10;

const nameOf = (id: string, names: Record<string, string>) => names[id] ?? EXERCISE_BY_ID.get(id)?.name ?? id;

export interface DetailOpts {
  scopes: readonly Scope[];
  gyms: readonly Gym[];
  routines: readonly Routine[] | undefined;
}

/** The sets of one workout, grouped by exercise, with the planned numbers and what was logged beside them. */
export function workoutDetail(row: WorkoutRow, events: readonly AppEvent[], snap: Snapshot, opts: DetailOpts) {
  const w = (kg: number) => weightIn(kg, snap.unit);
  const sets = events.filter((e): e is SetEvent => e.type === "set" && e.sessionId === row.sessionId);
  const byEx = new Map<string, SetEvent[]>();
  for (const s of sets) byEx.set(s.exerciseId, [...(byEx.get(s.exerciseId) ?? []), s]);
  const efforts = new Map<string, number>();
  for (const e of events) if (e.type === "effort") efforts.set((e as EffortEvent).setId, e.rir);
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
  const start = events.find((e): e is SessionStartEvent => e.type === "sessionStart" && e.sessionId === row.sessionId);
  const end = events.find((e): e is SessionEndEvent => e.type === "sessionEnd" && e.sessionId === row.sessionId);
  const planned = start ? workoutName(start, opts.routines) : null;
  const gym = start ? opts.gyms.find((g) => g.id === start.gymId)?.name : undefined;
  const swaps = events.flatMap((e) =>
    e.type === "swap" && e.sessionId === row.sessionId
      ? [{ from: nameOf(e.from, snap.names), to: nameOf(e.to, snap.names), notAvailableHere: e.avoid }]
      : [],
  );
  const stretches = events.flatMap((e) =>
    e.type === "stretch" && e.sessionId === row.sessionId ? [{ moment: e.moment, seconds: e.seconds, stretches: e.ids.length }] : [],
  );
  const series = events.find((e): e is HrSeriesEvent => e.type === "hrSeries" && e.sessionId === row.sessionId);
  const hr =
    opts.scopes.includes("recovery") && series
      ? {
          samples: series.bpm.length,
          ...(series.bpm.length
            ? {
                average: Math.round(series.bpm.reduce((s, n) => s + n, 0) / series.bpm.length),
                max: Math.max(...series.bpm),
                min: Math.min(...series.bpm),
              }
            : {}),
          points: downsample(series.bpm, 40),
        }
      : undefined;
  return {
    ...(name || planned ? { name: name || planned } : {}),
    ...(planned && name && planned !== name ? { plannedName: planned } : {}),
    ...(note ? { note: note.slice(0, 500) } : {}),
    ...(gym ? { gym } : {}),
    ...(start?.call ? { call: start.call } : {}),
    ...(start?.readiness !== undefined ? { readiness: Math.round(start.readiness) } : {}),
    ...(start?.callOverridden ? { callChanged: true } : {}),
    ...(start?.challenge ? { challenge: true } : {}),
    ...(start?.source ? { loggedAs: start.source } : {}),
    ...(start?.team ? { teamSession: start.team } : {}),
    ...(start?.program ? { program: start.program } : {}),
    ...(start?.routine ? { routineId: start.routine } : {}),
    ...(end?.avgHr !== undefined && opts.scopes.includes("recovery") ? { averageHeartRate: end.avgHr } : {}),
    ...(end?.maxHr !== undefined && opts.scopes.includes("recovery") ? { maxHeartRate: end.maxHr } : {}),
    ...(end?.minHr !== undefined && opts.scopes.includes("recovery") ? { minHeartRate: end.minHr } : {}),
    ...(end?.kcal !== undefined ? { caloriesBurned: Math.round(end.kcal) } : {}),
    ...(end?.workSec !== undefined ? { secondsUnderLoad: end.workSec } : {}),
    ...(end?.restSec !== undefined ? { secondsResting: end.restSec } : {}),
    ...(end?.parts?.length
      ? { parts: end.parts.map((p) => ({ kind: p.kind, seconds: Math.max(0, Math.round((p.end - p.start) / 1000)) })) }
      : {}),
    ...(swaps.length ? { swaps } : {}),
    ...(stretches.length ? { stretches } : {}),
    ...(hr ? { heartRate: hr } : {}),
    exercises: [...byEx].map(([id, list]) => {
      const warmups = events.filter((e): e is WarmupEvent => e.type === "warmup" && e.sessionId === row.sessionId && e.exerciseId === id);
      return {
        exercise: snap.names[id] ?? id,
        // [weight, reps] per set; for holds, carries and cardio the second number is seconds.
        sets: list.map((s) => [w(s.weight), s.reps, ...(s.tag ? [s.tag] : [])]),
        setDetails: list.map((s) => setDetail(s, w, efforts.get(s.id), opts.scopes)),
        ...(warmups.length ? { warmups: warmups.map((s) => ({ weight: w(s.weight), reps: s.reps })) } : {}),
        ...(TIMED.has(id) ? { secondsNotReps: true } : {}),
        ...(exNotes.get(id) ? { note: exNotes.get(id)!.slice(0, 300) } : {}),
        ...(feel(ratings.get(id)) ? { felt: feel(ratings.get(id)) } : {}),
      };
    }),
  };
}

function setDetail(s: SetEvent, w: (kg: number) => number, repsLeft: number | undefined, scopes: readonly Scope[]) {
  return {
    weight: w(s.weight),
    reps: s.reps,
    ...(s.tag ? { tag: s.tag } : {}),
    ...(s.targetWeight !== undefined ? { plannedWeight: w(s.targetWeight) } : {}),
    plannedReps: s.targetReps,
    plannedRepsInReserve: s.rir,
    ...(repsLeft !== undefined ? { repsLeft } : {}),
    ...(s.restSec !== undefined ? { restSec: s.restSec } : {}),
    ...(s.durationSec !== undefined ? { durationSec: s.durationSec } : {}),
    ...(s.repsL !== undefined ? { leftReps: s.repsL } : {}),
    ...(s.repsR !== undefined ? { rightReps: s.repsR } : {}),
    ...(s.implements ? { implements: s.implements } : {}),
    ...(s.distanceM !== undefined ? { distanceM: s.distanceM } : {}),
    ...(s.powerW !== undefined ? { powerW: s.powerW } : {}),
    ...(s.superset ? { superset: s.superset } : {}),
    ...(s.partId ? { part: s.partId } : {}),
    ...(s.amrap ? { amrap: true } : {}),
    ...(s.challenge ? { challenge: true } : {}),
    ...(s.comeback ? { comeback: true } : {}),
    ...(s.injuryPct !== undefined && scopes.includes("injuries") ? { injuryPct: s.injuryPct } : {}),
    ...(s.endSpeed !== undefined ? { endSpeed: s.endSpeed } : {}),
    ...(s.meanSpeed !== undefined ? { meanSpeed: s.meanSpeed } : {}),
    ...(s.failedRep ? { failedRep: true } : {}),
    ...(scopes.includes("recovery") && s.hrAvg !== undefined ? { heartRateAvg: s.hrAvg } : {}),
    ...(scopes.includes("recovery") && s.hrMax !== undefined ? { heartRateMax: s.hrMax } : {}),
    ...(scopes.includes("recovery") && s.hrEnd !== undefined ? { heartRateEnd: s.hrEnd } : {}),
  };
}

function downsample(values: readonly number[], max: number): number[] {
  if (values.length <= max) return [...values];
  const out: number[] = [];
  for (let i = 0; i < max; i++) out.push(values[Math.round((i * (values.length - 1)) / (max - 1))]!);
  return out;
}

export function gymOut(g: Gym) {
  return {
    name: g.name,
    unit: g.unit,
    equipment: g.equipment,
    bars: g.bars.map((b) => ({ name: b.name, weight: b.weight })),
    plates: g.plates.map((p) => ({ weight: p.weight, count: p.count })),
    dumbbells: g.dumbbells,
    kettlebells: g.kettlebells,
    machineStep: g.machineStep,
    ...(g.bumper ? { bumperPlates: true } : {}),
    ...(g.settings ? { machineSettings: g.settings } : {}),
    weightsShownIn: g.unit,
  };
}

export async function trainingContext(accountId: string, scopes: readonly Scope[], now: number) {
  const l = await lifterOf(accountId, now);
  const gyms = await gymsOf(accountId);
  const events = await allEvents(accountId, scopes);
  const names = namesOf(
    events,
    new Set([
      ...events.flatMap((e) => (e.type === "set" ? [e.exerciseId] : [])),
      ...(l.profile.routines ?? []).flatMap((r) => r.items.map((i) => i.exerciseId)),
      ...(l.profile.training?.favourites ?? []),
      ...Object.keys(l.profile.knownMaxes ?? {}),
    ]),
  );
  const p = l.profile;
  const src = p.planSource;
  return inZone(l, () => ({
    plan:
      !src || src.kind === "adaptive"
        ? { source: "adaptive" }
        : src.kind === "program"
          ? {
              source: "program",
              id: src.id,
              started: dayIn(src.startedAt, l.tz),
              ...programPlace(src, p, gyms, events, now, l.profile.activeGymId),
            }
          : src.kind === "routine"
            ? { source: "routine", name: (p.routines ?? []).find((r) => r.id === src.id)?.name ?? src.id }
            : {
                source: "coachProgram",
                title: src.title,
                weeks: src.weeks,
                started: dayIn(src.startedAt, l.tz),
                ...(src.inOrder ? { inOrder: true } : {}),
              },
    variability: p.variability,
    blockWeeks: p.blockWeeks,
    priorities: (p.training?.priorities ?? []).map((m) => MUSCLE_LABEL[m]),
    favourites: (p.training?.favourites ?? []).map((id) => nameOf(id, names)),
    preferences: {
      ...(p.training?.rest ? { rest: p.training.rest } : {}),
      ...(p.training?.reps ? { reps: p.training.reps } : {}),
      ...(p.training?.sets !== undefined ? { sets: p.training.sets } : {}),
      supersets: !!p.training?.supersets,
      heavyLiftsAlone: p.training?.bigAlone !== false,
      warmups: p.training?.warmups !== false,
      ...(p.training?.minutes !== undefined ? { defaultMinutes: p.training.minutes } : {}),
      weekStartsOn: l.weekStart === 0 ? "Sunday" : "Monday",
    },
    knownMaxes: Object.fromEntries(Object.entries(p.knownMaxes ?? {}).map(([id, kg]) => [nameOf(id, names), weightIn(kg ?? 0, l.unit)])),
    goals: (p.goals ?? []).map((g) => {
      const f = forecast(g, events, p, now);
      return {
        exercise: nameOf(g.exerciseId, names),
        target: weightIn(g.kg, l.unit),
        by: dayIn(g.by, l.tz),
        ...(g.doneAt ? { done: dayIn(g.doneAt, l.tz) } : {}),
        status: f.status,
        likely: weightIn(f.mid, l.unit),
        realisticByDate: weightIn(f.realistic, l.unit),
      };
    }),
    plateauFixes: (p.plateauFixes ?? []).map((f) => ({
      exercise: nameOf(f.exerciseId, names),
      kind: f.kind,
      started: dayIn(f.startedAt, l.tz),
      until: dayIn(f.until, l.tz),
      running: activeFixes([f], now).length > 0,
      ...(f.swapTo ? { swapTo: nameOf(f.swapTo, names) } : {}),
    })),
    routines: (p.routines ?? []).slice(0, 40).map((r) => ({
      name: r.name,
      ...(r.rehab ? { rehab: true } : {}),
      ...(r.rehab && scopes.includes("injuries") && r.rehabPart ? { rehabPart: PART_LABEL[r.rehabPart] } : {}),
      ...(r.rehabPlan ? { rehabPhase: r.rehabPlan.phase } : {}),
      exercises: r.items.map((i) => ({
        exercise: nameOf(i.exerciseId, names),
        sets: i.sets,
        ...(i.group ? { superset: i.group } : {}),
        ...(i.reps !== undefined ? { reps: i.reps } : {}),
        ...(i.repsTo !== undefined ? { repsTo: i.repsTo } : {}),
        ...(i.cue ? { cue: i.cue.slice(0, 80) } : {}),
      })),
      ...(r.parts?.length
        ? {
            parts: r.parts.map((part) => ({
              kind: part.kind,
              ...(part.stretches?.length ? { stretches: part.stretches } : {}),
              ...(part.exerciseId ? { exercise: nameOf(part.exerciseId, names) } : {}),
              ...(part.minutes !== undefined ? { minutes: part.minutes } : {}),
            })),
          }
        : {}),
    })),
    weekPlans: (p.weekPlans ?? []).map((plan) => ({
      weekOf: dayIn(plan.week, l.tz),
      days: plan.days.map((d) => ({
        at: timeIn(d.at, l.tz),
        ...(d.gym ? { gym: d.gym } : d.gymId ? { gym: gyms.find((g) => g.id === d.gymId)?.name } : {}),
      })),
    })),
    ...(p.nextCommit ? { nextSessionLockedIn: timeIn(p.nextCommit.at, l.tz) } : {}),
    ...(p.calendar ? { calendarDays: p.calendar.days, calendarTime: p.calendar.time } : {}),
    activeGym: gyms.find((g) => g.id === p.activeGymId)?.name ?? gyms[0]?.name ?? null,
    block: (() => {
      const wk = blockWeek(p, now);
      return { week: wk.week + 1, weeks: wk.length, deload: wk.deload, repsInReserve: wk.rir, label: wk.label };
    })(),
  }));
}

function programPlace(
  src: Extract<PlanSource, { kind: "program" }>,
  profile: Profile,
  gyms: readonly Gym[],
  events: readonly AppEvent[],
  now: number,
  activeGymId: string | undefined,
) {
  const gym = gyms.find((g) => g.id === activeGymId) ?? gyms[0];
  if (!gym) return {};
  const state = programState(src, { profile, gym, events, now });
  const label = programDayLabel(src.id, state.next);
  return {
    sessionsDone: state.n,
    ...(label ? { program: label.program, nextDay: label.day } : {}),
  };
}

export async function gymsRead(accountId: string, now: number) {
  const l = await lifterOf(accountId, now);
  const gyms = await gymsOf(accountId);
  return {
    active: gyms.find((g) => g.id === l.profile.activeGymId)?.name ?? null,
    gyms: gyms.map((g) => gymOut(g)),
  };
}

export async function progressRead(accountId: string, scopes: readonly Scope[], now: number) {
  const l = await lifterOf(accountId, now);
  const events = await allEvents(accountId, scopes);
  const gyms = await gymsOf(accountId);
  const gym = gyms.find((g) => g.id === l.profile.activeGymId) ?? gyms[0];
  return inZone(l, () =>
    withCustomExercises(events, () => {
      const stats = derive(events, now);
      const report = strength(events, l.profile, now, { adjustAge: l.profile.delight?.ageAdjust !== false });
      const focus = scoreFocus(report);
      const dots = l.profile.sex ? dotsFromData(events, l.profile, now, l.profile.sex) : null;
      const counts = setCounts(events);
      const names = namesOf(events, counts.keys());
      const rec = recovery(events, now);
      const recent = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
      return {
        unit: l.unit,
        forgeScore: {
          overall: report.overall,
          bandHint: report.overall,
          muscles: Object.fromEntries(
            Object.entries(report.muscles).map(([m, v]) => [MUSCLE_LABEL[m as keyof typeof MUSCLE_LABEL] ?? m, v]),
          ),
          lifts: report.lifts.slice(0, 20).map((x) => ({
            exercise: x.name,
            score: x.score,
            percentile: x.percentile,
            estimatedMax: r1(weightIn(x.e1rm, l.unit)),
          })),
          ...(focus ? { bringUp: { exercise: focus.name, score: focus.score, gap: focus.gap } } : {}),
        },
        ...(dots?.score != null
          ? {
              dots: {
                score: Math.round(dots.score),
                total: r1(weightIn(dots.total, l.unit)),
                bodyWeight: r1(weightIn(dots.bodyweight, l.unit)),
              },
            }
          : {}),
        mastery: [...counts.keys()]
          .map((id) => masteryOf(counts, id))
          .filter((m) => m.sets > 0)
          .sort((a, b) => b.stars - a.stars || b.sets - a.sets)
          .slice(0, 30)
          .map((m) => ({
            exercise: nameOf(m.exerciseId, names),
            sets: m.sets,
            stars: m.stars,
            nextStarAt: m.next,
          })),
        muscleRecovery: MUSCLES.map((m) => ({
          muscle: MUSCLE_LABEL[m],
          percent: rec[m],
          band: bandOf(rec[m]).band,
        })),
        trends: recent.map(([id]) => {
          const trend = liftTrend(liftSessions(events, id), now);
          const ex = EXERCISE_BY_ID.get(id);
          const next = ex && gym ? target(ex, events, l.profile, gym, now) : null;
          return {
            exercise: nameOf(id, names),
            trend: trend.kind,
            ...(trend.kind === "up" || trend.kind === "down" ? { percent: trend.pct } : {}),
            ...(trend.kind === "stalled" ? { weeks: trend.weeks } : {}),
            ...(next
              ? {
                  nextTime: {
                    weight: weightIn(next.weight, l.unit),
                    reps: next.reps,
                    repsInReserve: next.rir,
                    why: next.note,
                  },
                }
              : {}),
          };
        }),
        stretchDays: stats.stretchDays.slice(-20).map((at) => dayIn(at, l.tz)),
        bodyWeight: r1(weightIn(currentKg(events, l.profile), l.unit)),
      };
    }),
  );
}

export async function stretchesRead(accountId: string, scopes: readonly Scope[], now: number, days: number) {
  const l = await lifterOf(accountId, now);
  const events = await eventsBetween(accountId, scopes, now - days * DAY, now + DAY);
  return {
    stretches: events.flatMap((e) =>
      e.type === "stretch"
        ? [{ on: dayIn(e.at, l.tz), moment: e.moment, seconds: e.seconds, count: e.ids.length, ids: e.ids.slice(0, 20) }]
        : [],
    ),
  };
}

export async function injuriesRead(accountId: string, scopes: readonly Scope[], now: number) {
  const l = await lifterOf(accountId, now);
  const events = await allEvents(accountId, scopes);
  const names = namesOf(
    events,
    events.flatMap((e) =>
      e.type === "injuryRule" && e.exerciseId ? [e.exerciseId] : e.type === "pain" && e.exerciseId ? [e.exerciseId] : [],
    ),
  );
  return inZone(l, () => {
    const active = new Set(activeInjuries(events, now).map((i) => i.id));
    return {
      injuries: injuries(events, now)
        .slice(0, 20)
        .map((i) => ({
          part: PART_LABEL[i.part],
          since: dayIn(i.since, l.tz),
          active: active.has(i.id),
          ...(i.healedAt ? { healed: dayIn(i.healedAt, l.tz) } : {}),
          ...(i.returning
            ? {
                gradedReturn: true,
                returnStage: i.returning.stage,
                returnLoadPct: i.returning.pct,
                returnReadyToHeal: i.returning.readyToHeal,
                ...(i.returning.stopped ? { returnStopped: true } : {}),
              }
            : {}),
          rule: { action: i.all.action, ...(i.all.action === "light" ? { loadPct: i.all.pct } : {}) },
          exerciseRules: [...i.rules].map(([id, rule]) => ({
            exercise: nameOf(id, names),
            action: rule.action,
            ...(rule.action === "light" ? { loadPct: rule.pct } : {}),
          })),
          pain: i.pain.slice(-40).map((p) => ({ on: dayIn(p.at, l.tz), score: p.score })),
          painLast30Days: i.pain.filter((p) => p.at >= now - 30 * DAY).map((p) => ({ on: dayIn(p.at, l.tz), score: p.score })),
          painScale: "0 none to 10 worst",
        })),
      painScale: "0 none to 10 worst",
    };
  });
}

export async function bodyRead(accountId: string, scopes: readonly Scope[], now: number, days: number) {
  const l = await lifterOf(accountId, now);
  const events = await eventsBetween(accountId, scopes, now - days * DAY, now + DAY);
  const len = lengthUnit(l.unit);
  return {
    lengthUnit: len,
    bodyFat: events.flatMap((e) => (e.type === "bodyweight" && e.bodyFat !== undefined ? [{ on: dayIn(e.at, l.tz), pct: e.bodyFat }] : [])),
    measurements: events.flatMap((e) =>
      e.type === "measure" ? [{ on: dayIn(e.at, l.tz), site: e.site, value: Math.round(fromCm(e.cm, l.unit) * 10) / 10 }] : [],
    ),
    ...(l.profile.bodyFat ? { latestBodyFat: { pct: l.profile.bodyFat.pct, on: dayIn(l.profile.bodyFat.at, l.tz) } } : {}),
    fitnessTests: events.flatMap((e) =>
      e.type === "fitTest"
        ? [
            {
              on: dayIn(e.at, l.tz),
              test: e.test === "hang" ? "dead hang" : e.test === "balance" ? "one-leg stand" : "chair stand",
              value: e.value,
              unit: e.test === "chair" ? "stands" : "seconds",
              ...(e.eyes ? { eyes: e.eyes } : {}),
            },
          ]
        : [],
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

export async function recoveryRead(accountId: string, scopes: readonly Scope[], now: number, days: number) {
  const l = await lifterOf(accountId, now);
  const events = await eventsBetween(accountId, scopes, now - days * DAY, now + DAY);
  const history = await allEvents(accountId, scopes);
  const byDay = new Map<string, Record<string, number>>();
  for (const e of events) {
    if (e.type !== "health") continue;
    const key = HEALTH_LABEL[e.metric];
    if (!key) continue;
    byDay.set(e.day, { ...(byDay.get(e.day) ?? {}), [key]: Math.round(e.value * 10) / 10 });
  }
  const age = inZone(l, () => fitnessAge(history, l.profile, now));
  const today = inZone(l, () =>
    withCustomExercises(history, () => {
      const ext = healthExternal(history, now, scopes.includes("food") ? l.profile : undefined);
      if (!scopes.includes("food")) delete ext.underFuelled;
      const ready = readiness(history, l.profile, now, ext);
      return {
        call: ready.call,
        score: ready.score,
        signals: ready.signals.map((s) => ({ points: s.points, text: s.text })),
      };
    }),
  );
  return {
    today,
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
    outsideWorkouts: events.flatMap((e) =>
      e.type === "outside"
        ? [
            {
              on: dayIn(e.at, l.tz),
              kind: e.kind,
              minutes: Math.round(e.seconds / 60),
              ...(e.distanceM !== undefined ? { distanceM: e.distanceM } : {}),
              ...(e.kcal !== undefined ? { calories: e.kcal } : {}),
              ...(e.source ? { source: e.source } : {}),
            },
          ]
        : [],
    ),
    ...(age.ok
      ? {
          fitnessAge: {
            years: age.value.fitnessAge,
            range: [age.value.low, age.value.high],
            comparedWithAge: age.value.age,
            verdict: age.value.verdict,
            vo2max: Math.round(age.value.vo2 * 10) / 10,
          },
        }
      : { fitnessAgeMissing: age.missing }),
  };
}

export async function foodRead(accountId: string, scopes: readonly Scope[], now: number, days: number) {
  const l = await lifterOf(accountId, now);
  const events = await allEvents(accountId, scopes);
  return inZone(l, () => {
    const logged = foodDays(events, now, days);
    const stats = derive(events, now);
    const targets = foodTargets(events, stats.sessions, l.profile, now);
    const week = weekIntake(logged, now);
    const history = events
      .filter((e) => e.type === "tdee")
      .slice(-12)
      .map((e) => (e.type === "tdee" ? { on: dayIn(e.at, l.tz), kcal: e.kcal, kg: r1(weightIn(e.kg, l.unit)) } : null))
      .filter(Boolean);
    return {
      days: logged.map((d) => ({
        day: d.day,
        ...(d.kcal !== undefined ? { calories: Math.round(d.kcal) } : {}),
        ...(d.protein !== undefined ? { proteinG: Math.round(d.protein) } : {}),
        ...(d.carbs !== undefined ? { carbsG: Math.round(d.carbs) } : {}),
        ...(d.fat !== undefined ? { fatG: Math.round(d.fat) } : {}),
      })),
      ...(week
        ? {
            lastWeek: {
              days: week.days,
              calories: week.avg,
              ...(week.protein !== undefined ? { proteinG: week.protein } : {}),
              ...(week.carbs !== undefined ? { carbsG: week.carbs } : {}),
              ...(week.fat !== undefined ? { fatG: week.fat } : {}),
            },
          }
        : {}),
      targets: {
        goal: targets.goal,
        proteinG: targets.protein,
        ...(targets.kcal !== undefined ? { calories: targets.kcal } : {}),
        ...(targets.carbs !== undefined ? { carbsG: targets.carbs } : {}),
        ...(targets.fat !== undefined ? { fatG: targets.fat } : {}),
        ...(targets.maintenance !== undefined ? { maintenance: Math.round(targets.maintenance) } : {}),
        ...(targets.measured ? { measuredMaintenance: true } : {}),
      },
      tdeeHistory: history,
      note: "Daily totals from a food app through Health Connect or Apple Health. A day counts for calories when it looks fully logged.",
    };
  });
}

export async function customExercisesRead(accountId: string, scopes: readonly Scope[]) {
  const events = await allEvents(accountId, scopes);
  const byId = new Map<string, (typeof events)[number] & { type: "customExercise" }>();
  for (const e of events) {
    if (e.type !== "customExercise" || !e.exercise?.id) continue;
    const prev = byId.get(e.exercise.id);
    if (!prev || e.at >= prev.at) byId.set(e.exercise.id, e);
  }
  return {
    exercises: [...byId.values()].map((e) => ({
      name: e.exercise.name,
      primary: e.exercise.primary,
      secondary: e.exercise.secondary,
      load: e.exercise.load,
      compound: e.exercise.compound,
    })),
  };
}
