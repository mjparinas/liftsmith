import type { BreathCustom, BreathPatternId } from "./breathing";
import { t, translated } from "./i18n";

// Core types. Weights are stored in kilograms everywhere; a gym's plates are kept in the gym's
// own unit (so 45 lb plates stay exactly 45 lb) and converted at the edges (src/lib/units.ts).

export type Unit = "kg" | "lb";

export const MUSCLES = [
  "chest",
  "frontDelts",
  "sideDelts",
  "rearDelts",
  "biceps",
  "triceps",
  "forearms",
  "abs",
  "obliques",
  "traps",
  "upperBack",
  "lats",
  "lowerBack",
  "glutes",
  "quads",
  "hamstrings",
  "adductors",
  "calves",
] as const;
export type Muscle = (typeof MUSCLES)[number];

/** Muscle names in the current language (src/locales, keys `muscle.*`). */
export const MUSCLE_LABEL: Record<Muscle, string> = translated(MUSCLES, (m) => `muscle.${m}`);

/** Large muscles take longer to recover (about 72 h against 48 h). */
export const LARGE_MUSCLES: ReadonlySet<Muscle> = new Set(["chest", "lats", "upperBack", "lowerBack", "glutes", "quads", "hamstrings"]);

export const EQUIPMENT = [
  "barbell",
  "ezBar",
  "trapBar",
  "dumbbells",
  "kettlebells",
  "bench",
  "inclineBench",
  "rack",
  "pullupBar",
  "dipBars",
  "cable",
  "latPulldown",
  "seatedRow",
  "legPress",
  "legExtension",
  "legCurl",
  "chestPress",
  "pecDeck",
  "shoulderPress",
  "smith",
  "hackSquat",
  "calfMachine",
  "hipMachine",
  "preacher",
  "assistedPullup",
  "bands",
  "rings",
  "box",
  "abWheel",
  "medicineBall",
  "jumpRope",
  "treadmill",
  "rower",
  "bike",
  "elliptical",
  "stairClimber",
  "skiErg",
  "sled",
  "battleRopes",
] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const EQUIPMENT_LABEL: Record<Equipment, string> = translated(EQUIPMENT, (e) => `equipment.${e}`);

export const EQUIPMENT_GROUPS: { title: string; items: Equipment[] }[] = [
  {
    get title() {
      return t("equipment.group.free");
    },
    items: ["barbell", "ezBar", "trapBar", "dumbbells", "kettlebells"],
  },
  {
    get title() {
      return t("equipment.group.benches");
    },
    items: ["bench", "inclineBench", "rack", "pullupBar", "dipBars", "box"],
  },
  {
    get title() {
      return t("equipment.group.machines");
    },
    items: [
      "cable",
      "latPulldown",
      "seatedRow",
      "legPress",
      "legExtension",
      "legCurl",
      "chestPress",
      "pecDeck",
      "shoulderPress",
      "smith",
      "hackSquat",
      "calfMachine",
      "hipMachine",
      "preacher",
      "assistedPullup",
    ],
  },
  {
    get title() {
      return t("equipment.group.small");
    },
    items: ["bands", "rings", "abWheel", "medicineBall", "jumpRope"],
  },
  {
    get title() {
      return t("equipment.group.cardio");
    },
    items: ["treadmill", "rower", "bike", "elliptical", "stairClimber", "skiErg", "sled", "battleRopes"],
  },
];

/** How an exercise is loaded decides how its weight is rounded and drawn. */
export type LoadKind = "barbell" | "dumbbell" | "kettlebell" | "machine" | "bodyweight";

export type Pattern = "squat" | "hinge" | "lunge" | "hpush" | "vpush" | "hpull" | "vpull" | "carry" | "core" | "isolation" | "cardio";

export interface Exercise {
  id: string;
  name: string;
  primary: Muscle[];
  secondary: Muscle[];
  /** Every item is needed. Bodyweight exercises need nothing. */
  needs: Equipment[];
  load: LoadKind;
  pattern: Pattern;
  compound: boolean;
  /** Starting load as a share of body weight for an intermediate lifter (per hand for dumbbells). */
  start: number;
  setup: string;
  cues: string[];
  /** The lifter made it. Used in swaps and logging, not picked by the generator. */
  custom?: boolean;
  /**
   * Cardio (pattern "cardio"): logged as time (reps are seconds), plus distance for "distance". Never
   * picked by the generator; added to a routine or a workout by the lifter.
   */
  cardio?: "distance" | "time";
  /**
   * A barbell move loaded on one end only, the other end pivoting in a landmine or a corner (landmine
   * presses, rows and squats, the T-bar row). Its plates go on that one end, so the plate graphic and
   * "One end: 10 lb" show them once, and the weight is the whole bar plus those plates.
   */
  oneEnd?: boolean;
}

export interface Bar {
  id: string;
  name: string;
  /** In the gym's unit. */
  weight: number;
}

export interface PlateStock {
  /** In the gym's unit. */
  weight: number;
  /** Plates owned (not pairs). */
  count: number;
}

export interface Gym {
  id: string;
  name: string;
  unit: Unit;
  equipment: Equipment[];
  bars: Bar[];
  plates: PlateStock[];
  /** Dumbbells owned, per hand, in the gym's unit. */
  dumbbells: number[];
  kettlebells: number[];
  /** Pin-stack step for machines and cables, in the gym's unit. */
  machineStep: number;
  /**
   * Bumper plates (Melvin, 2026-12-05): the full-size plates are all one diameter, thicker as they get heavier, in the
   * Olympic colours. Only how plates are drawn (the plate graphic and the 3D figure's bar); off draws iron plates.
   */
  bumper?: boolean;
  /**
   * Opt-in "pick this gym when I'm here" (Melvin, 2026-11-09). Approximate position only, kept on the
   * device (and in the user's own sync). Rounded to about 100 m when saved.
   */
  place?: { lat: number; lon: number; radiusM: number };
  /** The real gym this is (gymPlaces.ts on the server), when the lifter added it from Find gyms near you. */
  placeId?: string;
  /** Machine settings per exercise ("Seat 4", "Back pad 2"), machineSettings.ts. */
  settings?: Record<string, { label: string; value: string }[]>;
  updatedAt: number;
}

export type Goal = "strength" | "muscle" | "general";
export type Experience = "new" | "intermediate" | "advanced";
export type Variability = "consistent" | "balanced" | "variable";

export interface CalendarPrefs {
  /** Weekdays to train, 0 = Sunday. */
  days: number[];
  /** Local time of day, "HH:MM". */
  time: string;
  /** Training days were written to the device calendar. */
  write: boolean;
  /** The lifter allowed reading busy times (start and end only). */
  read: boolean;
}

/** One planned session in Plan my week (weekPlan.ts): when, and at which gym (its name kept for the reminders). */
export interface WeekPlanDay {
  at: number;
  gymId?: string;
  gym?: string;
}

/** Plan my week (weekPlan.ts): the sessions the lifter planned for the week starting `week` (local midnight), and when. */
export interface WeekPlan {
  week: number;
  days: WeekPlanDay[];
  setAt: number;
}

/** Liftsmith coach confirm mode (coachAiRules.ts, docs/decisions/liftsmith-coach.md). Kept here so Profile stays free of that module. */
export type CoachConfirm = "ask" | "approve" | "deny";

/** What Liftsmith coach may read beyond training (each off until turned on). */
export interface CoachShare {
  body?: boolean;
  recovery?: boolean;
  injuries?: boolean;
  /** Daily protein and calorie totals from Health, off by default. Not food logging. */
  food?: boolean;
}

export interface Profile {
  name: string;
  goal: Goal;
  experience: Experience;
  daysPerWeek: number;
  unit: Unit;
  /** Kilograms. */
  bodyweight: number;
  minutes: number;
  variability: Variability;
  activeGymId: string;
  /** Day the current training block started (ms). */
  blockStart: number;
  /** Weeks of build before the deload week. */
  blockWeeks: number;
  /** App sounds, including the rest-over chime (Settings › Sounds). */
  restSounds: boolean;
  /** Vibration on taps and at the end of rest. Missing means on. */
  haptics?: boolean;
  /** The daily quote on Today (Melvin, 2026-11-09). Missing means on. */
  quotes?: boolean;
  /**
   * Cycle-aware readiness (Melvin, 2026-11-09). Opt-in with its own consent screen; consentAt is when
   * the lifter agreed. Cycle data stays on the device (and the user's own sync), never in analytics or
   * feedback reports.
   */
  cycle?: { enabled: boolean; consentAt: number };
  /**
   * Pregnancy and postpartum mode (Melvin, 2026-11-19; pregnancy.ts). Opt-in with its own consent; the due date, and
   * the birth (start of a day, ms) once the baby's here. Stays on the device and the user's own sync, never in
   * analytics or feedback reports. Turning it off removes it.
   */
  pregnancy?: { consentAt: number; due?: number; birth?: number; csection?: boolean };
  /**
   * The Pro trial offer at the end of setup (trial.ts). Until native billing lands this only records the
   * choice; billing will read it to start the store trial.
   */
  pro?: {
    offeredAt: number;
    plan?: "annual" | "monthly" | "lifetime";
    trialStartedAt?: number;
    trialDays?: number;
    declinedAt?: number;
    subscribed?: boolean;
  };
  /** The plan source a lifter had while Pro, kept while they're on the free plan so Pro brings it back (store.applyAccess). */
  proPlan?: PlanSource;
  /** Calendar (roadmap MVP+2): training days written to the calendar, and busy times read with permission. */
  calendar?: CalendarPrefs;
  /** Explicit pre-commitment for the next workout (habits.ts): when they locked in and when they tapped Lock in. */
  nextCommit?: { at: number; setAt: number };
  /** Plan my week (weekPlan.ts, Melvin 2026-11-29): this week's and next week's plans, oldest first. */
  weekPlans?: WeekPlan[];
  /**
   * The lifter's own choice about the easier week (freshStart.ts): `{ at }` is Ease me in this week, tapped at `at`;
   * `{ at, off: true }` is Train as usual for the break whose last workout before it was at `at`.
   */
  freshStart?: { at: number; off?: boolean };
  /** Lean mode: no confetti, celebration sounds or pop-ups (Settings). */
  lean?: boolean;
  /** Share cards when a screenshot is taken (StatsShare.tsx); on unless turned off (Settings › Your data and privacy). */
  shotShare?: boolean;
  /**
   * Features that appear as the lifter gets used to the app (unlocks.ts, docs/decisions/unlocks.md). Missing means
   * an account from before unlocks (2026-11-18), which keeps everything. Set by the first setup.
   */
  reveal?: import("./unlocks").Reveal;
  /** Battery saver for the 3D figures: lower resolution and frame rate (Settings, src/lib/liteDemos.ts). */
  liteDemos?: boolean;
  /** Equipped cosmetics, won from crates (game.ts COSMETICS ids). */
  cosmetics?: {
    accent?: string;
    sound?: string;
    plates?: string;
    avatar?: string;
    /** The 3D figures' colour (a `figure` item, lift mastery 2026-11-27). Missing: the hologram's own cyan. */
    figure?: string;
    /** The frame drawn round share cards (a `frame` item). Missing: none. */
    frame?: string;
    /** The title on the Friends profile: a `title` item's id, with ":<exercise id>" for one naming a lift. Missing: none. */
    title?: string;
  };
  /**
   * Your stats (Settings › Body and units, BodyStats.tsx): the one place for age, sex and height, which
   * TDEE, fitness age, DOTS, strength scores and starting weights all read. Also asked in setup. Apple Health
   * fills age and sex (HealthWorkoutPlugin.swift `characteristics`); Health Connect has neither.
   */
  birthYear?: number;
  sex?: "male" | "female";
  /**
   * Whether this lifter's best big lifts count in the public strength standards (src/server/standards.ts), only inside
   * groups of 30 or more. Missing: counted outside the EU, EEA, UK and Switzerland (by where the account syncs from),
   * not inside them. Under-18s never count. Settings › Your data and privacy › Strength standards.
   */
  standards?: boolean;
  /**
   * Whether a workout at a gym added from the map counts, anonymously, toward that gym's owner insights (gymVisits.ts):
   * weekday, hour, length and kinds of equipment only. Missing means on, except where data choices need a yes first.
   * Under-18s never count. Settings › Your data and privacy › Gym insights.
   */
  gymStats?: boolean;
  /** Centimetres. From Health Connect or Apple Health when allowed, or entered in Your stats. */
  heightCm?: number;
  /** Under 18 only: body fat and the shaped figure turned on in Body › Health (teen.ts). Off by default. */
  bodyComp?: boolean;
  /** Body › Health's figure shaped from these numbers, body fat and tape measurements (bodyShape.ts). Off by default. */
  shapeFigure?: boolean;
  /** When height was entered by hand (ms), so an older health reading doesn't replace it. */
  heightAt?: number;
  /** Latest body fat reading (percent) from Health Connect or Apple Health, or entered by hand. */
  bodyFat?: { pct: number; at: number };
  /** TDEE settings (tdee.ts). Missing activity means it's read from the lifter's workouts. */
  tdee?: {
    activity?: "sedentary" | "light" | "moderate" | "heavy" | "athlete";
    useBodyFat?: boolean;
    /** Tools › Macros: the goal calories and macros are worked out for (calculators.ts). Missing means maintain. */
    goal?: "cut" | "maintain" | "bulk";
  };
  /** Tools › Heart rate zones: a maximum heart rate the lifter knows (bpm). Missing means estimated from age. */
  hrMax?: number;
  /** Estimated one-rep maxes (kg) the lifter entered at setup, keyed by exercise id (KNOWN_LIFTS). */
  knownMaxes?: Partial<Record<string, number>>;
  /**
   * Reminders and lifecycle messages (messages.ts). Each type is on or off per channel; missing means
   * the default (Pro offers off, the rest on). Email needs an address and a confirmed opt-in.
   */
  messages?: {
    push: Partial<
      Record<
        | "reminder"
        | "missed"
        | "streak"
        | "milestone"
        | "pro"
        | "tour"
        | "weekly"
        | "trial"
        | "recap"
        | "records"
        | "friends"
        | "rehab"
        | "season",
        boolean
      >
    >;
    email?: {
      address: string;
      consentAt: number;
      status: "pending" | "confirmed" | "unsubscribed";
      kinds: Partial<
        Record<
          | "reminder"
          | "missed"
          | "streak"
          | "milestone"
          | "pro"
          | "tour"
          | "weekly"
          | "trial"
          | "recap"
          | "records"
          | "friends"
          | "rehab"
          | "season",
          boolean
        >
      >;
    };
    /** When reminders were first set up: comebacks count from here until there's a workout. */
    startedAt?: number;
    /** The lifter turned "Email me" off. Email is on by default for signed-in adults (Melvin, 2026-11-14), so this
     *  is what keeps it off on every device. */
    emailOff?: boolean;
    /** The number on the app icon (iconBadge.ts, Melvin 2026-11-19). Missing means on. */
    badge?: boolean;
    /** Reminders at the time the lifter usually starts, learned from their workouts (usualTime.ts, Melvin 2026-11-29).
     *  Missing means on; false uses the picked time. */
    usualTime?: boolean;
  };
  /** One-rep max goals with a date (goals.ts). */
  goals?: import("./goals").LiftGoal[];
  /** Three-week fixes started from the plateau detective (plateau.ts). */
  plateauFixes?: import("./plateau").PlateauFix[];
  /**
   * Where Today's plan comes from (programs.ts). Missing means the adaptive generator. A program keeps
   * the starting weights frozen when it was picked (kg, keyed by program slot), so replaying the
   * history always gives the same weights; everything after that is derived from the logged sets.
   * Saved routines plug in as their own kind.
   */
  planSource?: PlanSource;
  /** Appearance: dark (default), light, or follow the system (theme.ts). */
  theme?: "dark" | "light" | "system";
  /** Accessibility: text size, colour-blind safe colours, contrast (a11y.ts). */
  a11y?: import("./a11y").A11y;
  /** Language: follow the phone, or a chosen one (i18n.ts). */
  language?: import("./i18n").LangPref;
  /** Delightful extras (moments, themes, voice coach, ghost mode...). See "Delightful extras" in AGENTS.md. */
  delight?: DelightPrefs;
  /** Saved routines, newest first (routines.ts). */
  routines?: Routine[];
  /**
   * Official Plans the lifter liked (`officialPlans/`). Liked ids float to the top of `#/plans`.
   * Synced with the profile.
   */
  likedPlans?: string[];
  /**
   * Connected apps (connections.ts): whether finished workouts go to Strava once it's connected (missing
   * means yes).
   */
  connections?: { stravaPost?: boolean };
  /**
   * Liftsmith coach (coachAiRules.ts, docs/decisions/liftsmith-coach.md): what happens to the actions it proposes.
   * "ask" (missing) shows a confirm card for each, "approve" applies them at once with Undo where it can, "deny" keeps
   * the chat to words only.
   *
   * Types live here (not imported from coachAiRules) so the engine typecheck stays a closed graph: coachAiRules pulls
   * labs → entitlements → billing → the store, which noUncheckedIndexedAccess was never meant to cover.
   */
  coachConfirm?: CoachConfirm;
  /** What Liftsmith coach may read beyond training (each off unless turned on), as an AI assistant's consent. */
  coachShare?: CoachShare;
  /**
   * Count workouts from other apps (Settings › Connected apps; outside.ts): read runs, rides, sports and classes
   * from Health Connect or Apple Health into recovery and the plan. When it was turned on (ms), or missing when
   * off. The time goes into each imported workout's id, because a deleted event id is never synced again: turning
   * it off deletes them, and turning it back on reads them under new ids.
   */
  outsideWorkouts?: number;
  /** Workout preferences (Settings › Workout preferences, training.ts). Missing fields mean the automatic default. */
  training?: TrainingPrefs;
  /** The local day (random.ts dayKey) the length slider was last moved, so the default length comes back the next day. */
  minutesDay?: string;
  onboarded: boolean;
  updatedAt: number;
}

/** How effort is shown: reps in reserve, or RPE (10 minus reps in reserve). Stored as RIR either way. */
export type EffortScale = "rir" | "rpe";
/** The rest-over alert: sound, vibration, both, or neither (the timer still shows). */
export type RestAlert = "both" | "sound" | "vibrate" | "silent";

/** One exercise's own rest, rep range and working sets, set by the lifter. */
export interface ExercisePrefs {
  /** Seconds. */
  rest?: number;
  /** Lowest and highest reps for double progression. */
  reps?: [number, number];
  sets?: number;
}

/**
 * Workout preferences (Melvin, 2026-11-09). Every field is optional; missing means the automatic
 * choice (by goal, by the block, or the old default), so older profiles load unchanged.
 */
export interface TrainingPrefs {
  /** Default rest in seconds for compound lifts and for isolation work. */
  rest?: { compound?: number; isolation?: number };
  /** Preferred rep ranges for compound lifts and for isolation work. */
  reps?: { compound?: [number, number]; isolation?: [number, number] };
  /** Working sets per exercise. Missing is automatic (3, 4 on the first big lifts, more when time allows). */
  sets?: number;
  /** Per-exercise overrides, keyed by exercise id. They win over everything above. */
  exercises?: Record<string, ExercisePrefs>;
  effort?: EffortScale;
  /** Start the rest timer by itself after Log set. Missing means on. */
  autoRest?: boolean;
  /** Missing means it follows Sounds and Vibration. */
  restAlert?: RestAlert;
  /** A gentle buzz 10 seconds before rest ends (restWarnOn). Missing means on; it only buzzes when the rest-over alert vibrates. */
  restWarn?: boolean;
  /** Keep the screen on during a workout. Missing means on. */
  keepAwake?: boolean;
  /** The Now playing control on Today and the workout screen (nowPlaying.ts). Missing means on. */
  nowPlaying?: boolean;
  /** Start opens the day's warm-up stretches first (Stretch.tsx; skippable). Missing means off. */
  warmFirst?: boolean;
  /** Seconds of get-ready countdown before each stretch and each side (0 is off). Missing means 5 (readySeconds in stretches.ts). */
  stretchReady?: number;
  /** Done offers cool-down stretches for the muscles just trained. Missing means on. */
  coolDown?: boolean;
  /** Liked exercises: the adaptive planner picks them much more often (pickWeights.ts). */
  favourites?: string[];
  /** Excluded exercises: never picked by the adaptive planner or suggested as swaps (training.ts). */
  excluded?: string[];
  /** When the lifter reset an exercise's pick weight (ms), by exercise id: swaps before then no longer count (pickWeights.ts). */
  pickResets?: Record<string, number>;
  /** Muscles that get more weekly sets and go first in the plan. */
  priorities?: Muscle[];
  /** Default workout length (minutes) the slider goes back to each day. Missing means it stays where it was left. */
  minutes?: number;
  /** 1 Monday (default) or 0 Sunday: streaks, quests and weekly stats. */
  weekStart?: 0 | 1;
  /** Adaptive workouts pair exercises that don't share muscles into supersets, with shorter rest (autoSuperset.ts). Missing means off. */
  supersets?: boolean;
  /** With supersets on: heavy barbell squats and hinges (every barbell compound on a strength goal) stay on their own. Missing means on. */
  bigAlone?: boolean;
  /** Lighter warm-up sets before the first heavy sets for each muscle (warmup.ts). Missing means on. */
  warmups?: boolean;
}

export type PlanSource =
  | { kind: "adaptive" }
  | { kind: "program"; id: string; startedAt: number; start: Record<string, number> }
  | { kind: "routine"; id: string }
  /**
   * A multi-day coach program the lifter is following (coachProgramAssign.ts): Today picks the day whose weekdays
   * include today, for `weeks` weeks from `startedAt`.
   */
  | {
      kind: "coachProgram";
      assignId: string;
      coachId: string;
      programId: string;
      title: string;
      startedAt: number;
      weeks: number;
      /** Local routine ids in day order. */
      dayIds: string[];
      /** Parallel to dayIds: JS getDay() weekdays (0=Sun … 6=Sat) each day runs. */
      weekdays: number[][];
      /** The program's phases in order, when it has more than its one week (weekdays inside are parallel to dayIds). */
      phases?: ProgramPhase[];
      /** The assign's `updatedAt` these days came from, so a later change from the coach is picked up once. */
      syncedAt?: number;
      /** In order (stage 5): the next day whenever the lifter trains, not by weekday; the weekdays are a rhythm. */
      inOrder?: boolean;
    };
/**
 * A phase of a coach's program (program builder stage 2, 2026-11-26): its own week repeated for a few weeks. Build runs
 * the routines as written; Deload halves the sets and goes 10% lighter; Peak cuts the sets by a third.
 */
export type PhaseKind = "build" | "deload" | "peak";
export const PHASE_KINDS: readonly PhaseKind[] = ["build", "deload", "peak"];

export interface ProgramPhase {
  kind: PhaseKind;
  /** 1 to 16. */
  weeks: number;
  /** Parallel to the program's days: the weekdays (JS getDay()) each day runs in this phase; empty is not in it. */
  weekdays: number[][];
}

/** A saved routine (routines.ts): exercises, set counts and supersets, in order. */
export interface RoutineItem {
  exerciseId: string;
  sets: number;
  /** Superset: neighbours with the same group are done back to back. */
  group?: string;
  /**
   * A physio's prescribed reps, or seconds when the exercise is timed (1 to 120). Missing: progression picks them.
   * Only used when the routine is a rehab program (2026-11-22).
   */
  reps?: number;
  /**
   * A coach's rep range for this exercise ends here (`reps` to `repsTo`, e.g. 8 to 10), from the program builder
   * (2026-11-26). Each lifter's own progression still picks the weight inside it. Missing: the usual range.
   */
  repsTo?: number;
  /** A short cue from the physio (about 80 characters). Missing: the usual target note. */
  cue?: string;
}

/** The built-in rehab protocols, one per area (rehab.ts). */
export type RehabProtocolId = "knee" | "lowBack" | "shoulder" | "ankle" | "hip" | "neck";

/** Where a rehab routine is in its protocol (2026-11-17). */
export interface RehabPlan {
  id: RehabProtocolId;
  /** 1 to 3. */
  phase: number;
  /** The physio let the lifter move up or back a phase on their own when the pain rule says so. */
  self?: true;
  /** When this phase started on this phone (saved or moved), so only its own sessions count. */
  since?: number;
}

export interface Routine {
  id: string;
  name: string;
  items: RoutineItem[];
  createdAt: number;
  updatedAt: number;
  /**
   * A rehab program from the lifter's physio or coach (trainer-mode.md, physio support): injury mode keeps every
   * exercise as written instead of skipping or lightening it, and asks about pain between sets.
   */
  rehab?: boolean;
  /**
   * Rehab: the injury area the program is for (2026-11-15). Saving it logs that injury when none is active, its pain
   * check asks about that injury only, and Today offers it while that injury is active. Missing on older programs:
   * every active injury counts, as before.
   */
  rehabPart?: BodyPart;
  /** Rehab: how many times a week the physio asked for (1 to 7). Missing: about every other day, as before. */
  perWeek?: number;
  /**
   * Rehab: the phased protocol it follows and the phase it's in (2026-11-17, rehab protocols; rehabPhases.ts). Missing on
   * a routine that isn't one of the built-in protocols.
   */
  rehabPlan?: RehabPlan;
  /**
   * The coach plan this routine was saved from (2026-11-22). When that plan disappears, Today asks whether to stop
   * the program or keep doing it. Stays on the phone with the routine; it does not travel in a share code.
   */
  assignedPlan?: { id: string; coachId: string };
  /**
   * A day of a season program assigned by a coach (coachProgramAssign.ts). Stays on the phone; not in a share code.
   */
  assignedProgram?: { assignId: string; coachId: string; dayIndex: number };
  /**
   * Workouts with parts (sessions-with-parts.md, stage 3): a warm-up before and a cool-down after the exercises,
   * each with its own stretches or none to let the app pick for the day's muscles. Missing: just the exercises.
   */
  parts?: RoutinePart[];
}

/**
 * A part of a routine besides its exercises: a warm-up or cool-down (stretches), or cardio after the lifting
 * (stage 5). The lifting (or rehab) part is the routine's `items`.
 */
export interface RoutinePart {
  kind: "warm" | "cool" | "cardio";
  /** Warm-up and cool-down: stretch ids in order; empty or missing lets the app pick for the day's muscles. */
  stretches?: string[];
  /** Cardio: the cardio exercise (exercises.ts `cardio`), or missing to use the lifter's last one. */
  exerciseId?: string;
  /** Cardio: minutes, or missing to repeat last time's. */
  minutes?: number;
}

export interface DelightPrefs {
  /** Spoken cues between sets. Off by default. */
  voice?: boolean;
  /**
   * Which voice speaks the cues: the phone's system TTS (default), or Piper Amy (Pro, English, bundled
   * under /piper/). System is used whenever Amy isn't available (no Pro, another language, or Piper fails).
   */
  voiceEngine?: "system" | "amy";
  /** Optional system TTS voice id (platform voice URI / name) when `voiceEngine` is system. */
  voiceId?: string;
  /** Race last time's pace on the rest timer. On unless turned off. */
  ghost?: boolean;
  /** Show only the plates to add or take off between sets. On unless turned off. */
  plateMemory?: boolean;
  /** One common form mistake for the next set on the rest timer (formFaults.ts). On unless turned off. */
  formCheck?: boolean;
  /** Breathing pattern in Tools › Breathing (`breathing.ts`). Box breathing unless picked. */
  breath?: BreathPatternId;
  /** Seconds for each side of the lifter's own pattern, when `breath` is "custom". */
  breathCustom?: BreathCustom;
  /** Earned theme picked in Settings (themes.ts). */
  theme?: string;
  /** Earned app icon picked in Settings (native only). */
  icon?: string;
  /** Themes the lifter has already been told about, for the "new theme" moment. */
  seenThemes?: string[];
  /** Lifter skin picked in Settings › Look and feel (skins.ts). Missing: the wireframe, Classic cyan ("holo"). */
  skin?: string;
  /** Lifter skins the lifter has already been told about, for the "new lifter skin" moment. */
  seenSkins?: string[];
  /** Strength score adjusted for age (needs a birth year). On unless turned off. */
  ageAdjust?: boolean;
  /** Gym buddies for check-ins: names only, kept on the device and in the user's own sync. */
  buddies?: { id: string; name: string }[];
  /** Moments already shown on Today, so each appears once. */
  seenMoments?: string[];
  /** Training seasons on Today, Awards and the Locker (seasons.ts). On unless turned off; points still count while off. */
  seasons?: boolean;
  /**
   * Keep it simple (gameChrome.ts): hide XP, quests, league, crates, seasons and mastery chrome on Today, Done and
   * the workout screen. Off by default; progress still accrues. Lean mode stays motion-only.
   */
  simple?: boolean;
}

// --- Events: everything that happens is appended, and every stat is derived from them. ---

interface EventBase {
  id: string;
  at: number;
}

export interface SetEvent extends EventBase {
  type: "set";
  sessionId: string;
  exerciseId: string;
  /** Kilograms of external load (0 for plain bodyweight). */
  weight: number;
  reps: number;
  /** Reps (or seconds for holds) the plan asked for. */
  targetReps: number;
  /** Metres covered, for cardio logged with distance (reps are then the seconds it took). */
  distanceM?: number;
  /** Average watts, for cardio filled in by a Bluetooth gym machine (Labs, `labGymMachines`). */
  powerW?: number;
  /** Reps in reserve the plan aimed for. */
  rir: number;
  // Captured automatically (Melvin, 2026-11-09: "win on data"). Optional so older events still load.
  /** Kilograms the plan suggested, to compare with what was lifted. */
  targetWeight?: number;
  /** When the work started (ms): the end of the rest before it, or the start of the exercise. */
  startedAt?: number;
  /** Seconds from start to Log set. Left out when the gap is too long to be one set. */
  durationSec?: number;
  /** Seconds actually rested before this set (planned rest plus any +30 s or early skip). */
  restSec?: number;
  hrAvg?: number;
  hrMax?: number;
  /** Heart rate at Log set, the peak effort of the set. */
  hrEnd?: number;
  /** Part of a challenge (e.g. as many reps as possible on the last set). */
  challenge?: boolean;
  /** Done lighter for an injury, at this share of the usual load (injury.ts). Progression skips these sets. */
  injuryPct?: number;
  /** A program's "as many reps as you can" set: targetReps is the minimum. */
  amrap?: boolean;
  /** Planned lighter for the first session back after a break (layoff.ts); a program builds on it. */
  comeback?: boolean;
  /** The program lift this set counts for (programs.ts), kept through swaps. */
  slot?: string;
  /** Superset group, shared by the exercises done back to back with this one. */
  superset?: string;
  /**
   * Dumbbells or kettlebells held (1 or 2), recorded when the set is logged so a later change to the
   * exercise never rewrites history. `weight` is per implement. Missing on older sets: sides.ts
   * fills it from the exercise.
   */
  implements?: 1 | 2;
  /** Per-side exercises (sides.ts) when the two sides differ: reps on each. `reps` is then the lower. */
  repsL?: number;
  repsR?: number;
  /**
   * A bonus set added between sets (set types, 2026-11-11): a drop set (lighter, straight after the one
   * before) or a rest-pause set (same weight after a short pause). Counted in volume and stats; progression,
   * ghost mode and plateaus read only the planned sets (progression.ts sessionsOf).
   */
  tag?: SetTag;
  /**
   * The last full rep's mean lifting speed (m/s), when the camera counted the set with a scale (the
   * lifter's height) and today's max lab is on. Sets taken to about failure teach that lab the lifter's
   * own end-of-set speed (personalMvt in reps/speedMax.ts).
   */
  endSpeed?: number;
  /** Mean speed of the set's full reps (m/s), next to endSpeed, so a set's speed and its drop-off can be read later. */
  meanSpeed?: number;
  /** The camera saw a rep that didn't make it up after the last full one: the set went to failure. */
  failedRep?: true;
  /**
   * Workouts with parts (sessions-with-parts.md, stage 5): the part this set was done in when it was a rehab or cardio
   * part beside the lifting. Rehab sets never move progression, recovery or plateaus. Missing: the workout's main part.
   */
  partId?: ItemPart;
}

/** A part made of exercises beside the main lifting: the physio's rehab, or cardio after the lifting. */
export type ItemPart = "rehab" | "cardio";

/** Set types the lifter adds between sets. Failure is the reps-left rating of 0 (EffortEvent). */
export type SetTag = "drop" | "restPause";

export interface SessionStartEvent extends EventBase {
  type: "sessionStart";
  sessionId: string;
  gymId: string;
  minutes: number;
  /** The day's push / normal / recover call the plan was built with, and its score. */
  call?: "push" | "normal" | "recover";
  readiness?: number;
  /** The lifter changed the call before starting. */
  callOverridden?: boolean;
  challenge?: boolean;
  /** Logged by hand after the fact on the web dashboard, not tracked live (no timing or heart rate); or run on a watch
   *  with the phone away and saved when the watch reached the phone (watchWorkout.ts, "watch"). */
  source?: "manual" | "watch";
  /** Logged on a school coach's team session tablet (teamSessions.ts on the server): the team's name. */
  team?: string;
  /** The program and day the plan came from (programs.ts). */
  program?: { id: string; day: number };
  /** The saved routine the workout came from, if any. */
  routine?: string;
  /** The parts planned at Start, in order (workouts with parts), when there was more than lifting. */
  plan?: { kind: PartKind; ref?: string }[];
}

export interface SessionEndEvent extends EventBase {
  type: "sessionEnd";
  sessionId: string;
  seconds: number;
  avgHr?: number;
  maxHr?: number;
  minHr?: number;
  kcal?: number;
  /** Seconds under load (sum of set durations) and resting between sets. */
  workSec?: number;
  restSec?: number;
  /** Ended automatically because the workout was left running (see AUTO_END_MS in store.ts). */
  auto?: boolean;
  /**
   * The parts done, in order (workouts with parts, docs/decisions/sessions-with-parts.md), when the workout had
   * more than lifting. Missing means the whole workout was one lifting part, and sessions.ts reads it that way.
   */
  parts?: SessionPart[];
}

/** A piece of a workout: lifting, a warm-up or cool-down, rehab, cardio or a fitness test. */
export type PartKind = "warm" | "lift" | "rehab" | "cardio" | "cool" | "stretch" | "test";

export interface SessionPart {
  /** Unique within the workout. */
  id: string;
  kind: PartKind;
  start: number;
  end: number;
  /** Where it came from: a routine part, a rehab program, the stretch moment. */
  ref?: string;
}

/** The whole heart rate stream of a session, saved once at the end. */
export interface HrSeriesEvent extends EventBase {
  type: "hrSeries";
  sessionId: string;
  /** Session start (ms); t holds whole seconds from it. */
  start: number;
  t: number[];
  bpm: number[];
}

export type Rating = -1 | 0 | 1;

export interface FeedbackEvent extends EventBase {
  type: "feedback";
  sessionId: string;
  exerciseId: string;
  /** -1 too hard, 0 about right, 1 too easy. */
  rating: Rating;
}

export interface SwapEvent extends EventBase {
  type: "swap";
  sessionId: string;
  from: string;
  to: string;
  /** Not available here: the generator avoids it at this gym for two weeks. */
  avoid: boolean;
  /** Active gym when swapped on Today before a workout session starts. */
  gymId?: string;
}

/** The first day of a period, logged by the lifter (cycle-aware readiness). */
export interface CycleEvent extends EventBase {
  type: "cycle";
  /** Local midnight of the day the period started (ms). */
  day: number;
}

/**
 * A month the lifter had Pro (billing.ts proMember), logged once per calendar month the app sees it, with the id
 * "pro-YYYY-MM" so every device writes the same one and a repeat is a no-op. The Pro achievement counts them,
 * so the badge and its rewards stay earned after a subscription ends.
 */
export interface ProEvent extends EventBase {
  type: "pro";
  /** "YYYY-MM", local time. */
  month: string;
}

/**
 * An extra day of adaptive workouts for a free lifter, from the streak flame easter egg (seven quick taps on the
 * flame on Today; freeAdaptive.ts). One a day (the id is `bonus-day-<day>`, so two devices can't make two), three
 * a week. An event like any other, so it syncs to the account and a reinstall doesn't reset the count.
 */
export interface BonusDayEvent extends EventBase {
  type: "bonusDay";
  /** The lifter's local day it was unlocked for (random.ts `dayKey`). */
  day: string;
}

/** A body weight weigh-in (progress photos screen). Kilograms. */
export interface BodyweightEvent extends EventBase {
  type: "bodyweight";
  kg: number;
  /** Body fat percentage, when a scale or Health Connect / Apple Health gave one (insights.ts). */
  bodyFat?: number;
}

/** Body measurements (competitor gaps, Melvin 2026-11-11), tape-measure sites on the Body and photos screen. */
export const MEASURE_SITES = ["waist", "hips", "chest", "shoulders", "neck", "arm", "forearm", "thigh", "calf"] as const;
export type MeasureSite = (typeof MEASURE_SITES)[number];

/** One tape measurement, in centimetres (shown in inches when the lifter uses pounds). */
export interface MeasureEvent extends EventBase {
  type: "measure";
  site: MeasureSite;
  cm: number;
}

/** The fitness tests on Body › Health (fitTests.ts): dead hang, one-leg stand, 30-second chair stand. */
export type FitTest = "hang" | "balance" | "chair";

/**
 * One fitness test result (fitTests.ts, Melvin 2026-11-11): seconds for the dead hang and the one-leg stand,
 * full stands for the chair stand. The one-leg stand also records eyes open or closed. Health data: it stays on
 * the device (and the lifter's own sync), never analytics, feedback or share links.
 */
export interface FitTestEvent extends EventBase {
  type: "fitTest";
  test: FitTest;
  value: number;
  eyes?: "open" | "closed";
}

/** A health measure the twin reads from Health Connect / Apple Health (health.ts readDaily, twin.ts). */
export type HealthMetric = "sleep" | "hrv" | "restingHr" | "steps" | "vo2max" | "breathing" | "kcalIn" | "protein" | "carbs" | "fat";

/**
 * One day's reading of a health measure from Health Connect or Apple Health (the health twin, twin.ts):
 * hours asleep for the night that ended that day, the day's average HRV (ms), resting heart rate (bpm),
 * steps, VO2 max (mL/kg/min), overnight breathing rate (breaths a minute), or calories (`kcalIn`) and grams of
 * protein eaten that day, from a food app (finished days only; the food coach's notes, insights.ts). The id holds the metric,
 * day and value, so a re-import of the same number adds nothing; when a day's number changes (more
 * samples came in), the reading with the latest `at` wins. Health data: it stays on the device (and the
 * lifter's own sync), never analytics, feedback or share links.
 */
export interface HealthEvent extends EventBase {
  type: "health";
  metric: HealthMetric;
  /** Local day, YYYY-MM-DD. */
  day: string;
  value: number;
}

/**
 * A TDEE snapshot (tdee.ts), recorded whenever an input that matters changes, so the history and graph
 * keep the past even after the profile moves on. Calories a day.
 */
export interface TdeeEvent extends EventBase {
  type: "tdee";
  kcal: number;
  bmr: number;
  kg: number;
  cm: number;
  age: number;
  sex: "male" | "female";
  activity: "sedentary" | "light" | "moderate" | "heavy" | "athlete";
  /** Where the activity level came from: the lifter's workouts, the days-a-week goal, or picked by hand. */
  activitySource: "workouts" | "steps" | "plan" | "manual";
  /** Training days a week behind an automatic activity level. */
  perWeek?: number;
  /** Average steps a day behind a steps-based activity level. */
  steps?: number;
  bodyFat?: number;
  formula: "mifflin" | "katch";
  /** Recorded on its own when an input changed, or saved from the calculator. */
  trigger: "auto" | "manual";
  changes: ("first" | "weight" | "age" | "height" | "sex" | "activity" | "bodyFat" | "recheck")[];
}

/**
 * "I'm at the gym" sent to gym buddies through the share sheet. Accounts don't link lifters to each other, so
 * nothing is delivered in the app. Buddy names only, never contact details.
 */
/**
 * Stretches done (src/lib/stretches.ts): the warm-up before a workout, the cool-down after one, a rest-day
 * stretch, or ones the lifter picked from the library. Stretch ids; `seconds` is how long it took.
 */
export interface StretchEvent extends EventBase {
  type: "stretch";
  moment: "warm" | "cool" | "rest" | "pick";
  ids: string[];
  seconds: number;
  /**
   * The workout this was done with (workouts with parts, 2026-11-13): set on a cool-down logged soon after a
   * workout ends. Missing on older and stand-alone stretches; sessions.ts then joins them by time.
   */
  sessionId?: string;
}

export interface CheckinEvent extends EventBase {
  type: "checkin";
  gymId?: string;
  buddies: string[];
}

/**
 * The pre-workout check-in on Today: how the lifter feels, in three taps at most. The newest one from today
 * moves today's call (readiness.ts); older ones are history. Kept and synced like any other event.
 */
export interface FeelEvent extends EventBase {
  type: "feel";
  /** −1 low, 0 okay, 1 great. */
  energy: -1 | 0 | 1;
  /** Sore from the last workout. */
  sore?: boolean;
  /** Feeling ill: today becomes an easy day whatever else the data says. */
  unwell?: boolean;
}

/** A warm-up set (warmup.ts). Its own type, so stats, recovery, progression and streaks never count it. */
export interface WarmupEvent extends EventBase {
  type: "warmup";
  sessionId: string;
  exerciseId: string;
  /** Kilograms, per hand for dumbbells. */
  weight: number;
  reps: number;
}

/** A note the lifter wrote on an exercise during a workout. The latest one shows next time. */
export interface NoteEvent extends EventBase {
  type: "note";
  sessionId: string;
  exerciseId: string;
  text: string;
}

/**
 * The lifter's own name and note for a whole workout (2026-11-11), written after it ends (the Done screen,
 * or editing it in History). The latest one wins; saving again deletes the old one (editHistory.ts).
 */
export interface SessionNoteEvent extends EventBase {
  type: "sessionNote";
  sessionId: string;
  name?: string;
  text?: string;
}

/** How a logged set actually felt: reps the lifter says they had left (0 = failure, 4 = four or more). */
export interface EffortEvent extends EventBase {
  type: "effort";
  setId: string;
  rir: number;
}

/** The lifter's own exercise (table stakes, 2026-11-09). Registered into the library on load. */
export interface CustomExerciseEvent extends EventBase {
  type: "customExercise";
  exercise: Pick<Exercise, "id" | "name" | "primary" | "secondary" | "load" | "compound">;
}

// --- Injury mode (Melvin, 2026-11-09; injury.ts). Kept on the device, never in analytics or reports. ---

export const BODY_PARTS = [
  "neck",
  "shoulder",
  "elbow",
  "wrist",
  "chest",
  "upperBack",
  "lowerBack",
  "abs",
  "hip",
  "groin",
  "quad",
  "hamstring",
  "knee",
  "calf",
  "ankle",
] as const;
export type BodyPart = (typeof BODY_PARTS)[number];

/** The lifter logged an injury or a sore spot. Affected exercises are skipped until it's marked healed. */
export interface InjuryEvent extends EventBase {
  type: "injury";
  injuryId: string;
  part: BodyPart;
}

/** What to do with exercises an injury affects: one exercise, or every one when exerciseId is left out. */
export interface InjuryRuleEvent extends EventBase {
  type: "injuryRule";
  injuryId: string;
  exerciseId?: string;
  /** skip: leave it out. light: keep it at pct% of the usual load. ok: the lifter says it doesn't hurt. */
  action: "skip" | "light" | "ok";
  pct?: number;
  /** The lifter read and accepted the risk warning before choosing to train it. */
  ack?: boolean;
}

export interface InjuryHealedEvent extends EventBase {
  type: "injuryHealed";
  injuryId: string;
}

/** A 0–10 pain rating for an injury: when it's logged, between sets, after a workout, or any day. */
export interface PainEvent extends EventBase {
  type: "pain";
  injuryId: string;
  /** 0 no pain, 10 the worst imaginable. */
  score: number;
  sessionId?: string;
  exerciseId?: string;
  /** A rating the day after a rehab workout, for that workout's session (2026-11-17, rehab protocols). */
  nextDay?: string;
}

/** What kind of workout an outside workout was (outside.ts), for its fatigue and its name. */
export type OutsideKind =
  "run" | "walk" | "hike" | "ride" | "swim" | "row" | "cardio" | "hiit" | "strength" | "sport" | "climb" | "snow" | "mind" | "other";

/**
 * A workout done outside Liftsmith that another app saved to Health Connect or Apple Health (outside.ts,
 * docs/decisions/outside-workouts.md), read only while Count workouts from other apps is on. Id `hw-<Health's id>`.
 * `at` is its start. It tires muscles in the recovery map and can be a readiness signal; it never counts as a
 * Liftsmith workout.
 */
export interface OutsideEvent extends EventBase {
  type: "outside";
  kind: OutsideKind;
  seconds: number;
  distanceM?: number;
  kcal?: number;
  /** The app or device that recorded it, as Health names it. */
  source?: string;
}

/** The lifter chose a graded return (after reading the risks): skipped exercises come back lighter, step by step. */
export interface InjuryReturnEvent extends EventBase {
  type: "injuryReturn";
  injuryId: string;
  ack: true;
}

/** Joined a 30-day challenge (thirtyDay.ts), or changed its level when it's already running. */
export interface ThirtyJoinEvent extends EventBase {
  type: "thirtyJoin";
  /** A challenge id (THIRTY_CHALLENGES). */
  challenge: string;
  level: "beginner" | "intermediate" | "advanced";
}

/** One day of a 30-day challenge done: the reps or seconds actually done. `joinId` is the join event's id. */
export interface ThirtyDayEvent extends EventBase {
  type: "thirtyDay";
  joinId: string;
  day: number;
  amount: number;
}

/** Left a 30-day challenge before the end. */
export interface ThirtyLeaveEvent extends EventBase {
  type: "thirtyLeave";
  joinId: string;
}

/** Joined the New Year workout challenge (yearChallenge.ts); goal is finished workouts Dec 1 – 31 Jan. */
export interface YearChallengeJoinEvent extends EventBase {
  type: "yearChallengeJoin";
  /** January calendar year that names the season. */
  seasonYear: number;
  goal: 4 | 8 | 12;
}

// Every event kind, one per line so two changes adding an event don't touch the same line.
export type AppEvent =
  | ProEvent
  | BonusDayEvent
  | BodyweightEvent
  | MeasureEvent
  | FitTestEvent
  | HealthEvent
  | TdeeEvent
  | CheckinEvent
  | StretchEvent
  | FeelEvent
  | SetEvent
  | SessionStartEvent
  | SessionEndEvent
  | FeedbackEvent
  | SwapEvent
  | HrSeriesEvent
  | CycleEvent
  | WarmupEvent
  | NoteEvent
  | SessionNoteEvent
  | EffortEvent
  | CustomExerciseEvent
  | InjuryEvent
  | InjuryRuleEvent
  | InjuryHealedEvent
  | PainEvent
  | InjuryReturnEvent
  | OutsideEvent
  | ThirtyJoinEvent
  | ThirtyDayEvent
  | ThirtyLeaveEvent
  | YearChallengeJoinEvent;
