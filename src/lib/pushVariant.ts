// Deterministic pick for push notification title/body variants (no Math.random in production paths).
import * as rmd from "@/locales/text/rmd";

import { say, type MsgKey, type MsgLang } from "./messageText";

export const VARIANT_COUNT = 3;

const rmdCatalog: Record<MsgLang, Partial<Record<string, unknown>>> = {
  en: rmd.en,
  es: rmd.es,
  fr: rmd.fr,
  de: rmd.de,
  it: rmd.it,
  ja: rmd.ja,
  pt: rmd.pt,
  ko: rmd.ko,
  pl: rmd.pl,
  tr: rmd.tr,
};

/** FNV-1a, stable across runs and Node versions. */
export function variantIndex(seed: string, count = VARIANT_COUNT): number {
  let h = 2_166_136_261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 1_677_761_9);
  }
  return (h >>> 0) % count;
}

function hasRmdKey(lang: MsgLang, key: string): boolean {
  const l = lang ?? "en";
  const m = CATALOG_LOOKUP(l, key);
  return m !== undefined;
}

function CATALOG_LOOKUP(lang: MsgLang, key: string): unknown {
  return rmdCatalog[lang]?.[key as MsgKey] ?? rmd.en[key as MsgKey];
}

/**
 * Picks one of up to three catalogue lines: `key`, `key.v1`, `key.v2` (v0 is the base key).
 * `seed` should stay stable for the same lifter and calendar day, e.g. `reminder:2026-11-09`.
 */
export function sayVariant(lang: MsgLang | undefined, key: MsgKey, seed: string, vars: Record<string, string | number> = {}): string {
  const i = variantIndex(seed);
  const tryKeys: MsgKey[] = [];
  if (i === 2) tryKeys.push(`${key}.v2` as MsgKey);
  if (i >= 1) tryKeys.push(`${key}.v1` as MsgKey);
  tryKeys.push(key);
  for (const k of tryKeys) {
    if (hasRmdKey(lang ?? "en", k)) return say(lang, k, vars);
  }
  return say(lang, key, vars);
}

/** YYYY-MM-DD in UTC, for remote push variant seeds. */
export function pushDayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

export function assertVariantCatalog(lang: MsgLang, keys: readonly MsgKey[]): void {
  for (const key of keys) {
    for (const suffix of [".v1", ".v2"] as const) {
      const k = `${key}${suffix}` as MsgKey;
      if (!hasRmdKey(lang, k)) throw new Error(`missing ${lang} ${k}`);
    }
  }
}

export const RMD_PUSH_VARIANT_KEYS = [
  "rmd.todayReady",
  "rmd.todayReadyBody",
  "rmd.firstReady",
  "rmd.firstReadyBody",
  "rmd.keepStreak",
  "rmd.streakOne",
  "rmd.streakMany",
  "rmd.missedOne",
  "rmd.missedBody",
  "rmd.ready",
  "rmd.comeback",
  "rmd.winback",
  "rmd.winbackBody",
  "rmd.firstWaiting",
  "rmd.firstWaitingBody",
  "rmd.commitTitle",
  "rmd.commitBody",
  "rmd.planTitle",
  "rmd.planTitleGym",
  "rmd.planBody",
  "rmd.trialEnds",
  "rmd.trialEndsBody",
  "rmd.rehab",
  "rmd.rehabBody",
  "rmd.seasonStart",
  "rmd.seasonStartBody",
  "rmd.seasonFinale",
  "rmd.seasonFinaleBody",
  "rmd.seasonEnding",
  "rmd.seasonEndingBody",
  "rmd.pro1",
  "rmd.pro1.body",
  "rmd.pro2",
  "rmd.pro2.body",
  "rmd.pro3",
  "rmd.pro3.body",
  "rmd.pro4",
  "rmd.pro4.body",
] as const satisfies readonly MsgKey[];
