// @vitest-environment jsdom
// Leaving Done for Season (or cool-down / Awards) remounts the screen; celebration and crates must not replay.
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { derive } from "@/lib/derive";
import * as juice from "@/lib/juice";
import { useApp } from "@/lib/store";
import * as voice from "@/lib/voice";
import { makeProfile, makeWorkout, NOW } from "@/test/factories";

import { Done } from "./Done";

vi.mock("canvas-confetti", () => ({ default: () => {} }));

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(juice, "confetti").mockResolvedValue(undefined);
  vi.spyOn(juice, "haptic").mockImplementation(() => {});
  vi.spyOn(juice.sound, "fanfare").mockImplementation(() => {});
  vi.spyOn(juice.sound, "milestone").mockImplementation(() => {});
  vi.spyOn(juice.sound, "levelUp").mockImplementation(() => {});
  vi.spyOn(juice.sound, "badge").mockImplementation(() => {});
  vi.spyOn(juice.sound, "done").mockImplementation(() => {});
  vi.spyOn(juice.sound, "crate").mockImplementation(() => {});
  voice.setVoicePrefs({ enabled: true });
  vi.spyOn(voice, "say").mockImplementation(() => {});
  const events = makeWorkout("done-1", NOW, [{ exerciseId: "bench-press", weight: 60, reps: 8 }]);
  useApp.setState({ events, stats: derive(events, NOW), profile: makeProfile(), ready: true });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  voice.setVoicePrefs({ enabled: false });
  localStorage.clear();
});

describe("Done remount", () => {
  it("celebrates once and keeps opened crates after navigating away and back", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Done />);
    // A first workout plays the milestone sound; later ones use fanfare. Either way, once only.
    const celebrateSound =
      vi.mocked(juice.sound.milestone).mock.calls.length +
      vi.mocked(juice.sound.fanfare).mock.calls.length +
      vi.mocked(juice.sound.levelUp).mock.calls.length;
    expect(celebrateSound).toBe(1);
    expect(voice.say).toHaveBeenCalledTimes(1);
    expect(juice.confetti).toHaveBeenCalledTimes(1);

    const crate = await screen.findByRole("button", { name: /You earned a crate/i });
    await user.click(crate);
    expect(screen.getByText(/Already yours|Use it|Equipped/i)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /You earned a crate/i })).toBeNull();
    const confettiAfterOpen = vi.mocked(juice.confetti).mock.calls.length;
    const sayAfterOpen = vi.mocked(voice.say).mock.calls.length;

    unmount();
    render(<Done />);

    const celebrateAfter =
      vi.mocked(juice.sound.milestone).mock.calls.length +
      vi.mocked(juice.sound.fanfare).mock.calls.length +
      vi.mocked(juice.sound.levelUp).mock.calls.length;
    expect(celebrateAfter).toBe(1);
    expect(voice.say).toHaveBeenCalledTimes(sayAfterOpen);
    expect(juice.confetti).toHaveBeenCalledTimes(confettiAfterOpen);
    expect(screen.queryByRole("button", { name: /You earned a crate/i })).toBeNull();
    expect(screen.getByText(/Already yours|Use it|Equipped/i)).toBeTruthy();
  });
});
