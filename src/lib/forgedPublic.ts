import { EXERCISE_BY_ID } from "./exercises";
import type { Forged, ForgedPersonaId } from "./forged";
import { MUSCLES, type Muscle, type Unit } from "./types";

/** Sanitized snapshot for public /forged/<id>/ pages (no event log). Catalog exercise ids are allowed for the signature demo. */
export type ForgedPublicPayload = {
  year: number;
  workouts: number;
  sets: number;
  volumeKg?: number;
  hours: number;
  workoutsByMonth: number[];
  bestMonth: number | null;
  longestStreakWeeks: number;
  /** Optional streak window (ms) for the showed-up page. */
  streakStart?: number;
  streakEnd?: number;
  prs: number;
  improved: { name: string; pct: number; fromE1rm?: number; toE1rm?: number }[];
  persona: ForgedPersonaId;
  /** @deprecated Prefer topExercise; kept so older links still name the lift. */
  topExerciseName?: string;
  topExercise?: { id: string; name: string; sets: number };
  likeA?: string | null;
  showWeights: boolean;
  name: string | null;
  /** Days trained per month (1–31); powers the dot calendar when present. */
  daysByMonth?: number[][];
  /** Monthly volume in kg; when showWeights. */
  volumeByMonth?: number[];
  muscles?: { muscle: Muscle; share: number }[];
  heaviest?: { name: string; weightKg: number };
  unit?: Unit;
};

const PERSONAS = new Set<ForgedPersonaId>(["consistency", "volume", "prHunter", "comeback", "nightOwl", "allRounder"]);
const MUSCLE_SET = new Set<string>(MUSCLES);

const clean = (s: unknown, max: number) =>
  typeof s === "string"
    ? s
        .replace(/[\u0000-\u001f\u007f]/g, " ")
        .trim()
        .slice(0, max)
    : "";

const num = (x: unknown, min = 0, max = 1_000_000) => {
  const n = Number(x);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

function parseDaysByMonth(raw: unknown): number[][] | undefined {
  if (!Array.isArray(raw) || raw.length !== 12) return undefined;
  return raw.map((month) => {
    if (!Array.isArray(month)) return [];
    const days = new Set<number>();
    for (const d of month.slice(0, 31)) {
      const day = Math.round(num(d, 1, 31));
      if (day >= 1 && day <= 31) days.add(day);
    }
    return [...days].sort((a, b) => a - b);
  });
}

function parseVolumeByMonth(raw: unknown): number[] | undefined {
  if (!Array.isArray(raw) || raw.length !== 12) return undefined;
  return raw.map((v) => Math.round(num(v, 0, 50_000_000)));
}

function parseMuscles(raw: unknown): ForgedPublicPayload["muscles"] {
  if (!Array.isArray(raw)) return undefined;
  const out: NonNullable<ForgedPublicPayload["muscles"]> = [];
  for (const row of raw.slice(0, 4)) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const muscle = String(r.muscle ?? "");
    if (!MUSCLE_SET.has(muscle)) continue;
    out.push({ muscle: muscle as Muscle, share: num(r.share, 0, 1) });
  }
  return out.length ? out : undefined;
}

function parseTopExercise(b: Record<string, unknown>): ForgedPublicPayload["topExercise"] {
  const raw = b.topExercise;
  if (raw && typeof raw === "object") {
    const r = raw as Record<string, unknown>;
    const id = clean(r.id, 80);
    const name = clean(r.name, 80);
    if (id && name && EXERCISE_BY_ID.has(id)) {
      return { id, name, sets: Math.round(num(r.sets, 0, 100_000)) };
    }
  }
  return undefined;
}

/** Build the public snapshot from a derived Forged story. */
export function toPublicPayload(
  f: Forged,
  opts: { weights: boolean; name: string | null; unit?: Unit },
): ForgedPublicPayload {
  const hours = Math.round(f.seconds / 360) / 10;
  const showWeights = opts.weights;
  return {
    year: f.year,
    workouts: f.workouts,
    sets: f.sets,
    ...(showWeights ? { volumeKg: Math.round(f.volumeKg) } : {}),
    hours,
    workoutsByMonth: [...f.workoutsByMonth],
    bestMonth: f.bestMonth,
    longestStreakWeeks: f.longestStreakWeeks,
    ...(f.longestStreakRange
      ? { streakStart: f.longestStreakRange.start, streakEnd: f.longestStreakRange.end }
      : {}),
    prs: f.prs.length,
    improved: f.improved.map((row) => ({
      name: row.name.slice(0, 80),
      pct: Math.round((row.gain / Math.max(row.fromE1rm, 0.01)) * 100),
      ...(showWeights
        ? { fromE1rm: Math.round(row.fromE1rm * 10) / 10, toE1rm: Math.round(row.toE1rm * 10) / 10 }
        : {}),
    })),
    persona: f.persona,
    topExerciseName: f.topExercise?.name.slice(0, 80),
    ...(f.topExercise
      ? { topExercise: { id: f.topExercise.id, name: f.topExercise.name.slice(0, 80), sets: f.topExercise.sets } }
      : {}),
    likeA: showWeights ? f.likeA : null,
    showWeights,
    name: opts.name ? opts.name.slice(0, 40) : null,
    daysByMonth: f.daysByMonth.map((m) => [...m]),
    ...(showWeights ? { volumeByMonth: f.volumeByMonth.map((v) => Math.round(v)) } : {}),
    muscles: f.muscles.map((m) => ({ muscle: m.muscle, share: Math.round(m.share * 1000) / 1000 })),
    ...(showWeights && f.heaviest
      ? { heaviest: { name: f.heaviest.name.slice(0, 80), weightKg: Math.round(f.heaviest.weight * 10) / 10 } }
      : {}),
    unit: opts.unit === "lb" ? "lb" : "kg",
  };
}

/** Parse and sanitize a payload posted by the app before it is stored. Older slim snapshots stay valid. */
export function parsePublicPayload(body: unknown): ForgedPublicPayload | { error: string } {
  if (!body || typeof body !== "object") return { error: "Bad request." };
  const b = body as Record<string, unknown>;
  const year = num(b.year, 2000, 2099);
  if (year < 2000) return { error: "Bad request." };
  const showWeights = b.showWeights === true;
  const months = b.workoutsByMonth;
  if (!Array.isArray(months) || months.length !== 12) return { error: "Bad request." };
  const workoutsByMonth = months.map((m) => Math.round(num(m, 0, 500)));
  const bestRaw = b.bestMonth;
  const bestMonth = bestRaw === null || bestRaw === undefined ? null : Math.min(11, Math.max(0, Math.round(num(bestRaw, 0, 11))));
  const improvedIn = Array.isArray(b.improved) ? b.improved.slice(0, 5) : [];
  const improved: ForgedPublicPayload["improved"] = [];
  for (const row of improvedIn) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const name = clean(r.name, 80);
    if (!name) continue;
    const entry: ForgedPublicPayload["improved"][number] = { name, pct: Math.round(num(r.pct, 0, 500)) };
    if (showWeights && r.fromE1rm != null && r.toE1rm != null) {
      entry.fromE1rm = Math.round(num(r.fromE1rm, 0, 100_000) * 10) / 10;
      entry.toE1rm = Math.round(num(r.toE1rm, 0, 100_000) * 10) / 10;
    }
    improved.push(entry);
  }
  const persona = PERSONAS.has(b.persona as ForgedPersonaId) ? (b.persona as ForgedPersonaId) : "allRounder";
  const topExercise = parseTopExercise(b);
  const topExerciseName = clean(b.topExerciseName, 80) || topExercise?.name || undefined;
  const name = clean(b.name, 40) || null;
  let volumeKg: number | undefined;
  if (showWeights && b.volumeKg != null) volumeKg = Math.round(num(b.volumeKg, 0, 50_000_000));
  const likeA = showWeights ? clean(b.likeA, 120) || null : null;
  const daysByMonth = parseDaysByMonth(b.daysByMonth);
  const volumeByMonth = showWeights ? parseVolumeByMonth(b.volumeByMonth) : undefined;
  const muscles = parseMuscles(b.muscles);
  let heaviest: ForgedPublicPayload["heaviest"];
  if (showWeights && b.heaviest && typeof b.heaviest === "object") {
    const h = b.heaviest as Record<string, unknown>;
    const hName = clean(h.name, 80);
    if (hName) heaviest = { name: hName, weightKg: Math.round(num(h.weightKg, 0, 100_000) * 10) / 10 };
  }
  const unit: Unit | undefined = b.unit === "lb" ? "lb" : b.unit === "kg" ? "kg" : undefined;
  let streakStart: number | undefined;
  let streakEnd: number | undefined;
  if (b.streakStart != null && b.streakEnd != null) {
    streakStart = Math.round(num(b.streakStart, 0, 4e12));
    streakEnd = Math.round(num(b.streakEnd, 0, 4e12));
    if (streakEnd < streakStart) {
      streakStart = undefined;
      streakEnd = undefined;
    }
  }
  return {
    year,
    workouts: Math.round(num(b.workouts, 0, 5000)),
    sets: Math.round(num(b.sets, 0, 100_000)),
    ...(volumeKg != null ? { volumeKg } : {}),
    hours: Math.round(num(b.hours, 0, 10_000) * 10) / 10,
    workoutsByMonth,
    bestMonth,
    longestStreakWeeks: Math.round(num(b.longestStreakWeeks, 0, 52)),
    ...(streakStart != null && streakEnd != null ? { streakStart, streakEnd } : {}),
    prs: Math.round(num(b.prs, 0, 5000)),
    improved,
    persona,
    topExerciseName,
    ...(topExercise ? { topExercise } : {}),
    likeA,
    showWeights,
    name,
    ...(daysByMonth ? { daysByMonth } : {}),
    ...(volumeByMonth ? { volumeByMonth } : {}),
    ...(muscles ? { muscles } : {}),
    ...(heaviest ? { heaviest } : {}),
    ...(unit ? { unit } : {}),
  };
}
