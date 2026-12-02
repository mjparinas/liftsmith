import { describe, expect, it } from "vitest";

import { unitFromLocale } from "./defaults";
import { setupPreview } from "./setupPreview";

describe("unitFromLocale", () => {
  it("picks pounds for United States English and kilograms elsewhere", () => {
    expect(unitFromLocale(["en-US"])).toBe("lb");
    expect(unitFromLocale(["en-US-u-fw-mon"])).toBe("lb");
    expect(unitFromLocale(["en-CA"])).toBe("kg");
    expect(unitFromLocale(["en"])).toBe("kg");
    expect(unitFromLocale(["fr-FR", "en-US"])).toBe("kg");
  });
});

describe("setupPreview", () => {
  it("builds a short line for the first adaptive workout", () => {
    const p = setupPreview({
      goal: "muscle",
      experience: "new",
      daysPerWeek: 4,
      unit: "kg",
      bodyweightKg: 80,
      preset: "commercial",
    });
    expect(p.count).toBeGreaterThan(0);
    expect(p.minutes).toBeGreaterThan(0);
    expect(p.line).toMatch(/min/);
    expect(p.summary).toMatch(/4/);
  });
});
