// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { deskAction, lettersOn, matchScreens, modKey, setLetters } from "./deskKeys";

const key = (k: string, mod: Partial<{ ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean }> = {}) => ({
  key: k,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...mod,
});

describe("desktop keyboard", () => {
  beforeEach(() => localStorage.clear());

  it("opens search with Ctrl or Cmd and K, whatever the letters switch says", () => {
    expect(deskAction(key("k", { ctrlKey: true }), false, true)).toEqual({ do: "search" });
    expect(deskAction(key("K", { metaKey: true }), false, false)).toEqual({ do: "search" });
    expect(deskAction(key("k"), false, true)).toBeNull();
    expect(deskAction(key("k", { ctrlKey: true, shiftKey: true }), false, true)).toBeNull();
  });

  it("lists the shortcuts on ? and goes to a screen on G then its letter", () => {
    expect(deskAction(key("?", { shiftKey: true }), false, true)).toEqual({ do: "list" });
    expect(deskAction(key("g"), false, true)).toEqual({ do: "lead" });
    expect(deskAction(key("t"), true, true)).toEqual({ do: "go", key: "t" });
    expect(deskAction(key("S"), true, true)).toEqual({ do: "go", key: "s" });
    // Without G first, a letter is only a letter; so is one the list doesn't know.
    expect(deskAction(key("t"), false, true)).toBeNull();
    expect(deskAction(key("x"), true, true)).toBeNull();
    // The browser's own shortcuts are left alone.
    expect(deskAction(key("t", { ctrlKey: true }), true, true)).toBeNull();
  });

  it("drops every single-letter shortcut when they're turned off", () => {
    expect(deskAction(key("?", { shiftKey: true }), false, false)).toBeNull();
    expect(deskAction(key("g"), false, false)).toBeNull();
    expect(deskAction(key("t"), true, false)).toBeNull();
  });

  it("remembers the letters switch on the device", () => {
    expect(lettersOn()).toBe(true);
    setLetters(false);
    expect(lettersOn()).toBe(false);
    setLetters(true);
    expect(lettersOn()).toBe(true);
  });

  it("names the modifier for the computer", () => {
    expect(modKey("MacIntel")).toBe("⌘");
    expect(modKey("Win32")).toBe("Ctrl");
  });

  it("finds screens by any word of their name, starts first, accents ignored", () => {
    const screens = [{ label: "Today" }, { label: "Progress" }, { label: "Übungen" }, { label: "Training progress" }];
    expect(matchScreens("", screens)).toEqual(screens);
    expect(matchScreens("prog", screens).map((s) => s.label)).toEqual(["Progress", "Training progress"]);
    expect(matchScreens("ubung", screens).map((s) => s.label)).toEqual(["Übungen"]);
    expect(matchScreens("today zzz", screens)).toEqual([]);
  });
});
