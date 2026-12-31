// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { exercise } from "@/lib/exercises";
import { useApp } from "@/lib/store";

import { Today } from "./Today";

beforeEach(async () => {
  localStorage.clear();
  await useApp.getState().reset();
  const gymId = useApp.getState().addGym("commercial");
  useApp.getState().setProfile({
    onboarded: true,
    goal: "muscle",
    activeGymId: gymId,
    minutes: 45,
    pro: { offeredAt: 1, subscribed: true, plan: "annual" },
  });
  useApp.getState().replan();
});

afterEach(() => {
  cleanup();
});

describe("Pre-workout exercise sheet and swaps on Today", () => {
  it("opens How-to from Today, swaps an exercise with Don't suggest again, and keeps the swap across slider changes", async () => {
    const user = userEvent.setup();
    render(<Today />);

    const firstId = useApp.getState().preview!.items[0]!.exerciseId;
    const firstName = exercise(firstId).name;

    const list = screen.getByTestId("plan-list");
    const firstRow = within(list).getAllByRole("listitem")[0]!;
    const openBtn = within(firstRow)
      .getAllByRole("button")
      .find((b) => b.textContent?.includes(firstName))!;
    await user.click(openBtn);

    const dialog = screen.getByRole("dialog", { name: firstName });
    await user.click(within(dialog).getByRole("button", { name: "Swap" }));

    const swapDialog = screen.getByRole("dialog", { name: `Swap ${firstName}` });
    await user.click(within(swapDialog).getByRole("switch", { name: "Don't suggest this exercise again" }));

    const swapOption = within(swapDialog)
      .getAllByRole("button")
      .find((b) => b.textContent?.includes("Swap") && b.textContent !== "Swap")!;
    await user.click(swapOption);

    const afterId = useApp.getState().preview!.items[0]!.exerciseId;
    expect(afterId).not.toBe(firstId);
    expect(useApp.getState().profile.training?.excluded).toContain(firstId);

    // Moving Today's length slider preserves the chosen exercise in place.
    useApp.getState().setProfile({ minutes: 60 });
    expect(useApp.getState().preview!.items.some((i) => i.exerciseId === afterId)).toBe(true);
    expect(useApp.getState().preview!.items.some((i) => i.exerciseId === firstId)).toBe(false);
  });
});
