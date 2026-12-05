"use client";

import { useEffect, useRef } from "react";

// The phone's back button (Melvin, 2026-11-10: "pressing the back button on your phone should navigate
// back to the previous screen"). One rule for the whole app, so it holds whatever screens exist:
//   1. an open sheet or dialog closes (the most recently opened first),
//   2. otherwise the app goes back to the previous screen in its history,
//   3. a screen with no history behind it (opened from a shortcut or a notification) goes to Today,
//   4. and only on Today does back leave the app.
// Android calls `handleBack` from the system back button and gesture (App.tsx). iOS has no back button;
// its edge swipe and the browser's back button move through the same history (router.ts).

type Handler = () => void;
const handlers: { id: number; run: Handler }[] = [];
let next = 0;
/** Told when something starts or stops wanting back (startBackButton's hand-over to the system, below). */
let changed = () => {};

/** Registers something back should close (a sheet, a dialog, a wizard step). Returns the unregister function. */
export function pushBack(run: Handler): () => void {
  const id = ++next;
  handlers.push({ id, run });
  changed();
  return () => {
    const i = handlers.findIndex((h) => h.id === id);
    if (i >= 0) handlers.splice(i, 1);
    changed();
  };
}

/** While `active`, back runs `fn` instead of leaving the screen. The latest `fn` is used, so callers needn't memoise it. */
export function useBack(active: boolean, fn: Handler) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!active) return;
    return pushBack(() => ref.current());
  }, [active]);
}

export type BackResult = "closed" | "back" | "home" | "exit";

/**
 * What back does now. `history` is how many screens sit behind this one in the app's own history
 * (router.ts), and `atRoot` is whether this is Today. The caller performs "back", "home" and "exit".
 */
export function handleBack({ history, atRoot }: { history: number; atRoot: boolean }): BackResult {
  const top = handlers[handlers.length - 1];
  if (top) {
    top.run();
    return "closed";
  }
  if (atRoot) return "exit";
  return history > 0 ? "back" : "home";
}

type Nav = { depth: () => number; atRoot: () => boolean; back: () => void };

/** True when back would leave the app: Today with nothing open. */
export const wouldExit = (atRoot: boolean) => atRoot && handlers.length === 0;

type Cap = {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: { SystemBack?: { homeOnBack?: () => Promise<{ value?: boolean }> } };
};

/**
 * Takes over Android's back button and back gesture. Once anything listens for `backButton`, Capacitor
 * stops its own handling (which closed the app from any screen), so every case is handled here. Leaving
 * the app sends it to the background rather than closing it, like the phone's home screen does, so a
 * workout and its rest timer keep running. Does nothing on iOS (no back button) or the web (the
 * browser's own back moves through the same history). Returns the stop function.
 *
 * Predictive back (2026-12-05, `android:enableOnBackInvokedCallback`): Android only shows the home screen
 * peeking in behind the app during a back swipe when the app isn't handling back itself. So on Today with
 * nothing open, the one place where back leaves the app, our handler is switched off and the system does
 * the leaving, with its animation; it's switched back on the moment a sheet opens or the screen changes.
 * Only where the system would send the app to the background as we do (SystemBackPlugin.java: Android 13+,
 * opened from its launcher icon); anywhere else the handler stays on and "exit" minimizes the app as before.
 */
export async function startBackButton(nav: Nav): Promise<() => void> {
  const cap = (globalThis as { Capacitor?: Cap }).Capacitor;
  if (!cap?.isNativePlatform?.() || cap.getPlatform?.() !== "android") return () => {};
  const { App } = await import("@capacitor/app");
  const handle = await App.addListener("backButton", () => {
    switch (handleBack({ history: nav.depth(), atRoot: nav.atRoot() })) {
      case "closed":
        return;
      case "back":
      case "home":
        return nav.back();
      case "exit":
        return void App.minimizeApp();
    }
  });
  let handOver = false;
  try {
    handOver = !!(await cap.Plugins?.SystemBack?.homeOnBack?.())?.value;
  } catch {}
  let ours = true;
  const sync = () => {
    const want = !(handOver && wouldExit(nav.atRoot()));
    if (want === ours) return;
    ours = want;
    void App.toggleBackButtonHandler({ enabled: want }).catch(() => {});
  };
  changed = sync;
  window.addEventListener("hashchange", sync);
  sync();
  return () => {
    changed = () => {};
    window.removeEventListener("hashchange", sync);
    if (!ours) void App.toggleBackButtonHandler({ enabled: true }).catch(() => {});
    void handle.remove();
  };
}

/** For tests: forget every registered handler. */
export function resetBack() {
  handlers.length = 0;
  changed = () => {};
}
