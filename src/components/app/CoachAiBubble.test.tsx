// @vitest-environment jsdom
// Liftsmith Coach launcher on phones: Today gets a header chip; other tabs get a left icon chip — never a FAB over Start.
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAccount } from "@/lib/auth";
import { loadChat, useCoachChat } from "@/lib/coachAi";
import { useApp } from "@/lib/store";

import { CoachAiBubble, TodayCoachAiChip, WorkoutCoachAsk } from "./CoachAiBubble";

vi.mock("./useUnlocked", () => ({ useUnlocked: () => true }));
vi.mock("@/lib/coachAi", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/coachAi")>();
  return { ...actual, coachAvailable: () => true };
});

beforeEach(() => {
  useAccount.setState({ account: { token: "t", id: "acct-1", email: "a@example.com", providers: ["email"], via: "email" } });
  useApp.setState({ profile: { ...useApp.getState().profile, birthYear: 1990 } });
});
afterEach(cleanup);

describe("Liftsmith Coach launcher", () => {
  it("keeps Today clear of the floating chip", () => {
    render(<CoachAiBubble route="today" />);
    expect(screen.queryByTestId("coach-ai-bubble")).toBeNull();
  });

  it("shows an icon chip on other tab screens and reserves scroll clearance", () => {
    render(<CoachAiBubble route="stats" />);
    expect(screen.getByTestId("coach-ai-bubble")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Open Liftsmith Coach" })).toBeTruthy();
    expect(screen.queryByText("Liftsmith Coach")).toBeNull();
    expect(document.documentElement.style.getPropertyValue("--coach-chip")).toBe("4.75rem");
  });

  it("offers a kettlebell chip for Today's header without the AI label", () => {
    render(<TodayCoachAiChip />);
    expect(screen.getByTestId("coach-ai-today")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Open Liftsmith Coach" })).toBeTruthy();
    expect(screen.queryByText("AI")).toBeNull();
  });

  it("never floats a chip over a workout", () => {
    render(<CoachAiBubble route="workout" />);
    expect(screen.queryByTestId("coach-ai-bubble")).toBeNull();
  });

  it("never floats a chip over Forged", () => {
    render(<CoachAiBubble route="forged" />);
    expect(screen.queryByTestId("coach-ai-bubble")).toBeNull();
    expect(document.documentElement.style.getPropertyValue("--coach-chip")).toBe("");
  });

  it("shows a header kettlebell only during rest, and opens the chat from it", async () => {
    const { rerender } = render(<WorkoutCoachAsk resting={false} finished={false} />);
    expect(screen.queryByTestId("coach-ai-rest")).toBeNull();
    rerender(<WorkoutCoachAsk resting finished={false} />);
    expect(screen.getByTestId("coach-ai-rest")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ask Liftsmith Coach" })).toBeTruthy();
    expect(screen.queryByText("Ask Liftsmith Coach")).toBeNull();
    rerender(<WorkoutCoachAsk resting finished />);
    expect(screen.queryByTestId("coach-ai-rest")).toBeNull();
    cleanup();
    render(
      <>
        <CoachAiBubble route="workout" />
        <WorkoutCoachAsk resting finished={false} />
      </>,
    );
    await userEvent.click(screen.getByTestId("coach-ai-rest"));
    expect(screen.getByRole("dialog", { name: "Liftsmith Coach" })).toBeTruthy();
  });

  it("marks the launcher when a confirm card is still waiting", () => {
    loadChat();
    render(<TodayCoachAiChip />);
    act(() =>
      useCoachChat.setState({
        messages: [
          {
            id: "m1",
            role: "assistant",
            text: "An easier week will help.",
            at: 1,
            actions: [{ id: "a1", tool: "start_deload", args: {}, why: "Missed reps.", state: "pending" }],
          },
        ],
      }),
    );
    expect(screen.getByRole("button", { name: "Open Liftsmith Coach, a change is waiting" })).toBeTruthy();
  });
});
