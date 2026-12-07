// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { creditFor, creditGiver, giverOf, noteGiver, pendingGiver, saveGiver } from "./routineGift";
import type { AppEvent } from "./types";

vi.mock("./auth", () => ({ readAccount: () => ({ id: "acc-b" }) }));
vi.mock("./social", () => ({ socialOn: () => true, social: vi.fn(async () => ({ credited: true })) }));
const { social } = await import("./social");
const sent = vi.mocked(social);

const NOW = 1_800_000_000_000;
const start = (sessionId: string, routine?: string) =>
  ({
    type: "sessionStart",
    id: `s-${sessionId}`,
    at: NOW,
    sessionId,
    gymId: "g",
    minutes: 45,
    ...(routine ? { routine } : {}),
  }) as AppEvent;
const set = (sessionId: string) =>
  ({ type: "set", id: `x-${sessionId}`, at: NOW, sessionId, exerciseId: "bench-press", weight: 60, reps: 5 }) as unknown as AppEvent;

beforeEach(() => {
  localStorage.clear();
  sent.mockClear();
});

describe("who gave a routine", () => {
  it("is handed over with the code and kept with the routine once saved", () => {
    noteGiver("r1~abc", { handle: "alex", name: "Alex" });
    expect(pendingGiver("r1~abc")).toEqual({ handle: "alex", name: "Alex" });
    expect(pendingGiver("r1~other")).toBeNull();
    saveGiver("rt-1", { handle: "alex", name: "Alex" }, NOW);
    expect(giverOf("rt-1")).toEqual({ handle: "alex", name: "Alex" });
    expect(giverOf("rt-2")).toBeNull();
  });
});

describe("credit for a finished workout", () => {
  it("goes to the giver of the routine it came from, once it has a set", () => {
    saveGiver("rt-1", { handle: "alex", name: "Alex" }, NOW);
    expect(creditFor([start("w1", "rt-1"), set("w1")], "w1", NOW)).toMatchObject({ handle: "alex", routine: "rt-1" });
    expect(creditFor([start("w1", "rt-1")], "w1", NOW)).toBeNull();
    expect(creditFor([start("w2", "rt-9"), set("w2")], "w2", NOW)).toBeNull();
    expect(creditFor([start("w3"), set("w3")], "w3", NOW)).toBeNull();
  });

  it("is sent at most once a routine a day from this device", async () => {
    saveGiver("rt-1", { handle: "alex", name: "Alex" }, NOW);
    const events = [start("w1", "rt-1"), set("w1"), start("w2", "rt-1"), set("w2")];
    expect(await creditGiver(events, "w1", NOW)).toBe(true);
    expect(sent).toHaveBeenCalledWith("trainedGift", { handle: "alex", routine: "rt-1" });
    expect(await creditGiver(events, "w2", NOW + 60_000)).toBe(false);
    expect(await creditGiver(events, "w2", NOW + 86_400_000)).toBe(true);
    expect(sent).toHaveBeenCalledTimes(2);
  });

  it("stays quiet when the server says no", async () => {
    saveGiver("rt-1", { handle: "alex", name: "Alex" }, NOW);
    sent.mockRejectedValueOnce(new Error("notFriends"));
    expect(await creditGiver([start("w1", "rt-1"), set("w1")], "w1", NOW)).toBe(false);
  });
});
