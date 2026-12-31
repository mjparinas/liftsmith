"use client";

import { PLATE_LABEL_MIN_HEIGHT, plateStyle, type Loading } from "@/lib/plates";
import type { Unit } from "@/lib/types";
import { fmtNum } from "@/lib/units";

// A barbell with the plates to load on each side, heaviest nearest the collar. A landmine move
// (`loading.oneEnd`) shows its plates on the free end only, the other end sitting in the pivot. The point is that
// nobody has to do plate maths between sets.

export type PlateFinish = "classic" | "black" | "chrome" | "neon" | "ember" | "tempest" | "bloom" | "solstice" | "maple" | "obsidian";

/** The rare drops of seasons 2 to 6 (2027, seasons.ts KITS): a gradient face each, the weight colour on the rim. */
const SEASON_FACES: Partial<Record<PlateFinish, [string, string, string]>> = {
  tempest: ["#c9ccff", "#7c83ff", "#3b2fb0"],
  bloom: ["#ffd0f2", "#ff7ae0", "#b0369f"],
  solstice: ["#fffbd0", "#ffe95c", "#e8a01f"],
  maple: ["#ffb08a", "#ff4d4d", "#9e1a24"],
  obsidian: ["#4a3a7a", "#1a1426", "#0a0812"],
};

/** The words on the graphic. English here for the website; the app's PlateBar (app/Plates.tsx) passes its language's. */
export const PLATE_WORDS = {
  label: "Load {plates} {unit} on each side of a {bar} {unit} bar",
  noPlates: "no plates",
  bar: "{bar} {unit} bar",
  eachSide: "Each side:",
  oneEnd: "One end:",
  labelEnd: "Load {plates} {unit} on one end of a {bar} {unit} bar",
  empty: "Empty bar",
  nearest: "nearest you can load",
};
export type PlateWords = Record<keyof typeof PLATE_WORDS, string>;
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");

/** 2D EZ shaft between the collars: three dips (the W), collars and grip flats on the plate line. */
function ezShaftD(left: number, right: number, cy: number, amp = 12) {
  const span = right - left;
  const at = (u: number, d: number) => `${left + u * span} ${cy + d * amp}`;
  return [
    `M${at(0, 0)}`,
    `L${at(0.12, 1)}`,
    `L${at(0.24, 0)}`,
    `L${at(0.39, 0)}`,
    `L${at(0.5, 1)}`,
    `L${at(0.61, 0)}`,
    `L${at(0.76, 0)}`,
    `L${at(0.88, 1)}`,
    `L${at(1, 0)}`,
  ].join(" ");
}

/** Plate finishes won from crates keep the weight colour as a rim, so plates stay easy to tell apart. */
function finished(s: ReturnType<typeof plateStyle>, finish: PlateFinish) {
  if (finish === "black") return { fill: "var(--plate-black)", stroke: s.rim, strokeWidth: 2.5, text: s.rim };
  if (finish === "chrome") return { fill: "url(#chrome)", stroke: s.rim, strokeWidth: 2.5, text: "var(--plate-ink-dark)" };
  // Season 1's rare drop (seasons.ts): a glowing ember face, the weight colour still on the rim.
  if (finish === "ember") return { fill: "url(#ember)", stroke: s.rim, strokeWidth: 3, text: "var(--plate-ink-dark)", glow: true };
  // Obsidian is dark glass, so its numbers are light; the others are bright faces with dark numbers.
  if (SEASON_FACES[finish])
    return {
      fill: `url(#plate-${finish})`,
      stroke: s.rim,
      strokeWidth: 3,
      text: finish === "obsidian" ? "var(--plate-ink-light)" : "var(--plate-ink-dark)",
      glow: true,
    };
  if (finish === "neon") return { fill: "var(--plate-black)", stroke: s.rim, strokeWidth: 3, text: s.rim, glow: true };
  return { fill: s.fill, stroke: "var(--plate-edge)", strokeWidth: 1, text: s.text };
}

export function PlateBar({
  loading,
  bar,
  unit,
  compact,
  finish = "classic",
  words: w = PLATE_WORDS,
  slide,
  ez,
}: {
  loading: Loading;
  bar: number;
  unit: Unit;
  compact?: boolean;
  finish?: PlateFinish;
  words?: PlateWords;
  /** Plates slide onto the sleeve when they change (the website's plate calculator). */
  slide?: boolean;
  /** Draw the W-shaped EZ curl bar shaft instead of a straight Olympic shaft. */
  ez?: boolean;
}) {
  const plates = loading.perSide;
  const oneEnd = !!loading.oneEnd;
  const W = 360;
  const cy = 60;
  const collar = 118; // x where the left sleeve's collar sits
  let x = collar;
  const left = plates.map((w) => {
    const s = plateStyle(w, unit, !!loading.bumper);
    x -= s.width + 1.5;
    return { w, s, x };
  });
  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${W} 120`}
        className="w-full"
        role="img"
        aria-label={fill(oneEnd ? w.labelEnd : w.label, {
          plates: plates.length ? plates.map(fmtNum).join(", ") : w.noPlates,
          unit,
          bar: fmtNum(bar),
        })}
      >
        <defs>
          <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9d1db" />
            <stop offset="0.5" stopColor="#8e99a6" />
            <stop offset="1" stopColor="#5e6873" />
          </linearGradient>
          <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4f7fb" />
            <stop offset="0.45" stopColor="#9aa6b4" />
            <stop offset="0.55" stopColor="#e2e8ef" />
            <stop offset="1" stopColor="#6b7684" />
          </linearGradient>
          <linearGradient id="ember" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd27a" />
            <stop offset="0.5" stopColor="#ff7a3d" />
            <stop offset="1" stopColor="#b8321a" />
          </linearGradient>
          {Object.entries(SEASON_FACES).map(([id, [a, b, c]]) => (
            <linearGradient key={id} id={`plate-${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={a} />
              <stop offset="0.5" stopColor={b} />
              <stop offset="1" stopColor={c} />
            </linearGradient>
          ))}
          <filter id="neon" x="-50%" y="-20%" width="200%" height="140%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* shaft */}
        {ez ? (
          <path
            data-testid="ez-shaft"
            d={ezShaftD(collar, W - collar, cy)}
            fill="none"
            stroke="url(#steel)"
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <>
            <rect x={collar} y={cy - 3} width={W - collar * 2} height={6} rx={2} fill="url(#steel)" />
            <rect x={W / 2 - 34} y={cy - 3.5} width={68} height={7} rx={2} fill="#6f7a87" opacity={0.5} />
          </>
        )}
        {/* sleeves */}
        <rect x={6} y={cy - 6} width={collar - 6} height={12} rx={3} fill="url(#steel)" />
        <rect x={collar - 2} y={cy - 11} width={6} height={22} rx={2} fill="#aeb7c2" />
        {oneEnd ? (
          // The other end sits in the landmine: a pivot sleeve on a base, nothing loaded there.
          <g data-testid="landmine-pivot">
            <rect x={W - collar} y={cy - 8} width={46} height={16} rx={4} fill="#4b5560" />
            <circle cx={W - collar + 30} cy={cy} r={4} fill="#aeb7c2" />
            <path
              d={`M${W - collar + 14} ${cy + 8} L${W - collar + 46} ${cy + 8} L${W - collar + 54} ${cy + 22} L${W - collar + 6} ${cy + 22} Z`}
              fill="#4b5560"
            />
          </g>
        ) : (
          <>
            <rect x={W - collar} y={cy - 6} width={collar - 6} height={12} rx={3} fill="url(#steel)" />
            <rect x={W - collar - 4} y={cy - 11} width={6} height={22} rx={2} fill="#aeb7c2" />
          </>
        )}
        {(oneEnd ? [false] : [false, true]).map((mirror) => (
          <g key={String(mirror)} transform={mirror ? `translate(${W},0) scale(-1,1)` : undefined}>
            {left.map(({ w, s, x }, i) => {
              const f = finished(s, finish);
              return (
                <g
                  key={slide ? `${i}-${w}` : i}
                  className={
                    slide
                      ? "motion-safe:animate-plate-on [transform-box:fill-box] [transform-origin:center] [.calm_&]:animate-none"
                      : undefined
                  }
                  style={slide ? { animationDelay: `${i * 50}ms` } : undefined}
                >
                  <rect
                    x={x}
                    y={cy - s.height / 2}
                    width={s.width}
                    height={s.height}
                    rx={2.5}
                    style={{ fill: f.fill, stroke: f.stroke }}
                    strokeWidth={f.strokeWidth}
                    filter={"glow" in f ? "url(#neon)" : undefined}
                  />
                  {/* 2.5 lb / 1.25 kg and up: a number on every plate, both sleeves. Only the
                      tiniest change plates stay blank. The right sleeve is drawn mirrored, so
                      the number is flipped back so it stays upright. */}
                  {s.height >= PLATE_LABEL_MIN_HEIGHT && (
                    <text
                      x={x + s.width / 2}
                      y={cy + 3.5}
                      fontSize={9}
                      fontWeight={700}
                      textAnchor="middle"
                      style={{ fill: f.text }}
                      transform={
                        mirror
                          ? `translate(${x + s.width / 2} ${cy}) scale(-1 1) rotate(-90) translate(${-(x + s.width / 2)} ${-cy})`
                          : `rotate(-90 ${x + s.width / 2} ${cy})`
                      }
                    >
                      {fmtNum(w)}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}
        {!compact && (
          <text x={W / 2} y={cy + 30} fontSize={11} textAnchor="middle" style={{ fill: "var(--color-faint)" }}>
            {fill(w.bar, { bar: fmtNum(bar), unit })}
          </text>
        )}
      </svg>
      <p className="text-center text-sm text-muted num">
        {plates.length ? (
          <>
            {oneEnd ? w.oneEnd : w.eachSide} <span className="font-semibold text-ink">{plates.map(fmtNum).join(" + ")}</span> {unit}
          </>
        ) : (
          w.empty
        )}
        {!loading.exact && <span className="ml-2 text-warn">{w.nearest}</span>}
      </p>
    </div>
  );
}
