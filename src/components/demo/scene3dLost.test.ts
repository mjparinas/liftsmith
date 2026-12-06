import { describe, expect, it, vi } from "vitest";

// When the phone's graphics give out, the scene says so once, so the figure swaps to its still picture instead of
// three.js rebuilding it every time the context comes back (Android kept reloading the figure after a personal best).
// Our own dispose also loses the context on purpose; that one isn't reported.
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

function fakeCanvas() {
  const listeners = new Map<string, Set<() => void>>();
  return {
    addEventListener: (type: string, fn: () => void) => listeners.set(type, (listeners.get(type) ?? new Set()).add(fn)),
    removeEventListener: (type: string, fn: () => void) => listeners.get(type)?.delete(fn),
    fire: (type: string) => listeners.get(type)?.forEach((fn) => fn()),
  };
}

describe("createScene3D and a lost context", () => {
  it("reports a lost context, and not the one its own dispose causes", async () => {
    const { createScene3D } = await import("./scene3d");
    const canvas = fakeCanvas();
    const onLost = vi.fn();
    const scene = createScene3D(canvas as unknown as HTMLCanvasElement, onLost);
    canvas.fire("webglcontextlost");
    expect(onLost).toHaveBeenCalledTimes(1);
    scene.dispose();
    canvas.fire("webglcontextlost");
    expect(onLost).toHaveBeenCalledTimes(1);
  });
});
