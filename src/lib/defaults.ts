import { MACHINE_STEP } from "./loads";
import { EQUIPMENT, type Equipment, type Gym, type Profile, type Unit } from "./types";

export type GymPreset = "commercial" | "home" | "dumbbells" | "bodyweight";

/**
 * Default plate kit for a commercial gym. Kilogram gyms include 1.25 kg change plates (common on
 * calibrated sets); pound commercial floors usually stop at 2.5 lb, so 1.25 lb microplates stay off
 * this list and go on home gyms instead (`plateSets`).
 */
export const PLATE_SETS: Record<Unit, { weight: number; count: number }[]> = {
  kg: [
    { weight: 25, count: 4 },
    { weight: 20, count: 4 },
    { weight: 15, count: 2 },
    { weight: 10, count: 4 },
    { weight: 5, count: 4 },
    { weight: 2.5, count: 4 },
    { weight: 1.25, count: 2 },
  ],
  lb: [
    { weight: 45, count: 8 },
    { weight: 35, count: 2 },
    { weight: 25, count: 4 },
    { weight: 10, count: 4 },
    { weight: 5, count: 4 },
    { weight: 2.5, count: 2 },
  ],
};

/** Change-plate sizes worth offering when a gym's kit doesn't list them yet (Gyms › Plates). */
export const CHANGE_PLATES: Record<Unit, readonly number[]> = {
  kg: [1.25],
  lb: [1.25],
};

/** Plate stock for a gym preset: home pound gyms get a pair of 1.25 lb microplates; commercial does not. */
export function plateSets(preset: GymPreset, unit: Unit): { weight: number; count: number }[] {
  const base = PLATE_SETS[unit].map((x) => ({ ...x }));
  if (preset === "home" && unit === "lb" && !base.some((p) => Math.abs(p.weight - 1.25) < 1e-9)) {
    base.push({ weight: 1.25, count: 2 });
    base.sort((a, b) => b.weight - a.weight);
  }
  return base;
}

/** Sizes from `CHANGE_PLATES` this gym doesn't list yet. */
export function missingChangePlates(unit: Unit, plates: readonly { weight: number }[]): number[] {
  return CHANGE_PLATES[unit].filter((w) => !plates.some((p) => Math.abs(p.weight - w) < 1e-9));
}

function range(from: number, to: number, step: number): number[] {
  const out: number[] = [];
  for (let v = from; v <= to + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

export function defaultBars(unit: Unit) {
  return unit === "kg"
    ? [
        { id: "olympic", name: "Olympic bar", weight: 20 },
        { id: "ez", name: "EZ curl bar", weight: 10 },
        { id: "trap", name: "Trap bar", weight: 25 },
      ]
    : [
        { id: "olympic", name: "Olympic bar", weight: 45 },
        { id: "ez", name: "EZ curl bar", weight: 25 },
        { id: "trap", name: "Trap bar", weight: 55 },
      ];
}

export const PRESETS: { id: GymPreset; name: string; blurb: string; equipment: Equipment[] }[] = [
  {
    id: "commercial",
    name: "Commercial gym",
    blurb: "Racks, machines and cables",
    equipment: EQUIPMENT.filter((e) => e !== "rings" && e !== "abWheel"),
  },
  {
    id: "home",
    name: "Home gym",
    blurb: "Rack, barbell, bench, dumbbells",
    equipment: ["barbell", "dumbbells", "bench", "inclineBench", "rack", "pullupBar", "bands", "box"],
  },
  { id: "dumbbells", name: "Dumbbells only", blurb: "A set of dumbbells and a bench", equipment: ["dumbbells", "bench", "inclineBench"] },
  { id: "bodyweight", name: "Bodyweight", blurb: "Hotel rooms, parks, travel", equipment: [] },
];

export function makeGym(preset: GymPreset, unit: Unit, id = crypto.randomUUID()): Gym {
  const p = PRESETS.find((x) => x.id === preset)!;
  const home = preset === "home" || preset === "dumbbells";
  return {
    id,
    name: p.name,
    unit,
    equipment: [...p.equipment],
    bars: defaultBars(unit),
    plates: plateSets(preset, unit),
    dumbbells: unit === "kg" ? range(2, home ? 30 : 50, 2) : range(5, home ? 60 : 120, 5),
    kettlebells: unit === "kg" ? [8, 12, 16, 20, 24, 28, 32] : [15, 25, 35, 45, 55, 70],
    machineStep: MACHINE_STEP[unit],
    updatedAt: Date.now(),
  };
}

/**
 * Switches a gym's plates between kg and lb. Plates, bars, dumbbells and kettlebells are real objects
 * that don't convert (a 20 kg plate isn't a 45 lb plate), so they're replaced with the standard kit in
 * the new unit; equipment, name and place are kept. The lifter can then edit the kit as usual.
 */
export function switchGymUnit(gym: Gym, unit: Unit): Gym {
  if (gym.unit === unit) return gym;
  const heaviest = gym.dumbbells.at(-1) ?? 0;
  const big = gym.unit === "kg" ? heaviest > 35 : heaviest > 75;
  const kit = makeGym(big ? "commercial" : "home", unit, gym.id);
  return {
    ...gym,
    unit,
    bars: kit.bars,
    plates: kit.plates,
    dumbbells: gym.dumbbells.length ? kit.dumbbells : [],
    kettlebells: gym.kettlebells.length ? kit.kettlebells : [],
    machineStep: kit.machineStep,
    updatedAt: Date.now(),
  };
}

/**
 * Pounds for United States English locales, kilograms for everyone else (same rule as
 * publicProfile.unitFrom). Used to seed first-run setup; defaultProfile stays kg so tests and
 * server-side fixtures stay stable.
 */
export function unitFromLocale(
  tags: readonly string[] = typeof navigator !== "undefined" ? (navigator.languages ?? [navigator.language]) : ["en"],
): Unit {
  const first = (tags[0] ?? "en").trim().toLowerCase();
  return first === "en-us" || first.startsWith("en-us-") ? "lb" : "kg";
}

export function defaultProfile(now = Date.now()): Profile {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  // Blocks start on a Monday.
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return {
    name: "",
    goal: "muscle",
    experience: "intermediate",
    daysPerWeek: 4,
    unit: "kg",
    bodyweight: 80,
    minutes: 45,
    variability: "balanced",
    activeGymId: "",
    blockStart: d.getTime(),
    blockWeeks: 4,
    restSounds: true,
    onboarded: false,
    updatedAt: now,
  };
}
