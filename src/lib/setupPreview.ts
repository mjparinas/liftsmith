import { defaultProfile, makeGym, switchGymUnit, type GymPreset } from "./defaults";
import { can } from "./entitlements";
import { EXERCISE_BY_ID } from "./exercises";
import { generate } from "./generator";
import type { GymKit } from "./gymShare";
import { t } from "./i18n";
import { freeProgramFor, pickProgram, programPlan } from "./programs";
import type { Experience, Goal, Gym, Profile, Unit } from "./types";

/** Draft answers from setup, enough to preview Workout #1 before finish(). */
export type SetupDraft = {
  goal: Goal;
  experience: Experience;
  daysPerWeek: number;
  unit: Unit;
  bodyweightKg: number;
  minutes?: number;
  birthYear?: number;
  sex?: Profile["sex"];
  knownMaxes?: Profile["knownMaxes"];
  training?: Profile["training"];
  preset: GymPreset;
  gymName?: string;
  /** The id the gym will have, so the preview plans the same workout as Today. */
  gymId?: string;
  /** A nearby gym's kit, or the gym kept on a rerun, so the preview uses that equipment. */
  kit?: GymKit;
};

/** The gym setup will save, with plates in the chosen unit. */
export function setupGym(draft: SetupDraft): Gym {
  const id = draft.gymId ?? "setup-preview";
  if (draft.kit) {
    const gym: Gym = { ...draft.kit, id, updatedAt: 0 };
    const switched = gym.unit === draft.unit ? gym : switchGymUnit(gym, draft.unit);
    return draft.gymName ? { ...switched, name: draft.gymName } : switched;
  }
  const gym = makeGym(draft.preset, draft.unit, id);
  if (draft.gymName) gym.name = draft.gymName;
  return gym;
}

/**
 * A short preview of Workout #1 from the setup answers, so the last step can show the payoff
 * before the lifter taps Start training. Adaptive when they have it; otherwise the free program
 * Today will show after setup (`applyAccess`).
 */
export function setupPreview(
  draft: SetupDraft,
  now = Date.now(),
): {
  focus: string;
  minutes: number;
  count: number;
  line: string;
  summary: string;
} {
  const gym = setupGym(draft);
  const profile: Profile = {
    ...defaultProfile(now),
    name: "",
    goal: draft.goal,
    experience: draft.experience,
    daysPerWeek: draft.daysPerWeek,
    unit: draft.unit,
    bodyweight: draft.bodyweightKg,
    minutes: draft.minutes ?? 45,
    activeGymId: gym.id,
    onboarded: false,
    updatedAt: now,
    birthYear: draft.birthYear,
    sex: draft.sex,
    knownMaxes: draft.knownMaxes,
    ...(draft.training ? { training: draft.training } : {}),
  };
  const adaptive = generate({ gym, profile, events: [], minutes: profile.minutes, now });
  const src = pickProgram(freeProgramFor(gym), { profile, gym, events: [], now });
  const free = src.kind === "program" ? programPlan({ src, profile, gym, events: [], now }) : null;
  const plan = can("adaptive") ? adaptive : (free ?? adaptive);
  const first = plan.items[0]?.exerciseId;
  const focus = (first && EXERCISE_BY_ID.get(first)?.name) || t(`goal.${draft.goal}`);
  const count = plan.items.length;
  const minutes = plan.estMinutes || plan.minutes;
  const line = t("setup.preview.line", { focus, min: minutes, count });
  const summary = t("setup.preview.fallback", {
    days: draft.daysPerWeek,
    gym: draft.gymName ?? t(`gym.kind.${draft.preset}`),
    goal: t(`goal.${draft.goal}`),
  });
  return { focus, minutes, count, line, summary };
}
