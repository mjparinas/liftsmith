import { describe, expect, it } from "vitest";

import { pushDayKey, sayVariant, variantIndex } from "./pushVariant";

describe("pushVariant", () => {
  it("picks a stable index from the seed", () => {
    expect(variantIndex("acc-a:follow:2026-12-05")).toBe(variantIndex("acc-a:follow:2026-12-05"));
    expect(new Set([variantIndex("acc-a:follow:2026-12-05"), variantIndex("acc-a:follow:2026-12-06"), variantIndex("acc-a:follow:2026-12-07")])).not.toEqual(
      new Set([1]),
    );
    expect(variantIndex("x")).toBeGreaterThanOrEqual(0);
    expect(variantIndex("x")).toBeLessThan(3);
  });

  it("rotates reminder wording from rmd variants", () => {
    const a = sayVariant("en", "rmd.todayReady", "reminder:2026-11-01", {});
    const b = sayVariant("en", "rmd.todayReady", "reminder:2026-11-02", {});
    expect(a).toBeTruthy();
    // With three variants, different days usually differ (not guaranteed, but these seeds were chosen to).
    const indices = new Set([
      variantIndex("reminder:2026-11-01"),
      variantIndex("reminder:2026-11-02"),
      variantIndex("reminder:2026-11-03"),
    ]);
    expect(indices.size).toBeGreaterThan(1);
  });

  it("uses UTC day keys for remote pushes", () => {
    expect(pushDayKey(Date.UTC(2026, 11, 5, 23))).toBe("2026-12-05");
  });
});