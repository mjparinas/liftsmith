// Where a setting from the search index lives and how a pick opens it (settingsIndex.ts), shared by the search box on
// Settings and the desktop web app's search (DeskKeys.tsx), so both open the same page for the same setting.

import { can } from "@/lib/entitlements";
import { english, t } from "@/lib/i18n";
import { LABS } from "@/lib/labs";
import { SETTINGS_INDEX, type Place, type SettingRef } from "@/lib/settingsIndex";
import type { MessageKey } from "@/locales/en";

import { go } from "./router";

/** Where each place in the search index is, as the results line says it and as the pick opens it. */
export const PLACE_TITLE: Record<Place, MessageKey> = {
  training: "settings.g.training",
  workout: "settings.g.workout",
  reminders: "settings.g.reminders",
  look: "settings.g.look",
  body: "settings.g.body",
  data: "settings.g.data",
  labs: "lab.row",
  coach: "settings.title",
  plan: "train.title",
  account: "settings.title",
  gym: "settings.title",
  connections: "settings.title",
  trainer: "settings.title",
  injuries: "settings.g.training",
  feedback: "settings.g.help",
  community: "settings.g.help",
  help: "settings.g.help",
  pro: "settings.title",
};

export function openPlace(place: Place) {
  switch (place) {
    case "training":
    case "workout":
    case "reminders":
    case "look":
    case "body":
    case "data":
      return go("settings", place);
    case "labs":
      return can("labs") ? go("settings", "labs") : go("pro", "labs");
    case "coach":
      return go("settings", "coach");
    case "plan":
      return go("training");
    case "pro":
      return go("pro", "settings");
    case "account":
    case "gym":
    case "connections":
    case "trainer":
    case "injuries":
    case "feedback":
    case "community":
      return go(place);
    case "help":
      return go("settings");
  }
}

/** A key's words in the app's language, and in English too so an English word still finds it. */
export const settingWords = (key: MessageKey): string[] => {
  const here = t(key);
  const en = english(key);
  return typeof en === "string" && en !== here ? [here, en] : [here];
};

/** Every searchable setting: the index, and each lab by its name. */
export const allSettings = (): SettingRef[] => [
  ...SETTINGS_INDEX,
  ...LABS.map((l) => ({ key: `lab.${l.key}.title` as MessageKey, place: "labs" as const })),
];
