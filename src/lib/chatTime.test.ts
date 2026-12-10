import { describe, expect, it } from "vitest";

import { chatDayLabel, chatDayStamp, chatTimeLabel, sameChatDay, showsChatDay } from "./chatTime";

describe("chat day pills", () => {
  it("treats the same local calendar day as one day, and the next morning as a new one", () => {
    const morning = new Date(2027, 0, 1, 9, 41).getTime();
    const evening = new Date(2027, 0, 1, 21, 5).getTime();
    const next = new Date(2027, 0, 2, 8, 0).getTime();
    expect(sameChatDay(morning, evening)).toBe(true);
    expect(sameChatDay(morning, next)).toBe(false);
    expect(showsChatDay(undefined, morning)).toBe(true);
    expect(showsChatDay(morning, evening)).toBe(false);
    expect(showsChatDay(evening, next)).toBe(true);
  });

  it("names the day with month, date and year", () => {
    const at = new Date(2027, 0, 1, 12).getTime();
    expect(chatDayLabel(at)).toMatch(/2027/);
    expect(chatDayStamp(at)).toBe("2027-01-01");
    expect(chatTimeLabel(at).length).toBeGreaterThan(0);
  });
});
