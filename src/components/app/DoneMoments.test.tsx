// @vitest-environment jsdom
// Lean mode used to hide DoneMoments entirely; it must only still the motion (`.calm`), never the cards.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { derive } from "@/lib/derive";
import { juice } from "@/lib/juice";
import { useApp } from "@/lib/store";
import { makeProfile, makeWorkout, NOW } from "@/test/factories";

import { DoneMoments } from "./Extras";

afterEach(() => {
  cleanup();
  juice.lean = false;
});

describe("DoneMoments", () => {
  it("still shows milestone cards when Lean mode is on", () => {
    const events = makeWorkout("first", NOW, [{ exerciseId: "bench-press", weight: 40, reps: 8 }]);
    useApp.setState({ events, stats: derive(events, NOW), profile: makeProfile({ lean: true }) });
    juice.lean = true;
    render(<DoneMoments />);
    const card = screen.getByTestId("done-moments");
    expect(card).toHaveTextContent("Your starting line");
    expect(card.querySelector("[data-moment]")).toBeTruthy();
    // Icons, not emoji, in the chrome.
    expect(card.textContent).not.toMatch(/👋|🎉|💪|🎂/);
  });
});
