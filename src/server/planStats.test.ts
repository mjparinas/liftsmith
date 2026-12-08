import { beforeEach, describe, expect, it } from "vitest";

import { OFFICIAL_PLANS } from "@/lib/officialPlans";

import { resetDb } from "./db";
import { loadPlanStats, notePlanStat } from "./planStats";

describe("planStats", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("counts each event once and ignores unknown plan ids", async () => {
    const id = OFFICIAL_PLANS.find((p) => p.tier === "free")!.id;
    expect(await notePlanStat("evt-save-1", "save", id)).toBe(true);
    expect(await notePlanStat("evt-save-1", "save", id)).toBe(false);
    expect(await notePlanStat("evt-open-1", "open", id)).toBe(true);
    expect(await notePlanStat("evt-bad", "save", "not-a-real-plan")).toBe(false);

    const stats = await loadPlanStats();
    expect(stats[id]).toEqual({ saves: 1, opens: 1 });
  });
});
