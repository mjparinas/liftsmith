// @vitest-environment jsdom
// Tests for the public Liftsmith Simulator (/simulator/, docs/decisions/simulator.md):
//  1. Every one of the 193 features on /features/ has a live Show me target (fails when a new feature is added without one).
//  2. Every one of the 24 connections on /features/ has a live Show me target.
//  3. Every feature and connection setup runs cleanly on Phone, Watch and Desktop.
//  4. Every one of the 12 guided lessons walks step by step to completion via "Show me", including #create.
//  5. Wandering off mid-lesson recovers cleanly when "Show me" is pressed, and Back rewinds step state.

import { existsSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import SimulatorRoute from "@/app/simulator/page";
import { ALL_CONNECTIONS, ALL_FEATURES } from "@/content/features";

import { SIM_EXERCISES } from "./data";
import { SIM_LESSONS } from "./lessons";
import { freshSimState } from "./state";
import { SIM_CONNECTION_TARGETS, SIM_FEATURE_TARGETS } from "./targets";

describe("Liftsmith simulator (/simulator/)", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("reduce"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    Element.prototype.scrollIntoView = vi.fn();
    localStorage.clear();
    window.history.replaceState(null, "", "/simulator/");
  });

  afterEach(cleanup);

  it("uses published exercise stills", () => {
    for (const exercise of Object.values(SIM_EXERCISES)) {
      expect(existsSync("public" + exercise.still), exercise.id).toBe(true);
    }
  });

  it("maps every feature on /features/ to a Show me target with no missing or stale ids", () => {
    const featureIds = ALL_FEATURES.map((f) => f.id);
    expect(featureIds.filter((id) => !(id in SIM_FEATURE_TARGETS))).toEqual([]);
    expect(Object.keys(SIM_FEATURE_TARGETS).filter((id) => !featureIds.includes(id))).toEqual([]);
  });

  it("maps every connection on /features/ to a Show me target with no missing or stale ids", () => {
    const connIds = ALL_CONNECTIONS.map((c) => c.id);
    expect(connIds.filter((id) => !(id in SIM_CONNECTION_TARGETS))).toEqual([]);
    expect(Object.keys(SIM_CONNECTION_TARGETS).filter((id) => !connIds.includes(id))).toEqual([]);
  });

  it("sets up every feature and connection across Phone, Watch and Desktop without throwing", () => {
    for (const [id, jump] of [...Object.entries(SIM_FEATURE_TARGETS), ...Object.entries(SIM_CONNECTION_TARGETS)]) {
      for (const dev of ["phone", "watch", "desktop"] as const) {
        const s = freshSimState(dev);
        expect(() => jump.setup(s), `${id} on ${dev}`).not.toThrow();
        expect(jump.hint.trim().length, `${id} hint`).toBeGreaterThan(10);
      }
    }
  });

  it("walks every guided lesson from start to finish via Show me", () => {
    const { container } = render(<SimulatorRoute />);
    expect(screen.getByRole("heading", { level: 1, name: /Explore Liftsmith in your browser/i })).toBeInTheDocument();

    for (const lesson of SIM_LESSONS) {
      const lessonBtn = container.querySelector<HTMLButtonElement>(`[data-lesson-btn="${lesson.id}"]`);
      expect(lessonBtn, `lesson button ${lesson.id}`).not.toBeNull();
      fireEvent.click(lessonBtn!);

      for (let i = 0; i < lesson.steps.length; i++) {
        const step = lesson.steps[i]!;
        const target = container.querySelector(`[data-sim-t="${step.target}"]`);
        expect(target, `lesson ${lesson.id} step ${i + 1} target ${step.target}`).not.toBeNull();
        const showMe = container.querySelector<HTMLButtonElement>("[data-sim-show-me]");
        expect(showMe, `lesson ${lesson.id} step ${i + 1} Show me`).not.toBeNull();
        fireEvent.click(showMe!);
      }

      expect(screen.getByText(new RegExp(`Lesson ${lesson.num} complete`, "i"))).toBeInTheDocument();
    }
  });

  it("opens Lesson 02 (Create a routine & superset) on #create, rewinds on Back and recovers when wandering off", () => {
    window.history.replaceState(null, "", "#create");
    const { container } = render(<SimulatorRoute />);

    // #create starts Lesson 02
    expect(screen.getByRole("heading", { level: 2, name: /Create a routine & superset/i })).toBeInTheDocument();

    // Advance step 1
    fireEvent.click(container.querySelector<HTMLButtonElement>("[data-sim-show-me]")!);
    expect(screen.getByText(/STEP 02 OF 7/)).toBeInTheDocument();

    // Back rewinds to step 1
    fireEvent.click(screen.getByRole("button", { name: "‹ Back" }));
    expect(screen.getByText(/STEP 01 OF 7/)).toBeInTheDocument();

    // Wander off to Awards tab, then press Show me — should recover and advance cleanly
    fireEvent.click(container.querySelector<HTMLButtonElement>('[data-sim-t="nav-awards"]')!);
    fireEvent.click(container.querySelector<HTMLButtonElement>("[data-sim-show-me]")!);
    expect(screen.getByText(/STEP 02 OF 7/)).toBeInTheDocument();
  });

  it("lets visitors leave a deep-linked lesson and counts watch rest across minute boundaries", async () => {
    window.history.replaceState(null, "", "#create");
    vi.useFakeTimers();
    try {
      const { container } = render(<SimulatorRoute />);
      const click = (selector: string) => fireEvent.click(container.querySelector<HTMLButtonElement>(selector)!);
      click('[data-lesson-btn="watch"]');
      for (let i = 0; i < 4; i++) click("[data-sim-show-me]");
      expect(screen.getByText("1:28")).toBeInTheDocument();
      await act(() => vi.advanceTimersByTime(29000));
      expect(screen.getByText("0:59")).toBeInTheDocument();
      await act(() => vi.advanceTimersByTime(59000));
      expect(container.querySelector('[data-sim-t="watch-log-set"]')).toBeInTheDocument();
      click('[data-sim-t="watch-open-hold"]');
      await act(() => vi.advanceTimersByTime(3000));
      expect(screen.getByText("57 s")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("jumps to features across Phone, Watch and Desktop from the directory", () => {
    const { container } = render(<SimulatorRoute />);
    for (const id of ["plates", "machine-taken", "desktop", "coach-form-videos", "lab-rep-count", "recovery-map"]) {
      const btn = container.querySelector<HTMLButtonElement>(`[data-sim-jump="${id}"]`);
      expect(btn, id).not.toBeNull();
      fireEvent.click(btn!);
      expect(screen.getByText("Feature spotlight")).toBeInTheDocument();
    }
  });
});
