"use client";

import { useEffect, useRef, useState } from "react";
import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Skeleton,
  type SkinnedMesh,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { DEMO_COLOURS } from "@/components/demo/colours";
import {
  captureBind,
  findSkeleton,
  findSkinnedSkeleton,
  layOnBench,
  poseFromJoints,
  rebindToSkeleton,
  resetAthleteMorphs,
  type BindPose,
  type BoneMap,
} from "@/components/demo/glbRetarget";
import { jointsAt } from "@/lib/demo/mesh";
import { motionFor } from "@/lib/demo/motions";
import { BODIES, cycleLength, sample, type BodyKey } from "@/lib/demo/rig";
import { probeWebGL } from "@/lib/webgl";

const ATHLETE_URL = "/lab/glb/athlete.glb";
const BRIEFS_URL = "/lab/glb/briefs.glb";
const BRA_URL = "/lab/glb/bra.glb";

/** Detach skinned cloth meshes from their own Root and parent them beside Body on the donor skeleton. */
function attachClothing(clothRoot: Object3D, donor: Skeleton, clothParent: Object3D, tint?: string): void {
  const clothMeshes: SkinnedMesh[] = [];
  clothRoot.traverse((o) => {
    const mesh = o as SkinnedMesh;
    if (mesh.isSkinnedMesh) clothMeshes.push(mesh);
  });
  for (const mesh of clothMeshes) {
    mesh.frustumCulled = false;
    mesh.removeFromParent();
    rebindToSkeleton(mesh, donor);
    {
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as MeshStandardMaterial[];
      for (const mat of mats) {
        if (!mat.isMeshStandardMaterial) continue;
        if (tint) {
          mat.color = new Color(tint);
          mat.roughness = 0.78;
          mat.metalness = 0.02;
        }
        // Cloth sits on the skin — draw it after the body so it doesn't shard from z-fight.
        mat.polygonOffset = true;
        mat.polygonOffsetFactor = -8;
        mat.polygonOffsetUnits = -8;
        mat.depthWrite = false;
        mat.needsUpdate = true;
      }
    }
    // Slight inflate so the fabric clears the body surface (same rest pose, different volume).
    mesh.scale.setScalar(1.035);
    mesh.renderOrder = 2;
    clothParent.add(mesh);
  }
}

type Props = {
  /** `matte` = photoreal PBR skin (B). `hybrid` = translucent flesh + cyan rim (C). */
  skin: "matte" | "hybrid";
  body?: BodyKey;
  className?: string;
};

/**
 * Acquire a WebGL context ourselves so Three never constructs a renderer on a dead/null
 * context (that path console.errors and Next's overlay treats it as a hard failure).
 * Always use a fresh canvas — React Strict Mode remounts, and a lost context can't be reused.
 */
function makeGlCanvas(): { canvas: HTMLCanvasElement; gl: WebGLRenderingContext } | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Photoreal 3D figure doing a barbell bench press. Drag to rotate.");
  canvas.className = "absolute inset-0 block h-full w-full";
  canvas.style.touchAction = "pan-y pinch-zoom";
  canvas.style.cursor = "grab";
  const attrs: WebGLContextAttributes = {
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: false,
  };
  const gl =
    (canvas.getContext("webgl2", attrs) as WebGLRenderingContext | null) ??
    (canvas.getContext("webgl", attrs) as WebGLRenderingContext | null);
  if (!gl) return null;
  return { canvas, gl };
}

/**
 * Lab-only: photoreal MakeHuman GLB (CC0) posed each frame from Liftsmith's accurate bench-press
 * joints — same motion as /exercises/bench-press/, not a flipbook.
 */
export function GlbBenchDemo({ skin, body = "male", className = "" }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(() =>
    typeof window !== "undefined" && probeWebGL() !== "gpu" ? "error" : "loading",
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let dead = false;
    let raf = 0;
    // Side-on so the bar sits across the chest in frame (not plate-on / feet-up).
    // Pitch high enough to read the overhand wrap on the bar (low angles hide it as "fingers up").
    let yaw = 85;
    let pitch = 28;
    let yawTarget = 85;
    let dragging: { x: number; y: number; yaw: number; pitch: number } | null = null;
    let ready = false;

    if (probeWebGL() !== "gpu") return;

    const made = makeGlCanvas();
    if (!made) {
      queueMicrotask(() => {
        if (!dead) setStatus("error");
      });
      return;
    }
    const { canvas, gl } = made;
    host.replaceChildren(canvas);

    let renderer: WebGLRenderer;
    try {
      // Hand Three the context we already opened — never let it call getContext on a dead canvas.
      renderer = new WebGLRenderer({
        canvas,
        context: gl,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      queueMicrotask(() => {
        if (!dead) setStatus("error");
      });
      host.replaceChildren();
      return;
    }
    renderer.setClearColor(0x000000, 0);
    const scene = new Scene();
    const camera = new PerspectiveCamera(32, 1, 0.05, 40);
    scene.add(new AmbientLight(0xffffff, skin === "matte" ? 0.55 : 0.35));
    scene.add(new HemisphereLight(0xb1c7ff, 0x2a1810, skin === "matte" ? 0.55 : 0.3));
    const key = new DirectionalLight(0xfff2e0, skin === "matte" ? 1.35 : 0.7);
    key.position.set(1.2, 2.4, 1.6);
    scene.add(key);
    const fill = new DirectionalLight(0x8cb4ff, 0.35);
    fill.position.set(-1.5, 1.2, -0.8);
    scene.add(fill);

    const stage = new Group();
    scene.add(stage);

    {
      const ringMat = new MeshStandardMaterial({
        color: new Color(DEMO_COLOURS.holo),
        transparent: true,
        opacity: 0.12,
        metalness: 0.2,
        roughness: 0.8,
      });
      for (const r of [0.45, 0.75, 1.1]) {
        const ring = new Mesh(new CylinderGeometry(r, r, 0.005, 64, 1, true), ringMat);
        ring.position.y = 0.002;
        stage.add(ring);
      }
    }

    const bench = new Mesh(
      new BoxGeometry(1.35, 0.12, 0.32),
      new MeshStandardMaterial({ color: "#2a3038", metalness: 0.15, roughness: 0.7 }),
    );
    bench.position.set(0.05, 0.45, 0);
    stage.add(bench);
    const legMat = new MeshStandardMaterial({ color: "#1a1e24", metalness: 0.4, roughness: 0.55 });
    for (const [x, z] of [
      [-0.5, -0.1],
      [-0.5, 0.1],
      [0.55, -0.1],
      [0.55, 0.1],
    ] as const) {
      const leg = new Mesh(new BoxGeometry(0.05, 0.45, 0.05), legMat);
      leg.position.set(x, 0.225, z);
      stage.add(leg);
    }

    // Bar along world Z (Liftsmith left/right) — not X (head↔feet).
    const bar = new Group();
    {
      const steel = new MeshStandardMaterial({ color: "#c5ced6", metalness: 0.85, roughness: 0.28 });
      const shaft = new Mesh(new CylinderGeometry(0.014, 0.014, 2.1, 16), steel);
      shaft.rotation.x = Math.PI / 2;
      bar.add(shaft);
      for (const z of [-0.85, -0.78, 0.78, 0.85]) {
        const plate = new Mesh(new CylinderGeometry(0.18, 0.18, 0.04, 24), steel);
        plate.rotation.x = Math.PI / 2;
        plate.position.set(0, 0, z);
        bar.add(plate);
      }
    }
    stage.add(bar);

    const figure = new Group();
    stage.add(figure);
    const frameSize = new Vector3();
    const frameCentre = new Vector3();

    const motion = motionFor("bench-press");
    const B = BODIES[body];
    let bones: BoneMap = new Map();
    let bind: BindPose | null = null;
    let t = 0;

    const applySkinStyle = (root: Object3D) => {
      root.traverse((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[];
        for (const m of mats) {
          const mat = m as MeshStandardMaterial;
          if (!mat.isMeshStandardMaterial && !("color" in mat)) continue;
          // Keep PBR textures as authored for matte. Only restyle for the hologram compare.
          if (skin === "hybrid") {
            mat.transparent = true;
            mat.opacity = 0.72;
            mat.depthWrite = false;
            mat.side = DoubleSide;
            if ("emissive" in mat) {
              mat.emissive = new Color(DEMO_COLOURS.holo);
              mat.emissiveIntensity = 0.2;
            }
            if ("roughness" in mat) mat.roughness = 0.55;
            if ("metalness" in mat) mat.metalness = 0.05;
            mat.needsUpdate = true;
          }
        }
      });
    };

    const loader = new GLTFLoader();
    // Athlete first (owns the skeleton). Briefs are optional — rebound onto the same bones and
    // parented beside Body (never under the briefs' own Root, which offsets skinning).
    loader
      .loadAsync(ATHLETE_URL)
      .then(async (athlete) => {
        if (dead) return;
        const model = athlete.scene;
        model.traverse((o) => {
          o.frustumCulled = false;
        });
        figure.add(model);
        // Opposing MakeHuman morphs all ship at 1 — zero them or gut/glutes shred.
        resetAthleteMorphs(model, body === "female" ? "female" : "male");
        bones = findSkeleton(model) ?? new Map();
        const donor = findSkinnedSkeleton(model);
        if (donor) {
          let bodyMesh: Object3D | null = null;
          model.traverse((o) => {
            if (!bodyMesh && (o as Mesh).isMesh && o.name === "Body") bodyMesh = o;
          });
          const clothParent = (bodyMesh as Object3D | null)?.parent ?? model;
          // Briefs + sports bra (CC0 MakeHuman clothing_bra), same skeleton — athletic kit.
          for (const [url, tint] of [
            [BRIEFS_URL, "#14181e"],
            [BRA_URL, "#1a3050"], // navy sports-bra read, distinct from briefs
          ] as const) {
            try {
              const cloth = await loader.loadAsync(url);
              if (dead) return;
              attachClothing(cloth.scene, donor, clothParent, tint);
            } catch {
              // Cloth is cosmetic — keep going if one piece fails.
            }
          }
        }
        bind = captureBind(bones);
        layOnBench(figure, bones, [0.28, 0.53, 0]);
        applySkinStyle(figure);
        ready = true;
        setStatus("ready");
      })
      .catch(() => {
        if (!dead) setStatus("error");
      });

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      dragging = { x: e.clientX, y: e.clientY, yaw: yawTarget, pitch };
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      yawTarget = dragging.yaw - (e.clientX - dragging.x) * 0.35;
      pitch = Math.max(-5, Math.min(40, dragging.pitch + (e.clientY - dragging.y) * 0.2));
    };
    const onUp = () => {
      dragging = null;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (dead) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      t += dt;
      const cyc = cycleLength(motion.phases);
      const { d, label } = sample(motion.phases, t % cyc);
      const J = jointsAt(motion, B, d);
      if (ready && bind && bones.size) {
        poseFromJoints(bones, bind, J, figure);
        figure.updateMatrixWorld(true);
      }
      if (J.bar) {
        bar.visible = true;
        bar.position.set(J.bar[0], J.bar[1], J.bar[2]);
      } else {
        bar.visible = false;
      }
      yaw += (yawTarget - yaw) * Math.min(1, dt * 6);
      if (!dragging) yawTarget += dt * 12;
      // Frame from joints (skinned-mesh AABB stays at bind pose and mis-centres the camera).
      const pts: Array<[number, number, number]> = [J.hipC, J.shC, J.head, J.handL, J.handR, J.ankleL, J.ankleR];
      if (J.bar) pts.push(J.bar);
      let minX = Infinity,
        minY = Infinity,
        minZ = Infinity,
        maxX = -Infinity,
        maxY = -Infinity,
        maxZ = -Infinity;
      for (const p of pts) {
        if (p[0] < minX) minX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[2] < minZ) minZ = p[2];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] > maxY) maxY = p[1];
        if (p[2] > maxZ) maxZ = p[2];
      }
      frameCentre.set((minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5);
      frameSize.set(maxX - minX, maxY - minY, maxZ - minZ);
      const span = Math.max(frameSize.x, frameSize.y, frameSize.z, 0.8);
      const dist = (span * 2.45) / Math.min(1, camera.aspect * 1.15);
      const yr = (yaw * Math.PI) / 180;
      const pr = (pitch * Math.PI) / 180;
      camera.position.set(
        frameCentre.x + Math.sin(yr) * Math.cos(pr) * dist,
        frameCentre.y + Math.sin(pr) * dist,
        frameCentre.z + Math.cos(yr) * Math.cos(pr) * dist,
      );
      camera.lookAt(frameCentre.x, frameCentre.y, frameCentre.z);
      renderer.render(scene, camera);
      const el = phaseRef.current;
      const text = label.toLocaleUpperCase();
      if (el && el.textContent !== text) el.textContent = text;
    };
    raf = requestAnimationFrame(tick);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      // Dispose only — never forceContextLoss on a canvas we still hold; Strict Mode remounts
      // and a lost context on a reused node is what threw "precision" of null.
      renderer.dispose();
      host.replaceChildren();
    };
  }, [skin, body]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-line ${className}`}
      style={{ background: "radial-gradient(ellipse at 50% 40%, #0b1a2a 0%, #05080c 72%)" }}
    >
      <div className="relative aspect-square">
        <div ref={hostRef} className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-x-3 top-2 flex justify-between gap-2 font-mono text-[0.6875rem] uppercase tracking-wider text-muted">
          <span>Orbit · GLB</span>
          <span ref={phaseRef} className="text-[#5cc8ff]" />
        </div>
        <div className="pointer-events-none absolute inset-x-3 bottom-2 font-mono text-[0.6875rem] uppercase tracking-wider text-muted">
          {status === "loading"
            ? "Loading athlete.glb…"
            : status === "error"
              ? "Needs a GPU WebGL browser — open http://localhost:3001/lab/skin-bench/ locally"
              : "Drag to rotate"}
        </div>
      </div>
    </div>
  );
}
