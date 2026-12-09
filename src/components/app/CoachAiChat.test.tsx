// @vitest-environment jsdom
// Liftsmith coach's chat (docs/decisions/liftsmith-coach.md): a suggested change waits on a card until the lifter
// answers it, Apply runs the store's own method and says Done, No thanks leaves the app as it was, and Never mode
// shows no buttons at all.
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { useAccount } from "@/lib/auth";
import { loadChat, useCoachChat, type ChatMessage } from "@/lib/coachAi";
import { useApp } from "@/lib/store";

import { actionLabel, CoachAiChat } from "./CoachAiChat";

const credits = { source: "month", blocked: null, left: 12, pool: 20, warn: false };

beforeAll(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ on: true, configured: true, minor: false, pro: true, pass: false, credits }))),
  );
  useAccount.setState({ account: { token: "t", id: "acct-1", email: "a@example.com", providers: ["email"], via: "email" } });
});
afterAll(() => vi.unstubAllGlobals());
afterEach(cleanup);

const deload: ChatMessage = {
  id: "m1",
  role: "assistant",
  text: "Three workouts of missed reps. An easier week will help.",
  at: 1,
  actions: [{ id: "a1", tool: "start_deload", args: {}, why: "Missed reps three workouts running.", state: "pending" }],
};

function show(messages: ChatMessage[]) {
  loadChat();
  act(() => useCoachChat.setState({ messages, undo: null }));
}

describe("Liftsmith coach's chat", () => {
  let startDeload: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    startDeload = vi.fn();
    useApp.setState({ startDeload, profile: { ...useApp.getState().profile, coachConfirm: undefined } } as never);
  });

  it("names each change in plain words", () => {
    expect(actionLabel({ tool: "start_deload", args: {} })).toBe("Make this week a deload");
    expect(actionLabel({ tool: "set_minutes", args: { minutes: 30 } })).toBe("Workout length: 30 minutes");
  });

  it("applies a change only when the lifter taps Apply", async () => {
    render(<CoachAiChat mode="dock" />);
    show([deload]);
    expect(screen.getByText("Make this week a deload")).toBeTruthy();
    expect(screen.getByText("Missed reps three workouts running.")).toBeTruthy();
    expect(startDeload).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(startDeload).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Done")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
  });

  it("leaves the app alone on No thanks", async () => {
    render(<CoachAiChat mode="dock" />);
    show([{ ...deload, actions: deload.actions!.map((a) => ({ ...a, state: "pending" as const })) }]);
    await userEvent.click(screen.getByRole("button", { name: "No thanks" }));
    expect(startDeload).not.toHaveBeenCalled();
    expect(screen.getByText("Skipped")).toBeTruthy();
  });

  it("shows no buttons when the lifter chose Never", () => {
    useApp.setState({ profile: { ...useApp.getState().profile, coachConfirm: "deny" } });
    render(<CoachAiChat mode="dock" />);
    show([{ ...deload, actions: deload.actions!.map((a) => ({ ...a, state: "pending" as const })) }]);
    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
  });

  it("fills a pinned sheet instead of using a fixed tall block that would nest-scroll", () => {
    const { container } = render(
      <div className="flex h-[40rem] flex-col">
        <CoachAiChat mode="sheet" />
      </div>,
    );
    const root = container.querySelector('[data-testid="coach-ai-chat"]');
    expect(root?.className).toMatch(/flex-1/);
    expect(root?.className).toMatch(/min-h-0/);
    expect(root?.className).not.toMatch(/70vh/);
  });
});
