"use client";

import { useEffect, useRef } from "react";

import { isNative } from "./juice";
import { onVisibility } from "./visibility";

// The browser tab's title (docs/decisions/desktop-layout.md "Rest in the tab title"). Two things want a place in it:
// the coach chat's unread count ("(2) Liftsmith", chatLive.ts) and the rest countdown ("1:30 Rest · Liftsmith"), so a
// lifter in another tab sees how long is left. Both go through here, one writer, so neither wipes the other:
// "(2) 1:30 Rest · Liftsmith".

export interface TitleParts {
  /** Unread chat messages; 0 shows nothing. */
  unread: number;
  /** The rest line, "1:30 Rest" or "Rest over"; null shows nothing. */
  rest: string | null;
}

/** The title with its parts in front of the page's own. */
export function composeTitle(base: string, { unread, rest }: TitleParts): string {
  const count = unread > 0 ? `(${unread > 99 ? "99+" : unread}) ` : "";
  return `${count}${rest ? `${rest} · ` : ""}${base}`;
}

/** Whole seconds as m:ss, rounded up like the rest timer on screen. */
export function restClock(leftMs: number): string {
  const s = Math.max(0, Math.ceil(leftMs / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const parts: TitleParts = { unread: 0, rest: null };
let base: string | null = null;
let shown: string | null = null;

/** Changes one part and redraws the title. With nothing to show, the page's own title comes back. */
export function setTitlePart(next: Partial<TitleParts>): void {
  if (typeof document === "undefined") return;
  // The page's own title is read while ours isn't on it, so a title the page changed meanwhile is kept.
  if (base === null || document.title !== shown) base = document.title;
  Object.assign(parts, next);
  shown = composeTitle(base, parts);
  if (document.title !== shown) document.title = shown;
  if (!parts.unread && !parts.rest) base = shown = null;
}

/** For tests: forget everything. */
export function resetTitle(): void {
  parts.unread = 0;
  parts.rest = null;
  base = shown = null;
}

export interface RestWords {
  /** "Rest" */
  rest: string;
  /** "Rest over" */
  over: string;
}

/**
 * What the title says about rest. `until` is when rest ends (null when not resting) and `prev` the rest before this
 * change. "Rest over" is only for a lifter looking elsewhere (`hidden`) whose rest ran out by itself, not one they
 * skipped; it goes when they come back, log a set or start the next rest.
 */
export function restLine(now: number, until: number | null, prev: number | null, hidden: boolean, say: RestWords): string | null {
  if (until && until > now) return `${restClock(until - now)} ${say.rest}`;
  const ended = until ?? prev;
  return ended !== null && ended <= now + 250 && hidden ? say.over : null;
}

const hidden = () => document.visibilityState === "hidden";

/**
 * Keeps the rest countdown in the tab title while resting, in a browser only. It ticks once a second on rest's own
 * seconds, hidden tab included: that is the point of it, and it stops the moment rest ends (the workout is the one
 * thing allowed to run in the background, docs/decisions/battery.md).
 */
export function useRestTitle(until: number | null, say: RestWords): void {
  const { rest, over } = say;
  const prev = useRef<number | null>(null);
  useEffect(() => {
    if (isNative() || typeof document === "undefined") return;
    const words = { rest, over };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const now = Date.now();
      setTitlePart({ rest: restLine(now, until, prev.current, hidden(), words) });
      if (until && until > now) timer = setTimeout(tick, ((until - now) % 1000 || 1000) + 5);
      else prev.current = until;
    };
    tick();
    return () => {
      clearTimeout(timer);
      prev.current = until;
    };
  }, [until, rest, over]);
  // Coming back to the tab takes "Rest over" away; so does leaving the app.
  useEffect(() => {
    if (isNative()) return;
    const off = onVisibility((visible) => {
      if (visible && parts.rest === over) setTitlePart({ rest: null });
    });
    return () => {
      off();
      setTitlePart({ rest: null });
    };
  }, [over]);
}
