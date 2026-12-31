// The filtered city gym pages as plain HTML (docs/decisions/gyms.md "Filtered city gym pages").
import type { GymFilter } from "@/lib/gymFilters";
import type { MsgLang } from "@/lib/messageText";
import { SITE_URL } from "@/lib/site";
import { gymFilterText } from "@/locales/site/gymFilters";

import type { FilteredLink, FilteredList } from "./gymFiltered";
import { cityPath, crumbs, crumbsLd, fitDescription, GYM_STYLE, gymPath, metaTags, say } from "./gymPage";
import { esc, framePage, icon } from "./siteFrame";

const short = (lang: MsgLang, f: GymFilter) => gymFilterText(lang, f === "24-hour" ? "short24" : "shortWheel");

/** Links between a city's page and its filtered pages. */
export function filteredLinksHtml(links: readonly FilteredLink[], lang: MsgLang): string {
  if (!links.length) return "";
  const n = new Intl.NumberFormat(lang);
  return `<nav class="card gym-filters" aria-label="${esc(gymFilterText(lang, "browse"))}"><h2>${icon("gym", 16)}${esc(gymFilterText(lang, "browse"))}</h2><ul class="list">${links
    .map(
      (l) =>
        `<li><a href="${esc(l.path)}"><span class="li-name">${esc(short(lang, l.filter))}</span><span class="muted small">${esc(say(lang, "gp.cityCountN", { count: n.format(l.count) }))}</span></a></li>`,
    )
    .join("")}</ul></nav>`;
}

export function filteredCityHtml(citySlug: string, current: FilteredList, all: readonly FilteredList[], lang: MsgLang): string {
  const first = current.gyms[0]!;
  const city = [first.city, first.region].filter(Boolean).join(", ") || citySlug;
  const n = new Intl.NumberFormat(lang);
  const day = current.filter === "24-hour";
  const key = day ? "h24" : "wheel";
  const h1 = gymFilterText(lang, key, { city });
  const candidates = [`${h1} | Liftsmith`, h1, gymFilterText(lang, key, { city: first.city || city }), short(lang, current.filter)];
  const title = candidates.find((c) => c.length <= 60) ?? candidates[candidates.length - 1]!;
  const intro = gymFilterText(lang, day ? "intro24" : "introWheel", { city, count: n.format(current.gyms.length) });
  const names = new Intl.ListFormat(lang, { style: "long", type: "conjunction" }).format(current.gyms.slice(0, 3).map((g) => g.name));
  const note = gymFilterText(lang, day ? "note24" : "noteWheel");
  const desc = fitDescription([intro, gymFilterText(lang, "including", { names })]) || intro;
  const description = desc.length < 70 ? fitDescription([desc, note]) || desc : desc;
  const path = current.path;
  const trail: [string, string | null][] = [
    [say(lang, "gp.crumbs"), "/gyms/"],
    [city, cityPath(citySlug)],
    [short(lang, current.filter), null],
  ];
  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: h1,
    description: intro,
    url: `${SITE_URL}${path}`,
    inLanguage: lang,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: current.gyms.length,
      itemListElement: current.gyms.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "ExerciseGym",
          name: g.name,
          url: `${SITE_URL}${gymPath(g)}`,
          address: {
            "@type": "PostalAddress",
            ...(g.address ? { streetAddress: g.address } : {}),
            addressLocality: g.city,
            ...(g.region ? { addressRegion: g.region } : {}),
            ...(g.country ? { addressCountry: g.country } : {}),
          },
          ...(day ? { openingHours: "Mo-Su 00:00-24:00" } : {}),
          ...(!day
            ? {
                amenityFeature: {
                  "@type": "LocationFeatureSpecification",
                  name: say(lang, "gp.wheelchair.yes"),
                  value: true,
                },
              }
            : {}),
        },
      })),
    },
  };
  const feature = day ? say(lang, "gp.allDay") : say(lang, "gp.wheelchair.yes");
  const items = current.gyms
    .map((g) => {
      const sub = [g.address, feature].filter(Boolean).join(" · ");
      const official = g.official
        ? `<span class="tick" title="${esc(say(lang, "gp.official"))}">${icon("verified", 20)}<span class="sr">${esc(say(lang, "gp.official"))}</span></span>`
        : "";
      return `<li><a href="${esc(gymPath(g))}"><span class="li-name">${esc(g.name)}${official}</span><span class="muted small">${esc(sub)}</span></a></li>`;
    })
    .join("");
  const others = all.filter((l) => l.filter !== current.filter).map((l) => ({ filter: l.filter, path: l.path, count: l.gyms.length }));
  const credit = current.gyms.some((g) => g.source === "osm") ? `<p class="credit">${esc(say(lang, "gp.osm"))}</p>` : "";
  const body = `<main id="main" class="wrap page narrow">${crumbs(lang, trail)}
<header class="head"><p class="kicker">${esc(say(lang, "gp.cityKicker"))}</p><h1>${esc(h1)}</h1><p class="muted">${esc(intro)}</p></header>
<section class="card" aria-labelledby="filtered-h"><h2 id="filtered-h">${icon("gym", 16)}${esc(gymFilterText(lang, "list"))}</h2><ul class="list">${items}</ul></section>
<p class="muted small" style="margin:16px 0">${esc(note)}</p>
${filteredLinksHtml(others, lang)}${credit}</main>`;
  return framePage(lang, title, metaTags(title, description, path, [ld, crumbsLd(trail, path)]), body, GYM_STYLE, "gym");
}
