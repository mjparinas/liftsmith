import { DOTS_LEVELS } from "./calculators";
import { t } from "./i18n";
import type { Shareable, ShareContext } from "./shareCards";
import { fmtNum, fromKg } from "./units";

// Tools › Strength score's share card and its band nudge (delight pass, 2026-12-07). The card carries the DOTS
// score and its band, and the squat, bench and deadlift total only while "Show weights" is on; body weight never
// goes on a card (shareCards.ts privacy rules), so Wilks and IPF GL, which would let it be worked out with the
// total, stay off too.

const level = (score: number) => DOTS_LEVELS.filter((l) => score >= l).length;

/** 1 when a score moves up into a new band, -1 when it drops out of one, 0 when it stays in its band. */
export function bandStep(before: number, after: number): -1 | 0 | 1 {
  const a = level(before),
    b = level(after);
  return b > a ? 1 : b < a ? -1 : 0;
}

export function strengthShare(score: number, band: string, totalKg: number, ctx: ShareContext): Shareable {
  const value = fmtNum(Math.round(score * 10) / 10);
  return {
    id: "strength-score",
    kind: "stats",
    label: t("dls.str.pick"),
    figure: "back-squat",
    file: "liftsmith-strength-score",
    card: (o) => ({
      kicker: t("dls.str.kicker"),
      headline: t("calc.str.dots"),
      big: { value, label: band },
      tiles: o.weights && totalKg > 0 ? [[t("dls.str.total"), `${fmtNum(Math.round(fromKg(totalKg, ctx.unit)))} ${ctx.unit}`]] : [],
      lines: [],
      footer:
        ctx.game.streak.weeks > 0
          ? t("done.footer", { level: ctx.game.level.level, title: ctx.game.level.title, count: ctx.game.streak.weeks })
          : t("done.level", { level: ctx.game.level.level, title: ctx.game.level.title }),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}
