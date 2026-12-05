"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Icon } from "@/components/app/icons";
import { beatStyle } from "@/lib/beat";
import { framePoints, settledFrame, slideMs, trendPath, trendRange, trendWindow, type TrendFrame } from "@/lib/hrTrend";
import { calm } from "@/lib/juice";

import { DEMO_COLOURS } from "./colours";

const W = 44;
const H = 14;
/** How quickly the scale follows a new range (time constant, ms). */
const SCALE_MS = 300;

/**
 * The live heart rate on the 3D figure's stage: a red heart, the bpm, and a small trend line of the
 * last couple of minutes that fades in from the left and ends in a soft dot at the latest reading.
 * The stage is always dark, so it uses the stage colour rather than the theme's.
 */
export function HeartReadout({ bpm, trend = [] }: { bpm: number; trend?: readonly number[] }) {
  const red = DEMO_COLOURS.heart;
  const drawn = trendWindow(trend).length >= 2;
  return (
    <span
      className="pointer-events-none absolute bottom-2 left-3 flex items-center gap-1.5 font-mono text-[0.6875rem] font-semibold tabular-nums"
      style={{ color: red }}
      role="img"
      aria-label={`Heart rate ${bpm}`}
      data-testid="heart-readout"
    >
      <span className="animate-beat inline-flex" style={beatStyle(bpm)} aria-hidden>
        <Icon name="heart" size={12} filled strokeWidth={1.5} />
      </span>
      <span aria-hidden>{bpm}</span>
      {drawn && <LiveTrend trend={trend} />}
    </span>
  );
}

/** The SVG attributes for one frame: the line, the fill under it and the dot at its head. */
function shapes(xs: readonly number[], f: TrendFrame) {
  const points = framePoints(xs, W, H, f);
  const line = trendPath(points);
  const last = points[points.length - 1] ?? [W, H / 2];
  return { line, fill: line ? `${line} L${last[0]} ${H} L0 ${H} Z` : "", cx: last[0], cy: last[1] };
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * Readings arrive about once a second, so the line is redrawn every frame between them rather than
 * stepping: it scrolls left at the pace readings come in, the head glides to each new value, and the
 * scale eases to its new range. The frames write straight to the SVG (no React render per frame), and
 * the loop runs only while something is still moving, so a steady line costs nothing. requestAnimationFrame
 * stops when the app is hidden (docs/decisions/battery.md). Lean mode and reduced motion get the still line.
 */
function LiveTrend({ trend }: { trend: readonly number[] }) {
  const id = useId();
  const red = DEMO_COLOURS.heart;
  const lineRef = useRef<SVGPathElement>(null);
  const fillRef = useRef<SVGPathElement>(null);
  const haloRef = useRef<SVGCircleElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  // React draws the first frame once; after that the frames below own these attributes.
  const [first] = useState(() => {
    const xs = trendWindow(trend);
    return shapes(xs, settledFrame(xs));
  });
  const anim = useRef<{
    xs: number[];
    total: number;
    arrived: number;
    slide: number;
    from: number;
    to: number;
    headAt: number;
    lo: number;
    hi: number;
    head: number;
    scroll: number;
    frame: number;
    last: number;
  } | null>(null);

  useEffect(() => {
    const xs = trendWindow(trend);
    const now = performance.now();
    const a = anim.current;
    const latest = xs[xs.length - 1]!;
    if (!a) {
      const f = settledFrame(xs);
      anim.current = {
        xs,
        total: trend.length,
        arrived: now,
        slide: 1000,
        from: latest,
        to: latest,
        headAt: now,
        ...f,
        frame: 0,
        last: now,
      };
      return;
    }
    const grew = trend.length > a.total;
    if (!grew && latest === a.to && xs.length === a.xs.length) return;
    if (grew) {
      a.slide = slideMs(now - a.arrived, a.slide);
      a.arrived = now;
      a.scroll = 0;
    }
    a.from = a.head;
    a.to = latest;
    a.headAt = now;
    a.xs = xs;
    a.total = trend.length;

    const draw = (f: TrendFrame) => {
      const s = shapes(a.xs, f);
      lineRef.current?.setAttribute("d", s.line);
      fillRef.current?.setAttribute("d", s.fill);
      for (const c of [haloRef.current, dotRef.current]) {
        c?.setAttribute("cx", String(s.cx));
        c?.setAttribute("cy", String(s.cy));
      }
    };

    if (calm() || typeof requestAnimationFrame !== "function") {
      Object.assign(a, settledFrame(a.xs));
      draw(a);
      return;
    }

    const step = (t: number) => {
      const dt = Math.max(0, t - a.last);
      a.last = t;
      a.scroll = Math.min(1, (t - a.arrived) / a.slide);
      const h = Math.min(1, (t - a.headAt) / (a.slide * 0.6));
      a.head = a.from + (a.to - a.from) * easeOut(h);
      const target = trendRange(a.xs);
      const k = 1 - Math.exp(-dt / SCALE_MS);
      a.lo += (target.lo - a.lo) * k;
      a.hi += (target.hi - a.hi) * k;
      const settled = a.scroll >= 1 && h >= 1 && Math.abs(target.lo - a.lo) < 0.05 && Math.abs(target.hi - a.hi) < 0.05;
      if (settled) Object.assign(a, { lo: target.lo, hi: target.hi });
      draw(a);
      a.frame = settled ? 0 : requestAnimationFrame(step);
    };
    if (!a.frame) {
      a.last = now;
      a.frame = requestAnimationFrame(step);
    }
  }, [trend]);

  useEffect(() => {
    const a = anim;
    return () => {
      if (a.current?.frame) cancelAnimationFrame(a.current.frame);
      if (a.current) a.current.frame = 0;
    };
  }, []);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-[0.875rem] w-[2.75rem] overflow-visible" aria-hidden data-testid="heart-trend">
      <defs>
        <linearGradient id={`${id}-s`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={red} stopOpacity="0" />
          <stop offset="0.35" stopColor={red} stopOpacity="0.55" />
          <stop offset="1" stopColor={red} stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${id}-f`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={red} stopOpacity="0.22" />
          <stop offset="1" stopColor={red} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path ref={fillRef} d={first.fill} fill={`url(#${id}-f)`} />
      <path
        ref={lineRef}
        d={first.line}
        fill="none"
        stroke={`url(#${id}-s)`}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle ref={haloRef} cx={first.cx} cy={first.cy} r="3.5" fill={red} opacity="0.25" />
      <circle ref={dotRef} cx={first.cx} cy={first.cy} r="1.75" fill={red} />
    </svg>
  );
}
