import { makeGym, type GymPreset } from "./defaults";
import { EXERCISE_BY_ID } from "./exercises";
import { generate } from "./generator";
import { t } from "./i18n";
import type { Experience, Goal, Profile, Unit } from "./types";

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
  preset: GymPreset;
  gymName?: string;
  /** The id the gym will have, so the preview plans the same workout as Today. */
  gymId?: string;
};

/**
 * A short preview of the first adaptive workout from the setup answers, so the last
 * step can show the payoff before the lifter taps Start training.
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
  const gym = makeGym(draft.preset, draft.unit, draft.gymId ?? "setup-preview");
  if (draft.gymName) gym.name = draft.gymName;
  const profile: Profile = {
    name: "",
    goal: draft.goal,
    experience: draft.experience,
    daysPerWeek: draft.daysPerWeek,
    unit: draft.unit,
    bodyweight: draft.bodyweightKg,
    minutes: draft.minutes ?? 45,
    variability: "balanced",
    activeGymId: gym.id,
    blockStart: now,
    blockWeeks: 4,
    restSounds: true,
    onboarded: false,
    updatedAt: now,
    birthYear: draft.birthYear,
    sex: draft.sex,
    knownMaxes: draft.knownMaxes,
  };
  const plan = generate({ gym, profile, events: [], minutes: profile.minutes, now });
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
