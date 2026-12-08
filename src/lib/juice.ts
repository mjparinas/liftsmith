"use client";
// Haptics, sounds and confetti. Haptics go through Capacitor (@capacitor/haptics, the same calls on
// Android and iOS) when the native shell is there and fall back to navigator.vibrate. Sounds are
// synthesized (no audio files), as in Gradelings.
//
// The sound set (design pass, 2026-11-09): every sound is one voice, a soft glassy mallet (a sine with
// a quiet octave and a faint bell partial), and every note is from A major pentatonic, so any two
// sounds played together still sound like one app. Quiet sounds for small things, short rising phrases
// for progress, one longer phrase for the end of a workout.

type Cap = { isNativePlatform?: () => boolean; Plugins?: Record<string, Record<string, (a?: unknown) => Promise<unknown>>> };
const cap = (): Cap | undefined => (typeof window !== "undefined" ? (window as unknown as { Capacitor?: Cap }).Capacitor : undefined);

export function isNative(): boolean {
  return !!cap()?.isNativePlatform?.();
}

/**
 * The lifter's feel settings, mirrored here from the profile by the app shell so any component can
 * play a sound or buzz without reading the store. `calm` is Lean mode: no confetti or flourishes.
 */
export const feel = { sound: true, haptics: true, calm: false };

const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** True when motion flourishes should be skipped: the system setting or Lean mode. */
export const calm = () => feel.calm || reducedMotion();

/**
 * Lean mode (Settings): no confetti, no celebration sounds or pop-ups, for lifters who want the logger
 * and nothing else. Haptics and the rest-timer sounds stay, because they do a job. Same flag as
 * `feel.calm`; kept under this name for the celebration code.
 */
export const juice = {
  get lean() {
    return feel.calm;
  },
  set lean(v: boolean) {
    feel.calm = v;
  },
};

/**
 * The haptic vocabulary (juice pass, 2026-11-09): `select` a light tick for sliders, steppers, chips
 * and pickers; `tick` a light tap for buttons; `toggle` a medium thud for switches; `tap` medium for
 * Log set; `thud` heavy; `double` a crisp double tap; `success`, `warning` and `error` notifications;
 * `celebrate` a double tap then a success buzz for badges and other wins. Personal bests, level-ups, the end of a
 * workout and rare crates have richer patterns of their own (RICH_HAPTICS).
 */
export type HapticKind =
  "select" | "tick" | "toggle" | "tap" | "thud" | "double" | "success" | "warning" | "error" | "celebrate" | RichHaptic;

/**
 * The big moments have a pattern of their own on the phones (2026-12-05), played by the native RichHaptics plugin:
 * Core Haptics on iOS (RichHapticsPlugin in DelightPlugins.swift) and vibration primitives on Android
 * (RichHapticsPlugin.java). `pr` is a rise into a slam, `levelUp` three climbing taps and a swell, `finish` a long
 * swell that settles, `crate` a rattle and a pop. Each names the plain buzz it falls back to: on the web, on a phone
 * that can't play patterns, and in Lean mode, which keeps haptics but not flourishes.
 */
export const RICH_HAPTICS = { pr: "celebrate", levelUp: "celebrate", finish: "success", crate: "celebrate" } as const;
export type RichHaptic = keyof typeof RICH_HAPTICS;
const isRich = (kind: HapticKind): kind is RichHaptic => kind in RICH_HAPTICS;

type HapticsPlugin = Record<string, (a?: unknown) => Promise<unknown>>;

/**
 * How long a `select` session stays open after the last tick. Capacitor plays `selectionChanged` only
 * inside a session: iOS creates the generator in `selectionStart`, and Android drops the buzz until then.
 * A chip is one tick; a drag (the workout length slider) keeps the session so each step ticks, then it closes.
 */
const SELECT_HOLD_MS = 80;
let selectOpen = false;
let selectClose: ReturnType<typeof setTimeout> | null = null;

function selectTick(h: HapticsPlugin) {
  if (!selectOpen) {
    void h.selectionStart?.();
    selectOpen = true;
  }
  void h.selectionChanged?.();
  if (selectClose) clearTimeout(selectClose);
  selectClose = setTimeout(() => {
    selectOpen = false;
    selectClose = null;
    void h.selectionEnd?.();
  }, SELECT_HOLD_MS);
}

/** `force` buzzes even with Vibration off: the rest-over alert has its own setting (training.ts restAlertOf). */
export function haptic(kind: HapticKind, force = false) {
  if (!feel.haptics && !force) return;
  if (isRich(kind)) {
    const plain = RICH_HAPTICS[kind];
    const rich = cap()?.Plugins?.RichHaptics;
    if (!rich?.play || !isNative() || feel.calm) return haptic(plain, force);
    // The plugin answers { played: false } when the phone can't play patterns; then, or on any error, the plain buzz.
    rich.play({ pattern: kind }).then(
      (r) => {
        if (!(r as { played?: boolean } | undefined)?.played) haptic(plain, force);
      },
      () => haptic(plain, force),
    );
    return;
  }
  if (kind === "celebrate") {
    // A crisp double tap then a success buzz, for PRs, level-ups and badges.
    haptic("double", force);
    setTimeout(() => haptic("success", force), 220);
    return;
  }
  if (kind === "double" && isNative()) {
    haptic("tap", force);
    setTimeout(() => haptic("tap", force), 90);
    return;
  }
  const h = cap()?.Plugins?.Haptics;
  if (h && isNative()) {
    if (kind === "success") void h.notification?.({ type: "SUCCESS" });
    else if (kind === "warning") void h.notification?.({ type: "WARNING" });
    else if (kind === "error") void h.notification?.({ type: "ERROR" });
    else if (kind === "select") {
      if (h.selectionStart && h.selectionChanged) selectTick(h);
      else void h.impact?.({ style: "LIGHT" });
    } else void h.impact?.({ style: kind === "tick" ? "LIGHT" : kind === "tap" || kind === "toggle" ? "MEDIUM" : "HEAVY" });
    return;
  }
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    const p = {
      select: 5,
      tick: 8,
      toggle: 14,
      tap: 18,
      thud: [40, 60, 40],
      double: [22, 70, 22],
      success: [20, 40, 20, 40, 60],
      warning: [30, 50, 30],
      error: [40, 40, 40, 40, 40],
    }[kind];
    try {
      navigator.vibrate(p);
    } catch {}
  }
}

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
/** Suspends the AudioContext once UI sounds finish, so Android doesn't treat our chimes as music still playing. */
let idleAudio: ReturnType<typeof setTimeout> | undefined;

function quietSoon(untilSec: number) {
  if (!ctx) return;
  clearTimeout(idleAudio);
  // A short beat after the last note so Android's AudioPlaybackCallback sees silence (NowPlayingPlugin).
  idleAudio = setTimeout(
    () => {
      if (ctx?.state === "running") void ctx.suspend();
    },
    Math.max(0, untilSec * 1000) + 500,
  );
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") return null;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      // One gentle compressor and master level for every sound, so loudness stays even.
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 4;
      out = ctx.createGain();
      out.gain.value = 0.9;
      out.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** A major pentatonic, by name, so phrases read like music. */
export const NOTE = {
  A3: 220,
  E4: 329.63,
  Fs4: 369.99,
  A4: 440,
  B4: 493.88,
  Cs5: 554.37,
  E5: 659.25,
  Fs5: 739.99,
  A5: 880,
  B5: 987.77,
  Cs6: 1108.73,
  E6: 1318.51,
  Fs6: 1479.98,
  A6: 1760,
} as const;

/** One mallet note: start and length in seconds, level 0..1. */
export function mallet(freq: number, start = 0, dur = 0.18, level = 0.5) {
  const a = audio();
  if (!a || !out) return;
  const t = a.currentTime + start;
  const env = a.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(0.22 * level, t + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  env.connect(out);
  const partials: [number, number][] = [
    [1, 1],
    [2, 0.18],
    [3.01, 0.06],
  ];
  for (const [mult, amp] of partials) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = "sine";
    o.frequency.value = freq * mult;
    g.gain.value = amp;
    o.connect(g).connect(env);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  quietSoon(start + dur + 0.05);
}

const phrase = (notes: [number, number, number?, number?][]) => notes.forEach(([f, at, dur, lvl]) => mallet(f, at, dur, lvl));

export type TimerSound = "classic" | "chime" | "arcade" | "gong";

/** Celebration sounds go quiet in Lean mode; working sounds (log, rest) don't. */
const party = () => feel.sound && !feel.calm;

export const sound = {
  /** The rest-timer sound picked in Settings (unlocked from crates). Every theme stays in the same key. */
  theme: "classic" as TimerSound,
  /** Kept for older callers; mirrors feel.sound. */
  get enabled() {
    return feel.sound;
  },
  set enabled(v: boolean) {
    feel.sound = v;
  },
  /** Stepper and chip changes: barely there. */
  tick() {
    if (feel.sound) mallet(NOTE.E6, 0, 0.05, 0.18);
  },
  /** A switch turned on (a rising pair) or off (falling), quieter than a log. */
  toggle(on: boolean) {
    if (feel.sound)
      phrase(
        on
          ? [
              [NOTE.Cs6, 0, 0.06, 0.25],
              [NOTE.E6, 0.04, 0.09, 0.25],
            ]
          : [
              [NOTE.E6, 0, 0.06, 0.2],
              [NOTE.Cs6, 0.04, 0.09, 0.2],
            ],
      );
  },
  /** The breathing guide's cue at each step: a soft rising pair to breathe in, falling to breathe out, one note to hold. */
  breath(kind: "up" | "down" | "hold") {
    if (!feel.sound) return;
    if (kind === "hold") mallet(NOTE.A4, 0, 0.12, 0.16);
    else
      phrase(
        kind === "up"
          ? [
              [NOTE.Cs5, 0, 0.1, 0.16],
              [NOTE.E5, 0.08, 0.16, 0.16],
            ]
          : [
              [NOTE.E5, 0, 0.1, 0.16],
              [NOTE.Cs5, 0.08, 0.16, 0.16],
            ],
      );
  },
  /** A page of the Forged year story turning: a soft falling pair, quieter than a pop. */
  page() {
    if (feel.sound)
      phrase([
        [NOTE.E5, 0, 0.05, 0.16],
        [NOTE.A4, 0.035, 0.09, 0.14],
      ]);
  },
  /** A big number counting up (Forged): a quick quiet run climbing the scale while the digits roll. */
  count() {
    if (!party()) return;
    [NOTE.A4, NOTE.B4, NOTE.Cs5, NOTE.E5, NOTE.Fs5, NOTE.A5, NOTE.B5, NOTE.Cs6, NOTE.E6].forEach((f, i) =>
      mallet(f, 0.15 + i * 0.11, i === 8 ? 0.3 : 0.07, i === 8 ? 0.4 : 0.16 + i * 0.015),
    );
  },
  /** A drum roll before a reveal (Forged's persona): low notes speeding up and getting louder. */
  drum() {
    if (!party()) return;
    let at = 0;
    for (let i = 0; i < 16; i++) {
      mallet(i % 2 ? NOTE.A3 : NOTE.E4, at, 0.07, 0.2 + i * 0.02);
      at += 0.1 - i * 0.003;
    }
  },
  /**
   * A room clapping (Forged's persona reveal and joining the New Year challenge; Melvin, 2026-12-07: "celebration or
   * clapping sounds"). The one sound that isn't the mallet: many short bursts of filtered noise, swelling in and
   * trailing off, made on the device like the rest (nothing to download).
   */
  applause(secs = 2.6) {
    if (!party()) return;
    const a = audio();
    if (!a || !out) return;
    const len = Math.floor(a.sampleRate * 0.03);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const t0 = a.currentTime + 0.05;
    const claps = Math.floor(secs * 40);
    for (let i = 0; i < claps; i++) {
      const at = Math.random() * secs;
      const swell = Math.min(1, at / 0.3) * Math.min(1, (secs - at) / (secs * 0.55));
      const src = a.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = 0.8 + Math.random() * 0.6;
      const band = a.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 1100 + Math.random() * 1500;
      band.Q.value = 0.9;
      const g = a.createGain();
      g.gain.value = 0.2 * swell * (0.5 + Math.random() * 0.5);
      src.connect(band).connect(g).connect(out);
      src.start(t0 + at);
    }
    quietSoon(0.05 + secs + 0.2);
  },
  /** A small pop: a sheet opening, a card flipping, a crate lid. */
  pop() {
    if (feel.sound) mallet(NOTE.A5, 0, 0.07, 0.3);
  },
  /** A chat message came in (coach chat): a soft rising pair, a fourth apart, quieter than Log set. */
  message() {
    if (feel.sound)
      phrase([
        [NOTE.E5, 0, 0.1, 0.32],
        [NOTE.A5, 0.07, 0.18, 0.32],
      ]);
  },
  /** Something didn't work (a failed send, a value out of range): low and soft, never harsh. */
  error() {
    if (feel.sound)
      phrase([
        [NOTE.B4, 0, 0.12, 0.4],
        [NOTE.Fs4, 0.09, 0.22, 0.4],
      ]);
  },
  /** A goal or quest ticked off: a bright three-note run. */
  done() {
    if (feel.sound)
      phrase([
        [NOTE.E5, 0, 0.1, 0.4],
        [NOTE.A5, 0.05, 0.1, 0.45],
        [NOTE.E6, 0.1, 0.22, 0.5],
      ]);
  },
  /** A set logged: a quick rising pair. */
  log() {
    if (feel.sound)
      phrase([
        [NOTE.A5, 0, 0.12, 0.55],
        [NOTE.E6, 0.06, 0.2, 0.5],
      ]);
  },
  /** An exercise swapped. */
  swap() {
    if (feel.sound)
      phrase([
        [NOTE.Fs5, 0, 0.1, 0.4],
        [NOTE.B5, 0.05, 0.14, 0.4],
      ]);
  },
  /** Workout started. */
  start() {
    if (feel.sound)
      phrase([
        [NOTE.A4, 0, 0.16, 0.45],
        [NOTE.Cs5, 0.07, 0.16, 0.45],
        [NOTE.E5, 0.14, 0.18, 0.5],
        [NOTE.A5, 0.21, 0.32, 0.55],
      ]);
  },
  /** The last three seconds of rest. */
  countdown(on = feel.sound) {
    if (on) mallet(NOTE.E5, 0, 0.09, 0.4);
  },
  /**
   * The tempo coach (a lab, `labTempo`): one beat a second. A new phase gets its own shape, so it can
   * be told apart without looking: a falling pair to lower, one middle note to hold, a rising pair to
   * lift; the lead-in is the rest countdown's tick. Each further second in a phase is a quiet tick at
   * that phase's pitch, so the count stays steady without crowding the room.
   */
  tempo(phase: "lead" | "down" | "hold" | "up", start: boolean) {
    if (!feel.sound) return;
    if (phase === "lead") mallet(NOTE.E5, 0, 0.09, 0.35);
    else if (!start) mallet(phase === "down" ? NOTE.E5 : phase === "hold" ? NOTE.A4 : NOTE.A5, 0, 0.07, 0.22);
    else if (phase === "down")
      phrase([
        [NOTE.A5, 0, 0.1, 0.5],
        [NOTE.E5, 0.08, 0.18, 0.5],
      ]);
    else if (phase === "hold") mallet(NOTE.A4, 0, 0.24, 0.5);
    else
      phrase([
        [NOTE.E5, 0, 0.1, 0.55],
        [NOTE.A5, 0.07, 0.2, 0.6],
      ]);
  },
  /** Rest is over: a clear phrase that cuts through gym music, in the chosen timer sound. */
  restEnd(on = feel.sound) {
    if (!on) return;
    const t = this.theme;
    if (t === "chime")
      phrase([
        [NOTE.E5, 0, 0.7, 0.7],
        [NOTE.A5, 0.18, 0.7, 0.7],
        [NOTE.Cs6, 0.36, 0.9, 0.8],
      ]);
    else if (t === "arcade")
      phrase([NOTE.A5, NOTE.B5, NOTE.Cs6, NOTE.E6, NOTE.A6].map((f, i) => [f, i * 0.07, 0.1, 0.7] as [number, number, number, number]));
    else if (t === "gong")
      phrase([
        [NOTE.A3, 0, 1.8, 1],
        [NOTE.E4, 0.01, 1.4, 0.4],
        [NOTE.A4, 0.02, 1.1, 0.25],
      ]);
    else
      phrase([
        [NOTE.A5, 0, 0.22, 0.8],
        [NOTE.Cs6, 0.12, 0.22, 0.8],
        [NOTE.E6, 0.24, 0.5, 0.9],
      ]);
  },
  /** A preview of a timer sound, for the picker. */
  preview(t: TimerSound) {
    const was = this.theme;
    const on = feel.sound;
    this.theme = t;
    feel.sound = true;
    this.restEnd();
    this.theme = was;
    feel.sound = on;
  },
  /** A step back (discard, undo). */
  back() {
    if (feel.sound)
      phrase([
        [NOTE.E5, 0, 0.12, 0.35],
        [NOTE.B4, 0.07, 0.18, 0.35],
      ]);
  },
  /** End of a workout and other big moments. */
  fanfare() {
    if (!party()) return;
    phrase([
      [NOTE.A4, 0, 0.3, 0.5],
      [NOTE.Cs5, 0.09, 0.3, 0.5],
      [NOTE.E5, 0.18, 0.3, 0.55],
      [NOTE.A5, 0.27, 0.45, 0.6],
      [NOTE.Cs6, 0.42, 0.5, 0.45],
      [NOTE.E6, 0.42, 0.7, 0.4],
      [NOTE.A6, 0.5, 0.8, 0.25],
    ]);
  },
  /**
   * A milestone (the first workout, workout 10, 25, 50…, a plate club or a body-weight lift): open fifths climbing to
   * a held octave, slower and wider than the PR run, so it reads as its own moment. Same voice and key as the rest.
   */
  milestone() {
    if (party())
      phrase([
        [NOTE.A4, 0, 0.3, 0.5],
        [NOTE.E5, 0.11, 0.3, 0.5],
        [NOTE.A5, 0.22, 0.3, 0.55],
        [NOTE.B5, 0.33, 0.22, 0.5],
        [NOTE.Cs6, 0.42, 0.3, 0.55],
        [NOTE.E6, 0.54, 0.9, 0.5],
        [NOTE.A6, 0.54, 1.1, 0.3],
      ]);
  },
  /** A new personal record: a rising run with a final sparkle. */
  pr() {
    if (party())
      phrase([
        [NOTE.E5, 0, 0.2, 0.55],
        [NOTE.A5, 0.07, 0.2, 0.55],
        [NOTE.Cs6, 0.14, 0.2, 0.55],
        [NOTE.E6, 0.21, 0.35, 0.6],
        [NOTE.A6, 0.34, 0.6, 0.35],
      ]);
  },
  /** A badge unlocked. */
  badge() {
    if (party())
      phrase([
        [NOTE.B5, 0, 0.14, 0.5],
        [NOTE.E6, 0.1, 0.4, 0.55],
      ]);
  },
  /** Level up: a bigger fanfare. */
  levelUp() {
    if (party())
      phrase(
        [NOTE.A4, NOTE.Cs5, NOTE.E5, NOTE.A5, NOTE.E5, NOTE.A5, NOTE.Cs6, NOTE.E6].map(
          (f, i) => [f, i * 0.08, i === 7 ? 0.7 : 0.28, 0.5] as [number, number, number, number],
        ),
      );
  },
  /** A crate opening: a soft roll, then a reveal (higher for a rare find). */
  crate(rare: boolean) {
    if (!party()) return;
    for (let i = 0; i < 6; i++) mallet(NOTE.E4, i * 0.06, 0.06, 0.3);
    phrase([
      [NOTE.E5, 0.4, 0.3, 0.55],
      [NOTE.A5, 0.48, 0.3, 0.55],
      [rare ? NOTE.E6 : NOTE.Cs6, 0.56, 0.6, 0.6],
    ]);
  },
};

/** The confetti palette follows the design tokens. */
export const CONFETTI = ["#4c8dff", "#8b7bff", "#38d6e8", "#34d399", "#f2c14e", "#ff8a3d", "#ffffff"];

type Cannon = (o: import("canvas-confetti").Options) => unknown;
let cannon: Promise<Cannon> | null = null;
/**
 * One cannon for the app, drawing on the page itself (`useWorker: false`). The library's default hands its canvas to
 * a worker as an OffscreenCanvas, and on Android's WebView that, next to the workout's WebGL figure, could take the
 * graphics process down on a personal best: a white screen and a figure that kept reloading (2026-12-05).
 */
export function confettiCannon(): Promise<Cannon> {
  // Tests mock the library as a bare function; the default cannon stands in there.
  const made: Promise<Cannon> =
    cannon ??
    import("canvas-confetti").then((m): Cannon =>
      typeof m.default.create === "function" ? m.default.create(undefined, { resize: true, useWorker: false }) : m.default,
    );
  cannon = made;
  return made;
}

export async function confetti(big = false) {
  if (calm()) return;
  const c = await confettiCannon();
  const colors = CONFETTI;
  void c({ particleCount: big ? 160 : 70, spread: big ? 100 : 70, origin: { y: 0.7 }, colors, disableForReducedMotion: true });
  if (big) setTimeout(() => void c({ particleCount: 90, angle: 60, spread: 70, origin: { x: 0 }, colors }), 220);
  if (big) setTimeout(() => void c({ particleCount: 90, angle: 120, spread: 70, origin: { x: 1 }, colors }), 360);
}

/**
 * Keeps the screen on during a workout, a stretching routine or a timed tool. The phone drops the lock itself
 * when the app is hidden (it never keeps a backgrounded screen on); the screen asks again on return, so `lock`
 * is cleared then. In the Android and iOS apps the native ScreenAwake plugin does it (the window's
 * keep-screen-on flag, the idle timer), because the browser's Screen Wake Lock isn't in every WebView.
 */
type Lock = { release(): Promise<void>; addEventListener?(type: "release", cb: () => void): void };
let lock: Lock | null = null;
export async function keepAwake(on: boolean) {
  const awake = isNative() ? cap()?.Plugins?.ScreenAwake : undefined;
  if (awake?.set) {
    try {
      await awake.set({ on });
      return;
    } catch {}
  }
  try {
    const nav = navigator as Navigator & { wakeLock?: { request(t: "screen"): Promise<Lock> } };
    if (on && !lock && nav.wakeLock) {
      const l = await nav.wakeLock.request("screen");
      lock = l;
      l.addEventListener?.("release", () => {
        if (lock === l) lock = null;
      });
    }
    if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch {}
}

/** Applies a crate accent colour to the whole app. */
/** On a light screen a bright accent is darkened so text in it keeps its contrast. */
export function applyAccent(hex: string | undefined, light = false) {
  if (typeof document === "undefined") return;
  if (hex) document.documentElement.style.setProperty("--color-accent", light ? `color-mix(in srgb, ${hex} 70%, #000)` : hex);
  else document.documentElement.style.removeProperty("--color-accent");
}

/** Something went wrong: an error buzz and the soft error sound, together, so failures feel the same everywhere. */
export function oops() {
  haptic("error");
  sound.error();
}
