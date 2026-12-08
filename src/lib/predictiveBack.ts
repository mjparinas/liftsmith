"use client";

// Predictive back for sheets (delight pass, 2026-12-07; Android only, docs/decisions/platform-deltas.md). While a sheet
// is open, Android 14+ hands the back gesture's progress to the page (SystemBackPlugin.java "sheetBack"): the newest
// sheet follows it down with the same transform as its swipe to close (ui.tsx SheetBody), closes on commit and springs
// back on cancel. Older Android sends only the commit, which closes it as back always has. iOS and the web never call
// this (no back gesture with progress), so their sheets are unchanged.
import { handleBack } from "./back";
import type { ListenerHandle } from "./nativeListen";

export type BackPhase = "start" | "progress" | "cancel" | "commit";
/** Returns whether the sheet took the step (it is the newest thing open); otherwise a commit goes to back.ts. */
type Follower = (phase: BackPhase, progress: number) => boolean;

type SystemBack = {
  setSheetOpen?: (o: { open: boolean }) => Promise<void>;
  // Android's bridge returns the handle itself; iOS / registerPlugin return a promise of it (nativeListen.ts).
  addListener?: (
    event: "sheetBack",
    fn: (e: { phase?: string; progress?: number }) => void,
  ) => ListenerHandle | Promise<ListenerHandle>;
};
type Cap = { isNativePlatform?: () => boolean; getPlatform?: () => string; Plugins?: { SystemBack?: SystemBack } };

const followers: { id: number; run: Follower }[] = [];
let seq = 0;
let listening = false;

const plugin = (): SystemBack | undefined => {
  const cap = (globalThis as { Capacitor?: Cap }).Capacitor;
  if (!cap?.isNativePlatform?.() || cap.getPlatform?.() !== "android") return undefined;
  return cap.Plugins?.SystemBack;
};

const isPhase = (p: unknown): p is BackPhase => p === "start" || p === "progress" || p === "cancel" || p === "commit";

/**
 * Hands one gesture step to the newest sheet. A commit the sheet didn't take (an explanation is open over it) closes
 * the newest thing the usual way (back.ts), as the back button would. Exported for tests.
 */
export function backStep(phase: BackPhase, progress: number): boolean {
  const top = followers[followers.length - 1];
  const took = !!top?.run(phase, Math.min(1, Math.max(0, progress)));
  if (phase === "commit" && !took) handleBack({ history: 0, atRoot: true });
  return took;
}

function listen(p: SystemBack) {
  if (listening || !p.addListener) return;
  listening = true;
  // Promise.resolve so Android's plain handle doesn't throw "catch is not a function" when a sheet opens
  // (screenshot share on Forged crashed that way, 2026-12-07).
  void Promise.resolve(
    p.addListener("sheetBack", (e) => {
      if (isPhase(e.phase)) backStep(e.phase, e.progress ?? 0);
    }),
  ).catch(() => {
    listening = false;
  });
}

/** A sheet that follows the back gesture while it's the newest open. Returns the unregister function. */
export function followBack(run: Follower): () => void {
  const id = ++seq;
  followers.push({ id, run });
  const p = plugin();
  if (p) {
    listen(p);
    if (followers.length === 1) void p.setSheetOpen?.({ open: true }).catch(() => {});
  }
  return () => {
    const i = followers.findIndex((f) => f.id === id);
    if (i >= 0) followers.splice(i, 1);
    if (p && !followers.length) void p.setSheetOpen?.({ open: false }).catch(() => {});
  };
}

/** How far down (px) a sheet sits for a gesture's progress: a third of its height at most, so it reads as "about to go". */
export const backOffset = (progress: number, height: number) => Math.round(Math.min(1, Math.max(0, progress)) * height * 0.33);

/** For tests: forget every sheet. */
export function resetPredictiveBack() {
  followers.length = 0;
  listening = false;
}
