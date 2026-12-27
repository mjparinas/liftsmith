// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { loadFigure, perform } from "@/lib/demo/figure";
import { jointsAt, placement } from "@/lib/demo/mesh";
import { motionFor } from "@/lib/demo/motions";
import { BODIES } from "@/lib/demo/rig";

import { type DemoSettings, type Frame } from "./engine";
import { newMeshes } from "./figureMesh";

// The Body tab's figure (the recovery map and the health twin) stands with no load. Its first frame used to build every
// bar's labelled plates and a dumbbell anyway: six 1024² label canvases read back from the GPU, which held the tab's
// first paint for up to 2 s on phones (speed.md "The Body tab's figure"). Plates and dumbbells are built only for a lift
// that shows them.
vi.mock("three", async (importOriginal) => {
  const real = await importOriginal<typeof import("three")>();
  const noop = () => {};
  class WebGLRenderer {
    constructor() {
      return new Proxy(this, { get: (t, k) => (k in t ? (t as Record<string | symbol, unknown>)[k] : noop) });
    }
  }
  return { ...real, WebGLRenderer };
});

const figure = await loadFigure("male");

const fakeCanvas = () => ({ addEventListener: () => {}, removeEventListener: () => {} }) as unknown as HTMLCanvasElement;

const settings = (exerciseId: string | null): DemoSettings => ({
  exerciseId,
  body: "male",
  view: "front",
  skeleton: false,
  muscles: true,
  path: false,
  speed: 1,
  playing: false,
  fps: 30,
});

const frame = (exerciseId: string | null): Frame => {
  const motion = motionFor(exerciseId);
  const body = BODIES.male;
  const place = placement(motion, body);
  return {
    J: jointsAt(motion, body, 0),
    d: 0,
    effort: 0,
    cam: { yaw: 0, pitch: 10, target: [0, 1, 0], distance: 4, aspect: 1 },
    s: settings(exerciseId),
    motion,
    body,
    place,
    roll: 0,
    yaw: 0,
    meshes: newMeshes(perform(exerciseId, body, figure), {}),
    skel: { arr: new Float32Array(0), count: 0 },
    changed: true,
    path: [],
    heart: null,
  };
};

/** Label canvases made by the first frame of a fresh scene. */
async function canvasesForFirstFrame(exerciseId: string | null): Promise<number> {
  const { createScene3D } = await import("./scene3d");
  // jsdom has no 2D canvas; a null context still makes the canvas, which is what this counts.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  const scene = createScene3D(fakeCanvas());
  const make = vi.spyOn(document, "createElement");
  scene.draw(frame(exerciseId));
  const made = make.mock.calls.filter(([tag]) => tag === "canvas").length;
  scene.dispose();
  return made;
}

describe("loads on the 3D figure", () => {
  afterEach(() => vi.restoreAllMocks());

  it("builds no plates or dumbbells for a figure with no load (the Body tab)", async () => {
    expect(motionFor(null).load).toBe("none");
    expect(await canvasesForFirstFrame(null)).toBe(0);
  });

  it("still builds the stamped plates for a barbell lift", async () => {
    expect(motionFor("bench-press").load).toBe("barbell");
    expect(await canvasesForFirstFrame("bench-press")).toBeGreaterThan(0);
  });
});
