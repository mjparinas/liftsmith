// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { loadBar } from "@/lib/plates";
import { MUSCLES } from "@/lib/types";

import { BodyMap } from "./BodyMap";
import { PlateBar } from "./PlateBar";

describe("PlateBar", () => {
  it("says which plates go on each side", () => {
    render(
      <PlateBar
        loading={loadBar(140, 20, [
          { weight: 25, count: 4 },
          { weight: 10, count: 2 },
        ])}
        bar={20}
        unit="kg"
      />,
    );
    expect(screen.getByText("25 + 25 + 10")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAccessibleName("Load 25, 25, 10 kg on each side of a 20 kg bar");
  });
  it("warns when the exact weight can't be loaded", () => {
    render(<PlateBar loading={loadBar(101, 20, [{ weight: 20, count: 4 }])} bar={20} unit="kg" />);
    expect(screen.getByText("nearest you can load")).toBeInTheDocument();
  });
  it("writes the weight on both sleeves, including 5 lb and 2.5 lb", () => {
    const { container } = render(<PlateBar loading={{ total: 95, perSide: [10, 5, 2.5], exact: true }} bar={45} unit="lb" />);
    // Numbers on both sleeves for 10, 5 and 2.5.
    const labels = [...container.querySelectorAll("svg text")].map((n) => n.textContent);
    expect(labels.filter((t) => t === "10")).toHaveLength(2);
    expect(labels.filter((t) => t === "5")).toHaveLength(2);
    expect(labels.filter((t) => t === "2.5")).toHaveLength(2);
  });
  it("draws a W-shaped shaft for an EZ bar", () => {
    const { container } = render(<PlateBar loading={{ total: 25, perSide: [2.5], exact: true }} bar={10} unit="kg" ez />);
    const shaft = container.querySelector("[data-testid=ez-shaft]");
    expect(shaft).toBeTruthy();
    const ys = [...(shaft?.getAttribute("d") ?? "").matchAll(/[\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThanOrEqual(10);
  });
  it("keeps a straight shaft on an Olympic bar", () => {
    const { container } = render(<PlateBar loading={{ total: 60, perSide: [20], exact: true }} bar={20} unit="kg" />);
    expect(container.querySelector("[data-testid=ez-shaft]")).toBeNull();
  });
});

describe("BodyMap", () => {
  it("labels every muscle with its recovery for screen readers, and shows a legend", () => {
    const rec = Object.fromEntries(MUSCLES.map((m, i) => [m, i * 5])) as Record<(typeof MUSCLES)[number], number>;
    const { container } = render(<BodyMap rec={rec} />);
    const titles = [...container.querySelectorAll("title")].map((t) => t.textContent);
    for (const m of ["Chest", "Quads", "Hamstrings", "Lats"]) expect(titles.some((t) => t?.startsWith(m))).toBe(true);
    for (const l of ["Fresh", "Ready", "Recovering", "Fatigued"]) expect(screen.getByText(l)).toBeInTheDocument();
  });
});
