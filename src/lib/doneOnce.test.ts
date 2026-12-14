// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { doneCelebrated, doneOpenedCrates, markDoneCelebrated, markDoneCrateOpened } from "./doneOnce";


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
});
