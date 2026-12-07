// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import AlternativesPage from "@/app/exercises/[slug]/alternatives/page";

import { AlternativesList } from "./AlternativesList";

const items = [
  { id: "a", name: "Alpha", why: "Trains the chest", fits: [] },
  { id: "b", name: "Bravo", why: "Trains the chest", fits: ["bench"] },
  { id: "c", name: "Charlie", why: "Trains the chest", fits: ["bench", "shoulder"] },
];
const chips = [
  { id: "bench", label: "No bench", note: "Swaps without a bench come first." },
  { id: "shoulder", label: "Sore shoulder", note: "Swaps that don't load the shoulder come first." },
];
const names = () => screen.getAllByRole("listitem").map((li) => li.textContent);

describe("alternatives chips", () => {
  afterEach(cleanup);

  it("keeps the best-match order until a chip is on, then moves what fits up", () => {
    render(<AlternativesList items={items} chips={chips} />);
    expect(names().map((n) => n?.slice(1, 2))).toEqual(["A", "B", "C"]);
    const bench = screen.getByRole("button", { name: "No bench" });
    fireEvent.click(bench);
    expect(bench).toHaveAttribute("aria-pressed", "true");
    expect(names().map((n) => n?.slice(1, 2))).toEqual(["B", "C", "A"]);
    fireEvent.click(screen.getByRole("button", { name: "Sore shoulder" }));
    expect(names().map((n) => n?.slice(1, 2))).toEqual(["C", "B", "A"]);
    expect(screen.getByText(/1 of 3 fits everything you picked/)).toBeTruthy();
    fireEvent.click(bench);
    fireEvent.click(screen.getByRole("button", { name: "Sore shoulder" }));
    expect(names().map((n) => n?.slice(1, 2))).toEqual(["A", "B", "C"]);
  });

  it("offers only chips that would change the order", async () => {
    render(await AlternativesPage({ params: Promise.resolve({ slug: "bench-press" }) }));
    expect(screen.getByRole("button", { name: "No bench" })).toHaveAttribute("aria-pressed", "false");
    // Every bench press swap works the front delts, so a sore shoulder can't reorder them.
    expect(screen.queryByRole("button", { name: "Sore shoulder" })).toBeNull();
  });
});
