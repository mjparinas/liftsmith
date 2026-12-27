"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { afterPaint } from "@/lib/afterPaint";
import { bellKey, loadingKey } from "@/lib/demo/barPlates";
import { DANCE_ID, tapStreak } from "@/lib/demo/dance";
import type { Body, BodyKey } from "@/lib/demo/rig";
import { EXERCISES } from "@/lib/exercises";
import { LITE, useLiteDemos } from "@/lib/liteDemos";
import type { Loading } from "@/lib/plates";
import type { Muscle, Unit } from "@/lib/types";
import { noteWebGLLost, probeWebGL, webglLost } from "@/lib/webgl";

import type { DemoSettings, DemoSkin, Loop, View } from "./engine";
import { HeartReadout } from "./HeartReadout";

// The demo without the language catalogues: muscle names come in as `labels`, so the public website can pass
// English names from the server and keep every app string (three languages) out of its pages. The app uses
// LiftDemo (LiftDemo.tsx), which passes the translated names.
//
// The exercise demo: an anatomical 3D wireframe figure (three.js, lazy-loaded) performing the lift,
// male or female from the same motion, with toggles for the skeleton, target muscles and bar path.
// In the app the body follows the sex in Settings (male when it isn't set; Melvin, 2026-11-09), so
// there's no body toggle or body label there; the public site's demos keep the toggle (`bodyToggle`).
// Devices without GPU WebGL show the exercise's pre-rendered 3D still instead (public/stills).
//
//   <LiftDemo exerciseId="back-squat" />                     inline demo
//   <LiftDemo exerciseId="back-squat" controls />            full controls
//   <LiftDemo highlight={{ quads: 1 }} view="front" still /> standing figure with muscles lit
//   <LiftDemo exerciseId="bench-press" reps={3} label="New best: 100 kg × 5" />  plays 3 reps, then stops

export interface LiftDemoProps {
  /** Cap on device pixels per CSS pixel (2 by default; the public site uses 1.5). */
  maxDpr?: number;
  exerciseId?: string | null;
  /** The movement's name for screen readers when it isn't an exercise (stretches pass "stretch:<id>" as the id). */
  name?: string;
  /** Play this many reps, then hold the last frame. */
  reps?: number;
  /** Shown at the top left of the stage. */
  label?: string;
  /** Which figure. The app passes `bodyFor(profile.sex)`; left out, it's the male figure. */
  body?: BodyKey;
  /** A figure reshaped to one person (src/lib/bodyShape.ts); it replaces `body`'s average figure. */
  shape?: Body;
  /** Offer the Male / Female toggle with the controls (public site only; the app uses Settings). */
  bodyToggle?: boolean;
  view?: View;
  /** Don't animate (a still pose). */
  still?: boolean;
  /** Pause without unmounting (for example while a sheet covers it). */
  paused?: boolean;
  /**
   * Show the muscles worked under the figure, then the body, view and overlay toggles. No tempo or pause controls:
   * the figure always plays at its own pace (Melvin, 2026-11-17: "too many controls").
   */
  controls?: boolean;
  highlight?: Partial<Record<Muscle, number>>;
  /** Live heart rate: the figure's heart beats at this rate. Leave out when no monitor is connected. */
  bpm?: number | null;
  /** Recent heart rate readings (oldest first), drawn as a small trend line beside the bpm. */
  hrTrend?: readonly number[];
  /** Frames per second cap; the inline demo uses 30 to save battery. */
  fps?: number;
  /** Follow the lifter instead of the demo's timing: 0 at the start position, 1 at the far end, null for the demo. */
  follow?: () => number | null;
  /** Tilt the whole figure to one side, in degrees (positive to the figure's right): camera form check shows a lean. */
  lean?: number;
  /** Real bar loading for the figure's plates (workout screen); leave out for the decorative stack. */
  loading?: Loading | null;
  /** Gym unit paired with `loading` and dumbbell stamps. */
  unit?: Unit | null;
  /** One dumbbell's weight in the gym unit; sizes hex heads and the white stamp. */
  bellWeight?: number | null;
  /**
   * Surface style for the 3D figure: the wireframe hologram (`holo`, the default), translucent flesh over it
   * (`hybrid`) or opaque lit skin (`matte`). Left out, it's the lifter's own skin (skins.ts).
   */
  skin?: DemoSkin;
  className?: string;
  /** No frame, backdrop or phase readout: the figure stands on the screen itself (the welcome screen). */
  bare?: boolean;
  /**
   * Replaces the stage's own size. The home page teaser passes a tall portrait; left out, a demo with
   * controls is 4:5 (square from `sm`) and one without fills its parent, at least 10rem tall.
   */
  frameClassName?: string;
  onDone?: () => void;
  onClick?: () => void;
  /**
   * The easter egg (on by default): five quick taps on the figure and it dances for sixteen seconds (lib/demo/dance.ts).
   * Off while it follows the lifter or replays reps, when still, and with reduced motion (the app's LiftDemo also
   * turns it off in Lean mode).
   */
  dance?: boolean;
  /** Called as the dance starts (the app's LiftDemo buzzes). */
  onDance?: () => void;
}

const noSubscribe = () => () => {};
/** The figure for the lifter: the sex set in Settings, the male figure when it isn't set. */
export const bodyFor = (sex?: string | null): BodyKey => (sex === "female" ? "female" : "male");

export type DemoMode = "3d" | "still" | "none";
/**
 * WebGL when the device draws it on a GPU, the exercise's still picture otherwise (no WebGL, or WebGL drawn in
 * software, which turns every frame into a long task on the main thread), nothing where there is no canvas (tests).
 */
let detected: DemoMode | null = null;
export function detectMode(): DemoMode {
  if (typeof window === "undefined" || typeof document === "undefined") return "none";
  if (/jsdom/i.test(navigator.userAgent)) return "none";
  if (detected) return detected;
  if (webglLost()) return (detected = "still");
  detected = probeWebGL() === "gpu" ? "3d" : "still";
  return detected;
}

/** The demo's words. English here for the website; the app's LiftDemo passes them in the lifter's language. */
export const DEMO_WORDS = {
  figure: "Figure",
  alt: "3D figure doing {name}",
  altDrag: "3D figure doing {name}. Drag to rotate.",
  altNone: "3D figure",
  drag: "Drag to rotate",
  controls: "Demo controls",
  body: "Body",
  male: "Male",
  female: "Female",
  view: "View",
  orbit: "Orbit",
  front: "Front",
  side: "Side",
  skeleton: "Skeleton",
  muscles: "Target muscles",
  barPath: "Bar path",
  handPath: "Hand path",
  works: "Works",
};
export type DemoWords = Record<keyof typeof DEMO_WORDS, string>;

const viewsOf = (w: DemoWords): [View, string][] => [
  ["orbit", w.orbit],
  ["front", w.front],
  ["three", "3/4"],
  ["side", w.side],
];

export function LiftDemoCore({
  labels,
  words: w = DEMO_WORDS,
  maxDpr,
  exerciseId = null,
  name: nameProp,
  reps,
  label,
  body: bodyProp,
  shape,
  bodyToggle,
  view: viewProp,
  still,
  paused,
  controls,
  highlight,
  bpm,
  hrTrend,
  fps,
  follow,
  lean,
  loading = null,
  unit = null,
  bellWeight = null,
  skin,
  className = "",
  bare = false,
  frameClassName,
  onDone,
  onClick,
  dance: danceOn = true,
  onDance,
  phaseText,
  fallbackImage,
}: LiftDemoProps & {
  labels: Partial<Record<Muscle, string>>;
  words?: DemoWords;
  /** The phase readout in the reader's language (the app passes phaseWord); English as the motions have it otherwise. */
  phaseText?: (label: string) => string;
  /** A still picture for a movement that isn't an exercise (a stretch that shares an exercise's motion). */
  fallbackImage?: string;
}) {
  const VIEWS = viewsOf(w);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loopRef = useRef<Loop | null>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const phaseTextRef = useRef(phaseText);
  useEffect(() => {
    phaseTextRef.current = phaseText;
  }, [phaseText]);
  const envMode = useSyncExternalStore(noSubscribe, detectMode, () => null);
  const [failed, setFailed] = useState(false);
  const [failedStill, setFailedStill] = useState<string | null>(null);
  const mode: DemoMode | null = failed ? "still" : envMode;
  const [bodyPick, setBodyPick] = useState<BodyKey | null>(null);
  const body: BodyKey = (bodyToggle ? bodyPick : null) ?? bodyProp ?? "male";
  const [viewPick, setViewPick] = useState<View | null>(null);
  const view: View = viewPick ?? viewProp ?? (controls ? "orbit" : "three");
  const [skeleton, setSkeleton] = useState(false);
  const [muscles, setMuscles] = useState(true);
  const [path, setPath] = useState(false);
  const [dancing, setDancing] = useState(false);
  const taps = useRef<number[]>([]);
  const playing = dancing || !still;
  const canDance =
    danceOn && !still && !follow && !reps && !(typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const tap = () => {
    onClick?.();
    if (!canDance || dancing) return;
    const r = tapStreak(taps.current, Date.now());
    taps.current = r.taps;
    if (r.dance) {
      setDancing(true);
      onDance?.();
    }
  };

  const lite = useLiteDemos();
  const settings: DemoSettings = {
    exerciseId: dancing ? DANCE_ID : exerciseId,
    body,
    shape,
    view,
    skeleton,
    muscles,
    path,
    speed: 1,
    playing: playing && !paused && (dancing || !still),
    reps: dancing ? 1 : reps,
    highlight,
    bpm: bpm ?? null,
    fps: lite ? Math.min(fps ?? 60, controls ? LITE.controlsFps : LITE.fps) : (fps ?? (controls ? 60 : 30)),
    maxDpr: lite ? Math.min(maxDpr ?? 2, LITE.maxDpr) : maxDpr,
    follow: follow ?? null,
    lean: lean ?? 0,
    loading,
    unit,
    bellWeight,
    skin,
  };
  const loadSig = `${loadingKey(loading, unit)}|${bellKey(bellWeight, unit)}`;
  const latest = useRef(settings);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    latest.current = settings;
    // the dance's one pass ends the dance; the lifter's own onDone is only for their reps
    onDoneRef.current = dancing ? () => setDancing(false) : onDone;
  });

  // start the loop once the mode is known; 3D is imported only now, so three.js stays out of the main bundle
  useEffect(() => {
    if (mode !== "3d" || !canvasRef.current) return;
    let cancelled = false;
    const canvas = canvasRef.current;
    (async () => {
      const [{ startLoop }, { loadFigure }] = await Promise.all([import("./engine"), import("@/lib/demo/figure")]);
      let scene;
      try {
        // The body comes with the scene, so a figure that can't be fetched falls back to the still picture too.
        const [{ createScene3D }] = await Promise.all([import("./scene3d"), loadFigure(latest.current.body)]);
        // Let the screen paint first, so opening it (Body › Health) never waits on the figure being built.
        await afterPaint();
        if (cancelled) return;
        scene = createScene3D(canvas, () => {
          // The phone's graphics gave out: the still picture from here on, here and in every other figure.
          noteWebGLLost();
          detected = "still";
          if (!cancelled) setFailed(true);
        });
      } catch {
        detected = "still";
        if (!cancelled) setFailed(true);
        return;
      }
      if (cancelled) {
        scene.dispose();
        return;
      }
      loopRef.current = startLoop(
        canvas,
        scene,
        latest.current,
        (l) => {
          const el = phaseRef.current;
          const text = (phaseTextRef.current?.(l) ?? l).toLocaleUpperCase();
          if (el && el.textContent !== text) el.textContent = text;
        },
        () => onDoneRef.current?.(),
      );
    })().catch(() => setFailed(true));
    return () => {
      cancelled = true;
      loopRef.current?.dispose();
      loopRef.current = null;
    };
  }, [mode]);

  useEffect(() => {
    loopRef.current?.update(latest.current);
  }, [
    exerciseId,
    body,
    shape,
    view,
    skeleton,
    muscles,
    path,
    playing,
    paused,
    still,
    reps,
    highlight,
    bpm,
    fps,
    maxDpr,
    follow,
    lean,
    loadSig,
    skin,
    dancing,
  ]);

  const setView = setViewPick;

  const ex = exerciseId ? EXERCISES.find((e) => e.id === exerciseId) : undefined;
  const shown = nameProp ?? ex?.name;
  const name = shown ?? w.figure;
  const interactive = mode !== "still";
  const noStill = !ex || failedStill === ex.id;
  const alt = shown ? (controls && interactive ? w.altDrag : w.alt).replace("{name}", shown) : w.altNone;

  return (
    <div className={className}>
      <div
        className={`relative overflow-hidden ${bare ? "" : "rounded-2xl border border-line"} ${frameClassName ?? (controls ? "aspect-[4/5] sm:aspect-square" : "h-full min-h-40")}`}
        style={bare ? undefined : { background: "radial-gradient(ellipse at 50% 40%, #0b1a2a 0%, #05080c 72%)" }}
      >
        {mode === "3d" && (
          <canvas
            ref={canvasRef}
            // A canvas drawn as a labelled picture; the rule counts every canvas as interactive.
            // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role
            role="img"
            aria-label={alt}
            className="absolute inset-0 block h-full w-full"
            // Every figure but a bare backdrop turns with a sideways drag; pan-y leaves a vertical swipe to the page.
            style={{ touchAction: bare ? "auto" : "pan-y pinch-zoom", cursor: bare ? (onClick ? "pointer" : "default") : "grab" }}
            onClick={tap}
          />
        )}
        {mode === "still" && ex && !noStill && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/stills/${ex.id}.webp`}
            alt={alt}
            className="absolute inset-0 h-full w-full object-contain"
            onError={() => setFailedStill(ex.id)}
          />
        )}
        {mode === "still" && !ex && fallbackImage && failedStill !== fallbackImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fallbackImage}
            alt={alt}
            className="absolute inset-0 h-full w-full object-contain"
            onError={() => setFailedStill(fallbackImage)}
          />
        ) : (
          (mode === "none" || (mode === "still" && noStill)) && (
            <div className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted">{name}</div>
          )
        )}
        {!controls && (
          <div
            className={`pointer-events-none absolute inset-x-3 top-2 ${bare ? "hidden" : "flex"} justify-between gap-2 font-mono text-[0.6875rem] uppercase tracking-wider text-muted`}
          >
            <span className="truncate">{label}</span>
            <span ref={phaseRef} className="shrink-0 text-[#5cc8ff]" aria-hidden />
          </div>
        )}
        {!!settings.bpm && <HeartReadout bpm={settings.bpm} trend={hrTrend} />}
        {controls && interactive && (
          <>
            {bodyToggle && (
              <div className="absolute left-3 top-3">
                <Glass
                  label={w.body}
                  value={body}
                  options={[
                    ["male", w.male, SEX.male],
                    ["female", w.female, SEX.female],
                  ]}
                  onPick={setBodyPick}
                />
              </div>
            )}
            <div className="absolute right-3 top-3 flex flex-col gap-2" role="group" aria-label={w.controls}>
              <RailButton on={skeleton} label={w.skeleton} onClick={() => setSkeleton((v) => !v)}>
                {LAYER.skeleton}
              </RailButton>
              <RailButton on={muscles} label={w.muscles} onClick={() => setMuscles((v) => !v)}>
                {LAYER.muscles}
              </RailButton>
              <RailButton on={path} label={ex && ex.load === "barbell" ? w.barPath : w.handPath} onClick={() => setPath((v) => !v)}>
                {LAYER.path}
              </RailButton>
            </div>
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
              <Glass
                label={w.view}
                value={view}
                options={VIEWS.map(([k, l]) => [k, l, l] as [View, string, React.ReactNode])}
                onPick={setView}
              />
            </div>
          </>
        )}
      </div>
      {controls && ex && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
          <ul className="contents">
            <li className="mr-0.5 font-mono text-[0.6875rem] uppercase tracking-wider text-muted">{w.works}</li>
            {ex.primary.map((m) => (
              <li key={m} className="rounded-full border border-[#ff5b3a]/60 bg-[#ff5b3a]/10 px-2.5 py-0.5 text-[0.8125rem] text-[#ffb3a3]">
                {labels[m] ?? m}
              </li>
            ))}
            {ex.secondary.map((m) => (
              <li key={m} className="rounded-full border border-line px-2.5 py-0.5 text-[0.8125rem] text-muted">
                {labels[m] ?? m}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const GLASS = "border border-line bg-bg/70 backdrop-blur-md";

function Glass<T extends string>({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: T;
  options: [T, string, React.ReactNode][];
  onPick: (v: T) => void;
}) {
  return (
    // pointer-events-auto: the view picker's row lets taps through to the figure around it, never on its buttons
    <div className={`pointer-events-auto inline-flex overflow-hidden rounded-xl ${GLASS}`} role="group" aria-label={label}>
      {options.map(([v, name, shown], i) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === value}
          aria-label={name}
          onClick={() => onPick(v)}
          className={`press grid min-h-11 min-w-11 place-items-center px-3 text-sm ${i ? "border-l border-line" : ""} ${v === value ? "bg-accent/20 text-accent" : "text-ink"}`}
        >
          {shown}
        </button>
      ))}
    </div>
  );
}

function RailButton({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`press grid h-11 w-11 place-items-center rounded-full ${GLASS} ${on ? "!border-accent text-accent" : "text-muted"}`}
    >
      {children}
    </button>
  );
}

const ICON = "h-5 w-5 fill-none stroke-current";
const SEX: Record<BodyKey, React.ReactNode> = {
  male: (
    <svg viewBox="0 0 24 24" className={ICON} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="10" cy="14" r="5" />
      <path d="M14 10l6-6M15 4h5v5" />
    </svg>
  ),
  female: (
    <svg viewBox="0 0 24 24" className={ICON} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="9" r="5" />
      <path d="M12 14v8M9 18h6" />
    </svg>
  ),
};
const LAYER = {
  skeleton: (
    <svg viewBox="0 0 24 24" className={ICON} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <g transform="rotate(-45 12 12)">
        <path d="M7.500 12h9" />
        <circle cx="5.500" cy="9.800" r="2.200" />
        <circle cx="5.500" cy="14.200" r="2.200" />
        <circle cx="18.500" cy="9.800" r="2.200" />
        <circle cx="18.500" cy="14.200" r="2.200" />
      </g>
    </svg>
  ),
  // A flexed arm: fist up, bicep bulging.
  muscles: (
    <svg viewBox="0 0 24 24" className={ICON} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10.2 8.5h2.2a2 2 0 000-4H9.4a2.4 2.4 0 00-2.3 1.8L4.5 16a2.5 2.5 0 002.4 3.2h8.1a4.5 4.5 0 004.5-4.5c0-2.6-2.1-4.6-4.7-4.6-2.3 0-4.4 1.3-5.3 3.4" />
      <path d="M10.2 8.5L9.1 15" />
    </svg>
  ),
  path: (
    <svg viewBox="0 0 24 24" className={ICON} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="7" cy="18.5" r="2" />
      <path d="M8.8 17.5C13.5 15.5 9.5 9.5 16.5 5.5" />
      <path d="M12 5.5h4.5V10" />
    </svg>
  ),
};
