// @vitest-environment jsdom
import "fake-indexeddb/auto";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ForgedPublicView } from "@/components/site/ForgedPublicView";
import type { ForgedPublicPayload } from "@/lib/forgedPublic";
import { setLanguage } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { DAY, makeProfile, makeWorkout, NOW } from "@/test/factories";

import { ForgedScreen } from "./Forged";

vi.mock("canvas-confetti", () => ({ default: () => {} }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  setLanguage("system");
});

function publicPayload(over: Partial<ForgedPublicPayload> = {}): ForgedPublicPayload {
  return {
    year: 2026,
    workouts: 12,
    sets: 40,
    hours: 8,
    workoutsByMonth: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    bestMonth: 0,
    longestStreakWeeks: 2,
    prs: 3,
    improved: [{ name: "Bench press", pct: 10 }],
    persona: "consistency",
    showWeights: false,
    name: "Alex",
    ...over,
  };
}

function seedYear() {
  const year = new Date(NOW).getFullYear();
  const events = [0, 1, 2, 3, 4].flatMap((i) => makeWorkout(`f${i}`, NOW - (30 - i * 5) * DAY, [{ weight: 60 }, { weight: 65 }]));
  useApp.setState({ events, profile: makeProfile() });
  return year;
}

describe("Forged share page", () => {
  it("keeps share actions tappable without the page-turn hit zones", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const year = seedYear();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ForgedScreen arg={String(year)} />);

    expect(screen.getByRole("button", { name: "Previous page" })).toBeInTheDocument();
    // Edge hit-zone plus the visible Next page control.
    expect(screen.getAllByRole("button", { name: "Next page" }).length).toBeGreaterThan(1);

    // cover → showed → lifted → signature → stronger → persona → share
    for (let i = 0; i < 6; i++) {
      const nexts = screen.getAllByRole("button", { name: "Next page" });
      await user.click(nexts[nexts.length - 1]!);
    }

    expect(screen.getByRole("button", { name: "Forge the new year" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Share my year" })).toBeInTheDocument();
    // Visible Previous (no Next / no edge hit-zones on the share page).
    expect(screen.getByRole("button", { name: "Previous page" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next page" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Share my year" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    // Still on the summary page — the old edge hit-zones used to turn the page instead.
    expect(screen.getByText("Page 7 of 8")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy public link" })).toBeInTheDocument();
  });

  it("turns back a page with Previous and with a rightward swipe", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const year = seedYear();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { container } = render(<ForgedScreen arg={String(year)} />);

    await user.click(screen.getAllByRole("button", { name: "Next page" }).at(-1)!);
    expect(screen.getByText("Page 2 of 8")).toBeInTheDocument();

    // Hit-zone plus the visible footer control.
    const prevs = screen.getAllByRole("button", { name: "Previous page" });
    await user.click(prevs[prevs.length - 1]!);
    expect(screen.getByText("Page 1 of 8")).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "Next page" }).at(-1)!);
    const stage = container.querySelector(".fg-stage");
    expect(stage).toBeTruthy();
    // Start on the left hit-zone (where reverse swipes begin) and still turn back.
    const leftZone = screen.getAllByRole("button", { name: "Previous page" })[0]!;
    fireEvent.touchStart(leftZone, { changedTouches: [{ clientX: 40, clientY: 200 }] });
    fireEvent.touchEnd(stage!, { changedTouches: [{ clientX: 140, clientY: 200 }] });
    expect(screen.getByText("Page 1 of 8")).toBeInTheDocument();
  });
});

describe("Forged public page", () => {
  it("ends on Try Liftsmith, with sets when weights are hidden and no signature without an exercise id", async () => {
    const user = userEvent.setup();
    render(<ForgedPublicView lang="en" payload={publicPayload()} invite="ABCDEFGH" />);

    expect(await screen.findByText("Page 1 of 6")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Next page" }).at(-1)!);
    await user.click(screen.getAllByRole("button", { name: "Next page" }).at(-1)!);
    expect(screen.getByText("Sets")).toBeInTheDocument();
    expect(screen.queryByText("Total lifted")).toBeNull();

    for (let i = 0; i < 3; i++) await user.click(screen.getAllByRole("button", { name: "Next page" }).at(-1)!);
    expect(screen.getByText("Page 6 of 6")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Try Liftsmith" })).toHaveAttribute("href", "/app/?invite=ABCDEFGH");
    expect(screen.queryByRole("button", { name: "Copy public link" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Forge the new year" })).toBeNull();
    expect(screen.queryByText("Your signature lift")).toBeNull();
  });

  it("keeps a signature page when the catalog exercise id is set", async () => {
    render(
      <ForgedPublicView
        lang="en"
        payload={publicPayload({ topExercise: { id: "bench-press", name: "Bench press", sets: 20 } })}
        invite=""
      />,
    );
    expect(await screen.findByText("Page 1 of 7")).toBeInTheDocument();
  });
});
