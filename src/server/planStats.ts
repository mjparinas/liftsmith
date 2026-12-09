// Global Official Plans save/open counts from usage analytics (docs/decisions/official-plans.md Phase B).
import { OFFICIAL_BY_ID } from "@/lib/officialPlans";

import { query, run } from "./db";

export type PlanStat = { saves: number; opens: number };

/** Records one plan_save or plan_open feature event once (retries of the same event id are no-ops). */
export async function notePlanStat(eventId: string, kind: "save" | "open", planId: string): Promise<boolean> {
  if (!OFFICIAL_BY_ID.has(planId)) return false;
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(eventId)) return false;
  const inserted = await run("INSERT OR IGNORE INTO official_plan_stat_events (event_id, plan_id, kind) VALUES (?, ?, ?)", [
    eventId,
    planId,
    kind,
  ]);
  if (!inserted) return false;
  if (kind === "save") {
    await run(
      `INSERT INTO official_plan_stats (plan_id, saves, opens) VALUES (?, 1, 0)
       ON CONFLICT(plan_id) DO UPDATE SET saves = saves + 1`,
      [planId],
    );
  } else {
    await run(
      `INSERT INTO official_plan_stats (plan_id, saves, opens) VALUES (?, 0, 1)
       ON CONFLICT(plan_id) DO UPDATE SET opens = opens + 1`,
      [planId],
    );
  }
  return true;
}

/** All plans that have at least one save or open. */
export async function loadPlanStats(): Promise<Record<string, PlanStat>> {
  const rows = await query<{ plan_id: string; saves: number; opens: number }>(
    "SELECT plan_id, saves, opens FROM official_plan_stats WHERE saves > 0 OR opens > 0",
  );
  const out: Record<string, PlanStat> = {};
  for (const r of rows) out[String(r.plan_id)] = { saves: Number(r.saves) || 0, opens: Number(r.opens) || 0 };
  return out;
}
