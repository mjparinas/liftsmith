"use client";

// Shared interactive primitives for the Liftsmith simulator (/simulator/):
// barbell plate diagram (powered by Liftsmith's real loadBar solver), clickable front/back
// muscle recovery map (with dots and diagonal stripes so colour is never the only cue),
// accessible switches and target highlighting. Zero runtime imports from src/lib/i18n.ts.
import { useId } from "react";

import { Icon, type IconName } from "@/components/app/icons";
import { loadBar, plateStyle, withBumpers } from "@/lib/plates";
import type { Muscle, Unit } from "@/lib/types";

import { MUSCLE_RECOVERY, SIM_GYMS, type SimGym } from "./data";

export const MUSCLE_NAMES: Record<Muscle, string> = {
  chest: "Chest",
  frontDelts: "Front delts",
  sideDelts: "Side delts",
  rearDelts: "Rear delts",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Forearms",
  abs: "Abs",
  obliques: "Obliques",
  traps: "Traps",
  upperBack: "Upper back",
  lats: "Lats",
  lowerBack: "Lower back",
  glutes: "Glutes",
  quads: "Quads",
  hamstrings: "Hamstrings",
  adductors: "Adductors",
  calves: "Calves",
};

/** Highlight ring for the control targeted by the active guided lesson step. */
export function hl(activeTarget: string | null, id: string): string {
  return activeTarget === id ? "sim-target-ring" : "";
}

export function SimSwitch({
  label,
  sub,
  checked,
  onToggle,
  targetId,
  activeTarget,
}: {
  label: string;
  sub?: string;
  checked: boolean;
  onToggle: () => void;
  targetId?: string;
  activeTarget?: string | null;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-sim-t={targetId}
      onClick={onToggle}
      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-raised/70 px-3 py-2 text-left transition-colors hover:bg-raised ${targetId ? hl(activeTarget ?? null, targetId) : ""}`}
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {sub && <span className="block text-xs text-muted">{sub}</span>}
      </span>
      <span
        aria-hidden
        className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${checked ? "bg-accent" : "bg-line"}`}
      >
        <span className={`size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
      </span>
    </button>
  );
}

export function SimPill({
  icon,
  children,
  tone = "default",
}: {
  icon?: IconName;
  children: React.ReactNode;
  tone?: "default" | "mint" | "violet" | "ember" | "cyan";
}) {
  const styles: Record<typeof tone, string> = {
    default: "bg-raised text-muted",
    mint: "bg-mint/15 text-ink",
    violet: "bg-violet/15 text-ink",
    ember: "bg-ember/15 text-ink",
    cyan: "bg-cyan/15 text-ink",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[tone]}`}>
      {icon && <Icon name={icon} size={13} />}
      {children}
    </span>
  );
}

export function SimPlateBar({
  total,
  unit,
  gymId,
  oneEnd,
  finish = "classic",
}: {
  total: number;
  unit: Unit;
  gymId: SimGym["id"];
  oneEnd?: boolean;
  finish?: "classic" | "ember" | "chrome";
}) {
  const gym = SIM_GYMS[gymId];
  const bar = unit === "kg" ? 20 : 45;
  const list = (unit === "kg" ? gym.platesKg : gym.platesLb).map((weight) => ({ weight, count: 6 }));
  const loading = withBumpers(loadBar(total, bar, list, !!oneEnd), gym.bumper);
  const plates = loading.perSide;
  const collar = 116;
  const left = plates.reduce<{ w: number; s: ReturnType<typeof plateStyle>; x: number }[]>((acc, w) => {
    const s = plateStyle(w, unit, !!loading.bumper);
    const prevX = acc.length > 0 ? acc[acc.length - 1]!.x : collar;
    return [...acc, { w, s, x: prevX - (s.width + 1.5) }];
  }, []);
  const sideText = plates.length ? plates.join(" + ") : "Empty bar";
  return (
    <div className="rounded-xl bg-raised/65 px-3 py-2">
      <svg
        viewBox="0 0 360 88"
        className="h-auto w-full"
        role="img"
        aria-label={
          plates.length
            ? `Barbell loaded with ${plates.join(", ")} ${unit} on ${oneEnd ? "one end" : "each side"} of a ${bar} ${unit} bar`
            : `Empty ${bar} ${unit} barbell`
        }
      >
        <rect x="18" y="40" width="324" height="8" rx="3" fill="#8e99a6" />
        <rect x={collar} y="34" width="6" height="20" rx="2" fill="#c9d1db" />
        {!oneEnd && <rect x={360 - collar - 6} y="34" width="6" height="20" rx="2" fill="#c9d1db" />}
        {left.map((p, idx) => {
          const h = Math.min(72, Math.round(p.s.height * 0.78));
          const y = 44 - h / 2;
          const fill = finish === "ember" ? "#ff7a3d" : finish === "chrome" ? "#d6dde6" : p.s.fill;
          return (
            <g key={`l-${idx}`}>
              <rect x={p.x} y={y} width={p.s.width} height={h} rx="3" fill={fill} stroke={p.s.rim} strokeWidth="1.5" />
            </g>
          );
        })}
        {!oneEnd &&
          left.map((p, idx) => {
            const h = Math.min(72, Math.round(p.s.height * 0.78));
            const y = 44 - h / 2;
            const rx = 360 - p.x - p.s.width;
            const fill = finish === "ember" ? "#ff7a3d" : finish === "chrome" ? "#d6dde6" : p.s.fill;
            return (
              <g key={`r-${idx}`}>
                <rect x={rx} y={y} width={p.s.width} height={h} rx="3" fill={fill} stroke={p.s.rim} strokeWidth="1.5" />
              </g>
            );
          })}
      </svg>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          {oneEnd ? "One end:" : "Each side:"} <strong className="num text-ink">{sideText}</strong>
          {gym.bumper ? " · Bumpers" : ""}
        </span>
        <span className="num">
          {bar} {unit} bar
        </span>
      </div>
    </div>
  );
}

type Shape = { m: Muscle; d: string };

const FRONT: Shape[] = [
  { m: "frontDelts", d: "M64,70 Q50,70 44,84 Q46,94 52,96 Q60,86 70,80 Z" },
  { m: "sideDelts", d: "M46,72 Q36,78 36,96 L44,98 Q42,84 52,74 Z" },
  { m: "chest", d: "M98,74 L70,76 Q60,88 62,104 Q78,118 98,112 Z" },
  { m: "biceps", d: "M42,102 Q36,124 40,150 L54,150 Q60,124 56,102 Z" },
  { m: "forearms", d: "M38,158 Q30,190 34,226 L46,226 Q56,190 54,158 Z" },
  { m: "abs", d: "M97,118 L84,118 Q82,160 86,196 L97,198 Z" },
  { m: "obliques", d: "M81,116 L66,112 Q62,150 72,192 L83,196 Q78,150 81,116 Z" },
  { m: "quads", d: "M90,230 L70,226 Q60,270 68,320 L88,322 Q94,280 90,230 Z" },
  { m: "adductors", d: "M97,234 L93,232 Q96,262 92,296 Q99,268 97,234 Z" },
  { m: "calves", d: "M70,338 Q63,368 70,398 L84,398 Q90,368 88,338 Z" },
];

const BACK: Shape[] = [
  { m: "traps", d: "M98,50 L88,56 Q74,64 62,72 Q80,78 98,100 Z" },
  { m: "rearDelts", d: "M60,72 Q42,74 38,94 Q50,96 64,86 Z" },
  { m: "upperBack", d: "M97,104 L72,82 Q62,98 70,122 L97,132 Z" },
  { m: "lats", d: "M68,126 Q60,140 66,172 L88,190 L97,164 L97,136 Z" },
  { m: "triceps", d: "M40,100 Q34,124 40,150 L54,150 Q60,124 56,100 Z" },
  { m: "forearms", d: "M38,158 Q30,190 34,226 L46,226 Q56,190 54,158 Z" },
  { m: "lowerBack", d: "M97,168 L90,190 L86,204 L97,206 Z" },
  { m: "glutes", d: "M97,210 L72,208 Q62,228 70,250 Q86,258 97,250 Z" },
  { m: "hamstrings", d: "M95,258 L70,256 Q62,292 70,324 L90,324 Q98,292 95,258 Z" },
  { m: "calves", d: "M70,334 Q58,358 70,388 L86,388 Q96,358 88,334 Z" },
];

const SILHOUETTE =
  "M100,8 C88,8 82,18 82,30 C82,42 88,50 92,52 L92,60 Q70,62 56,68 Q36,72 32,96 Q28,128 34,156 Q26,190 30,232 L48,232 Q58,192 58,160 Q62,140 62,118 Q60,150 64,196 Q58,212 60,232 Q56,280 64,326 Q58,362 66,404 L88,404 Q94,364 92,330 Q96,290 98,250 L100,240 L102,250 Q104,290 108,330 Q106,364 112,404 L134,404 Q142,362 136,326 Q144,280 140,232 Q142,212 136,196 Q140,150 138,118 Q138,140 142,160 Q142,192 152,232 L170,232 Q174,190 166,156 Q172,128 168,96 Q164,72 144,68 Q130,62 108,60 L108,52 C112,50 118,42 118,30 C118,18 112,8 100,8 Z";

export function bandForPct(pct: number, cvd: boolean): { label: string; colour: string; mark: "dots" | "hatch" | null } {
  if (pct >= 85) return { label: "Fresh", colour: cvd ? "#2f7dff" : "#34d399", mark: null };
  if (pct >= 65) return { label: "Ready", colour: cvd ? "#8fd0ff" : "#a3d977", mark: null };
  if (pct >= 40) return { label: "Recovering", colour: cvd ? "#ffb000" : "#f5b544", mark: "dots" };
  return { label: "Fatigued", colour: cvd ? "#e8467c" : "#f0605d", mark: "hatch" };
}

export function SimBodyMap({
  picked,
  cvd,
  onPick,
  activeTarget,
}: {
  picked: Muscle;
  cvd: boolean;
  onPick: (m: Muscle) => void;
  activeTarget: string | null;
}) {
  const uid = useId().replace(/:/g, "");
  const drawSide = (shapes: Shape[], sideName: string) => (
    <figure className="flex flex-1 flex-col items-center">
      <svg viewBox="20 0 160 412" className="h-auto w-full max-w-[132px]" role="img" aria-label={`${sideName} muscle recovery map`}>
        <defs>
          <pattern id={`${uid}-${sideName}-dots`} width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.3" fill="var(--color-bg)" fillOpacity={0.75} />
          </pattern>
          <pattern id={`${uid}-${sideName}-hatch`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="2" height="5" fill="var(--color-bg)" fillOpacity={0.7} />
          </pattern>
        </defs>
        <path d={SILHOUETTE} fill="var(--color-raised)" stroke="var(--color-line)" strokeWidth={1.2} />
        {[1, -1].map((mirror) => (
          <g key={mirror} transform={mirror === -1 ? "translate(200,0) scale(-1,1)" : undefined}>
            {shapes.map((s) => {
              const info = MUSCLE_RECOVERY[s.m];
              const band = bandForPct(info.pct, cvd);
              const isPicked = picked === s.m;
              return (
                <g key={s.m} onClick={() => onPick(s.m)} className="cursor-pointer">
                  <path
                    d={s.d}
                    fill={band.colour}
                    fillOpacity={isPicked ? 1 : 0.78}
                    stroke={isPicked ? "var(--color-ink)" : "var(--color-bg)"}
                    strokeWidth={isPicked ? 2.8 : 1}
                  />
                  {band.mark && <path d={s.d} fill={`url(#${uid}-${sideName}-${band.mark})`} pointerEvents="none" />}
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 text-xs font-semibold tracking-wider text-muted uppercase">{sideName}</figcaption>
    </figure>
  );

  const quickMuscles: Muscle[] = ["chest", "quads", "lats", "sideDelts", "glutes", "hamstrings"];

  return (
    <div>
      <div className="mx-auto flex max-w-[280px] gap-2">
        {drawSide(FRONT, "Front")}
        {drawSide(BACK, "Back")}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Inspect muscle">
        {quickMuscles.map((m) => {
          const info = MUSCLE_RECOVERY[m];
          const band = bandForPct(info.pct, cvd);
          const tid = `muscle-${m}`;
          return (
            <button
              key={m}
              type="button"
              data-sim-t={tid}
              onClick={() => onPick(m)}
              aria-pressed={picked === m}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                picked === m ? "bg-accent text-accent-ink" : "bg-raised text-ink hover:bg-raised/80"
              } ${hl(activeTarget, tid)}`}
            >
              <span aria-hidden className="size-2 rounded-full" style={{ background: band.colour }} />
              {MUSCLE_NAMES[m]} · {info.pct}%
            </button>
          );
        })}
      </div>
      <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted">
        <li>● Fresh (85%+)</li>
        <li>● Ready (65%+)</li>
        <li>◌ Recovering (dots · 40%+)</li>
        <li>▨ Fatigued (stripes · &lt;40%)</li>
      </ul>
    </div>
  );
}
