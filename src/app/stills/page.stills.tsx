// Build-only page for scripts/og-images.mjs: it draws the 3D figure for any exercise and hands the script the
// list of preview cards. The `.stills.tsx` extension keeps it out of every normal build (next.config.ts adds
// that extension only when STILLS=1), so it never ships.
import { StillsHarness } from "@/components/site/StillsHarness";
import { ARTICLES } from "@/content/articles";
import { articleFigureIds } from "@/lib/articleImages";
import { ogCards } from "@/lib/ogImages";
import { STRETCHES } from "@/lib/stretches";
import { STRETCH_STILLS } from "@/lib/stretchLibrary";

export default function Stills() {
  return (
    <StillsHarness
      cards={ogCards()}
      figures={articleFigureIds(ARTICLES)}
      stretches={STRETCHES.filter((s) => !STRETCH_STILLS[s.id]).map((s) => `stretch:${s.id}`)}
    />
  );
}
