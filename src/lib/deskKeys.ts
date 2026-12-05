"use client";

import { useSyncExternalStore } from "react";

import { fold } from "./settingsIndex";

// The desktop web app's keyboard (docs/decisions/desktop-layout.md "Keyboard, search and the floating timer"):
// Ctrl or ⌘ with K opens search, ? lists the shortcuts, G then a letter goes to a screen, and the workout has L and
// the arrows (workout/KeyboardLog.tsx). Shortcuts that are one plain letter can be turned off (WCAG 2.1.4, Character
// Key Shortcuts): someone using speech input or a sticky keyboard can fire them by accident. The choice is kept on
// the device; shortcuts with Ctrl or ⌘, the arrows and Escape always work.

/** On the device only: a preference about this keyboard, not the lifter. The `liftsmith.` prefix is wiped on sign out. */
export const LETTERS_KEY = "liftsmith.keys.letters";

const listeners = new Set<() => void>();

/** Whether single-letter shortcuts (L, ?, G then a letter) are on. On unless turned off. */
export function lettersOn(): boolean {
  try {
    return localStorage.getItem(LETTERS_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setLetters(on: boolean): void {
  try {
    if (on) localStorage.removeItem(LETTERS_KEY);
    else localStorage.setItem(LETTERS_KEY, "off");
  } catch {
    // Private mode: the choice lasts until the page closes, which is harmless.
  }
  for (const l of listeners) l();
}

const subscribe = (on: () => void) => {
  listeners.add(on);
  return () => void listeners.delete(on);
};

export function useLetters(): boolean {
  return useSyncExternalStore(subscribe, lettersOn, () => true);
}

/** G then one of these goes to that screen. Fixed letters, the same in every language. */
export const GO_KEYS = { t: "today", b: "recovery", p: "stats", f: "friends", a: "achievements", s: "settings" } as const;
export type GoKey = keyof typeof GO_KEYS;
export const isGoKey = (k: string): k is GoKey => Object.hasOwn(GO_KEYS, k);

/** How long after G its letter still counts. */
export const GO_WINDOW_MS = 1500;

type KeyLike = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">;

export type DeskAction = { do: "search" } | { do: "list" } | { do: "lead" } | { do: "go"; key: GoKey } | null;

/**
 * What a key press means outside a workout. `lead` is whether G was pressed just before, `letters` whether
 * single-letter shortcuts are on. Typing in a box and open dialogs are the caller's to rule out, except search,
 * which opens from anywhere.
 */
export function deskAction(e: KeyLike, lead: boolean, letters: boolean): DeskAction {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") return { do: "search" };
  if (!letters || e.ctrlKey || e.metaKey || e.altKey) return null;
  if (e.key === "?") return { do: "list" };
  const k = e.key.toLowerCase();
  if (lead && isGoKey(k) && !e.shiftKey) return { do: "go", key: k };
  if (k === "g" && !e.shiftKey) return { do: "lead" };
  return null;
}

/** ⌘ on a Mac, Ctrl everywhere else. */
export function modKey(platform: string = typeof navigator === "undefined" ? "" : navigator.platform || navigator.userAgent): string {
  return /mac|iphone|ipad/i.test(platform) ? "⌘" : "Ctrl";
}

/**
 * The screens whose names hold every word of the query, ones starting with it first; all of them, in order, for an
 * empty query. Accents and case don't matter (`fold`, the same as the settings search).
 */
export function matchScreens<T extends { label: string }>(query: string, screens: readonly T[]): T[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [...screens];
  const hits = screens.filter((s) => words.every((w) => fold(s.label).includes(w)));
  const q = words.join(" ");
  return hits.sort((a, b) => Number(!fold(a.label).startsWith(q)) - Number(!fold(b.label).startsWith(q)));
}

/** Whether the keyboard is in a box (a letter there is text, not a shortcut). */
export const typing = (el: EventTarget | null) =>
  typeof HTMLElement !== "undefined" &&
  el instanceof HTMLElement &&
  (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
