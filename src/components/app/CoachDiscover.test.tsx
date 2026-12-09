// @vitest-environment jsdom
// First-show coach tip and Done unlock card (CoachDiscover.tsx / coachTip.ts).
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAccount } from "@/lib/auth";
import { markCoachTipSeen } from "@/lib/coachTip";
import { useApp } from "@/lib/store";

import { CoachDiscoverTip, CoachUnlockCard } from "./CoachDiscover";

vi.mock("./useUnlocked", () => ({ useUnlocked: () => true }));
vi.mock("@/lib/coachAi", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/coachAi")>();
  return {
    ...actual,
    coachAvailable: () => true,
    loadChat: () => undefined,
    useCoachChat: Object.assign(
      (sel: (s: { messages: unknown[] }) => unknown) => sel({ messages: [] }),
      { getState: () => ({ messages: [] }) },
    ),
  };
});

beforeEach(() => {
  localStorage.clear();
  useAccount.setState({ account: { token: "t", id: "acct-1", email: "a@example.com", providers: ["email"], via: "email" } });
  useApp.setState({ profile: { ...useApp.getState().profile, birthYear: 1990 } });
});
afterEach(cleanup);

describe("CoachDiscover", () => {
  it("shows the Today tip once and dismisses with Got it", async () => {
    render(<CoachDiscoverTip />);
    expect(screen.getByTestId("coach-discover-tip")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(screen.queryByTestId("coach-discover-tip")).toBeNull();
    cleanup();
    render(<CoachDiscoverTip />);
    expect(screen.queryByTestId("coach-discover-tip")).toBeNull();
  });

  it("stays quiet after the tip was already seen", () => {
    markCoachTipSeen();
    render(<CoachDiscoverTip />);
    expect(screen.queryByTestId("coach-discover-tip")).toBeNull();
  });

  it("offers Ask now on Done when Awards just opened", () => {
    render(<CoachUnlockCard awardsJustOpened />);
    expect(screen.getByTestId("coach-unlock-card")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ask now" })).toBeTruthy();
  });

  it("hides the Done card when Awards did not just open", () => {
    render(<CoachUnlockCard awardsJustOpened={false} />);
    expect(screen.queryByTestId("coach-unlock-card")).toBeNull();
  });
});
