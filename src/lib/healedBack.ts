import { list, t } from "./i18n";
import { affects, type Injury } from "./injury";
import type { Exercise } from "./types";

// What marking an injury healed gives back (delight pass, 2026-12-07): the exercises at this gym the injury was
// keeping out of the plan, and how many it was making lighter, in one short line on the injury screen. The same
// rules as the injury card (affects, the exercise's own rule or the injury's default), so the two always agree.
// Weights after a long skip still come back gently through layoff.ts; the line doesn't promise more than that.

export interface HealedBack {
  /** Exercises the injury was skipping, in the gym's list order. */
  skipped: Exercise[];
  /** How many it was keeping lighter. */
  lighter: number;
}

export function healedBack(inj: Injury, here: readonly Exercise[]): HealedBack {
  const skipped: Exercise[] = [];
  let lighter = 0;
  for (const e of here) {
    if (!affects(inj.part, e)) continue;
    const action = (inj.rules.get(e.id) ?? inj.all).action;
    if (action === "skip" && !(inj.returning && !inj.returning.stopped)) skipped.push(e);
    else if (action === "light" || action === "skip") lighter++;
  }
  return { skipped, lighter };
}

/** The lines to show, or none when the injury wasn't changing anything here. */
export function healedLines(b: HealedBack, shown = 3): string[] {
  const out: string[] = [];
  if (b.skipped.length) {
    const names = b.skipped.slice(0, shown).map((e) => e.name);
    const more = b.skipped.length - names.length;
    out.push(
      more > 0
        ? t("dls.inj.backMore", { names: names.join(", "), count: more })
        : t("dls.inj.back", { names: list(names), count: names.length }),
    );
  }
  if (b.lighter) out.push(t("dls.inj.lighter", { count: b.lighter }));
  if (out.length) out.push(t("dls.inj.gentle"));
  return out;
}
