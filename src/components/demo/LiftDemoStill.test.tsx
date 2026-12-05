// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

// A browser without GPU WebGL (software WebGL or none): the demo shows the exercise's pre-rendered 3D still.
vi.mock("@/lib/webgl", () => ({
  probeWebGL: () => "software",
  webglLost: () => false,
  noteWebGLLost: () => {},
}));

beforeAll(() => {
  // detectMode reads "none" under jsdom's own user agent
  Object.defineProperty(navigator, "userAgent", { value: "Mozilla/5.0 (Linux; Android 15) Chrome/140", configurable: true });
});

describe("the demo without GPU WebGL", () => {
  afterEach(cleanup);

  it("shows the pre-rendered 3D still and hides 3D-only controls", async () => {
    const { detectMode, LiftDemo } = await import("./LiftDemo");
    expect(detectMode()).toBe("still");
    render(<LiftDemo exerciseId="back-squat" controls bodyToggle />);
    const img = screen.getByRole("img", { name: "3D figure doing Back squat" });
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", "/stills/back-squat.webp");
    expect(screen.getByText("Works")).toBeInTheDocument();
    expect(screen.getByText("Quads")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Skeleton" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Side" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Male" })).toBeNull();
    expect(screen.queryByText("Drag to rotate")).toBeNull();
  });

  it("falls back to the exercise name if the still fails to load, and retries on the next exercise", async () => {
    const { LiftDemo } = await import("./LiftDemo");
    const { rerender } = render(<LiftDemo exerciseId="back-squat" />);
    const img = screen.getByRole("img", { name: "3D figure doing Back squat" });
    fireEvent.error(img);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Back squat")).toBeInTheDocument();

    rerender(<LiftDemo exerciseId="deadlift" />);
    const next = screen.getByRole("img", { name: "3D figure doing Deadlift" });
    expect(next).toHaveAttribute("src", "/stills/deadlift.webp");
  });

  it("shows the name instead of a broken image when the movement has no exercise still", async () => {
    const { LiftDemo } = await import("./LiftDemo");
    render(<LiftDemo exerciseId="stretch:hip-flexor" name="Kneeling hip flexor" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Kneeling hip flexor")).toBeInTheDocument();
  });
});
