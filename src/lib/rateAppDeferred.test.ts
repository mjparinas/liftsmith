// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DAY, NOW } from "@/test/factories";

import { deferRating, maybeAskRating, noteRatingCool, type AskInput } from "./rateApp";

const request = vi.fn(async () => {});
const w = window as unknown as { Capacitor?: unknown };
const moment = (over: Partial<AskInput> = {}): AskInput => ({
  workouts: 5,
  firstAt: NOW - 10 * DAY,
  prs: 1,
  levelUp: false,
  badges: 0,
  now: NOW,
  ...over,
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  localStorage.clear();
  document.body.innerHTML = "";
  request.mockClear();
  w.Capacitor = { isNativePlatform: () => true, Plugins: { StoreReview: { request } } };
});
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  delete w.Capacitor;
});

describe("rating cool-off from setup", () => {
  it("ignores an older version's cool-off from choosing the free plan during setup", async () => {
    const declined = NOW - 8 * DAY;
    noteRatingCool("paywall", declined);
    expect(await maybeAskRating(moment({ setupDeclinedAt: declined }))).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("still waits after a later paywall close or another bad moment", async () => {
    const declined = NOW - 8 * DAY;
    noteRatingCool("paywall", NOW - DAY);
    expect(await maybeAskRating(moment({ setupDeclinedAt: declined }))).toBe(false);
    noteRatingCool("discard", declined);
    expect(await maybeAskRating(moment({ setupDeclinedAt: declined }))).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });
});

describe("leaving Done before the rating ask", () => {
  it("waits until the screen is safe and no dialog is open, then asks once", async () => {
    let safe = false;
    deferRating(
      () => moment(),
      () => safe,
    );
    await vi.advanceTimersByTimeAsync(1000);
    expect(request).not.toHaveBeenCalled();

    safe = true;
    document.body.innerHTML = '<div role="dialog"></div>';
    await vi.advanceTimersByTimeAsync(1000);
    expect(request).not.toHaveBeenCalled();

    document.body.innerHTML = "";
    await vi.advanceTimersByTimeAsync(1000);
    expect(request).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(5000);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("stops when a workout starts or two minutes pass", async () => {
    deferRating(
      () => null,
      () => true,
    );
    await vi.advanceTimersByTimeAsync(1000);
    let safe = false;
    deferRating(
      () => moment(),
      () => safe,
    );
    await vi.advanceTimersByTimeAsync(121_000);
    safe = true;
    await vi.advanceTimersByTimeAsync(2000);
    expect(request).not.toHaveBeenCalled();
  });
});
