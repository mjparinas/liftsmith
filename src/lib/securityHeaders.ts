// Security headers for every page and API route the website serves (server build only; the native shells
// load the static export from the device, where these don't apply). AGENTS.md "Security".
// The CSP here holds what can't break the app: no framing by other sites, no plugins, no <base> or form
// hijacking. The script policy is per page (each page's own inline script hashes), so scripts/csp.mjs adds it
// to the prerendered pages after the build as a <meta>; the browser enforces both.
import { SITE_URL } from "./site";

export const CSP = ["frame-ancestors 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join("; ");

export const SECURITY_HEADERS: { key: string; value: string }[] = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The web app uses the camera (rep counting), the microphone (coach voice messages), Web Bluetooth (heart rate) and
  // the position (Find gyms near you, and the /gyms/ map of the closest gyms), and nothing else from this list.
  {
    key: "Permissions-Policy",
    value: "camera=(self), bluetooth=(self), microphone=(self), geolocation=(self), payment=(), usb=(), browsing-topics=()",
  },
  { key: "Content-Security-Policy", value: CSP },
  // llms.txt v2: agents that never parse HTML still find the site overview (docs/decisions/public-pages-and-seo.md).
  { key: "Link", value: '</llms.txt>; rel="describedby"; type="text/markdown"' },
];

/**
 * Public share link pages and their images (/w/<id>/, docs/decisions/sharing.md): plain HTML with no scripts at
 * all, so they get a policy that allows none, instead of the per-page script hashes. Later header rules in
 * next.config.ts win, so this replaces the CSP above on those paths.
 */
export const SHARE_PAGE_CSP =
  "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

/**
 * A gym's "Report a problem" page (/gyms/<city>/<gym>/report/, src/server/gymReportPage.ts): the gym pages' policy,
 * except that its one form may post back to this site.
 */
export const REPORT_PAGE_CSP = SHARE_PAGE_CSP.replace("form-action 'none'", "form-action 'self'");

/**
 * A routine's print page (/routines/<slug>-<id>/print/, docs/decisions/printable-plans.md): the share pages' policy plus
 * one script of ours, the Print button (public/print.js), and the QR code's inline SVG.
 */
export const PRINT_PAGE_CSP = SHARE_PAGE_CSP.replace("default-src 'none';", "default-src 'none'; script-src 'self';");

/**
 * The website's /gyms/ page (src/server/gymsNear.ts): the gym pages' policy plus our own scripts (the map of the
 * closest gyms and Leaflet, both served from this site), Leaflet's sheet, and the gym API on this site.
 */
export const GYMS_INDEX_CSP =
  "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

/**
 * The free calculators other sites embed (/embed/<slug>/, src/lib/embeds.ts): the same policy, except that any site
 * may frame them, so X-Frame-Options is left off and frame-ancestors allows every https origin. They hold no account
 * state and no action worth tricking a click onto, so framing them is safe. next.config.ts keeps the rules above
 * off these paths.
 */
export const EMBED_CSP = ["frame-ancestors https: 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join("; ");
export const EMBED_HEADERS: { key: string; value: string }[] = [
  ...SECURITY_HEADERS.filter((h) => h.key !== "X-Frame-Options" && h.key !== "Content-Security-Policy"),
  { key: "Content-Security-Policy", value: EMBED_CSP },
];

/**
 * The website widgets an official gym puts on its own site (/embed/gym/<id>/…, src/server/gymWidgets.ts). Framed by any
 * site, http included (a small gym's site may not have moved to https, and nothing on these pages is worth tricking a
 * click onto), and by the phone apps' own pages for the owner's preview (Android's https://localhost, iOS's
 * capacitor://localhost). No scripts at all; images only from here (the gym's logo), named by full address too because a
 * sandboxed frame has no origin of its own to be 'self'.
 */
export const WIDGET_CSP = `default-src 'none'; img-src 'self' ${new URL(SITE_URL).origin}; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors http: https: capacitor://localhost 'self'`;

/** Every path except the embeds (path-to-regexp, as next.config.ts headers take it). */
export const NOT_EMBED = "/:path((?!embed/).*)";
