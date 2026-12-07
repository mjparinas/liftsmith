// The strength-standards snapshot Forge Score reads (GET /api/standards/medians/). The table is rebuilt each
// morning and holds only percentiles, so the app caches the last answer and keeps scoring offline. A missing
// or thin cell falls back to the catalogue inside strength(). Decision: docs/decisions/stats-and-recovery-map.md.
import { useEffect, useState } from "react";

import { canSend } from "./analytics";
import { isNative } from "./juice";
import { SITE_URL } from "./site";
import { isStandardLift, MIN_CELL, type LiveMedian, type Sex } from "./standardLifts";

const KEY = "liftsmith.standards";

export const standardsUrl = () => `${isNative() || typeof location === "undefined" ? SITE_URL : ""}/api/standards/medians/`;

/** Keeps only well-formed dense cells. An array (even empty) is a real answer; anything else is not. */
export function parseMedians(raw: unknown): LiveMedian[] | null {
  if (!Array.isArray(raw)) return null;
  const out: LiveMedian[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const c = row as Record<string, unknown>;
    if (!isStandardLift(c.lift) || (c.sex !== "male" && c.sex !== "female")) continue;
    const band = Number(c.band);
    const n = Number(c.n);
    const p50 = Number(c.p50);
    if (!Number.isInteger(band) || band === 0 || n < MIN_CELL || !(p50 > 0)) continue;
    out.push({ lift: c.lift, sex: c.sex as Sex, band, n, p50 });
  }
  return out;
}

let cells: LiveMedian[] | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** The last snapshot, from memory or the device. Null until one has been saved. */
export function currentMedians(): LiveMedian[] | null {
  if (!loaded) {
    loaded = true;
    const raw = storage()?.getItem(KEY);
    if (raw) {
      try {
        cells = parseMedians(JSON.parse(raw));
      } catch {
        cells = null;
      }
    }
  }
  return cells;
}

function remember(next: LiveMedian[]): boolean {
  const prev = JSON.stringify(cells);
  const body = JSON.stringify(next);
  cells = next;
  loaded = true;
  try {
    storage()?.setItem(KEY, body);
  } catch {
    // A full disk keeps the copy in memory for this launch.
  }
  if (body === prev) return false;
  for (const l of listeners) l();
  return true;
}

export function subscribeMedians(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** The cached cells, updating when a refresh lands. Null on the first paint and when no snapshot is stored. */
export function useLiveStandards(): LiveMedian[] | null {
  const [value, setValue] = useState<LiveMedian[] | null>(null);
  useEffect(() => {
    setValue(currentMedians());
    return subscribeMedians(() => setValue(currentMedians()));
  }, []);
  return value;
}

/** Fetches the medians once. Offline, or with no server, the last answer stays. Returns whether it changed. */
export async function refreshLiveStandards(get: typeof fetch = fetch): Promise<boolean> {
  if (!canSend()) return false;
  try {
    const r = await get(standardsUrl(), { cache: "no-store" });
    if (!r.ok) return false;
    const j = (await r.json()) as { cells?: unknown };
    const next = parseMedians(j.cells);
    return next !== null && remember(next);
  } catch {
    return false;
  }
}

let started = false;
/** Called once when the app starts. */
export function startLiveStandards() {
  if (started || typeof window === "undefined") return;
  started = true;
  const look = () => void refreshLiveStandards();
  look();
  window.addEventListener("online", look);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") look();
  });
}
