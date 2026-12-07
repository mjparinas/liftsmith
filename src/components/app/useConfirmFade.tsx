"use client";

// A row that was just acted on (followed, asked, accepted) stays a moment with a tick and what happened, then fades away,
// instead of vanishing under the finger (delight pass, 2026-12-07; docs/decisions/friends.md). In Lean mode and with
// reduced motion the fade is instant (the global .calm rule cuts the transition) and the row goes straight after the tick.
import { useCallback, useEffect, useRef, useState } from "react";

import { CONFIRM_MS, FADE_MS } from "@/lib/friendsDelight";
import { t } from "@/lib/i18n";
import { calm } from "@/lib/juice";
import type { MessageKey } from "@/locales/en";

import { Icon } from "./icons";

interface Shown {
  label: MessageKey;
  fading: boolean;
}

export function useConfirmFade() {
  const [shown, setShown] = useState<Record<string, Shown>>({});
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  /** Shows `label` with a tick on row `key`, then fades it and calls `remove`. */
  const confirm = useCallback((key: string, label: MessageKey, remove: () => void) => {
    const fade = calm() ? 0 : FADE_MS;
    setShown((s) => ({ ...s, [key]: { label, fading: false } }));
    timers.current.push(
      setTimeout(() => setShown((s) => (s[key] ? { ...s, [key]: { label, fading: true } } : s)), CONFIRM_MS),
      setTimeout(() => {
        setShown((s) => {
          const next = { ...s };
          delete next[key];
          return next;
        });
        remove();
      }, CONFIRM_MS + fade),
    );
  }, []);
  return { shown, confirm };
}

/** The row's fade class while it's on its way out. */
export const fadeClass = (s: Shown | undefined) =>
  s?.fading ? "opacity-0 transition-opacity duration-300" : "transition-opacity duration-300";

/** The tick and its word, in place of the row's buttons. */
export function ConfirmTag({ label }: { label: MessageKey }) {
  return (
    <span role="status" className="inline-flex min-h-11 shrink-0 items-center gap-1 px-3 text-sm font-semibold text-good">
      <Icon name="check" size={18} strokeWidth={2.5} />
      {t(label)}
    </span>
  );
}
