// The website's 404 page (docs/decisions/public-pages-and-seo.md "The 404 page"): the site's own frame, the 3D lifter
// shrugging, a plain line, the closest real page to the mistyped address, and links to the most useful places. Static in
// both builds (404.html in the static export, a prerendered page on the server), so the script policy is hashed into it
// like any other page (scripts/csp.mjs).
import type { Metadata } from "next";

import { muscleParams } from "@/components/site/MuscleView";
import { NotFoundView } from "@/components/site/NotFoundView";
import { SitePage } from "@/components/site/SiteChrome";
import { packPages, type PackedPages } from "@/lib/closestPage";
import { PROGRAMS } from "@/lib/programs";
import {
  articlesOf,
  EQUIPMENT_NAME,
  equipmentSlug,
  equipmentWithPages,
  MUSCLE_NAME,
  muscleSlug,
  SITE_EXERCISES,
  TOOL_PAGES,
} from "@/lib/seo";
import { THIRTY_CHALLENGES } from "@/lib/thirtyDay";
import { MUSCLES } from "@/lib/types";
import { thirtyWords } from "@/locales/site/fromApp";
import { LOCAL_TOOL_PATHS } from "@/locales/site/tools/types";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page isn't here. Find the free tools, programs, exercises and the app from this page.",
  robots: { index: false, follow: true },
};

const section = (slug: string, name: string) => ({ slug, name });
const toolSlug = (path: string) => path.split("/")[2] ?? "";

/** Every page worth suggesting, packed small: it rides in the page for the browser to match against. */
function pages(): PackedPages {
  const tools = TOOL_PAGES.map((t) => ({ slug: toolSlug(t.path), name: t.name, local: LOCAL_TOOL_PATHS.includes(t.path) }));
  const muscleSlugs = new Set(muscleParams().map((p) => p.muscle));
  const muscles = MUSCLES.filter((m) => muscleSlugs.has(muscleSlug(m))).map((m) => ({ slug: muscleSlug(m), name: MUSCLE_NAME[m] }));
  return [
    packPages(
      "/",
      [
        section("challenges", "30-day challenges"),
        section("coaches", "For coaches"),
        section("features", "Features"),
        section("muscles", "Muscles"),
        section("plans", "Plans"),
        section("pricing", "Pricing"),
        section("programs", "Programs"),
      ],
      true,
    ),
    packPages("/", [
      section("tools", "Free tools"),
      section("exercises", "Exercises"),
      section("equipment", "Equipment"),
      section("guides", "Guides"),
      section("blog", "Blog"),
      section("whats-new", "What's new"),
      section("about", "About"),
      section("help", "Help"),
      section("status", "Status"),
      section("gyms", "Gyms"),
      section("trainers", "Trainers"),
      section("community", "Community"),
      section("contact", "Contact"),
      section("privacy", "Privacy"),
      section("terms", "Terms"),
    ]),
    packPages(
      "/tools/",
      tools.filter((t) => t.local),
      true,
    ),
    packPages(
      "/tools/",
      tools.filter((t) => !t.local),
    ),
    packPages(
      "/programs/",
      PROGRAMS.map((p) => ({ slug: p.id, name: p.name })),
      true,
    ),
    packPages(
      "/challenges/",
      THIRTY_CHALLENGES.map((c) => ({ slug: c.slug, name: thirtyWords("en", c.id).name })),
      true,
    ),
    packPages(
      "/exercises/",
      SITE_EXERCISES.map((e) => ({ slug: e.id, name: e.name })),
    ),
    packPages("/muscles/", muscles, true),
    packPages(
      "/equipment/",
      equipmentWithPages().map((eq) => ({ slug: equipmentSlug(eq), name: EQUIPMENT_NAME[eq] })),
    ),
    packPages(
      "/guides/",
      articlesOf("guide").map((a) => ({ slug: a.slug, name: a.title })),
    ),
  ];
}

export default function NotFound() {
  return (
    <SitePage kind="notfound" sticky={false}>
      <NotFoundView pages={pages()} />
    </SitePage>
  );
}
