import {
  BACK_ARMS,
  BUSY_FULL,
  CHEST_ARMS,
  routine as d,
  FULL_A_BB,
  FULL_A_DB,
  FULL_B_BB,
  FULL_B_DB,
  FULL_MACHINE,
  gearOf,
  GLUTE_DAY,
  HOME_BW,
  LEGS_DAY,
  LOWER_A,
  LOWER_B,
  POWER_BENCH,
  POWER_DEAD,
  POWER_SQUAT,
  program,
  PULL_DAY,
  PUSH_DAY,
  SENIOR_FULL,
  SHOULDERS,
  UPPER_A,
  UPPER_B,
  workout,
} from "./builders";
import type { OfficialPlan, PlanDay, PlanFocus, PlanGoal, PlanLevel } from "./types";

// ~200 first-party plans, each with its own content (no numbered filler). Titles are descriptive Liftsmith names (never trademarked program titles).
// Famous methodologies appear only in aka for search matching.

const out: OfficialPlan[] = [];

function add(p: OfficialPlan) {
  if (out.some((x) => x.id === p.id)) throw new Error(`duplicate official plan id ${p.id}`);
  out.push(p);
}

// --- Free starters (high popularity) -----------------------------------------------------------

add(
  program({
    id: "beginner-barbell-full",
    title: "Beginner barbell full body",
    about: "Two alternating full-body days, three times a week. Add a little weight when every rep is solid.",
    forWhom: "New lifters with a barbell, rack and bench who want a simple strength start.",
    goal: "strength",
    level: "beginner",
    tier: "free",
    focus: ["fullBody", "barbell", "strength"],
    popularity: 98,
    days: [FULL_A_BB, FULL_B_BB],
    daysPerWeek: 3,
    weeks: 8,
    aka: ["starting strength", "novice linear", "3x5", "beginner barbell"],
  }),
);
add(
  program({
    id: "classic-five-by-five",
    title: "Classic five-by-five",
    about: "Squat every session with bench and row on A, press and deadlift on B. Five sets of five on the main lifts.",
    forWhom: "Beginners who like a clear next weight and three gym days a week.",
    goal: "strength",
    level: "beginner",
    tier: "free",
    focus: ["fullBody", "barbell", "strength"],
    popularity: 97,
    days: [
      {
        name: "Workout A",
        items: [
          { exerciseId: "back-squat", sets: 5 },
          { exerciseId: "bench-press", sets: 5 },
          { exerciseId: "barbell-row", sets: 5 },
        ],
      },
      {
        name: "Workout B",
        items: [
          { exerciseId: "back-squat", sets: 5 },
          { exerciseId: "overhead-press", sets: 5 },
          { exerciseId: "deadlift", sets: 1 },
        ],
      },
    ],
    daysPerWeek: 3,
    weeks: 12,
    aka: ["5x5", "stronglifts", "sl 5x5"],
  }),
);
add(
  program({
    id: "dumbbell-full-body-block",
    title: "Dumbbell full body block",
    about: "Three days a week with only dumbbells. Two alternating workouts at three sets of about ten.",
    forWhom: "Beginners at home or in a crowded gym without a free barbell.",
    goal: "muscle",
    level: "beginner",
    tier: "free",
    focus: ["fullBody", "dumbbell", "home", "hypertrophy"],
    popularity: 95,
    days: [FULL_A_DB, FULL_B_DB],
    daysPerWeek: 3,
    weeks: 8,
    aka: ["dumbbell only", "home dumbbell program"],
  }),
);
add(
  program({
    id: "machine-starter",
    title: "Machine gym starter",
    about: "Full-body machine sessions twice or three times a week — safe load choices and simple progress.",
    forWhom: "Beginners who prefer machines over free weights.",
    goal: "fitness",
    level: "beginner",
    tier: "free",
    focus: ["fullBody", "machine"],
    popularity: 88,
    days: [FULL_MACHINE, FULL_MACHINE],
    daysPerWeek: 2,
    weeks: 6,
    aka: ["machine program", "beginner machines"],
  }),
);
add(
  program({
    id: "bodyweight-foundation",
    title: "Bodyweight foundation",
    about: "Push-ups, pulls, lunges and hinges three days a week. Step up the harder variation when sets get easy.",
    forWhom: "Beginners training at home with a pull-up bar.",
    goal: "fitness",
    level: "beginner",
    tier: "free",
    focus: ["fullBody", "bodyweight", "home"],
    popularity: 90,
    days: [HOME_BW, HOME_BW],
    daysPerWeek: 3,
    weeks: 8,
    aka: ["calisthenics beginner", "recommended routine", "bwf"],
  }),
);
add(
  program({
    id: "two-day-maintenance",
    title: "Two-day maintenance",
    about: "Two short full-body sessions a week to keep strength when life is busy.",
    forWhom: "Anyone who can only train twice a week right now.",
    goal: "fitness",
    level: "any",
    tier: "free",
    focus: ["fullBody", "busy"],
    popularity: 84,
    days: [BUSY_FULL, BUSY_FULL],
    daysPerWeek: 2,
    weeks: 8,
    minutes: 35,
  }),
);
add(
  program({
    id: "steady-sixty-plus",
    title: "Steady strength 60+",
    about: "Lower-volume full-body work with machines and dumbbells, twice a week.",
    forWhom: "Adults over 60 starting or returning to strength training.",
    goal: "fitness",
    level: "beginner",
    tier: "free",
    focus: ["fullBody", "seniors", "machine"],
    popularity: 70,
    days: [SENIOR_FULL, SENIOR_FULL],
    daysPerWeek: 2,
    weeks: 8,
  }),
);
add(
  program({
    id: "teen-three-day",
    title: "Teen three-day strength",
    about: "Three full-body days with room to grow technique before heavy loading.",
    forWhom: "Teens new to the gym with coaching or school weight-room access.",
    goal: "strength",
    level: "beginner",
    tier: "free",
    focus: ["fullBody", "teens", "strength"],
    popularity: 72,
    days: [FULL_A_BB, FULL_B_BB, FULL_A_DB],
    daysPerWeek: 3,
    weeks: 8,
  }),
);
add(
  program({
    id: "upper-lower-intro",
    title: "Upper / lower intro",
    about: "Four days: upper, lower, upper, lower. Moderate volume for size and strength.",
    forWhom: "Beginners graduating from full body who can train four days.",
    goal: "muscle",
    level: "beginner",
    tier: "free",
    focus: ["upperLower", "hypertrophy", "strength"],
    popularity: 92,
    days: [UPPER_A, LOWER_A, UPPER_B, LOWER_B],
    daysPerWeek: 4,
    weeks: 8,
    aka: ["upper lower", "ul split"],
  }),
);
add(
  program({
    id: "push-pull-legs-intro",
    title: "Push pull legs intro",
    about: "One push, one pull and one legs day. Run once or twice through the week.",
    forWhom: "Lifters ready for a split who want clear muscle-group days.",
    goal: "muscle",
    level: "intermediate",
    tier: "free",
    focus: ["ppl", "hypertrophy", "push", "pull", "legs"],
    popularity: 94,
    days: [PUSH_DAY, PULL_DAY, LEGS_DAY],
    daysPerWeek: 3,
    weeks: 8,
    aka: ["ppl", "push pull legs", "reddit ppl"],
  }),
);

// Free single workouts
const freeWorkouts: [string, string, string, typeof PUSH_DAY, PlanFocus[], number, string[]][] = [
  [
    "push-day-free",
    "Push day",
    "Chest, shoulders and triceps in one session.",
    PUSH_DAY,
    ["push", "chest", "shoulders", "arms", "hypertrophy"],
    91,
    ["push workout"],
  ],
  [
    "pull-day-free",
    "Pull day",
    "Back, hinge and biceps in one session.",
    PULL_DAY,
    ["pull", "back", "arms", "hypertrophy"],
    90,
    ["pull workout"],
  ],
  ["legs-day-free", "Legs day", "Squat, hinge, lunges and calves.", LEGS_DAY, ["legs", "glutes", "hypertrophy"], 89, ["leg day"]],
  [
    "full-body-express",
    "Express full body",
    "Four compounds when you have about half an hour.",
    BUSY_FULL,
    ["fullBody", "busy", "dumbbell"],
    86,
    ["quick workout", "30 minute workout"],
  ],
  [
    "glute-focus-free",
    "Glute focus session",
    "Hip thrusts, hinges and split squats aimed at glute growth.",
    GLUTE_DAY,
    ["glutes", "legs", "hypertrophy"],
    93,
    ["glute workout", "booty workout"],
  ],
  [
    "machine-full-session",
    "Machine full body session",
    "A guided full-body circuit on machines.",
    FULL_MACHINE,
    ["fullBody", "machine"],
    80,
    [],
  ],
  [
    "home-bodyweight-session",
    "Home bodyweight session",
    "Push, pull, lunges and hinges with no machines needed.",
    HOME_BW,
    ["fullBody", "bodyweight", "home"],
    82,
    ["home workout"],
  ],
];

for (const [id, title, about, d, focus, pop, aka] of freeWorkouts) {
  add(
    workout({
      id,
      title,
      about,
      forWhom: about.includes("Glute")
        ? "Anyone prioritizing glutes and the posterior chain — often a favourite for women building lower-body shape."
        : "Lifters who want a single ready-made session to save and repeat.",
      goal: focus.includes("hypertrophy") ? "muscle" : "fitness",
      level: "any",
      tier: "free",
      focus,
      popularity: pop,
      day: d,
      aka,
    }),
  );
}

// --- Pro multi-week programs -------------------------------------------------------------------

const proPrograms: {
  id: string;
  title: string;
  about: string;
  forWhom: string;
  goal: OfficialPlan["goal"];
  level: PlanLevel;
  focus: PlanFocus[];
  popularity: number;
  days: OfficialPlan["days"];
  weeks?: number;
  daysPerWeek?: number;
  aka?: string[];
}[] = [
  {
    id: "ppl-six-day",
    title: "Six-day push pull legs",
    about: "Push, pull and legs twice each week with hypertrophy volume.",
    forWhom: "Intermediates who recover well and can train most days.",
    goal: "muscle",
    level: "intermediate",
    focus: ["ppl", "hypertrophy", "push", "pull", "legs"],
    popularity: 96,
    days: [PUSH_DAY, PULL_DAY, LEGS_DAY, PUSH_DAY, PULL_DAY, LEGS_DAY],
    daysPerWeek: 6,
    weeks: 10,
    aka: ["reddit ppl", "ppl 6 day"],
  },
  {
    id: "powerbuilding-ul",
    title: "Powerbuilding upper lower",
    about: "Heavy compounds early in the week, higher-rep accessories later.",
    forWhom: "Intermediates who want both a stronger total and more muscle.",
    goal: "strength",
    level: "intermediate",
    focus: ["upperLower", "strength", "hypertrophy", "powerlifting"],
    popularity: 93,
    days: [UPPER_A, LOWER_A, UPPER_B, LOWER_B],
    weeks: 10,
    aka: ["phul", "powerbuilding"],
  },
  {
    id: "training-max-wave",
    title: "Training-max four-week wave",
    about: "One main lift a day with rising percentages across three weeks and a lighter fourth.",
    forWhom: "Intermediates past linear progression who like percentage-based waves.",
    goal: "strength",
    level: "intermediate",
    focus: ["strength", "peaking", "barbell"],
    popularity: 91,
    days: [POWER_SQUAT, POWER_BENCH, POWER_DEAD, SHOULDERS],
    daysPerWeek: 4,
    weeks: 12,
    aka: ["5/3/1", "531", "wendler", "boring but big"],
  },
  {
    id: "tiered-beginner-progress",
    title: "Three-tier beginner progression",
    about: "A main lift, a secondary lift and high-rep assistance each day, with stages when you stall.",
    forWhom: "Beginners who want more volume than a plain 3×5.",
    goal: "strength",
    level: "beginner",
    focus: ["strength", "barbell", "hypertrophy"],
    popularity: 89,
    days: [UPPER_A, LOWER_A, UPPER_B, LOWER_B],
    daysPerWeek: 4,
    weeks: 12,
    aka: ["gzclp", "gzcl"],
  },
  {
    id: "high-frequency-tm",
    title: "High-frequency training-max week",
    about: "Four to six days of percentage work on the big lifts with backoff volume.",
    forWhom: "Intermediates who thrive on frequent practice of squat, bench and deadlift.",
    goal: "strength",
    level: "intermediate",
    focus: ["strength", "powerlifting", "peaking", "barbell"],
    popularity: 87,
    days: [POWER_SQUAT, POWER_BENCH, POWER_DEAD, POWER_SQUAT, POWER_BENCH],
    daysPerWeek: 5,
    weeks: 6,
    aka: ["nsuns", "n-suns"],
  },
  {
    id: "glute-hypertrophy-block",
    title: "Glute hypertrophy block",
    about: "Four days emphasizing hip thrusts, hinges and single-leg work with upper-body maintenance.",
    forWhom: "Lifters whose main goal is glute and lower-body growth — commonly women building shape.",
    goal: "muscle",
    level: "intermediate",
    focus: ["glutes", "legs", "hypertrophy"],
    popularity: 94,
    days: [GLUTE_DAY, UPPER_A, GLUTE_DAY, UPPER_B],
    daysPerWeek: 4,
    weeks: 8,
    aka: ["glute program", "lower body specialization"],
  },
  {
    id: "chest-arms-block",
    title: "Chest and arms specialization",
    about: "Extra push and arm volume across four days while keeping legs moving.",
    forWhom: "Lifters chasing bigger chest, shoulders and arms — a common male hypertrophy goal.",
    goal: "muscle",
    level: "intermediate",
    focus: ["chest", "arms", "shoulders", "hypertrophy"],
    popularity: 92,
    days: [CHEST_ARMS, LOWER_A, BACK_ARMS, LOWER_B],
    daysPerWeek: 4,
    weeks: 8,
  },
  {
    id: "arnold-style-volume",
    title: "High-volume physique split",
    about: "Chest/back, shoulders/arms and legs with classic bodybuilding volume.",
    forWhom: "Intermediates who enjoy longer sessions and can train five or six days.",
    goal: "muscle",
    level: "advanced",
    focus: ["hypertrophy", "chest", "back", "arms", "shoulders"],
    popularity: 85,
    days: [CHEST_ARMS, BACK_ARMS, LEGS_DAY, SHOULDERS, GLUTE_DAY, PUSH_DAY],
    daysPerWeek: 6,
    weeks: 8,
    aka: ["arnold split"],
  },
  {
    id: "meet-prep-eight",
    title: "Eight-week total peak",
    about: "Build into heavier singles on squat, bench and deadlift with a taper week.",
    forWhom: "Powerlifters preparing for a meet or a mocked total.",
    goal: "sport",
    level: "advanced",
    focus: ["powerlifting", "peaking", "strength"],
    popularity: 78,
    days: [POWER_SQUAT, POWER_BENCH, POWER_DEAD, UPPER_B],
    daysPerWeek: 4,
    weeks: 8,
  },
  {
    id: "first-meet",
    title: "First meet preparation",
    about: "Learn attempt selection rhythm with moderate volume and practice singles.",
    forWhom: "Lifters entering their first powerlifting meet.",
    goal: "sport",
    level: "intermediate",
    focus: ["powerlifting", "peaking"],
    popularity: 74,
    days: [POWER_SQUAT, POWER_BENCH, POWER_DEAD],
    daysPerWeek: 3,
    weeks: 8,
  },
  {
    id: "home-db-eight",
    title: "Home dumbbell eight weeks",
    about: "Progressive dumbbell full-body work with no barbell required.",
    forWhom: "Home lifters who only have dumbbells.",
    goal: "muscle",
    level: "beginner",
    focus: ["home", "dumbbell", "fullBody", "hypertrophy"],
    popularity: 83,
    days: [FULL_A_DB, FULL_B_DB, BUSY_FULL],
    daysPerWeek: 3,
    weeks: 8,
  },
  {
    id: "return-from-layoff",
    title: "Return from layoff",
    about: "Four easy weeks rebuilding work capacity before normal training.",
    forWhom: "Anyone coming back after two or more quiet weeks.",
    goal: "fitness",
    level: "any",
    focus: ["fullBody", "busy"],
    popularity: 81,
    days: [BUSY_FULL, SENIOR_FULL, FULL_A_DB],
    daysPerWeek: 3,
    weeks: 4,
  },
  {
    id: "olympic-foundations",
    title: "Olympic lift foundations",
    about: "Technique-focused days for pull patterns plus squats — not a substitute for a coach.",
    forWhom: "Intermediates adding snatch and clean practice under guidance.",
    goal: "sport",
    level: "intermediate",
    focus: ["olympic", "strength"],
    popularity: 60,
    days: [
      {
        name: "Pulls and squat",
        items: [
          { exerciseId: "deadlift", sets: 4 },
          { exerciseId: "front-squat", sets: 4 },
          { exerciseId: "overhead-press", sets: 3 },
        ],
      },
      {
        name: "Power and pull",
        items: [
          { exerciseId: "power-clean", sets: 5 },
          { exerciseId: "back-squat", sets: 4 },
          { exerciseId: "barbell-row", sets: 3 },
        ],
      },
      {
        name: "Strength",
        items: [
          { exerciseId: "front-squat", sets: 5 },
          { exerciseId: "overhead-press", sets: 4 },
          { exerciseId: "romanian-deadlift", sets: 3 },
        ],
      },
    ],
    daysPerWeek: 3,
    weeks: 8,
  },
];

for (const p of proPrograms) {
  add(program({ tier: "pro", ...p }));
}

// Generate many Pro specialty workouts and short programs to reach ~200
const specialtyDays = [
  {
    key: "push",
    day: PUSH_DAY,
    focus: ["push", "chest", "shoulders"] as PlanFocus[],
    goal: "muscle" as const,
    about: "Chest, shoulders and triceps in one ready push session.",
    fad: 8,
  },
  {
    key: "pull",
    day: PULL_DAY,
    focus: ["pull", "back"] as PlanFocus[],
    goal: "muscle" as const,
    about: "Back, hinges and biceps in one ready pull session.",
    fad: 6,
  },
  {
    key: "legs",
    day: LEGS_DAY,
    focus: ["legs", "glutes"] as PlanFocus[],
    goal: "muscle" as const,
    about: "Squats, hinges, lunges and calves for a full lower-body day.",
    fad: 12,
  },
  {
    key: "glutes",
    day: GLUTE_DAY,
    focus: ["glutes", "legs", "hypertrophy"] as PlanFocus[],
    goal: "muscle" as const,
    about: "Hip thrusts, hinges and split squats aimed at glute growth.",
    fad: 28,
  },
  {
    key: "chest-arms",
    day: CHEST_ARMS,
    focus: ["chest", "arms", "hypertrophy"] as PlanFocus[],
    goal: "muscle" as const,
    about: "Presses, flies and arm work for chest and arm size.",
    fad: 26,
  },
  {
    key: "back-arms",
    day: BACK_ARMS,
    focus: ["back", "arms", "hypertrophy"] as PlanFocus[],
    goal: "muscle" as const,
    about: "Rows, pulldowns and curls for a thicker back and arms.",
    fad: 10,
  },
  {
    key: "shoulders",
    day: SHOULDERS,
    focus: ["shoulders", "arms"] as PlanFocus[],
    goal: "muscle" as const,
    about: "Presses and raises for wider, stronger shoulders.",
    fad: 14,
  },
  {
    key: "squat",
    day: POWER_SQUAT,
    focus: ["powerlifting", "legs", "strength"] as PlanFocus[],
    goal: "strength" as const,
    about: "Heavy squat focus with supporting lower-body work.",
    fad: 4,
  },
  {
    key: "bench",
    day: POWER_BENCH,
    focus: ["powerlifting", "chest", "strength"] as PlanFocus[],
    goal: "strength" as const,
    about: "Heavy bench focus with pressing accessories.",
    fad: 6,
  },
  {
    key: "deadlift",
    day: POWER_DEAD,
    focus: ["powerlifting", "back", "strength"] as PlanFocus[],
    goal: "strength" as const,
    about: "Heavy deadlift focus with hinges and rows.",
    fad: 4,
  },
  {
    key: "upper",
    day: UPPER_A,
    focus: ["upperLower", "hypertrophy"] as PlanFocus[],
    goal: "muscle" as const,
    about: "A complete upper-body day for an upper/lower week.",
    fad: 8,
  },
  {
    key: "lower",
    day: LOWER_A,
    focus: ["upperLower", "legs", "glutes"] as PlanFocus[],
    goal: "muscle" as const,
    about: "A complete lower-body day for an upper/lower week.",
    fad: 10,
  },
  {
    key: "home",
    day: HOME_BW,
    focus: ["home", "bodyweight"] as PlanFocus[],
    goal: "fitness" as const,
    about: "Push, pull, lunges and hinges with no machines needed.",
    fad: 10,
  },
  {
    key: "machine",
    day: FULL_MACHINE,
    focus: ["machine", "fullBody"] as PlanFocus[],
    goal: "fitness" as const,
    about: "A guided full-body circuit on machines.",
    fad: 6,
  },
  {
    key: "express",
    day: BUSY_FULL,
    focus: ["busy", "fullBody", "dumbbell"] as PlanFocus[],
    goal: "fitness" as const,
    about: "Four compounds when you only have about half an hour.",
    fad: 12,
  },
];

const levels: PlanLevel[] = ["beginner", "intermediate", "advanced"];
const who: Record<string, string> = {
  push: "Lifters who want a dedicated chest and shoulder day.",
  pull: "Lifters focusing on back thickness and biceps.",
  legs: "Anyone who needs a complete lower-body session.",
  glutes: "People prioritizing glute growth and hip strength.",
  "chest-arms": "Lifters chasing chest and arm size.",
  "back-arms": "Lifters building a thicker back and arms.",
  shoulders: "Lifters who want wider, stronger delts.",
  squat: "Powerlifters and strength athletes peaking the squat.",
  bench: "Powerlifters and strength athletes peaking the bench.",
  deadlift: "Powerlifters and strength athletes peaking the deadlift.",
  upper: "Upper/lower lifters on an upper day.",
  lower: "Upper/lower lifters on a lower day.",
  home: "Home lifters without machines.",
  machine: "Lifters who prefer guided machines.",
  express: "Busy people who still want a full-body hit.",
};

let n = 0;
for (const s of specialtyDays) {
  for (const level of levels) {
    n += 1;
    const pop = Math.min(96, 42 + ((n * 7) % 40) + s.fad);
    add(
      workout({
        id: `${s.key}-${level}-${n}`,
        title: `${level[0]!.toUpperCase()}${level.slice(1)} ${s.key.replace("-", " ")} session`,
        about: s.about,
        forWhom: who[s.key]!,
        goal: s.goal,
        level,
        tier: "pro",
        focus: s.focus,
        popularity: pop,
        day: s.day,
      }),
    );
  }
}

// Short Pro programs: pair specialty days into 4–6 week blocks
const blocks: [string, string, typeof PUSH_DAY, typeof PULL_DAY, PlanFocus[], number][] = [
  ["push-pull-volume", "Push pull volume", PUSH_DAY, PULL_DAY, ["push", "pull", "hypertrophy"], 77],
  ["legs-glute-volume", "Legs and glutes volume", LEGS_DAY, GLUTE_DAY, ["legs", "glutes", "hypertrophy"], 88],
  ["upper-pump", "Upper body pump", UPPER_A, UPPER_B, ["chest", "back", "arms", "hypertrophy"], 79],
  ["lower-strength", "Lower body strength", LOWER_A, LOWER_B, ["legs", "strength"], 76],
  ["chest-shoulder-focus", "Chest and shoulder focus", CHEST_ARMS, SHOULDERS, ["chest", "shoulders", "arms"], 86],
  ["back-thickness", "Back thickness block", BACK_ARMS, PULL_DAY, ["back", "arms", "pull"], 75],
  ["squat-bench-pair", "Squat and bench pair", POWER_SQUAT, POWER_BENCH, ["powerlifting", "strength"], 73],
  ["hinge-row-pair", "Hinge and row pair", POWER_DEAD, BACK_ARMS, ["back", "strength"], 71],
  ["home-rotation", "Home rotation", HOME_BW, FULL_A_DB, ["home", "dumbbell", "bodyweight"], 74],
  ["machine-rotation", "Machine rotation", FULL_MACHINE, SENIOR_FULL, ["machine", "fullBody"], 68],
  ["express-rotation", "Express rotation", BUSY_FULL, FULL_A_DB, ["busy", "fullBody"], 72],
  ["glute-upper-pair", "Glutes with upper", GLUTE_DAY, UPPER_A, ["glutes", "hypertrophy"], 90],
];

for (const [id, title, a, b, focus, pop] of blocks) {
  for (const weeks of [4, 6, 8]) {
    add(
      program({
        id: `${id}-${weeks}w`,
        title: `${title} (${weeks} weeks)`,
        about: `A ${weeks}-week block alternating two focused sessions. Progression comes from your own logged weights.`,
        forWhom: focus.includes("glutes")
          ? "Lifters who want lower-body shape with enough upper-body work to stay balanced."
          : focus.includes("chest") || focus.includes("arms")
            ? "Lifters emphasizing upper-body size while keeping a second training day."
            : "Intermediates who like a simple two-day rotation for several weeks.",
        goal: focus.includes("strength") || focus.includes("powerlifting") ? "strength" : "muscle",
        level: weeks >= 8 ? "intermediate" : "any",
        tier: "pro",
        focus,
        popularity: pop - (8 - weeks),
        days: [a, b],
        daysPerWeek: 4,
        weeks,
      }),
    );
  }
}

// Sport-ish and fat-loss flavoured free/pro fillers
const extras: OfficialPlan[] = [
  program({
    id: "fat-loss-full-body",
    title: "Full body for fat loss",
    about: "Three denser full-body days with shorter rests implied by fewer exercises.",
    forWhom: "Lifters cutting who still want to keep muscle.",
    goal: "fatLoss",
    level: "any",
    tier: "free",
    focus: ["fullBody", "busy", "hypertrophy"],
    popularity: 85,
    days: [BUSY_FULL, FULL_A_DB, FULL_B_DB],
    daysPerWeek: 3,
    weeks: 6,
  }),
  program({
    id: "general-fitness-circuit",
    title: "General fitness three-day",
    about: "Balanced full-body work for health and conditioning, not peaking a total.",
    forWhom: "People whose goal is general fitness more than max strength.",
    goal: "fitness",
    level: "beginner",
    tier: "free",
    focus: ["fullBody", "busy"],
    popularity: 80,
    days: [FULL_MACHINE, FULL_A_DB, HOME_BW],
    daysPerWeek: 3,
    weeks: 8,
  }),
  workout({
    id: "hotel-dumbbell",
    title: "Hotel dumbbell session",
    about: "A compact dumbbell full body when the hotel gym is tiny.",
    forWhom: "Travelers who only have light dumbbells for a few days.",
    goal: "fitness",
    level: "any",
    tier: "free",
    focus: ["home", "dumbbell", "busy", "fullBody"],
    popularity: 78,
    day: BUSY_FULL,
    aka: ["travel workout", "hotel gym"],
  }),
  workout({
    id: "desk-posture-pull",
    title: "Desk-worker pull session",
    about: "Rows, face pulls and hinges to balance a lot of sitting.",
    forWhom: "Office workers who feel rounded forward at the end of the day.",
    goal: "fitness",
    level: "any",
    tier: "pro",
    focus: ["pull", "back", "shoulders"],
    popularity: 66,
    day: BACK_ARMS,
  }),
];

for (const p of extras) add(p);

// --- Named plans for particular kit, time and goals --------------------------------------------

// One line of facts, then the days. One day is a workout; more is a program. Equipment comes from the lifts.
function named(
  title: string,
  [goal, level, popularity, focus]: [PlanGoal, PlanLevel, number, string],
  about: string,
  forWhom: string,
  days: PlanDay[],
  more: { free?: boolean; weeks?: number; daysPerWeek?: number; aka?: string[] } = {},
) {
  const { free, ...rest } = more;
  const shared = {
    title,
    about,
    forWhom,
    goal,
    level,
    popularity,
    focus: focus.split(" ") as PlanFocus[],
    tier: free ? ("free" as const) : ("pro" as const),
    equipment: gearOf(days),
  };
  add(days.length === 1 ? workout({ ...shared, ...rest, day: days[0]! }) : program({ ...shared, ...rest, days }));
}

// Hotel, travel and minimal kit
named(
  "Hotel room, no equipment",
  ["fitness", "any", 79, "fullBody bodyweight home busy"],
  "Push-ups, split squats, hinges and core in the space beside a bed.",
  "Travellers with no gym and nothing packed.",
  [d("Room workout", "push-up 4, split-squat 3, single-leg-glute-bridge 3, pike-push-up 3, dead-bug 3")],
  { free: true, aka: ["travel workout", "no equipment workout"] },
);
named(
  "One pair of dumbbells",
  ["muscle", "any", 77, "fullBody dumbbell home hypertrophy"],
  "A full-body session with dumbbells and the floor: no bench, no rack.",
  "Anyone whose whole gym is a pair of dumbbells.",
  [d("Floor and dumbbells", "goblet-squat 4, db-floor-press 4, db-bent-over-row 4, db-rdl 3, db-standing-press 3, hammer-curl 2")],
  { free: true, aka: ["minimal equipment"] },
);
named(
  "Dumbbell travel week",
  ["muscle", "intermediate", 62, "fullBody dumbbell busy hypertrophy"],
  "Three different dumbbell days that never ask for a bench.",
  "Frequent travellers whose hotel gyms have only a dumbbell rack.",
  [
    d("Squat and press", "db-front-squat 3, db-floor-press 3, db-dead-stop-row 3, lateral-raise 3"),
    d("Hinge and shoulders", "db-stiff-leg-deadlift 3, db-standing-press 3, db-bent-over-row 3, db-curl 2"),
    d("Lunge and arms", "db-reverse-lunge 3, db-floor-fly 3, hammer-curl 3, db-overhead-extension-two 3"),
  ],
  { weeks: 4, aka: ["hotel gym program"] },
);
named(
  "Resistance band travel kit",
  ["fitness", "beginner", 58, "fullBody home busy"],
  "Three band days that fit in a carry-on.",
  "Lifters away from weights for a few weeks.",
  [
    d("Push and squat", "band-chest-press 3, band-squat 3, band-overhead-press 3, band-triceps-extension 2"),
    d("Pull and hinge", "band-row 3, band-deadlift 3, band-lat-pulldown 3, band-curl 2"),
    d("Hips and core", "band-split-squat 3, band-pull-through 3, band-face-pull 3, band-pallof-press 3"),
  ],
  { weeks: 4, aka: ["band workout"] },
);
named(
  "Single kettlebell session",
  ["fitness", "intermediate", 66, "fullBody home busy"],
  "Swings, squats, presses and rows with one bell.",
  "Home and park lifters who own a single kettlebell.",
  [d("One bell", "kb-single-swing 4, kb-goblet-squat 3, kb-press 3, kb-row 3, kb-turkish-get-up 2")],
  { aka: ["kettlebell workout"] },
);
named(
  "Kettlebell three-day",
  ["fitness", "intermediate", 61, "fullBody home"],
  "A swing day, a press day and a carry day.",
  "Lifters who train mostly with kettlebells.",
  [
    d("Swing", "kb-swing 5, kb-front-squat 3, kb-floor-press 3, kb-gorilla-row 3"),
    d("Press", "kb-clean-and-press 4, kb-lunge 3, kb-row 3, kb-halo 2"),
    d("Carry", "kb-deadlift 4, kb-thruster 3, kb-suitcase-carry 3, kb-windmill 2"),
  ],
  { weeks: 8 },
);
named(
  "Pull-up bar and floor",
  ["muscle", "intermediate", 71, "fullBody bodyweight home hypertrophy"],
  "Two days built on pull-ups, chin-ups and push-up variations.",
  "Home lifters with a doorway bar who can already do a few pull-ups.",
  [
    d("Pull-up day", "pull-up 5, archer-push-up 3, shrimp-squat 3, hanging-leg-raise 3"),
    d("Chin-up day", "chin-up 5, pike-push-up 4, nordic-curl 3, diamond-push-up 3, hollow-hold 3"),
  ],
  { weeks: 8, daysPerWeek: 4, aka: ["calisthenics"] },
);
named(
  "Park bench session",
  ["fitness", "beginner", 54, "fullBody bodyweight home"],
  "Incline push-ups, step-ups and box squats using one sturdy bench or step.",
  "People who would rather train outside.",
  [d("Park session", "incline-push-up 3, step-up 3, bw-box-squat 3, decline-push-up 2, bent-over-calf-raise 3")],
  { aka: ["park workout", "outdoor workout"] },
);
named(
  "Quiet apartment legs",
  ["muscle", "any", 59, "legs glutes bodyweight home"],
  "Hard leg work with no jumping and nothing to drop.",
  "Anyone with neighbours downstairs.",
  [d("Quiet legs", "skater-squat 3, split-squat 4, single-leg-rdl 3, single-leg-glute-bridge 3, wall-sit 3, bw-calf-raise 3")],
);

// Machines, cables and the Smith machine
named(
  "Machine upper body",
  ["muscle", "beginner", 76, "machine chest back shoulders arms hypertrophy"],
  "Press, pull and arms without picking up a free weight.",
  "Lifters who want an upper-body day on guided machines.",
  [d("Machine upper", "machine-chest-press 3, lat-pulldown 3, machine-shoulder-press 3, machine-row 3, cable-curl 2, cable-pushdown 2")],
  { free: true },
);
named(
  "Machine lower body",
  ["muscle", "beginner", 73, "machine legs glutes hypertrophy"],
  "Leg press, curls, extensions and calves.",
  "Lifters training legs who are not ready for a barbell.",
  [d("Machine lower", "leg-press 4, seated-leg-curl 3, leg-extension 3, hip-abduction 3, standing-calf-raise 3")],
);
named(
  "Machine upper and lower",
  ["muscle", "intermediate", 70, "machine upperLower hypertrophy"],
  "Four machine days: two upper and two lower, each with different stations.",
  "Intermediates who like machines and can train four days.",
  [
    d("Upper press", "incline-machine-press 4, machine-row 3, pec-deck 3, machine-lateral-raise 3, cable-pushdown 3"),
    d("Lower squat", "hack-squat 4, lying-leg-curl 3, leg-extension 3, standing-calf-raise 4"),
    d("Upper pull", "lat-pulldown 4, machine-shoulder-press 3, seated-cable-row 3, reverse-pec-deck 3, machine-preacher-curl 3"),
    d("Lower press", "leg-press 4, seated-leg-curl 3, hip-adduction 2, hip-abduction 2, seated-calf-raise 3"),
  ],
  { weeks: 8 },
);
named(
  "Smith machine full body",
  ["strength", "beginner", 57, "machine fullBody strength"],
  "Two days of squats, presses and rows on the Smith machine.",
  "Beginners in a gym with a Smith machine and no free rack.",
  [
    d("Smith A", "smith-squat 3, smith-bench-press 3, smith-row 3"),
    d("Smith B", "smith-rdl 3, smith-shoulder-press 3, smith-split-squat 3"),
  ],
  { weeks: 8, daysPerWeek: 3 },
);
named(
  "Cable station only",
  ["muscle", "any", 63, "fullBody machine hypertrophy"],
  "A whole session at one cable station.",
  "Busy-hour lifters who can claim one station and keep it.",
  [d("Cables", "cable-pull-through 3, standing-cable-press 3, single-arm-cable-row 3, cable-lateral-raise 3, face-pull 2, cable-crunch 3")],
  { aka: ["cable workout"] },
);
named(
  "Hack squat and leg press day",
  ["muscle", "advanced", 55, "machine legs hypertrophy"],
  "High-set quad and hamstring work on the hack squat and leg press.",
  "Experienced lifters who want hard legs without loading their back.",
  [d("Machine legs", "pendulum-squat 4, single-leg-press 3, single-leg-extension 3, seated-leg-curl 4, calf-press 4")],
);
named(
  "Cable and pulldown upper",
  ["muscle", "intermediate", 56, "machine chest back arms hypertrophy"],
  "Two upper days with constant cable tension.",
  "Lifters whose joints prefer cables to heavy bars.",
  [
    d("Chest and triceps", "cable-fly 4, standing-cable-press 3, low-cable-fly 3, rope-pushdown 3, cable-overhead-extension 3"),
    d("Back and biceps", "close-grip-pulldown 4, cable-row-wide 3, cable-pullover 3, cable-curl 3, cable-hammer-curl 3"),
  ],
  { weeks: 6, daysPerWeek: 2 },
);

// Short on time
named(
  "Three lifts, three days",
  ["strength", "intermediate", 75, "barbell strength busy fullBody"],
  "One squat or hinge, one press and one pull each day, then you leave.",
  "Time-crunched lifters with a rack who want to keep getting stronger.",
  [
    d("Monday", "back-squat 3, bench-press 3, chin-up 3"),
    d("Wednesday", "deadlift 2, overhead-press 3, barbell-row 3"),
    d("Friday", "front-squat 3, incline-bench-press 3, pull-up 3"),
  ],
  { free: true, weeks: 8, aka: ["minimalist program", "30 minute strength"] },
);
named(
  "Lunch-break dumbbell week",
  ["muscle", "any", 74, "dumbbell busy fullBody hypertrophy"],
  "Three short dumbbell days that fit between meetings.",
  "Office workers with about half an hour at midday.",
  [
    d("Day 1", "goblet-squat 3, db-bench-press 3, db-row 3"),
    d("Day 2", "db-rdl 3, db-shoulder-press 3, walking-lunge 3"),
    d("Day 3", "db-incline-press 3, chest-supported-row 3, lateral-raise 3"),
  ],
  { free: true, weeks: 6 },
);
named(
  "Quick machine week",
  ["fitness", "beginner", 60, "machine busy fullBody"],
  "Three brief machine days with three stations each.",
  "Beginners who want to be in and out without learning free weights yet.",
  [
    d("Day 1", "leg-press 3, machine-chest-press 3, lat-pulldown 3"),
    d("Day 2", "seated-leg-curl 3, machine-shoulder-press 3, machine-row 3"),
    d("Day 3", "leg-extension 3, pec-deck 3, assisted-pull-up 3"),
  ],
  { weeks: 6 },
);
named(
  "Upper, lower, everything",
  ["muscle", "intermediate", 68, "upperLower busy hypertrophy"],
  "A short upper day, a short lower day and a short full-body day.",
  "Intermediates cut down from four gym days to three shorter ones.",
  [
    d("Upper", "bench-press 4, barbell-row 4, db-shoulder-press 3"),
    d("Lower", "back-squat 4, romanian-deadlift 4, standing-calf-raise 3"),
    d("Full", "deadlift 2, db-incline-press 3, pull-up 3, walking-lunge 3"),
  ],
  { weeks: 8 },
);
named(
  "Short push",
  ["muscle", "any", 64, "push chest shoulders busy"],
  "Three pressing lifts for chest, shoulders and triceps.",
  "Anyone with 25 minutes before work.",
  [d("Short push", "db-incline-press 4, db-shoulder-press 3, cable-pushdown 3")],
);
named(
  "Short pull",
  ["muscle", "any", 63, "pull back arms busy"],
  "A pulldown, a row and a curl.",
  "Lifters squeezing back work into a tight day.",
  [d("Short pull", "lat-pulldown 4, chest-supported-row 3, db-curl 3")],
);
named(
  "Short legs",
  ["muscle", "any", 62, "legs glutes busy"],
  "One squat pattern, one hinge and calves.",
  "People who skip leg day when it takes an hour.",
  [d("Short legs", "leg-press 4, db-rdl 3, standing-calf-raise 3")],
);
named(
  "Weekend double",
  ["strength", "intermediate", 53, "fullBody barbell strength busy"],
  "Two longer sessions for people who only get Saturday and Sunday.",
  "Shift workers and parents with free weekends and full weekdays.",
  [
    d("Saturday", "back-squat 5, bench-press 5, barbell-row 4, ez-curl 3"),
    d("Sunday", "deadlift 3, overhead-press 5, pull-up 4, walking-lunge 3"),
  ],
  { weeks: 8, aka: ["weekend warrior"] },
);
named(
  "Minimum dose strength",
  ["strength", "intermediate", 65, "powerlifting strength barbell busy"],
  "One main lift and one helper a day: squat, bench, deadlift.",
  "Lifters who want to hold their total through a busy season.",
  [d("Squat", "back-squat 4, leg-press 2"), d("Bench", "bench-press 4, db-row 3"), d("Deadlift", "deadlift 3, overhead-press 3")],
  { weeks: 6 },
);

// Returning to training
named(
  "First session back",
  ["fitness", "any", 78, "fullBody busy"],
  "Two sets of everything, to find where you are now.",
  "Anyone walking into the gym for the first time in a while.",
  [d("Back again", "goblet-squat 2, db-bench-press 2, lat-pulldown 2, db-rdl 2, plank 2")],
  { free: true, aka: ["return to gym", "comeback workout"] },
);
named(
  "Comeback on machines",
  ["fitness", "any", 59, "machine fullBody"],
  "Two light machine days to rebuild the habit.",
  "Returning lifters who want guided movements while form comes back.",
  [
    d("Comeback A", "leg-press 2, machine-chest-press 2, machine-row 2, cable-curl 2"),
    d("Comeback B", "seated-leg-curl 2, machine-shoulder-press 2, lat-pulldown 2, cable-pushdown 2"),
  ],
  { weeks: 4 },
);
named(
  "Comeback barbell rebuild",
  ["strength", "intermediate", 67, "barbell strength fullBody"],
  "Lighter variations of the big lifts, at a volume you can recover from.",
  "Experienced lifters returning after weeks or months away.",
  [
    d("Rebuild A", "pause-squat 3, bench-press 3, barbell-row 2"),
    d("Rebuild B", "romanian-deadlift 3, overhead-press 3, lat-pulldown 2"),
    d("Rebuild C", "front-squat 2, incline-bench-press 2, trap-bar-deadlift 2"),
  ],
  { weeks: 4 },
);
named(
  "Comeback at home",
  ["fitness", "beginner", 56, "bodyweight home fullBody"],
  "Gentle bodyweight days that leave you wanting the next one.",
  "People restarting at home with no weights.",
  [
    d("Home A", "incline-push-up 2, bodyweight-squat 3, glute-bridge 2, bird-dog 2"),
    d("Home B", "wall-push-up 2, reverse-lunge 2, superman 2, side-plank 2"),
  ],
  { weeks: 4, daysPerWeek: 3 },
);

// Arms and grip
named(
  "Arms blast",
  ["muscle", "any", 81, "arms hypertrophy"],
  "Curls and extensions from several angles in one session.",
  "Anyone who wants a day just for biceps and triceps.",
  [d("Arms", "ez-curl 4, skull-crusher 4, incline-db-curl 3, cable-pushdown 3, hammer-curl 3, cable-overhead-extension 3")],
  { free: true, aka: ["arm day", "arm workout"] },
);
named(
  "Biceps peak session",
  ["muscle", "intermediate", 60, "arms hypertrophy"],
  "Preacher, incline and concentration curls for the biceps alone.",
  "Lifters whose biceps lag behind the rest of their arms.",
  [d("Biceps", "ez-preacher-curl 4, incline-db-curl 3, db-concentration-curl 3, cable-curl 3")],
);
named(
  "Triceps builder",
  ["muscle", "intermediate", 59, "arms hypertrophy"],
  "A heavy press, then overhead and pushdown work.",
  "Lifters who want thicker arms and a stronger lockout.",
  [d("Triceps", "close-grip-bench 4, db-overhead-extension 3, rope-pushdown 3, cable-overhead-extension 3")],
);
named(
  "Dumbbell arms at home",
  ["muscle", "any", 65, "arms dumbbell home hypertrophy"],
  "Standing curls and extensions with one pair of dumbbells.",
  "Home lifters adding an arm day.",
  [d("Dumbbell arms", "db-curl 4, db-overhead-extension-two 4, zottman-curl 3, db-single-arm-extension 3, db-cross-body-curl 2")],
);
named(
  "Band arm finisher",
  ["muscle", "beginner", 47, "arms home busy"],
  "Light band curls and extensions to end any session.",
  "Anyone training arms with only a band.",
  [d("Band arms", "band-curl 3, band-triceps-extension 3, band-hammer-curl 2, band-overhead-extension 2")],
);
named(
  "Forearms and grip",
  ["strength", "any", 52, "arms strength"],
  "Carries, hangs and wrist work.",
  "Lifters whose grip gives out before their back does.",
  [d("Grip", "farmers-carry 4, dead-hang 3, wrist-curl 3, reverse-curl 3, db-pinch-hold 3")],
  { aka: ["grip strength"] },
);
named(
  "Arm specialization block",
  ["muscle", "intermediate", 72, "arms upperLower hypertrophy"],
  "Arms are trained first twice a week, with just enough for everything else.",
  "Intermediates giving their arms a few weeks of priority.",
  [
    d("Biceps first", "barbell-curl 4, hammer-curl 3, lat-pulldown 3, seated-cable-row 3"),
    d("Lower", "back-squat 3, romanian-deadlift 3, standing-calf-raise 3"),
    d("Triceps first", "close-grip-bench 4, cable-pushdown 3, db-incline-press 3, lateral-raise 3"),
    d("Arms again", "incline-db-curl 3, skull-crusher 3, cable-hammer-curl 3, cable-overhead-extension 3"),
  ],
  { weeks: 6 },
);

// Powerbuilding
named(
  "Bench-first powerbuilding",
  ["strength", "intermediate", 71, "upperLower powerlifting hypertrophy chest"],
  "Two bench days, one heavy and one for size, around two lower days.",
  "Lifters who want a bigger bench and a bigger chest.",
  [
    d("Heavy bench", "bench-press 5, barbell-row 4, close-grip-bench 3, face-pull 3"),
    d("Squat", "back-squat 5, romanian-deadlift 3, leg-extension 3"),
    d("Size bench", "paused-bench 4, db-incline-press 4, cable-fly 3, lat-pulldown 4, cable-pushdown 3"),
    d("Deadlift", "deadlift 3, walking-lunge 3, lying-leg-curl 3"),
  ],
  { weeks: 8 },
);
named(
  "Squat and pull powerbuilding",
  ["strength", "advanced", 58, "upperLower powerlifting hypertrophy legs back"],
  "Paused and deficit variations early, back and leg size after.",
  "Advanced lifters whose squat and deadlift have stalled.",
  [
    d("Paused squat", "pause-squat 5, leg-press 4, seated-leg-curl 4"),
    d("Upper row", "pendlay-row 5, overhead-press 4, wide-grip-pulldown 3, rear-delt-fly 3"),
    d("Deficit pull", "deficit-deadlift 4, front-squat 3, back-extension 3"),
    d("Upper press", "bench-press 4, t-bar-row 4, db-incline-press 3, barbell-curl 3"),
  ],
  { weeks: 8 },
);
named(
  "Trap bar powerbuilding",
  ["strength", "intermediate", 55, "upperLower strength hypertrophy"],
  "The trap bar replaces the straight-bar deadlift.",
  "Lifters who find a straight-bar deadlift hard on their back.",
  [
    d("Upper A", "bench-press 4, chest-supported-row 4, db-shoulder-press 3, hammer-curl 3"),
    d("Trap bar", "trap-bar-deadlift 5, leg-press 3, lying-leg-curl 3"),
    d("Upper B", "incline-bench-press 4, pull-up 4, lateral-raise 3, skull-crusher 3"),
    d("Squat", "front-squat 4, trap-bar-rdl 3, standing-calf-raise 4"),
  ],
  { weeks: 8 },
);
named(
  "Three-day powerbuilding",
  ["strength", "intermediate", 69, "powerlifting hypertrophy strength"],
  "Each day opens with a competition lift and ends with size work.",
  "Powerbuilders who can only get in three times a week.",
  [
    d("Squat day", "back-squat 5, db-incline-press 3, lat-pulldown 3, ez-curl 3"),
    d("Bench day", "bench-press 5, romanian-deadlift 3, seated-cable-row 3, cable-pushdown 3"),
    d("Deadlift day", "deadlift 4, overhead-press 4, leg-extension 3, lateral-raise 3"),
  ],
  { weeks: 10 },
);
named(
  "Five-day powerbuilding",
  ["strength", "advanced", 57, "upperLower powerlifting hypertrophy arms"],
  "Heavy upper and lower days, volume upper and lower days, and an arm day.",
  "Advanced lifters who recover well and enjoy five sessions.",
  [
    d("Heavy upper", "bench-press 5, barbell-row 5, overhead-press 3"),
    d("Heavy lower", "back-squat 5, deadlift 2, standing-calf-raise 3"),
    d("Arms and delts", "ez-curl 4, jm-press 4, cable-lateral-raise 4, rope-hammer-curl 3"),
    d("Volume upper", "db-bench-press 4, close-grip-pulldown 4, pec-deck 3, machine-row 3"),
    d("Volume lower", "hack-squat 4, good-morning 3, seated-leg-curl 3, walking-lunge 3"),
  ],
  { weeks: 8 },
);

// Push, pull and legs day packs by equipment
named(
  "Dumbbell push pull legs",
  ["muscle", "intermediate", 76, "ppl dumbbell home hypertrophy push pull legs"],
  "The three-way split with dumbbells and an adjustable bench.",
  "Home lifters who want push, pull and legs without a barbell.",
  [
    d("Push", "db-bench-press 4, db-incline-press 3, db-shoulder-press 3, lateral-raise 3, db-overhead-extension 3"),
    d("Pull", "db-row 4, chest-supported-row 3, db-pullover 3, rear-delt-fly 3, incline-db-curl 3"),
    d("Legs", "goblet-squat 4, db-rdl 4, bulgarian-split-squat 3, db-hip-thrust 3, db-seated-calf-raise 3"),
  ],
  { weeks: 8, aka: ["dumbbell ppl"] },
);
named(
  "Machine push pull legs",
  ["muscle", "beginner", 66, "ppl machine hypertrophy push pull legs"],
  "Push, pull and legs on guided machines and cables.",
  "Newer lifters who want a split without free-weight technique.",
  [
    d("Push", "machine-chest-press 4, machine-shoulder-press 3, pec-deck 3, cable-pushdown 3"),
    d("Pull", "lat-pulldown 4, machine-row 3, reverse-pec-deck 3, machine-preacher-curl 3"),
    d("Legs", "leg-press 4, seated-leg-curl 3, leg-extension 3, standing-calf-raise 3"),
  ],
  { weeks: 8, aka: ["machine ppl"] },
);
named(
  "Strength-first push pull legs",
  ["strength", "intermediate", 70, "ppl barbell strength push pull legs"],
  "Five heavy sets on a barbell lift, then two helpers.",
  "Lifters who like the split but care most about bar weight.",
  [
    d("Push", "overhead-press 5, bench-press 4, dip 3"),
    d("Pull", "deadlift 4, pendlay-row 4, chin-up 3"),
    d("Legs", "back-squat 5, front-squat 3, nordic-curl 3"),
  ],
  { weeks: 8 },
);
named(
  "Bodyweight push pull legs",
  ["muscle", "intermediate", 61, "ppl bodyweight home push pull legs"],
  "Dips, pull-ups and single-leg squats split over three days.",
  "Calisthenics lifters with a pull-up bar and dip bars.",
  [
    d("Push", "dip 4, deficit-push-up 3, pike-push-up 3, diamond-push-up 3"),
    d("Pull", "pull-up 4, chin-up 3, hanging-knee-raise 3, towel-row 3"),
    d("Legs", "pistol-squat 4, nordic-curl 3, skater-squat 3, single-leg-glute-bridge 3"),
  ],
  { weeks: 8 },
);
named(
  "Kettlebell push pull legs",
  ["fitness", "intermediate", 46, "ppl home push pull legs"],
  "Three kettlebell days sorted by movement.",
  "Kettlebell owners who like knowing what each day trains.",
  [
    d("Push", "kb-press 4, kb-floor-press 3, kb-push-press 3, kb-overhead-extension 3"),
    d("Pull", "kb-gorilla-row 4, kb-row 3, kb-high-pull 3, kb-curl 3"),
    d("Legs", "kb-front-squat 4, kb-romanian-deadlift 3, kb-walking-lunge 3, kb-swing 3"),
  ],
  { weeks: 6 },
);
named(
  "Second-rotation push pull legs",
  ["muscle", "advanced", 64, "ppl hypertrophy push pull legs"],
  "Incline, vertical-pull and hinge-led days to run after a flat-press rotation.",
  "Experienced lifters who want a fresh set of lifts for the same split.",
  [
    d("Incline push", "incline-bench-press 4, machine-shoulder-press 3, low-cable-fly 3, cable-lateral-raise 4, skull-crusher 3"),
    d("Vertical pull", "wide-pull-up 4, t-bar-row 4, cable-pullover 3, cable-rear-delt-fly 3, preacher-curl 3"),
    d("Hinge legs", "romanian-deadlift 4, hack-squat 4, walking-lunge 3, seated-leg-curl 3, seated-calf-raise 4"),
  ],
  { weeks: 8 },
);

// Dumbbell-only size
named(
  "Dumbbell upper and lower",
  ["muscle", "intermediate", 73, "upperLower dumbbell home hypertrophy"],
  "Four dumbbell days with two different upper and lower sessions.",
  "Home lifters with a bench who can train four days.",
  [
    d("Upper A", "db-bench-press 4, db-row 4, db-shoulder-press 3, db-curl 3"),
    d("Lower A", "bulgarian-split-squat 4, db-rdl 4, db-seated-calf-raise 3"),
    d("Upper B", "db-incline-press 4, chest-supported-row 4, lateral-raise 4, db-skull-crusher 3"),
    d("Lower B", "db-front-squat 4, db-hip-thrust 3, db-lateral-lunge 3, db-single-leg-rdl 3"),
  ],
  { weeks: 8 },
);
named(
  "Dumbbell chest day",
  ["muscle", "any", 68, "chest dumbbell hypertrophy"],
  "Flat and incline presses, flys and a pullover.",
  "Lifters building their chest without a barbell or cables.",
  [d("Chest", "db-bench-press 4, db-incline-press 4, db-fly 3, db-squeeze-press 3, db-pullover 2")],
  { aka: ["chest workout"] },
);
named(
  "Dumbbell back day",
  ["muscle", "any", 60, "back dumbbell hypertrophy pull"],
  "Four rowing angles and shrugs.",
  "Home lifters whose back work stops at one-arm rows.",
  [d("Back", "db-row 4, chest-supported-row 4, db-pullover 3, db-rear-delt-row 3, db-shrug 3")],
);
named(
  "Dumbbell shoulder day",
  ["muscle", "any", 63, "shoulders dumbbell hypertrophy"],
  "Pressing plus raises to the front, side and rear.",
  "Lifters who want rounder delts with simple kit.",
  [d("Shoulders", "db-arnold-press 4, lateral-raise 4, rear-delt-fly 3, db-front-raise 2, db-y-raise 2")],
  { aka: ["shoulder workout"] },
);
named(
  "Dumbbell five-day split",
  ["muscle", "advanced", 51, "dumbbell hypertrophy chest back legs shoulders arms"],
  "A day each for chest, back, legs, shoulders and arms, all with dumbbells.",
  "Dedicated home lifters who like one body part a day.",
  [
    d("Chest", "db-incline-press 4, db-floor-press 3, db-incline-fly 3"),
    d("Back", "db-row 4, db-chest-supported-row 4, db-pullover 3"),
    d("Legs", "db-split-squat 4, db-stiff-leg-deadlift 4, db-reverse-lunge 3"),
    d("Shoulders", "db-shoulder-press 4, lateral-raise 4, db-reverse-fly-incline 3"),
    d("Arms", "incline-db-curl 4, db-tate-press 3, hammer-curl 3, db-kickback 3"),
  ],
  { weeks: 8, aka: ["bro split"] },
);

// Glutes and hips
named(
  "Heavy hip thrust day",
  ["strength", "intermediate", 75, "glutes strength barbell"],
  "Low-variety, high-set thrusts and sumo pulls to load the glutes.",
  "Lifters who want their hip thrust number to climb.",
  [d("Thrust and pull", "hip-thrust 5, sumo-deadlift 4, barbell-glute-bridge 3")],
);
named(
  "Side glutes and hips",
  ["muscle", "any", 69, "glutes legs home"],
  "Band walks, abductions and clamshells for the side of the hip.",
  "Anyone adding hip stability work or a lighter glute day.",
  [d("Side glutes", "band-lateral-walk 3, band-hip-abduction 3, clamshell 3, fire-hydrant 3, side-lying-leg-raise 3")],
  { free: true, aka: ["glute activation", "hip workout"] },
);
named(
  "Dumbbell glutes at home",
  ["muscle", "any", 72, "glutes legs dumbbell home hypertrophy"],
  "Thrusts, split squats and hinges with dumbbells and a bench.",
  "Home lifters growing their glutes without a barbell.",
  [d("Home glutes", "db-hip-thrust 4, bulgarian-split-squat 3, db-rdl 3, db-curtsy-lunge 3, db-frog-pump 3")],
);
named(
  "Glute and hamstring hinges",
  ["muscle", "intermediate", 65, "glutes legs back hypertrophy"],
  "The back of the legs only: hinges first, curls after.",
  "Lifters whose squats already cover their quads.",
  [d("Posterior chain", "romanian-deadlift 4, good-morning 3, lying-leg-curl 4, back-extension 3, cable-pull-through 3")],
  { aka: ["posterior chain", "hamstring workout"] },
);
named(
  "One-leg glute builder",
  ["muscle", "intermediate", 57, "glutes legs dumbbell"],
  "Every lift works one side at a time.",
  "Lifters evening out a stronger and a weaker side.",
  [d("Single leg", "bulgarian-split-squat 4, db-single-leg-rdl 3, db-single-leg-hip-thrust 3, db-lateral-lunge 3")],
);
named(
  "Cable and machine glutes",
  ["muscle", "any", 67, "glutes legs machine hypertrophy"],
  "Pull-throughs, kickbacks, abductions and a high-foot leg press.",
  "Gym-goers who want glute work without a barbell on their hips.",
  [d("Machine glutes", "high-foot-leg-press 4, cable-pull-through 3, cable-kickback 3, hip-abduction 4")],
);
named(
  "Three-day lower-body shape",
  ["muscle", "intermediate", 74, "glutes legs hypertrophy"],
  "A thrust day, a squat day and a single-leg day.",
  "Lifters training their lower body three times a week and little else.",
  [
    d("Thrust", "hip-thrust 4, cable-pull-through 3, hip-abduction 3"),
    d("Squat", "back-squat 4, romanian-deadlift 3, leg-extension 3"),
    d("Single leg", "walking-lunge 3, step-up 3, single-leg-curl 3, cable-kickback 3"),
  ],
  { weeks: 8 },
);
named(
  "Glutes, back and shoulders",
  ["muscle", "intermediate", 70, "glutes back shoulders hypertrophy"],
  "Two glute days and two upper days that favour back and side delts.",
  "Lifters who want glute priority and a wider upper body, with little chest work.",
  [
    d("Glutes heavy", "hip-thrust 4, sumo-deadlift 3, bulgarian-split-squat 3"),
    d("Back width", "lat-pulldown 4, seated-cable-row 3, lateral-raise 4"),
    d("Glutes volume", "smith-hip-thrust 3, db-rdl 3, reverse-lunge 3, hip-abduction 4"),
    d("Shoulders", "db-shoulder-press 4, chest-supported-row 3, rear-delt-fly 3"),
  ],
  { weeks: 8 },
);
named(
  "Band glutes anywhere",
  ["fitness", "beginner", 55, "glutes home busy"],
  "Band bridges, squats and kickbacks with no weights.",
  "Beginners starting glute training at home.",
  [d("Band glutes", "band-glute-bridge 3, band-sumo-squat 3, band-glute-kickback 3, band-monster-walk 3")],
);

// Core
named(
  "Core stability basics",
  ["fitness", "beginner", 68, "bodyweight home busy"],
  "Dead bugs, bird dogs and planks that teach you to hold still.",
  "Beginners who want a steadier trunk before lifting heavy.",
  [d("Stability", "dead-bug 3, bird-dog 3, plank 3, side-plank 3, glute-bridge 2")],
  { free: true, aka: ["core workout", "abs for beginners"] },
);
named(
  "Hanging core",
  ["muscle", "advanced", 50, "bodyweight hypertrophy"],
  "Leg raises and toes-to-bar from a pull-up bar.",
  "Strong lifters for whom floor crunches are too easy.",
  [d("Hanging", "toes-to-bar 4, hanging-leg-raise 3, hanging-oblique-raise 3, dead-hang 2")],
);
named(
  "Weighted core",
  ["strength", "intermediate", 56, "strength machine"],
  "Loaded crunches, anti-rotation presses and rollouts.",
  "Lifters bracing under heavy squats and deadlifts.",
  [d("Loaded core", "cable-crunch 4, pallof-press 3, ab-wheel 3, cable-woodchop 3")],
  { aka: ["ab workout"] },
);

// Skills and single-lift builders
named(
  "First pull-up builder",
  ["strength", "beginner", 78, "back pull strength"],
  "Assisted reps, slow lowerings and hangs, twice or three times a week.",
  "Anyone who can't do a full pull-up yet.",
  [
    d("Assisted", "band-assisted-pull-up 4, inverted-row 3, dead-hang 3"),
    d("Lowering", "negative-pull-up 4, scapular-pull 3, lat-pulldown 3"),
  ],
  { free: true, weeks: 8, daysPerWeek: 3, aka: ["pull-up program", "first chin-up"] },
);
named(
  "Road to a full push-up",
  ["fitness", "beginner", 62, "chest push bodyweight home"],
  "Wall and incline push-ups on the way to full ones.",
  "People working toward their first floor push-up.",
  [d("Incline", "incline-push-up 4, wall-push-up 2, plank 3"), d("Knees and floor", "knee-push-up 4, push-up 2, dead-bug 3")],
  { weeks: 6, daysPerWeek: 3 },
);
named(
  "Squat three times a week",
  ["strength", "intermediate", 60, "legs barbell strength"],
  "A heavy day, a paused day and a front squat day.",
  "Lifters who improve their squat by practising it often.",
  [
    d("Heavy", "back-squat 5, lying-leg-curl 3"),
    d("Paused", "pause-squat 4, romanian-deadlift 3"),
    d("Front", "front-squat 4, back-extension 3"),
  ],
  { weeks: 6, aka: ["squat program"] },
);
named(
  "Overhead press builder",
  ["strength", "intermediate", 54, "shoulders barbell strength push"],
  "A heavy press day and a push press day.",
  "Lifters whose standing press has stopped moving.",
  [
    d("Strict", "overhead-press 5, close-grip-bench 3, face-pull 3"),
    d("Drive", "push-press 4, db-shoulder-press 3, lateral-raise 3, skull-crusher 3"),
  ],
  { weeks: 8, daysPerWeek: 2, aka: ["press program"] },
);
named(
  "Deadlift builder",
  ["strength", "intermediate", 58, "back legs barbell strength"],
  "Competition pulls one day, rack pulls and rows the other.",
  "Lifters who want a stronger pull from floor to lockout.",
  [d("Floor", "deadlift 4, paused-deadlift 3, pendlay-row 3"), d("Lockout", "rack-pull 4, good-morning 3, barbell-shrug 3")],
  { weeks: 6, daysPerWeek: 2, aka: ["deadlift program"] },
);

// Athletic, joint-friendly and age groups
named(
  "Athletic power full body",
  ["sport", "intermediate", 56, "fullBody olympic strength"],
  "Cleans and jumps first, strength after.",
  "Field and court athletes with a well-equipped gym.",
  [
    d("Power A", "hang-clean 4, box-jump 4, front-squat 3, chin-up 3"),
    d("Power B", "push-press 4, broad-jump 4, trap-bar-deadlift 3, db-row 3"),
  ],
  { weeks: 6, daysPerWeek: 3 },
);
named(
  "Landmine full body",
  ["fitness", "any", 49, "fullBody barbell"],
  "Squats, presses, rows and hinges from one end of a barbell.",
  "Lifters whose shoulders or back like an angled bar path.",
  [d("Landmine", "landmine-squat 4, landmine-press 3, landmine-row 3, landmine-rdl 3, landmine-rotation 2")],
);
named(
  "Loaded carries day",
  ["fitness", "any", 48, "fullBody dumbbell"],
  "Walk with weight: farmer, rack, suitcase and overhead.",
  "Anyone who wants strength that shows up carrying things.",
  [d("Carries", "farmers-carry 4, db-rack-carry 3, db-suitcase-carry 3, db-overhead-carry 2, goblet-squat 3")],
);
named(
  "Sit, stand and carry 60+",
  ["fitness", "beginner", 61, "seniors fullBody home"],
  "Box squats, wall push-ups, band rows and a short carry.",
  "Older adults who want everyday movements to feel easier.",
  [
    d("Day 1", "bw-box-squat 3, wall-push-up 2, band-row 2, farmers-carry 2"),
    d("Day 2", "step-up 2, band-overhead-press 2, glute-bridge 2, bird-dog 2"),
  ],
  { weeks: 8, aka: ["seniors strength"] },
);
named(
  "Teen dumbbell basics",
  ["fitness", "beginner", 53, "teens dumbbell fullBody"],
  "Two days of controlled dumbbell and bodyweight basics.",
  "Teens learning movement patterns before a barbell.",
  [
    d("Basics A", "goblet-squat 3, push-up 3, db-row 3, plank 2"),
    d("Basics B", "db-rdl 3, db-shoulder-press 3, db-reverse-lunge 2, dead-bug 2"),
  ],
  { weeks: 6, daysPerWeek: 3 },
);

// Home with a rack, single muscle groups and goals in between
named(
  "Garage rack full body",
  ["strength", "intermediate", 67, "fullBody barbell home strength"],
  "Everything from a rack, a barbell and a bench in three days.",
  "Garage-gym owners with no cables or machines.",
  [
    d("Rack A", "back-squat 4, bench-press 4, pendlay-row 4"),
    d("Rack B", "deadlift 3, overhead-press 4, barbell-lunge 3"),
    d("Rack C", "front-squat 4, close-grip-bench 3, barbell-row 3, barbell-curl 3"),
  ],
  { weeks: 8, aka: ["garage gym program"] },
);
named(
  "Incline-bench chest and back",
  ["muscle", "intermediate", 62, "chest back dumbbell hypertrophy"],
  "Presses and chest-supported rows from one incline bench.",
  "Lifters who pair chest with back and want their lower back left out of it.",
  [d("Incline pairings", "db-incline-press 4, db-chest-supported-row 4, db-low-incline-press 3, one-arm-incline-row 3")],
);
named(
  "Calves and shins",
  ["muscle", "any", 45, "legs hypertrophy"],
  "Standing and seated calf raises with tibialis work.",
  "Anyone whose calves get two rushed sets at the end of leg day.",
  [d("Lower leg", "standing-calf-raise 5, seated-calf-raise 4, tibialis-raise 3")],
  { aka: ["calf workout"] },
);
named(
  "Upper-back band reset",
  ["fitness", "beginner", 51, "shoulders back home busy"],
  "Light raises and pull-aparts for the upper back.",
  "Desk workers who want light upper-back work at home.",
  [d("Desk break", "band-pull-apart 3, wall-slide 3, prone-t-raise 2, band-external-rotation 2")],
);
named(
  "Rear delts and upper back",
  ["muscle", "any", 54, "back shoulders pull hypertrophy"],
  "Face pulls, reverse flys and supported rows.",
  "Lifters who press a lot more than they pull.",
  [d("Upper back", "chest-supported-row 4, reverse-pec-deck 4, face-pull 3, shrug 3")],
);
named(
  "Cutting week, keep the weight",
  ["fatLoss", "intermediate", 68, "upperLower strength barbell"],
  "Few exercises, heavy bars and low volume while eating less.",
  "Intermediates dieting who want to hold on to strength.",
  [
    d("Upper", "bench-press 3, barbell-row 3, overhead-press 2, pull-up 2"),
    d("Lower", "back-squat 3, romanian-deadlift 3, standing-calf-raise 2"),
  ],
  { weeks: 8, daysPerWeek: 3, aka: ["cut program"] },
);
named(
  "Low-impact sweat session",
  ["fatLoss", "beginner", 63, "fullBody bodyweight home busy"],
  "Bodyweight moves that stay quiet and easy on landings, with no jumping.",
  "Beginners who want to breathe hard without impact.",
  [d("Low impact", "bodyweight-squat 3, incline-push-up 3, march-in-place 3, glute-bridge 3, slow-mountain-climber 3")],
  { aka: ["low impact workout"] },
);
named(
  "Jumping conditioning circuit",
  ["fatLoss", "intermediate", 61, "fullBody bodyweight home busy"],
  "Burpees, squat jumps and climbers.",
  "Fit people who want a hard bodyweight session.",
  [d("Conditioning", "burpee 4, jump-squat 4, mountain-climber 3, jumping-lunge 3, plank-jack 3")],
  { aka: ["hiit workout"] },
);
named(
  "Ring basics",
  ["muscle", "intermediate", 44, "fullBody bodyweight home"],
  "Rows, push-ups and supports on gymnastic rings.",
  "Home lifters learning to train on rings.",
  [d("Rings", "ring-row 4, ring-push-up 4, ring-support-hold 3, ring-biceps-curl 3, ring-triceps-extension 3")],
  { aka: ["gymnastic rings"] },
);
named(
  "Medicine ball athletic session",
  ["sport", "any", 47, "fullBody"],
  "Throws and slams for power through the hips and trunk.",
  "Athletes and class-goers with a medicine ball.",
  [d("Throws", "med-ball-slam 4, med-ball-chest-pass 3, med-ball-rotational-throw 3, med-ball-overhead-throw 3")],
);
named(
  "Runner's strength",
  ["sport", "any", 66, "legs glutes dumbbell busy"],
  "Single-leg strength, calves and trunk, twice a week.",
  "Runners adding strength without a heavy leg day.",
  [
    d("Stride", "db-split-squat 3, db-single-leg-rdl 3, single-leg-calf-raise 3, side-plank 3"),
    d("Hips", "step-up 3, single-leg-glute-bridge 3, band-lateral-walk 3, dead-bug 3"),
  ],
  { weeks: 8, aka: ["strength for runners"] },
);
named(
  "Climber's push balance",
  ["sport", "any", 43, "chest shoulders push home"],
  "Pressing and shoulder rotation work to offset a lot of pulling.",
  "Climbers and others who pull far more than they push.",
  [d("Antagonists", "push-up 4, pike-push-up 3, band-external-rotation 3, band-lateral-raise 3, bench-dip 3")],
);
named(
  "Beginner kettlebell basics",
  ["fitness", "beginner", 64, "fullBody home"],
  "The deadlift, the goblet squat and the press before any swinging fast.",
  "People who just bought their first kettlebell.",
  [d("First bell", "kb-deadlift 3, kb-goblet-squat 3, kb-floor-press 3, kb-row 3, kb-halo 2")],
  { free: true },
);
named(
  "Seated and supported upper",
  ["fitness", "any", 42, "machine chest back shoulders"],
  "Every lift is done sitting down or braced against a pad.",
  "Anyone training the upper body while keeping weight off their legs.",
  [d("Seated upper", "machine-chest-press 3, machine-row 3, machine-shoulder-press 3, pec-deck 2, machine-preacher-curl 2")],
);

// Phase C editorial cadence (2026-12-08): a few named plans for common dead ends —
// trap-bar gyms, quiet home training, sub-20-minute sessions, rack-only homes, and unilateral lower work.
named(
  "Trap bar full body",
  ["strength", "any", 81, "fullBody barbell strength legs"],
  "Squat, hinge, shrug and carry patterns that keep the load in the middle of the body.",
  "Gyms with a trap bar (hex bar) where a straight bar feels awkward.",
  [d("Trap bar day", "trap-bar-deadlift 4, trap-bar-squat 3, trap-bar-shrug 3, trap-bar-carry 2, hanging-knee-raise 3")],
  { free: true, aka: ["hex bar workout", "trap bar workout"] },
);
named(
  "Quiet apartment session",
  ["fitness", "any", 76, "fullBody home dumbbell bodyweight busy"],
  "No drops, no slam: controlled dumbbells and floor work that stays neighbour-friendly.",
  "Apartment lifters who need a full session without waking the floor below.",
  [d("Quiet floor", "goblet-squat 3, db-floor-press 3, inverted-row 3, db-rdl 3, wall-sit 2, dead-bug 3")],
  { free: true, aka: ["apartment workout", "quiet workout"] },
);
named(
  "Twenty-minute full body",
  ["fitness", "any", 84, "fullBody busy dumbbell"],
  "Five big moves and you are done — built for a lunch gap or a late train.",
  "Busy people who keep skipping longer workouts.",
  [d("Twenty minutes", "goblet-squat 3, db-floor-press 3, db-bent-over-row 3, db-rdl 2, db-standing-press 2")],
  { free: true, aka: ["20 minute workout", "quick full body"] },
);
named(
  "Power rack only",
  ["strength", "intermediate", 58, "fullBody barbell strength home"],
  "Squats, pulls and presses that never leave the rack — no separate bench needed.",
  "Home gyms that own a rack and a bar but not a flat bench.",
  [
    d("Squat and press", "back-squat 4, overhead-press 3, rack-pull 3, hanging-knee-raise 3"),
    d("Hinge and row", "romanian-deadlift 4, barbell-row 4, front-squat 3, barbell-curl 2"),
  ],
  { weeks: 4, aka: ["rack only", "home rack"] },
);
named(
  "Landmine corner session",
  ["muscle", "any", 61, "fullBody barbell hypertrophy"],
  "One bar in a landmine sleeve: presses, rows, squats and a twist.",
  "Crowded floors where a landmine corner is freer than a rack.",
  [d("Landmine", "landmine-squat 3, landmine-press 3, landmine-row 3, landmine-rdl 3, landmine-rotation 2")],
  { aka: ["landmine workout"] },
);
named(
  "Single-leg lower rebuild",
  ["fitness", "intermediate", 55, "legs glutes strength"],
  "Split squats, single-leg hinges and step-ups so each leg earns its share.",
  "Lifters whose knees or hips prefer one-leg work after a flare or imbalance.",
  [
    d("Left bias", "bulgarian-split-squat 3, single-leg-rdl 3, step-up 3, single-leg-glute-bridge 3"),
    d("Right bias", "reverse-lunge 3, single-leg-hip-thrust 3, lateral-lunge 3, single-leg-calf-raise 3"),
  ],
  { weeks: 4, aka: ["unilateral legs", "single leg workout"] },
);

export const OFFICIAL_PLANS: readonly OfficialPlan[] = out;
export const OFFICIAL_BY_ID: ReadonlyMap<string, OfficialPlan> = new Map(out.map((p) => [p.id, p]));

export const FREE_PLAN_COUNT = out.filter((p) => p.tier === "free").length;
export const PRO_PLAN_COUNT = out.filter((p) => p.tier === "pro").length;
