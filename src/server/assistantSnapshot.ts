// The derived summary a connected AI assistant reads (docs/decisions/ai-assistant.md "One source per number"): the
// streak and weekly goal, the training block, this week's sets per muscle against each muscle's goal, estimated maxes
// and recent bests, coach's notes and an index of every workout. Built with the app's own functions over the lifter's
// shareable events, in their time zone, and kept per account and set of scopes in assistant_snapshots. A chat asks
// several questions in a row, so a summary is reused until new events arrive, and rebuilt at most every ten minutes.
import { blockWeek, muscleSets, weekStart } from "@/lib/block";
import { derive } from "@/lib/derive";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { goalStreak } from "@/lib/game";
import { weeklySets } from "@/lib/generator";
import { insights } from "@/lib/insights";
import { liftSessions, repBests } from "@/lib/liftPage";
import { liftMax } from "@/lib/liftStats";
import { TIMED } from "@/lib/progression";
import { currentKg, lastWeighInKg } from "@/lib/tdee";
import { MUSCLE_LABEL, MUSCLES, type AppEvent, type Muscle, type SetEvent } from "@/lib/types";
import { weightIn } from "@/lib/unitMath";

import type { Scope } from "./assistantAuth";
import { allEvents, dayIn, inZone, lastSeq, lifterOf, namesOf, withCustomExercises, type Lifter } from "./assistantData";
import { query, run } from "./db";

export const REBUILD_MS = 10 * 60_000;
/** Workouts kept in the index, newest first (list_workouts pages through them). */
export const INDEX_MAX = 5000;
/** Bump when the stored summary gains fields, so an old cache is rebuilt. */
export const SNAPSHOT_VERSION = 2;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Custom exercises aren't in the server's library, so weekly sets add their stored muscles. */
function customMuscles(events: readonly AppEvent[]) {
  const map = new Map<string, { primary: Muscle[]; secondary: Muscle[] }>();
  for (const e of events) {
    if (e.type !== "customExercise" || !e.exercise?.id) continue;
    map.set(e.exercise.id, {
      primary: Array.isArray(e.exercise.primary) ? e.exercise.primary : [],
      secondary: Array.isArray(e.exercise.secondary) ? e.exercise.secondary : [],
    });
  }
  return map;
}

function addCustomSets(counts: Record<Muscle, number>, events: readonly AppEvent[], from: number, to: number) {
  const custom = customMuscles(events);
  if (!custom.size) return;
  for (const e of events) {
    if (e.type !== "set" || e.at < from || e.at >= to) continue;
    if (EXERCISE_BY_ID.has(e.exerciseId)) continue;
    const ex = custom.get((e as SetEvent).exerciseId);
    if (!ex) continue;
    for (const m of ex.primary) if (m in counts) counts[m] += 1;
    for (const m of ex.secondary) if (m in counts) counts[m] += 0.5;
  }
}

export interface WorkoutRow {
  sessionId: string;
  start: number;
  seconds: number;
  sets: number;
  /** In the lifter's unit. */
  volume: number;
  prs: number;
  /** Exercise ids, in the order first done; `Snapshot.names` names them. */
  exercises: string[];
}

export interface Snapshot {
  version?: number;
  builtAt: number;
  /** The newest event seq it was built from. */
  seq: number;
  unit: "kg" | "lb";
  tz: string;
  overview: Record<string, unknown>;
  weekly: Record<string, unknown>;
  bests: Record<string, unknown>[];
  recentBests: Record<string, unknown>[];
  notes: { tone: string; title: string; why: string; advice: string }[];
  workouts: WorkoutRow[];
  /** Every logged exercise's name, by id (the lifter's own exercises included). */
  names: Record<string, string>;
}

/** Builds a summary from shareable events. Pure apart from the time zone swap, so tests call it directly. */
export function buildSnapshot(events: readonly AppEvent[], l: Lifter, now: number, seq = 0): Snapshot {
  return inZone(l, () =>
    withCustomExercises(events, () => {
      const { profile, unit } = l;
      const w = (kg: number) => weightIn(kg, unit);
      const names = namesOf(events, new Set(events.flatMap((e) => (e.type === "set" ? [e.exerciseId] : []))));
      const name = (id: string) => names[id] ?? id;
      const stats = derive(events, now);
      const streak = goalStreak(stats, profile, now);
      const wk = blockWeek(profile, now);
      const done = weeklySets(events, weekStart(profile, now));
      addCustomSets(done, events, weekStart(profile, now), now + 1);
      const thisWeek = stats.sessions.filter((s) => s.start >= weekStart(profile, now)).length;
      const weighIn = lastWeighInKg(events);
      const last = stats.sessions[0];

      const age = profile.birthYear ? new Date(now).getFullYear() - profile.birthYear : undefined;
      const overview = {
        unit,
        weekStartsOn: l.weekStart === 0 ? "Sunday" : "Monday",
        timeZone: l.tz,
        today: dayIn(now, l.tz),
        goal: profile.goal,
        experience: profile.experience,
        ...(profile.sex ? { sex: profile.sex } : {}),
        ...(age !== undefined ? { age } : {}),
        ...(profile.heightCm ? { heightCm: Math.round(profile.heightCm) } : {}),
        workoutsPerWeekGoal: profile.daysPerWeek,
        usualMinutes: profile.minutes,
        streak: {
          weeksInARow: streak.weeks,
          best: streak.best,
          trainingDaysThisWeek: streak.thisWeek,
          moreNeededThisWeek: streak.needed,
          daysLeftThisWeek: streak.daysLeft,
          atRisk: streak.atRisk,
          freezesHeld: streak.freezes,
        },
        block: {
          week: wk.week + 1,
          weeks: wk.length,
          deload: wk.deload,
          repsInReserve: wk.rir,
          label: wk.label,
        },
        totals: {
          workouts: stats.sessions.length,
          sets: stats.totalSets,
          volume: Math.round(w(stats.totalVolume)),
          hours: r1(stats.totalSeconds / 3600),
          workoutsThisWeek: thisWeek,
        },
        lastWorkout: last ? dayIn(last.start, l.tz) : null,
        bodyWeight: weighIn == null ? null : r1(w(currentKg(events, profile))),
      };

      // Each muscle's own goal for the week, as on Body › Muscles (block.ts muscleSets), and the last eight weeks.
      const weekly = {
        thisWeek: MUSCLES.map((m) => ({ muscle: MUSCLE_LABEL[m], sets: r1(done[m]), goal: muscleSets(wk.setsPerMuscle, m) })),
        lastEightWeeks: stats.weeklyMuscleSets.map((x) => {
          const sets = { ...x.sets };
          addCustomSets(sets, events, x.weekStart, x.weekStart + 7 * 86_400_000);
          return {
            weekOf: dayIn(x.weekStart, l.tz),
            sets: Object.fromEntries(MUSCLES.filter((m) => sets[m] > 0).map((m) => [MUSCLE_LABEL[m], r1(sets[m])])),
          };
        }),
        note: "Hard sets: 1 for each set where the muscle works first, 0.5 where it helps.",
      };

      // Estimated maxes: the best ever per lift and today's estimate (onerm.ts, the same number as the exercise page).
      const bests: Record<string, unknown>[] = [];
      for (const [id, series] of stats.e1rmSeries) {
        const ex = EXERCISE_BY_ID.get(id);
        if (!series.length || TIMED.has(id)) continue;
        const top = series.reduce((a, b) => (b.e1rm > a.e1rm ? b : a));
        const today = ex ? liftMax(events, ex, now, profile) : null;
        // The heaviest weight for each rep count, as the exercise page's table shows it (liftPage.ts repBests).
        const reps = repBests(liftSessions(events, id), id).map((b) => ({ reps: b.reps, weight: w(b.weight), on: dayIn(b.at, l.tz) }));
        bests.push({
          id,
          exercise: name(id),
          bestEstimatedMax: r1(w(top.e1rm)),
          bestOn: dayIn(top.at, l.tz),
          ...(today ? { estimatedMaxToday: r1(w(today.e1rm)), confidence: today.confidence } : {}),
          lastTrained: dayIn(series.at(-1)!.at, l.tz),
          sessions: series.length,
          heaviestForReps: reps,
        });
      }
      bests.sort((a, b) => String(b.lastTrained).localeCompare(String(a.lastTrained)));
      const recentBests = stats.prs.slice(0, 20).map((p) => ({
        exercise: name(p.exerciseId),
        on: dayIn(p.at, l.tz),
        weight: w(p.weight),
        reps: p.reps,
        estimatedMax: r1(w(p.e1rm)),
      }));

      // Coach's notes, from the same events the assistant may see, so a note never says more than its scopes allow.
      const notes = insights({ events, profile, now, streak, stats }).map((n) => ({
        tone: n.tone,
        title: n.title,
        why: n.why,
        advice: n.advice,
      }));

      const workouts: WorkoutRow[] = stats.sessions.slice(0, INDEX_MAX).map((s) => ({
        sessionId: s.sessionId,
        start: s.start,
        seconds: s.seconds,
        sets: s.sets,
        volume: Math.round(w(s.volume)),
        prs: s.prs,
        exercises: s.exercises,
      }));

      return { version: SNAPSHOT_VERSION, builtAt: now, seq, unit, tz: l.tz, overview, weekly, bests, recentBests, notes, workouts, names };
    }),
  );
}

/**
 * The account's summary for these scopes: the stored one while it's current (no newer events, or built in the last ten
 * minutes), else built afresh and stored.
 */
export async function snapshotFor(accountId: string, scopes: readonly Scope[], now = Date.now()): Promise<Snapshot> {
  const key = [...scopes].sort().join(" ");
  const seq = await lastSeq(accountId);
  const [row] = await query<{ seq: number; built_at: number; body: string }>(
    "SELECT seq, built_at, body FROM assistant_snapshots WHERE account_id = ? AND scopes = ?",
    [accountId, key],
  );
  if (row && (Number(row.seq) >= seq || now - Number(row.built_at) < REBUILD_MS)) {
    try {
      const cached = JSON.parse(String(row.body)) as Snapshot;
      if (cached.version === SNAPSHOT_VERSION) return cached;
    } catch {
      // Rebuilt below.
    }
  }
  const lifter = await lifterOf(accountId, now);
  const snap = buildSnapshot(await allEvents(accountId, scopes), lifter, now, seq);
  await run(
    `INSERT INTO assistant_snapshots (account_id, scopes, seq, built_at, body) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (account_id, scopes) DO UPDATE SET seq = excluded.seq, built_at = excluded.built_at, body = excluded.body`,
    [accountId, key, seq, now, JSON.stringify(snap)],
  );
  return snap;
}
