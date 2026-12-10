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
    expect(actionLabel({ tool: "swap_exercise", args: { to: "db-bench-press" } })).toBe("Swap to Dumbbell bench press");
    expect(actionLabel({ tool: "short_on_time", args: { minutes: 30 } })).toBe("Fit the rest into 30 minutes");
    expect(actionLabel({ tool: "later_exercise", args: {} })).toBe("Do this exercise later");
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

  it("stacks Apply under No thanks on the phone sheet for one-handed taps", () => {
    render(<CoachAiChat mode="sheet" />);
    show([deload]);
    const apply = screen.getByRole("button", { name: "Apply" });
    expect(apply.className).toMatch(/w-full/);
    expect(apply.parentElement?.className).toMatch(/flex-col/);
  });

  it("leaves the app alone on No thanks", async () => {
    render(<CoachAiChat mode="dock" />);
    show([{ ...deload, actions: deload.actions!.map((a) => ({ ...a, state: "pending" as const })) }]);
    await userEvent.click(screen.getByRole("button", { name: "No thanks" }));
    expect(startDeload).not.toHaveBeenCalled();
    expect(screen.getByText("Skipped")).toBeTruthy();
  });

  it("shows no buttons when the lifter chose Never, and says why", () => {
    useApp.setState({ profile: { ...useApp.getState().profile, coachConfirm: "deny" } });
    render(<CoachAiChat mode="dock" />);
    show([{ ...deload, actions: deload.actions!.map((a) => ({ ...a, state: "pending" as const })) }]);
    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
    expect(screen.getByText(/Answers only/i)).toBeTruthy();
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

  it("asks for only the first pending change when several wait", () => {
    render(<CoachAiChat mode="dock" />);
    show([
      {
        ...deload,
        actions: [
          { id: "a1", tool: "start_deload", args: {}, why: "First.", state: "pending" },
          { id: "a2", tool: "set_minutes", args: { minutes: 30 }, why: "Second.", state: "pending" },
        ],
      },
    ]);
    expect(screen.getAllByRole("button", { name: "Apply" })).toHaveLength(1);
    expect(screen.getByText("Answer the change above first")).toBeTruthy();
  });

  it("keeps Enter as a new line on the phone (Send is the tap)", async () => {
    const sendCoach = vi.spyOn(await import("@/lib/coachAi"), "sendCoach").mockResolvedValue(null);
    render(<CoachAiChat mode="sheet" />);
    const box = screen.getByPlaceholderText("Ask about your training");
    await userEvent.type(box, "hi{Enter}");
    expect(sendCoach).not.toHaveBeenCalled();
    expect((box as HTMLTextAreaElement).value).toContain("\n");
    sendCoach.mockRestore();
  });

  it("shows each message's time and a centred day pill when the day changes", () => {
    const first = new Date(2027, 0, 1, 9, 41).getTime();
    const later = new Date(2027, 0, 1, 10, 5).getTime();
    const nextDay = new Date(2027, 0, 2, 8, 0).getTime();
    render(<CoachAiChat mode="dock" />);
    show([
      { id: "d1", role: "user", text: "How should I train today?", at: first },
      { id: "d2", role: "assistant", text: "Keep the planned squat day.", at: later },
      { id: "d3", role: "user", text: "And tomorrow?", at: nextDay },
    ]);
    expect(screen.getAllByTestId("chat-time")).toHaveLength(3);
    const days = screen.getAllByTestId("chat-day");
    expect(days).toHaveLength(2);
    expect(days[0]).toHaveTextContent(/2027/);
    expect(days[1]).toHaveTextContent(/2027/);
    expect(days[0]?.textContent).not.toBe(days[1]?.textContent);
  });

  it("warns in the chat when coach credits are running out soon", async () => {
    const low = {
      on: true,
      configured: true,
      minor: false,
      pro: true,
      pass: false,
      credits: { source: "month" as const, blocked: null, left: 4, pool: 20, warn: true },
    };
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>;
    fetchMock.mockResolvedValue(Response.json(low));
    render(<CoachAiChat mode="dock" />);
    await act(async () => {
      await Promise.resolve();
    });
    act(() => useCoachChat.setState({ status: low }));
    expect(await screen.findByTestId("coach-credits-soon")).toHaveTextContent("Credits are running out soon: 4 of 20 left this month");
    fetchMock.mockResolvedValue(Response.json({ on: true, configured: true, minor: false, pro: true, pass: false, credits }));
    act(() => useCoachChat.setState({ status: null }));
  });

  it("leads an empty chat with two tries and a highlighted first ask", () => {
    render(<CoachAiChat mode="dock" />);
    show([]);
    expect(screen.getByTestId("coach-empty")).toBeTruthy();
    expect(screen.getByText(/Suggested changes wait for your Apply/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Why is today's workout like this?" }).className).toMatch(/border-accent/);
    expect(screen.getByRole("button", { name: "I only have 30 minutes today" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Plan my week" })).toBeNull();
  });

  it("links to confirm and share settings, and offers copy and voice", () => {
    render(<CoachAiChat mode="dock" />);
    show([{ id: "c1", role: "assistant", text: "Keep the planned squat day.", at: 1 }]);
    expect(screen.getByRole("button", { name: "Confirm and share settings" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ask by voice" })).toBeTruthy();
  });

  it("copies a reply", async () => {
    const writeText = vi.fn(async () => undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<CoachAiChat mode="dock" />);
    show([{ id: "c1", role: "assistant", text: "Keep the planned squat day.", at: 1 }]);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("Keep the planned squat day.");
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
  });
});
