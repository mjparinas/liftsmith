import { can } from "../entitlements";
import type { OfficialPlan, PlanTier } from "./types";

/** Whether the lifter can open and save this official plan. Free plans always; Pro plans need planLibrary. */
export function canOpenPlan(plan: Pick<OfficialPlan, "tier">, pro = can("planLibrary")): boolean {
  return plan.tier === "free" || pro;
}

export function planNeedsPro(tier: PlanTier): boolean {
  return tier === "pro";
}
