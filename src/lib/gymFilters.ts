// Filtered city gym pages (docs/decisions/gyms.md "Filtered city gym pages", 2026-12-27). Only recorded data counts.
import { allDay, parseHours } from "./openingHours";

export const GYM_FILTERS = ["24-hour", "wheelchair-accessible"] as const;
export type GymFilter = (typeof GYM_FILTERS)[number];

/** A filtered page is published once a city has this many eligible gyms. */
export const GYM_FILTER_MIN = 3;

/** The usual address first; the second when an existing gym already has the first. */
export const GYM_FILTER_SLUGS: Record<GymFilter, readonly [string, string]> = {
  "24-hour": ["24-hour", "24-hour-gyms"],
  "wheelchair-accessible": ["wheelchair-accessible", "wheelchair-accessible-gyms"],
};

export const GYM_FILTER_RESERVED: readonly string[] = GYM_FILTERS.flatMap((f) => [...GYM_FILTER_SLUGS[f]]);

export const isGymFilterSlug = (slug: string): boolean => GYM_FILTER_RESERVED.includes(slug);

export function gymFilterOf(slug: string): GymFilter | null {
  return GYM_FILTERS.find((f) => (GYM_FILTER_SLUGS[f] as readonly string[]).includes(slug)) ?? null;
}

/** The first address no gym (or old gym address) in the city uses. */
export function gymFilterPath(citySlug: string, filter: GymFilter, taken: (slug: string) => boolean): string | null {
  const slug = GYM_FILTER_SLUGS[filter].find((x) => !taken(x));
  return slug ? `/gyms/${citySlug}/${slug}/` : null;
}

/** Whether the recorded hours or wheelchair field confirm the feature. */
export function hasGymFeature(filter: GymFilter, g: { hours: string; wheelchair: string }): boolean {
  if (filter === "wheelchair-accessible") return g.wheelchair === "yes" || g.wheelchair === "designated";
  const week = parseHours(g.hours);
  if (!week || !allDay(week)) return false;
  // parseHours skips holiday rules; a holiday with different hours means the gym isn't recorded as always open.
  return g.hours
    .split(";")
    .map((r) => r.trim())
    .filter((r) => /^(PH|SH)\b/i.test(r))
    .every((r) => /^(PH|SH)\s+0?0:00\s*-\s*24:00$/i.test(r));
}
