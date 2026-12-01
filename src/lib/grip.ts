import type { Equipment, Exercise, Pattern } from "./types";

// Grip orientation for bar and pull-up moves (Melvin, 2026-11-30: the 3D figure only shows hand
// width, not whether palms face away, toward you, or one of each). Returned styles drive a short
// accent hint beside the demo; machines with a fixed handle and most floor bodyweight moves return
// nothing. No catalogue text here so the website can use it too.

export type GripStyle = "overhand" | "underhand" | "neutral" | "mixed" | "false";

/** Known variants whose id alone settles the grip. */
const OVERRIDE: Readonly<Record<string, GripStyle>> = {
  "chin-up": "underhand",
  "chin-up-negative": "underhand",
  "assisted-chin-up-machine": "underhand",
  "band-assisted-chin-up": "underhand",
  "flexed-arm-hang": "underhand",
  "mixed-grip-pull-up": "mixed",
  "neutral-grip-pull-up": "neutral",
  "neutral-grip-pulldown": "neutral",
  "underhand-barbell-row": "underhand",
  "underhand-inverted-row": "underhand",
  "underhand-cable-row": "underhand",
  "reverse-grip-pulldown": "underhand",
  "reverse-grip-bench-press": "underhand",
  "reverse-grip-pushdown": "underhand",
  "db-reverse-grip-press": "underhand",
  "barbell-curl": "underhand",
  "ez-curl": "underhand",
  "wide-grip-barbell-curl": "underhand",
  "close-grip-barbell-curl": "underhand",
  "barbell-21s-curl": "underhand",
  "ez-reverse-curl": "overhand",
  "band-reverse-curl": "overhand",
  "cable-reverse-curl": "overhand",
  "reverse-db-curl": "overhand",
  "muscle-up": "false",
  "ring-muscle-up": "false",
  "trap-bar-deadlift": "neutral",
  "trap-bar-rdl": "neutral",
  "high-handle-trap-bar-deadlift": "neutral",
  "db-neutral-press": "neutral",
  "db-incline-neutral-press": "neutral",
};

/** Kit where palm orientation on a free bar or hang usually matters. */
const GRIP_KIT: ReadonlySet<Equipment> = new Set([
  "barbell",
  "ezBar",
  "trapBar",
  "pullupBar",
  "latPulldown",
  "rings",
  "smith",
  "assistedPullup",
]);

/** Patterns that put hands on a bar in a way where overhand vs underhand is easy to confuse. */
const BAR_PATTERNS: ReadonlySet<Pattern> = new Set([
  "hinge",
  "hpull",
  "vpull",
  "hpush",
  "vpush",
  "squat",
  "isolation",
]);

/** Id tokens that force a grip before equipment defaults. */
function fromId(id: string): GripStyle | undefined {
  if (OVERRIDE[id]) return OVERRIDE[id];
  if (/mixed-grip|mixed grip/.test(id)) return "mixed";
  if (/false-grip|false grip/.test(id)) return "false";
  if (/neutral-grip|neutral grip|hammer/.test(id)) return "neutral";
  if (/(^|-)(chin|underhand|reverse-grip|reverse-curl)($|-)/.test(id)) return "underhand";
  if (/(^|-)(overhand|pronated|pull-up|wide-pull|close-grip-pull|commando-pull|archer-pull|l-sit-pull|towel-pull|scapular-pull|typewriter-pull|burpee-pull|negative-pull|band-assisted-pull|assisted-pull)($|-)/.test(id))
    return "overhand";
  if (/reverse-curl|overhand-curl/.test(id)) return "overhand";
  if (/-curl$|curl-/.test(id) && /barbell|ez|cable|band/.test(id) && !/reverse|overhand|hammer|wrist/.test(id))
    return "underhand";
  return undefined;
}

/** True when this move's kit puts the hands on something whose grip orientation is ambiguous in the demo. */
function usesGripKit(ex: Pick<Exercise, "needs" | "load" | "id">): boolean {
  if (ex.needs.some((n) => GRIP_KIT.has(n))) return true;
  // Inverted rows hang from a racked bar.
  if (ex.needs.includes("rack") && ex.needs.includes("barbell")) return true;
  // Cable straight-bar and rope moves named for a grip style.
  if (ex.needs.includes("cable") && /grip|underhand|overhand|reverse|pulldown|pushdown|curl|row/.test(ex.id)) return true;
  return false;
}

/**
 * The palm orientation to call out for this exercise, or undefined when the 3D figure (or the move
 * itself) already makes it obvious / irrelevant.
 */
export function gripFor(ex: Pick<Exercise, "id" | "needs" | "load" | "pattern" | "custom" | "cardio">): GripStyle | undefined {
  if (ex.custom || ex.cardio) return undefined;
  const named = fromId(ex.id);
  if (named) return named;
  if (!usesGripKit(ex)) return undefined;
  // Trap bar handles face the sides.
  if (ex.needs.includes("trapBar")) return "neutral";
  // Pull-up bar and assisted pull-up default to overhand (chin / underhand caught above).
  if (ex.needs.includes("pullupBar") || ex.needs.includes("assistedPullup") || ex.needs.includes("rings"))
    return "overhand";
  if (ex.needs.includes("latPulldown")) return "overhand";
  // Free bar: only patterns where hands wrap a bar people confuse on the figure.
  if (
    (ex.load === "barbell" || ex.needs.includes("barbell") || ex.needs.includes("ezBar") || ex.needs.includes("smith")) &&
    BAR_PATTERNS.has(ex.pattern)
  ) {
    return "overhand";
  }
  return undefined;
}

/** Catalogue key for a grip style (`fmt.gripOverhand`, …). */
export function gripKey(style: GripStyle): `fmt.grip${Capitalize<GripStyle>}` {
  return (
    {
      overhand: "fmt.gripOverhand",
      underhand: "fmt.gripUnderhand",
      neutral: "fmt.gripNeutral",
      mixed: "fmt.gripMixed",
      false: "fmt.gripFalse",
    } as const
  )[style];
}
