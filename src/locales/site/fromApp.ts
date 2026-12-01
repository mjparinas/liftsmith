// Words the website borrows from the app's own catalogues (src/locales/text), so a muscle, lift or demo control is
// named the same on the site as in the app. Server-only: pages pick the few lines they need and pass them to their
// client components as props, so no catalogue reaches the browser.
import type { DemoWords } from "@/components/demo/LiftDemoCore";
import { gripFor, gripKey } from "@/lib/grip";
import type { Message } from "@/lib/i18n";
import { EQUIPMENT_NAME, MUSCLE_NAME } from "@/lib/seo";
import type { SiteLang } from "@/lib/siteLang";
import { ACTIVITIES, type Activity } from "@/lib/tdee";
import type { Equipment, Exercise, Muscle } from "@/lib/types";
import { GEN_FOCUS, type GenFocus } from "@/lib/webWorkout";
import * as activity from "@/locales/text/activity";
import * as bmi from "@/locales/text/bmi";
import * as c30 from "@/locales/text/c30";
import * as demo from "@/locales/text/demo";
import * as equipment from "@/locales/text/equipment";
import * as ex from "@/locales/text/ex";
import * as ff from "@/locales/text/ff";
import * as fmt from "@/locales/text/fmt";
import * as gen from "@/locales/text/gen";
import * as muscle from "@/locales/text/muscle";
import * as pgm from "@/locales/text/pgm";
import * as tdee from "@/locales/text/tdee";

type Catalogue = { en: Record<string, Message> } & Partial<Record<SiteLang, Partial<Record<string, Message>>>>;

function line(cat: Catalogue, lang: SiteLang, key: string): string | undefined {
  const m = cat[lang]?.[key] ?? cat.en[key];
  return typeof m === "string" ? m : m?.other;
}

/** Muscle names for the 3D figures' labels. English keeps the site's own names (MUSCLE_NAME). */
export function muscleLabels(lang: SiteLang): Record<Muscle, string> {
  if (lang === "en") return MUSCLE_NAME;
  const out = { ...MUSCLE_NAME };
  for (const m of Object.keys(out) as Muscle[]) out[m] = line(muscle, lang, `muscle.${m}`) ?? out[m];
  return out;
}

/** Exercise names by id, for the few lifts a page shows. */
export function exerciseNames(lang: SiteLang, ids: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const id of ids) {
    const name = line(ex, lang, `ex.${id}`);
    if (name) out[id] = name;
  }
  return out;
}

/** The 3D demo's controls and labels. */
export function demoWords(lang: SiteLang): DemoWords {
  // From the catalogue's own keys: LiftDemoCore is a client module, so its DEMO_WORDS can't be read on the server.
  // The catalogue matches DEMO_WORDS key for key (translations.test.ts).
  const out: Record<string, string> = {};
  for (const key of Object.keys(demo.en)) out[key.slice("demo.".length)] = line(demo, lang, key) ?? "";
  return out as DemoWords;
}

/** Equipment names, for a translated page's equipment line and chips. */
export function equipmentLabels(lang: SiteLang): Record<Equipment, string> {
  const out = { ...EQUIPMENT_NAME };
  for (const q of Object.keys(out) as Equipment[]) out[q] = line(equipment, lang, `equipment.${q}`) ?? out[q];
  return out;
}

/** The equipment groups' titles (Free weights, Benches and racks, …) by the key after "equipment.group.". */
export function equipmentGroupLabels(lang: SiteLang): Record<"free" | "benches" | "machines" | "small" | "cardio", string> {
  const keys = ["free", "benches", "machines", "small", "cardio"] as const;
  return Object.fromEntries(keys.map((k) => [k, line(equipment, lang, `equipment.group.${k}`) ?? k])) as Record<
    (typeof keys)[number],
    string
  >;
}

/** A lift's name, setup line and cues as the app shows them in that language (English where a line is missing). */
export function exerciseWords(lang: SiteLang, e: Exercise): { name: string; setup: string; cues: string[] } {
  return {
    name: line(ex, lang, `ex.${e.id}`) ?? e.name,
    setup: line(ex, lang, `ex.${e.id}.setup`) ?? e.setup,
    cues: e.cues.map((c, i) => line(ex, lang, `ex.${e.id}.cue${i + 1}`) ?? c),
  };
}

/** Common form mistakes (src/lib/formFaults.ts) with their fix and why, for an exercise page. */
export function faultWords(lang: SiteLang, ids: readonly string[]): { id: string; what: string; fix: string; why: string }[] {
  return ids.map((id) => ({
    id,
    what: line(ff, lang, `ff.${id}`) ?? "",
    fix: line(ff, lang, `ff.${id}.fix`) ?? "",
    why: line(ff, lang, `ff.${id}.why`) ?? "",
  }));
}

/** Overhand / underhand / … for the exercise page when the 3D figure cannot show palm orientation. */
export function gripLabel(lang: SiteLang, e: Exercise): string | undefined {
  const style = gripFor(e);
  return style ? line(fmt, lang, gripKey(style)) : undefined;
}

/** The activity levels' names and what each means, for the TDEE and macro calculators. */
export function activityWords(lang: SiteLang): Record<Activity, { label: string; detail: string }> {
  const out = {} as Record<Activity, { label: string; detail: string }>;
  for (const a of ACTIVITIES)
    out[a] = { label: line(activity, lang, `activity.${a}`) ?? a, detail: line(activity, lang, `activity.${a}.detail`) ?? "" };
  return out;
}

/** The lines the TDEE results draw (TdeeResults and BmiBar), so the public calculator says them in the page's language. */
export const TDEE_RESULT_KEYS = [
  "tdee.maintenance",
  "tdee.perDay",
  "tdee.bmr",
  "tdee.formulaKatch",
  "tdee.formulaMifflin",
  "tdee.protein",
  "tdee.proteinNote",
  "tdee.cut",
  "tdee.bulk",
  "tdee.bmi",
  "tdee.byActivity",
  "bmi.under",
  "bmi.healthy",
  "bmi.over",
  "bmi.obese",
  "bmi.where",
  "bmi.note",
] as const;

export function tdeeWords(lang: SiteLang): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of TDEE_RESULT_KEYS) out[key] = line(key.startsWith("bmi.") ? bmi : tdee, lang, key) ?? key;
  return out;
}

/** A program's name, credit, summary and steps as the app shows them in that language. */
export function programWords(lang: SiteLang, id: string, steps: number): { name: string; basedOn: string; summary: string; how: string[] } {
  const get = (k: string) => line(pgm, lang, `pgm.${id}.${k}`) ?? "";
  return {
    name: get("name"),
    basedOn: get("basedOn"),
    summary: get("summary"),
    how: Array.from({ length: steps }, (_, i) => get(`how${i + 1}`)),
  };
}

const PGM_BY_TEXT = new Map(Object.entries(pgm.en as Record<string, Message>).map(([k, v]) => [typeof v === "string" ? v : v.other, k]));

/**
 * A line the program engine wrote in English (a day's name, a lift's tier), in another language: found by its English
 * text in the program catalogue. Null when it isn't a whole catalogue line.
 */
export function programLine(lang: SiteLang, english: string): string | null {
  const key = PGM_BY_TEXT.get(english);
  return key ? (line(pgm, lang, key) ?? null) : null;
}

/** "Day {n}" as the app says it. */
export const programDayN = (lang: SiteLang, n: number) => (line(pgm, lang, "pgm.day") ?? "Day {n}").replace("{n}", String(n));

/** The workout generator's focus names and the workout's name (gen.*), as the app names the routine it opens. */
export function genWords(lang: SiteLang): { title: string; focuses: Record<GenFocus, string> } {
  const focuses = {} as Record<GenFocus, string>;
  for (const f of GEN_FOCUS) focuses[f] = line(gen, lang, `gen.focus.${f}`) ?? f;
  return { title: line(gen, lang, "gen.title") ?? "{focus} · {minutes} min", focuses };
}

/** A 30-day challenge's name and its one line on what it does for you (thirtyDay.ts), as the app says them. */
export function thirtyWords(lang: SiteLang, id: string): { name: string; why: string } {
  return { name: line(c30, lang, `c30.${id}.name`) ?? id, why: line(c30, lang, `c30.${id}.why`) ?? "" };
}

/** The app's own level names for the 30-day challenges, so the website's chips match the app's. */
export function thirtyLevelName(lang: SiteLang, level: string): string {
  return line(c30, lang, `c30.level.${level}`) ?? level;
}
