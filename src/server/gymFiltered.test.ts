import { beforeEach, describe, expect, it } from "vitest";

import { GET } from "@/app/api/gyms/page/route.api";
import { hasGymFeature } from "@/lib/gymFilters";
import { MSG_LANGS } from "@/lib/messageText";
import { GYM_FILTER_TEXT } from "@/locales/site/gymFilters";

import { query, resetDb, run } from "./db";
import { cityFilteredGyms, filteredGymSitemap } from "./gymFiltered";
import { forgetKeptLists, placesFromOsm, savePlaces, type OsmElement } from "./gymPlaces";
import { gymSitemap } from "./gymSitemap";

const CITY = "langley-bc";
let nextId = 1;

async function add(name: string, tags: Record<string, string> = {}, city = "Langley") {
  const id = nextId++;
  const el: OsmElement = {
    type: "node",
    id,
    lat: 49.1 + id / 1000,
    lon: -122.66,
    tags: { leisure: "fitness_centre", name, ...tags },
  };
  await savePlaces(placesFromOsm([el], { city, region: "BC", country: "CA" }));
}

const get = (path: string, lang = "en") => {
  const [, , city, gym, extra] = path.split("/");
  const u = new URL("https://www.getliftsmith.com/api/gyms/page/");
  if (city) u.searchParams.set("city", city);
  if (gym) u.searchParams.set("gym", gym);
  if (extra === "poster") u.searchParams.set("poster", "1");
  return GET(new Request(u, { headers: { "accept-language": lang } }));
};

beforeEach(async () => {
  await resetDb();
  forgetKeptLists();
  nextId = 1;
});

describe("filtered city gym pages", () => {
  it("counts only recorded confirmation", () => {
    expect(hasGymFeature("24-hour", { hours: "24/7", wheelchair: "" })).toBe(true);
    expect(hasGymFeature("24-hour", { hours: "Mo-Su 00:00-24:00", wheelchair: "" })).toBe(true);
    expect(hasGymFeature("24-hour", { hours: "Mo-Fr 00:00-24:00", wheelchair: "" })).toBe(false);
    expect(hasGymFeature("24-hour", { hours: "Mo-Su 00:00-24:00; PH off", wheelchair: "" })).toBe(false);
    expect(hasGymFeature("24-hour", { hours: "", wheelchair: "" })).toBe(false);
    expect(hasGymFeature("wheelchair-accessible", { hours: "", wheelchair: "yes" })).toBe(true);
    for (const wheelchair of ["", "limited", "no"]) {
      expect(hasGymFeature("wheelchair-accessible", { hours: "24/7", wheelchair })).toBe(false);
    }
  });

  it("returns 404 and no links or sitemap entries below three gyms", async () => {
    await add("Alpha Gym", { opening_hours: "24/7", wheelchair: "yes" });
    await add("Beta Gym", { opening_hours: "24/7", wheelchair: "yes" });
    await add("24 Hour Fitness Unknown");
    await add("Limited Gym", { opening_hours: "Mo-Fr 06:00-22:00", wheelchair: "limited" });
    await add("Bare Accessible Gym", { wheelchair: "yes" });
    await add("Hidden Gym", { opening_hours: "24/7", wheelchair: "yes" });
    await add("Club Pilates", { sport: "pilates", opening_hours: "24/7", wheelchair: "yes" });
    await run("UPDATE gym_places SET hidden = 1 WHERE slug = 'hidden-gym'");

    expect(await cityFilteredGyms(CITY)).toEqual([]);
    for (const f of ["24-hour", "wheelchair-accessible"]) {
      const res = await get(`/gyms/${CITY}/${f}/`);
      expect(res.status).toBe(404);
      expect(res.headers.get("X-Robots-Tag")).toBe("noindex");
    }
    const city = await (await get(`/gyms/${CITY}/`)).text();
    expect(city).not.toContain(`/gyms/${CITY}/24-hour/`);
    expect(city).not.toContain(`/gyms/${CITY}/wheelchair-accessible/`);
    expect(await filteredGymSitemap()).toEqual([]);
  });

  it("publishes, links and lists pages with three eligible gyms, in every language", async () => {
    await add("Alpha <Gym>", { opening_hours: "24/7", wheelchair: "yes", "addr:street": "Main Street" });
    await add("Beta Gym", { opening_hours: "Mo-Su 00:00-24:00", wheelchair: "yes" });
    await add("Gamma Gym", { opening_hours: "24/7", wheelchair: "yes" });
    await add("Day Gym", { opening_hours: "Mo-Fr 06:00-22:00", wheelchair: "no" });

    const city = await (await get(`/gyms/${CITY}/`)).text();
    expect(city).toContain(`href="/gyms/${CITY}/24-hour/"`);
    expect(city).toContain(`href="/gyms/${CITY}/wheelchair-accessible/"`);

    for (const lang of MSG_LANGS) {
      const res = await get(`/gyms/${CITY}/24-hour/`, lang);
      expect(res.status).toBe(200);
      expect(res.headers.get("Vary")).toBe("Accept-Language");
      expect(res.headers.get("Content-Security-Policy")).toBeTruthy();
      expect(res.headers.get("Cache-Control")).toContain("s-maxage=120");
      const html = await res.text();
      expect(html).toContain(`<html lang="${lang}"`);
      expect(html).toContain(`rel="canonical" href="https://www.getliftsmith.com/gyms/${CITY}/24-hour/"`);
      expect(html).toContain(GYM_FILTER_TEXT[lang].short24);
      expect(html).toContain("Alpha &#60;Gym&#62;");
      expect(html).not.toContain("Day Gym");
      expect(html).not.toMatch(/<script(?! type="application\/ld\+json")/);
      expect(html).not.toContain('content="noindex"');
      const ld = JSON.parse(/application\/ld\+json">(.*?)<\/script>/.exec(html)![1]!) as { mainEntity: { numberOfItems: number } }[];
      expect(ld[0]!.mainEntity.numberOfItems).toBe(3);
    }

    const wheel = await (await get(`/gyms/${CITY}/wheelchair-accessible/`)).text();
    expect(wheel).toContain("Wheelchair-accessible gyms in Langley, BC");
    expect(wheel).toContain(`href="/gyms/${CITY}/24-hour/"`);

    const index = await (await gymSitemap(null)).text();
    const parts = [...index.matchAll(/sitemap-gyms-(\d+)\.xml/g)].map((m) => m[1]!);
    const xml = (await Promise.all(parts.map(async (p) => (await gymSitemap(p)).text()))).join("");
    expect(xml).toContain(`/gyms/${CITY}/24-hour/`);
    expect(xml).toContain(`/gyms/${CITY}/wheelchair-accessible/`);
  });

  it("keeps existing gym addresses and gives the filtered page another one", async () => {
    await add("Alpha Gym", { opening_hours: "24/7", wheelchair: "yes" });
    await add("Beta Gym", { opening_hours: "24/7", wheelchair: "yes" });
    await add("Gamma Gym", { opening_hours: "24/7", wheelchair: "yes" });
    // A gym saved before these addresses were reserved.
    await run("UPDATE gym_places SET slug = '24-hour' WHERE slug = 'alpha-gym'");
    // An old address that still redirects.
    const [beta] = await query<{ id: string }>("SELECT id FROM gym_places WHERE slug = 'beta-gym'");
    await run("INSERT INTO gym_moves (old_city_slug, old_slug, place_id, at) VALUES (?, ?, ?, ?)", [
      CITY,
      "wheelchair-accessible",
      beta!.id,
      1,
    ]);

    const gym = await get(`/gyms/${CITY}/24-hour/`);
    expect(gym.status).toBe(200);
    expect(await gym.text()).toContain('<h1 id="gym-h"><span>Alpha Gym');
    const old = await get(`/gyms/${CITY}/wheelchair-accessible/`);
    expect(old.status).toBe(301);
    expect(old.headers.get("Location")).toBe(`/gyms/${CITY}/beta-gym/`);

    const filtered = await get(`/gyms/${CITY}/24-hour-gyms/`);
    expect(filtered.status).toBe(200);
    expect(await filtered.text()).toContain(`rel="canonical" href="https://www.getliftsmith.com/gyms/${CITY}/24-hour-gyms/"`);

    const city = await (await get(`/gyms/${CITY}/`)).text();
    expect(city).toContain(`href="/gyms/${CITY}/24-hour-gyms/"`);
    expect(city).toContain(`href="/gyms/${CITY}/wheelchair-accessible-gyms/"`);
    expect((await filteredGymSitemap()).map((e) => e.path).sort()).toEqual([
      `/gyms/${CITY}/24-hour-gyms/`,
      `/gyms/${CITY}/wheelchair-accessible-gyms/`,
    ]);
  });

  it("gives new gyms with a reserved name a different address", async () => {
    await add("24 Hour", { opening_hours: "24/7" });
    await add("Wheelchair Accessible", { wheelchair: "yes", website: "https://example.com" });
    const rows = await query<{ slug: string }>("SELECT slug FROM gym_places ORDER BY slug");
    expect(rows.map((r) => r.slug)).toEqual(["24-hour-2", "wheelchair-accessible-2"]);
  });
});
