import type { LocalToolSlug } from "../types";

type GuideSection = readonly [heading: string, paragraph: string, source?: { href: string; label: string }];
export type ToolGuide = readonly [GuideSection, GuideSection];
export type ToolGuides = Record<LocalToolSlug, ToolGuide>;
