// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { badgeTierKeys, freshSince, newBadgeIds, rememberSet, seenSet } from "./seenSet";

beforeEach(() => localStorage.clear());

describe("what was seen on this device", () => {
  it("is nothing on a first visit, then what was remembered", () => {
    expect(seenSet("x")).toBeNull();
    rememberSet("x", ["a", "b", "a"]);
    expect(seenSet("x")).toEqual(new Set(["a", "b"]));
    expect(localStorage.getItem("liftsmith.seen.x")).toBe('["a","b"]');
  });

  it("ignores storage that isn't a list of names", () => {
    localStorage.setItem("liftsmith.seen.x", "{}");
    expect(seenSet("x")).toBeNull();
    localStorage.setItem("liftsmith.seen.x", "not json");
    expect(seenSet("x")).toBeNull();
  });

  it("marks nothing new on a first visit, and only the unseen after it", () => {
    expect(freshSince(null, ["a"])).toEqual(new Set());
    expect(freshSince(new Set(["a"]), ["a", "b"])).toEqual(new Set(["b"]));
  });

  it("names every badge tier reached, so a higher tier of a known badge is new", () => {
    expect(
      badgeTierKeys([
        { id: "workouts", level: 2 },
        { id: "prs", level: 0 },
      ]),
    ).toEqual(["workouts.1", "workouts.2"]);
    const seen = new Set(["workouts.1", "prs.1"]);
    expect(
      newBadgeIds(seen, [
        { id: "workouts", level: 2 },
        { id: "prs", level: 1 },
        { id: "volume", level: 1 },
      ]),
    ).toEqual(new Set(["workouts", "volume"]));
    expect(newBadgeIds(null, [{ id: "workouts", level: 2 }])).toEqual(new Set());
  });
});
