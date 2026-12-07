"use client";

// The last resort, when the root layout itself fails: it replaces the whole document, so it brings its own <html>,
// <body> and styles, and Try again reloads the page, since there's no layout left to re-render into.
import "./globals.css";

import { SiteError } from "@/components/site/SiteError";
import { BRAND } from "@/lib/brand";

export default function GlobalError() {
  return (
    <html lang="en" data-theme="dark">
      <body className="min-h-dvh antialiased">
        <title>{BRAND.name}</title>
        <SiteError retry={() => location.reload()} />
      </body>
    </html>
  );
}
