// Worked examples under each public tool (docs/decisions/public-pages-and-seo.md "Translated tools").
import type { SiteLang } from "@/lib/siteLang";
import type { GuideLang } from "@/locales/site/exercise";
import { LOCAL_TOOL_SLUGS, type LocalToolSlug } from "@/locales/site/tools/types";

import { DE_GUIDES } from "./de";
import { EN_GUIDES } from "./en";
import { ES_GUIDES } from "./es";
import { FR_GUIDES } from "./fr";
import { IT_GUIDES } from "./it";
import { JA_GUIDES } from "./ja";
import { KO_GUIDES } from "./ko";
import { PL_GUIDES } from "./pl";
import { PT_GUIDES } from "./pt";
import { TR_GUIDES } from "./tr";
import type { ToolGuide, ToolGuides } from "./types";

export type { ToolGuide, ToolGuides } from "./types";

const LOCAL_SET = new Set<string>(LOCAL_TOOL_SLUGS);

const LOCAL: Record<GuideLang, ToolGuides> = {
  es: ES_GUIDES,
  fr: FR_GUIDES,
  de: DE_GUIDES,
  it: IT_GUIDES,
  ja: JA_GUIDES,
  pt: PT_GUIDES,
  ko: KO_GUIDES,
  pl: PL_GUIDES,
  tr: TR_GUIDES,
};

export function toolGuide(lang: SiteLang, slug: string): ToolGuide | undefined {
  if (!LOCAL_SET.has(slug)) return undefined;
  if (lang === "en") return EN_GUIDES[slug as LocalToolSlug];
  return LOCAL[lang as GuideLang]?.[slug as LocalToolSlug];
}
