// Filtered city gym pages: /gyms/<city>/24-hour/ and /gyms/<city>/wheelchair-accessible/
// (docs/decisions/gyms.md "Filtered city gym pages"). Reads only indexed rows; the sitemap's list is kept 15 minutes.
import { GYM_FILTER_MIN, GYM_FILTER_RESERVED, GYM_FILTERS, gymFilterPath, hasGymFeature, type GymFilter } from "@/lib/gymFilters";

import { query, type Row } from "./db";
import { INDEXABLE_SQL, keptList, type Place } from "./gymPlaces";

const str = (x: unknown) => (typeof x === "string" ? x : "");
const num = (x: unknown) => (typeof x === "number" ? x : Number(x ?? 0));

/** The same condition as the partial index gym_places_filtered (db.ts LATE_SCHEMA). */
export const FILTER_CANDIDATES_SQL =
  "hidden = 0 AND kind = 'gym' AND (wheelchair IN ('yes', 'designated') OR instr(hours, '24/7') > 0 OR instr(hours, '24:00') > 0)";

const RESERVED_SQL = GYM_FILTER_RESERVED.map((x) => `'${x}'`).join(", ");

export const FILTER_CITY_SQL = `SELECT id, city_slug, slug, name, address, city, region, country, hours, wheelchair, phone, source,
  claimed_by <> '' AS official, lifters, updated_at
  FROM gym_places WHERE city_slug = ? AND ${FILTER_CANDIDATES_SQL} AND pending = 0 AND ${INDEXABLE_SQL}`;

export const FILTER_ALL_SQL = `SELECT city_slug, hours, wheelchair, updated_at
  FROM gym_places WHERE ${FILTER_CANDIDATES_SQL} AND pending = 0 AND ${INDEXABLE_SQL}`;

/** Addresses already used by a gym (hidden and merged ones too) or by an old address that redirects. */
export const FILTER_TAKEN_CITY_SQL = `SELECT city_slug, slug FROM gym_places WHERE city_slug = ? AND slug IN (${RESERVED_SQL})
  UNION ALL
  SELECT old_city_slug AS city_slug, old_slug AS slug FROM gym_moves WHERE old_city_slug = ? AND old_slug IN (${RESERVED_SQL})`;

export const FILTER_TAKEN_ALL_SQL = `SELECT city_slug, slug FROM gym_places WHERE slug IN (${RESERVED_SQL})
  UNION ALL
  SELECT old_city_slug AS city_slug, old_slug AS slug FROM gym_moves WHERE old_slug IN (${RESERVED_SQL})`;

export interface FilteredGym {
  id: string;
  citySlug: string;
  slug: string;
  name: string;
  address: string;
  city: string;
  region: string;
  country: string;
  hours: string;
  wheelchair: string;
  phone: string;
  source: string;
  official: boolean;
  lifters: number;
  updatedAt: number;
}

export interface FilteredList {
  filter: GymFilter;
  path: string;
  gyms: FilteredGym[];
}

const validCity = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9-]{1,90}$/.test(x);

function takenSet(rows: Row[]): Set<string> {
  return new Set(rows.map((r) => `${str(r.city_slug)}/${str(r.slug)}`));
}

function toGym(r: Row): FilteredGym {
  const address = str(r.address);
  return {
    id: str(r.id),
    citySlug: str(r.city_slug),
    slug: str(r.slug),
    name: str(r.name),
    address: /^[^\s]{1,12}-$/.test(address.trim()) ? "" : address,
    city: str(r.city),
    region: str(r.region),
    country: str(r.country),
    hours: str(r.hours),
    wheelchair: str(r.wheelchair),
    phone: str(r.phone),
    source: str(r.source),
    official: num(r.official) === 1,
    lifters: num(r.lifters),
    updatedAt: num(r.updated_at),
  };
}

/** Every filtered page this city publishes, with its gyms: official first, then the most lifters, then by name. */
export async function cityFilteredGyms(citySlug: unknown): Promise<FilteredList[]> {
  if (!validCity(citySlug)) return [];
  const rows = await query(FILTER_CITY_SQL, [citySlug]);
  const gyms = rows
    .map(toGym)
    .sort((a, b) => Number(b.official) - Number(a.official) || b.lifters - a.lifters || a.name.localeCompare(b.name));
  const lists = GYM_FILTERS.map((filter) => ({ filter, gyms: gyms.filter((g) => hasGymFeature(filter, g)) })).filter(
    (l) => l.gyms.length >= GYM_FILTER_MIN,
  );
  if (!lists.length) return [];
  const taken = takenSet(await query(FILTER_TAKEN_CITY_SQL, [citySlug, citySlug]));
  return lists.flatMap((l) => {
    const path = gymFilterPath(citySlug, l.filter, (slug) => taken.has(`${citySlug}/${slug}`));
    return path ? [{ ...l, path }] : [];
  });
}

export interface FilteredLink {
  filter: GymFilter;
  path: string;
  count: number;
}

/**
 * The links a city page shows. The city page has already read its gyms, so this reads only which addresses are taken,
 * and only when the city has enough gyms for a filtered page.
 */
export async function cityFilteredLinks(citySlug: string, places: readonly Place[]): Promise<FilteredLink[]> {
  if (!validCity(citySlug)) return [];
  const candidates = GYM_FILTERS.map((filter) => ({
    filter,
    count: places.filter((p) => p.filterEligible && hasGymFeature(filter, p)).length,
  })).filter((l) => l.count >= GYM_FILTER_MIN);
  if (!candidates.length) return [];
  // A city larger than the city page's list: read the filtered list itself so the links match the pages.
  if (places.length >= 2000) {
    return (await cityFilteredGyms(citySlug)).map((l) => ({ filter: l.filter, path: l.path, count: l.gyms.length }));
  }
  const taken = takenSet(await query(FILTER_TAKEN_CITY_SQL, [citySlug, citySlug]));
  return candidates.flatMap((l) => {
    const path = gymFilterPath(citySlug, l.filter, (slug) => taken.has(`${citySlug}/${slug}`));
    return path ? [{ ...l, path }] : [];
  });
}

/** Every published filtered page, for the gym sitemap. */
export async function filteredGymSitemap(): Promise<{ path: string; lastModified: number }[]> {
  const rows = await query(FILTER_ALL_SQL);
  const groups = new Map<string, { city: string; filter: GymFilter; count: number; at: number }>();
  for (const r of rows) {
    const city = str(r.city_slug);
    if (!validCity(city)) continue;
    const g = { hours: str(r.hours), wheelchair: str(r.wheelchair) };
    for (const filter of GYM_FILTERS) {
      if (!hasGymFeature(filter, g)) continue;
      const key = `${city}/${filter}`;
      const group = groups.get(key) ?? { city, filter, count: 0, at: 0 };
      group.count++;
      group.at = Math.max(group.at, num(r.updated_at));
      groups.set(key, group);
    }
  }
  const published = [...groups.values()].filter((g) => g.count >= GYM_FILTER_MIN);
  if (!published.length) return [];
  const taken = takenSet(await query(FILTER_TAKEN_ALL_SQL));
  return published
    .sort((a, b) => a.city.localeCompare(b.city) || a.filter.localeCompare(b.filter))
    .flatMap((g) => {
      const path = gymFilterPath(g.city, g.filter, (slug) => taken.has(`${g.city}/${slug}`));
      return path ? [{ path, lastModified: g.at }] : [];
    });
}

export const keptFilteredGymSitemap = () => keptList("sitemap-filtered-gyms", filteredGymSitemap);
