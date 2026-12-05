// The small heart rate trend line beside the live bpm on the 3D figure: the last couple of minutes
// of samples (one a second at most, from the workout's stream), drawn as one SVG path.
//
// Readings land about once a second, so drawing them as they come makes the line step. The live line
// (`HeartReadout`) slides between readings instead: older samples scroll left at a steady pace, the
// newest one glides from the last value to the new one at the right edge, and the scale eases to its
// new range. This file is the maths for one frame of that, so it's the same for the still line.

/** How many recent samples the trend shows (about two minutes at one a second). */
export const TREND_SAMPLES = 120;
/** The smallest bpm span the line is scaled to, so a steady heart rate draws a calm line, not noise. */
export const TREND_MIN_SPAN = 12;

/** The usable readings: finite and above zero, the last `TREND_SAMPLES` plus one that scrolls off the left. */
export function trendWindow(samples: readonly number[]): number[] {
  return samples.filter((b) => Number.isFinite(b) && b > 0).slice(-(TREND_SAMPLES + 1));
}

/** The bpm range the line is scaled to: the window's low and high, widened to at least `TREND_MIN_SPAN`. */
export function trendRange(xs: readonly number[]): { lo: number; hi: number } {
  const shown = xs.slice(-TREND_SAMPLES);
  let lo = Math.min(...shown);
  let hi = Math.max(...shown);
  if (hi - lo < TREND_MIN_SPAN) {
    const mid = (hi + lo) / 2;
    lo = mid - TREND_MIN_SPAN / 2;
    hi = mid + TREND_MIN_SPAN / 2;
  }
  return { lo, hi };
}

/** One frame of the live line. */
export interface TrendFrame {
  /** How far (0 to 1) the line has slid since the newest reading arrived; 1 is settled. */
  scroll: number;
  /** The bpm drawn at the right edge (the newest reading, or on its way there). */
  head: number;
  lo: number;
  hi: number;
}

/**
 * Points for a trend line `w` wide and `h` tall: readings a fixed step apart with the newest at the
 * right edge, higher bpm higher up, with `pad` kept clear top and bottom for the stroke. Until the
 * window is full the line spans the whole width; once it is, the oldest reading slides off the left
 * edge and is cut at x = 0. Fewer than two readings make no line.
 */
export function framePoints(xs: readonly number[], w: number, h: number, f: TrendFrame, pad = 1.5): [number, number][] {
  const n = xs.length;
  if (n < 2) return [];
  const scroll = Math.min(1, Math.max(0, f.scroll));
  // While the window fills, the step shrinks with the slide so the oldest reading stays at x = 0.
  const span = Math.max(1, Math.min(n - 2 + scroll, TREND_SAMPLES - 1));
  const step = w / span;
  const range = f.hi - f.lo || 1;
  const y = (b: number) => pad + (1 - (b - f.lo) / range) * (h - 2 * pad);
  const raw: [number, number][] = xs.map((b, i) => (i === n - 1 ? [w, y(f.head)] : [w - (n - 2 - i + scroll) * step, y(b)]));
  const out: [number, number][] = [];
  for (let i = 0; i < raw.length; i++) {
    const [x, yy] = raw[i]!;
    if (x >= -1e-6) {
      out.push([x, yy]);
      continue;
    }
    // Off the left edge: keep only the cut where the line crosses x = 0.
    const next = raw[i + 1];
    if (next && next[0] > 1e-6) {
      const t = -x / (next[0] - x);
      out.push([0, yy + (next[1] - yy) * t]);
    }
  }
  const round = (v: number) => Math.round(v * 10) / 10 || 0;
  return out.map(([x, yy]) => [round(x), round(yy)]);
}

/** The settled frame for these readings: no slide in progress, the newest reading at the right edge. */
export function settledFrame(xs: readonly number[]): TrendFrame {
  return { scroll: 1, head: xs[xs.length - 1] ?? 0, ...trendRange(xs.length ? xs : [0]) };
}

/** Points for the still line: the settled frame of the last `TREND_SAMPLES` readings. */
export function trendPoints(samples: readonly number[], w: number, h: number, pad = 1.5): [number, number][] {
  const xs = trendWindow(samples).slice(-TREND_SAMPLES);
  if (xs.length < 2) return [];
  return framePoints(xs, w, h, settledFrame(xs), pad);
}

/** A smooth SVG path through the points (midpoint quadratic curves), or "" for no line. */
export function trendPath(points: readonly [number, number][]): string {
  if (points.length < 2) return "";
  const [x0, y0] = points[0]!;
  let d = `M${x0} ${y0}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!;
    const [nx, ny] = points[i + 1]!;
    d += ` Q${x} ${y} ${Math.round(((x + nx) / 2) * 10) / 10} ${Math.round(((y + ny) / 2) * 10) / 10}`;
  }
  const [xl, yl] = points[points.length - 1]!;
  return `${d} L${xl} ${yl}`;
}

/** How long a reading's slide lasts: the gap between the last two readings, kept between 0.3 and 2.5 s. */
export function slideMs(gapMs: number, previous: number): number {
  const gap = Math.min(2500, Math.max(300, gapMs));
  return Math.round(previous * 0.5 + gap * 0.5);
}
