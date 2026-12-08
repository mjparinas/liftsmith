import { isNative } from "./juice";
import { SITE_URL } from "./site";

export type PlanStat = { saves: number; opens: number };

export const planStatsUrl = () => `${isNative() || typeof location === "undefined" ? SITE_URL : ""}/api/plans/stats/`;

/** Fetches global Official Plans save/open counts (public). Empty object when offline. */
export async function fetchPlanStats(get: typeof fetch = fetch): Promise<Record<string, PlanStat>> {
  try {
    const r = await get(planStatsUrl(), { cache: "no-store" });
    if (!r.ok) return {};
    const j = (await r.json()) as { stats?: Record<string, PlanStat> };
    return j.stats && typeof j.stats === "object" ? j.stats : {};
  } catch {
    return {};
  }
}
