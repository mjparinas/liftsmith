import { describe, expect, it, vi } from "vitest";

// The figure draws at a capped frame rate, so the frames in between must keep showing the last drawing: without
// preserveDrawingBuffer, Android's WebView showed a blank or white canvas between draws (the workout card flickered).
const seen: Record<string, unknown>[] = [];
vi.mock("three", async (importOriginal) => {
  const real = await importOriginal<typeof import("three")>();
  class WebGLRenderer {
    constructor(opts: Record<string, unknown>) {
      seen.push(opts);
      throw new Error("no WebGL in tests");
    }
  }
  return { ...real, WebGLRenderer };
});

describe("createScene3D", () => {
  it("keeps the drawing buffer between draws", async () => {
    const { createScene3D } = await import("./scene3d");
    expect(() => createScene3D({} as HTMLCanvasElement)).toThrow("no WebGL in tests");
    expect(seen[0]).toMatchObject({ alpha: true, preserveDrawingBuffer: true });
  });
});
