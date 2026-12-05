import { EXERCISE_BY_ID } from "./exercises";
import { t } from "./i18n";
import { isNative } from "./juice";
import { APP_PATH, SITE_URL } from "./site";
import type { AppEvent, Routine } from "./types";

// The lifter's routines and the exercises they've done lately, findable from the phone's own search
// (2026-12-05). iOS: Spotlight (Core Spotlight, SystemSearchPlugin in DelightPlugins.swift); a result opens
// the exercise's page or Programs. Android has no app-fed search of that kind any more, so the closest thing
// is the app icon's long-press menu: the newest routines and exercises become dynamic shortcuts next to Start
// workout, Log set and +30 s (SystemSearchPlugin.java). Both open the same link, which appLinks.ts turns into
// a screen. The web app has neither. The list stays on the phone and is emptied with the rest of the lifter's
// data (signing out, erasing the device).

export interface SearchItem {
  /** Stable per thing, so a rename replaces the old entry. */
  id: string;
  kind: "routine" | "exercise";
  title: string;
  /** What the result is, in the lifter's language: "Routine" or "Exercise". */
  subtitle: string;
  /** An app link (appLinks.ts answers /app/#/…). */
  url: string;
}

/** How many of each go out: Spotlight takes them all, Android shows the first few as shortcuts. */
export const SEARCH_ROUTINES = 12;
export const SEARCH_EXERCISES = 20;

const link = (hash: string) => `${SITE_URL}${APP_PATH}${hash}`;

/** Routines newest first (rehab programs included: they're the lifter's own), then exercises by when they were last done. */
export function searchItems(routines: readonly Routine[], events: readonly AppEvent[]): SearchItem[] {
  const items: SearchItem[] = [...routines]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, SEARCH_ROUTINES)
    .map((r) => ({
      id: `routine:${r.id}`,
      kind: "routine",
      title: r.name,
      subtitle: t("wdg.searchRoutine"),
      url: link("#/programs"),
    }));
  const seen = new Set<string>();
  for (let i = events.length - 1; i >= 0 && seen.size < SEARCH_EXERCISES; i--) {
    const e = events[i]!;
    if (e.type !== "set" || seen.has(e.exerciseId)) continue;
    const ex = EXERCISE_BY_ID.get(e.exerciseId);
    if (!ex) continue;
    seen.add(e.exerciseId);
    items.push({
      id: `exercise:${ex.id}`,
      kind: "exercise",
      title: ex.name,
      subtitle: t("wdg.searchExercise"),
      url: link(`#/exercise/${ex.id}`),
    });
  }
  return items;
}

type Plugin = { index?: (a: { items: SearchItem[] }) => Promise<unknown>; clear?: () => Promise<unknown> };
const plugin = (): Plugin | undefined =>
  typeof window !== "undefined"
    ? (window as unknown as { Capacitor?: { Plugins?: { SystemSearch?: Plugin } } }).Capacitor?.Plugins?.SystemSearch
    : undefined;

let last = "";

/** Sends the list to the phone when it changed. Returns whether it was sent. */
export async function pushSearch(items: SearchItem[]): Promise<boolean> {
  const p = plugin();
  if (!p?.index || !isNative()) return false;
  const json = JSON.stringify(items);
  if (json === last) return false;
  last = json;
  try {
    await p.index({ items });
    return true;
  } catch {
    last = "";
    return false;
  }
}

/** Takes the lifter's routines and exercises out of the phone's search and shortcuts (signing out, erasing the device). */
export async function clearSearch(): Promise<void> {
  last = "";
  try {
    if (isNative()) await plugin()?.clear?.();
  } catch {}
}

/** For tests. */
export function resetSearchCache() {
  last = "";
}
