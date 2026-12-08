import { describe, expect, it } from "vitest";

import { EXERCISE_BY_ID } from "../exercises";
import { canOpenPlan } from "./access";
import { FREE_PLAN_COUNT, OFFICIAL_PLANS, PRO_PLAN_COUNT } from "./catalogue";
import { toggleLikedPlan } from "./likes";
import { rankOfficialPlans } from "./rank";
import { cardTags } from "./tags";

const baseSearch = {
  q: "",
  goal: null,
  level: null,
  focus: null,
  have: null,
  liked: [] as string[],
};

describe("official plans catalogue", () => {
  it("has at least 200 plans and a free starter shelf", () => {
    expect(OFFICIAL_PLANS.length).toBeGreaterThanOrEqual(200);
    expect(FREE_PLAN_COUNT).toBeGreaterThanOrEqual(15);
    expect(PRO_PLAN_COUNT).toBeGreaterThan(FREE_PLAN_COUNT);
  });

  it("never uses trademarked titles", () => {
    for (const p of OFFICIAL_PLANS) {
      expect(p.title).not.toMatch(/starting strength|5\/3\/1|stronglifts|madcow|gzcl|ice cream|nsuns/i);
      expect(p.about).not.toMatch(/starting strength|5\/3\/1|stronglifts|madcow|gzcl|ice cream|nsuns/i);
    }
  });

  it("gives every plan a short description, tags and popularity", () => {
    for (const p of OFFICIAL_PLANS) {
      expect(p.about.trim().length, p.id).toBeGreaterThan(12);
      expect(p.about.length, p.id).toBeLessThan(180);
      expect(p.focus.length, p.id).toBeGreaterThan(0);
      expect(p.popularity, p.id).toBeGreaterThan(0);
      expect(cardTags(p).length, p.id).toBeGreaterThan(0);
    }
  });

  it("only references real exercises", () => {
    for (const p of OFFICIAL_PLANS) {
      expect(p.days.length).toBeGreaterThan(0);
      for (const d of p.days) {
        for (const item of d.items) {
          expect(EXERCISE_BY_ID.has(item.exerciseId), `${p.id} → ${item.exerciseId}`).toBe(true);
          expect(item.sets).toBeGreaterThan(0);
        }
      }
    }
  });

  it("has no numbered filler: every plan has its own title", () => {
    expect(new Set(OFFICIAL_PLANS.map((p) => p.title)).size).toBe(OFFICIAL_PLANS.length);
    for (const p of OFFICIAL_PLANS) expect(p.title).not.toMatch(/variant/i);
  });

  it("has unique ids", () => {
    expect(new Set(OFFICIAL_PLANS.map((p) => p.id)).size).toBe(OFFICIAL_PLANS.length);
  });
});

describe("rankOfficialPlans", () => {
  it("floats liked plans to the top", () => {
    const likedId = OFFICIAL_PLANS.find((p) => p.tier === "free")!.id;
    const ranked = rankOfficialPlans({
      ...baseSearch,
      sort: "popular",
      liked: [likedId],
    });
    expect(ranked[0]!.id).toBe(likedId);
    expect(ranked[0]!.liked).toBe(true);
  });

  it("boosts glute plans for female profiles and chest/arms for male", () => {
    const female = rankOfficialPlans({
      ...baseSearch,
      sort: "forYou",
      sex: "female",
    });
    const male = rankOfficialPlans({
      ...baseSearch,
      sort: "forYou",
      sex: "male",
    });
    const fTop = female.slice(0, 15).filter((p) => p.focus.includes("glutes")).length;
    const mTop = male.slice(0, 15).filter((p) => p.focus.includes("chest") || p.focus.includes("arms")).length;
    expect(fTop).toBeGreaterThan(0);
    expect(mTop).toBeGreaterThan(0);
  });

  it("filters by focus tag", () => {
    const glutes = rankOfficialPlans({
      ...baseSearch,
      focus: "glutes",
      sort: "popular",
    });
    expect(glutes.length).toBeGreaterThan(0);
    expect(glutes.every((p) => p.focus.includes("glutes"))).toBe(true);
  });

  it("surfaces high-popularity plans near the top on Popular", () => {
    const ranked = rankOfficialPlans({
      ...baseSearch,
      sort: "popular",
    });
    const top = ranked.slice(0, 10);
    expect(top.every((p) => p.popularity >= 80)).toBe(true);
  });

  it("matches search aliases without putting them in the title", () => {
    const hits = rankOfficialPlans({
      ...baseSearch,
      q: "starting strength",
      sort: "popular",
    });
    expect(hits.some((p) => p.id === "beginner-barbell-full")).toBe(true);
  });

  it("filters by kind, days a week and focus", () => {
    const workouts = rankOfficialPlans({
      q: "",
      goal: null,
      level: null,
      kind: "workout",
      have: null,
      sort: "popular",
      liked: [],
    });
    expect(workouts.length).toBeGreaterThan(0);
    expect(workouts.every((p) => p.kind === "workout")).toBe(true);

    const three = rankOfficialPlans({
      q: "",
      goal: null,
      level: null,
      days: 3,
      have: null,
      sort: "popular",
      liked: [],
    });
    expect(three.length).toBeGreaterThan(0);
    expect(three.every((p) => p.daysPerWeek === 3)).toBe(true);

    const glutes = rankOfficialPlans({
      q: "",
      goal: null,
      level: null,
      focus: "glutes",
      have: null,
      sort: "popular",
      liked: [],
    });
    expect(glutes.length).toBeGreaterThan(0);
    expect(glutes.every((p) => p.focus.includes("glutes"))).toBe(true);
  });
});

describe("likes and access", () => {
  it("toggles liked plan ids", () => {
    expect(toggleLikedPlan({}, "a")).toEqual(["a"]);
    expect(toggleLikedPlan({ likedPlans: ["a"] }, "a")).toEqual([]);
  });

  it("keeps free plans open without Pro", () => {
    expect(canOpenPlan({ tier: "free" }, false)).toBe(true);
    expect(canOpenPlan({ tier: "pro" }, false)).toBe(false);
    expect(canOpenPlan({ tier: "pro" }, true)).toBe(true);
  });
});
