// @vitest-environment jsdom
import { Color, Mesh, Vector3, type MeshBasicMaterial, type Object3D } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";

import { discSize } from "@/lib/demo/barPlates";
import { loadFigure, perform } from "@/lib/demo/figure";
import { jointsAt, placement } from "@/lib/demo/mesh";
import { motionFor } from "@/lib/demo/motions";
import { anchorAt, BODIES } from "@/lib/demo/rig";
import { PLATE_FILL, type Loading } from "@/lib/plates";

import { type Frame } from "./engine";
import { newMeshes } from "./figureMesh";

const seen = vi.hoisted(() => ({ scene: null as Object3D | null }));

vi.mock("three", async (importOriginal) => {
  const real = await importOriginal<typeof import("three")>();
  class WebGLRenderer {
    constructor() {
      return new Proxy(this, {
        get: (t, k) =>
          k === "render"
            ? (scene: Object3D) => {
                seen.scene = scene;
                scene.updateMatrixWorld(true);
              }
            : k in t
              ? (t as Record<string | symbol, unknown>)[k]
              : () => {},
      });
    }
  }
  return { ...real, WebGLRenderer };
});

const figure = await loadFigure("male");

function frame(id: string, d: number, plates?: number[], bumper = false): Frame {
  const motion = motionFor(id);
  const body = BODIES.male;
  const place = placement(motion, body);
  const loading: Loading | null = plates ? { total: 100, perSide: plates, exact: true, oneEnd: true, bumper } : null;
  return {
    J: jointsAt(motion, body, d),
    d,
    effort: 0,
    cam: { yaw: 50, pitch: 10, target: [0, 1, 0], distance: 4, aspect: 1 },
    s: {
      exerciseId: id,
      body: "male",
      view: "three",
      skeleton: false,
      muscles: true,
      path: false,
      speed: 1,
      playing: false,
      fps: 30,
      loading,
      unit: "lb",
    },
    motion,
    body,
    place,
    roll: place.roll(d),
    yaw: place.yaw(d),
    meshes: newMeshes(perform(id, body, figure), {}),
    skel: { arr: new Float32Array(0), count: 0 },
    changed: true,
    path: [],
    heart: null,
  };
}

function landmine() {
  const found = seen.scene?.getObjectByName("landmine");
  expect(found).toBeDefined();
  return found!;
}

function solidMeshes(o: Object3D): Mesh[] {
  const out: Mesh[] = [];
  o.traverse((x) => {
    if ((x as Mesh).isMesh) out.push(x as Mesh);
  });
  return out;
}

describe("solid T-bar and landmine equipment", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    seen.scene = null;
  });

  it.each(["t-bar-row", "landmine-row", "landmine-press", "landmine-one-arm-row"])(
    "%s uses a solid silver bar and the loaded plates throughout the rep",
    async (id) => {
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
      const { createScene3D } = await import("./scene3d");
      const scene = createScene3D({ addEventListener() {}, removeEventListener() {} } as unknown as HTMLCanvasElement);
      const weights = [45, 25, 10];
      for (const d of [0, 0.5, 1]) {
        const f = frame(id, d, weights, true);
        f.changed = d === 0;
        scene.draw(f);
        const bar = landmine();
        const [shaft, stack] = bar.children;
        const silver = (solidMeshes(shaft!)[0]!.material as MeshBasicMaterial).color;
        expect(silver.getHex()).toBe(new Color(PLATE_FILL.silver).getHex());

        const p = f.motion.props!(f.body).find((q) => q.kind === "pole")!;
        if (p.kind !== "pole") throw new Error("missing landmine");
        const pivot = new Vector3(...anchorAt(f.J, p.from));
        const hands = new Vector3(...anchorAt(f.J, p.to));
        const dir = hands.clone().sub(pivot).normalize();
        expect(bar.getWorldPosition(new Vector3()).distanceTo(pivot)).toBeLessThan(1e-6);

        // One collar, then every plate on the loaded end only.
        expect(stack!.children).toHaveLength(weights.length + 1);
        weights.forEach((w, i) => {
          const plate = stack!.children[i + 1]!;
          const meshes = solidMeshes(plate);
          const size = discSize(w, "lb", 1, true);
          expect((meshes[0]!.material as MeshBasicMaterial).color.getHex()).toBe(new Color(size.color).getHex());
          const geometry = meshes[0]!.geometry as unknown as { parameters: { radiusTop: number; height: number } };
          expect(geometry.parameters.radiusTop).toBeCloseTo(size.r);
          expect(geometry.parameters.height).toBeCloseTo(size.w);
          expect(meshes).toHaveLength(3); // solid disc and a weight stamp on each face
          const at = plate.getWorldPosition(new Vector3());
          const fromHands = at.clone().sub(hands);
          const along = fromHands.dot(dir);
          expect(Math.sign(along)).toBe(p.sleeve === "past" ? 1 : -1);
          expect(fromHands.addScaledVector(dir, -along).length()).toBeLessThan(1e-6);
          const end = shaft!.localToWorld(new Vector3(0, 0, 0.5));
          expect(end.sub(at).dot(dir)).toBeGreaterThan(size.w / 2);
        });
      }

      // An empty bar keeps its shaft and removes the plates; switching to a machine removes the landmine.
      scene.draw(frame(id, 0, []));
      expect(landmine().children[1]!.children).toHaveLength(0);
      scene.draw(frame("machine-chest-press", 0));
      expect(seen.scene!.getObjectByName("landmine")).toBeUndefined();
      scene.dispose();
    },
  );

  it("shows a stamped decorative plate when the demo has no workout loading", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { createScene3D } = await import("./scene3d");
    const scene = createScene3D({ addEventListener() {}, removeEventListener() {} } as unknown as HTMLCanvasElement);
    scene.draw(frame("t-bar-row", 0));
    const stack = landmine().children[1]!;
    expect(stack.children).toHaveLength(2);
    expect(solidMeshes(stack.children[1]!)).toHaveLength(3);
    scene.dispose();
  });
});
