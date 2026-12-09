// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { loadCoachTip, markCoachTipSeen, saveCoachTip, showCoachTip } from "./coachTip";

afterEach(() => {
  localStorage.clear();
});

describe("coachTip", () => {
  it("starts unseen and hides once marked", () => {
    expect(loadCoachTip()).toEqual({ seen: false });
    expect(showCoachTip({ coachOn: true, hasMessages: false })).toBe(true);
    markCoachTipSeen();
    expect(loadCoachTip()).toEqual({ seen: true });
    expect(showCoachTip({ coachOn: true, hasMessages: false })).toBe(false);
  });

  it("stays quiet when the coach is off or the chat already has a message", () => {
    saveCoachTip({ seen: false });
    expect(showCoachTip({ coachOn: false, hasMessages: false })).toBe(false);
    expect(showCoachTip({ coachOn: true, hasMessages: true })).toBe(false);
  });
});
