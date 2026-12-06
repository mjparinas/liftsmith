// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import Home from "@/app/page";
import { en } from "@/locales/site/en";

import { perSide, perSideLb } from "./heroPlates";
import { bestStep, HERO_PROGRAM, heroTonnage, TRY_LOAD } from "./heroProgram";
import { setSiteUnit } from "./siteUnit";
import { TryLog } from "./TryLog";

const words = { ...en.home.tryIt, eachSide: en.hero.eachSide };
const plates = { kg: perSide(TRY_LOAD.kg), lb: perSideLb(TRY_LOAD.lb) };

afterEach(() => {
  cleanup();
  act(() => setSiteUnit("kg"));
});

describe("home page delight", () => {
  it("the hero's pound weights load with round plates on a 45 lb bar", () => {
    for (const s of HERO_PROGRAM) {
      const side = perSideLb(s.lb);
      expect(45 + 2 * side.reduce((a, b) => a + b, 0), s.id).toBe(s.lb);
    }
    expect(perSideLb(225)).toEqual([45, 45]);
  });

  it("a lap of the hero passes a grand piano and then a family car, in kg and in lb", () => {
    const lap = (u: "kg" | "lb") => HERO_PROGRAM.reduce((sum, s) => sum + (u === "kg" ? s.kg : s.lb) * s.reps, 0);
    expect(heroTonnage(HERO_PROGRAM[0].kg * HERO_PROGRAM[0].reps)).toBe("piano");
    expect(heroTonnage(lap("kg"))).toBe("car");
    expect(heroTonnage(lap("lb") * 0.45359237)).toBe("car");
    expect(heroTonnage(499)).toBeNull();
  });

  it("the New best chip moves to a different set each lap", () => {
    expect(new Set([0, 1, 2, 3].map(bestStep)).size).toBe(4);
  });

  it("Try it logs three sets, starts rest itself, and ends with next time's weight and why", () => {
    render(<TryLog name="Bench press" words={words} plates={plates} />);
    expect(screen.getByText("Set 1 of 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Log set" }));
    expect(screen.getByRole("timer")).toHaveTextContent("0:10");
    expect(screen.getByText(/Set 2 of 3/)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Set 1 logged. Rest started.");
    fireEvent.click(screen.getByRole("button", { name: "Log set" }));
    fireEvent.click(screen.getByRole("button", { name: "Last set" }));
    expect(screen.getByText("Workout done", { selector: "p:not([role])" })).toBeInTheDocument();
    expect(screen.getByText(/Next time: 82.5 kg\. Every rep got done/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start free in the browser" }).getAttribute("data-cta")).toBe("try-done");
    fireEvent.click(screen.getByRole("button", { name: "Do it again" }));
    expect(screen.getByText("Set 1 of 3")).toBeInTheDocument();
  });

  it("Try it follows the page's kg / lb switch", () => {
    render(<TryLog name="Bench press" words={words} plates={plates} />);
    act(() => setSiteUnit("lb"));
    expect(screen.getByText(/175/).textContent).toMatch(/175\s*lb/);
    expect(screen.getByText(new RegExp(`each side ${plates.lb.join(" \\+ ")}`))).toBeInTheDocument();
  });

  it("the home page has the Try it card and keeps the secret dance off the page", () => {
    render(<Home />);
    const section = screen.getByRole("heading", { name: en.home.tryIt.title }).closest("section")!;
    expect(within(section).getByRole("button", { name: "Log set" })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(en.home.demos.found);
  });
});
