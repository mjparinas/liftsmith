// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import {
  doneAutoPosted,
  doneCelebrated,
  doneOpenedCrates,
  doneUnlocks,
  markDoneAutoPosted,
  markDoneCelebrated,
  markDoneCrateOpened,
  markDoneUnlocks,
} from "./doneOnce";

afterEach(() => {
  localStorage.clear();
});

describe("doneOnce", () => {
  it("remembers the celebration for one session only", () => {
    expect(doneCelebrated("a")).toBe(false);
    markDoneCelebrated("a");
    expect(doneCelebrated("a")).toBe(true);
    expect(doneCelebrated("b")).toBe(false);
    markDoneCelebrated("b");
    expect(doneCelebrated("a")).toBe(false);
    expect(doneCelebrated("b")).toBe(true);
  });

  it("keeps opened crate keys per session", () => {
    expect(doneOpenedCrates("s1").size).toBe(0);
    markDoneCrateOpened("s1", "crate");
    markDoneCrateOpened("s1", "crate");
    markDoneCrateOpened("s1", "level:10");
    expect([...doneOpenedCrates("s1")].sort()).toEqual(["crate", "level:10"]);
    expect(doneOpenedCrates("s2").size).toBe(0);
  });

  it("keeps the New for you ids for one session, so a remount still shows them", () => {
    expect(doneUnlocks("a")).toBeNull();
    markDoneUnlocks("a", ["friends"]);
    expect(doneUnlocks("a")).toEqual(["friends"]);
    expect(doneUnlocks("b")).toBeNull();
    markDoneUnlocks("b", []);
    expect(doneUnlocks("b")).toEqual([]);
    expect(doneUnlocks("a")).toBeNull();
  });

  it("drops unknown unlock ids and junk", () => {
    localStorage.setItem("liftsmith.doneUnlocks", JSON.stringify({ s: "a", ids: ["friends", "nope", 3] }));
    expect(doneUnlocks("a")).toEqual(["friends"]);
    localStorage.setItem("liftsmith.doneUnlocks", "{oops");
    expect(doneUnlocks("a")).toBeNull();
  });

  it("remembers the auto-post for one session", () => {
    expect(doneAutoPosted("a")).toBe(false);
    markDoneAutoPosted("a");
    expect(doneAutoPosted("a")).toBe(true);
    markDoneAutoPosted("b");
    expect(doneAutoPosted("a")).toBe(false);
    expect(doneAutoPosted("b")).toBe(true);
  });
});
