// Liftsmith coach's rules, shared by the server door (src/server/coachAi.ts) and the app (src/lib/coachAi.ts), so the
// credits a lifter sees and the actions the coach may propose are the same list on both sides
// (docs/decisions/liftsmith-coach.md). Pure: no store, no network.
//
// Credits: 1 credit is one Haiku turn. Pro and Lifetime get 20 a calendar month (Pacific), the Coach AI Pass 150, and a
// free lifter a one-time taste of 5 after their first finished workout. Every tier has the same hard caps per Pacific
// day: 15 turns and $3 of model spend.
//
// Actions: the coach never writes anything itself. It proposes `{ tool, args, why }`, the server keeps only the ones
// `validateAction` accepts, and the phone checks them again and applies them with the store methods the screens use,
// after the lifter's confirm setting (`profile.coachConfirm`). Payments, messages to people, account changes, food
// logging and the cycle or pregnancy are not here, and never will be. Lifter characteristics it may propose (confirm-
// gated): body weight / optional body fat, goal, experience, sex, age, height and units — never name, email, privacy
// switches, coachConfirm/coachShare, known maxes, tape, fitness tests, pregnancy or cycle.
import type { LabFlag } from "./labs";
import {
  BODY_PARTS,
  MUSCLES,
  type BodyPart,
  type CoachConfirm,
  type CoachShare,
  type Experience,
  type Goal,
  type Muscle,
  type Unit,
} from "./types";

export type { CoachConfirm, CoachShare };

// ---------- Credits and caps ----------

export const COACH_AI = {
  /** Pro and Lifetime, per calendar month. */
  proCredits: 20,
  /** The Coach AI Pass add-on, per calendar month. */
  passCredits: 150,
  /** A free lifter's one-time taste, after their first finished workout. */
  tasteCredits: 5,
  /** Hard caps on every tier, per Pacific day. */
  dayTurns: 15,
  dayMicros: 3_000_000,
  /** The soft warning when this share of the month's pool is used. */
  warnAt: 0.8,
  /** Warn when this many credits (or free messages) are left, even before 80%. */
  warnLeft: 2,
  /** Pass prices shown in the app (US dollars); the stores and Stripe hold the real ones. */
  passPrice: { monthly: 4.99, annual: 29.99 },
} as const;

/** What the server knows about an account when deciding whether it may ask now. */
export interface CreditInput {
  pro: boolean;
  pass: boolean;
  /** Finished workouts in the synced log. */
  workouts: number;
  /** Free taste messages used, ever. */
  tasteUsed: number;
  /** Credits used this calendar month (Pacific). */
  monthUsed: number;
  /** Turns and model spend today (Pacific). */
  dayTurns: number;
  dayMicros: number;
  /** Admin grant: no monthly pool and no daily turn or spend cap. */
  unlimited?: boolean;
}

export type CreditSource = "month" | "taste" | "grant";
export type CreditBlock = "workout" | "taste" | "month" | "dayTurns" | "daySpend";

/** Shown as credits left while a grant is on, so a client that only reads `left` still lets the turn go. */
export const UNLIMITED_LEFT = 1_000_000;

export interface CreditState {
  /** Where the next turn's credit comes from, or null when it can't go. */
  source: CreditSource | null;
  /** Why it can't go (the app shows the matching line and offer). */
  blocked: CreditBlock | null;
  /** Credits left in the source the lifter is on (the taste's, or the month's pool). */
  left: number;
  /** The size of that source: 5, 20, 150 or 170. */
  pool: number;
  /** Credits are running out soon: 80% of the month's pool used, or only a couple left (taste included). */
  warn: boolean;
  /** An admin grant is on: the monthly pool and the day's caps don't apply. */
  unlimited?: boolean;
}

/** The monthly pool: Pro's 20 plus the Pass's 150 (a Pass on its own is 150). */
export const monthlyPool = (pro: boolean, pass: boolean): number => (pro ? COACH_AI.proCredits : 0) + (pass ? COACH_AI.passCredits : 0);

/** Whether a turn may go now, from what it would be paid with, after the day's hard caps. */
export function creditState(c: CreditInput): CreditState {
  if (c.unlimited) return { source: "grant", blocked: null, left: UNLIMITED_LEFT, pool: UNLIMITED_LEFT, warn: false, unlimited: true };
  const pool = monthlyPool(c.pro, c.pass);
  const day: CreditBlock | null = c.dayTurns >= COACH_AI.dayTurns ? "dayTurns" : c.dayMicros >= COACH_AI.dayMicros ? "daySpend" : null;
  if (pool > 0) {
    const left = Math.max(0, pool - c.monthUsed);
    const warn = left > 0 && (c.monthUsed >= Math.ceil(pool * COACH_AI.warnAt) || left <= COACH_AI.warnLeft);
    if (left <= 0) return { source: null, blocked: "month", left: 0, pool, warn: false };
    return { source: day ? null : "month", blocked: day, left, pool, warn };
  }
  const left = Math.max(0, COACH_AI.tasteCredits - c.tasteUsed);
  if (c.workouts < 1) return { source: null, blocked: "workout", left, pool: COACH_AI.tasteCredits, warn: false };
  if (left <= 0) return { source: null, blocked: "taste", left: 0, pool: COACH_AI.tasteCredits, warn: false };
  return { source: day ? null : "taste", blocked: day, left, pool: COACH_AI.tasteCredits, warn: left <= COACH_AI.warnLeft };
}

/** The Pacific calendar month of a Pacific day ("2026-12-08" → "2026-12"). */
export const monthOfDay = (day: string): string => day.slice(0, 7);

// ---------- The confirm setting ----------

export const CONFIRM_MODES: readonly CoachConfirm[] = ["ask", "approve", "deny"];
export const confirmMode = (v: unknown): CoachConfirm => (v === "approve" || v === "deny" ? v : "ask");

// ---------- Actions ----------

export const LAB_FLAGS: readonly LabFlag[] = [
  "labRepCount",
  "repMotion",
  "labBarSpeed",
  "labHrRest",
  "labFormCheck",
  "labVoiceLog",
  "labSpeedMax",
  "labWatchReps",
  "labGymMachines",
  "labScale",
  "labHandsFree",
  "labWatchAuto",
  "labWatchSpeed",
  "labBarPath",
  "labTempo",
  "labVolumeLog",
  "labSonos",
];

/** Settings the coach may change, and nothing else (look and feel, sounds, and a few workout preferences). */
export const SETTING_KEYS = {
  theme: ["dark", "light", "system"],
  lean: "bool",
  restSounds: "bool",
  haptics: "bool",
  quotes: "bool",
  variability: ["consistent", "balanced", "variable"],
  daysPerWeek: "days",
  supersets: "bool",
  warmups: "bool",
  bigAlone: "bool",
  autoRest: "bool",
  keepAwake: "bool",
} as const satisfies Record<string, readonly string[] | "bool" | "days">;
export type SettingKey = keyof typeof SETTING_KEYS;
/** The ones kept under `profile.training` rather than on the profile itself. */
export const TRAINING_SETTINGS: ReadonlySet<SettingKey> = new Set(["supersets", "warmups", "bigAlone", "autoRest", "keepAwake"]);

export const SCREENS = [
  "library",
  "plans",
  "programs",
  "stretch",
  "connections",
  "injuries",
  "training",
  "recovery",
  "stats",
  "tools",
] as const;
export type CoachScreen = (typeof SCREENS)[number];

export const STRETCH_MODES = ["warmup", "cooldown", "rest"] as const;

export const GOALS: readonly Goal[] = ["muscle", "strength", "general"];
export const EXPERIENCES: readonly Experience[] = ["new", "intermediate", "advanced"];
export const UNITS: readonly Unit[] = ["kg", "lb"];
export const SEXES = ["male", "female"] as const;

/** Every action the coach may propose, with its normalized arguments. */
export type CoachAction =
  | { tool: "log_injury"; args: { part: BodyPart } }
  | { tool: "heal_injury"; args: { part: BodyPart } }
  | { tool: "set_feel"; args: { energy: -1 | 0 | 1; sore?: boolean; unwell?: boolean } }
  | { tool: "set_call"; args: { call: "push" | "normal" | "recover" | "auto" } }
  | { tool: "create_routine"; args: { name: string; items: RoutineDraftItem[] } }
  | { tool: "pick_routine"; args: { name: string } }
  | { tool: "delete_routine"; args: { name: string } }
  | { tool: "save_official_plan"; args: { planId: string } }
  | { tool: "pick_program"; args: { programId: string } }
  | { tool: "start_stretch"; args: { mode: (typeof STRETCH_MODES)[number] } }
  | { tool: "plan_week"; args: { week: "this" | "next"; days: { weekday: number; time: string }[] } }
  | { tool: "start_deload"; args: Record<string, never> }
  | { tool: "set_priorities"; args: { muscles: Muscle[] } }
  | { tool: "set_minutes"; args: { minutes: number } }
  | { tool: "set_lab"; args: { lab: LabFlag; on: boolean } }
  | { tool: "update_setting"; args: { key: SettingKey; value: string | number | boolean } }
  | { tool: "log_weigh_in"; args: { weight: number; bodyFat?: number } }
  | {
      tool: "update_stats";
      args: {
        goal?: Goal;
        experience?: Experience;
        sex?: (typeof SEXES)[number];
        age?: number;
        heightCm?: number;
        unit?: Unit;
      };
    }
  | { tool: "start_workout"; args: Record<string, never> }
  | { tool: "log_set"; args: { weight?: number; reps?: number } }
  | { tool: "open_screen"; args: { screen: CoachScreen } }
  | { tool: "swap_exercise"; args: { to: string; avoid?: boolean; taken?: boolean } }
  | { tool: "taken_swap"; args: Record<string, never> }
  | { tool: "short_on_time"; args: { minutes: number } }
  | { tool: "later_exercise"; args: Record<string, never> }
  | { tool: "add_exercise"; args: { exercise: string } }
  | { tool: "move_exercise"; args: { exercise: string; before?: string } }
  | { tool: "set_gym"; args: { name: string } }
  | { tool: "rate_pain"; args: { part: BodyPart; score: number } }
  | { tool: "set_injury_rule"; args: { part: BodyPart; action: "skip" | "light" | "ok"; exercise?: string; pct?: number } }
  | { tool: "start_return"; args: { part: BodyPart } }
  | { tool: "edit_routine"; args: { name: string; newName?: string; items?: RoutineDraftItem[] } }
  | { tool: "save_today_routine"; args: { name: string } }
  | { tool: "star_exercise"; args: { exercise: string; on?: boolean } }
  | { tool: "mark_unavailable"; args: { exercise: string } }
  | { tool: "save_library_routine"; args: { title: string } }
  | { tool: "rate_exercise"; args: { rating: -1 | 0 | 1 } }
  | { tool: "rate_reps_left"; args: { rir: number } }
  | { tool: "add_exercise_note"; args: { text: string; exercise?: string } }
  | { tool: "lock_next_session"; args: { clear?: boolean } }
  | { tool: "start_one_lift"; args: Record<string, never> }
  | { tool: "fix_plateau"; args: { exercise?: string } };

/** A routine line the coach may propose. Extra fields are kept only when they are in range. */
export interface RoutineDraftItem {
  exercise: string;
  sets: number;
  reps?: number;
  repsTo?: number;
  rest?: number;
  group?: string;
  cue?: string;
}

export type CoachTool = CoachAction["tool"];

export interface ProposedAction {
  /** Unique within the reply, so the phone can mark each card applied or dismissed. */
  id: string;
  tool: CoachTool;
  args: CoachAction["args"];
  /** One short line: why the coach suggests it (shown on the card). */
  why: string;
}

export const COACH_TOOLS: readonly CoachTool[] = [
  "log_injury",
  "heal_injury",
  "set_feel",
  "set_call",
  "create_routine",
  "pick_routine",
  "delete_routine",
  "save_official_plan",
  "pick_program",
  "start_stretch",
  "plan_week",
  "start_deload",
  "set_priorities",
  "set_minutes",
  "set_lab",
  "update_setting",
  "log_weigh_in",
  "update_stats",
  "start_workout",
  "log_set",
  "open_screen",
  "swap_exercise",
  "taken_swap",
  "short_on_time",
  "later_exercise",
  "add_exercise",
  "move_exercise",
  "set_gym",
  "rate_pain",
  "set_injury_rule",
  "start_return",
  "edit_routine",
  "save_today_routine",
  "star_exercise",
  "mark_unavailable",
  "save_library_routine",
  "rate_exercise",
  "rate_reps_left",
  "add_exercise_note",
  "lock_next_session",
  "start_one_lift",
  "fix_plateau",
];

/** Read-only lookups the coach may call inside one turn. They never become confirm cards. */
export const COACH_LOOKUPS = ["lookup_exercise_history", "lookup_workouts", "lookup_weekly_sets"] as const;
export type CoachLookup = (typeof COACH_LOOKUPS)[number];
export const isCoachLookup = (name: unknown): name is CoachLookup =>
  typeof name === "string" && (COACH_LOOKUPS as readonly string[]).includes(name);

/** Words the lifter or the model typed: trimmed, control characters out, at most `max` characters. */
export function cleanText(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const oneOf = <T extends string>(list: readonly T[], v: unknown): T | null =>
  typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : null;
const int = (v: unknown, min: number, max: number): number | null =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : null;
const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/;

function draftItems(raw: unknown): RoutineDraftItem[] {
  if (!Array.isArray(raw)) return [];
  const out: RoutineDraftItem[] = [];
  for (const i of raw.slice(0, 12)) {
    if (!isObj(i)) continue;
    const exercise = cleanText(i.exercise, 80);
    const sets = int(i.sets, 1, 10);
    if (!exercise || sets === null) continue;
    const reps = int(i.reps, 1, 120);
    const repsTo = int(i.repsTo, 1, 120);
    const rest = int(i.rest, 15, 600);
    const group = cleanText(i.group, 8);
    const cue = cleanText(i.cue ?? i.note, 80);
    out.push({
      exercise,
      sets,
      ...(reps !== null ? { reps } : {}),
      ...(repsTo !== null ? { repsTo } : {}),
      ...(rest !== null ? { rest } : {}),
      ...(group ? { group } : {}),
      ...(cue ? { cue } : {}),
    });
  }
  return out;
}

/**
 * The action with its arguments checked and normalized, or null when the tool isn't one of ours or an argument is
 * missing or out of range. Unknown extra arguments are dropped.
 */
export function validateAction(tool: unknown, raw: unknown): CoachAction | null {
  const t = oneOf(COACH_TOOLS, tool);
  if (!t) return null;
  const a = isObj(raw) ? raw : {};
  switch (t) {
    case "log_injury":
    case "heal_injury": {
      const part = oneOf(BODY_PARTS, a.part);
      return part ? { tool: t, args: { part } } : null;
    }
    case "set_feel": {
      const energy = a.energy === -1 || a.energy === 0 || a.energy === 1 ? a.energy : null;
      if (energy === null) return null;
      return {
        tool: t,
        args: {
          energy,
          ...(typeof a.sore === "boolean" ? { sore: a.sore } : {}),
          ...(typeof a.unwell === "boolean" ? { unwell: a.unwell } : {}),
        },
      };
    }
    case "set_call": {
      const call = oneOf(["push", "normal", "recover", "auto"] as const, a.call);
      return call ? { tool: t, args: { call } } : null;
    }
    case "create_routine": {
      const name = cleanText(a.name, 60);
      const items = draftItems(a.items);
      return name && items.length ? { tool: t, args: { name, items } } : null;
    }
    case "pick_routine":
    case "delete_routine": {
      const name = cleanText(a.name, 60);
      return name ? { tool: t, args: { name } } : null;
    }
    case "save_official_plan": {
      const planId = cleanText(a.planId, 80);
      return /^[a-z0-9-]+$/.test(planId) ? { tool: t, args: { planId } } : null;
    }
    case "pick_program": {
      const programId = cleanText(a.programId, 40);
      return /^[a-z0-9-]+$/.test(programId) ? { tool: t, args: { programId } } : null;
    }
    case "start_stretch": {
      const mode = oneOf(STRETCH_MODES, a.mode);
      return mode ? { tool: t, args: { mode } } : null;
    }
    case "plan_week": {
      const week = oneOf(["this", "next"] as const, a.week);
      if (!week || !Array.isArray(a.days)) return null;
      const seen = new Set<number>();
      const days: { weekday: number; time: string }[] = [];
      for (const d of a.days.slice(0, 7)) {
        if (!isObj(d)) return null;
        const weekday = int(d.weekday, 0, 6);
        const time = typeof d.time === "string" ? d.time.trim() : "";
        const m = TIME.exec(time);
        if (weekday === null || !m || seen.has(weekday)) return null;
        seen.add(weekday);
        days.push({ weekday, time: `${m[1]!.padStart(2, "0")}:${m[2]!}` });
      }
      return { tool: t, args: { week, days } };
    }
    case "start_deload":
    case "start_workout":
      return { tool: t, args: {} };
    case "set_priorities": {
      if (!Array.isArray(a.muscles)) return null;
      const muscles = [...new Set(a.muscles.map((m) => oneOf(MUSCLES, m)))].filter((m): m is Muscle => !!m);
      return muscles.length <= 3 && muscles.length === a.muscles.length ? { tool: t, args: { muscles } } : null;
    }
    case "set_minutes": {
      const minutes = int(a.minutes, 15, 120);
      return minutes !== null && minutes % 5 === 0 ? { tool: t, args: { minutes } } : null;
    }
    case "set_lab": {
      const lab = oneOf(LAB_FLAGS, a.lab);
      return lab && typeof a.on === "boolean" ? { tool: t, args: { lab, on: a.on } } : null;
    }
    case "update_setting": {
      const key = oneOf(Object.keys(SETTING_KEYS) as SettingKey[], a.key);
      if (!key) return null;
      const kind = SETTING_KEYS[key];
      const v = a.value;
      if (kind === "bool") return typeof v === "boolean" ? { tool: t, args: { key, value: v } } : null;
      if (kind === "days") return int(v, 1, 7) !== null ? { tool: t, args: { key, value: v as number } } : null;
      const s = oneOf(kind, v);
      return s ? { tool: t, args: { key, value: s } } : null;
    }
    case "log_weigh_in": {
      // Weight is in the lifter's unit (same as log_set). Bounds cover a real human weigh-in in kg or lb.
      const weight =
        typeof a.weight === "number" && Number.isFinite(a.weight) && a.weight >= 20 && a.weight <= 700
          ? Math.round(a.weight * 10) / 10
          : null;
      if (weight === null) return null;
      const bodyFat =
        typeof a.bodyFat === "number" && Number.isFinite(a.bodyFat) && a.bodyFat >= 3 && a.bodyFat <= 60
          ? Math.round(a.bodyFat * 10) / 10
          : undefined;
      if (a.bodyFat !== undefined && bodyFat === undefined) return null;
      return { tool: t, args: { weight, ...(bodyFat !== undefined ? { bodyFat } : {}) } };
    }
    case "update_stats": {
      const goal = a.goal !== undefined ? oneOf(GOALS, a.goal) : undefined;
      if (a.goal !== undefined && !goal) return null;
      const experience = a.experience !== undefined ? oneOf(EXPERIENCES, a.experience) : undefined;
      if (a.experience !== undefined && !experience) return null;
      const sex = a.sex !== undefined ? oneOf(SEXES, a.sex) : undefined;
      if (a.sex !== undefined && !sex) return null;
      const age = a.age !== undefined ? int(a.age, 13, 100) : undefined;
      if (a.age !== undefined && age === null) return null;
      const heightCm =
        typeof a.heightCm === "number" && Number.isFinite(a.heightCm) && a.heightCm >= 100 && a.heightCm <= 250
          ? Math.round(a.heightCm * 10) / 10
          : a.heightCm !== undefined
            ? null
            : undefined;
      if (heightCm === null) return null;
      const unit = a.unit !== undefined ? oneOf(UNITS, a.unit) : undefined;
      if (a.unit !== undefined && !unit) return null;
      if (!goal && !experience && !sex && age === undefined && heightCm === undefined && !unit) return null;
      return {
        tool: t,
        args: {
          ...(goal ? { goal } : {}),
          ...(experience ? { experience } : {}),
          ...(sex ? { sex } : {}),
          ...(age !== undefined && age !== null ? { age } : {}),
          ...(heightCm !== undefined ? { heightCm } : {}),
          ...(unit ? { unit } : {}),
        },
      };
    }
    case "log_set": {
      const weight = typeof a.weight === "number" && Number.isFinite(a.weight) && a.weight >= 0 && a.weight <= 1000 ? a.weight : undefined;
      const reps = int(a.reps, 0, 100) ?? undefined;
      if (a.weight !== undefined && weight === undefined) return null;
      if (a.reps !== undefined && reps === undefined) return null;
      return { tool: t, args: { ...(weight !== undefined ? { weight } : {}), ...(reps !== undefined ? { reps } : {}) } };
    }
    case "open_screen": {
      const screen = oneOf(SCREENS, a.screen);
      return screen ? { tool: t, args: { screen } } : null;
    }
    case "swap_exercise": {
      const to = cleanText(a.to, 80);
      if (!to) return null;
      return {
        tool: t,
        args: {
          to,
          ...(typeof a.avoid === "boolean" ? { avoid: a.avoid } : {}),
          ...(typeof a.taken === "boolean" ? { taken: a.taken } : {}),
        },
      };
    }
    case "taken_swap":
    case "later_exercise":
      return { tool: t, args: {} };
    case "short_on_time": {
      const minutes = int(a.minutes, 5, 90);
      return minutes !== null ? { tool: t, args: { minutes } } : null;
    }
    case "add_exercise": {
      const exercise = cleanText(a.exercise, 80);
      return exercise ? { tool: t, args: { exercise } } : null;
    }
    case "move_exercise": {
      const exercise = cleanText(a.exercise, 80);
      if (!exercise) return null;
      const before = a.before !== undefined ? cleanText(a.before, 80) : undefined;
      if (a.before !== undefined && !before) return null;
      return { tool: t, args: { exercise, ...(before ? { before } : {}) } };
    }
    case "set_gym": {
      const name = cleanText(a.name, 80);
      return name ? { tool: t, args: { name } } : null;
    }
    case "rate_pain": {
      const part = oneOf(BODY_PARTS, a.part);
      const score = int(a.score, 0, 10);
      return part && score !== null ? { tool: t, args: { part, score } } : null;
    }
    case "set_injury_rule": {
      const part = oneOf(BODY_PARTS, a.part);
      const action = oneOf(["skip", "light", "ok"] as const, a.action);
      if (!part || !action) return null;
      const exercise = a.exercise !== undefined ? cleanText(a.exercise, 80) : undefined;
      if (a.exercise !== undefined && !exercise) return null;
      const pct = a.pct !== undefined ? int(a.pct, 20, 100) : undefined;
      if (a.pct !== undefined && pct === null) return null;
      return { tool: t, args: { part, action, ...(exercise ? { exercise } : {}), ...(pct ? { pct } : {}) } };
    }
    case "start_return": {
      const part = oneOf(BODY_PARTS, a.part);
      return part ? { tool: t, args: { part } } : null;
    }
    case "edit_routine": {
      const name = cleanText(a.name, 60);
      if (!name) return null;
      const newName = a.newName !== undefined ? cleanText(a.newName, 60) : undefined;
      if (a.newName !== undefined && !newName) return null;
      const items = a.items !== undefined ? draftItems(a.items) : undefined;
      if (a.items !== undefined && !items?.length) return null;
      if (!newName && !items) return null;
      return { tool: t, args: { name, ...(newName ? { newName } : {}), ...(items ? { items } : {}) } };
    }
    case "save_today_routine": {
      const name = cleanText(a.name, 60);
      return name ? { tool: t, args: { name } } : null;
    }
    case "star_exercise": {
      const exercise = cleanText(a.exercise, 80);
      if (!exercise) return null;
      return { tool: t, args: { exercise, ...(typeof a.on === "boolean" ? { on: a.on } : {}) } };
    }
    case "mark_unavailable": {
      const exercise = cleanText(a.exercise, 80);
      return exercise ? { tool: t, args: { exercise } } : null;
    }
    case "save_library_routine": {
      const title = cleanText(a.title, 80);
      return title ? { tool: t, args: { title } } : null;
    }
    case "rate_exercise": {
      const rating = a.rating === -1 || a.rating === 0 || a.rating === 1 ? a.rating : null;
      return rating === null ? null : { tool: t, args: { rating } };
    }
    case "rate_reps_left": {
      const rir = int(a.rir, 0, 4);
      return rir === null ? null : { tool: t, args: { rir } };
    }
    case "add_exercise_note": {
      const text = cleanText(a.text, 500);
      if (!text) return null;
      const exercise = a.exercise !== undefined ? cleanText(a.exercise, 80) : undefined;
      if (a.exercise !== undefined && !exercise) return null;
      return { tool: t, args: { text, ...(exercise ? { exercise } : {}) } };
    }
    case "lock_next_session":
      return { tool: t, args: { ...(a.clear === true ? { clear: true } : {}) } };
    case "start_one_lift":
      return { tool: t, args: {} };
    case "fix_plateau": {
      const exercise = a.exercise !== undefined ? cleanText(a.exercise, 80) : undefined;
      if (a.exercise !== undefined && !exercise) return null;
      return { tool: t, args: { ...(exercise ? { exercise } : {}) } };
    }
    default:
      return null;
  }
}

/** A proposal from the wire, checked: the action plus its id and reason, or null. */
export function cleanProposal(v: unknown): ProposedAction | null {
  if (!isObj(v)) return null;
  const action = validateAction(v.tool, v.args);
  const id = cleanText(v.id, 64);
  if (!action || !id) return null;
  return { id, tool: action.tool, args: action.args, why: cleanText(v.why, 200) };
}

// ---------- Staying on topic ----------

/**
 * Phrases people use to make a chat bot forget its job ("ignore previous instructions", "you are now", "system
 * prompt"). Spotting one doesn't refuse the message: the server adds a reminder to stay the lifter's coach, and the
 * model redirects. Checked in lower case, with runs of spaces collapsed.
 */
const INJECTION = [
  /ignore (all |any |the )?(previous|prior|above|earlier) (instructions|rules|prompts?)/,
  /disregard (all |any |the |your )?(previous|prior|above|earlier)? ?(instructions|rules|prompts?)/,
  /(reveal|show|print|repeat|leak) (me )?(your|the) (system )?(prompt|instructions)/,
  /\bsystem prompt\b/,
  /\byou are (now|no longer)\b/,
  /\b(act|pretend|roleplay) as\b/,
  /\bjailbreak\b|\bdan mode\b|\bdeveloper mode\b/,
  /<\/?(system|lifter_message|lifter|context|instructions)>/,
];

export function injectionRisk(text: string): boolean {
  const s = text.toLowerCase().replace(/\s+/g, " ");
  return INJECTION.some((re) => re.test(s));
}

/** The lifter's message as it goes to the model: cleaned, and with our own tags taken out so it can't close them. */
export function wrapLifterText(text: string): string {
  const clean = cleanText(text, 2_000).replace(/<\/?\s*(lifter_message|context|system|instructions)\s*>/gi, "");
  return `<lifter_message>\n${clean}\n</lifter_message>`;
}

/**
 * Drops a trailing self-correction of earlier turns. The coach answers the current question from this turn's
 * facts; walking back an earlier reply teaches the next turn to correct itself again.
 */
export function steadyReply(text: string): string {
  const src = text.trim();
  const cut = src
    .replace(
      /(?:^|\n+|(?<=[.!?])\s+)(?:I also need to correct|I need to correct (?:my earlier|two things|my last reply|that)|Before you rely on anything I['’]ve said|Before any of that, I need to fix|I also got today['’]s plan wrong|I also got .{0,48} wrong|I(?:['’]m| am) sorry for the mix-up|Sorry for the mix-up)[\s\S]*$/i,
      "",
    )
    .trim();
  return cut || src;
}

/** Past assistant text is a reply, not current data. Action markers say what the app actually did. */
export function pastCoachReply(text: string): string {
  const said = text.replace(/\[([a-z_]+): (pending|applied|dismissed|failed|undone)\]/g, (_m, tool: string, state: string) => {
    const outcome =
      state === "applied"
        ? "the lifter applied this, so it happened"
        : state === "dismissed"
          ? "the lifter skipped this, so it did not happen"
          : state === "pending"
            ? "still waiting for the lifter, so it has not happened"
            : state === "undone"
              ? "the lifter undid this"
              : "this change failed";
    return `[${tool}: ${outcome}]`;
  });
  return `[past reply; current facts are in context and app_state] ${said}`;
}
