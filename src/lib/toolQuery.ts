// Shareable calculator URLs on /tools/: inputs in the query string, defaults omitted (docs/decisions/public-pages-and-seo.md).
import type { MacroGoal, Sex } from "@/lib/calculators";
import { clampPlan, PRESETS, type IntervalMode, type IntervalPlan } from "@/lib/intervals";
import type { Activity } from "@/lib/tdee";
import type { Unit } from "@/lib/types";

export interface ToolQuerySpec<T> {
  defaults: T;
  parse(search: URLSearchParams): T;
  serialize(state: T, out: URLSearchParams): void;
}

const EVENT = "liftsmith-tool-url";

export function subscribeToolUrl(onChange: () => void): () => void {
  const go = () => onChange();
  window.addEventListener("popstate", go);
  window.addEventListener(EVENT, go);
  return () => {
    window.removeEventListener("popstate", go);
    window.removeEventListener(EVENT, go);
  };
}

export function notifyToolUrl(): void {
  window.dispatchEvent(new Event(EVENT));
}

/** Drops tracking params so a copied link stays clean. */
export function stripUtm(url: URL): void {
  for (const k of [...url.searchParams.keys()]) {
    if (k.startsWith("utm_")) url.searchParams.delete(k);
  }
}

export function shareableToolUrl(): string {
  const url = new URL(window.location.href);
  stripUtm(url);
  return url.href;
}

export function replaceToolUrl<T>(spec: ToolQuerySpec<T>, state: T): void {
  const out = new URLSearchParams();
  spec.serialize(state, out);
  const url = new URL(window.location.href);
  stripUtm(url);
  const next = out.toString() ? `?${out.toString()}` : "";
  // Skip replace+notify when nothing changed, so subscribers don't loop.
  if (url.search === next) return;
  url.search = next;
  window.history.replaceState(window.history.state, "", url);
  notifyToolUrl();
}

const u = (p: URLSearchParams, key: string): Unit => (p.get(key) === "lb" ? "lb" : "kg");
const sexOf = (p: URLSearchParams, key: string, d: Sex): Sex => {
  const v = p.get(key);
  return v === "f" || v === "female" ? "female" : v === "m" || v === "male" ? "male" : d;
};
const num = (p: URLSearchParams, key: string, d: number): number => {
  const v = p.get(key);
  if (v === null || v === "") return d;
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};
const str = (p: URLSearchParams, key: string, d: string): string => {
  const v = p.get(key);
  return v === null || v === "" ? d : v;
};
const setU = (out: URLSearchParams, key: string, v: Unit, d: Unit) => {
  if (v !== d) out.set(key, v);
};
const setSex = (out: URLSearchParams, key: string, v: Sex, d: Sex) => {
  if (v !== d) out.set(key, v === "female" ? "f" : "m");
};
const setNum = (out: URLSearchParams, key: string, v: number, d: number) => {
  if (v !== d) out.set(key, String(v));
};
const setStr = (out: URLSearchParams, key: string, v: string, d: string) => {
  if (v !== d) out.set(key, v);
};
const metricOf = (p: URLSearchParams, d: boolean): boolean => {
  const v = p.get("m");
  if (v === "0") return false;
  if (v === "1") return true;
  return d;
};
const setMetric = (out: URLSearchParams, v: boolean, d: boolean) => {
  if (v !== d) out.set("m", v ? "1" : "0");
};

const ACTIVITIES: Activity[] = ["sedentary", "light", "moderate", "heavy", "athlete"];
const activityOf = (p: URLSearchParams, d: Activity): Activity => {
  const v = p.get("act");
  return ACTIVITIES.includes(v as Activity) ? (v as Activity) : d;
};

const GOALS: MacroGoal[] = ["cut", "maintain", "bulk"];
const goalOf = (p: URLSearchParams, d: MacroGoal): MacroGoal => {
  const v = p.get("g");
  return GOALS.includes(v as MacroGoal) ? (v as MacroGoal) : d;
};

export type PlateState = { unit: Unit; bar: number; target: string; off: number[] };
const PLATE_DEFAULTS: PlateState = { unit: "kg", bar: 20, target: "100", off: [] };

export const plateToolQuery: ToolQuerySpec<PlateState> = {
  defaults: PLATE_DEFAULTS,
  parse(p) {
    const unit = u(p, "u");
    const barDefault = unit === "kg" ? 20 : 45;
    const targetDefault = unit === "kg" ? "100" : "225";
    const off = (p.get("off") ?? "")
      .split(",")
      .map((x) => Number(x))
      .filter((n) => Number.isFinite(n) && n > 0);
    return {
      unit,
      bar: num(p, "b", barDefault),
      target: str(p, "w", targetDefault),
      off,
    };
  },
  serialize(s, out) {
    const d = s.unit === "kg" ? PLATE_DEFAULTS : { ...PLATE_DEFAULTS, unit: "lb" as const, bar: 45, target: "225" };
    setU(out, "u", s.unit, "kg");
    setNum(out, "b", s.bar, d.bar);
    setStr(out, "w", s.target, d.target);
    if (s.off.length) out.set("off", s.off.join(","));
  },
};

export type OneRmState = { unit: Unit; weight: string; reps: string; rir: number };
const ONERM_DEFAULTS: OneRmState = { unit: "kg", weight: "100", reps: "5", rir: 0 };

export const oneRmToolQuery: ToolQuerySpec<OneRmState> = {
  defaults: ONERM_DEFAULTS,
  parse(p) {
    const unit = u(p, "u");
    const weightDefault = unit === "kg" ? "100" : "225";
    return {
      unit,
      weight: str(p, "w", weightDefault),
      reps: str(p, "r", "5"),
      rir: Math.max(0, Math.min(10, Math.round(num(p, "rir", 0)))),
    };
  },
  serialize(s, out) {
    const weightDefault = s.unit === "kg" ? "100" : "225";
    setU(out, "u", s.unit, "kg");
    setStr(out, "w", s.weight, weightDefault);
    setStr(out, "r", s.reps, "5");
    setNum(out, "rir", s.rir, 0);
  },
};

export type WarmupState = { unit: Unit; lift: string; weight: string };
const WARMUP_DEFAULTS: WarmupState = { unit: "kg", lift: "back-squat", weight: "100" };

export const warmupToolQuery: ToolQuerySpec<WarmupState> = {
  defaults: WARMUP_DEFAULTS,
  parse(p) {
    const unit = u(p, "u");
    return {
      unit,
      lift: str(p, "l", "back-squat"),
      weight: str(p, "w", unit === "kg" ? "100" : "225"),
    };
  },
  serialize(s, out) {
    setU(out, "u", s.unit, "kg");
    setStr(out, "l", s.lift, "back-squat");
    setStr(out, "w", s.weight, s.unit === "kg" ? "100" : "225");
  },
};

export type TdeeState = {
  metric: boolean;
  sex: Sex;
  age: number;
  kg: number;
  cm: number;
  fat?: number;
  activity: Activity;
};
const TDEE_DEFAULTS: TdeeState = { metric: true, sex: "male", age: 30, kg: 80, cm: 178, activity: "moderate" };

export const tdeeToolQuery: ToolQuerySpec<TdeeState> = {
  defaults: TDEE_DEFAULTS,
  parse(p) {
    const fatRaw = p.get("bf");
    const fat = fatRaw === null || fatRaw === "" ? undefined : Number(fatRaw);
    return {
      metric: metricOf(p, true),
      sex: sexOf(p, "sx", "male"),
      age: num(p, "age", 30),
      kg: num(p, "kg", 80),
      cm: num(p, "cm", 178),
      fat: fat !== undefined && Number.isFinite(fat) ? fat : undefined,
      activity: activityOf(p, "moderate"),
    };
  },
  serialize(s, out) {
    setMetric(out, s.metric, true);
    setSex(out, "sx", s.sex, "male");
    setNum(out, "age", s.age, 30);
    setNum(out, "kg", s.kg, 80);
    setNum(out, "cm", s.cm, 178);
    if (s.fat !== undefined) out.set("bf", String(s.fat));
    if (s.activity !== "moderate") out.set("act", s.activity);
  },
};

export type MacroState = TdeeState & { goal: MacroGoal };
const MACRO_DEFAULTS: MacroState = { ...TDEE_DEFAULTS, goal: "maintain" };

export const macroToolQuery: ToolQuerySpec<MacroState> = {
  defaults: MACRO_DEFAULTS,
  parse(p) {
    const base = tdeeToolQuery.parse(p);
    return { ...base, goal: goalOf(p, "maintain") };
  },
  serialize(s, out) {
    tdeeToolQuery.serialize(s, out);
    if (s.goal !== "maintain") out.set("g", s.goal);
  },
};

export type WilksState = { unit: Unit; sex: Sex; gear: "classic" | "equipped"; bw: number; lifts: number[] };
const WILKS_KG: WilksState = { unit: "kg", sex: "male", gear: "classic", bw: 80, lifts: [140, 100, 180] };

export const wilksToolQuery: ToolQuerySpec<WilksState> = {
  defaults: WILKS_KG,
  parse(p) {
    const unit = u(p, "u");
    const d = unit === "kg" ? WILKS_KG : { ...WILKS_KG, unit: "lb" as const, bw: 175, lifts: [315, 225, 405] };
    const lifts = (p.get("sq") ? [num(p, "sq", d.lifts[0]!), num(p, "bn", d.lifts[1]!), num(p, "dl", d.lifts[2]!)] : d.lifts) as number[];
    const gear = p.get("gear") === "e" ? "equipped" : "classic";
    return {
      unit,
      sex: sexOf(p, "sx", "male"),
      gear,
      bw: num(p, "bw", d.bw),
      lifts,
    };
  },
  serialize(s, out) {
    const d = s.unit === "kg" ? WILKS_KG : { ...WILKS_KG, unit: "lb" as const, bw: 175, lifts: [315, 225, 405] };
    setU(out, "u", s.unit, "kg");
    setSex(out, "sx", s.sex, "male");
    if (s.gear !== "classic") out.set("gear", "e");
    setNum(out, "bw", s.bw, d.bw);
    setNum(out, "sq", s.lifts[0]!, d.lifts[0]!);
    setNum(out, "bn", s.lifts[1]!, d.lifts[1]!);
    setNum(out, "dl", s.lifts[2]!, d.lifts[2]!);
  },
};

export type DotsState = { unit: Unit; sex: "male" | "female"; bw: string; lifts: string[] };
const DOTS_KG: DotsState = { unit: "kg", sex: "male", bw: "80", lifts: ["140", "100", "180"] };

export const dotsToolQuery: ToolQuerySpec<DotsState> = {
  defaults: DOTS_KG,
  parse(p) {
    const unit = u(p, "u");
    const d = unit === "kg" ? DOTS_KG : { unit: "lb" as const, sex: "male" as const, bw: "175", lifts: ["315", "225", "405"] };
    const lifts = [str(p, "sq", d.lifts[0]!), str(p, "bn", d.lifts[1]!), str(p, "dl", d.lifts[2]!)];
    return {
      unit,
      sex: sexOf(p, "sx", "male") as "male" | "female",
      bw: str(p, "bw", d.bw),
      lifts,
    };
  },
  serialize(s, out) {
    const d = s.unit === "kg" ? DOTS_KG : { unit: "lb" as const, sex: "male" as const, bw: "175", lifts: ["315", "225", "405"] };
    setU(out, "u", s.unit, "kg");
    setSex(out, "sx", s.sex, "male");
    setStr(out, "bw", s.bw, d.bw);
    setStr(out, "sq", s.lifts[0]!, d.lifts[0]!);
    setStr(out, "bn", s.lifts[1]!, d.lifts[1]!);
    setStr(out, "dl", s.lifts[2]!, d.lifts[2]!);
  },
};

export type RpeState = { unit: Unit; max: string; pct: boolean };
const RPE_DEFAULTS: RpeState = { unit: "kg", max: "140", pct: false };

export const rpeToolQuery: ToolQuerySpec<RpeState> = {
  defaults: RPE_DEFAULTS,
  parse(p) {
    const unit = u(p, "u");
    return { unit, max: str(p, "m", unit === "kg" ? "140" : "315"), pct: p.get("pct") === "1" };
  },
  serialize(s, out) {
    setU(out, "u", s.unit, "kg");
    setStr(out, "m", s.max, s.unit === "kg" ? "140" : "315");
    if (s.pct) out.set("pct", "1");
  },
};

export type StandardsState = { unit: Unit; sex: "male" | "female"; lift: string; bw: string; age: string; weight: string; reps: string };
const STANDARDS_KG: StandardsState = { unit: "kg", sex: "male", lift: "bench-press", bw: "80", age: "30", weight: "80", reps: "5" };

export const standardsToolQuery: ToolQuerySpec<StandardsState> = {
  defaults: STANDARDS_KG,
  parse(p) {
    const unit = u(p, "u");
    const d = unit === "kg" ? STANDARDS_KG : { ...STANDARDS_KG, unit: "lb" as const, bw: "175", weight: "185" };
    return {
      unit,
      sex: sexOf(p, "sx", "male") as "male" | "female",
      lift: str(p, "l", "bench-press"),
      bw: str(p, "bw", d.bw),
      age: str(p, "age", "30"),
      weight: str(p, "w", d.weight),
      reps: str(p, "r", "5"),
    };
  },
  serialize(s, out) {
    const d = s.unit === "kg" ? STANDARDS_KG : { ...STANDARDS_KG, unit: "lb" as const, bw: "175", weight: "185" };
    setU(out, "u", s.unit, "kg");
    setSex(out, "sx", s.sex, "male");
    setStr(out, "l", s.lift, "bench-press");
    setStr(out, "bw", s.bw, d.bw);
    setStr(out, "age", s.age, "30");
    setStr(out, "w", s.weight, d.weight);
    setStr(out, "r", s.reps, "5");
  },
};

export type BodyFatState = { metric: boolean; sex: Sex; cm: { height: number; waist: number; neck: number; hips: number } };
const BODYFAT_DEFAULTS: BodyFatState = { metric: true, sex: "male", cm: { height: 178, waist: 85, neck: 38, hips: 100 } };

export const bodyFatToolQuery: ToolQuerySpec<BodyFatState> = {
  defaults: BODYFAT_DEFAULTS,
  parse(p) {
    return {
      metric: metricOf(p, true),
      sex: sexOf(p, "sx", "male"),
      cm: {
        height: num(p, "h", 178),
        waist: num(p, "wa", 85),
        neck: num(p, "ne", 38),
        hips: num(p, "hi", 100),
      },
    };
  },
  serialize(s, out) {
    setMetric(out, s.metric, true);
    setSex(out, "sx", s.sex, "male");
    setNum(out, "h", s.cm.height, 178);
    setNum(out, "wa", s.cm.waist, 85);
    setNum(out, "ne", s.cm.neck, 38);
    setNum(out, "hi", s.cm.hips, 100);
  },
};

export type FfmiState = { metric: boolean; sex: Sex; kg: number; cm: number; fat: number };
const FFMI_DEFAULTS: FfmiState = { metric: true, sex: "male", kg: 80, cm: 178, fat: 15 };

export const ffmiToolQuery: ToolQuerySpec<FfmiState> = {
  defaults: FFMI_DEFAULTS,
  parse(p) {
    return {
      metric: metricOf(p, true),
      sex: sexOf(p, "sx", "male"),
      kg: num(p, "kg", 80),
      cm: num(p, "cm", 178),
      fat: num(p, "bf", 15),
    };
  },
  serialize(s, out) {
    setMetric(out, s.metric, true);
    setSex(out, "sx", s.sex, "male");
    setNum(out, "kg", s.kg, 80);
    setNum(out, "cm", s.cm, 178);
    setNum(out, "bf", s.fat, 15);
  },
};

export type HrZoneState = { age: number; ownMax: number | null; resting: number; method: "max" | "reserve" };
const HR_DEFAULTS: HrZoneState = { age: 35, ownMax: null, resting: 60, method: "max" };

export const hrZoneToolQuery: ToolQuerySpec<HrZoneState> = {
  defaults: HR_DEFAULTS,
  parse(p) {
    const maxRaw = p.get("max");
    return {
      age: num(p, "age", 35),
      ownMax: maxRaw === null || maxRaw === "" ? null : num(p, "max", 0) || null,
      resting: num(p, "rhr", 60),
      method: p.get("meth") === "reserve" ? "reserve" : "max",
    };
  },
  serialize(s, out) {
    setNum(out, "age", s.age, 35);
    if (s.ownMax !== null) setNum(out, "max", s.ownMax, -1);
    setNum(out, "rhr", s.resting, 60);
    if (s.method !== "max") out.set("meth", "reserve");
  },
};

export type IntervalState = { mode: IntervalMode; plans: Record<IntervalMode, IntervalPlan> };
const INTERVAL_DEFAULTS: IntervalState = { mode: "emom", plans: { ...PRESETS } };

export const intervalToolQuery: ToolQuerySpec<IntervalState> = {
  defaults: INTERVAL_DEFAULTS,
  parse(p) {
    const mode = (["emom", "tabata", "custom"].includes(p.get("mode") ?? "") ? p.get("mode") : "emom") as IntervalMode;
    const plans = { ...PRESETS };
    const plan = clampPlan({
      work: num(p, "wrk", PRESETS[mode].work),
      rest: num(p, "rst", PRESETS[mode].rest),
      rounds: num(p, "rnd", PRESETS[mode].rounds),
    });
    plans[mode] = plan;
    return { mode, plans };
  },
  serialize(s, out) {
    if (s.mode !== "emom") out.set("mode", s.mode);
    const preset = PRESETS[s.mode];
    const plan = s.plans[s.mode];
    setNum(out, "wrk", plan.work, preset.work);
    setNum(out, "rst", plan.rest, preset.rest);
    setNum(out, "rnd", plan.rounds, preset.rounds);
  },
};

export type TrainingMaxState = { unit: Unit; share: "0.9" | "0.85"; maxes: number[] };
const TM_KG: TrainingMaxState = { unit: "kg", share: "0.9", maxes: [140, 100, 180, 60] };

export const trainingMaxToolQuery: ToolQuerySpec<TrainingMaxState> = {
  defaults: TM_KG,
  parse(p) {
    const unit = u(p, "u");
    const d = unit === "kg" ? TM_KG : { ...TM_KG, unit: "lb" as const, maxes: [315, 225, 405, 135] };
    const fromList = p.get("tm");
    const maxes = fromList
      ? fromList.split(",").map((x) => Number(x))
      : [num(p, "sq", d.maxes[0]!), num(p, "bn", d.maxes[1]!), num(p, "dl", d.maxes[2]!), num(p, "oh", d.maxes[3]!)];
    return {
      unit,
      share: p.get("pct") === "0.85" ? "0.85" : "0.9",
      maxes: maxes.map((n, i) => (Number.isFinite(n) ? n : d.maxes[i]!)),
    };
  },
  serialize(s, out) {
    const d = s.unit === "kg" ? TM_KG : { ...TM_KG, unit: "lb" as const, maxes: [315, 225, 405, 135] };
    setU(out, "u", s.unit, "kg");
    if (s.share !== "0.9") out.set("pct", "0.85");
    setNum(out, "sq", s.maxes[0]!, d.maxes[0]!);
    setNum(out, "bn", s.maxes[1]!, d.maxes[1]!);
    setNum(out, "dl", s.maxes[2]!, d.maxes[2]!);
    setNum(out, "oh", s.maxes[3]!, d.maxes[3]!);
  },
};
