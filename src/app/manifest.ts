import type { MetadataRoute } from "next";

import { BRAND } from "@/lib/brand";

export const dynamic = "force-static";

/** Real app screens under public/screens/ (docs/decisions/desktop-layout.md "The installed web app"). */
const SHOTS = ["today", "workout", "rest", "recovery", "progress", "done"] as const;

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app/",
    name: BRAND.name,
    short_name: BRAND.name,
    description: BRAND.tagline,
    start_url: "/app/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    background_color: "#0a0d12",
    theme_color: "#0a0d12",
    categories: ["health", "fitness", "sports"],
    // Prefer an already-open window when the installed app is launched again.
    launch_handler: { client_mode: ["focus-existing", "auto"] },
    // Drawn by scripts/make-icons.mjs. PNGs for installers that skip SVG; the maskable one keeps the
    // mark inside the 40% safe circle for Android's shaped icons. icon-badge.png is the monochrome
    // status-bar badge for the workout notification (sessionNotify.ts).
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon-mono.svg", sizes: "any", type: "image/svg+xml", purpose: "monochrome" },
      { src: "/icon-badge.png", sizes: "96x96", type: "image/png", purpose: "monochrome" },
    ],
    screenshots: [
      ...SHOTS.map((id) => ({
        src: `/screens/${id}-540.webp`,
        type: "image/webp",
        sizes: "540x1169",
        form_factor: "narrow" as const,
        label: id,
      })),
      ...SHOTS.map((id) => ({
        src: `/screens/${id}.webp`,
        type: "image/webp",
        sizes: "780x1688",
        form_factor: "wide" as const,
        label: id,
      })),
    ],
    // Long-press the installed app's icon. The same actions as the native shortcuts (src/lib/shortcuts.ts).
    shortcuts: [
      {
        name: "Start workout",
        short_name: "Start",
        url: "/app/?do=start",
        icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
      { name: "Log set", short_name: "Log set", url: "/app/?do=log", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] },
      {
        name: "Liftsmith Coach",
        short_name: "Coach",
        url: "/app/?do=coach",
        icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
    ],
  };
}
