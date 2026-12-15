// Fictional practice data for the public Liftsmith simulator (/simulator/).
// Every lifter, gym, club, coach and workout here is made up for browser walkthroughs;
// nothing talks to a server, writes to IndexedDB or touches the real app's storage.

import type { Muscle, Unit } from "@/lib/types";

export interface SimExercise {
  id: string;
  still: string;
  name: string;
  primary: Muscle[];
  secondary: Muscle[];
  equipment: string;
  sets: number;
  reps: number;
  /** Seconds when the exercise is a timed hold, carry or cardio interval. */
  timedSeconds?: number;
  eachSide?: boolean;
  oneEnd?: boolean;
  kg: number;
  lb: number;
  barbell?: boolean;
  machine?: boolean;
  supersetWith?: string;
  why: string;
  cues: string[];
  mistakes: { title: string; fix: string }[];
  e1rmKg: number;
  e1rmLb: number;
  masteryStars: number;
}

export interface SimGym {
  id: "ironworks" | "garage" | "hotel";
  name: string;
  kind: string;
  distance: string;
  openNow: boolean;
  hours: string;
  chain?: string;
  equipmentCount: number;
  equipment: string[];
  platesKg: number[];
  platesLb: number[];
  bumper: boolean;
  broken?: string;
  announcement?: string;
  amenities: string[];
  dayPass: string;
  buyNext?: { item: string; unlocks: number; why: string };
}

export const SIM_GYMS: Record<SimGym["id"], SimGym> = {
  ironworks: {
    id: "ironworks",
    name: "Ironworks Downtown",
    kind: "Commercial gym",
    distance: "0.4 km away",
    openNow: true,
    hours: "Open now · 05:00–23:00",
    chain: "Ironworks Athletics (6 locations)",
    equipmentCount: 34,
    equipment: [
      "Barbell & squat racks (4)",
      "Flat & adjustable benches",
      "Dumbbells 2.5–50 kg (5–110 lb)",
      "Dual cable towers & lat pulldown",
      "Leg press, hack squat & leg curl",
      "Rowing machines & ski erg",
    ],
    platesKg: [25, 20, 15, 10, 5, 2.5, 1.25],
    platesLb: [45, 35, 25, 10, 5, 2.5],
    bumper: false,
    broken: "Seated cable row #2 — cable frayed (reported 2 h ago)",
    announcement: "Holiday hours: open 07:00–19:00 on Monday. New calibrated plates on platforms 1–2.",
    amenities: ["Chalk allowed", "Sauna", "Lockers & showers", " Lifting platforms"],
    dayPass: "$18 day pass · $69/mo",
  },
  garage: {
    id: "garage",
    name: "Home Garage Gym",
    kind: "Home gym",
    distance: "At home",
    openNow: true,
    hours: "Always open",
    equipmentCount: 8,
    equipment: [
      "Squat rack & 20 kg (45 lb) barbell",
      "Adjustable bench",
      "Adjustable dumbbells to 32.5 kg (70 lb)",
      "Pull-up bar & resistance bands",
    ],
    platesKg: [20, 10, 5, 2.5, 1.25],
    platesLb: [45, 25, 10, 5, 2.5],
    bumper: true,
    amenities: ["Bumper plates", "Garage speaker"],
    dayPass: "Home setup",
    buyNext: {
      item: "Plate-loaded cable pulley",
      unlocks: 48,
      why: "Adds pushdowns, face pulls, cable lateral raises and seated rows to your rack.",
    },
  },
  hotel: {
    id: "hotel",
    name: "Harbour Hotel Fitness",
    kind: "Hotel gym",
    distance: "Travel setup",
    openNow: true,
    hours: "Open 24 hours",
    equipmentCount: 4,
    equipment: ["Dumbbells to 22.5 kg (50 lb)", "Adjustable bench", "Exercise bike", "Treadmill"],
    platesKg: [],
    platesLb: [],
    bumper: false,
    amenities: ["Towels", "Water station"],
    dayPass: "Included with stay",
    buyNext: {
      item: "Loop resistance bands",
      unlocks: 31,
      why: "Fits in a carry-on and adds rows, pull-aparts and banded presses anywhere.",
    },
  },
};

export const SIM_EXERCISES: Record<string, SimExercise> = {
  "bench-press": {
    id: "bench-press",
    still: "/stills/bench-press.webp",
    name: "Barbell Bench Press",
    primary: ["chest"],
    secondary: ["frontDelts", "triceps"],
    equipment: "Barbell, flat bench, rack",
    sets: 4,
    reps: 8,
    kg: 82.5,
    lb: 185,
    barbell: true,
    supersetWith: "barbell-row",
    why: "Hit 8, 8, 8 at 80 kg last Thursday with 2 RIR · +2.5 kg for Week 3 build.",
    cues: [
      "Pinch shoulder blades back and down into the pad before unracking.",
      "Lower the bar to your lower chest with forearms near vertical.",
      "Drive your feet into the floor and press slightly back toward the hooks.",
    ],
    mistakes: [
      { title: "Elbows flared to 90°", fix: "Tuck elbows roughly 45–60° so shoulders stay stacked and comfortable." },
      { title: "Bouncing off the sternum", fix: "Touch lightly with control so your chest and triceps own the bottom inch." },
    ],
    e1rmKg: 104,
    e1rmLb: 230,
    masteryStars: 4,
  },
  "barbell-row": {
    id: "barbell-row",
    still: "/stills/barbell-row.webp",
    name: "Barbell Bent-Over Row",
    primary: ["upperBack", "lats"],
    secondary: ["biceps", "rearDelts"],
    equipment: "Barbell",
    sets: 4,
    reps: 8,
    kg: 75,
    lb: 165,
    barbell: true,
    supersetWith: "bench-press",
    why: "Upper back 94% fresh · Paired A1/A2 with bench press (no shared muscles, saves 7 min).",
    cues: [
      "Hinge to roughly 30–45° above level with a braced trunk and soft knees.",
      "Pull elbows past your ribs toward your lower stomach.",
      "Lower all the way until lats stretch without jerking your torso upright.",
    ],
    mistakes: [
      { title: "Standing up mid-pull", fix: "Keep hip angle steady; take 5% off the bar if your torso rises to meet it." },
      { title: "Shrugging to the ears", fix: "Draw shoulder blades back toward your spine, not up toward your neck." },
    ],
    e1rmKg: 95,
    e1rmLb: 209,
    masteryStars: 3,
  },
  "incline-db-press": {
    id: "incline-db-press",
    still: "/stills/db-incline-press.webp",
    name: "Incline Dumbbell Press",
    primary: ["chest", "frontDelts"],
    secondary: ["triceps"],
    equipment: "Dumbbells, adjustable bench",
    sets: 3,
    reps: 10,
    eachSide: true,
    kg: 28,
    lb: 60,
    why: "Chest is a priority muscle · 3 sets bring you to 12 of 14 weekly sets.",
    cues: [
      "Set the bench one or two notches up (30°) so upper chest leads.",
      "Lower bells beside your upper chest with wrists stacked over elbows.",
      "Press smoothly overhead without clanking the dumbbells together.",
    ],
    mistakes: [{ title: "Bench set too steep", fix: "Keep the angle around 30°; 60° turns it mostly into a shoulder press." }],
    e1rmKg: 37,
    e1rmLb: 80,
    masteryStars: 3,
  },
  "lat-pulldown": {
    id: "lat-pulldown",
    still: "/stills/lat-pulldown.webp",
    name: "Lat Pulldown",
    primary: ["lats"],
    secondary: ["biceps", "upperBack"],
    equipment: "Lat pulldown machine",
    sets: 3,
    reps: 10,
    kg: 65,
    lb: 145,
    machine: true,
    why: "Cable stack steps by 2.5 kg (5 lb) · Hit 3 × 10 cleanly last Monday.",
    cues: [
      "Lock thighs snug under the pad and lean back 10–15°.",
      "Drive elbows down toward your hips until the bar reaches your collarbone.",
      "Let arms reach overhead smoothly at the top for a full lat stretch.",
    ],
    mistakes: [{ title: "Swinging backward to finish", fix: "Hold torso steady and pull with elbows rather than lower-back momentum." }],
    e1rmKg: 87,
    e1rmLb: 193,
    masteryStars: 4,
  },
  "overhead-press": {
    id: "overhead-press",
    still: "/stills/overhead-press.webp",
    name: "Barbell Overhead Press",
    primary: ["frontDelts"],
    secondary: ["sideDelts", "triceps"],
    equipment: "Barbell, rack",
    sets: 3,
    reps: 8,
    kg: 52.5,
    lb: 115,
    barbell: true,
    why: "Shoulders 92% fresh · Starred favourite lift, target 1–2 RIR.",
    cues: [
      "Squeeze glutes and brace abs before pressing off your upper chest.",
      "Tuck chin slightly as the bar clears your face, then push head gently through.",
      "Lock out stacked over mid-foot and shoulders.",
    ],
    mistakes: [{ title: "Arching lower back excessively", fix: "Brace ribs down and squeeze glutes so the press stays strict." }],
    e1rmKg: 66,
    e1rmLb: 146,
    masteryStars: 3,
  },
  "landmine-press": {
    id: "landmine-press",
    still: "/stills/landmine-press.webp",
    name: "Single-Arm Landmine Press",
    primary: ["frontDelts", "chest"],
    secondary: ["triceps"],
    equipment: "Barbell (one end loaded)",
    sets: 3,
    reps: 10,
    eachSide: true,
    oneEnd: true,
    kg: 35,
    lb: 75,
    barbell: true,
    why: "Swapped in for Overhead Press · Gentler forward arc while left shoulder is marked sensitive.",
    cues: [
      "Stand staggered and hold the sleeve at shoulder height.",
      "Press up and forward along the bar's natural arc without shrugging.",
      "Control the descent for 2 seconds.",
    ],
    mistakes: [{ title: "Twisting the hips", fix: "Brace abs so your trunk stays square while one arm presses." }],
    e1rmKg: 47,
    e1rmLb: 100,
    masteryStars: 2,
  },
  "db-bench-press": {
    id: "db-bench-press",
    still: "/stills/db-bench-press.webp",
    name: "Dumbbell Bench Press",
    primary: ["chest"],
    secondary: ["frontDelts", "triceps"],
    equipment: "Dumbbells, flat bench",
    sets: 4,
    reps: 8,
    eachSide: true,
    kg: 32.5,
    lb: 70,
    why: "Machine taken swap for Barbell Bench Press · Matched to your barbell 1RM at Ironworks.",
    cues: [
      "Kick bells back onto your thighs as you lie down.",
      "Lower with wrists stacked over elbows for a deep chest stretch.",
      "Press up and slightly inward while keeping shoulder blades pinned.",
    ],
    mistakes: [{ title: "Dropping elbows below control", fix: "Pause briefly near chest level where your shoulder feels strong." }],
    e1rmKg: 41,
    e1rmLb: 89,
    masteryStars: 3,
  },
  "back-squat": {
    id: "back-squat",
    still: "/stills/back-squat.webp",
    name: "Barbell Back Squat",
    primary: ["quads", "glutes"],
    secondary: ["adductors", "lowerBack"],
    equipment: "Barbell, squat rack",
    sets: 4,
    reps: 6,
    kg: 115,
    lb: 255,
    barbell: true,
    why: "Quads 98% fresh · Kept alone (heavy compound lifts aren't paired into supersets).",
    cues: [
      "Set safety pins just below your bottom depth and take a full 360° breath.",
      "Sit down between your hips with knees tracking over middle toes.",
      "Drive chest and hips up together out of the hole.",
    ],
    mistakes: [{ title: "Heels lifting at the bottom", fix: "Widen stance slightly or elevate heels while working ankle mobility." }],
    e1rmKg: 138,
    e1rmLb: 306,
    masteryStars: 5,
  },
  "romanian-deadlift": {
    id: "romanian-deadlift",
    still: "/stills/romanian-deadlift.webp",
    name: "Romanian Deadlift",
    primary: ["hamstrings", "glutes"],
    secondary: ["lowerBack", "forearms"],
    equipment: "Barbell",
    sets: 3,
    reps: 8,
    kg: 100,
    lb: 225,
    barbell: true,
    why: "Hamstrings 91% ready · Balances quad-dominant squat work.",
    cues: [
      "Keep a soft knee bend and push hips straight back toward the wall behind you.",
      "Slide the bar close along your thighs and shins until hamstrings tighten.",
      "Drive hips forward to stand tall without leaning backward at the top.",
    ],
    mistakes: [{ title: "Letting the bar drift forward", fix: "Engage lats as if tucking newspapers under your armpits." }],
    e1rmKg: 126,
    e1rmLb: 284,
    masteryStars: 4,
  },
  "cable-lateral-raise": {
    id: "cable-lateral-raise",
    still: "/stills/cable-lateral-raise.webp",
    name: "Cable Lateral Raise",
    primary: ["sideDelts"],
    secondary: ["traps"],
    equipment: "Cable machine",
    sets: 3,
    reps: 14,
    eachSide: true,
    kg: 10,
    lb: 20,
    machine: true,
    why: "Side delts were 3 sets short of target for 2 weeks · Added as priority finisher.",
    cues: [
      "Set pulley at wrist height and stand tall holding the post lightly.",
      "Sweep your hand out in a wide arc to shoulder height, leading with the elbow.",
      "Lower slowly for 2 seconds to keep tension on the side delt.",
    ],
    mistakes: [{ title: "Swinging from the hip", fix: "Drop one pin on the stack so the side delt lifts it cleanly." }],
    e1rmKg: 15,
    e1rmLb: 30,
    masteryStars: 2,
  },
  plank: {
    id: "plank",
    still: "/stills/plank.webp",
    name: "Front Plank Hold",
    primary: ["abs"],
    secondary: ["obliques"],
    equipment: "No equipment",
    sets: 3,
    reps: 1,
    timedSeconds: 60,
    kg: 0,
    lb: 0,
    why: "Timed hold · Steady 60 s target with crisp rib-down form (no rep-in-reserve wording).",
    cues: [
      "Press forearms into the floor and pull elbows slightly toward your toes.",
      "Tuck ribs toward pelvis and squeeze glutes.",
      "Breathe calmly through your nose for the whole countdown.",
    ],
    mistakes: [{ title: "Hips sagging toward the mat", fix: "Squeeze glutes and stop the timer cleanly if your lower back arches." }],
    e1rmKg: 0,
    e1rmLb: 0,
    masteryStars: 4,
  },
  "pull-up": {
    id: "pull-up",
    still: "/stills/pull-up.webp",
    name: "Pull-Up",
    primary: ["lats"],
    secondary: ["biceps", "upperBack"],
    equipment: "Pull-up bar",
    sets: 3,
    reps: 9,
    kg: 0,
    lb: 0,
    why: "Bodyweight progression · +1 rep over last week's 3 × 8.",
    cues: [
      "Start from a full hang and depress shoulders first.",
      "Drive elbows down toward your ribs until chin clears the bar.",
      "Lower under control all the way to straight arms.",
    ],
    mistakes: [{ title: "Half-range reps at the bottom", fix: "Open elbows fully between reps so lats work through full length." }],
    e1rmKg: 102,
    e1rmLb: 225,
    masteryStars: 4,
  },
};

export const DEFAULT_PLAN_IDS = ["bench-press", "barbell-row", "incline-db-press", "lat-pulldown", "overhead-press", "plank"] as const;

export const MUSCLE_RECOVERY: Record<Muscle, { pct: number; setsDone: number; setsTarget: number; lastTrained: string }> = {
  chest: { pct: 96, setsDone: 9, setsTarget: 14, lastTrained: "3 days ago" },
  frontDelts: { pct: 92, setsDone: 8, setsTarget: 12, lastTrained: "3 days ago" },
  sideDelts: { pct: 98, setsDone: 5, setsTarget: 12, lastTrained: "4 days ago" },
  rearDelts: { pct: 94, setsDone: 8, setsTarget: 10, lastTrained: "2 days ago" },
  biceps: { pct: 88, setsDone: 8, setsTarget: 10, lastTrained: "2 days ago" },
  triceps: { pct: 93, setsDone: 9, setsTarget: 12, lastTrained: "3 days ago" },
  forearms: { pct: 86, setsDone: 6, setsTarget: 8, lastTrained: "2 days ago" },
  abs: { pct: 95, setsDone: 6, setsTarget: 9, lastTrained: "3 days ago" },
  obliques: { pct: 97, setsDone: 4, setsTarget: 6, lastTrained: "4 days ago" },
  traps: { pct: 84, setsDone: 6, setsTarget: 8, lastTrained: "2 days ago" },
  upperBack: { pct: 94, setsDone: 10, setsTarget: 14, lastTrained: "3 days ago" },
  lats: { pct: 91, setsDone: 10, setsTarget: 14, lastTrained: "3 days ago" },
  lowerBack: { pct: 62, setsDone: 6, setsTarget: 8, lastTrained: "Yesterday" },
  glutes: { pct: 34, setsDone: 12, setsTarget: 12, lastTrained: "Yesterday" },
  quads: { pct: 28, setsDone: 13, setsTarget: 14, lastTrained: "Yesterday" },
  hamstrings: { pct: 54, setsDone: 9, setsTarget: 10, lastTrained: "Yesterday" },
  adductors: { pct: 48, setsDone: 6, setsTarget: 6, lastTrained: "Yesterday" },
  calves: { pct: 74, setsDone: 6, setsTarget: 8, lastTrained: "Yesterday" },
};

export function fmtWeight(ex: SimExercise, unit: Unit, overrideKg?: number): string {
  if (ex.timedSeconds) return `${ex.timedSeconds} s`;
  const baseKg = overrideKg ?? ex.kg;
  if (baseKg === 0) return "Bodyweight";
  if (unit === "kg") return `${baseKg} kg${ex.eachSide ? " / hand" : ""}`;
  const lb = overrideKg !== undefined ? Math.round((overrideKg * 2.20462) / 5) * 5 : ex.lb;
  return `${lb} lb${ex.eachSide ? " / hand" : ""}`;
}

export function weightValue(ex: SimExercise, unit: Unit, deltaSteps = 0): number {
  if (ex.timedSeconds) return Math.max(10, ex.timedSeconds + deltaSteps);
  const step = unit === "kg" ? 2.5 : 5;
  const base = unit === "kg" ? ex.kg : ex.lb;
  if (base === 0 && deltaSteps <= 0) return 0;
  return Math.max(0, base + deltaSteps * step);
}

export const SIM_FRIENDS = [
  {
    id: "maya",
    name: "Maya Chen",
    handle: "@mayalifts",
    gym: "Ironworks Downtown",
    tagline: "Chasing a 2× bodyweight squat",
    live: "Training now · Barbell Back Squat (Set 3/4)",
    workout: "Lower Body Build · 48 min · 6,420 kg volume",
    pr: "New best: Back Squat 112.5 kg × 5",
    streak: 19,
  },
  {
    id: "devon",
    name: "Devon Brooks",
    handle: "@devonb",
    gym: "Northside Barbell",
    tagline: "Consistency over hype",
    live: null,
    workout: "Upper Push/Pull · 52 min · 14 sets",
    pr: "New best: Overhead Press 62.5 kg × 6",
    streak: 11,
  },
  {
    id: "elena",
    name: "Elena Rossi",
    handle: "@elenar",
    gym: "Home Garage Gym",
    tagline: "Garage plates & coffee",
    live: null,
    workout: "Just 1 lift: Romanian Deadlift · 12 min",
    pr: "12-week streak milestone",
    streak: 12,
  },
] as const;

export const SIM_CLIENTS = [
  {
    id: "alex",
    name: "Alex Mercer",
    goal: "Hypertrophy · 4 days/wk",
    status: "Form video & check-in waiting",
    compliance: "4 / 4 workouts this week",
    weightTrend: "79.4 kg (−0.4 kg/wk)",
    sleepAvg: "7h 48m · Energy 4.5/5",
    program: "Upper / Lower Hypertrophy · Phase 2 (Build)",
    videoLift: "Barbell Back Squat · 105 kg × 5",
  },
  {
    id: "priya",
    name: "Priya Nair",
    goal: "ACL & patellar tendon return-to-lift",
    status: "Phase 2 rehab · Next-day pain 2/10",
    compliance: "3 / 3 rehab sessions",
    weightTrend: "63.8 kg (steady)",
    sleepAvg: "8h 05m · Pain down from 4/10",
    program: "Knee Tendon Phase 2 · Tempo Spanish & Box Squats",
    videoLift: "Tempo Box Squat (3-2-1) · 50 kg × 8",
  },
] as const;

export const SIM_OFFICIAL_PLANS = [
  {
    id: "upper-lower-forged",
    name: "Forged Upper / Lower",
    weeks: "8 weeks · 4 days/wk",
    tags: ["Muscle", "Barbell & cables", "For you"],
    tier: "Pro",
    liked: true,
  },
  {
    id: "glute-sculpt",
    name: "Glutes & Posterior Chain",
    weeks: "6 weeks · 3 days/wk",
    tags: ["Glutes", "Gym"],
    tier: "Pro",
    liked: false,
  },
  {
    id: "classic-5x5",
    name: "Classic 5×5 Foundation",
    weeks: "Ongoing · 3 days/wk",
    tags: ["Strength", "Free starter"],
    tier: "Free",
    liked: true,
  },
  {
    id: "garage-dumbbells",
    name: "Home Dumbbell Builder",
    weeks: "6 weeks · 3–4 days/wk",
    tags: ["Dumbbells", "Home gym"],
    tier: "Free",
    liked: false,
  },
  {
    id: "minimalist-30",
    name: "30-Minute Busy Lifter",
    weeks: "4 weeks · 3 days/wk",
    tags: ["Supersets", "Short on time"],
    tier: "Pro",
    liked: false,
  },
] as const;
