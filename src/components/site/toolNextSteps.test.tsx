// @vitest-environment jsdom
// Every free tool's result ends in a next step: a working set under the 1RM, a clean-load line under the plates, what
// the interval timer finished, and the one filter to loosen when the workout generator finds nothing.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PRESETS } from "@/lib/intervals";
import { estimate } from "@/lib/onerm";

import { finishedLine, INTERVAL_EN } from "./IntervalTimer";
import { nextStep, OneRmCalculator } from "./OneRmCalculator";
import { PlateCalculator } from "./PlateCalculator";
import { loosenFor } from "./WorkoutGenerator";

afterEach(() => {
  cleanup();
  delete (navigator as { share?: unknown }).share;
});

describe("next steps on the free tools", () => {
  it("1RM: five reps with two to spare, on a loadable weight", () => {
    const kg = nextStep(100, "kg")!;
    expect(kg.weight % 2.5).toBe(0);
    expect(kg.weight).toBeLessThan(100);
    expect(estimate(kg.weight, 7)).toBeLessThanOrEqual(100 + 2.5);
    expect(kg.pct).toBe(Math.round(kg.weight));
    expect(nextStep(140, "lb")!.weight % 5).toBe(0);
    expect(nextStep(0, "kg")).toBeNull();
  });

  it("1RM: shows the next step, and Share only where the browser can share", () => {
    render(<OneRmCalculator />);
    expect(screen.getByTestId("onerm-next").textContent).toMatch(/^Next step: train at \d+%, [\d.]+ kg for 5 reps with 2 to spare\.$/);
    expect(screen.queryByRole("button", { name: "Share" })).toBeNull();
    cleanup();
    (navigator as { share?: unknown }).share = () => Promise.resolve();
    render(<OneRmCalculator />);
    expect(screen.getByRole("button", { name: "Share" })).toBeTruthy();
  });

  it("plates: says when the load is exact", () => {
    render(<PlateCalculator />);
    expect(screen.getByText(/^Clean load: these plates make exactly /)).toBeTruthy();
  });

  it("interval timer: says what was finished", () => {
    const plan = { ...PRESETS.tabata, rounds: 8, work: 30 };
    expect(finishedLine(INTERVAL_EN, plan)).toBe("Rounds: 8 · Work: 4:00");
  });

  it("generator: loosens the area first, then moves to a bigger ready-made set", () => {
    const kits: Parameters<typeof loosenFor>[1] = [
      ["commercial", ["barbell", "dumbbells", "bench", "cable"]],
      ["home", ["barbell", "dumbbells", "bench"]],
      ["dumbbells", ["dumbbells"]],
      ["bodyweight", []],
    ];
    expect(loosenFor({ focus: "arms", equipment: [] }, kits)).toEqual({ kind: "area", next: { focus: "full" } });
    expect(loosenFor({ focus: "full", equipment: [] }, kits)).toEqual({
      kind: "kit",
      kit: "dumbbells",
      next: { equipment: ["dumbbells"] },
    });
    expect(loosenFor({ focus: "full", equipment: ["kettlebells"] }, kits)).toMatchObject({ kind: "kit", kit: "commercial" });
    expect(loosenFor({ focus: "full", equipment: ["barbell", "dumbbells", "bench", "cable"] }, kits)).toBeNull();
  });
});
