import { useSyncExternalStore } from "react";

import { calm, isNative } from "./juice";

// Appearance (Melvin, 2026-11-09): dark (the default, and the brand), light, or match the system.
// Sets data-theme on <html>; globals.css holds the light token values. (Earned colour themes are
// a separate thing, in themes.ts.) Remembered in localStorage
// too, so the next launch paints the right theme before the profile loads.

export type Appearance = "dark" | "light" | "system";
const KEY = "liftsmith.theme";

export function savedAppearance(): Appearance {
  try {
    const t = localStorage.getItem(KEY);
    if (t === "light" || t === "system" || t === "dark") return t;
  } catch {}
  return "dark";
}

/** Whether the screen is light right now, after resolving "system". */
export function isLight(theme: Appearance): boolean {
  if (theme === "light") return true;
  if (theme === "dark") return false;
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: light)").matches;
}

export function applyAppearance(theme: Appearance = "dark"): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {}
  const light = isLight(theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f4f6f9" : "#0a0d12");
  if (isNative()) void setBarIcons(light);
}

type Transitioning = { startViewTransition?: (update: () => Promise<void>) => unknown };

/**
 * Runs an appearance change as a cross-fade where the browser has view transitions (delight pass, 2026-12-07); instant
 * without them, in Lean mode and with reduce motion. `update` must change the screen synchronously (flushSync), and the
 * new look is captured a tick later, after App's effect has applied it and the earned theme on top.
 */
export function crossFade(update: () => void): void {
  const doc = typeof document === "undefined" ? undefined : (document as unknown as Transitioning);
  if (!doc?.startViewTransition || calm()) return update();
  try {
    doc.startViewTransition(async () => {
      update();
      await new Promise((r) => setTimeout(r, 0));
    });
  } catch {
    update();
  }
}

/** Dark icons on a light screen and light ones on a dark screen. Android uses Capacitor's own SystemBars (edge to
 *  edge, no deprecated colour calls; the status bar plugin isn't in the Android app), iOS the status bar plugin. */
async function setBarIcons(light: boolean): Promise<void> {
  try {
    const { Capacitor, SystemBars, SystemBarsStyle } = await import("@capacitor/core");
    if (Capacitor.getPlatform() === "android") {
      await SystemBars.setStyle({ style: light ? SystemBarsStyle.Light : SystemBarsStyle.Dark });
      return;
    }
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({ style: light ? Style.Light : Style.Dark });
  } catch {}
}

const QUERY = "(prefers-color-scheme: light)";
function subscribe(on: () => void): () => void {
  if (typeof matchMedia === "undefined") return () => {};
  const mq = matchMedia(QUERY);
  mq.addEventListener("change", on);
  return () => mq.removeEventListener("change", on);
}

/** Whether the screen is light, following the phone live when the choice is "Match system". */
export function useLight(theme: Appearance): boolean {
  const system = useSyncExternalStore(
    subscribe,
    () => typeof matchMedia !== "undefined" && matchMedia(QUERY).matches,
    () => false,
  );
  return theme === "light" || (theme === "system" && system);
}
