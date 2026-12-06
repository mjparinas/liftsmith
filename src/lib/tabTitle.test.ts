// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { composeTitle, resetTitle, restClock, restLine, setTitlePart } from "./tabTitle";

const SAY = { rest: "Rest", over: "Rest over" };
const NOW = 1_800_000_000_000;

describe("the tab title", () => {
  beforeEach(() => {
    resetTitle();
    document.title = "Liftsmith";
  });

  it("puts the unread count in front of the title, and takes it off", () => {
    expect(composeTitle("Liftsmith", { unread: 2, rest: null })).toBe("(2) Liftsmith");
    expect(composeTitle("Liftsmith", { unread: 120, rest: null })).toBe("(99+) Liftsmith");
    expect(composeTitle("Liftsmith", { unread: 0, rest: null })).toBe("Liftsmith");
  });

  it("shows the rest countdown beside the unread count, neither wiping the other", () => {
    setTitlePart({ unread: 2 });
    expect(document.title).toBe("(2) Liftsmith");
    setTitlePart({ rest: "1:30 Rest" });
    expect(document.title).toBe("(2) 1:30 Rest · Liftsmith");
    setTitlePart({ unread: 5 });
    expect(document.title).toBe("(5) 1:30 Rest · Liftsmith");
    setTitlePart({ rest: null });
    expect(document.title).toBe("(5) Liftsmith");
    setTitlePart({ unread: 0 });
    expect(document.title).toBe("Liftsmith");
  });

  it("puts the page's own title back, even one that changed meanwhile", () => {
    setTitlePart({ rest: "0:10 Rest" });
    setTitlePart({ rest: null });
    expect(document.title).toBe("Liftsmith");
    document.title = "Another page";
    setTitlePart({ rest: "Rest over" });
    expect(document.title).toBe("Rest over · Another page");
    setTitlePart({ rest: null });
    expect(document.title).toBe("Another page");
  });

  it("counts whole seconds like the rest timer", () => {
    expect(restClock(90_000)).toBe("1:30");
    expect(restClock(89_001)).toBe("1:30");
    expect(restClock(9_000)).toBe("0:09");
    expect(restClock(-5)).toBe("0:00");
  });

  it("says Rest over only to a lifter in another tab whose rest ran out", () => {
    expect(restLine(NOW, NOW + 45_000, null, true, SAY)).toBe("0:45 Rest");
    // Ran out while the tab was hidden, before and after the workout screen cleared the rest.
    expect(restLine(NOW, NOW - 10, null, true, SAY)).toBe("Rest over");
    expect(restLine(NOW, null, NOW - 10, true, SAY)).toBe("Rest over");
    // Looking at the app: nothing to say.
    expect(restLine(NOW, NOW - 10, null, false, SAY)).toBeNull();
    // Skipped early (Log set now), or no rest at all.
    expect(restLine(NOW, null, NOW + 30_000, true, SAY)).toBeNull();
    expect(restLine(NOW, null, null, true, SAY)).toBeNull();
  });
});
