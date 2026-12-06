"use client";

// The home page's scroll moments: blocks that rise in, a call to action that squashes once and a price that counts
// up when they first scroll into view. The server draws everything in its final state, so without script, with
// reduced motion or for anything already on screen at load, nothing waits or moves (CSS in globals.css,
// "Home page motion").
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls `onIn` once when `el` first scrolls into view; false when it never will (no observer, reduced motion, already seen). */
function watch(el: HTMLElement, onIn: () => void, threshold = 0.25): (() => void) | false {
  if (typeof IntersectionObserver === "undefined" || reducedMotion()) return false;
  const r = el.getBoundingClientRect();
  if (r.top < window.innerHeight && r.bottom > 0) return false;
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        onIn();
      }
    },
    { threshold },
  );
  io.observe(el);
  return () => io.disconnect();
}

/**
 * Marks its block `data-reveal="wait"` until it scrolls into view, then `"in"`. With `hide` (the default) a waiting
 * block is faded and lowered, so it rises in; without it the block stays put and only its children react (the final
 * call to action's `.cta-squash`). Keep hidden blocks to pictures: text waiting at near-zero opacity would trip the
 * contrast checks.
 */
export function Reveal({
  children,
  className = "",
  hide = true,
  delay = 0,
  style,
}: {
  children: ReactNode;
  className?: string;
  hide?: boolean;
  delay?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "wait" | "in">("idle");
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const stop = watch(el, () => setState("in"));
    if (!stop) return undefined;
    setState("wait");
    return stop;
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      data-reveal={state === "idle" ? undefined : hide ? state : state === "in" ? "in" : "watch"}
      style={{ ...style, ...(delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : null) }}
    >
      {children}
    </div>
  );
}

/** A US dollar price as the site writes it (siteLang.ts `usd`), always with cents while it counts. */
function dollars(lang: string, v: number): string {
  if (lang === "en") return `$${v.toFixed(2)}`;
  return new Intl.NumberFormat(lang, { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
}

/** `text` (the price as drawn on the server), counting up from zero to `to` the first time it scrolls into view. */
export function CountUpPrice({ text, to, lang, className = "" }: { text: string; to: number; lang: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    const stop = watch(
      el,
      () => {
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / 900);
          setShown(p < 1 ? dollars(lang, to * (1 - Math.pow(1 - p, 3))) : text);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      0.6,
    );
    return () => {
      cancelAnimationFrame(raf);
      if (stop) stop();
    };
  }, [text, to, lang]);
  return (
    <span ref={ref} className={className}>
      {shown}
    </span>
  );
}
