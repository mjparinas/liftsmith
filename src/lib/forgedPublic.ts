import type { Forged, ForgedPersonaId } from "./forged";

/** Sanitized snapshot for public /forged/<id>/ pages (no event log, no exercise ids). */
export type ForgedPublicPayload = {
  year: number;
  workouts: number;
  sets: number;
  volumeKg?: number;
  hours: number;
  workoutsByMonth: number[];
  bestMonth: number | null;
  longestStreakWeeks: number;
  prs: number;
  improved: { name: string; pct: number }[];
  persona: ForgedPersonaId;
  topExerciseName?: string;
  likeA?: string | null;
  showWeights: boolean;
  name: string | null;
};

const PERSONAS = new Set<ForgedPersonaId>([
  "consistency",
  "volume",
  "prHunter",
  "comeback",
  "nightOwl",
  "allRounder",
]);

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

/** Build the public snapshot from a derived Forged story. */
export function toPublicPayload(f: Forged, opts: { weights: boolean; name: string | null }): ForgedPublicPayload {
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
    prs: f.prs.length,
    improved: f.improved.map((row) => ({
      name: row.name.slice(0, 80),
      pct: Math.round((row.gain / Math.max(row.fromE1rm, 0.01)) * 100),
    })),
    persona: f.persona,
    topExerciseName: f.topExercise?.name.slice(0, 80),
    likeA: showWeights ? f.likeA : null,
    showWeights,
    name: opts.name ? opts.name.slice(0, 40) : null,
  };
}

/** Parse and sanitize a payload posted by the app before it is stored. */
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
  const bestMonth =
    bestRaw === null || bestRaw === undefined ? null : Math.min(11, Math.max(0, Math.round(num(bestRaw, 0, 11))));
  const improvedIn = Array.isArray(b.improved) ? b.improved.slice(0, 5) : [];
  const improved: ForgedPublicPayload["improved"] = [];
  for (const row of improvedIn) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const name = clean(r.name, 80);
    if (!name) continue;
    improved.push({ name, pct: Math.round(num(r.pct, 0, 500)) });
  }
  const persona = PERSONAS.has(b.persona as ForgedPersonaId) ? (b.persona as ForgedPersonaId) : "allRounder";
  const topExerciseName = clean(b.topExerciseName, 80) || undefined;
  const name = clean(b.name, 40) || null;
  let volumeKg: number | undefined;
  if (showWeights && b.volumeKg != null) volumeKg = Math.round(num(b.volumeKg, 0, 50_000_000));
  const likeA = showWeights ? clean(b.likeA, 120) || null : null;
  return {
    year,
    workouts: Math.round(num(b.workouts, 0, 5000)),
    sets: Math.round(num(b.sets, 0, 100_000)),
    ...(volumeKg != null ? { volumeKg } : {}),
    hours: Math.round(num(b.hours, 0, 10_000) * 10) / 10,
    workoutsByMonth,
    bestMonth,
    longestStreakWeeks: Math.round(num(b.longestStreakWeeks, 0, 52)),
    prs: Math.round(num(b.prs, 0, 5000)),
    improved,
    persona,
    topExerciseName,
    likeA,
    showWeights,
    name,
  };
}