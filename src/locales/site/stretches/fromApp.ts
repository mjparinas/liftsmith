// The app's stretching and warm-up words, for the public website. Server only: pages pass the few lines they need to
// client components as props.
import type { Message } from "@/lib/i18n";
import type { SiteLang } from "@/lib/siteLang";
import * as phase from "@/locales/text/phase";
import * as str from "@/locales/text/str";
import * as warm from "@/locales/text/warm";

type Catalogue = { en: Record<string, Message> } & Partial<Record<SiteLang, Partial<Record<string, Message>>>>;

/** One line of the app's own catalogues in a language (English where a line is missing). */
export function appLine(lang: SiteLang, key: string): string {
  const cat: Catalogue = key.startsWith("warm.") ? warm : str;
  const m = cat[lang]?.[key] ?? cat.en[key];
  return typeof m === "string" ? m : (m?.other ?? "");
}

/** A demo phase's name in the page's language, when the app has a translation for it. */
export function stretchPhase(lang: SiteLang, key: string): string | undefined {
  const m = (phase as unknown as Catalogue)[lang]?.[key];
  return typeof m === "string" ? m : undefined;
}
