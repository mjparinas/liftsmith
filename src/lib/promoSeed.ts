// Promo codes upserted on the server for win-back and lifecycle email (docs/decisions/marketing-and-growth.md).
// Store products for each code's offering still live in RevenueCat and the stores.

/** Paid Pro comeback email names this code; offering `comeback` must exist in each store. */
export const COMEBACK_PROMO_CODE = "COMEBACK";

export interface PromoSeedRow {
  code: string;
  /** Admin label only. */
  name: string;
  /** RevenueCat offering id for the discount; tagged on Play as `rc-ignore-offer`. */
  offering: string;
  note: string;
}

export const PROMO_SEED_ROWS: readonly PromoSeedRow[] = [
  {
    code: COMEBACK_PROMO_CODE,
    name: "Paid Pro comeback",
    offering: "comeback",
    note: "Win-back email after paid Pro lapses (reminders-and-lifecycle-messages.md).",
  },
];
