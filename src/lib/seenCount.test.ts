// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { countFrom, rememberCount, seenCount, tiersGained } from "./seenCount";

beforeEach(() => localStorage.clear());

describe("the last value a screen showed", () => {
  it("is nothing on a first visit, then what was remembered", () => {
    expect(seenCount("xp")).toBeNull();
    rememberCount("xp", 1250);
    expect(seenCount("xp")).toBe(1250);
    expect(seenCount("seasonTier.s1")).toBeNull();
  });

  it("lives under the personal prefix, so signing out wipes it", () => {
    rememberCount("xp", 10);
    expect(localStorage.getItem("liftsmith.seen.xp")).toBe("10");
  });

  it("reads junk as nothing and survives storage that throws", () => {
    localStorage.setItem("liftsmith.seen.xp", "lots");
    expect(seenCount("xp")).toBeNull();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    expect(seenCount("xp")).toBeNull();
    expect(() => rememberCount("xp", 5)).not.toThrow();
    vi.restoreAllMocks();
  });
});

describe("where a count-up starts", () => {
  it("counts only a gain: from the value seen last", () => {
    expect(countFrom(400, 550)).toBe(400);
  });

  it("shows the number at once on a first visit, when unchanged, and when it went down", () => {
    expect(countFrom(null, 550)).toBe(550);
    expect(countFrom(550, 550)).toBe(550);
    expect(countFrom(600, 550)).toBe(550);
  });
});

describe("season tiers reached since the last visit", () => {
  it("is the difference, with a first visit counted from tier 0", () => {
    expect(tiersGained(2, 3)).toBe(1);
    expect(tiersGained(null, 2)).toBe(2);
    expect(tiersGained(null, 0)).toBe(0);
  });

  it("is never negative", () => {
    expect(tiersGained(3, 3)).toBe(0);
    expect(tiersGained(5, 3)).toBe(0);
  });
});
