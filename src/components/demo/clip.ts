"use client";

import { loadFigure, perform } from "@/lib/demo/figure";
import type { Moment } from "@/lib/demo/figure/natural";
import { SKEL_MAX } from "@/lib/demo/mesh";
import { targetsFor } from "@/lib/demo/motions";
import { BODIES, type BodyKey } from "@/lib/demo/rig";

import { VIEW_YAW, type DemoSettings, type Scene } from "./engine";
import { newMeshes, poseMeshes } from "./figureMesh";
import { detectMode } from "./LiftDemoCore";
import { stillPoint } from "./still";

// The hologram as a sequence of frames, for the Pinterest clips (scripts/pins.mjs, docs/decisions/pinterest.md). The
// same mesh, camera and scenes as the live demo and the share-card still (still.ts), but kept open so each frame of the
// clip is one draw: the rep plays at its own pace and the camera sweeps gently around the three-quarter view. The frame
// box is the whole rep's, so the figure never jumps or rescales between frames.

export interface FigureClip {
  /** Seconds one rep takes at normal speed. */
  rep: number;
  /** Draws the figure `t` seconds in, the camera `turn` degrees off the three-quarter view, onto `out`. */
  draw(t: number, turn: number, out: HTMLCanvasElement): void;
  /** Draws the figure caught mid-rep (the still's moment) onto `out`. */
  still(out: HTMLCanvasElement): void;
  dispose(): void;
}

export async function figureClip(o: {
  exerciseId: string;
  body: BodyKey;
  width: number;
  height: number;
  /** How much closer than the live demo's camera (which leaves room for the floor rings). */
  zoom?: number;
}): Promise<FigureClip | null> {
  const mode = detectMode();
  if (mode !== "3d") return null;
  const [{ createScene3D }, figure] = await Promise.all([import("./scene3d"), loadFigure(o.body)]);
  const canvas = document.createElement("canvas");
  const scene: Scene = createScene3D(canvas);
  const p = perform(o.exerciseId, BODIES[o.body], figure);
  const { motion, body, place, box } = p;
  const meshes = newMeshes(p, targetsFor(o.exerciseId));
  const s: DemoSettings = {
    exerciseId: o.exerciseId,
    body: o.body,
    view: "three",
    skeleton: false,
    muscles: true,
    path: false,
    speed: 1,
    playing: true,
    fps: 30,
    highlight: undefined,
  };
  const aspect = o.width / o.height;
  scene.resize(o.width, o.height, 1);
  const skel = { arr: new Float32Array(SKEL_MAX * 6), count: 0 };
  const path = Array.from({ length: 41 }, () => box.centre);

  let first = true;
  const paint = (at: Moment, effort: number, turn: number, out: HTMLCanvasElement) => {
    const { J, d } = at;
    poseMeshes(p, at, meshes);
    scene.draw({
      J,
      d,
      effort,
      cam: {
        yaw: VIEW_YAW.three + turn,
        pitch: 8,
        target: box.centre,
        distance: (box.size * 2.45) / Math.min(1, aspect * 1.15) / (o.zoom ?? 1),
        aspect,
      },
      s,
      motion,
      body,
      place,
      roll: place.roll(d),
      yaw: place.yaw(d),
      meshes,
      skel,
      changed: first,
      path,
      heart: null,
    });
    first = false;
    // Copy straight away: a WebGL canvas may be cleared once the frame is handed to the screen.
    out.width = canvas.width;
    out.height = canvas.height;
    const c = out.getContext("2d");
    c?.clearRect(0, 0, out.width, out.height);
    c?.drawImage(canvas, 0, 0);
  };

  return {
    rep: p.rep,
    draw(t, turn, out) {
      const at = p.moment(t);
      paint(at, at.effort, turn, out);
    },
    still(out) {
      paint(p.posed(stillPoint(motion.phases)), 1, 0, out);
    },
    dispose: () => scene.dispose(),
  };
}
