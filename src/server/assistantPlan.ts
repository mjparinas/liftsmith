// Today's plan for a connected AI assistant (Melvin approved it, 2026-12-04; docs/decisions/ai-assistant.md "Today's
// plan"). The plan is built on the phone (the generator reads the gym, recovery and settings the server doesn't
// rebuild), so while an assistant is connected the app sends the plan it shows on Today, with each line's reason, and
// we keep the newest one. Lines that touch something the link may not read are marked by the app and cut here when
// read: the day's call's reason (it names sleep, HRV and the check-in) without "recovery", and the reasons of
// exercises kept lighter for an injury, or a physio's rehab day, without "injuries". The app never sends pregnancy reasons.
import { cleanTz, hasLink, type Scope } from "./assistantAuth";
import { dayIn } from "./assistantData";
import { query, run } from "./db";

export const PLAN_MAX_BYTES = 16_000;
const ITEMS_MAX = 30;

export interface PlanItemOut {
  exercise: string;
  sets: number;
  reps: number;
  /** In the plan's unit; 0 for bodyweight. */
  weight: number;
  restSec: number;
  /** Exercises sharing a superset letter are done back to back. */
  superset?: string;
  warmupSets?: number;
  why?: string;
  /** Kept lighter for an injury (its reason names it). */
  injury?: boolean;
}

export interface PlanOut {
  source: "adaptive" | "program" | "routine" | "coach" | "rehab";
  title?: string;
  unit: "kg" | "lb";
  minutes: number;
  estMinutes: number;
  call: "push" | "normal" | "recover";
  callWhy?: string;
  week?: { week: number; weeks: number; deload: boolean; repsInReserve: number; label: string };
  challenge?: boolean;
  trainedToday?: boolean;
  /** A reason every exercise shares, said once (Today's shared note). */
  sharedNote?: string;
  items: PlanItemOut[];
}

const text = (v: unknown, max = 300) => (typeof v === "string" ? v.replace(/[\p{Cc}]/gu, " ").slice(0, max) : undefined);
const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : 0);
const one = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

/** The plan as the app sent it, kept to its known fields and sizes, or null for no plan. */
export function cleanPlan(raw: unknown): PlanOut | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  const items = Array.isArray(p.items) ? p.items.slice(0, ITEMS_MAX) : [];
  const wk = p.week && typeof p.week === "object" ? (p.week as Record<string, unknown>) : null;
  const out: PlanOut = {
    source: one(p.source, ["adaptive", "program", "routine", "coach", "rehab"] as const, "adaptive"),
    title: text(p.title, 120),
    unit: p.unit === "lb" ? "lb" : "kg",
    minutes: Math.round(num(p.minutes, 0, 300)),
    estMinutes: Math.round(num(p.estMinutes, 0, 300)),
    call: one(p.call, ["push", "normal", "recover"] as const, "normal"),
    callWhy: text(p.callWhy),
    week: wk
      ? {
          week: Math.round(num(wk.week, 0, 20)),
          weeks: Math.round(num(wk.weeks, 0, 20)),
          deload: wk.deload === true,
          repsInReserve: Math.round(num(wk.repsInReserve, 0, 10)),
          label: text(wk.label, 60) ?? "",
        }
      : undefined,
    challenge: p.challenge === true,
    trainedToday: p.trainedToday === true,
    sharedNote: text(p.sharedNote),
    items: items.flatMap((x): PlanItemOut[] => {
      if (!x || typeof x !== "object") return [];
      const i = x as Record<string, unknown>;
      const exercise = text(i.exercise, 80);
      if (!exercise) return [];
      return [
        {
          exercise,
          sets: Math.round(num(i.sets, 0, 30)),
          reps: Math.round(num(i.reps, 0, 1000)),
          weight: Math.round(num(i.weight, 0, 2000) * 100) / 100,
          restSec: Math.round(num(i.restSec, 0, 1200)),
          ...(text(i.superset, 4) ? { superset: text(i.superset, 4) } : {}),
          ...(typeof i.warmupSets === "number" ? { warmupSets: Math.round(num(i.warmupSets, 0, 10)) } : {}),
          ...(text(i.why) ? { why: text(i.why) } : {}),
          ...(i.injury === true ? { injury: true } : {}),
        },
      ];
    }),
  };
  return out;
}

/** POST /api/assistant/plan/ from the app: kept only while the account has an assistant connected. */
export async function savePlan(accountId: string, raw: unknown, now = Date.now()): Promise<"saved" | "none" | "bad"> {
  if (!raw || typeof raw !== "object") return "bad";
  const b = raw as Record<string, unknown>;
  const day = typeof b.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.day) ? b.day : null;
  const tz = cleanTz(b.tz);
  if (!day || !tz) return "bad";
  if (!(await hasLink(accountId))) return "none";
  const plan = cleanPlan(b.plan);
  await run(
    `INSERT INTO assistant_plans (account_id, tz, day, body, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (account_id) DO UPDATE SET tz = excluded.tz, day = excluded.day, body = excluded.body, updated_at = excluded.updated_at`,
    [accountId, tz, day, plan ? JSON.stringify(plan) : null, now],
  );
  return "saved";
}

/** Cuts what these scopes may not read. */
export function planFor(plan: PlanOut, scopes: readonly Scope[]): PlanOut {
  const injuries = scopes.includes("injuries");
  const out: PlanOut = { ...plan, items: plan.items.map((i) => ({ ...i })) };
  if (!scopes.includes("recovery")) delete out.callWhy;
  if (!injuries) {
    // The shared note is one of the items' reasons, so it goes with theirs.
    if (plan.source === "rehab" || plan.items.some((i) => i.injury)) delete out.sharedNote;
    if (out.source === "rehab") out.source = "routine";
    for (const i of out.items) {
      if (i.injury || plan.source === "rehab") delete i.why;
      delete i.injury;
    }
  }
  return out;
}

export type PlanAnswer = { plan: PlanOut; updated: number } | { none: "notSent" | "noPlan" };

/** Today's plan for a link: the newest the app sent, if it's for today in the lifter's time zone. */
export async function todaysPlan(accountId: string, scopes: readonly Scope[], now = Date.now()): Promise<PlanAnswer> {
  const [r] = await query<{ tz: string; day: string; body: string | null; updated_at: number }>(
    "SELECT tz, day, body, updated_at FROM assistant_plans WHERE account_id = ?",
    [accountId],
  );
  if (!r || !r.day || String(r.day) !== dayIn(now, String(r.tz || "UTC"))) return { none: "notSent" };
  if (!r.body) return { none: "noPlan" };
  try {
    return { plan: planFor(JSON.parse(String(r.body)) as PlanOut, scopes), updated: Number(r.updated_at) };
  } catch {
    return { none: "notSent" };
  }
}
