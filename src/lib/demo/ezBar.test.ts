import { describe, expect, it } from "vitest";

import { EZ_BAR_PATH, EZ_CAMBER } from "./ezBar";

/** Height of the shaft at a distance along the bar (linear between path points). */
function yAt(z: number): number {
  for (let i = 0; i < EZ_BAR_PATH.length - 1; i++) {
    const a = EZ_BAR_PATH[i]!,
      b = EZ_BAR_PATH[i + 1]!;
    if (z >= a[2] && z <= b[2]) {
      const t = (z - a[2]) / (b[2] - a[2] || 1);
      return a[1] + t * (b[1] - a[1]);
    }
  }
  return 0;
}

describe("EZ bar demo shaft", () => {
  it("cams in the vertical plane so the usual demo camera sees a W, not a straight line", () => {
    expect(EZ_CAMBER).toBeGreaterThanOrEqual(0.16);
    const ys = EZ_BAR_PATH.map((p) => p[1]);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThanOrEqual(0.16);
    // Forward-only camber (x) vanished into depth at the demo's low camera pitch.
    expect(EZ_BAR_PATH.every((p) => p[0] === 0)).toBe(true);
    expect(EZ_BAR_PATH[0]).toEqual([0, 0, -0.75]);
    expect(EZ_BAR_PATH[EZ_BAR_PATH.length - 1]).toEqual([0, 0, 0.75]);
  });

  it("keeps sleeves and collars on the plate axis, and the grip span on the hand line", () => {
    for (const z of [-0.75, -0.5, -0.42, 0.42, 0.5, 0.75]) expect(yAt(z), `sleeve ${z}`).toBeCloseTo(0, 5);
    for (const z of [-0.2, -0.17, -0.13, -0.09, 0.09, 0.13, 0.17, 0.2]) expect(yAt(z), `grip ${z}`).toBeCloseTo(0, 5);
    expect(yAt(0)).toBeCloseTo(-EZ_CAMBER, 5);
    expect(yAt(-0.32)).toBeCloseTo(-EZ_CAMBER, 5);
  });
});
