// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExerciseStill, stillUrl } from "./ExerciseStill";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("stillUrl", () => {
  it("uses a site-root path in the browser", () => {
    expect(stillUrl("back-squat")).toBe("/stills/back-squat.webp");
  });

  it("loads from the site on native shells, where stills are not bundled", () => {
    vi.stubGlobal("Capacitor", { isNativePlatform: () => true });
    (window as unknown as { Capacitor?: { isNativePlatform: () => boolean } }).Capacitor = {
      isNativePlatform: () => true,
    };
    expect(stillUrl("bench-press")).toBe("https://www.getliftsmith.com/stills/bench-press.webp");
  });
});

describe("ExerciseStill", () => {
  it("renders the still with empty alt and the order badge", () => {
    render(<ExerciseStill id="deadlift" n={2} hue="#4c8dff" />);
    const img = document.querySelector('img[src="/stills/deadlift.webp"]') as HTMLImageElement;
    expect(img).toBeTruthy();
    expect(img.alt).toBe("");
    expect(screen.getByText("2")).toBeInTheDocument();
  });
});
