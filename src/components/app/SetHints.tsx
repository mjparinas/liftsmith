"use client";

import { gripFor, gripKey } from "@/lib/grip";
import { t } from "@/lib/i18n";
import { TIMED } from "@/lib/progression";
import { implementsFor, perSide } from "@/lib/sides";
import type { Exercise } from "@/lib/types";

import { Icon } from "./icons";

/**
 * The lines under a move's name that say how its numbers count, on the workout screen, its how-to sheet
 * and the exercise page: the weight is per dumbbell for a pair (Melvin, 2026-11-12: "make it clear
 * especially for dumbbell exercises that it's the weight per arm"), and the reps per side (below).
 */
export function SetHints({ ex, className = "" }: { ex: Pick<Exercise, "id" | "cardio" | "load" | "pattern">; className?: string }) {
  const pair = !ex.cardio && (ex.load === "dumbbell" || ex.load === "kettlebell") && implementsFor(ex) === 2;
  const side = !ex.cardio && perSide(ex.id);
  if (!pair && !side) return null;
  return (
    <div className={`space-y-1 ${className}`}>
      {pair && (
        <p className="flex items-center gap-1.5 text-sm font-medium text-accent" data-testid="hand-hint">
          <Icon name="dumbbell" size={16} className="shrink-0" />
          {t("fmt.perHand")}
        </p>
      )}
      <SideHint ex={ex} />
    </div>
  );
}

/**
 * "Reps are per side. Do them on both sides." under the name of a move done one side at a time (split
 * squats, one-arm rows, side planks), on the workout screen, its how-to sheet and the exercise page,
 * so nobody does 8 reps in total when the plan meant 8 on each side (Melvin, 2026-11-12).
 */
export function SideHint({ ex, className = "" }: { ex: Pick<Exercise, "id" | "cardio" | "pattern">; className?: string }) {
  if (ex.cardio || !perSide(ex.id)) return null;
  const timed = TIMED.has(ex.id);
  const walk = timed && ex.pattern === "carry" && !/hold/.test(ex.id);
  return (
    <p className={`flex items-center gap-1.5 text-sm font-medium text-accent ${className}`} data-testid="side-hint">
      <Icon name="sides" size={16} className="shrink-0" />
      {t(!timed ? "fmt.sideReps" : walk ? "fmt.sideCarry" : "fmt.sideHold")}
    </p>
  );
}

/**
 * Overhand / underhand / neutral / mixed / false grip next to the 3D figure (Melvin, 2026-11-30: palm
 * orientation is not clear from the demo). Shown on the exercise page, the workout how-to sheet and
 * under the name when SetHints is empty.
 */
export function GripHint({
  ex,
  className = "",
}: {
  ex: Pick<Exercise, "id" | "needs" | "load" | "pattern" | "custom" | "cardio">;
  className?: string;
}) {
  const style = gripFor(ex);
  if (!style) return null;
  return (
    <p className={`flex items-center gap-1.5 text-sm font-medium text-accent ${className}`} data-testid="grip-hint">
      <Icon name="grip" size={16} className="shrink-0" />
      {t(gripKey(style))}
    </p>
  );
}
