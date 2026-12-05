import { describe, expect, it } from "vitest";

import { gameChromeOn, keepItSimple } from "./gameChrome";
import { seasonsOn } from "./seasons";
import type { Profile } from "./types";

const base = {} as Profile;

describe("Keep it simple (gameChrome)", () => {
  it("is off by default so game chrome shows", () => {
    expect(keepItSimple(base)).toBe(false);
    expect(gameChromeOn(base)).toBe(true);
    expect(seasonsOn(base)).toBe(true);
  });

  it("hides chrome and seasons UI while still leaving seasons preference alone", () => {
    const p = { delight: { simple: true, seasons: true } } as Profile;
    expect(keepItSimple(p)).toBe(true);
    expect(gameChromeOn(p)).toBe(false);
    expect(seasonsOn(p)).toBe(false);
  });

  it("keeps seasons off when the seasons switch is off, even without Keep it simple", () => {
    const p = { delight: { seasons: false } } as Profile;
    expect(gameChromeOn(p)).toBe(true);
    expect(seasonsOn(p)).toBe(false);
  });

  it("turns seasons UI back on when Keep it simple is cleared and seasons stay on", () => {
    const p = { delight: { simple: false, seasons: true } } as Profile;
    expect(seasonsOn(p)).toBe(true);
  });
});
