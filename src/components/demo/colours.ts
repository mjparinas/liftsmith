// Hologram colours (from the approved prototype). The demo is always on a dark stage.
export const DEMO_COLOURS = {
  holo: "#5cc8ff",
  ember: "#ff5b3a",
  bone: "#f3e6d3",
  steel: "#d4e0ea",
  /** Ab-wheel tire: warm red so it reads on the dark stage (black disappeared into the floor). */
  wheel: "#e23b3b",
  /** Medicine ball: bright blue so every ball move reads clearly (Melvin, 2026-12-01). */
  ball: "#2f6fdb",
  /** Kettlebell: purple fill so every KB move reads clearly (Melvin, 2026-12-01). */
  kettlebell: "#7445e0",
  /** Resistance band: mint green filled strip (Melvin, 2026-12-01). */
  band: "#34d399",
  /** Demo walls: muted panel fill (matches `WALL_FILL` in rig). */
  wall: "#4a5564",
  /** Battle ropes: thick dark fill so they read as rope, not a hairline (Melvin, 2026-12-01). */
  rope: "#3a342c",
  /** The live heart rate and its trend line: the dark theme's `--color-heart` (a test keeps them in step). */
  heart: "#f0605d",
  /**
   * Lit skin for the matte / hybrid figure styles (lab skin preview). Warm medium tone for the
   * procedural PBR-ish matte shader (GGX + SSS wrap + pore noise; Melvin 2026-11-30, upgraded 2026-11-30).
   */
  skin: "#d4a07a",
  /** Slightly deeper tone for hair on the matte figure. */
  hair: "#2a1c14",
} as const;

let holo: string = DEMO_COLOURS.holo;
/**
 * The figure colour picked in the Locker (a `figure` item, lift mastery 2026-11-27), set by the app from the profile.
 * Every figure drawn after it takes it; a figure already on screen keeps its colour until it's drawn again. The
 * website never sets it, so its figures keep the hologram's own cyan.
 */
export function setFigureColour(hex: string | undefined) {
  holo = hex && /^#[0-9a-f]{6}$/i.test(hex) ? hex : DEMO_COLOURS.holo;
}
/** The hologram's colour for the next figure drawn. */
export const figureColour = () => holo;

let activeSkinId: DemoSkin = "hybrid";
/**
 * The lifter skin picked in Settings › Look and feel (`src/lib/skins.ts`), set by the app from the profile.
 * Every figure drawn after it takes it unless a caller passes an explicit `skin` prop (like the skin bench lab).
 * The website never sets it, so its figures stay on the default hybrid flesh (`hybrid`).
 */
export function setFigureSkin(id: DemoSkin | undefined) {
  activeSkinId = id && id in DEMO_SKIN_PRESETS ? id : "hybrid";
}
/** The lifter skin for the next figure drawn. */
export const figureSkin = (): DemoSkin => activeSkinId;

/** Shader family: cyan rim+wire, opaque flesh, or translucent flesh over wire. */
export type DemoSkinFamily = "holo" | "matte" | "hybrid";

export type DemoSkinGroup = "classic" | "colourful" | "playful" | "serious" | "themed" | "artistic";

export interface DemoSkinPreset {
  /** How the shell / wire are drawn. */
  family: DemoSkinFamily;
  /** Label in the lab dropdown. */
  label: string;
  /** Optgroup in the lab dropdown. */
  group: DemoSkinGroup;
  /** Wire / rim / hologram accent. */
  holo: string;
  /** Effort / muscle heat accent. */
  ember: string;
  /** Flesh tone (matte / hybrid). */
  skin: string;
  /** Hair tone (matte / hybrid). */
  hair: string;
  /** Optional matte key light. */
  light?: string;
  /** Optional matte fill light. */
  fill?: string;
  /** Optional matte rim light. */
  rim?: string;
}

/**
 * Lab figure looks (Melvin, 2026-12-01). The live site stays on `holo`. Ids `holo` / `matte` /
 * `hybrid` keep the three original looks; the rest are experiments for the lab page.
 */
export const DEMO_SKIN_PRESETS = {
  holo: {
    family: "holo",
    label: "Classic cyan",
    group: "classic",
    holo: DEMO_COLOURS.holo,
    ember: DEMO_COLOURS.ember,
    skin: DEMO_COLOURS.skin,
    hair: DEMO_COLOURS.hair,
  },
  hybrid: {
    family: "hybrid",
    label: "Hybrid flesh",
    group: "classic",
    holo: DEMO_COLOURS.holo,
    ember: DEMO_COLOURS.ember,
    skin: DEMO_COLOURS.skin,
    hair: DEMO_COLOURS.hair,
  },
  matte: {
    family: "matte",
    label: "Matte skin",
    group: "classic",
    holo: DEMO_COLOURS.holo,
    ember: DEMO_COLOURS.ember,
    skin: DEMO_COLOURS.skin,
    hair: DEMO_COLOURS.hair,
  },

  "holo-magenta": {
    family: "holo",
    label: "Magenta hologram",
    group: "colourful",
    holo: "#ff4fd8",
    ember: "#ffe066",
    skin: "#e8a0c8",
    hair: "#3a1028",
  },
  "holo-lime": {
    family: "holo",
    label: "Lime hologram",
    group: "colourful",
    holo: "#b8ff3c",
    ember: "#ff6b2c",
    skin: "#c8d4a0",
    hair: "#1a2810",
  },
  "holo-gold": {
    family: "holo",
    label: "Gold hologram",
    group: "colourful",
    holo: "#ffc857",
    ember: "#ff5b3a",
    skin: "#e0b878",
    hair: "#2a1c10",
  },
  "holo-violet": {
    family: "holo",
    label: "Violet hologram",
    group: "colourful",
    holo: "#a78bfa",
    ember: "#f472b6",
    skin: "#c4b0e0",
    hair: "#1e1230",
  },
  "holo-sunset": {
    family: "holo",
    label: "Sunset hologram",
    group: "colourful",
    holo: "#ff7a59",
    ember: "#ffd166",
    skin: "#e0a090",
    hair: "#2a1410",
  },
  "holo-ice": {
    family: "holo",
    label: "Ice hologram",
    group: "colourful",
    holo: "#e8f4ff",
    ember: "#7dd3fc",
    skin: "#d8e4f0",
    hair: "#1a2430",
  },

  "hybrid-candy": {
    family: "hybrid",
    label: "Candy hybrid",
    group: "playful",
    holo: "#ff6ad5",
    ember: "#ffd93d",
    skin: "#f0b8c8",
    hair: "#5a2040",
  },
  "hybrid-mint": {
    family: "hybrid",
    label: "Mint hybrid",
    group: "playful",
    holo: "#5eead4",
    ember: "#fbbf24",
    skin: "#c5e0d0",
    hair: "#1a3028",
  },
  "holo-pop": {
    family: "holo",
    label: "Pop neon",
    group: "playful",
    holo: "#39ff14",
    ember: "#ff00aa",
    skin: "#d0e8a8",
    hair: "#102010",
  },
  "matte-peach": {
    family: "matte",
    label: "Peach matte",
    group: "playful",
    holo: "#ffb4a2",
    ember: "#ff7b54",
    skin: "#f0b89a",
    hair: "#4a2818",
    light: "#fff0e0",
    fill: "#ffc8d8",
    rim: "#ffe0a0",
  },
  "holo-cotton-candy": {
    family: "holo",
    label: "Cotton candy",
    group: "playful",
    holo: "#ff9cee",
    ember: "#9ae6ff",
    skin: "#f0c8e8",
    hair: "#402030",
  },

  "matte-umber": {
    family: "matte",
    label: "Umber matte",
    group: "serious",
    holo: "#8a9aaa",
    ember: "#c45c3a",
    skin: "#a87858",
    hair: "#1a100c",
    light: "#f0e4d4",
    fill: "#687888",
    rim: "#908878",
  },
  "holo-steel": {
    family: "holo",
    label: "Steel hologram",
    group: "serious",
    holo: "#9aafc0",
    ember: "#d08060",
    skin: "#b0a090",
    hair: "#141820",
  },
  "hybrid-noir": {
    family: "hybrid",
    label: "Noir hybrid",
    group: "serious",
    holo: "#7a8a9a",
    ember: "#c05040",
    skin: "#c8b8a8",
    hair: "#0c0c10",
  },
  "matte-olive": {
    family: "matte",
    label: "Olive matte",
    group: "serious",
    holo: "#8a9a70",
    ember: "#b05030",
    skin: "#b09870",
    hair: "#1c1810",
    light: "#e8e0c8",
    fill: "#708090",
    rim: "#a0a888",
  },
  "matte-deep": {
    family: "matte",
    label: "Deep matte",
    group: "serious",
    holo: "#6a8090",
    ember: "#e07050",
    skin: "#6b4423",
    hair: "#0a0806",
    light: "#ffe8d0",
    fill: "#506878",
    rim: "#c8a888",
  },

  "holo-matrix": {
    family: "holo",
    label: "Matrix",
    group: "themed",
    holo: "#33ff66",
    ember: "#00cc44",
    skin: "#80c890",
    hair: "#041408",
  },
  "holo-ember": {
    family: "holo",
    label: "Ember",
    group: "themed",
    holo: "#ff6a2a",
    ember: "#ffd040",
    skin: "#e09060",
    hair: "#1a0804",
  },
  "holo-arctic": {
    family: "holo",
    label: "Arctic",
    group: "themed",
    holo: "#a0e8ff",
    ember: "#60a0ff",
    skin: "#d0e8f0",
    hair: "#102030",
  },
  "hybrid-aurora": {
    family: "hybrid",
    label: "Aurora hybrid",
    group: "themed",
    holo: "#7ef9c0",
    ember: "#c084fc",
    skin: "#b8d0c8",
    hair: "#142028",
  },
  "matte-bronze": {
    family: "matte",
    label: "Bronze matte",
    group: "themed",
    holo: "#d4a574",
    ember: "#ff7040",
    skin: "#c49060",
    hair: "#2a1810",
    light: "#ffe8c0",
    fill: "#8090a8",
    rim: "#e0c090",
  },
  "holo-plasma": {
    family: "holo",
    label: "Plasma",
    group: "themed",
    holo: "#00f0ff",
    ember: "#ff00c8",
    skin: "#90d0e0",
    hair: "#081820",
  },

  "holo-ink": {
    family: "holo",
    label: "Ink sketch",
    group: "artistic",
    holo: "#f3e6d3",
    ember: "#ff8a60",
    skin: "#e8d8c8",
    hair: "#1a1410",
  },
  "matte-terracotta": {
    family: "matte",
    label: "Terracotta",
    group: "artistic",
    holo: "#e07050",
    ember: "#f0a040",
    skin: "#c87050",
    hair: "#2a1008",
    light: "#fff0e0",
    fill: "#88a0b8",
    rim: "#f0c090",
  },
  "hybrid-glass": {
    family: "hybrid",
    label: "Glass hybrid",
    group: "artistic",
    holo: "#c8e8ff",
    ember: "#80c0ff",
    skin: "#e8f0f8",
    hair: "#203040",
  },
  "holo-ultraviolet": {
    family: "holo",
    label: "Ultraviolet",
    group: "artistic",
    holo: "#c44dff",
    ember: "#66ffe0",
    skin: "#d0a0e8",
    hair: "#180828",
  },
  "matte-marble": {
    family: "matte",
    label: "Marble matte",
    group: "artistic",
    holo: "#d8dce0",
    ember: "#b08070",
    skin: "#e8e4dc",
    hair: "#3a3834",
    light: "#ffffff",
    fill: "#a8b8c8",
    rim: "#f0ece4",
  },
  "hybrid-watercolor": {
    family: "hybrid",
    label: "Watercolour",
    group: "artistic",
    holo: "#7eb8ff",
    ember: "#ff8a9a",
    skin: "#e8c8b8",
    hair: "#2a2030",
  },
} as const satisfies Record<string, DemoSkinPreset>;

/** How the 3D figure's surface is drawn. Default `holo` is today's cyan rim + wire. */
export type DemoSkin = keyof typeof DEMO_SKIN_PRESETS;

export const DEMO_SKIN_GROUP_LABELS: Record<DemoSkinGroup, string> = {
  classic: "Classic",
  colourful: "Colourful",
  playful: "Fun & playful",
  serious: "Serious",
  themed: "Themed",
  artistic: "Artistic",
};

export const DEMO_SKIN_GROUP_ORDER: DemoSkinGroup[] = ["classic", "colourful", "playful", "serious", "themed", "artistic"];

export function demoSkinPreset(id: DemoSkin | undefined | null): DemoSkinPreset {
  return DEMO_SKIN_PRESETS[id && id in DEMO_SKIN_PRESETS ? id : "holo"];
}

export function demoSkinFamily(id: DemoSkin | undefined | null): DemoSkinFamily {
  return demoSkinPreset(id).family;
}

/**
 * Recovery band colours on the dark stage (the recovery map in 3D). They are the dark theme's
 * `--band-*-std` and `--band-*-cvd` tokens from globals.css, kept in step by a test, and used whatever
 * the app's Appearance because the stage is always dark.
 */
export const STAGE_BANDS = {
  standard: { fresh: "#34d399", ready: "#a3d977", recovering: "#f5b544", fatigued: "#f0605d" },
  cvd: { fresh: "#2f7dff", ready: "#8fd0ff", recovering: "#ffb000", fatigued: "#e8467c" },
} as const;
