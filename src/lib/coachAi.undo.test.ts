// @vitest-environment jsdom
// Undo expiry pauses while the document is hidden (gym app-switch), then resumes.
import { afterEach, describe, expect, it, vi } from "vitest";

import { armUndoClear } from "./coachAi";

afterEach(() => {
  vi.useRealTimers();
  Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
});

describe("armUndoClear", () => {
  it("clears after the window when the tab stays visible", () => {
    vi.useFakeTimers();
    const clear = vi.fn();
    const stop = armUndoClear(Date.now() + 1_000, clear);
    expect(clear).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1_000);
    expect(clear).toHaveBeenCalledTimes(1);
    stop();
  });

  it("does not burn the window while the app is backgrounded", () => {
    vi.useFakeTimers();
    const clear = vi.fn();
    let hidden = false;
    Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
    const stop = armUndoClear(Date.now() + 2_000, clear);
    hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(5_000);
    expect(clear).not.toHaveBeenCalled();
    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(1_999);
    expect(clear).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(clear).toHaveBeenCalledTimes(1);
    stop();
  });
});
