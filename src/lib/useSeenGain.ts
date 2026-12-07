"use client";

import { useEffect, useRef, useState } from "react";

import { rememberCount, seenCount } from "./seenCount";

/**
 * True when `value` has grown since this screen was last open on this device (seenCount.ts), for a one-time moment
 * like a medal popping. Nothing on a first visit. The seen value is read once, so the moment lasts the visit, and only
 * ever moves up, so a deleted workout doesn't make an old medal pop again. `onGain` runs once when it's true.
 */
export function useSeenGain(key: string, value: number, onGain?: () => void): boolean {
  const [seen] = useState(() => seenCount(key));
  const gained = seen !== null && value > seen;
  const fired = useRef(false);
  useEffect(() => {
    if (gained && !fired.current) {
      fired.current = true;
      onGain?.();
    }
    const stored = seenCount(key);
    if (stored === null || value > stored) rememberCount(key, value);
  }, [key, value]); // eslint-disable-line react-hooks/exhaustive-deps
  return gained;
}
