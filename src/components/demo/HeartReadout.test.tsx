// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HeartReadout } from "./HeartReadout";

describe("live heart rate line", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("glides to a new reading over several frames instead of jumping", () => {
    const frames: FrameRequestCallback[] = [];
    let clock = 0;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => {});
    vi.spyOn(performance, "now").mockImplementation(() => clock);
    const run = (ms: number) => {
      clock += ms;
      const cb = frames.shift();
      cb?.(clock);
    };
    const { rerender } = render(<HeartReadout bpm={120} trend={[110, 115, 120]} />);
    const line = () => screen.getByTestId("heart-trend").querySelector("path[stroke]")!.getAttribute("d");
    const start = line();
    rerender(<HeartReadout bpm={140} trend={[110, 115, 120, 140]} />);
    run(16);
    const early = line();
    run(300);
    const mid = line();
    for (let i = 0; i < 200 && frames.length; i++) run(16);
    const end = line();
    // Each step is a different drawing, and the loop stops once the line has settled.
    expect(new Set([start, early, mid, end]).size).toBe(4);
    expect(frames).toHaveLength(0);
    expect(end).toMatch(/^M0 /);
    expect(end).toMatch(/L44 1\.5$/);
  });
});
