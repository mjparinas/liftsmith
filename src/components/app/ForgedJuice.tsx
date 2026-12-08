"use client";

// The moving parts of the Forged year story (docs/decisions/forged.md "Juice"): a backdrop per page, numbers that
// count up, the dot calendar, charts that grow, and the persona medallion. Every colour is a token; every animation
// is CSS (`fg-*` in globals.css), so Lean mode and reduced motion end them at once.
import type { CSSProperties, ReactNode } from "react";

import { date, num } from "@/lib/i18n";
import { useCountUp } from "@/lib/useCountUp";

import { Icon, type IconName } from "./icons";

export type BackdropKind = "embers" | "calendar" | "plates" | "aurora" | "rays" | "spotlight" | "stars";

/** A steady 0..1 from an index, so backdrops look scattered but draw the same on every render. */
const scatter = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const mix = (token: string, pct: number) => `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;
const masked = (mask: string): CSSProperties => ({ maskImage: mask, WebkitMaskImage: mask });

/** The cross-hatch cut into a barbell's grip, as a faint pattern behind every page. */
const KNURL: CSSProperties = {
  backgroundImage: `repeating-linear-gradient(60deg, ${mix("--color-ink", 7)} 0 1px, transparent 1px 22px), repeating-linear-gradient(-60deg, ${mix("--color-ink", 7)} 0 1px, transparent 1px 22px)`,
  ...masked("linear-gradient(to bottom, black, transparent 85%)"),
};

function Orb({ token, size, style, pct = 38 }: { token: string; size: string; style: CSSProperties; pct?: number }) {
  return (
    <span
      className="fg-drift absolute rounded-full"
      style={{ width: size, height: size, background: `radial-gradient(circle, ${mix(token, pct)}, transparent 68%)`, ...style }}
    />
  );
}

function Twinkles({ count, token }: { count: number; token: string }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const size = 8 + scatter(i, 3) * 12;
        return (
          <svg
            key={i}
            aria-hidden
            viewBox="0 0 24 24"
            width={size}
            height={size}
            className="twinkle absolute"
            style={{
              left: `${4 + scatter(i, 1) * 90}%`,
              top: `${3 + scatter(i, 2) * 90}%`,
              color: `var(${token})`,
              animationDelay: `${-scatter(i, 4) * 1.6}s`,
            }}
          >
            <path fill="currentColor" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" />
          </svg>
        );
      })}
    </>
  );
}

function Plate({ size, className, style }: { size: string; className: string; style: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={`absolute ${className}`} style={{ width: size, height: size, ...style }}>
      <g fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="96" strokeWidth="6" />
        <circle cx="100" cy="100" r="78" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="44" strokeWidth="3" />
        <circle cx="100" cy="100" r="14" strokeWidth="5" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="100" cy="39" rx="9" ry="13" strokeWidth="2.5" transform={`rotate(${a} 100 100)`} />
        ))}
      </g>
    </svg>
  );
}

/** The moving picture behind a page. Decorative: hidden from screen readers and never in the way of a tap. */
export function Backdrop({ kind }: { kind: BackdropKind }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={KNURL} />
      {kind === "embers" && (
        <>
          <span
            className="fg-glow absolute inset-x-0 bottom-0 h-56"
            style={{ background: `radial-gradient(ellipse at 50% 100%, ${mix("--color-ember", 45)}, transparent 70%)` }}
          />
          {Array.from({ length: 22 }, (_, i) => {
            const size = 3 + scatter(i, 1) * 5;
            const secs = 4 + scatter(i, 2) * 5;
            return (
              <span
                key={i}
                className="fg-ember"
                style={
                  {
                    left: `${scatter(i, 3) * 100}%`,
                    width: size,
                    height: size,
                    background: i % 3 ? "var(--color-ember)" : "var(--color-gold)",
                    boxShadow: `0 0 8px ${mix("--color-ember", 80)}`,
                    animationDuration: `${secs}s`,
                    animationDelay: `${-scatter(i, 4) * secs}s`,
                    "--dx": `${(scatter(i, 5) - 0.5) * 6}rem`,
                  } as CSSProperties
                }
              />
            );
          })}
        </>
      )}
      {kind === "calendar" && (
        <>
          <div
            className="fg-pan absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(${mix("--color-cyan", 30)} 1.5px, transparent 2px)`,
              backgroundSize: "22px 22px",
              ...masked("radial-gradient(ellipse at 80% 0%, black, transparent 70%)"),
            }}
          />
          <Orb token="--color-cyan" size="18rem" style={{ right: "-7rem", top: "-6rem" }} />
        </>
      )}
      {kind === "plates" && (
        <>
          <Plate size="24rem" className="fg-spin" style={{ right: "-9rem", bottom: "-9rem", color: mix("--color-violet", 22) }} />
          <Plate size="11rem" className="fg-spin-back" style={{ left: "-4rem", top: "-3rem", color: mix("--color-accent", 18) }} />
          <Orb token="--color-violet" size="16rem" style={{ left: "20%", top: "30%" }} pct={22} />
        </>
      )}
      {kind === "aurora" && (
        <>
          <Orb token="--color-mint" size="20rem" style={{ left: "-7rem", top: "-5rem" }} />
          <Orb token="--color-cyan" size="16rem" style={{ right: "-6rem", top: "32%", "--tx": "-2rem", "--ty": "2rem" } as CSSProperties} />
          <Orb token="--color-violet" size="18rem" style={{ left: "10%", bottom: "-8rem", "--tx": "3rem" } as CSSProperties} />
        </>
      )}
      {(kind === "rays" || kind === "spotlight") && (
        <span
          className="fg-spin absolute"
          style={{
            width: "60rem",
            height: "60rem",
            left: "50%",
            top: kind === "rays" ? "100%" : "9.5rem",
            margin: "-30rem 0 0 -30rem",
            background: `repeating-conic-gradient(${mix(kind === "rays" ? "--color-ember" : "--color-gold", 16)} 0 7deg, transparent 7deg 20deg)`,
            ...masked("radial-gradient(circle, black, transparent 62%)"),
          }}
        />
      )}
      {kind === "spotlight" && <Twinkles count={12} token="--color-gold" />}
      {kind === "stars" && (
        <>
          <Orb token="--color-violet" size="20rem" style={{ right: "-8rem", top: "-7rem" }} />
          <Orb token="--color-accent" size="16rem" style={{ left: "-6rem", bottom: "-5rem", "--tx": "2rem" } as CSSProperties} pct={26} />
          <Twinkles count={14} token="--color-ink" />
        </>
      )}
    </div>
  );
}

/** A number that counts up when its page opens. */
export function Count({ value, ms = 1500, format = num }: { value: number; ms?: number; format?: (n: number) => string }) {
  return <>{format(useCountUp(value, ms))}</>;
}

const monthName = (year: number, i: number, month: "short" | "long" | "narrow") => date(new Date(year, i, 1), { month });

/**
 * A dot for every day of the year, month by month, lit on the days with a workout. `line` words a month for
 * screen readers ("November: 12 workouts").
 */
export function DotCalendar({
  year,
  days,
  counts,
  best,
  line,
}: {
  year: number;
  days: readonly (readonly number[])[];
  counts: readonly number[];
  best: number | null;
  line: (month: string, n: number) => string;
}) {
  return (
    <ul className="grid grid-cols-4 gap-1.5">
      {counts.map((n, i) => {
        const lit = new Set(days[i]);
        const hot = best === i;
        const len = new Date(year, i + 1, 0).getDate();
        return (
          <li
            key={i}
            className="rounded-xl p-1.5"
            style={{
              background: mix("--color-raised", 60),
              boxShadow: hot ? "inset 0 0 0 1.5px var(--color-ember)" : undefined,
            }}
          >
            <span className="sr-only">{line(monthName(year, i, "long"), n)}</span>
            <span className="flex items-baseline justify-between gap-1" aria-hidden>
              <span
                className="text-[0.625rem] font-semibold uppercase text-muted"
                style={hot ? { color: "var(--color-ember)" } : undefined}
              >
                {monthName(year, i, "short")}
              </span>
              <span className="num text-xs font-bold" style={hot ? { color: "var(--color-ember)" } : undefined}>
                {n ? num(n) : "–"}
              </span>
            </span>
            <span className="mt-1 grid grid-cols-8 gap-0.5" aria-hidden>
              {Array.from({ length: len }, (_, d) =>
                lit.has(d + 1) ? (
                  <span
                    key={d}
                    className="fg-dot aspect-square rounded-full"
                    style={{ background: hot ? "var(--color-ember)" : "var(--color-ink)", animationDelay: `${500 + i * 60 + d * 14}ms` }}
                  />
                ) : (
                  <span key={d} className="aspect-square rounded-full" style={{ background: mix("--color-ink", 13) }} />
                ),
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Twelve bars that grow in turn, the best month in ember. Decorative: the page says the best month in words. */
export function MonthBars({ year, values, best }: { year: number; values: readonly number[]; best: number | null }) {
  const max = Math.max(1, ...values);
  return (
    <div className="flex h-28 items-stretch gap-1" aria-hidden>
      {values.map((v, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <div className="flex w-full flex-1 items-end">
            <span
              className="fg-bar w-full rounded-t-md"
              style={{
                height: v > 0 ? `${Math.max(6, (v / max) * 100)}%` : "3px",
                background:
                  v <= 0
                    ? mix("--color-ink", 14)
                    : best === i
                      ? "linear-gradient(to top, var(--color-ember), var(--color-gold))"
                      : `linear-gradient(to top, ${mix("--color-ink", 55)}, var(--color-ink))`,
                animationDelay: `${450 + i * 55}ms`,
              }}
            />
          </div>
          <span className="text-[0.625rem] font-semibold text-muted" style={best === i ? { color: "var(--color-ember)" } : undefined}>
            {monthName(year, i, "narrow")}
          </span>
        </div>
      ))}
    </div>
  );
}

const SHARE_TOKENS = ["--color-accent", "--color-violet", "--color-cyan", "--color-mint"];

/** Where the sets went: a bar per muscle that fills to its share. */
export function ShareBars({ rows }: { rows: readonly { label: string; share: number }[] }) {
  const top = Math.max(0.01, ...rows.map((r) => r.share));
  return (
    <ul className="space-y-2">
      {rows.map((r, i) => (
        <li key={r.label}>
          <span className="flex items-baseline justify-between gap-2 text-sm">
            <span className="truncate font-semibold">{r.label}</span>
            <span className="num text-muted">{num(r.share, { style: "percent", maximumFractionDigits: 0 })}</span>
          </span>
          <span className="mt-1 block h-2 overflow-hidden rounded-full" style={{ background: mix("--color-ink", 12) }} aria-hidden>
            <span
              className="fg-fill block h-full rounded-full"
              style={{
                width: `${(r.share / top) * 100}%`,
                background: `var(${SHARE_TOKENS[i % SHARE_TOKENS.length]})`,
                animationDelay: `${600 + i * 120}ms`,
              }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** One lift that got stronger: where it started, where it ended, and a bar that grows between the two. */
export function GainRow({
  rank,
  name,
  range,
  from,
  to,
  pct,
}: {
  rank: number;
  name: string;
  /** Start → end in the lifter's unit. Left out when weights are hidden or the snapshot has no estimates. */
  range?: string;
  from: number;
  to: number;
  pct: number;
}) {
  return (
    <li className="flex items-center gap-3">
      <span
        className="display grid size-9 shrink-0 place-items-center rounded-xl text-lg font-extrabold"
        style={{ background: mix("--color-ember", 22), color: "var(--color-ember)" }}
        aria-hidden
      >
        {rank}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate font-semibold">{name}</span>
          <span className="num shrink-0 font-bold" style={{ color: "var(--color-ember)" }}>
            +<Count value={pct} ms={1700} />%
          </span>
        </span>
        <span className="relative mt-1 block h-2 overflow-hidden rounded-full" style={{ background: mix("--color-ink", 12) }} aria-hidden>
          <span
            className="fg-fill absolute inset-y-0 left-0 w-full rounded-full"
            style={{
              background: "linear-gradient(to right, var(--color-ember), var(--color-gold))",
              animationDelay: `${500 + rank * 160}ms`,
            }}
          />
          <span className="absolute inset-y-0 w-0.5 bg-surface" style={{ left: `${Math.min(96, (from / Math.max(to, 0.01)) * 100)}%` }} />
        </span>
        {range ? <span className="num mt-0.5 block text-xs text-muted">{range}</span> : null}
      </span>
    </li>
  );
}

/** The persona's medallion: a glowing disc inside a slowly turning ring. A question mark until the reveal. */
export function Medallion({ icon, revealed }: { icon: IconName; revealed: boolean }) {
  return (
    <div className="relative mx-auto grid size-36 place-items-center" aria-hidden>
      <span className="fg-ring absolute inset-0 rounded-full" style={{ border: `2px dashed ${mix("--color-gold", 70)}` }} />
      <span
        className="fg-glow absolute inset-3 rounded-full"
        style={{
          background: "radial-gradient(circle at 30% 25%, var(--grad-a), var(--grad-c))",
          boxShadow: `0 0 3rem ${mix("--grad-c", 60)}, inset 0 0 0 3px ${mix("--color-ink", 25)}`,
        }}
      />
      <span key={revealed ? icon : "wait"} className={`relative text-[var(--btn-ink)] ${revealed ? "animate-spring-in" : "animate-shake"}`}>
        <Icon name={revealed ? icon : "question"} size={60} strokeWidth={2.2} />
      </span>
    </div>
  );
}

/** A small stat with its icon: the summary page's tiles and the persona page's strip. */
export function StatTile({ icon, token, value, label }: { icon: IconName; token: string; value: ReactNode; label: string }) {
  return (
    <div className="min-w-0 rounded-2xl p-3" style={{ background: mix("--color-raised", 70) }}>
      <span className="grid size-8 place-items-center rounded-lg" style={{ background: mix(token, 22), color: `var(${token})` }}>
        <Icon name={icon} size={18} />
      </span>
      {/* No truncate: tonnage in lb ("36,970 lb") must stay readable in a third-width tile. */}
      <p className="display mt-2 break-words text-lg font-extrabold leading-tight tracking-tight">{value}</p>
      <p className="truncate text-xs text-muted">{label}</p>
    </div>
  );
}
