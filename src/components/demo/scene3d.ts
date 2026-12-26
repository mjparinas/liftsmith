import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  EdgesGeometry,
  GridHelper,
  Group,
  IcosahedronGeometry,
  Line,
  LinearFilter,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Scene as T3Scene,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";

import {
  barDiscs,
  bellHeadSize,
  bellKey,
  decorativeBellWeight,
  loadingKey,
  poleDiscs,
  trapDiscs,
  type DemoDisc,
} from "@/lib/demo/barPlates";
import { EZ_BAR_PATH } from "@/lib/demo/ezBar";
import { partIndices, placeVec, REGIONS } from "@/lib/demo/mesh";
import {
  anchorAt,
  bandPath,
  bandRibbon,
  bellAxis,
  feetLoad,
  kbFrame,
  POLE_SEGMENTS,
  poleSegments,
  ropePoints,
  ropeTube,
  type Anchor,
  type BandProp,
  type PoleProp,
  type Prop,
  type RopeProp,
  type Vec,
} from "@/lib/demo/rig";
import { PLATE_FILL, PLATE_INK_FILL } from "@/lib/plates";
import type { Unit } from "@/lib/types";

import { DEMO_COLOURS, demoSkinFamily, demoSkinPreset, figureColour, figureSkin, type DemoSkin } from "./colours";
import type { Frame, Scene } from "./engine";

// The hologram in WebGL: a rim-glow shell plus additive wireframe per body part, target muscles
// painted as vertex colours that pulse with effort, an x-ray skeleton, the bar and props as edges.
// `skin` picks a lab preset (family + palette): opaque lit flesh (`matte`), translucent flesh over
// the wire (`hybrid`), or classic rim + wire (`holo`).

const shellVert = `attribute vec3 aColor; varying vec3 vC; varying float vRim; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  vec3 v = normalize(-mv.xyz);
  vRim = 1.0 - abs(dot(n, v));
  vC = aColor; vN = n; vV = v; vP = wp.xyz;
  gl_Position = projectionMatrix * mv;
}`;

/**
 * `onLost`: the WebGL context was lost (the graphics process crashed or ran out of memory), not by our own dispose.
 * The caller swaps to the still picture rather than letting three.js rebuild the figure when the context comes back.
 */
export function createScene3D(canvas: HTMLCanvasElement, onLost?: () => void): Scene {
  const lost = () => onLost?.();
  if (onLost) canvas.addEventListener("webglcontextlost", lost);
  // preserveDrawingBuffer: the loop draws at a capped rate (30 or 15 fps, engine.ts) on 120 Hz screens, and Android's
  // WebView may show a cleared (blank) or uninitialised (white) buffer on the refreshes between draws instead of the
  // last frame, so the workout card's figure flickered (2026-12-05). Keeping the buffer holds the last frame on screen.
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new T3Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 40);
  const cHolo = new Color(figureColour()),
    cEmber = new Color(DEMO_COLOURS.ember).multiplyScalar(1.35);
  // on the recovery map, the parts that aren't a muscle are a dim neutral, so no band (Fresh green, the
  // colour-blind set's blue) can be mistaken for the hologram's own cyan
  const cBase = new Color(DEMO_COLOURS.steel).multiplyScalar(0.4);
  const cSkin = new Color(DEMO_COLOURS.skin);
  const cHair = new Color(DEMO_COLOURS.hair);
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

  const shellMat = keep(
    new ShaderMaterial({
      uniforms: { uOp: { value: 1 } },
      vertexShader: shellVert,
      fragmentShader: `uniform float uOp; varying vec3 vC; varying float vRim;
      void main(){ float a = uOp * (0.035 + 0.75 * pow(vRim, 2.6)); gl_FragColor = vec4(vC, a); }`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    }),
  );
  // Procedural PBR-ish flesh (lab option 2): no UV textures — triplanar noise for pores/albedo,
  // GGX-ish specular, key/fill/rim lights, and a soft SSS wrap. Closest the tube mesh can get
  // without a GLB. Hair uses a higher roughness via uRough.
  const matteFrag = `uniform vec3 uSkin; uniform vec3 uLight; uniform vec3 uFill; uniform vec3 uRimCol; uniform float uRough;
      varying vec3 vC; varying float vRim; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vnoise(vec3 p){
        vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
                       mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
                  mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
                       mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
      }
      float fbm(vec3 p){ return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.13) + 0.15 * vnoise(p * 4.27); }
      float D_GGX(float NoH, float r){ float a = r * r; float a2 = a * a; float d = NoH * NoH * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
      float G_Schlick(float NoV, float NoL, float r){
        float k = (r + 1.0) * (r + 1.0) / 8.0;
        return (NoV / (NoV * (1.0 - k) + k)) * (NoL / (NoL * (1.0 - k) + k));
      }
      vec3 F_Schlick(float VoH, vec3 F0){ return F0 + (1.0 - F0) * pow(1.0 - VoH, 5.0); }
      vec3 light(vec3 n, vec3 v, vec3 L, vec3 albedo, float rough, vec3 lcol, float inten, float wrapAmt){
        vec3 h = normalize(L + v);
        float wrap = max(0.0, (dot(n, L) + wrapAmt) / (1.0 + wrapAmt));
        float NoL = max(0.02, dot(n, L));
        float NoV = max(0.02, dot(n, v));
        float NoH = max(0.0, dot(n, h));
        float VoH = max(0.0, dot(v, h));
        vec3 F0 = vec3(0.04);
        vec3 F = F_Schlick(VoH, F0);
        float D = D_GGX(NoH, rough);
        float G = G_Schlick(NoV, NoL, rough);
        vec3 spec = (D * G * F) / max(0.001, 4.0 * NoV * NoL);
        vec3 diff = albedo / 3.14159 * wrap;
        float sss = pow(max(0.0, 1.0 - abs(dot(n, v))), 2.4) * (0.35 + 0.65 * wrap);
        diff += albedo * vec3(1.2, 0.45, 0.28) * 0.22 * sss;
        return (diff * (1.0 - F) + spec) * lcol * inten;
      }
      void main(){
        vec3 n0 = normalize(gl_FrontFacing ? vN : -vN); vec3 v = normalize(vV);
        float pore = fbm(vP * 55.0);
        float nX = fbm(vP * 55.0 + vec3(0.07, 0.0, 0.0)) - pore;
        float nY = fbm(vP * 55.0 + vec3(0.0, 0.07, 0.0)) - pore;
        vec3 n = normalize(n0 + 0.07 * (nX * vec3(1.0, 0.0, 0.0) + nY * vec3(0.0, 1.0, 0.0)));
        float melanin = 0.96 + 0.08 * (fbm(vP * 3.4) - 0.5);
        float flush = 0.03 * fbm(vP * 8.0);
        vec3 albedo = uSkin * melanin + vec3(0.10, 0.025, 0.015) * flush;
        float m = clamp(max(max(vC.r, vC.g), vC.b), 0.0, 1.0);
        albedo = mix(albedo, mix(albedo, vC, 0.72) + vC * 0.14, m);
        float rough = clamp(uRough + 0.06 * (pore - 0.5) - 0.05 * m, 0.22, 0.92);
        vec3 L1 = normalize(vec3(0.45, 0.78, 0.55));
        vec3 L2 = normalize(vec3(-0.65, 0.30, 0.35));
        vec3 L3 = normalize(vec3(-0.20, 0.45, -0.85));
        vec3 hemi = mix(vec3(0.07, 0.08, 0.11), vec3(0.18, 0.20, 0.24), n.y * 0.5 + 0.5);
        vec3 col = albedo * hemi;
        col += light(n, v, L1, albedo, rough, uLight, 2.2, 0.45);
        col += light(n, v, L2, albedo, rough, uFill, 0.75, 0.6);
        col += light(n, v, L3, albedo, min(1.0, rough + 0.12), uRimCol, 0.85, 0.25);
        col += uRimCol * 0.10 * pow(vRim, 2.8);
        col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
        col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
        gl_FragColor = vec4(col, 1.0);
      }`;
  const makeMatte = (tone: Color, rough: number) =>
    keep(
      new ShaderMaterial({
        uniforms: {
          uSkin: { value: tone.clone() },
          uLight: { value: new Color(1.08, 0.98, 0.9) },
          uFill: { value: new Color(0.55, 0.68, 0.95) },
          uRimCol: { value: new Color(0.65, 0.82, 1.05) },
          uRough: { value: rough },
        },
        vertexShader: shellVert,
        fragmentShader: matteFrag,
        transparent: false,
        depthWrite: true,
        side: DoubleSide,
      }),
    );
  const matteMat = makeMatte(cSkin, 0.48);
  const matteHairMat = makeMatte(cHair, 0.58);
  // Translucent flesh over hologram DNA (option C): soft skin fill + cyan rim, wire stays on.
  const hybridFrag = `uniform float uOp; uniform vec3 uSkin; uniform vec3 uHolo; varying vec3 vC; varying float vRim; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vnoise(vec3 p){
        vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
                       mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
                  mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
                       mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
      }
      void main(){
        vec3 n = normalize(gl_FrontFacing ? vN : -vN); vec3 L = normalize(vec3(0.35, 0.85, 0.45));
        float wrap = max(0.0, (dot(n, L) + 0.4) / 1.4);
        float m = clamp(max(max(vC.r, vC.g), vC.b), 0.0, 1.0);
        float grain = 0.94 + 0.12 * (vnoise(vP * 28.0) - 0.5);
        vec3 flesh = uSkin * (0.32 + 0.58 * wrap) * grain;
        flesh = mix(flesh, mix(flesh, vC, 0.65), m);
        vec3 rim = mix(uHolo, vC, m * 0.5);
        float a = uOp * (0.28 + 0.42 * wrap + 0.45 * pow(vRim, 2.2));
        gl_FragColor = vec4(mix(flesh, rim, 0.22 + 0.45 * pow(vRim, 2.0)), a);
      }`;
  const makeHybrid = (tone: Color) =>
    keep(
      new ShaderMaterial({
        uniforms: {
          uOp: { value: 1 },
          uSkin: { value: tone.clone() },
          uHolo: { value: cHolo.clone() },
        },
        vertexShader: shellVert,
        fragmentShader: hybridFrag,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
      }),
    );
  const hybridMat = makeHybrid(cSkin);
  const hybridHairMat = makeHybrid(cHair);
  const wireMat = keep(
    new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }),
  );
  const diagMat = keep(
    new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false }),
  );
  const steelMat = keep(
    new LineBasicMaterial({
      color: new Color(DEMO_COLOURS.steel),
      transparent: true,
      opacity: 0.85,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  // Per-hue plate materials (same hexes as the plate calculator / `--plate-*` tokens).
  const plateMats = new Map<string, MeshBasicMaterial>();
  const plateMatFor = (hex: string) => {
    let mat = plateMats.get(hex);
    if (!mat) {
      mat = keep(
        new MeshBasicMaterial({
          color: new Color(hex),
          side: DoubleSide,
          depthWrite: true,
        }),
      );
      plateMats.set(hex, mat);
    }
    return mat;
  };
  /**
   * Bumper-plate face (Melvin, 2026-12-07): curved LIFTSMITH on top and bottom, number over KG/LB on
   * each side with bars above and below (left upright, right upside down) — same layout as a real plate.
   * Ink is light on dark plates and dark on yellow/white/silver so the stamps stay readable.
   */
  const plateLabelMats = new Map<string, MeshBasicMaterial>();
  const plateLabelMat = (num: string, unit: string, ink: "dark" | "light" = "light") => {
    const key = `${num}\0${unit}\0${ink}`;
    let mat = plateLabelMats.get(key);
    if (!mat) {
      const size = 1024;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      const fillHex = PLATE_INK_FILL[ink];
      // Outline opposite the fill so light plates (yellow, white) and dark ones both keep contrast.
      const outlineRgba = ink === "dark" ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.4)";
      const clearRgb = ink === "dark" ? ([11, 14, 18] as const) : ([255, 255, 255] as const);
      if (ctx) {
        ctx.clearRect(0, 0, size, size);
        const cx = size / 2;
        const cy = size / 2;
        const R = size / 2;
        const unitText = unit.toUpperCase();
        const font = (px: number) => `800 ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
        const inkBounds = (text: string, px: number) => {
          const m = ctx.measureText(text);
          const w = Math.max(1, m.width);
          const up = m.actualBoundingBoxAscent ?? px * 0.75;
          const down = m.actualBoundingBoxDescent ?? px * 0.15;
          return { w, h: up + down, up };
        };
        const numPx = Math.round(size * 0.115);
        const unitPx = Math.round(size * 0.078);
        // Absolute outline: units use a lighter stroke so the ring matches the digits (not heavier).
        const numOutline = Math.max(1.5, numPx * 0.04);
        const unitOutline = Math.max(1, numOutline * 0.55);
        const paint = (text: string, x: number, y: number, outline: number) => {
          ctx.lineJoin = "round";
          ctx.miterLimit = 2;
          ctx.lineWidth = outline;
          ctx.strokeStyle = outlineRgba;
          ctx.strokeText(text, x, y);
          ctx.fillStyle = fillHex;
          ctx.fillText(text, x, y);
        };
        /** Brand along an arc; feet toward the rim, tops toward the hub (like a real bumper). */
        const drawBrandArc = (atAngle: number) => {
          const text = "LIFTSMITH";
          const brandPx = Math.round(size * 0.14);
          const brandR = R * 0.8;
          ctx.font = font(brandPx);
          ctx.fillStyle = fillHex;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          const chars = [...text];
          const widths = chars.map((ch) => ctx.measureText(ch).width);
          const total = widths.reduce((s, w) => s + w, 0);
          const pad = brandPx * 0.09;
          const span = (total + pad * (chars.length - 1)) / brandR;
          let ang = atAngle - span / 2;
          ctx.save();
          ctx.translate(cx, cy);
          for (let i = 0; i < chars.length; i++) {
            const w = widths[i]!;
            ang += w / 2 / brandR;
            ctx.save();
            ctx.rotate(ang);
            // Local +y is toward the hub after translate(0, -brandR).
            ctx.translate(0, -brandR);
            // Fill only (no strokeText — miters put black "horns" on M). Light blur rounds sharp M peaks.
            ctx.filter = "blur(0.8px)";
            ctx.fillText(chars[i]!, 0, 0);
            ctx.filter = "none";
            ctx.fillText(chars[i]!, 0, 0);
            ctx.restore();
            ang += w / 2 / brandR + pad / brandR;
          }
          ctx.restore();
        };
        // Canvas +y is down: angle 0 is the top of the plate, π the bottom.
        drawBrandArc(0);
        drawBrandArc(Math.PI);

        // Side weight stamps — mid band, bars above and below.
        const midR = R * 0.58;
        const gap = size * 0.01;
        const barGap = size * 0.018;
        const barH = Math.max(3, size * 0.012);
        const drawStack = () => {
          ctx.fillStyle = fillHex;
          ctx.textAlign = "center";
          ctx.textBaseline = "alphabetic";
          ctx.font = font(numPx);
          const nb = inkBounds(num, numPx);
          ctx.font = font(unitPx);
          const ub = inkBounds(unitText, unitPx);
          const stackH = nb.h + gap + ub.h;
          const numBaseline = -stackH / 2 + nb.up;
          const unitBaseline = -stackH / 2 + nb.h + gap + ub.up;
          const barW = nb.w * 1.08;
          // Bars above and below the weight (Melvin, 2026-12-07).
          ctx.fillRect(-barW / 2, -stackH / 2 - barGap - barH, barW, barH);
          ctx.fillRect(-barW / 2, stackH / 2 + barGap, barW, barH);
          ctx.font = font(numPx);
          paint(num, 0, numBaseline, numOutline);
          // KG/LB centered under the number; slight negative tracking so L/B and K/G don't look gappy.
          ctx.font = font(unitPx);
          const unitChars = [...unitText];
          const unitWidths = unitChars.map((ch) => ctx.measureText(ch).width);
          const unitPad = -unitPx * 0.08;
          const unitW = unitWidths.reduce((s, w) => s + w, 0) + unitPad * (unitChars.length - 1);
          let ux = -unitW / 2;
          for (let i = 0; i < unitChars.length; i++) {
            const w = unitWidths[i]!;
            paint(unitChars[i]!, ux + w / 2, unitBaseline, unitOutline);
            ux += w + unitPad;
          }
        };
        ctx.save();
        ctx.translate(cx - midR, cy);
        drawStack();
        ctx.restore();
        ctx.save();
        ctx.translate(cx + midR, cy);
        ctx.rotate(Math.PI);
        drawStack();
        ctx.restore();
      }
      // Clear RGB under transparent pixels so mip/filter fringes match the ink, not the wrong tone.
      const px = ctx?.getImageData(0, 0, size, size);
      if (px) {
        for (let i = 0; i < px.data.length; i += 4) {
          if (px.data[i + 3]! === 0) {
            px.data[i] = clearRgb[0];
            px.data[i + 1] = clearRgb[1];
            px.data[i + 2] = clearRgb[2];
          }
        }
        ctx!.putImageData(px, 0, 0);
      }
      const map = keep(new CanvasTexture(canvas));
      map.generateMipmaps = false;
      map.minFilter = LinearFilter;
      map.magFilter = LinearFilter;
      map.premultiplyAlpha = true;
      map.needsUpdate = true;
      mat = keep(
        new MeshBasicMaterial({
          map,
          transparent: true,
          premultipliedAlpha: true,
          depthWrite: false,
          toneMapped: false,
        }),
      );
      plateLabelMats.set(key, mat);
    }
    return mat;
  };
  /**
   * Hex-dumbbell side stamp (experiment, Melvin 2026-12-07): white "20LB" / "10KG" in a recessed
   * rectangle on one flat of the black hex head — same place real rubber hexes put the weight.
   */
  const dumbbellLabelMats = new Map<string, MeshBasicMaterial>();
  const dumbbellLabelMat = (num: string, unit: string) => {
    const key = `${num}\0${unit}`;
    let mat = dumbbellLabelMats.get(key);
    if (!mat) {
      const size = 512;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Opaque black face — a transparent stamp would show the silver handle buried inside the head.
        ctx.fillStyle = "#1a1a1a";
        ctx.fillRect(0, 0, size, size);
        const cx = size / 2;
        const cy = size / 2;
        const text = `${num}${unit.toUpperCase()}`;
        const frameW = size * 0.86;
        const frameH = size * 0.5;
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = Math.max(3, size * 0.02);
        ctx.strokeRect(cx - frameW / 2, cy - frameH / 2, frameW, frameH);
        // Longer stamps ("100LB") shrink so the digits still fit; the plane itself grows with the head.
        const fontPx = Math.round(size * (text.length <= 3 ? 0.36 : text.length === 4 ? 0.3 : text.length === 5 ? 0.25 : 0.21));
        ctx.font = `800 ${fontPx}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, cx, cy + fontPx * 0.04);
      }
      const map = keep(new CanvasTexture(canvas));
      map.generateMipmaps = false;
      map.minFilter = LinearFilter;
      map.magFilter = LinearFilter;
      map.needsUpdate = true;
      mat = keep(
        new MeshBasicMaterial({
          map,
          depthWrite: true,
          toneMapped: false,
        }),
      );
      dumbbellLabelMats.set(key, mat);
    }
    return mat;
  };
  const propMat = keep(
    new LineBasicMaterial({
      color: new Color(DEMO_COLOURS.steel),
      transparent: true,
      opacity: 0.32,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  /** Filled-looking silver lines for handles, trap frames and landmine poles (Melvin, 2026-12-01). */
  const silverLineMat = keep(
    new LineBasicMaterial({
      color: new Color(PLATE_FILL.silver),
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      // Depth-test against the body so a straddle pole sits between the thighs, not over them.
      depthTest: true,
    }),
  );

  // Depth only: a hidden core inside the painted muscles, so the far side's muscles never show through.
  const occludeMat = keep(
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2,
    }),
  );
  // Full-shell depth for straddle poles — no polygon offset, so the shaft hides behind the thighs
  // instead of drawing over them (Melvin, 2026-12-18).
  const poleOccludeMat = keep(
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
      side: DoubleSide,
    }),
  );

  // Painted muscles (the recovery map) are drawn inside the body as glowing volumes: each muscle's
  // patch of skin pulled in toward its limb's core, under a faint glass skin. Fatigued muscles carry
  // stripes (aHatch), so their state never rests on colour alone. A picked muscle (aSel) glows solid, close
  // to white at its edge, while the rest fade to dim grey, so even a small muscle stands out (Melvin, 2026-11-11).
  const innerVert = `attribute vec3 aColor; attribute float aHatch; attribute float aSel; varying vec3 vC; varying float vRim; varying float vH; varying float vS;
    void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); vec3 v = normalize(-mv.xyz);
      vRim = 1.0 - abs(dot(n, v)); vC = aColor; vH = aHatch; vS = aSel; gl_Position = projectionMatrix * mv; }`;
  const glowMat = keep(
    new ShaderMaterial({
      vertexShader: innerVert,
      fragmentShader: `varying vec3 vC; varying float vRim; varying float vH; varying float vS;
      void main(){ float stripe = vH > 0.5 && mod(gl_FragCoord.x + gl_FragCoord.y, 10.0) < 3.5 ? 1.0 : 0.0;
        float a = mix(0.16 + 0.9 * pow(vRim, 1.6), 0.75 + 0.6 * pow(vRim, 1.1), vS); a *= 1.0 - 0.7 * stripe;
        vec3 c = mix(vC * 1.25, mix(vC, vec3(1.0), 0.08 + 0.22 * pow(vRim, 2.0)) * 1.8, vS); gl_FragColor = vec4(c, a); }`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    }),
  );
  const INSET = 0.72;

  // everything that moves with the figure (rolled for side planks)
  const fig = new Group();
  scene.add(fig);

  interface Inner {
    core: Mesh;
    corePos: BufferAttribute;
    pos: BufferAttribute;
    col: BufferAttribute;
    hatch: BufferAttribute;
    sel: BufferAttribute;
    geo: BufferGeometry;
    tris: number[];
    glow: Mesh;
  }
  const parts = new Map<
    string,
    {
      pos: BufferAttribute;
      col: BufferAttribute;
      colD: BufferAttribute;
      gS: BufferGeometry;
      shell: Mesh;
      /** Depth-only copy of the shell so a landmine shaft hides behind straddled thighs. */
      depth: Mesh;
      wire: LineSegments;
      diag: LineSegments;
      objs: (Mesh | LineSegments)[];
      inner: Inner;
    }
  >();
  /** Body parts that should occlude a straddle pole (Melvin, 2026-12-18). */
  const POLE_DEPTH = /^(torso|thigh|shin|foot)/;
  const ensureParts = (f: Frame) => {
    if (parts.size) return;
    for (const m of f.meshes) {
      const n = m.P.NT * m.P.M;
      const pos = new BufferAttribute(m.pos, 3);
      pos.setUsage(DynamicDrawUsage);
      const col = new BufferAttribute(new Float32Array(n * 3), 3);
      col.setUsage(DynamicDrawUsage);
      const colD = new BufferAttribute(new Float32Array(n * 3), 3);
      colD.setUsage(DynamicDrawUsage);
      const { lines, diags, tris } = partIndices(m.P);
      const gW = keep(new BufferGeometry());
      gW.setAttribute("position", pos);
      gW.setAttribute("color", col);
      gW.setIndex(lines);
      const gD = keep(new BufferGeometry());
      gD.setAttribute("position", pos);
      gD.setAttribute("color", colD);
      gD.setIndex(diags);
      const gS = keep(new BufferGeometry());
      gS.setAttribute("position", pos);
      gS.setAttribute("aColor", col);
      gS.setIndex(tris);
      const shell = new Mesh(gS, shellMat);
      // Same surface as the shell, colour off — only writes depth when a pole needs to sit between the legs.
      const depth = new Mesh(gS, poleOccludeMat);
      depth.renderOrder = -2;
      depth.visible = false;
      const wire = new LineSegments(gW, wireMat);
      const diag = new LineSegments(gD, diagMat);
      const objs = [shell, wire, diag];
      const iPos = new BufferAttribute(new Float32Array(n * 3), 3);
      iPos.setUsage(DynamicDrawUsage);
      const iCol = new BufferAttribute(new Float32Array(n * 3), 3);
      iCol.setUsage(DynamicDrawUsage);
      const iHatch = new BufferAttribute(new Float32Array(n), 1);
      iHatch.setUsage(DynamicDrawUsage);
      const geo = keep(new BufferGeometry());
      geo.setAttribute("position", iPos);
      geo.setAttribute("aColor", iCol);
      geo.setAttribute("aHatch", iHatch);
      const iSel = new BufferAttribute(new Float32Array(n), 1);
      iSel.setUsage(DynamicDrawUsage);
      geo.setAttribute("aSel", iSel);
      const corePos = new BufferAttribute(new Float32Array(n * 3), 3);
      corePos.setUsage(DynamicDrawUsage);
      const coreGeo = keep(new BufferGeometry());
      coreGeo.setAttribute("position", corePos);
      coreGeo.setIndex(tris);
      const core = new Mesh(coreGeo, occludeMat);
      core.renderOrder = -3;
      const inner: Inner = { core, corePos, pos: iPos, col: iCol, hatch: iHatch, sel: iSel, geo, tris, glow: new Mesh(geo, glowMat) };
      for (const o of [...objs, depth, core, inner.glow]) {
        o.frustumCulled = false;
        fig.add(o);
      }
      parts.set(m.P.name, { pos, col, colD, gS, shell, depth, wire, diag, objs, inner });
    }
  };

  const applySkin = (skin: DemoSkin) => {
    const preset = demoSkinPreset(skin);
    const family = preset.family;
    cHolo.set(preset.holo);
    cEmber.set(preset.ember).multiplyScalar(1.35);
    cSkin.set(preset.skin);
    cHair.set(preset.hair);
    matteMat.uniforms.uSkin.value.copy(cSkin);
    matteHairMat.uniforms.uSkin.value.copy(cHair);
    matteMat.uniforms.uLight.value.set(preset.light ?? "#fff2e0");
    matteHairMat.uniforms.uLight.value.set(preset.light ?? "#fff2e0");
    matteMat.uniforms.uFill.value.set(preset.fill ?? "#8cadf2");
    matteHairMat.uniforms.uFill.value.set(preset.fill ?? "#8cadf2");
    matteMat.uniforms.uRimCol.value.set(preset.rim ?? "#a6d1ff");
    matteHairMat.uniforms.uRimCol.value.set(preset.rim ?? "#a6d1ff");
    hybridMat.uniforms.uSkin.value.copy(cSkin);
    hybridHairMat.uniforms.uSkin.value.copy(cHair);
    hybridMat.uniforms.uHolo.value.copy(cHolo);
    hybridHairMat.uniforms.uHolo.value.copy(cHolo);
    for (const [name, p] of parts) {
      const hair = name === "hair";
      if (family === "matte") {
        p.shell.material = hair ? matteHairMat : matteMat;
        p.wire.visible = false;
        p.diag.visible = false;
        p.shell.renderOrder = 0;
      } else if (family === "hybrid") {
        p.shell.material = hair ? hybridHairMat : hybridMat;
        p.wire.visible = !hair;
        p.diag.visible = !hair;
        p.shell.renderOrder = 1;
      } else {
        p.shell.material = shellMat;
        p.wire.visible = true;
        p.diag.visible = true;
        p.shell.renderOrder = 0;
      }
    }
    if (family === "holo" && skin === "holo") cHolo.set(figureColour());
  };
  let skinFor: DemoSkin = "holo";

  // skeleton
  const skelPos = new BufferAttribute(new Float32Array(1400 * 6), 3);
  skelPos.setUsage(DynamicDrawUsage);
  const skelGeo = keep(new BufferGeometry());
  skelGeo.setAttribute("position", skelPos);
  const skel = new LineSegments(
    skelGeo,
    keep(new LineBasicMaterial({ color: new Color(DEMO_COLOURS.bone), transparent: true, opacity: 0.95, depthWrite: false })),
  );
  skel.frustumCulled = false;
  skel.renderOrder = 5;
  fig.add(skel);

  // loads
  /** Dispose geometries under a rebuilt sleeve child (mesh + edge lines). */
  const disposeLoadChild = (o: Object3D) => {
    o.traverse((x) => {
      const g = (x as Mesh | LineSegments).geometry;
      if (g) g.dispose();
    });
  };
  /** Bar shaft / collar as steel edges only. */
  const cylZ = (r: number, w: number, seg: number, z: number, track = true) => {
    const g = new CylinderGeometry(r, r, w, seg, 1);
    g.rotateX(Math.PI / 2);
    const eg = new EdgesGeometry(g, 1);
    g.dispose();
    const e = new LineSegments(eg, steelMat);
    if (track) keep(eg);
    e.position.z = z;
    return e;
  };
  /** Solid silver shaft (Olympic / ez bar) so the bar reads on the dark stage. */
  const silverShaftZ = (r: number, w: number, seg: number, z: number) => {
    const g = keep(new CylinderGeometry(r, r, w, seg, 1));
    g.rotateX(Math.PI / 2);
    const shaft = new Group();
    shaft.position.z = z;
    const mesh = new Mesh(g, plateMatFor(PLATE_FILL.silver));
    mesh.renderOrder = 2;
    shaft.add(mesh);
    shaft.add(new LineSegments(keep(new EdgesGeometry(g, 18)), steelMat));
    return shaft;
  };
  /**
   * A weight plate: calculator-coloured fill with a thin steel rim so it still reads on the hologram stage.
   * `track` keeps geometries for the figure lifetime; sleeve rebuilds dispose themselves.
   * Optional `label` stamps LIFTSMITH + the weight on both flat faces (ink dark or light for contrast).
   */
  const plateZ = (
    r: number,
    w: number,
    seg: number,
    z: number,
    color: string,
    track = true,
    label?: { num: string; unit: string; ink?: "dark" | "light" },
  ) => {
    const g = new CylinderGeometry(r, r, w, seg, 1);
    g.rotateX(Math.PI / 2);
    const eg = new EdgesGeometry(g, 18);
    if (track) {
      keep(g);
      keep(eg);
    }
    const disc = new Group();
    disc.position.z = z;
    const mesh = new Mesh(g, plateMatFor(color));
    mesh.renderOrder = 2;
    disc.add(mesh);
    disc.add(new LineSegments(eg, steelMat));
    if (label) {
      // Both faces so the side stamps stay readable when the lifter turns the figure.
      const mat = plateLabelMat(label.num, label.unit, label.ink ?? "light");
      const face = r * 2.02;
      for (const side of [-1, 1] as const) {
        const pg = track ? keep(new PlaneGeometry(face, face)) : new PlaneGeometry(face, face);
        const stamp = new Mesh(pg, mat);
        stamp.position.z = side * (w / 2 + 0.0015);
        if (side < 0) stamp.rotation.y = Math.PI;
        stamp.renderOrder = 3;
        disc.add(stamp);
      }
    }
    return disc;
  };
  /**
   * Rubber hex dumbbell head: 6-sided prism along the handle, white weight on one side flat
   * (like a real hex). The handle stops at the inner face (`bellHeadSize`), so chrome never
   * crosses the stamped face.
   */
  const hexBellHead = (r: number, w: number, z: number, label: { num: string; unit: string }) => {
    // 6 radial segments → flat hex; rotate so a flat sits on +Y for the stamp.
    const g = new CylinderGeometry(r, r, w, 6, 1);
    g.rotateX(Math.PI / 2);
    g.rotateZ(Math.PI / 6);
    const eg = new EdgesGeometry(g, 1);
    const head = new Group();
    head.position.z = z;
    const mesh = new Mesh(g, plateMatFor(PLATE_FILL.black));
    mesh.renderOrder = 2;
    head.add(mesh);
    head.add(new LineSegments(eg, steelMat));
    // Side flat only — never the end face the handle points at. Opaque black slab under the
    // stamp so the silver grip can't show through the label.
    const flatR = r * Math.cos(Math.PI / 6);
    const slabW = r * 1.15;
    const slabH = w * 0.92;
    const backing = new Mesh(new BoxGeometry(slabW, 0.005, slabH), plateMatFor(PLATE_FILL.black));
    backing.position.set(0, flatR + 0.0025, 0);
    backing.renderOrder = 2;
    head.add(backing);
    const stamp = new Mesh(new PlaneGeometry(slabW, slabH), dumbbellLabelMat(label.num, label.unit));
    stamp.position.set(0, flatR + 0.0055, 0);
    stamp.rotation.x = -Math.PI / 2;
    stamp.renderOrder = 3;
    head.add(stamp);
    return head;
  };
  /** Silver handle for a rebuildable dumbbell (disposed with the heads). */
  const bellHandle = (r: number, len: number) => {
    const g = new CylinderGeometry(r, r, len, 12, 1);
    g.rotateX(Math.PI / 2);
    const shaft = new Group();
    const mesh = new Mesh(g, plateMatFor(PLATE_FILL.silver));
    mesh.renderOrder = 2;
    shaft.add(mesh);
    shaft.add(new LineSegments(new EdgesGeometry(g, 18), steelMat));
    return shaft;
  };
  /** Clear rebuilt plate discs without touching the shaft (and hex frame on a trap bar). */
  const clearPlates = (plates: Group) => {
    for (const c of [...plates.children]) {
      plates.remove(c);
      disposeLoadChild(c);
    }
  };
  const fillSleeve = (plates: Group, discs: readonly DemoDisc[], oneEnd: boolean, collarZ: number) => {
    const sides = oneEnd ? [1] : [-1, 1];
    for (const sg of sides) {
      for (const d of discs) {
        const label = d.labelNum && d.labelUnit ? { num: d.labelNum, unit: d.labelUnit, ink: d.labelInk ?? "light" } : undefined;
        plates.add(plateZ(d.r, d.w, 36, sg * d.z, d.color, false, label));
      }
      // Silver collar next to the plates (Melvin, 2026-12-01).
      plates.add(plateZ(0.03, 0.04, 12, sg * (collarZ - 0.03), PLATE_FILL.silver, false));
    }
  };
  const makeBarbell = (small: boolean) => {
    const g = new Group();
    // Olympic / training bar: solid silver shaft (Melvin, 2026-12-01).
    g.add(silverShaftZ(0.014, small ? 1.5 : 2.1, 12, 0));
    const plates = new Group();
    g.add(plates);
    return { bar: g, plates };
  };
  /**
   * Cambered EZ curl bar: a W-shaped shaft along Z (sleeves out to the sides). The bend is in y
   * (`EZ_BAR_PATH`) so Front and 3/4 views show the curly bar; a forward-only bend sat in depth
   * and read as a straight Olympic shaft (skull crusher, EZ curl, preacher curl).
   */
  const makeEzBar = () => {
    const g = new Group();
    const r = 0.02;
    const path = EZ_BAR_PATH;
    const yAxis = new Vector3(0, 1, 0);
    const dir = new Vector3();
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i]!,
        b = path[i + 1]!;
      dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const len = dir.length();
      if (len < 1e-4) continue;
      dir.multiplyScalar(1 / len);
      const geo = keep(new CylinderGeometry(r, r, len, 10, 1));
      const seg = new Group();
      seg.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      seg.quaternion.setFromUnitVectors(yAxis, dir);
      const mesh = new Mesh(geo, plateMatFor(PLATE_FILL.silver));
      mesh.renderOrder = 2;
      seg.add(mesh);
      seg.add(new LineSegments(keep(new EdgesGeometry(geo, 18)), steelMat));
      g.add(seg);
    }
    const plates = new Group();
    g.add(plates);
    return { bar: g, plates };
  };
  const full = makeBarbell(false),
    small = makeBarbell(true),
    ez = makeEzBar();
  const barbell = full.bar,
    smallBar = small.bar,
    ezbar = ez.bar;
  const barbellPlates = full.plates,
    smallBarPlates = small.plates,
    ezBarPlates = ez.plates;
  const trapbar = new Group();
  const trapPlates = new Group();
  {
    // Hex frame with the handles at the sides and the sleeves out the front and back, not across like an Olympic bar.
    const frame = new Group();
    frame.rotation.y = Math.PI / 2;
    const hex: Vec[] = [
      [0, 0, 0.32],
      [0.3, 0, 0.16],
      [0.3, 0, -0.16],
      [0, 0, -0.32],
      [-0.3, 0, -0.16],
      [-0.3, 0, 0.16],
    ];
    const g = keep(new BufferGeometry().setFromPoints([...hex, hex[0]].map((p) => new Vector3(...p))));
    frame.add(new Line(g, silverLineMat));
    for (const sg of [-1, 1]) frame.add(silverShaftZ(0.016, 0.5, 8, sg * 0.57));
    frame.add(trapPlates);
    trapbar.add(frame);
  }
  let barLoadKey = "\0";
  const rebuildBars = (f: Frame) => {
    const key = loadingKey(f.s.loading, f.s.unit);
    if (key === barLoadKey) return;
    barLoadKey = key;
    const oneEnd = !!f.s.loading?.oneEnd;
    clearPlates(barbellPlates);
    clearPlates(smallBarPlates);
    clearPlates(ezBarPlates);
    clearPlates(trapPlates);
    fillSleeve(barbellPlates, barDiscs(f.s.loading, f.s.unit, false), oneEnd, 0.5);
    fillSleeve(smallBarPlates, barDiscs(f.s.loading, f.s.unit, true), oneEnd, 0.42);
    fillSleeve(ezBarPlates, barDiscs(f.s.loading, f.s.unit, true), oneEnd, 0.42);
    fillSleeve(trapPlates, trapDiscs(f.s.loading, f.s.unit), oneEnd, 0.42);
  };
  const withPoleLoad = (props: Prop[], f: Frame): Prop[] => {
    const discs = poleDiscs(f.s.loading, f.s.unit);
    if (discs === null) return props;
    // machine levers set plate: 0 — never paint the lifter's bar plates on them
    return props.map((p) => (p.kind === "pole" && p.plate !== 0 ? { ...p, plates: discs, plate: undefined } : p));
  };
  const bells = [new Group(), new Group()];
  let bellLoadKey = "\0";
  /** Silver handle + black hex heads; size and white stamp follow one-hand weight (experiment, Melvin 2026-12-07). */
  const rebuildBells = (f: Frame) => {
    const unit: Unit = f.s.unit === "kg" ? "kg" : "lb";
    const weight = f.s.bellWeight != null && Number.isFinite(f.s.bellWeight) ? f.s.bellWeight : decorativeBellWeight(unit);
    const key = bellKey(weight, unit);
    if (key === bellLoadKey) return;
    bellLoadKey = key;
    const size = bellHeadSize(weight, unit);
    const label = { num: size.labelNum, unit: size.labelUnit };
    for (const g of bells) {
      for (const c of [...g.children]) {
        g.remove(c);
        disposeLoadChild(c);
      }
      g.add(bellHandle(size.handleR, size.handle));
      for (const sg of [-1, 1] as const) g.add(hexBellHead(size.r, size.w, sg * size.z, label));
    }
  };
  // Purple kettlebell, higher subdiv so the bell reads round (Melvin, 2026-12-01) — every load:"kettlebell" motion.
  const makeKettlebell = () => {
    const g = new Group();
    const bellG = keep(new IcosahedronGeometry(0.09, 3));
    const bell = new Mesh(bellG, plateMatFor(DEMO_COLOURS.kettlebell));
    bell.position.y = -0.1;
    bell.renderOrder = 2;
    g.add(bell);
    // Coarse edges only — full subdiv edges would look like a wire cage.
    const bellRim = new LineSegments(keep(new EdgesGeometry(keep(new IcosahedronGeometry(0.09, 1)), 18)), steelMat);
    bellRim.position.y = -0.1;
    g.add(bellRim);
    const handleG = keep(new TorusGeometry(0.055, 0.01, 8, 20));
    const handle = new Mesh(handleG, plateMatFor(DEMO_COLOURS.kettlebell));
    handle.position.y = -0.02;
    handle.renderOrder = 2;
    g.add(handle);
    const handleRim = new LineSegments(keep(new EdgesGeometry(handleG, 18)), steelMat);
    handleRim.position.y = -0.02;
    g.add(handleRim);
    return g;
  };
  const kbs = [makeKettlebell(), makeKettlebell()];
  // Ab wheel: red tire (stands out on the dark stage) with a steel axle — shared by every
  // load:"wheel" motion (ab-wheel, standing/side rollout, and the ring cousins that reuse it).
  const wheel = new Group();
  {
    const tireG = keep(new TorusGeometry(0.09, 0.028, 8, 28));
    const tire = new Mesh(tireG, plateMatFor(DEMO_COLOURS.wheel));
    tire.renderOrder = 2;
    wheel.add(tire);
    const rim = keep(new EdgesGeometry(tireG, 18));
    wheel.add(new LineSegments(rim, steelMat));
    wheel.add(cylZ(0.012, 0.36, 6, 0));
  }
  // Medicine ball: solid blue, higher subdiv so it reads round (Melvin, 2026-12-01).
  const ball = new Group();
  {
    const ballG = keep(new IcosahedronGeometry(0.12, 3));
    const mesh = new Mesh(ballG, plateMatFor(DEMO_COLOURS.ball));
    mesh.renderOrder = 2;
    ball.add(mesh);
    // Coarse edges only — full subdiv edges would look like a wire cage.
    ball.add(new LineSegments(keep(new EdgesGeometry(keep(new IcosahedronGeometry(0.12, 1)), 18)), steelMat));
  }
  const handleGeo = keep(new BufferGeometry());
  handleGeo.setAttribute("position", new BufferAttribute(new Float32Array(6), 3));
  const handle = new LineSegments(handleGeo, silverLineMat);
  handle.frustumCulled = false;
  for (const o of [barbell, smallBar, ezbar, trapbar, ...bells, ...kbs, wheel, ball, handle]) {
    o.visible = false;
    fig.add(o);
  }
  // props and cables (rebuilt when the exercise changes)
  const propGroup = new Group();
  fig.add(propGroup);
  let cables: { line: LineSegments; from: Anchor; to: Anchor; riseTo: number }[] = [];
  let followers: { obj: Object3D; at: Vec; follow: Anchor }[] = [];
  let risers: { obj: Object3D; at: Vec; rise: number }[] = [];
  let ropes: { mesh: Mesh; geo: BufferGeometry; p: RopeProp }[] = [];
  let poles: { line: LineSegments; p: PoleProp }[] = [];
  let landmines: { group: Group; shaft: Group; plates: Group; p: PoleProp; past: number }[] = [];
  let bands: { mesh: Mesh; geo: BufferGeometry; p: BandProp }[] = [];
  const ROPE_N = 32;
  /** Battle-rope tube radius in metres (reads as a real rope, not a flat ribbon; Melvin, 2026-12-01). */
  const ROPE_RADIUS = 0.022;
  const ROPE_RADIAL = 8;
  const buildProps = (props: Prop[], f: Frame) => {
    for (const c of [...propGroup.children]) {
      propGroup.remove(c);
      disposeLoadChild(c);
    }
    cables = [];
    followers = [];
    risers = [];
    ropes = [];
    poles = [];
    landmines = [];
    bands = [];
    for (const p of props) {
      if (p.kind === "box") {
        const g = new BoxGeometry(p.size[0], p.size[1], p.size[2]);
        const eg = new EdgesGeometry(g, 1);
        let obj: Object3D;
        if (p.color) {
          const filled = new Group();
          const mesh = new Mesh(g, plateMatFor(p.color));
          mesh.renderOrder = 2;
          filled.add(mesh);
          filled.add(new LineSegments(eg, steelMat));
          obj = filled;
        } else if (p.steel) {
          // Bright steel fill + edges so weight-stack plates read like the bars.
          const filled = new Group();
          const mesh = new Mesh(g, plateMatFor(DEMO_COLOURS.steel));
          mesh.renderOrder = 2;
          filled.add(mesh);
          filled.add(new LineSegments(eg, steelMat));
          obj = filled;
        } else {
          g.dispose();
          obj = new LineSegments(eg, propMat);
        }
        obj.position.set(...p.at);
        obj.rotation.z = ((p.tilt ?? 0) * Math.PI) / 180;
        propGroup.add(obj);
        if (p.follow) followers.push({ obj, at: p.at, follow: p.follow });
        if (p.rise) risers.push({ obj, at: p.at, rise: p.rise });
      } else if (p.kind === "rail") {
        // Bars / pull-up bars / uprights: silver fill by default (Melvin, 2026-12-01).
        const color = p.color ?? PLATE_FILL.silver;
        const g = new CylinderGeometry(0.02, 0.02, p.length, 12, 1, false);
        if (p.axis === "x") g.rotateZ(Math.PI / 2);
        else if (p.axis !== "y") g.rotateX(Math.PI / 2);
        const mesh = new Mesh(g, plateMatFor(color));
        mesh.position.set(...p.at);
        mesh.renderOrder = 2;
        propGroup.add(mesh);
        const rim = new EdgesGeometry(g, 18);
        const e = new LineSegments(rim, steelMat);
        e.position.set(...p.at);
        propGroup.add(e);
      } else if (p.kind === "rope") {
        // Cylindrical tube along the wave path (Melvin, 2026-12-01).
        const { pos, idx } = ropeTube(
          Array.from({ length: ROPE_N + 1 }, () => [0, 0, 0] as Vec),
          ROPE_RADIUS,
          ROPE_RADIAL,
        );
        const g = new BufferGeometry();
        const posAttr = new BufferAttribute(pos, 3);
        posAttr.setUsage(DynamicDrawUsage);
        g.setAttribute("position", posAttr);
        g.setIndex(new BufferAttribute(idx, 1));
        const mesh = new Mesh(g, plateMatFor(DEMO_COLOURS.rope));
        mesh.renderOrder = 2;
        mesh.frustumCulled = false;
        propGroup.add(mesh);
        ropes.push({ mesh, geo: g, p });
      } else if (p.kind === "pole" && p.plate !== 0) {
        // T-bar and landmine bars: the same solid silver shaft and coloured, stamped plates as the
        // other barbells, loaded on one end only. Machine levers (plate: 0) keep their own lines.
        const group = new Group();
        group.name = "landmine";
        const shaft = plateZ(0.018, 1, 12, 0, PLATE_FILL.silver, false);
        group.add(shaft);
        const plates = new Group();
        group.add(plates);
        const loaded = f.s.loading?.oneEnd && f.s.unit ? barDiscs(f.s.loading, f.s.unit, false) : null;
        const decorative = barDiscs(null, f.s.unit, false)[0]!;
        const discs: readonly DemoDisc[] = loaded ?? [{ ...decorative, r: p.plate ?? decorative.r }];
        const pastSleeve = p.sleeve === "past";
        const sign = pastSleeve ? 1 : -1;
        let along = pastSleeve ? 0.07 : 0.12;
        if (discs.length) {
          plates.add(plateZ(0.03, 0.03, 12, sign * (along - 0.015), PLATE_FILL.silver, false));
        }
        for (const d of discs) {
          const label = d.labelNum && d.labelUnit ? { num: d.labelNum, unit: d.labelUnit, ink: d.labelInk ?? "light" } : undefined;
          plates.add(plateZ(d.r, d.w, 36, sign * (along + d.w / 2), d.color, false, label));
          along += d.w;
        }
        // Leave a short length of sleeve beyond the plates, as on the other barbells.
        const past = pastSleeve && discs.length ? Math.max(p.past, along + 0.08) : p.past;
        propGroup.add(group);
        if (Array.isArray(p.from) && p.from[1] <= 0.05) {
          // A floor pivot shows where the bar is anchored, even when perspective puts it behind the lifter.
          const base = new Group();
          base.position.set(p.from[0], 0, p.from[2]);
          const foot = new Mesh(new CylinderGeometry(0.075, 0.09, 0.025, 20), plateMatFor(DEMO_COLOURS.steel));
          foot.position.y = 0.0125;
          foot.renderOrder = 2;
          const hinge = new Mesh(new CylinderGeometry(0.035, 0.035, 0.1, 12), plateMatFor(PLATE_FILL.silver));
          hinge.rotation.x = Math.PI / 2;
          hinge.position.y = p.from[1];
          hinge.renderOrder = 2;
          base.add(foot, hinge);
          propGroup.add(base);
        }
        landmines.push({ group, shaft, plates, p, past });
      } else if (p.kind === "pole") {
        const g = new BufferGeometry();
        g.setAttribute("position", new BufferAttribute(new Float32Array(POLE_SEGMENTS * 6), 3));
        const line = new LineSegments(g, silverLineMat);
        line.frustumCulled = false;
        line.renderOrder = 1;
        propGroup.add(line);
        poles.push({ line, p });
      } else if (p.kind === "band") {
        // Filled green strip (not a steel cable line) so a stood-on band reads as rubber.
        const n = Math.max(2, (p.through.length - 1) * 3 + 1);
        const { pos, idx } = bandRibbon(
          Array.from({ length: n }, () => [0, 0, 0] as Vec),
          p.width ?? 0.07,
        );
        const g = new BufferGeometry();
        const posAttr = new BufferAttribute(pos, 3);
        posAttr.setUsage(DynamicDrawUsage);
        g.setAttribute("position", posAttr);
        g.setIndex(new BufferAttribute(idx, 1));
        const mesh = new Mesh(g, plateMatFor(p.color ?? DEMO_COLOURS.band));
        mesh.renderOrder = 2;
        mesh.frustumCulled = false;
        propGroup.add(mesh);
        bands.push({ mesh, geo: g, p });
      } else {
        const g = new BufferGeometry();
        g.setAttribute("position", new BufferAttribute(new Float32Array(6), 3));
        const line = new LineSegments(g, steelMat);
        line.frustumCulled = false;
        propGroup.add(line);
        cables.push({ line, from: p.from, to: p.to, riseTo: p.riseTo ?? 0 });
      }
    }
  };
  // heart: a wireframe heart on the chest that beats with live heart rate
  const heart = new Group();
  const heartMat = keep(
    new LineBasicMaterial({ color: new Color("#ff3b5c"), transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false }),
  );
  {
    const curve = (k: number, rot: number) => {
      const pts: Vector3[] = [];
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 2;
        const x = 16 * Math.sin(t) ** 3,
          y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        pts.push(new Vector3(Math.sin(rot) * x * k, y * k, Math.cos(rot) * x * k));
      }
      return new Line(keep(new BufferGeometry().setFromPoints(pts)), heartMat);
    };
    for (const [k, r] of [
      [0.0045, 0],
      [0.0034, 0],
      [0.0022, 0],
      [0.0045, 0.6],
      [0.0045, -0.6],
    ])
      heart.add(curve(k, r));
    const glow = new Mesh(
      keep(new IcosahedronGeometry(0.045, 1)),
      keep(
        new ShaderMaterial({
          uniforms: { uOp: { value: 1 } },
          vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: "uniform float uOp; void main(){ gl_FragColor = vec4(1.0, 0.23, 0.36, 0.5 * uOp); }",
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      ),
    );
    heart.add(glow);
  }
  heart.visible = false;
  heart.renderOrder = 6;
  fig.add(heart);

  // bar path
  const pathGeo = keep(new BufferGeometry());
  pathGeo.setAttribute("position", new BufferAttribute(new Float32Array(41 * 3), 3));
  const pathLine = new Line(
    pathGeo,
    keep(new LineDashedMaterial({ color: new Color(DEMO_COLOURS.steel), dashSize: 0.02, gapSize: 0.025, transparent: true, opacity: 0.9 })),
  );
  pathLine.frustumCulled = false;
  fig.add(pathLine);

  // floor: glow rings and a faint grid
  const floor = new Group();
  scene.add(floor);
  for (const [r, op] of [
    [0.35, 0.5],
    [0.6, 0.32],
    [0.9, 0.18],
    [1.25, 0.09],
  ]) {
    const pts: Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    floor.add(
      new Line(
        keep(new BufferGeometry().setFromPoints(pts)),
        keep(new LineBasicMaterial({ color: cHolo, transparent: true, opacity: op, blending: AdditiveBlending, depthWrite: false })),
      ),
    );
  }
  const grid = new GridHelper(3, 24, cHolo, cHolo);
  (grid.material as LineBasicMaterial).transparent = true;
  (grid.material as LineBasicMaterial).opacity = 0.06;
  floor.add(grid);
  keep(grid.geometry);
  keep(grid.material as LineBasicMaterial);

  // which muscles each part's inner geometry covers; rebuilt when the paint changes
  const innerKey = new Map<string, unknown>();
  const drawInner = (m: Frame["meshes"][number], inner: Inner, s: Frame["s"], vis: boolean) => {
    const on = vis && !!s.paint;
    inner.glow.visible = on;
    // a hidden core inside the muscles, so the far side's muscles don't show through
    inner.core.visible = on;
    if (!on) return;
    const { NT, M } = m.P;
    const picked = (k: number) => {
      const r = m.which[k]!;
      return !!s.picked && !!s.selected?.length && r >= 0 && s.selected.includes(REGIONS[r]!.id);
    };
    const keep = (k: number) => m.which[k] >= 0 && m.weights[k] > 0.25;
    if (innerKey.get(m.P.name) !== s.paint) {
      innerKey.set(m.P.name, s.paint);
      const t: number[] = [];
      // a triangle that spans two muscles is left out, so each muscle stands apart with a groove between
      const same = (x: number, y: number) => m.which[x] === m.which[y];
      for (let i = 0; i < inner.tris.length; i += 3) {
        const [x, y, z] = [inner.tris[i], inner.tris[i + 1], inner.tris[i + 2]];
        if (keep(x) && keep(y) && keep(z) && same(x, y) && same(y, z)) t.push(x, y, z);
      }
      inner.geo.setIndex(t);
    }
    // pull each ring's muscle vertices toward the ring's centre
    const a = inner.pos.array as Float32Array,
      co = inner.corePos.array as Float32Array;
    for (let i = 0; i < NT; i++) {
      let cx = 0,
        cy = 0,
        cz = 0;
      for (let j = 0; j < M; j++) {
        const k = (i * M + j) * 3;
        cx += m.pos[k];
        cy += m.pos[k + 1];
        cz += m.pos[k + 2];
      }
      cx /= M;
      cy /= M;
      cz /= M;
      for (let j = 0; j < M; j++) {
        const v = i * M + j,
          k = v * 3;
        // a muscle belly: its middle sits just under the skin, its edges sink toward the bone
        // a picked muscle swells up to the skin, so a small one reads bigger
        const f = INSET + 0.17 * Math.min(1, m.weights[v]) + (picked(v) ? 0.09 : 0);
        co[k] = cx + (m.pos[k] - cx) * 0.62;
        co[k + 1] = cy + (m.pos[k + 1] - cy) * 0.62;
        co[k + 2] = cz + (m.pos[k + 2] - cz) * 0.62;
        a[k] = cx + (m.pos[k] - cx) * f;
        a[k + 1] = cy + (m.pos[k + 1] - cy) * f;
        a[k + 2] = cz + (m.pos[k + 2] - cz) * f;
      }
    }
    inner.pos.needsUpdate = true;
    inner.corePos.needsUpdate = true;
    inner.geo.computeVertexNormals();
    const c = inner.col.array as Float32Array,
      h = inner.hatch.array as Float32Array,
      sel = inner.sel.array as Float32Array;
    for (let k = 0; k < m.weights.length; k++) {
      const r = m.which[k],
        pc = r >= 0 ? paintCols[r] : null;
      const id = r >= 0 ? REGIONS[r].id : null;
      const on = picked(k);
      sel[k] = on ? 1 : 0;
      if (!s.picked) {
        // Today's focus muscles: brighter, with the rest dimmed but still in their colours
        const lit = s.selected?.length ? (id && s.selected.includes(id) ? 1.3 : 0.35) : 1;
        c[k * 3] = (pc?.r ?? 0) * lit;
        c[k * 3 + 1] = (pc?.g ?? 0) * lit;
        c[k * 3 + 2] = (pc?.b ?? 0) * lit;
      } else if (!on) {
        // the rest fade to a dim grey, so the picked muscle is the only colour on the figure
        const g = (((pc?.r ?? 0) + (pc?.g ?? 0) + (pc?.b ?? 0)) / 3) * 0.16;
        c[k * 3] = g;
        c[k * 3 + 1] = g * 1.05;
        c[k * 3 + 2] = g * 1.2;
      } else {
        c[k * 3] = pc?.r ?? 0;
        c[k * 3 + 1] = pc?.g ?? 0;
        c[k * 3 + 2] = pc?.b ?? 0;
      }
      h[k] = id ? (s.hatch?.[id] ?? 0) : 0;
    }
    inner.col.needsUpdate = true;
    inner.sel.needsUpdate = true;
    inner.hatch.needsUpdate = true;
  };

  let paintFor: Frame["s"]["paint"] = undefined;
  let paintCols: (Color | null)[] = [];

  const place = (o: { position: Vector3 }, p: Vec) => o.position.set(p[0], p[1], p[2]);
  const Z_AXIS = new Vector3(0, 0, 1);
  const landX = new Vector3(),
    landY = new Vector3(),
    landZ = new Vector3(),
    landBasis = new Matrix4();
  const bellDir = new Vector3();
  const kbX = new Vector3(),
    kbY = new Vector3(),
    kbZ = new Vector3(),
    kbBasis = new Matrix4();

  return {
    resize(w, h, dpr) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    },
    draw(f) {
      ensureParts(f);
      const { s, J } = f;
      // Painted muscles (the recovery map) keep the neutral glass shell so recovery bands stay clear and colour-blind safe.
      const skin: DemoSkin = s.paint ? "holo" : (s.skin ?? figureSkin());
      const family = demoSkinFamily(skin);
      if (skin !== skinFor) {
        skinFor = skin;
        applySkin(skin);
      } else if (family === "holo" && skin === "holo") {
        cHolo.set(figureColour());
      }
      if (f.changed) {
        // Plates and dumbbell heads (with their stamped label canvases) only for a lift that shows them: the recovery
        // map and the health twin stand with no load, and building every bar's labelled plates there held the Body
        // tab's first paint for up to 2 s on phones (speed.md "The Body tab's figure"). The keys stay put, so the
        // first loaded lift still builds them.
        const load = f.motion.load;
        if (load === "barbell" || load === "ezbar" || load === "trapbar") rebuildBars(f);
        if (load === "dumbbell") rebuildBells(f);
        buildProps(withPoleLoad(f.motion.props?.(f.body) ?? [], f), f);
        const a = pathGeo.attributes.position.array as Float32Array;
        f.path.forEach((p, i) => {
          a[i * 3] = p[0];
          a[i * 3 + 1] = p[1];
          a[i * 3 + 2] = p[2] + (f.motion.load === "barbell" || f.motion.load === "ezbar" ? 0.7 : 0);
        });
        pathGeo.attributes.position.needsUpdate = true;
        pathLine.computeLineDistances();
        floor.position.set(f.cam.target[0], 0, f.cam.target[2]);
        // Extend the floor under the landmine's pivot so the anchored end visibly rests on it.
        let floorScale = 1;
        for (const lm of landmines) {
          if (!Array.isArray(lm.p.from)) continue;
          const v = placeVec(lm.p.from, f.roll, f.place.lift, f.place.shiftZ, f.yaw);
          const reach = Math.max(Math.abs(v[0] - f.cam.target[0]), Math.abs(v[2] - f.cam.target[2])) + 0.3;
          floorScale = Math.max(floorScale, reach / 1.5);
        }
        grid.scale.set(floorScale, 1, floorScale);
      }
      // yaw first, then roll (three.js's default XYZ order applies Y before X), as placeVec does
      fig.rotation.x = (f.roll * Math.PI) / 180;
      fig.rotation.y = (f.yaw * Math.PI) / 180;
      fig.position.set(0, f.place.lift, f.place.shiftZ);
      const pulse = s.muscles ? (s.highlight ? 0.85 : 0.45 + 0.55 * f.effort) : 0;
      // painted muscles (the recovery map): parse each muscle's colour once per change
      if (f.changed || paintFor !== s.paint) {
        paintFor = s.paint;
        paintCols = REGIONS.map((r) => (s.paint?.[r.id] ? new Color(s.paint[r.id]) : null));
      }
      diagMat.opacity = family === "hybrid" ? (s.paint ? 0.35 : 0.08) : s.paint ? 0.7 : 0.16;
      wireMat.opacity = family === "hybrid" ? (s.skeleton ? 0.18 : 0.28) : s.skeleton ? 0.32 : 0.55;
      hybridMat.uniforms.uOp.value = s.skeleton ? 0.55 : 1;
      hybridHairMat.uniforms.uOp.value = s.skeleton ? 0.55 : 1;
      const poleDepth = poles.length > 0 || landmines.length > 0;
      for (const m of f.meshes) {
        const p = parts.get(m.P.name)!;
        const vis = m.P.kind !== "hair" || !!f.body.hair;
        p.shell.visible = vis;
        // Depth wall for straddled landmine / T-bar shafts (shell itself doesn't write depth).
        p.depth.visible = vis && poleDepth && POLE_DEPTH.test(m.P.name);
        // wire/diag follow the skin style; matte hides them, hybrid keeps a faint wire
        if (!vis) {
          p.wire.visible = false;
          p.diag.visible = false;
        } else if (family === "matte") {
          p.wire.visible = false;
          p.diag.visible = false;
        } else if (family === "hybrid") {
          p.wire.visible = m.P.kind !== "hair";
          p.diag.visible = m.P.kind !== "hair";
        } else {
          p.wire.visible = true;
          p.diag.visible = true;
        }
        if (!vis) {
          p.inner.glow.visible = false;
          p.inner.core.visible = false;
          continue;
        }
        p.pos.needsUpdate = true;
        p.gS.computeVertexNormals();
        const c = p.col.array as Float32Array,
          d = p.colD.array as Float32Array;
        if (s.paint) {
          // glass skin over the muscles: a faint neutral wireframe, no colour on the surface, except over a
          // picked muscle, whose skin lights up in its colour like an outline
          for (let k = 0; k < m.weights.length; k++) {
            const r = m.which[k]!;
            const pc = r >= 0 && m.weights[k]! > 0.25 && s.picked && s.selected?.includes(REGIONS[r]!.id) ? paintCols[r] : null;
            if (pc) {
              c[k * 3] = Math.min(1, pc.r * 1.1);
              c[k * 3 + 1] = Math.min(1, pc.g * 1.1);
              c[k * 3 + 2] = Math.min(1, pc.b * 1.1);
            } else {
              // with a muscle picked, the rest of the skin steps back too
              const dim = s.picked && s.selected?.length ? 0.55 : 1;
              c[k * 3] = cBase.r * 0.32 * dim;
              c[k * 3 + 1] = cBase.g * 0.34 * dim;
              c[k * 3 + 2] = cBase.b * 0.4 * dim;
            }
            d[k * 3] = c[k * 3] * 0.4;
            d[k * 3 + 1] = c[k * 3 + 1] * 0.4;
            d[k * 3 + 2] = c[k * 3 + 2] * 0.4;
          }
        } else if (family === "matte" || family === "hybrid") {
          // aColor is the muscle tint weight for the skin shaders (0 = bare flesh)
          for (let k = 0; k < m.weights.length; k++) {
            const w = Math.min(1, m.weights[k] * pulse * 1.5);
            c[k * 3] = cEmber.r * w;
            c[k * 3 + 1] = cEmber.g * w;
            c[k * 3 + 2] = cEmber.b * w;
            d[k * 3] = cHolo.r * (0.25 + 0.55 * w);
            d[k * 3 + 1] = cHolo.g * (0.25 + 0.55 * w);
            d[k * 3 + 2] = cHolo.b * (0.25 + 0.55 * w);
          }
        } else {
          for (let k = 0; k < m.weights.length; k++) {
            const w = Math.min(1, m.weights[k] * pulse * 1.7);
            c[k * 3] = cHolo.r + (cEmber.r - cHolo.r) * w;
            c[k * 3 + 1] = cHolo.g + (cEmber.g - cHolo.g) * w;
            c[k * 3 + 2] = cHolo.b + (cEmber.b - cHolo.b) * w;
          }
          d.set(c);
        }
        p.col.needsUpdate = true;
        p.colD.needsUpdate = true;
        drawInner(m, p.inner, s, vis);
      }
      // loads
      const load = f.motion.load,
        hold = f.motion.hold ?? "each";
      const small = (f.motion.plates ?? 1) < 1;
      barbell.visible = load === "barbell" && !!J.bar && !small;
      smallBar.visible = load === "barbell" && !!J.bar && small;
      ezbar.visible = load === "ezbar" && !!J.bar;
      trapbar.visible = load === "trapbar" && !!J.bar;
      if (J.bar) {
        place(barbell, J.bar);
        place(smallBar, J.bar);
        place(ezbar, J.bar);
        place(trapbar, J.bar);
      }
      const hands = [J.handL, J.handR];
      const mid: Vec = [(J.handL[0] + J.handR[0]) / 2, (J.handL[1] + J.handR[1]) / 2, (J.handL[2] + J.handR[2]) / 2];
      const feet = hold === "feet" ? feetLoad(J) : null;
      const set = (objs: Group[], on: boolean) =>
        objs.forEach((o, i) => {
          o.visible = on && (hold === "each" || (hold === "R" && i === 1) || ((hold === "centre" || hold === "feet") && i === 0));
          place(o, feet ? feet.at : hold === "centre" ? mid : hands[i]!);
          if (o === kbs[i]) {
            // handle along local x, bell down local y: turn both onto the lift's (kbFrame)
            const k = kbFrame(J, hold, i === 1, f.motion.bells, f.motion.bottomsUp);
            kbX.set(...k.bar);
            kbY.set(-k.bell[0], -k.bell[1], -k.bell[2]);
            kbZ.crossVectors(kbX, kbY);
            o.quaternion.setFromRotationMatrix(kbBasis.makeBasis(kbX, kbY, kbZ));
            return;
          }
          if (o !== bells[i]) return;
          if (feet) o.quaternion.setFromUnitVectors(Z_AXIS, new Vector3(...feet.dir));
          else if (hold === "centre") o.rotation.set(Math.PI / 2, 0, 0);
          // one dumbbell in both hands stands upright; otherwise the grip decides
          else o.quaternion.setFromUnitVectors(Z_AXIS, bellDir.set(...bellAxis(f.motion.bells, i === 0 ? J.elbowL : J.elbowR, hands[i]!)));
        });
      set(bells, load === "dumbbell");
      set(kbs, load === "kettlebell");
      ball.visible = load === "ball";
      place(ball, mid);
      wheel.visible = load === "wheel";
      place(wheel, [mid[0], 0.1, mid[2]]);
      handle.visible = load === "handle";
      if (handle.visible) {
        const a = handleGeo.attributes.position.array as Float32Array;
        a.set(J.handL, 0);
        a.set(J.handR, 3);
        handleGeo.attributes.position.needsUpdate = true;
      }
      for (const c of cables) {
        const a = c.line.geometry.attributes.position.array as Float32Array;
        a.set(anchorAt(J, c.from), 0);
        const to = anchorAt(J, c.to);
        a.set(c.riseTo ? [to[0], to[1] + c.riseTo * f.d, to[2]] : to, 3);
        c.line.geometry.attributes.position.needsUpdate = true;
      }
      for (const b of bands) {
        const { pos, idx } = bandRibbon(bandPath(b.p, J), b.p.width ?? 0.07);
        const attr = b.geo.getAttribute("position") as BufferAttribute;
        if (attr.array.length !== pos.length) {
          // a band wrapped behind the back has more points than its through anchors (the band chest press threw
          // on every frame writing past the end; 2026-12-03), so the buffer takes the path's own size
          const fresh = new BufferAttribute(pos, 3);
          fresh.setUsage(DynamicDrawUsage);
          b.geo.setAttribute("position", fresh);
        } else {
          (attr.array as Float32Array).set(pos);
          attr.needsUpdate = true;
        }
        // Path length is stable for a given prop; only rewrite indices if the buffer grew.
        if ((b.geo.getIndex()?.array.length ?? 0) !== idx.length) b.geo.setIndex(new BufferAttribute(idx, 1));
        b.geo.computeVertexNormals();
      }
      for (const r of ropes) {
        const { pos } = ropeTube(ropePoints(r.p, J, ROPE_N), ROPE_RADIUS, ROPE_RADIAL);
        const attr = r.geo.getAttribute("position") as BufferAttribute;
        (attr.array as Float32Array).set(pos);
        attr.needsUpdate = true;
        r.geo.computeVertexNormals();
      }
      for (const pl of poles) {
        const a = pl.line.geometry.attributes.position.array as Float32Array;
        poleSegments(pl.p, J).forEach(([u, v], i) => {
          a.set(u, i * 6);
          a.set(v, i * 6 + 3);
        });
        pl.line.geometry.attributes.position.needsUpdate = true;
      }
      for (const lm of landmines) {
        const a = anchorAt(J, lm.p.from),
          h = anchorAt(J, lm.p.to);
        lm.group.position.set(...a);
        landZ.set(h[0] - a[0], h[1] - a[1], h[2] - a[2]);
        const distance = landZ.length();
        if (distance > 1e-6) landZ.divideScalar(distance);
        else landZ.set(0, 0, 1);
        // Keep the plate stamps upright as the bar tilts.
        landY.set(0, 1, 0).addScaledVector(landZ, -landZ.y);
        if (landY.lengthSq() < 1e-6) landY.set(1, 0, 0).addScaledVector(landZ, -landZ.x);
        landY.normalize();
        landX.crossVectors(landY, landZ).normalize();
        lm.group.quaternion.setFromRotationMatrix(landBasis.makeBasis(landX, landY, landZ));
        const length = distance + lm.past;
        lm.shaft.scale.z = length;
        lm.shaft.position.z = length / 2;
        lm.plates.position.z = distance;
      }
      for (const fl of followers) {
        const p = anchorAt(J, fl.follow);
        fl.obj.position.set(p[0] + fl.at[0], p[1] + fl.at[1], p[2] + fl.at[2]);
      }
      for (const r of risers) {
        r.obj.position.set(r.at[0], r.at[1] + r.rise * f.d, r.at[2]);
      }
      heart.visible = !!f.heart;
      if (f.heart) {
        place(heart, f.heart.at);
        heart.scale.setScalar(1 + 0.4 * f.heart.beat);
        heartMat.opacity = 0.45 + 0.55 * f.heart.beat;
        ((heart.children[heart.children.length - 1] as Mesh).material as ShaderMaterial).uniforms.uOp.value = 0.3 + 0.7 * f.heart.beat;
      }
      // overlays
      skel.visible = s.skeleton;
      if (s.skeleton) {
        skelPos.array.set(f.skel.arr.subarray(0, f.skel.count * 6));
        skelGeo.setDrawRange(0, f.skel.count * 2);
        skelPos.needsUpdate = true;
      }
      shellMat.uniforms.uOp.value = s.skeleton ? 0.6 : 1;
      if (family === "holo") wireMat.opacity = s.skeleton ? 0.32 : 0.55;
      pathLine.visible = s.path;
      // camera
      const { yaw, pitch, target, distance } = f.cam;
      const yr = (yaw * Math.PI) / 180,
        pr = (pitch * Math.PI) / 180;
      camera.position.set(
        target[0] + Math.sin(yr) * Math.cos(pr) * distance,
        target[1] + Math.sin(pr) * distance,
        target[2] + Math.cos(yr) * Math.cos(pr) * distance,
      );
      camera.lookAt(target[0], target[1], target[2]);
      renderer.render(scene, camera);
    },
    dispose() {
      // forceContextLoss below fires webglcontextlost too: that one is ours, not a crash.
      canvas.removeEventListener("webglcontextlost", lost);
      for (const c of propGroup.children) disposeLoadChild(c);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
