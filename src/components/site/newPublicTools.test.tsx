// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement, type ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ARTICLE_BY_SLUG } from "@/content/articles";
import { LIFTING_MILESTONES, milestonePath } from "@/content/liftingMilestones";
import { estimate } from "@/lib/e1rm";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { ogFile } from "@/lib/ogImages";
import { GOAL_DEFAULTS, goalFromState, goalQuery, liftingGoal, returnQuery, returnWeights } from "@/lib/publicLiftingTools";
import { PROTEIN_DEFAULTS, proteinFromState, proteinQuery } from "@/lib/publicNutritionTools";
import { converterQuery } from "@/lib/publicWeightConverter";
import { siteRoutes } from "@/lib/seo";
import { fromKg, toKg } from "@/lib/units";

import { ArticleView } from "./ArticleView";

vi.mock("canvas-confetti", () => ({ default: () => {} }));

beforeEach(() => {
  window.history.replaceState(null, "", "/tools/");
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  })) as unknown as typeof window.matchMedia;
  window.scrollTo = () => {};
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const PAGES: Record<string, () => Promise<{ default: ComponentType; metadata: unknown }>> = {
  "lifting-goal-calculator": () => import("@/app/tools/lifting-goal-calculator/page"),
  "weight-converter": () => import("@/app/tools/weight-converter/page"),
  "protein-calculator": () => import("@/app/tools/protein-calculator/page"),
  "30-second-chair-stand-test": () => import("@/app/tools/30-second-chair-stand-test/page"),
  "one-leg-balance-test": () => import("@/app/tools/one-leg-balance-test/page"),
  "dead-hang-test": () => import("@/app/tools/dead-hang-test/page"),
  "two-plate-bench-press": () => import("@/app/tools/two-plate-bench-press/page"),
  "100-kg-squat": () => import("@/app/tools/100-kg-squat/page"),
  "315-lb-deadlift": () => import("@/app/tools/315-lb-deadlift/page"),
  "135-lb-overhead-press": () => import("@/app/tools/135-lb-overhead-press/page"),
};

async function open(slug: string, query = "") {
  window.history.replaceState(null, "", `/tools/${slug}/${query}`);
  const mod = await PAGES[slug]!();
  return { ...render(createElement(mod.default)), metadata: mod.metadata as { title: unknown; description: string } };
}

const setValue = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("new public tool calculations", () => {
  it("estimates lifting goals from the app's forecast", () => {
    const r = goalFromState(GOAL_DEFAULTS)!;
    expect(r.current).toBeCloseTo(estimate(toKg(175, "lb"), 5), 6);
    expect(r.likely).toBeGreaterThan(0);
    expect(r.fast!).toBeLessThanOrEqual(r.likely!);
    expect(r.slow === null || r.slow >= r.likely!).toBe(true);
    const base = { lift: "bench-press", weight: 80, reps: 1, target: 100, unit: "kg" as const };
    const beginner = liftingGoal({ ...base, exp: "new" });
    const advanced = liftingGoal({ ...base, exp: "advanced" });
    expect(beginner.likely!).toBeLessThan(advanced.likely ?? Infinity);
    expect(liftingGoal({ ...base, weight: 100, exp: "new" }).likely).toBe(0);
    expect(liftingGoal({ ...base, target: 500, exp: "advanced" }).likely).toBeNull();
    expect(goalFromState({ ...GOAL_DEFAULTS, reps: "13" })).toBeNull();
    expect(goalFromState({ ...GOAL_DEFAULTS, weight: "" })).toBeNull();
  });

  it("uses the app's layoff rule and rounds to loadable weights", () => {
    expect(EXERCISE_BY_ID.get("db-bench-press")!.load).toBe("dumbbell");
    expect(EXERCISE_BY_ID.get("leg-press")!.load).toBe("machine");
    const kg = (days: number, eq: "barbell" | "dumbbell" | "machine" = "barbell") =>
      returnWeights({ weight: 100, unit: "kg", days, eq }).sessions.map((s) => Math.round(s.kg * 100) / 100);
    expect(kg(9)).toEqual([100, 100, 100, 100]);
    expect(kg(10)).toEqual([90, 92.5, 97.5, 100]);
    expect(kg(21)).toEqual([70, 80, 90, 100]);
    expect(kg(365)).toEqual([70, 80, 90, 100]);
    expect(kg(21, "dumbbell")).toEqual([70, 80, 90, 100]);
    expect(kg(21, "machine")).toEqual([70, 80, 90, 100]);
    const lb = returnWeights({ weight: 225, unit: "lb", days: 21, eq: "barbell" });
    expect(fromKg(lb.sessions[0]!.kg, "lb")).toBeCloseTo(155, 5);
  });

  it("gives teenagers protein without a fat-loss goal", () => {
    const adult = proteinFromState({ ...PROTEIN_DEFAULTS, weight: "80", goal: "cut" })!;
    expect(adult.protein).toBe(176);
    const teen = proteinFromState({ ...PROTEIN_DEFAULTS, weight: "60", age: "16", goal: "cut" })!;
    expect(teen).toMatchObject({ teen: true, goal: "maintain", protein: 108 });
    expect(proteinFromState({ ...PROTEIN_DEFAULTS, age: "12" })).toBeNull();
  });

  it("restores shared inputs and ignores invalid choices", () => {
    const q = goalQuery();
    const s = q.parse(new URLSearchParams("u=kg&w=80&l=deadlift&e=nonsense"));
    expect(s).toMatchObject({ unit: "kg", weight: "80", lift: "deadlift", exp: "intermediate", target: "102.06" });
    const out = new URLSearchParams();
    q.serialize(s, out);
    expect(q.parse(out)).toEqual(s);
    const empty = new URLSearchParams();
    converterQuery.serialize({ ...converterQuery.defaults, weight: "" }, empty);
    expect(converterQuery.parse(empty).weight).toBe("");
    expect(proteinQuery.parse(new URLSearchParams("g=bad")).goal).toBe("maintain");
    expect(returnQuery.parse(new URLSearchParams("s=9")).done).toBe("0");
  });
});

describe("new public tool pages", () => {
  it.each(Object.keys(PAGES))("%s is in the sitemap, has a card, and links only to existing pages", async (slug) => {
    const { container, metadata } = await open(slug);
    const routes = new Set(siteRoutes().map((r) => r.path));
    expect(routes.has(`/tools/${slug}/`)).toBe(true);
    const card = ogFile(`/tools/${slug}/`);
    if (LIFTING_MILESTONES.some((m) => m.slug === slug)) {
      expect(fs.existsSync(path.join(process.cwd(), "public/og", card))).toBe(true);
    } else {
      expect(card).toBe(`tools/${slug}.jpg`);
    }
    const title = metadata.title as string | { absolute: string };
    const text = typeof title === "string" ? title : title.absolute;
    expect(text.replace(/ \| Liftsmith$/, "").length).toBeLessThanOrEqual(60);
    expect(metadata.description.length).toBeGreaterThanOrEqual(70);
    expect(metadata.description.length).toBeLessThanOrEqual(160);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    const main = container.querySelector("main") ?? container;
    const broken = [...main.querySelectorAll("a[href^='/']")]
      .map((a) => a.getAttribute("href")!)
      .map((h) => h.split(/[?#]/)[0]!)
      .filter((h) => h !== "/app" && !h.startsWith("/app/") && !h.startsWith("/_next/"))
      .filter((h) => !routes.has(h.endsWith("/") ? h : `${h}/`));
    expect(broken).toEqual([]);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("updates the goal calculator and keeps its inputs in the address", async () => {
    await open("lifting-goal-calculator", "?u=kg&w=90&r=1&t=100");
    expect((screen.getByLabelText("Weight lifted (kg)") as HTMLInputElement).value).toBe("90");
    setValue("Weight lifted (kg)", "100");
    expect(screen.getByTestId("tool-result")).toHaveTextContent("Reached");
    expect(new URLSearchParams(window.location.search).get("w")).toBe("100");
    fireEvent.click(within(screen.getByRole("group", { name: "Units" })).getByRole("button", { name: "lb" }));
    expect((screen.getByLabelText("Weight lifted (lb)") as HTMLInputElement).value).toBe("220.46");
  });

  it("keeps a milestone's target fixed across units", async () => {
    const m = LIFTING_MILESTONES[0]!;
    await open(m.slug);
    expect(milestonePath(m)).toBe("/tools/two-plate-bench-press/");
    expect(screen.queryByLabelText(/Target one-rep max/)).toBeNull();
    fireEvent.click(within(screen.getByRole("group", { name: "Units" })).getByRole("button", { name: "kg" }));
    expect(screen.getByText(/Bench press goal: 225 lb \(102.06 kg\)/)).toBeTruthy();
  });

  it("converts weights in both directions", async () => {
    await open("weight-converter", "?u=lb&w=225&n=2");
    expect(screen.getByTestId("tool-result")).toHaveTextContent("102.06 kg");
    expect(screen.getByTestId("tool-result")).toHaveTextContent("450 lb");
    fireEvent.click(within(screen.getByRole("group", { name: "Units" })).getByRole("button", { name: "kg" }));
    expect(screen.getByTestId("tool-result")).toHaveTextContent("225 lb");
  });

  it("hides fat-loss and calorie information for under-18s", async () => {
    await open("protein-calculator", "?g=cut");
    expect(screen.getByTestId("tool-result")).toHaveTextContent("kcal");
    setValue("Age", "16");
    expect(screen.getByTestId("tool-result")).not.toHaveTextContent("kcal");
    expect(screen.queryByRole("button", { name: "Lose fat" })).toBeNull();
    expect(screen.getByTestId("tool-result")).toHaveTextContent("135 g");
  });

  it("runs the chair stand timer and stores nothing", async () => {
    vi.useFakeTimers();
    const { container } = await open("30-second-chair-stand-test");
    setValue("Your age", "67");
    fireEvent.click(screen.getByRole("button", { name: "Women" }));
    fireEvent.click(screen.getByRole("button", { name: "Start test" }));
    expect(screen.getByRole("timer")).toHaveTextContent("Get ready: 5");
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    act(() => {
      vi.advanceTimersByTime(30000);
    });
    expect(screen.getByText("Time's up. Enter the number of stands you completed.")).toBeTruthy();
    setValue("Stands in 30 seconds", "14");
    expect(screen.getByTestId("fitness-result-card")).toHaveTextContent("Typical");
    expect(window.location.search).toBe("");
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(container.textContent).not.toMatch(/longevity|live longer|lifespan|mortality|death|disease|abnormal|at risk/i);
  });

  it("keeps the best of three balance tries and stops at 45 seconds", async () => {
    vi.useFakeTimers();
    await open("one-leg-balance-test");
    setValue("Your age", "30");
    fireEvent.click(screen.getByRole("button", { name: "Start test" }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    act(() => {
      vi.advanceTimersByTime(12000);
    });
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect((screen.getByLabelText("Seconds on one leg") as HTMLInputElement).value).toBe("12");
    fireEvent.click(screen.getByRole("button", { name: "Start try 2 of 3" }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    act(() => {
      vi.advanceTimersByTime(45000);
    });
    expect((screen.getByLabelText("Seconds on one leg") as HTMLInputElement).value).toBe("45");
    expect(screen.getByTestId("fitness-result-card")).toHaveTextContent("Full 45 seconds");
  });

  it("times a dead hang and clears the result", async () => {
    vi.useFakeTimers();
    const { container } = await open("dead-hang-test");
    fireEvent.click(screen.getByRole("button", { name: "Start test" }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    act(() => {
      vi.advanceTimersByTime(20000);
    });
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(screen.getByTestId("fitness-result-card")).toHaveTextContent("Room to build");
    expect(container.textContent).not.toMatch(/longevity|live longer|lifespan|mortality|death|disease|abnormal|at risk/i);
    fireEvent.click(screen.getByRole("button", { name: "Clear result" }));
    expect((screen.getByLabelText("Seconds hanging") as HTMLInputElement).value).toBe("");
  });

  it("embeds the return calculator in the comeback article", async () => {
    const a = ARTICLE_BY_SLUG.get("blog/getting-back-into-lifting")!;
    window.history.replaceState(null, "", "/blog/getting-back-into-lifting/?w=80&d=14");
    render(<ArticleView a={a} related={[]} />);
    const section = await screen.findByRole("region", { name: "Calculator: what weight to use after a break" });
    expect(section.id).toBe("return-calculator");
    expect(within(section).getByTestId("tool-result")).toHaveTextContent("65 kg");
    setValue("Days of the break", "5");
    expect(within(section).getByTestId("tool-result")).toHaveTextContent("Under 10 days away");
  });
});
