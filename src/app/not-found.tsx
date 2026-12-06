// The website's 404 page (docs/decisions/public-pages-and-seo.md "The 404 page"): the site's own frame, the 3D lifter
// shrugging, a plain line and links to the most useful places. Static in both builds (404.html in the static export,
// a prerendered page on the server), so the script policy is hashed into it like any other page (scripts/csp.mjs).
import type { Metadata } from "next";

import { NotFoundView } from "@/components/site/NotFoundView";
import { SitePage } from "@/components/site/SiteChrome";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page isn't here. Find the free tools, programs, exercises and the app from this page.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <SitePage kind="notfound" sticky={false}>
      <NotFoundView />
    </SitePage>
  );
}
