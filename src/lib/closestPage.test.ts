import { describe, expect, it } from "vitest";

import { closestPage, packPages, unpackPages } from "./closestPage";
import { EQUIPMENT_NAME, equipmentSlug, equipmentWithPages, SITE_EXERCISES, TOOL_PAGES } from "./seo";

const pages = unpackPages([
  packPages("/", [
    { slug: "tools", name: "Free tools" },
    { slug: "exercises", name: "Exercises" },
    { slug: "programs", name: "Programs" },
  ]),
  packPages(
    "/tools/",
    TOOL_PAGES.map((t) => ({ slug: t.path.split("/")[2]!, name: t.name })),
  ),
  packPages(
    "/exercises/",
    SITE_EXERCISES.map((e) => ({ slug: e.id, name: e.name })),
  ),
  packPages(
    "/equipment/",
    equipmentWithPages().map((eq) => ({ slug: equipmentSlug(eq), name: EQUIPMENT_NAME[eq] })),
  ),
]);

const near = (path: string) => closestPage(path, pages)?.path;

describe("the 404 page's closest page", () => {
  it("packs names only when they differ from the slug, and unpacks them with their paths", () => {
    const packed = packPages("/exercises/", [
      { slug: "bench-press", name: "Bench press" },
      { slug: "db-rdl", name: "Dumbbell Romanian deadlift" },
    ]);
    expect(packed).toEqual(["/exercises/", "bench-press;db-rdl|Dumbbell Romanian deadlift"]);
    expect(unpackPages([packed, packPages("/", [{ slug: "pricing", name: "Pricing" }], true)])).toEqual([
      { path: "/exercises/bench-press/", name: "Bench press" },
      { path: "/exercises/db-rdl/", name: "Dumbbell Romanian deadlift" },
      { path: "/pricing/", name: "Pricing", local: true },
    ]);
  });

  it("finds the page a typo or a short form meant", () => {
    expect(near("/exercise/bench")).toBe("/exercises/bench-press/");
    expect(near("/exercises/benchpress/")).toBe("/exercises/bench-press/");
    expect(near("/tools/one-rep-max")).toBe("/tools/one-rep-max-calculator/");
    expect(near("/tool/plate-calc/")).toBe("/tools/plate-calculator/");
    expect(near("/exercize/")).toBe("/exercises/");
    expect(near("/de/exercise/bench/")).toBe("/exercises/bench-press/");
  });

  it("suggests nothing when nothing is close", () => {
    expect(near("/wp-login.php")).toBeUndefined();
    expect(near("/xq/")).toBeUndefined();
    expect(near("/")).toBeUndefined();
    expect(near("/blog/2019/03/an-old-post-about-something")).toBeUndefined();
  });
});
