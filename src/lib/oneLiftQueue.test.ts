import { describe, expect, it } from "vitest";

import { QUEUE_MS, queueStep, useOneLiftQueue } from "./oneLiftQueue";
import { QUICK_ACTION, reminderTap } from "./reminders";

const base = { at: 1_000, now: 2_000, active: false, trainedToday: false, ready: true, splits: true };

describe("Just 1 lift from a reminder", () => {
  it("reads the button apart from a plain tap", () => {
    const notification = { extra: { liftsmith: true, route: "today", kind: "streak" } };
    expect(reminderTap({ actionId: QUICK_ACTION, notification })).toEqual({ route: "today", oneLift: true });
    expect(reminderTap({ actionId: "tap", notification })).toEqual({ route: "today", oneLift: false });
    expect(reminderTap({ actionId: QUICK_ACTION, notification: { extra: { route: "today" } } })).toBeNull();
  });

  it("starts once the plan is ready, and never twice or late", () => {
    expect(queueStep({ ...base, at: null })).toBeNull();
    expect(queueStep({ ...base, ready: false, splits: false })).toBe("wait");
    expect(queueStep(base)).toBe("start");
    expect(queueStep({ ...base, active: true })).toBe("open");
    expect(queueStep({ ...base, trainedToday: true })).toBe("drop");
    expect(queueStep({ ...base, splits: false })).toBe("drop");
    expect(queueStep({ ...base, ready: false, now: base.at + QUEUE_MS + 1 })).toBe("drop");
  });

  it("queues and clears", () => {
    useOneLiftQueue.getState().queue(5);
    expect(useOneLiftQueue.getState().at).toBe(5);
    useOneLiftQueue.getState().clear();
    expect(useOneLiftQueue.getState().at).toBeNull();
  });
});
