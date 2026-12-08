// @vitest-environment jsdom
import "fake-indexeddb/auto";

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useApp } from "@/lib/store";
import { DAY, makeProfile, makeWorkout, NOW } from "@/test/factories";

import { ForgedScreen } from "./Forged";

vi.mock("canvas-confetti", () => ({ default: () => {} }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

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

    expect(screen.getByRole("button", { name: "Share my year" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Previous page" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Next page" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Share my year" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    // Still on the summary page — the old edge hit-zones used to turn the page instead.
    expect(screen.getByText("Page 7 of 8")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy public link" })).toBeInTheDocument();
  });
});
