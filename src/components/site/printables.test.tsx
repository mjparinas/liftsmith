// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ARTICLES } from "@/content/articles";
import { printablePath, PRINTABLES, PRINTABLES_PATH } from "@/content/printables";
import { ogFile } from "@/lib/ogImages";
import { articlePath, siteRoutes } from "@/lib/seo";

import { CoachesView } from "./CoachesView";
import { printableMeta, PrintablesHub, PrintableView } from "./PrintablesView";
import { ProgramsIndexView } from "./ProgramView";

const norm = (href: string) => (href.endsWith("/") ? href : `${href}/`);
const links = () => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete (window as Window & { liftsmithFitSheet?: () => number }).liftsmithFitSheet;
});

describe("printable blank templates", () => {
  it("lists every template on the hub and in the sitemap with an existing preview card", () => {
    const paths = new Set(siteRoutes().map((r) => r.path));
    render(<PrintablesHub />);
    const hrefs = links().map(norm);
    expect(paths.has(PRINTABLES_PATH)).toBe(true);
    expect(PRINTABLES.length).toBeGreaterThanOrEqual(5);
    for (const p of PRINTABLES) {
      const path = printablePath(p.slug);
      expect(hrefs, path).toContain(path);
      expect(paths.has(path), path).toBe(true);
      expect(existsSync(`public/og/${ogFile(path)}`), path).toBe(true);
      expect(p.title.length, p.title).toBeLessThanOrEqual(60);
      expect(p.description.length, p.description).toBeGreaterThanOrEqual(70);
      expect(p.description.length, p.description).toBeLessThanOrEqual(160);
      expect(printableMeta(p.slug).alternates?.canonical).toBe(path);
    }
  });

  it.each(PRINTABLES.map((p) => [p.slug, p] as const))("renders %s with a printable sheet and valid links", (slug, p) => {
    const paths = new Set(siteRoutes().map((r) => r.path));
    render(<PrintableView slug={slug} />);
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual([p.title]);
    const sheet = document.querySelector(".pt-sheet")!;
    expect(sheet).toBeTruthy();
    expect(sheet.textContent).toContain(`www.getliftsmith.com${printablePath(slug)}`);
    expect(sheet.querySelector("svg.ps-qr")?.getAttribute("aria-label")).toBeTruthy();
    for (const table of sheet.querySelectorAll("table")) {
      const cols = table.querySelectorAll("thead th").length;
      for (const row of table.querySelectorAll("tbody tr")) {
        const cells = row.children.length;
        // Rows grouped under a day: only the first row holds the day's cell.
        expect([cols, cols - 1]).toContain(cells);
      }
    }
    if (slug === "30-day-workout-tracker") expect(sheet.querySelectorAll(".pt-days li")).toHaveLength(30);
    const main = document.querySelector("main")!;
    for (const a of main.querySelectorAll("a[href^='/']")) {
      const href = a.getAttribute("href")!;
      if (href.startsWith("/app")) continue;
      expect(paths.has(norm(href.split("#")[0]!)), href).toBe(true);
    }
  });

  it("prints through the shared print script", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<PrintableView slug="weekly-workout-log" />);
    expect(document.querySelector('script[src="/print.js"]')).toBeTruthy();
    window.eval(readFileSync("public/print.js", "utf8"));
    fireEvent.click(screen.getByRole("button", { name: "Print or save as PDF" }));
    expect(print).toHaveBeenCalledTimes(1);
  });

  it("is linked from programs, coaches and relevant blog posts", () => {
    render(<ProgramsIndexView lang="en" />);
    expect(links().map(norm)).toContain(PRINTABLES_PATH);
    cleanup();
    render(<CoachesView lang="en" />);
    expect(links().map(norm)).toContain(printablePath("personal-trainer-client-check-in"));
    cleanup();
    render(<ProgramsIndexView lang="es" />);
    expect(document.body.textContent).toContain("en inglés");
    const posts = ARTICLES.filter((a) => JSON.stringify(a.body).includes("](/printables/"));
    expect(posts.map(articlePath)).toEqual(
      expect.arrayContaining(["/blog/printable-workout-plans/", "/blog/how-to-take-body-measurements/", "/blog/client-check-in-forms/"]),
    );
  });
});
