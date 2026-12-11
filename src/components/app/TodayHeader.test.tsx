// @vitest-environment jsdom
// Today's header: the flame opens the week streak, the level opens Awards, and the coach chip is the kettlebell.
import "fake-indexeddb/auto";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LOGO_TAP_GAP_MS } from "@/lib/eggs";
import { useApp } from "@/lib/store";

import { Stats } from "./Stats";
import { Flame, Today } from "./Today";

beforeEach(async () => {
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  window.scrollTo = () => {};
  await useApp.getState().reset();
  useApp.getState().setProfile({ onboarded: true });
  location.hash = "#/today";
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  location.hash = "";
});

describe("Today header", () => {
  it("opens Awards from the level", () => {
    render(<Today />);
    const level = screen.getByRole("button", { name: /open Awards/i });
    expect(level.getAttribute("aria-label")).toMatch(/^Lv \d/);
    fireEvent.click(level);
    expect(location.hash).toBe("#/awards");
  });

  it("opens the week streak from the flame after the tap window", () => {
    vi.useFakeTimers();
    render(<Flame weeks={2} />);
    fireEvent.click(screen.getByRole("button"), { detail: 1 });
    expect(location.hash).toBe("#/today");
    act(() => {
      vi.advanceTimersByTime(LOGO_TAP_GAP_MS);
    });
    expect(location.hash).toBe("#/progress/streak");
  });

  it("opens the week streak at once from the keyboard", () => {
    render(<Flame weeks={2} />);
    fireEvent.click(screen.getByRole("button"), { detail: 0 });
    expect(location.hash).toBe("#/progress/streak");
  });

  it("keeps the seven-tap bonus day from navigating away", () => {
    vi.useFakeTimers();
    const bonusDay = vi.fn(() => "ok" as const);
    useApp.setState({ bonusDay });
    render(<Flame weeks={2} />);
    const flame = screen.getByRole("button");
    for (let i = 0; i < 7; i++) fireEvent.click(flame, { detail: 1 });
    act(() => {
      vi.advanceTimersByTime(LOGO_TAP_GAP_MS);
    });
    expect(bonusDay).toHaveBeenCalled();
    expect(location.hash).toBe("#/today");
  });
});

describe("week streak page", () => {
  it("shows the week streak and this week's days", async () => {
    location.hash = "#/progress/streak";
    render(<Stats />);
    expect(await screen.findByTestId("week-streak")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Week streak" })).toBeTruthy();
    expect(screen.getByText("This week")).toBeTruthy();
  });

  it("opens the week streak from the Progress tile", async () => {
    location.hash = "#/progress";
    render(<Stats />);
    const tile = screen.getByRole("button", { name: /This week|Week streak/ });
    expect(tile.getAttribute("aria-label")).toBeNull();
    fireEvent.click(tile);
    expect(location.hash).toBe("#/progress/streak");
  });
});
