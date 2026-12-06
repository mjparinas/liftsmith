// @vitest-environment jsdom
// The delight pass on the app's edges (2026-12-05, docs/decisions/delightful-extras.md "The edges of the app"):
// empty and error states with a tile or the mascot, the tab bar's pop, haptics on taps that change something, and
// a season tier reached since the last visit.
import "fake-indexeddb/auto";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { feel } from "@/lib/juice";
import { useApp } from "@/lib/store";
import { makeWorkout } from "@/test/factories";

import { TabBar } from "./App";
import { Measurements } from "./Measurements";
import { Recap } from "./Recap";
import { Today } from "./Today";
import { FavouriteButton } from "./TrainingSettings";

let buzz: ReturnType<typeof vi.fn>;

beforeEach(async () => {
  await useApp.getState().reset();
  useApp.getState().setProfile({ onboarded: true });
  localStorage.clear();
  feel.haptics = true;
  buzz = vi.fn();
  Object.defineProperty(navigator, "vibrate", { value: buzz, configurable: true });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  location.hash = "";
});

describe("empty states", () => {
  it("gives a recap with nothing in it the curious mascot, a title and the line of help", () => {
    render(<Recap />);
    expect(screen.getByText("Nothing to recap yet")).toBeTruthy();
    expect(screen.getByText(/Your recap fills in as you train/)).toBeTruthy();
    expect(document.querySelector("[data-mascot='curious']")).toBeTruthy();
  });

  it("gives measurements a title above the how-to line", () => {
    render(<Measurements />);
    expect(screen.getByText("No measurements yet")).toBeTruthy();
    expect(screen.getByText(/Start with your waist/)).toBeTruthy();
  });
});

describe("the tab bar", () => {
  it("pops the icon of the tab just tapped, and nothing on load", async () => {
    const user = userEvent.setup();
    const { rerender, container } = render(<TabBar route="today" />);
    expect(container.querySelector(".animate-tab-pop")).toBeNull();
    const progress = screen.getByRole("button", { name: "Progress" });
    await user.click(progress);
    rerender(<TabBar route="stats" />);
    expect(progress.querySelector("svg")?.classList.contains("animate-tab-pop")).toBe(true);
    expect(container.querySelectorAll(".animate-tab-pop")).toHaveLength(1);
    expect(buzz).toHaveBeenCalled();
    // Reaching another tab without a tap (a link, back) pops nothing.
    rerender(<TabBar route="today" />);
    expect(container.querySelector(".animate-tab-pop")).toBeNull();
  });
});

describe("taps that change something are felt", () => {
  it("buzzes when an exercise is starred, and not with Vibration off", async () => {
    const user = userEvent.setup();
    render(<FavouriteButton exerciseId="back-squat" />);
    await user.click(screen.getByRole("button"));
    expect(useApp.getState().profile.training?.favourites).toEqual(["back-squat"]);
    expect(buzz).toHaveBeenCalledTimes(1);
    feel.haptics = false;
    await user.click(screen.getByRole("button"));
    expect(useApp.getState().profile.training?.favourites ?? []).toEqual([]);
    expect(buzz).toHaveBeenCalledTimes(1);
  });

  it("buzzes on each step of the workout length slider, and not with Vibration off", () => {
    render(<Today />);
    const slider = screen.getByLabelText("Workout length");
    fireEvent.change(slider, { target: { value: "30" } });
    expect(useApp.getState().profile.minutes).toBe(30);
    expect(buzz).toHaveBeenCalledTimes(1);
    fireEvent.change(slider, { target: { value: "30" } });
    expect(buzz).toHaveBeenCalledTimes(1);
    feel.haptics = false;
    fireEvent.change(slider, { target: { value: "45" } });
    expect(useApp.getState().profile.minutes).toBe(45);
    expect(buzz).toHaveBeenCalledTimes(1);
  });
});

describe("a season tier reached since the last visit", () => {
  // The first built-in season (Ember) starts on Monday 23 November 2026.
  const MON = new Date(2026, 10, 23, 18).getTime();
  const DAY = 86400_000;
  const train = async (days: number[]) => {
    const events = days.flatMap((d) => makeWorkout(`w${d}`, MON + d * DAY, [{ exerciseId: "back-squat", weight: 100, reps: 5 }]));
    useApp.setState({ events, stats: (await import("@/lib/derive")).derive(events, MON + 5 * DAY) });
    useApp.getState().setProfile({ daysPerWeek: 3 });
  };

  it("says so once, with a buzz, then stays quiet", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: MON + 5 * DAY });
    const { SeasonScreen } = await import("./Season");
    await train([0, 2, 4]);
    const first = render(<SeasonScreen />);
    expect(screen.getByRole("status").textContent).toMatch(/Tier \d+ reached/);
    expect(buzz).toHaveBeenCalled();
    first.unmount();
    buzz.mockClear();
    render(<SeasonScreen />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(buzz).not.toHaveBeenCalled();
  });

  it("says nothing at tier 0", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: MON + 5 * DAY });
    const { SeasonScreen } = await import("./Season");
    await train([]);
    render(<SeasonScreen />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(buzz).not.toHaveBeenCalled();
  });
});
