import { bellKey, loadingKey } from "@/lib/demo/barPlates";
import { DANCE_ID, danceMotion } from "@/lib/demo/dance";
import {
  boneFrame,
  bounds,
  evalPart,
  jointsAt,
  PARTS,
  partWeights,
  placement,
  placeVec,
  REGIONS,
  SKEL_MAX,
  skeletonSegments,
  type Part,
  type Placement,
} from "@/lib/demo/mesh";
import { motionFor, targetsFor, type Motion } from "@/lib/demo/motions";
import {
  add,
  BODIES,
  clamp,
  cycleLength,
  interp,
  lerpV,
  mul,
  sample,
  type Body,
  type BodyKey,
  type Joints,
  type Vec,
} from "@/lib/demo/rig";
import { stretchMotion } from "@/lib/demo/stretchMotions";
import type { Loading } from "@/lib/plates";
import type { Muscle, Unit } from "@/lib/types";

import type { DemoSkin } from "./colours";

// The demo loop for the WebGL scene: time, reps, the camera, drag to
// rotate, and the mesh buffers. Scenes only draw what this hands them.

export type View = "orbit" | "front" | "back" | "three" | "side";
export type { DemoSkin };
export const VIEW_YAW: Record<Exclude<View, "orbit">, number> = { side: 0, three: 50, front: 90, back: -90 };

export interface DemoSettings {
  exerciseId: string | null;
  body: BodyKey;
  /** A reshaped figure (bodyShape.ts) used instead of the average one for `body`. */
  shape?: Body;
  view: View;
  skeleton: boolean;
  muscles: boolean;
  path: boolean;
  /**
   * Surface style: translucent flesh over the hologram wire (`hybrid`, the default), opaque lit skin
   * (`matte`), or the cyan hologram (`holo`).
   */
  skin?: DemoSkin;
  speed: number;
  playing: boolean;
  /** Play this many reps, then hold the last frame. */
  reps?: number;
  highlight?: Partial<Record<Muscle, number>>;
  /** Live heart rate from a connected monitor; the figure's heart beats at this rate. */
  bpm?: number | null;
  /** Frames per second cap (30 for the small inline demo). */
  fps: number;
  /** Cap on device pixels per CSS pixel; 2 when left out (the public site uses 1.5). */
  maxDpr?: number;
  /**
   * Paint muscles in their own colours (the recovery map) instead of the ember target glow. Hex colours;
   * `hatch` (0..1) lights the cross lines on a muscle so its state doesn't rest on colour alone, and
   * `selected` brightens those muscles and dims the rest.
   */
  paint?: Partial<Record<Muscle, string>> | null;
  hatch?: Partial<Record<Muscle, number>> | null;
  selected?: readonly Muscle[] | null;
  /**
   * The lifter tapped the `selected` muscle: it glows solid and swells, its skin lights up in its colour, and
   * every other muscle and the rest of the skin fade to dim grey, so even a small muscle is obvious.
   */
  picked?: boolean;
  /** Lean mode or reduced motion: camera turns snap instead of easing. */
  calm?: boolean;
  /**
   * Follow the lifter: read every frame, it returns how far through the rep they are (0 the start
   * position, 1 the far end), or null to fall back to the demo's own timing. Used by camera rep counting.
   */
  follow?: (() => number | null) | null;
  /** Tilts the whole figure sideways, in degrees (positive to its right), on top of a motion's own roll. */
  lean?: number;
  /**
   * Real plates for the bar on the figure (from `loadBar` on the workout). Without it the bar keeps
   * its fixed decorative discs. Landmine moves use `oneEnd` for rings on the pole sleeve.
   */
  loading?: Loading | null;
  /** Gym unit for plate sizes when `loading` is set, and for dumbbell stamps. */
  unit?: Unit | null;
  /**
   * One dumbbell's weight in the gym unit (workout screen). Sizes the hex heads and the white stamp.
   * Without it, decorative demos use a sample 20 lb / 10 kg.
   */
  bellWeight?: number | null;
}

export interface Camera {
  yaw: number;
  pitch: number;
  target: Vec;
  distance: number;
  aspect: number;
}

/** `which` is each vertex's muscle (index into REGIONS, -1 for none), filled when muscles are painted. */
export interface MeshBuf {
  P: Part;
  pos: Float32Array;
  meta: Float32Array;
  weights: Float32Array;
  which: Int8Array;
}

/** Empty buffers for every body part, filled by evalPart and partWeights. */
export const newMeshes = (): MeshBuf[] =>
  PARTS.map((P) => ({
    P,
    pos: new Float32Array(P.NT * P.M * 3),
    meta: new Float32Array(P.NT * P.M * 2),
    weights: new Float32Array(P.NT * P.M),
    which: new Int8Array(P.NT * P.M),
  }));

export interface Frame {
  J: Joints;
  /** Pose progress through the rep (0 start, 1 the far end); drives weight-stack rise. */
  d: number;
  effort: number;
  cam: Camera;
  s: DemoSettings;
  motion: Motion;
  body: Body;
  place: Placement;
  roll: number;
  /** Turn about the vertical axis, in degrees (a jump with a half turn). */
  yaw: number;
  meshes: MeshBuf[];
  skel: { arr: Float32Array; count: number };
  /** Set when the exercise, body or highlight changed since the last frame. */
  changed: boolean;
  path: Vec[];
  /** The heart, in the figure's frame, and how far into a beat it is (0 rest, 1 peak). Null without live heart rate. */
  heart: { at: Vec; beat: number } | null;
}

export interface Scene {
  resize(w: number, h: number, dpr: number): void;
  draw(f: Frame): void;
  dispose(): void;
}

export interface Loop {
  update(s: Partial<DemoSettings>): void;
  dispose(): void;
}

/** Degrees the figure turns for each CSS pixel dragged: about 300° across the canvas, so a small figure isn't stiff. */
export function turnPerPx(width: number): number {
  return clamp(300 / (width || 300), 0.35, 1);
}
/** The drag's speed in degrees a second, smoothed over the last few moves so one jittery event doesn't set the fling. */
export function flingSpeed(v: number, deg: number, ms: number): number {
  if (ms <= 0) return v;
  const now = (deg * 1000) / ms;
  const w = Math.min(1, ms / 50);
  return v + (now - v) * w;
}
/** The spin left when the finger lifts: none if it stopped moving first (held still 80 ms), capped at two turns a second. */
export function releaseSpin(v: number, msSinceMove: number): number {
  if (msSinceMove > 80 || Math.abs(v) < 30) return 0;
  return clamp(v, -720, 720);
}
/** Friction on a fling: it loses most of its speed in about a second, and stops below 6° a second. */
export function decaySpin(v: number, dt: number): number {
  const next = v * Math.exp(-dt * 3.2);
  return Math.abs(next) < 6 ? 0 : next;
}

export function startLoop(
  canvas: HTMLCanvasElement,
  scene: Scene,
  initial: DemoSettings,
  onPhase?: (label: string) => void,
  onDone?: () => void,
  onPick?: (m: Muscle | null) => void,
): Loop {
  let s = { ...initial };
  const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) s.playing = false;
  const meshes = newMeshes();
  const skel = { arr: new Float32Array(SKEL_MAX * 6), count: 0 };
  let motion: Motion,
    body: Body,
    place: Placement,
    frameBox: ReturnType<typeof bounds>,
    path: Vec[] = [];
  let changed = true;
  let t = reduced ? 1.8 : 0;
  let yaw = s.view === "orbit" ? 50 : VIEW_YAW[s.view],
    yawTarget = yaw,
    pitch = 10;
  // A drag turns the figure 1:1 under the finger; letting go with speed flings it on, slowing down (inertia).
  let drag: { x: number; y: number; yaw: number; pitch: number; id: number; lx: number; lt: number; v: number } | null = null;
  let spin = 0; // degrees a second left over from a fling
  let visible = true,
    raf = 0,
    last = 0,
    lastDraw = 0,
    done = false,
    beat = 0;
  let followD = 0;

  const setup = () => {
    motion = s.exerciseId === DANCE_ID ? danceMotion() : (stretchMotion(s.exerciseId) ?? motionFor(s.exerciseId));
    body = s.shape ?? BODIES[s.body];
    place = placement(motion, body);
    frameBox = bounds(motion, body, place);
    const J0 = jointsAt(motion, body, 0);
    const targets = s.paint ? Object.fromEntries(Object.keys(s.paint).map((k) => [k, 1])) : targetsFor(s.exerciseId, s.highlight);
    for (const m of meshes) {
      evalPart(m.P, J0, body, m.pos, m.meta);
      partWeights(m.P, m.meta, targets, m.weights, m.which);
    }
    path = [];
    for (let i = 0; i <= 40; i++) {
      const J = jointsAt(motion, body, i / 40);
      const p = J.bar ?? (motion.hold === "R" ? J.handR : ([(J.handL[0] + J.handR[0]) / 2, (J.handL[1] + J.handR[1]) / 2, 0] as Vec));
      path.push(p);
    }
    changed = true;
    done = false;
  };
  setup();

  let down: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => {
    if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    spin = 0;
    drag = { x: e.clientX, y: e.clientY, yaw: yawTarget, pitch, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, v: 0 };
    down = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const k = turnPerPx(canvas.clientWidth);
    yawTarget = drag.yaw - (e.clientX - drag.x) * k;
    yaw = yawTarget;
    pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.2, -5, 35);
    drag.v = flingSpeed(drag.v, -(e.clientX - drag.lx) * k, e.timeStamp - drag.lt);
    drag.lx = e.clientX;
    drag.lt = e.timeStamp;
    kick();
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    // The page scrolling took over (a mostly vertical swipe): the few degrees turned before it did go back.
    if (e.type === "pointercancel") {
      yawTarget = drag.yaw;
      pitch = drag.pitch;
    }
    // A fling carries on only from a real release that was still moving; a scroll taking over (pointercancel) stops it.
    spin = e.type === "pointerup" && !s.calm && !reduced ? releaseSpin(drag.v, e.timeStamp - drag.lt) : 0;
    drag = null;
    // a tap (not a drag) picks the muscle under the finger
    if (onPick && down && e.type === "pointerup" && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) {
      const r = canvas.getBoundingClientRect();
      onPick(pick(e.clientX - r.left, e.clientY - r.top));
    }
    down = null;
    kick();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("lostpointercapture", onUp);

  let size = [0, 0];
  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((es) => {
          visible = es.some((e) => e.isIntersecting);
          kick();
        })
      : null;
  io?.observe(canvas);
  const onVis = () => kick();
  document.addEventListener("visibilitychange", onVis);

  function frame(now: number) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, Math.max(0, (now - (last || now)) / 1000));
    last = now;
    // With reduced motion the heart is drawn but doesn't beat, so a heart rate alone never keeps the figure moving.
    if (s.bpm && !reduced) beat = advanceBeat(beat, dt, s.bpm);
    const cyc = cycleLength(motion.phases);
    if (s.playing && !done) {
      t += dt * s.speed;
      if (s.reps && t >= cyc * s.reps) {
        t = cyc * s.reps - 1e-3;
        done = true;
        onDone?.();
      }
    }
    if (spin && !drag) {
      yawTarget += spin * dt;
      yaw = yawTarget;
      spin = decaySpin(spin, dt);
    }
    if (s.view === "orbit" && !drag && !spin && s.playing) yawTarget += dt * 18;
    yaw = s.calm ? yawTarget : yaw + (yawTarget - yaw) * Math.min(1, dt * 5);
    const target = s.follow?.() ?? null;
    if (target !== null) followD += (clamp(target, 0, 1) - followD) * Math.min(1, dt * 14);
    // While the camera turns (a drag, a fling, easing to a view) every frame is drawn, whatever the fps cap,
    // so the figure keeps up with the finger; the cap only paces the motion playing on its own.
    const turning = !!drag || spin !== 0 || Math.abs(yawTarget - yaw) > 0.05;
    const animating = !!s.follow || (s.playing && !done) || (!!s.bpm && !reduced) || turning || (s.view === "orbit" && s.playing);
    if (changed || turning || now - lastDraw >= 1000 / s.fps - 4) {
      lastDraw = now;
      const r = canvas.getBoundingClientRect();
      if (r.width !== size[0] || r.height !== size[1]) {
        size = [r.width, r.height];
        scene.resize(r.width, r.height, Math.min(s.maxDpr ?? 2, window.devicePixelRatio || 1));
      }
      const smp = target !== null ? { d: followD, label: "", effort: 0.4 + 0.6 * followD } : sample(motion.phases, t);
      const J = jointsAt(motion, body, smp.d);
      for (const m of meshes) {
        if (m.P.kind === "hair" && !body.hair) continue;
        evalPart(m.P, J, body, m.pos);
      }
      skel.count = s.skeleton ? skeletonSegments(J, body, skel.arr) : 0;
      const aspect = size[1] ? size[0] / size[1] : 1;
      const distance = (frameBox.size * 2.45) / Math.min(1, aspect * 1.15);
      lastCam = { yaw, pitch, target: frameBox.centre, distance, aspect };
      const roll = place.roll(smp.d) + (s.lean ?? 0);
      lastRoll = roll;
      lastTurn = place.yaw(smp.d);
      scene.draw({
        J,
        d: smp.d,
        effort: smp.effort,
        cam: { yaw, pitch, target: frameBox.centre, distance, aspect },
        s,
        motion,
        body,
        place,
        roll,
        yaw: lastTurn,
        meshes,
        skel,
        changed,
        path,
        heart: s.bpm ? { at: heartAt(J, body), beat: heartPulse(beat) } : null,
      });
      changed = false;
      onPhase?.(smp.label);
    }
    if (animating) raf = requestAnimationFrame(frame);
  }
  let lastCam: Camera | null = null,
    lastRoll = 0,
    lastTurn = 0;
  /** The painted muscle nearest the camera under a point on the canvas, or null. */
  function pick(x: number, y: number): Muscle | null {
    if (!lastCam || !size[0]) return null;
    const pr = projector(lastCam, size[0], size[1]);
    const R2 = 22 * 22;
    const hits: { z: number; d: number; m: number; w: number }[] = [];
    let zMin = Infinity;
    for (const m of meshes) {
      if (m.P.kind === "hair" && !body.hair) continue;
      for (let k = 0; k < m.P.NT * m.P.M; k++) {
        const [sx, sy, z] = pr(placeVec([m.pos[k * 3], m.pos[k * 3 + 1], m.pos[k * 3 + 2]], lastRoll, place.lift, place.shiftZ, lastTurn));
        const d = (sx - x) ** 2 + (sy - y) ** 2;
        if (d > R2) continue;
        zMin = Math.min(zMin, z);
        hits.push({ z, d, m: m.which[k], w: m.weights[k] });
      }
    }
    // only the surface facing the camera counts, so a tap on the chest never picks the back
    let best: { d: number; m: number } | null = null;
    for (const h of hits) if (h.m >= 0 && h.w > 0.3 && h.z < zMin + 0.07 && (!best || h.d < best.d)) best = h;
    return best ? REGIONS[best.m].id : null;
  }
  function kick() {
    if (!raf && visible && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  kick();

  return {
    update(p) {
      const prev = s;
      s = { ...s, ...p };
      if (reduced) s.playing = false;
      const differs = (k: keyof DemoSettings) => k in p && p[k] !== prev[k];
      // Plates are compared by stack, not object identity: the workout passes a fresh `loadBar` result on
      // every React render (heart rate, rest clock), and rebuilding props from that made the figure flicker.
      const loadChanged =
        loadingKey(s.loading, s.unit) !== loadingKey(prev.loading, prev.unit) ||
        bellKey(s.bellWeight, s.unit) !== bellKey(prev.bellWeight, prev.unit);
      const rebuild = differs("exerciseId") || differs("body") || differs("shape") || differs("highlight") || differs("paint");
      if (differs("exerciseId")) t = reduced ? 1.8 : 0;
      if (rebuild) setup();
      // A new pixel ratio cap (battery saver) redraws at the new resolution.
      if (differs("maxDpr")) size = [0, 0];
      if (differs("reps")) {
        t = 0;
        done = false;
      }
      if (differs("view")) {
        if (s.view !== "orbit") {
          let target = VIEW_YAW[s.view];
          while (target - yawTarget > 180) target -= 360;
          while (yawTarget - target > 180) target += 360;
          yawTarget = target;
        }
        pitch = s.view === "orbit" ? 10 : 6;
      }
      // Heart rate, play/pause, lean and follow only need the loop kicked; marking every update as a
      // geometry change disposed and rebuilt the bar and props each time (visible flicker after a hard set).
      if (
        rebuild ||
        loadChanged ||
        differs("muscles") ||
        differs("skeleton") ||
        differs("path") ||
        differs("view") ||
        differs("selected") ||
        differs("hatch") ||
        differs("maxDpr") ||
        differs("skin")
      ) {
        changed = true;
      }
      kick();
    },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("lostpointercapture", onUp);
      scene.dispose();
    },
  };
}

/** Projects a world point to canvas pixels plus depth, with the same camera both scenes use (32° field of view). */
export function projector(cam: Camera, W: number, H: number) {
  const yr = (cam.yaw * Math.PI) / 180,
    pr = (cam.pitch * Math.PI) / 180,
    t = cam.target;
  const eye: Vec = [
    t[0] + Math.sin(yr) * Math.cos(pr) * cam.distance,
    t[1] + Math.sin(pr) * cam.distance,
    t[2] + Math.cos(yr) * Math.cos(pr) * cam.distance,
  ];
  const n = (a: Vec): Vec => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const fw = n([t[0] - eye[0], t[1] - eye[1], t[2] - eye[2]]);
  const right = n([-fw[2], 0, fw[0]]); // fw × world up
  const up: Vec = [right[1] * fw[2] - right[2] * fw[1], right[2] * fw[0] - right[0] * fw[2], right[0] * fw[1] - right[1] * fw[0]];
  const focal = H / 2 / Math.tan((16 * Math.PI) / 180);
  return (p: Vec): [number, number, number] => {
    const v: Vec = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]];
    const z = Math.max(0.1, v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2]);
    return [
      W / 2 + ((v[0] * right[0] + v[1] * right[1] + v[2] * right[2]) * focal) / z,
      H / 2 - ((v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) * focal) / z,
      z,
    ];
  };
}

/** Where the heart sits: upper chest, a little to the lifter's left. */
export function heartAt(J: Joints, B: Body): Vec {
  const F = boneFrame(J.hipC, J.shC, "torso", 1);
  const t = 0.74;
  return add(add(lerpV(J.hipC, J.shC, t), mul(F.f, interp(B.torsoSide, t, 1) * 0.5)), mul(F.o, -0.05));
}

/**
 * Moves the heart through its beat: `dt` seconds at `bpm`, from `phase` (0 to 1, one heartbeat).
 * The phase is carried from frame to frame rather than worked out from the clock, so when the live
 * heart rate changes the heart simply speeds up or slows down from where it is, with no skipped or
 * doubled beat.
 */
export function advanceBeat(phase: number, dt: number, bpm: number): number {
  return (phase + (dt * bpm) / 60) % 1;
}

/** A lub-dub pulse at `bpm`, `seconds` in: a strong beat, then a softer one, then rest. */
export function heartBeat(seconds: number, bpm: number): number {
  return heartPulse(((seconds * bpm) / 60) % 1);
}

/** The lub-dub shape at a point in one heartbeat (`ph`, 0 to 1): 1 at the strong beat, 0 at rest. */
export function heartPulse(ph: number): number {
  const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
  return Math.min(1, Math.max(g(ph, 0.04, 0.05), 0.6 * g(ph, 0.3, 0.05), g(ph, 1.04, 0.05)));
}
