"use client";

import { useEffect, useRef } from "react";

import { lettersOn, typing } from "@/lib/deskKeys";
import { t } from "@/lib/i18n";
import { useDesktop } from "@/lib/layout";
import { useApp } from "@/lib/store";

// Keyboard shortcuts for the workout on the desktop layout (docs/decisions/desktop-layout.md, stage 3; Melvin chose
// the workout as a focused panel on desktop): L logs the set (during rest it skips rest, like the volume button), ↑ and ↓
// change the reps and Shift with ↑ or ↓ the weight. Never while typing in a box, while a sheet is open, or with
// Ctrl, Cmd or Alt held (the browser's own shortcuts). L is a single-letter shortcut, so it follows the switch on the
// shortcuts list (deskKeys.ts, WCAG 2.1.4). The keys are shown in one quiet line under Log set.

export interface Keys {
  onLog: () => void;
  weight?: { onUp: () => void; onDown: () => void } | null;
  reps?: { onUp: () => void; onDown: () => void } | null;
}

/** What a key press does, or null when it isn't ours. `letters` is whether single-letter shortcuts are on. */
export function keyAction(
  e: Pick<KeyboardEvent, "key" | "shiftKey" | "ctrlKey" | "metaKey" | "altKey">,
  k: Keys,
  letters = true,
): (() => void) | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  if (e.key === "l" || e.key === "L") return e.shiftKey || !letters ? null : k.onLog;
  const step = e.shiftKey ? k.weight : k.reps;
  if (e.key === "ArrowUp") return step?.onUp ?? null;
  if (e.key === "ArrowDown") return step?.onDown ?? null;
  return null;
}

export function KeyboardLog({ paused, ...keys }: Keys & { paused: boolean }) {
  const desktop = useDesktop();
  const latest = useRef(keys);
  useEffect(() => {
    latest.current = keys;
  });
  useEffect(() => {
    if (!desktop || paused) return;
    const on = (e: KeyboardEvent) => {
      if (e.repeat && (e.key === "l" || e.key === "L")) return; // a held L logs once
      if (typing(e.target) || document.querySelector("[role=dialog]")) return;
      const k = latest.current;
      const act = keyAction(
        e,
        {
          ...k,
          onLog: () => {
            const st = useApp.getState();
            if (!st.active) return;
            // During rest L skips rest, the same as Skip rest; Log set waits until rest is over.
            if (st.active.restUntil && st.active.restUntil > Date.now()) {
              st.skipRest();
              return;
            }
            k.onLog();
          },
        },
        lettersOn(),
      );
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [desktop, paused]);
  if (!desktop) return null;
  return <p className="mt-2 text-center text-xs text-faint">{t("workout.keys")}</p>;
}
