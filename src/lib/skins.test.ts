import { afterEach, describe, expect, it } from "vitest";

import { DEMO_SKIN_PRESETS, figureSkin, setFigureSkin } from "@/components/demo/colours";

import { ACHIEVEMENTS, achName, tierNames } from "./achievements";
import { defaultProfile } from "./defaults";
import { derive } from "./derive";
import { LANGS, setLanguage } from "./i18n";
import { activeSkin, LIFTER_SKINS, newlyUnlockedSkins, SKIN_BY_ID, skinsForBadge, skinUnlocked } from "./skins";
import { unlockContext } from "./themes";
import type { AppEvent } from "./types";

const NOW = new Date("2026-12-01T18:00:00").getTime();

const ctx = (events: AppEvent[] = [], badges: Record<string, number> = {}) => {
  const c = unlockContext(events, derive(events, NOW), { ...defaultProfile(NOW), activeGymId: "g", onboarded: true }, NOW);
  return { ...c, badges: new Map([...c.badges, ...Object.entries(badges)]) };
};

afterEach(() => {
  setLanguage("system");
  setFigureSkin(undefined);
});

describe("lifter skins", () => {
  it("opens Classic cyan and Hybrid flesh from day one, with eleven unlockable skins", () => {
    expect(LIFTER_SKINS.map((s) => s.id)).toEqual([
      "holo",
      "hybrid",
      "holo-magenta",
      "holo-lime",
      "holo-gold",
      "holo-violet",
      "holo-sunset",
      "hybrid-candy",
      "hybrid-mint",
      "holo-matrix",
      "holo-plasma",
      "hybrid-glass",
      "hybrid-watercolor",
    ]);
    const empty = ctx();
    expect(LIFTER_SKINS.filter((s) => skinUnlocked(s, empty)).map((s) => s.id)).toEqual(["holo", "hybrid"]);
    expect(LIFTER_SKINS.filter((s) => !skinUnlocked(s, empty))).toHaveLength(11);
    for (const s of LIFTER_SKINS) expect(DEMO_SKIN_PRESETS[s.id]).toBe(s.preset);
  });

  it("hangs every unlockable skin off a real badge tier and names it", () => {
    for (const s of LIFTER_SKINS.filter((x) => !x.starter)) {
      expect(s.badge, s.id).toBeDefined();
      expect(
        ACHIEVEMENTS.some((a) => a.id === s.badge!.id),
        s.id,
      ).toBe(true);
      expect(tierNames(s.badge!.id), s.id).toContain(s.badge!.tier);
      expect(s.how).toContain(achName(s.badge!.id));
    }
    expect(skinsForBadge("exercises").map((x) => [x.tier, x.skin.id])).toEqual([["bronze", "holo-magenta"]]);
    expect(skinsForBadge("workouts").map((x) => [x.tier, x.skin.id])).toEqual([["gold", "hybrid-watercolor"]]);
  });

  it("unlocks skins when their badge tier is reached and reports newly unlocked ones once", () => {
    const earned = ctx([], { exercises: 1, "on-target": 2, workouts: 3 });
    expect(skinUnlocked(SKIN_BY_ID.get("holo-magenta")!, earned)).toBe(true);
    expect(skinUnlocked(SKIN_BY_ID.get("holo-matrix")!, earned)).toBe(true);
    expect(skinUnlocked(SKIN_BY_ID.get("hybrid-watercolor")!, earned)).toBe(true);
    expect(skinUnlocked(SKIN_BY_ID.get("holo-gold")!, earned)).toBe(false);

    expect(newlyUnlockedSkins([], earned).map((s) => s.id)).toEqual(["holo-magenta", "holo-matrix", "hybrid-watercolor"]);
    expect(newlyUnlockedSkins(["holo-magenta", "holo-matrix"], earned).map((s) => s.id)).toEqual(["hybrid-watercolor"]);
  });

  it("falls back to Hybrid flesh when a picked skin is locked or unknown", () => {
    const empty = ctx();
    expect(activeSkin(undefined, empty).id).toBe("hybrid");
    expect(activeSkin("holo", empty).id).toBe("holo");
    expect(activeSkin("hybrid", empty).id).toBe("hybrid");
    expect(activeSkin("holo-matrix", empty).id).toBe("hybrid");
    expect(activeSkin("not-a-skin", empty).id).toBe("hybrid");
    expect(activeSkin("holo-matrix", ctx([], { "on-target": 2 })).id).toBe("holo-matrix");
  });

  it("sets and resets the runtime figure skin cleanly", () => {
    expect(figureSkin()).toBe("hybrid");
    setFigureSkin("holo");
    expect(figureSkin()).toBe("holo");
    setFigureSkin("hybrid-watercolor");
    expect(figureSkin()).toBe("hybrid-watercolor");
    setFigureSkin(undefined);
    expect(figureSkin()).toBe("hybrid");
  });

  it("translates every skin name in all ten languages", () => {
    for (const lang of LANGS) {
      setLanguage(lang);
      for (const s of LIFTER_SKINS) {
        expect(s.name.trim().length, `${lang} ${s.id}`).toBeGreaterThan(0);
        expect(s.name, `${lang} ${s.id}`).not.toBe(`skin.${s.id}`);
      }
    }
  });
});
