import { describe, expect, it } from "vitest";

import { framePoints, settledFrame, slideMs, TREND_SAMPLES, trendPath, trendPoints, trendWindow } from "./hrTrend";

describe("heart rate trend line", () => {
  it("draws nothing until there are two readings", () => {
    expect(trendPoints([], 44, 14)).toEqual([]);
    expect(trendPoints([120], 44, 14)).toEqual([]);
    expect(trendPath([])).toBe("");
  });

  it("spans the width, with higher bpm higher up", () => {
    const pts = trendPoints([100, 140, 120], 44, 14);
    expect(pts.map((p) => p[0])).toEqual([0, 22, 44]);
    expect(pts[1]![1]).toBeLessThan(pts[2]![1]);
    expect(pts[2]![1]).toBeLessThan(pts[0]![1]);
    expect(pts[1]![1]).toBe(1.5);
    expect(pts[0]![1]).toBe(12.5);
  });

  it("keeps a steady heart rate near the middle instead of magnifying noise", () => {
    const pts = trendPoints([130, 131, 130, 131], 44, 14);
    for (const [, y] of pts) expect(Math.abs(y - 7)).toBeLessThan(1.5);
  });

  it("shows only the last couple of minutes and skips bad readings", () => {
    const long = Array.from({ length: TREND_SAMPLES + 30 }, (_, i) => 100 + (i % 20));
    expect(trendPoints(long, 44, 14)).toHaveLength(TREND_SAMPLES);
    expect(trendPoints([120, 0, Number.NaN, 130], 44, 14)).toHaveLength(2);
  });

  it("makes one smooth path that ends on the latest reading", () => {
    const d = trendPath(trendPoints([110, 120, 115, 125], 44, 14));
    expect(d).toMatch(/^M0 [\d.]+( Q[\d. ]+)+ L44 [\d.]+$/);
  });

  it("slides between readings without a jump when the next one arrives", () => {
    // Settled on [110, 120, 115]; a new reading of 130 arrives and starts its slide from scroll 0.
    const before = trendWindow([110, 120, 115]);
    const after = trendWindow([110, 120, 115, 130]);
    const range = { lo: 100, hi: 140 };
    const settled = framePoints(before, 44, 14, { scroll: 1, head: 115, ...range });
    const start = framePoints(after, 44, 14, { scroll: 0, head: 115, ...range });
    // The new head starts on top of the old one, and every older reading is where it was.
    expect(start.slice(0, 3)).toEqual(settled);
    expect(start[3]).toEqual(settled[2]);
    // Halfway through, the old head has moved left and the new head is still at the right edge.
    const mid = framePoints(after, 44, 14, { scroll: 0.5, head: 122, ...range });
    expect(mid[2]![0]).toBeGreaterThan(14.6);
    expect(mid[2]![0]).toBeLessThan(44);
    expect(mid[3]![0]).toBe(44);
    expect(mid[0]![0]).toBe(0);
  });

  it("cuts the oldest reading at the left edge once the window is full", () => {
    const xs = trendWindow(Array.from({ length: TREND_SAMPLES + 10 }, (_, i) => 100 + (i % 7)));
    expect(xs).toHaveLength(TREND_SAMPLES + 1);
    const pts = framePoints(xs, 44, 14, { ...settledFrame(xs), scroll: 0.4 });
    expect(pts[0]![0]).toBe(0);
    expect(pts.every(([x]) => x >= 0 && x <= 44)).toBe(true);
    expect(pts[pts.length - 1]![0]).toBe(44);
  });

  it("draws the head at the gliding value, not the newest reading", () => {
    const xs = [110, 120];
    const pts = framePoints(xs, 44, 14, { scroll: 1, head: 115, lo: 110, hi: 120 });
    expect(pts[1]![1]).toBe(7);
  });

  it("paces the slide to how often readings come in", () => {
    expect(slideMs(1000, 1000)).toBe(1000);
    expect(slideMs(2000, 1000)).toBe(1500);
    expect(slideMs(10, 1000)).toBe(650);
    expect(slideMs(60_000, 1000)).toBe(1750);
  });
});
