"use client";

import { useEffect, useRef, useState } from "react";

import { calm } from "./juice";
import { countFrom, rememberCount, seenCount } from "./seenCount";

/**
 * A number that counts up to `to` (ease-out, under a second): the end-of-workout totals, and the few numbers that
 * have just grown and the lifter would care about (delight pass, 2026-12-05). It starts at `from`, and a later
 * change counts on from the number on screen. Lean mode and the phone's reduce motion show the number at once.
 */
export function useCountUp(to: number, ms = 900, from = 0): number {
  const [v, setV] = useState(from);
  const shown = useRef(from);
  useEffect(() => {
    const a = shown.current;
    if (a === to) return undefined;
    const dur = calm() ? 1 : ms;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      const n = Math.round(a + (to - a) * (1 - Math.pow(1 - p, 3)));
      shown.current = n;
      setV(n);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return v;
}

/**
 * `value`, counting up from what this screen showed last time when it has grown since (XP on Awards after a
 * workout, season points). A first visit, the same number or a smaller one shows at once: only a gain is worth
 * the motion. Zero is never remembered, so a screen drawn before the numbers are in can't forget the real one.
 */
export function useCountUpFromSeen(key: string, value: number, ms = 900): number {
  const [from] = useState(() => countFrom(seenCount(key), value));
  useEffect(() => {
    if (value > 0) rememberCount(key, value);
  }, [key, value]);
  return useCountUp(value, ms, from);
}
