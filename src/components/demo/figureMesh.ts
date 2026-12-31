import { figureMuscles, type Performer } from "@/lib/demo/figure";
import type { Moment } from "@/lib/demo/figure/natural";
import { ponytail, ponytailIndices } from "@/lib/demo/mesh";
import type { Muscle } from "@/lib/types";

// The figure as buffers a scene can draw: the body, and the woman's ponytail. The live demo, the still and the clips
// fill the same ones, so all three draw the same figure.

export interface MeshBuf {
  name: "body" | "hair";
  pos: Float32Array;
  /** How strongly each point belongs to a target muscle (0 to 1), and which one (an index into REGIONS, -1 for none). */
  weights: Float32Array;
  which: Int8Array;
  /** How far inside its muscle each point is (0 at the rim), so painted muscles fade out instead of ending in steps. */
  edge: Float32Array;
  /** The middle of the limb under each point: painted muscles are pulled in toward it. */
  cores: Float32Array;
  lines: Uint16Array;
  tris: Uint16Array;
}

/** Empty buffers for a performer, with the muscles to light already marked. A scene rebuilds only when it gets new ones. */
export function newMeshes(p: Performer, targets: Partial<Record<Muscle, number>>): MeshBuf[] {
  const F = p.figure;
  const blank = (name: MeshBuf["name"], n: number, mesh: Pick<MeshBuf, "lines" | "tris">): MeshBuf => ({
    name,
    pos: new Float32Array(n * 3),
    weights: new Float32Array(n),
    which: new Int8Array(n).fill(-1),
    edge: new Float32Array(n),
    cores: new Float32Array(n * 3),
    lines: mesh.lines,
    tris: mesh.tris,
  });
  const body = blank("body", F.n, F);
  figureMuscles(F, targets, body.weights, body.which, body.edge);
  if (!p.body.hair) return [body];
  const tail = ponytailIndices();
  return [body, blank("hair", tail.lines.reduce((a, b) => Math.max(a, b), 0) + 1, tail)];
}

/** Moves the buffers to a moment of the rep. `cores` only for painted muscles, which are the only thing that uses them. */
export function poseMeshes(p: Performer, at: Moment, meshes: MeshBuf[], cores = false) {
  for (const m of meshes)
    if (m.name === "body") p.skin(at, m.pos, cores ? m.cores : undefined);
    else ponytail(at.J, m.pos);
}
