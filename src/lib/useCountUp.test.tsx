// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { feel } from "./juice";
import { useCountUp, useCountUpFromSeen } from "./useCountUp";

function Count({ to, from }: { to: number; from?: number }) {
  return <p data-testid="n">{useCountUp(to, 900, from)}</p>;
}
function Seen({ value }: { value: number }) {
  return <p data-testid="n">{useCountUpFromSeen("xp", value)}</p>;
}
const shown = () => Number(screen.getByTestId("n").textContent);

/** requestAnimationFrame and performance.now on one hand-turned clock, so each frame is exact. */
let clock = 0;
let frames: FrameRequestCallback[] = [];
const frame = (ms: number) =>
  act(() => {
    clock += ms;
    const due = frames;
    frames = [];
    for (const f of due) f(clock);
  });

beforeEach(() => {
  clock = 1000;
  frames = [];
  localStorage.clear();
  feel.calm = false;
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => frames.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => {
    frames = [];
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  feel.calm = false;
});

describe("useCountUp", () => {
  it("counts from zero to the total, easing out, and lands exactly on it", () => {
    render(<Count to={1000} />);
    expect(shown()).toBe(0);
    frame(450);
    // Ease-out cubic: half the time is 87.5% of the way.
    expect(shown()).toBe(875);
    frame(450);
    expect(shown()).toBe(1000);
    expect(frames).toHaveLength(0);
  });

  it("counts on from the number on screen when the total changes", () => {
    const { rerender } = render(<Count to={100} />);
    frame(900);
    expect(shown()).toBe(100);
    rerender(<Count to={200} />);
    frame(450);
    expect(shown()).toBeGreaterThan(100);
    expect(shown()).toBeLessThan(200);
    frame(450);
    expect(shown()).toBe(200);
  });

  it("starts where it's told to, and doesn't move when there is nothing to count", () => {
    render(<Count to={500} from={500} />);
    expect(shown()).toBe(500);
    expect(frames).toHaveLength(0);
  });

  it("shows the total at once in Lean mode", () => {
    feel.calm = true;
    render(<Count to={1000} />);
    frame(1);
    expect(shown()).toBe(1000);
  });
});

describe("useCountUpFromSeen", () => {
  it("shows the number at once on a first visit and remembers it", () => {
    render(<Seen value={400} />);
    expect(shown()).toBe(400);
    expect(frames).toHaveLength(0);
    expect(localStorage.getItem("liftsmith.seen.xp")).toBe("400");
  });

  it("counts up from what was seen last when the number has grown", () => {
    localStorage.setItem("liftsmith.seen.xp", "400");
    render(<Seen value={600} />);
    expect(shown()).toBe(400);
    frame(900);
    expect(shown()).toBe(600);
    expect(localStorage.getItem("liftsmith.seen.xp")).toBe("600");
  });

  it("doesn't count down, and never remembers zero", () => {
    localStorage.setItem("liftsmith.seen.xp", "400");
    render(<Seen value={300} />);
    expect(shown()).toBe(300);
    cleanup();
    render(<Seen value={0} />);
    expect(localStorage.getItem("liftsmith.seen.xp")).toBe("300");
  });
});
