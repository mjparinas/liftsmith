// Compact recovery, body and injury summaries for Liftsmith coach (same shapes as MCP get_recovery /
// get_body_composition / get_injuries). Built only when the lifter turned that share switch on; pure over
// events so the phone and the server stay in step (docs/decisions/liftsmith-coach.md).
import { derive } from "./derive";
import { foodTargets } from "./foodTargets";
import { activeInjuries, injuries, PART_LABEL } from "./injury";
import { fromCm, lengthUnit } from "./measure";
import { foodDays } from "./nutrition";
import { recentOutside } from "./outside";
import type { AppEvent, Profile, Unit } from "./types";
import { weightIn } from "./unitMath";

const DAY_MS = 86_400_000;

const HEALTH_LABEL = {
  sleep: "sleepHours",
  hrv: "hrvMs",
  restingHr: "restingHeartRate",
  breathing: "breathingRate",
  steps: "steps",
  vo2max: "vo2max",
} as const;

type HealthKey = (typeof HEALTH_LABEL)[keyof typeof HEALTH_LABEL];

export interface CoachRecoveryDay {
  day: string;
  sleepHours?: number;
  hrvMs?: number;
  restingHeartRate?: number;
  breathingRate?: number;
  steps?: number;
  vo2max?: number;
}

export interface CoachCheckIn {
  at: number;
  /** Local day when the caller knows the zone; ISO date otherwise. */
  day?: string;
  energy: "low" | "okay" | "great";
  sore?: boolean;
  unwell?: boolean;
}

export interface CoachOutsideShare {
  day: string;
  kind: string;
  minutes: number;
  distanceKm?: number;
}

export interface CoachRecoveryShare {
  days: CoachRecoveryDay[];
  checkIns: CoachCheckIn[];
  /** Workouts from other apps, so a long ride yesterday can explain today's plan. */
  outside?: CoachOutsideShare[];
}

export interface CoachFoodShare {
  days: { day: string; protein?: number; kcal?: number }[];
  targets: { protein: number; kcal?: number };
}

export interface CoachBodyShare {
  unit: Unit;
  lengthUnit: "cm" | "in";
  bodyFat: { on: string; pct: number }[];
  measurements: { on: string; site: string; value: number }[];
  weighIns: { on: string; weight: number; bodyFatPct?: number }[];
}

export interface CoachInjuryShare {
  injuries: {
    part: string;
    since: string;
    active: boolean;
    healed?: string;
    gradedReturn?: boolean;
    painLast30Days: { on: string; score: number }[];
  }[];
  painScale: "0 none to 10 worst";
}

const round1 = (n: number) => Math.round(n * 10) / 10;

function inWindow(at: number, now: number, days: number): boolean {
  return at >= now - days * DAY_MS && at <= now + DAY_MS;
}

/** Newest reading of each recovery metric per day, plus recent feel check-ins. */
export function recoveryShare(
  events: readonly AppEvent[],
  opts: { now?: number; days?: number; dayOf?: (at: number) => string } = {},
): CoachRecoveryShare {
  const now = opts.now ?? Date.now();
  const days = opts.days ?? 14;
  const byDay = new Map<string, Partial<Record<HealthKey, number>> & { _at: Record<string, number> }>();
  const checkIns: CoachCheckIn[] = [];

  for (const e of events) {
    if (e.type === "health") {
      if (!inWindow(e.at, now, days)) continue;
      const key = HEALTH_LABEL[e.metric as keyof typeof HEALTH_LABEL];
      if (!key) continue;
      const cur = byDay.get(e.day) ?? { _at: {} };
      if ((cur._at[key] ?? 0) >= e.at) continue;
      cur[key] = round1(e.value);
      cur._at[key] = e.at;
      byDay.set(e.day, cur);
    } else if (e.type === "feel" && inWindow(e.at, now, days)) {
      checkIns.push({
        at: e.at,
        ...(opts.dayOf ? { day: opts.dayOf(e.at) } : {}),
        energy: e.energy === -1 ? "low" : e.energy === 1 ? "great" : "okay",
        ...(e.sore ? { sore: true } : {}),
        ...(e.unwell ? { unwell: true } : {}),
      });
    }
  }

  const outDays: CoachRecoveryDay[] = [...byDay]
    .map(([day, v]) => {
      const row: CoachRecoveryDay = { day };
      if (v.sleepHours !== undefined) row.sleepHours = v.sleepHours;
      if (v.hrvMs !== undefined) row.hrvMs = v.hrvMs;
      if (v.restingHeartRate !== undefined) row.restingHeartRate = v.restingHeartRate;
      if (v.breathingRate !== undefined) row.breathingRate = v.breathingRate;
      if (v.steps !== undefined) row.steps = v.steps;
      if (v.vo2max !== undefined) row.vo2max = v.vo2max;
      return row;
    })
    .sort((a, b) => (a.day < b.day ? 1 : -1));

  checkIns.sort((a, b) => b.at - a.at);

  const dayOf = opts.dayOf ?? ((at: number) => new Date(at).toISOString().slice(0, 10));
  const outside = recentOutside(events, now, 7)
    .slice(0, 12)
    .map((e) => ({
      day: dayOf(e.at),
      kind: e.kind,
      minutes: Math.max(1, Math.round(e.seconds / 60)),
      ...(e.distanceM ? { distanceKm: round1(e.distanceM / 1000) } : {}),
    }));

  return { days: outDays, checkIns: checkIns.slice(0, 20), ...(outside.length ? { outside } : {}) };
}

/** Daily protein and calorie totals plus the same targets coach's notes use. */
export function foodShare(events: readonly AppEvent[], profile: Profile, now: number): CoachFoodShare {
  const days = foodDays(events, now, 14)
    .slice(-7)
    .map((d) => ({
      day: d.day,
      ...(d.protein !== undefined ? { protein: Math.round(d.protein) } : {}),
      ...(d.kcal !== undefined ? { kcal: Math.round(d.kcal) } : {}),
    }));
  const targets = foodTargets(events, derive(events, now).sessions, profile, now);
  return {
    days,
    targets: { protein: targets.protein, ...(targets.kcal ? { kcal: targets.kcal } : {}) },
  };
}

/** Body fat, tape measurements and weigh-ins with fat when the body share is on. */
export function bodyShare(
  events: readonly AppEvent[],
  opts: { unit: Unit; now?: number; days?: number; dayOf?: (at: number) => string },
): CoachBodyShare {
  const now = opts.now ?? Date.now();
  const days = opts.days ?? 90;
  const dayOf = opts.dayOf ?? ((at: number) => new Date(at).toISOString().slice(0, 10));
  const len = lengthUnit(opts.unit);
  const bodyFat: CoachBodyShare["bodyFat"] = [];
  const measurements: CoachBodyShare["measurements"] = [];
  const weighIns: CoachBodyShare["weighIns"] = [];

  for (const e of events) {
    if (!inWindow(e.at, now, days)) continue;
    if (e.type === "bodyweight") {
      const on = dayOf(e.at);
      weighIns.push({
        on,
        weight: round1(weightIn(e.kg, opts.unit)),
        ...(e.bodyFat !== undefined ? { bodyFatPct: e.bodyFat } : {}),
      });
      if (e.bodyFat !== undefined) bodyFat.push({ on, pct: e.bodyFat });
    } else if (e.type === "measure") {
      measurements.push({ on: dayOf(e.at), site: e.site, value: round1(fromCm(e.cm, opts.unit)) });
    }
  }

  weighIns.sort((a, b) => (a.on < b.on ? 1 : -1));
  bodyFat.sort((a, b) => (a.on < b.on ? 1 : -1));
  measurements.sort((a, b) => (a.on < b.on ? 1 : -1));

  return {
    unit: opts.unit,
    lengthUnit: len,
    bodyFat: bodyFat.slice(0, 30),
    measurements: measurements.slice(0, 40),
    weighIns: weighIns.slice(0, 30),
  };
}

/** Logged injuries with recent pain scores when the injuries share is on (same shape as MCP get_injuries). */
export function injuriesShare(events: readonly AppEvent[], opts: { now?: number; dayOf?: (at: number) => string } = {}): CoachInjuryShare {
  const now = opts.now ?? Date.now();
  const dayOf = opts.dayOf ?? ((at: number) => new Date(at).toISOString().slice(0, 10));
  const active = new Set(activeInjuries(events, now).map((i) => i.id));
  return {
    injuries: injuries(events, now)
      .slice(0, 20)
      .map((i) => ({
        part: PART_LABEL[i.part],
        since: dayOf(i.since),
        active: active.has(i.id),
        ...(i.healedAt ? { healed: dayOf(i.healedAt) } : {}),
        ...(i.returning ? { gradedReturn: true } : {}),
        painLast30Days: i.pain.filter((p) => p.at >= now - 30 * DAY_MS).map((p) => ({ on: dayOf(p.at), score: p.score })),
      })),
    painScale: "0 none to 10 worst",
  };
}

type ShareOpts = { recovery?: boolean; injuries?: boolean };

/**
 * Cuts today's plan fields the coach may not read (same rules as MCP `planFor`): callWhy without recovery,
 * and injury markers / reasons without injuries.
 */
export function redactPlanForShare(plan: Record<string, unknown> | null, share: ShareOpts): Record<string, unknown> | null {
  if (!plan) return null;
  const itemsIn = Array.isArray(plan.items) ? plan.items : [];
  const items = itemsIn.map((x) => (x && typeof x === "object" ? { ...(x as Record<string, unknown>) } : x));
  const out: Record<string, unknown> = { ...plan, items };
  if (!share.recovery) delete out.callWhy;
  if (!share.injuries) {
    const rehab = out.source === "rehab" || itemsIn.some((x) => !!(x && typeof x === "object" && (x as { injury?: boolean }).injury));
    if (rehab) delete out.sharedNote;
    if (out.source === "rehab") out.source = "routine";
    for (const i of items) {
      if (!i || typeof i !== "object") continue;
      const row = i as Record<string, unknown>;
      if (row.injury || plan.source === "rehab") delete row.why;
      delete row.injury;
    }
  }
  return out;
}
