import {
  BACK_ARMS,
  BUSY_FULL,
  CHEST_ARMS,
  FULL_A_BB,
  FULL_A_DB,
  FULL_B_BB,
  FULL_B_DB,
  FULL_MACHINE,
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
import type { OfficialPlan, PlanFocus, PlanLevel } from "./types";

// ~200 first-party plans. Titles are descriptive Liftsmith names (never trademarked program titles).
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
    "Hip thrusts, hinges and split squats.",
    GLUTE_DAY,
    ["glutes", "legs", "hypertrophy"],
    93,
    ["glute workout", "booty workout"],
  ],
  [
    "machine-full-session",
    "Machine full body session",
    "One trip through the machine circuit.",
    FULL_MACHINE,
    ["fullBody", "machine"],
    80,
    [],
  ],
  [
    "home-bodyweight-session",
    "Home bodyweight session",
    "No barbell needed.",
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

// Top up to at least 200 with numbered Pro full-body variants
const variantAbout = [
  "Barbell full body with squat, press and row patterns.",
  "A second barbell full-body day with hinge and overhead work.",
  "Dumbbell full body when the racks are taken.",
  "A second dumbbell full-body day with lunges and presses.",
  "Machine full body with simple, guided load choices.",
  "A short dumbbell full body when time is tight.",
];
let i = 0;
while (out.length < 200) {
  i += 1;
  const level = levels[i % 3]!;
  const dayIdx = i % 6;
  const daySet = [FULL_A_BB, FULL_B_BB, FULL_A_DB, FULL_B_DB, FULL_MACHINE, BUSY_FULL][dayIdx]!;
  add(
    workout({
      id: `full-variant-${i}`,
      title: `Full body variant ${i}`,
      about: variantAbout[dayIdx]!,
      forWhom: "Lifters who want more full-body options that still fit a typical gym.",
      goal: i % 2 ? "muscle" : "strength",
      level,
      tier: "pro",
      focus: ["fullBody", level === "beginner" ? "strength" : "hypertrophy", dayIdx >= 4 ? "busy" : dayIdx >= 2 ? "dumbbell" : "barbell"],
      popularity: 30 + (i % 40),
      day: daySet,
    }),
  );
}

export const OFFICIAL_PLANS: readonly OfficialPlan[] = out;
export const OFFICIAL_BY_ID: ReadonlyMap<string, OfficialPlan> = new Map(out.map((p) => [p.id, p]));

export const FREE_PLAN_COUNT = out.filter((p) => p.tier === "free").length;
export const PRO_PLAN_COUNT = out.filter((p) => p.tier === "pro").length;
