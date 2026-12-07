// @vitest-environment jsdom
// 30-day challenge pages (docs/decisions/thirty-day-challenges.md): days tick off on the page, kept in this browser only,
// with the level's first big jump named and the app's link turning into Keep going once day 30 is ticked.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SITE_LANGS } from "@/lib/siteLang";
import { THIRTY_BY_ID, thirtyBigJump, thirtyPlan } from "@/lib/thirtyDay";
import { CHALLENGE_TEXT } from "@/locales/site/challenge";

import { parseTicks, ticksKey } from "./ChallengeCalendar";
import { ChallengeView } from "./ChallengeView";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const squat = THIRTY_BY_ID.get("squat")!;

describe("ticking off a 30-day challenge on its page", () => {
  it("toggles a training day, saves it under the challenge and level, and says how far along it is", () => {
    render(<ChallengeView lang="en" slug={squat.slug} />);
    const day2 = screen.getByRole("button", { name: /^Day 2\b/ });
    expect(day2.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(day2);
    expect(day2.getAttribute("aria-pressed")).toBe("true");
    expect(JSON.parse(localStorage.getItem(ticksKey("squat", "beginner"))!)).toEqual([2]);
    expect(screen.getByText("Day 2 of 30")).toBeTruthy();
    fireEvent.click(day2);
    expect(localStorage.getItem(ticksKey("squat", "beginner"))).toBeNull();
  });

  it("never offers a rest day as a tick", () => {
    render(<ChallengeView lang="en" slug={squat.slug} />);
    expect(screen.queryByRole("button", { name: /^Day 4\b/ })).toBeNull();
    expect(screen.getByRole("button", { name: /^Day 5\b/ })).toBeTruthy();
  });

  it("names the level's first big jump from the plan", () => {
    render(<ChallengeView lang="en" slug={squat.slug} />);
    const jump = thirtyBigJump(thirtyPlan(squat, "beginner"))!;
    expect(screen.getByText(new RegExp(`^Day ${jump.day} is your first big jump`))).toBeTruthy();
  });

  it("cheers on day 30 and turns Join in the app into Keep going, the same link", () => {
    localStorage.setItem(ticksKey("squat", "beginner"), JSON.stringify([1, 2, 30]));
    render(<ChallengeView lang="en" slug={squat.slug} />);
    expect(screen.getByText("All 30 days done")).toBeTruthy();
    const links = screen.getAllByRole("link", { name: "Keep going in the app" });
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute("href")).toContain("#/challenge/squat~beginner");
    expect(links[0]!.getAttribute("data-cta")).toBe("challenge-keep-going");
    expect(document.querySelector('[data-cta="challenge-join"]')).toBeNull();
  });

  it("ignores anything odd in storage", () => {
    expect(parseTicks(null)).toEqual([]);
    expect(parseTicks("{")).toEqual([]);
    expect(parseTicks('{"a":1}')).toEqual([]);
    expect(parseTicks('[3, 3, 1, 0, 31, 2.5, "4"]')).toEqual([1, 3]);
  });

  it("has the new words in every language, with the same placeholders as English", () => {
    const keys = ["jump", "tickHint", "progress", "finished", "finishedBody", "keepGoing"] as const;
    for (const lang of SITE_LANGS)
      for (const k of keys) {
        expect(CHALLENGE_TEXT[lang][k].trim(), `${lang}.${k}`).toBeTruthy();
        expect(holes(CHALLENGE_TEXT[lang][k]), `${lang}.${k}`).toEqual(holes(CHALLENGE_TEXT.en[k]));
      }
  });
});
