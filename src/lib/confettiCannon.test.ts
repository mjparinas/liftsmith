import { describe, expect, it, vi } from "vitest";

// The confetti draws on the page, never in a worker through an OffscreenCanvas: on Android's WebView that, beside the
// workout's WebGL figure, could take the graphics process down on a personal best (white screen, figure reloading).
const create = vi.fn((_canvas?: unknown, _opts?: unknown) => vi.fn());
vi.mock("canvas-confetti", () => {
  const fire = Object.assign(vi.fn(), { create });
  return { default: fire };
});

describe("confetti", () => {
  it("fires from one cannon on the page, not in a worker", async () => {
    const { confetti } = await import("./juice");
    await confetti();
    await confetti(true);
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0]![1]).toMatchObject({ useWorker: false, resize: true });
    const cannon = create.mock.results[0]!.value as ReturnType<typeof vi.fn>;
    expect(cannon).toHaveBeenCalled();
  });
});
