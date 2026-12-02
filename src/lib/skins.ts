import { DEMO_SKIN_PRESETS, type DemoSkin, type DemoSkinPreset } from "@/components/demo/colours";
import type { MessageKey } from "@/locales/en";

import { achName, TIER_LABEL, type Tier } from "./achievements";
import { t } from "./i18n";
import { hasBadge, type UnlockContext } from "./themes";

// Lifter skins for the 3D exercise figure (Melvin, 2026-12-01): Classic cyan and Hybrid flesh are
// open to everyone from day one; eleven more skins unlock through achievement badges, derived from
// events and never stored (like themes.ts).

export type LifterSkinId =
  | "holo"
  | "hybrid"
  | "holo-magenta"
  | "holo-lime"
  | "holo-gold"
  | "holo-violet"
  | "holo-sunset"
  | "hybrid-candy"
  | "hybrid-mint"
  | "holo-matrix"
  | "holo-plasma"
  | "hybrid-glass"
  | "hybrid-watercolor";

export interface LifterSkin {
  id: LifterSkinId;
  /** In the app's language (`skin.<id>` in src/locales/text/skin.ts). */
  readonly name: string;
  /** How it's earned, shown on the tile: "Yours from day one" or the badge that unlocks it. */
  readonly how: string;
  /** The badge that unlocks it: an achievement and one of its tiers. */
  badge?: { id: string; tier: Tier };
  /** True for skins open from day one. */
  starter?: true;
  /** Surface family and palette from DEMO_SKIN_PRESETS. */
  preset: DemoSkinPreset;
}

const DATA: Omit<LifterSkin, "name" | "how" | "preset">[] = [
  { id: "holo", starter: true },
  { id: "hybrid", starter: true },
  { id: "holo-magenta", badge: { id: "exercises", tier: "bronze" } },
  { id: "holo-lime", badge: { id: "sets", tier: "bronze" } },
  { id: "holo-gold", badge: { id: "prs", tier: "gold" } },
  { id: "holo-violet", badge: { id: "muscles", tier: "silver" } },
  { id: "holo-sunset", badge: { id: "hours", tier: "bronze" } },
  { id: "hybrid-candy", badge: { id: "pr-day", tier: "bronze" } },
  { id: "hybrid-mint", badge: { id: "easy-days", tier: "bronze" } },
  { id: "holo-matrix", badge: { id: "on-target", tier: "silver" } },
  { id: "holo-plasma", badge: { id: "push-days", tier: "silver" } },
  { id: "hybrid-glass", badge: { id: "reps", tier: "silver" } },
  { id: "hybrid-watercolor", badge: { id: "workouts", tier: "gold" } },
];

export const LIFTER_SKINS: LifterSkin[] = DATA.map((d) => ({
  ...d,
  preset: DEMO_SKIN_PRESETS[d.id],
  get name() {
    return t(`skin.${d.id}` as MessageKey);
  },
  get how() {
    return d.badge ? t("theme.badge", { badge: achName(d.badge.id), tier: TIER_LABEL[d.badge.tier] }) : t("theme.midnight.how");
  },
}));

export const SKIN_BY_ID = new Map<string, LifterSkin>(LIFTER_SKINS.map((s) => [s.id, s]));

export function skinUnlocked(skin: LifterSkin, c: UnlockContext): boolean {
  return !!skin.starter || (skin.badge !== undefined && hasBadge(c, skin.badge.id, skin.badge.tier));
}

/** Skins a badge unlocks, for the badge's row on Awards. */
export function skinsForBadge(id: string): { tier: Tier; skin: LifterSkin }[] {
  return LIFTER_SKINS.filter((s) => s.badge?.id === id).map((s) => ({ tier: s.badge!.tier, skin: s }));
}

/** The default lifter skin when none is picked or a saved skin is locked (PR #760: classic hybrid flesh). */
export const DEFAULT_SKIN: LifterSkinId = "hybrid";

/** The skin to draw: the picked one if it's unlocked, otherwise Hybrid flesh (`hybrid`). */
export function activeSkin(picked: string | undefined, c: UnlockContext): LifterSkin {
  const s = picked ? SKIN_BY_ID.get(picked) : undefined;
  return s && skinUnlocked(s, c) ? s : SKIN_BY_ID.get(DEFAULT_SKIN)!;
}

/** Skins earned since the lifter last looked, for the "new lifter skin unlocked" moment on Today. */
export function newlyUnlockedSkins(seen: readonly string[], c: UnlockContext): LifterSkin[] {
  return LIFTER_SKINS.filter((s) => !s.starter && skinUnlocked(s, c) && !seen.includes(s.id));
}

export type { DemoSkin };
