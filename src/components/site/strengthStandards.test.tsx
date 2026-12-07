// @vitest-environment jsdom
// The public strength standards tool: the next percentile as a goal, and the live median when its group is big enough.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MIN_CELL } from "@/lib/standardLifts";

import { StrengthStandards } from "./StrengthStandards";

const answer = (cells: unknown) => vi.fn(async () => new Response(JSON.stringify({ cells })));

describe("strength standards tool", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("turns the percentile into the next step, in whole plates", async () => {
    vi.stubGlobal("fetch", answer([]));
    render(<StrengthStandards />);
    expect(await screen.findByText(/^\+\d+(\.5)? kg on your estimate reaches the \d+th percentile\.$/)).toBeTruthy();
  });

  it("compares with the middle lifter of the same sex and size", async () => {
    vi.stubGlobal("fetch", answer([{ lift: "bench-press", sex: "male", band: 80, n: 42, p50: 200 }]));
    render(<StrengthStandards />);
    expect(await screen.findByText(/estimates 200 kg \(from 42 lifters\)\. You're \d+(\.5)? kg away\./)).toBeTruthy();
  });

  it("says nothing when the group is too small or the server isn't there", async () => {
    const thin = answer([{ lift: "bench-press", sex: "male", band: 80, n: MIN_CELL - 1, p50: 200 }]);
    vi.stubGlobal("fetch", thin);
    render(<StrengthStandards />);
    await vi.waitFor(() => expect(thin).toHaveBeenCalled());
    expect(screen.queryByText(/middle Liftsmith lifter/)).toBeNull();
    cleanup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new Error("offline"))),
    );
    render(<StrengthStandards />);
    expect(screen.queryByText(/middle Liftsmith lifter/)).toBeNull();
  });
});
