import type { BodyKey, Vec } from "../rig";

// The two athletes the 3D figure is drawn from (docs/decisions/figure.md): a muscular man and an athletic woman, each
// one smooth mesh with three hand shapes (closed round a bar, relaxed, flat). They're made offline by
// scripts/figure-bake.mjs from a CC0 body and shipped as a small packed binary in a module of its own, so a figure
// works offline and in the phone apps, and only a screen that draws one downloads it.

/** What scripts/figure-bake.mjs writes. `data` is a base64 binary; `unpack` below is the one reader. */
export interface BakedBody {
  n: number;
  quads: number;
  fans: number;
  /** How many points move between the hand shapes. */
  hands: number;
  bones: string[];
  headC: number[];
  joints: Record<string, number[]>;
  data: string;
}

/** A body unpacked: its points at rest, which bones carry each point, and the mesh drawn between them. */
export interface Figure {
  n: number;
  bones: string[];
  joints: Record<string, Vec>;
  /** The middle of the skull, which rides on the rig's head joint. */
  headC: Vec;
  rest: Float32Array;
  /** Points whose place differs between hand shapes, then those places for the relaxed and the flat hand. */
  handAt: Uint16Array;
  relaxed: Float32Array;
  flat: Float32Array;
  /** Point i is carried by bones `bone[from[i]..from[i+1]]`, each by the share in `share` (adding up to 1). */
  from: Uint32Array;
  bone: Uint8Array;
  share: Float32Array;
  lines: Uint16Array;
  tris: Uint16Array;
}

/** Steps to the metre in the packed positions (must match scripts/figure-bake.mjs). */
const UNITS = 16000;

export function unpack(b: BakedBody): Figure {
  const raw = atob(b.data);
  let at = 0;
  const byte = () => raw.charCodeAt(at++);
  const vary = () => {
    let x = 0;
    for (let shift = 0; ; shift += 7) {
      const v = byte();
      x |= (v & 127) << shift;
      if (v < 128) return x;
    }
  };
  const zig = () => {
    const v = vary();
    return v & 1 ? -((v + 1) >> 1) : v >> 1;
  };
  const track = (count: number) => {
    const out = new Float32Array(count * 3);
    for (let k = 0; k < 3; k++) for (let i = 0, p = 0; i < count; i++) out[i * 3 + k] = (p += zig()) / UNITS;
    return out;
  };
  const rest = track(b.n);
  const handAt = new Uint16Array(b.hands);
  for (let i = 0, p = 0; i < b.hands; i++) handAt[i] = p += vary();
  const relaxed = track(b.hands);
  const flat = track(b.hands);
  const from = new Uint32Array(b.n + 1);
  const bone: number[] = [];
  const share: number[] = [];
  for (let i = 0; i < b.n; i++) {
    for (let c = vary(); c > 0; c--) {
      bone.push(byte());
      share.push(byte() / 255);
    }
    from[i + 1] = bone.length;
  }
  const tris = new Uint16Array(b.quads * 6 + b.fans * 3);
  const lines: number[] = [];
  const seen = new Set<number>();
  let p = 0;
  const next = () => (p += zig());
  let t = 0;
  for (let q = 0; q < b.quads; q++) {
    const f = [next(), next(), next(), next()] as const;
    tris.set([f[0], f[1], f[2], f[0], f[2], f[3]], t);
    t += 6;
    for (let k = 0; k < 4; k++) {
      const x = f[k]!;
      const y = f[(k + 1) % 4]!;
      const key = Math.min(x, y) * 65536 + Math.max(x, y);
      if (seen.has(key)) continue;
      seen.add(key);
      lines.push(x, y);
    }
  }
  for (; t < tris.length; t++) tris[t] = next();
  return {
    n: b.n,
    bones: b.bones,
    joints: b.joints as Record<string, Vec>,
    headC: b.headC as Vec,
    rest,
    handAt,
    relaxed,
    flat,
    from,
    bone: Uint8Array.from(bone),
    share: Float32Array.from(share),
    lines: Uint16Array.from(lines),
    tris,
  };
}

const loaded: Partial<Record<BodyKey, Figure>> = {};
const loading: Partial<Record<BodyKey, Promise<Figure>>> = {};

/** The body if it's already here (after `loadFigure`), without waiting. */
export const figureNow = (key: BodyKey): Figure | null => loaded[key] ?? null;

/** Fetches and unpacks a body once; everyone after that shares it. A failed download is tried again next time. */
export function loadFigure(key: BodyKey): Promise<Figure> {
  return (loading[key] ??= (key === "female" ? import("./data/female") : import("./data/male")).then(
    ({ body }) => (loaded[key] = unpack(body)),
    (e: unknown) => {
      delete loading[key];
      throw e;
    },
  ));
}
