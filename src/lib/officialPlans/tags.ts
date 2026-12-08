import { PLAN_CARD_TAGS, type OfficialPlan, type PlanFocus } from "./types";

export type PlanCardTag = (typeof PLAN_CARD_TAGS)[number];

const ORDER = new Map<PlanFocus, number>(PLAN_CARD_TAGS.map((t, i) => [t, i]));
const CARD = new Set<string>(PLAN_CARD_TAGS);

function isCardTag(t: PlanFocus): t is PlanCardTag {
  return CARD.has(t);
}

/** Up to three body-area / intent tags for a plan card, in display order. */
export function cardTags(plan: Pick<OfficialPlan, "focus">, max = 3): PlanCardTag[] {
  return plan.focus
    .filter(isCardTag)
    .sort((a, b) => (ORDER.get(a) ?? 99) - (ORDER.get(b) ?? 99))
    .slice(0, max);
}

/** Locale key for a focus tag shown in the UI (`opl.focus.*`). */
export function focusLabelKey(tag: PlanCardTag): `opl.focus.${PlanCardTag}` {
  return `opl.focus.${tag}`;
}
