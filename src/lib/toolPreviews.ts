// Real UI preview thumbnails for every public tool on /tools/ (public/tool-previews/<slug>.webp, 800×500 WebP),
// photographed from each live calculator by scripts/tool-previews.mjs. toolPreviews.test.ts fails when a tool in
// TOOL_PAGES has no preview file on disk.
export const TOOL_PREVIEW_SIZE = { width: 800, height: 500 } as const;

/** "/tools/plate-calculator/" or "plate-calculator" → "plate-calculator". */
export function toolSlug(pathOrSlug: string): string {
  const parts = pathOrSlug.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? pathOrSlug;
}

/** Public URL for a tool's preview thumbnail on /tools/. */
export const toolPreviewSrc = (pathOrSlug: string): string => `/tool-previews/${toolSlug(pathOrSlug)}.webp`;
