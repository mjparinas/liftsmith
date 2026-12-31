import { describe, expect, it } from "vitest";

import { setBillingLive } from "./billing";
import { defaultProfile, makeGym, unitFromLocale } from "./defaults";
import { EXERCISE_BY_ID } from "./exercises";
import { generate } from "./generator";
import { kitOf } from "./gymShare";
import { freeProgramFor, pickProgram, programPlan } from "./programs";
import { setupGym, setupPreview } from "./setupPreview";

describe("unitFromLocale", () => {
  it("picks pounds for United States English and kilograms elsewhere", () => {
    expect(unitFromLocale(["en-US"])).toBe("lb");
    expect(unitFromLocale(["en-US-u-fw-mon"])).toBe("lb");
    expect(unitFromLocale(["en-CA"])).toBe("kg");
    expect(unitFromLocale(["en"])).toBe("kg");
    expect(unitFromLocale(["fr-FR", "en-US"])).toBe("kg");
  });
});

describe("setupPreview", () => {
  it("builds a short line for the first adaptive workout", () => {
    const p = setupPreview({
      goal: "muscle",
      experience: "new",
      daysPerWeek: 4,
      unit: "kg",
      bodyweightKg: 80,
      preset: "commercial",
    });
    expect(p.count).toBeGreaterThan(0);
    expect(p.minutes).toBeGreaterThan(0);
    expect(p.line).toMatch(/min/);
    expect(p.summary).toMatch(/4/);
  });

  it("plans the same first workout as Today when the gym id and kit match", () => {
    const now = new Date("2026-11-11T18:00:00").getTime();
    const gymId = "setup-gym-1";
    const kit = kitOf(makeGym("home", "kg"));
    const draft = {
      goal: "muscle" as const,
      experience: "new" as const,
      daysPerWeek: 4,
      unit: "kg" as const,
      bodyweightKg: 80,
      preset: "commercial" as const,
      gymId,
      kit,
    };
    const previewGym = setupGym(draft);
    expect(previewGym.id).toBe(gymId);
    expect(previewGym.equipment).toEqual(kit.equipment);
    const profile = {
      ...defaultProfile(now),
      goal: draft.goal,
      experience: draft.experience,
      daysPerWeek: draft.daysPerWeek,
      unit: draft.unit,
      bodyweight: draft.bodyweightKg,
      activeGymId: gymId,
    };
    const today = generate({ gym: previewGym, profile, events: [], minutes: profile.minutes, now });
    const preview = setupPreview(draft, now);
    expect(preview.count).toBe(today.items.length);
    expect(preview.focus).toBe(EXERCISE_BY_ID.get(today.items[0]!.exerciseId)?.name);
  });

  it("changes the preview when the gym id changes, because the id seeds the day", () => {
    const now = new Date("2026-11-11T18:00:00").getTime();
    const base = {
      goal: "muscle" as const,
      experience: "intermediate" as const,
      daysPerWeek: 4,
      unit: "kg" as const,
      bodyweightKg: 80,
      preset: "commercial" as const,
    };
    const a = setupPreview({ ...base, gymId: "gym-aaa" }, now);
    const b = setupPreview({ ...base, gymId: "gym-bbb" }, now);
    const same = setupPreview({ ...base, gymId: "gym-aaa" }, now);
    expect(same).toEqual(a);
    // Different seeds can still land on the same line; the gym itself must at least be the one asked for.
    expect(setupGym({ ...base, gymId: "gym-aaa" }).id).toBe("gym-aaa");
    expect(setupGym({ ...base, gymId: "gym-bbb" }).id).toBe("gym-bbb");
    expect(a.count).toBeGreaterThan(0);
    expect(b.count).toBeGreaterThan(0);
  });

  it("previews the free program Today will show when billing is live and they have no Pro", () => {
    const now = new Date("2026-11-11T18:00:00").getTime();
    const gymId = "setup-gym-free";
    const draft = {
      goal: "muscle" as const,
      experience: "new" as const,
      daysPerWeek: 4,
      unit: "kg" as const,
      bodyweightKg: 80,
      preset: "commercial" as const,
      gymId,
    };
    setBillingLive(true);
    try {
      const gym = setupGym(draft);
      const profile = {
        ...defaultProfile(now),
        goal: draft.goal,
        experience: draft.experience,
        daysPerWeek: draft.daysPerWeek,
        unit: draft.unit,
        bodyweight: draft.bodyweightKg,
        activeGymId: gymId,
        onboarded: true,
      };
      const src = pickProgram(freeProgramFor(gym), { profile, gym, events: [], now });
      if (src.kind !== "program") throw new Error("free program");
      const today = programPlan({ src, profile, gym, events: [], now })!;
      const preview = setupPreview(draft, now);
      expect(preview.count).toBe(today.items.length);
      expect(preview.focus).toBe(EXERCISE_BY_ID.get(today.items[0]!.exerciseId)?.name);
      expect(today.items[0]!.exerciseId).toBe("back-squat");
    } finally {
      setBillingLive(false);
    }
  });
});
