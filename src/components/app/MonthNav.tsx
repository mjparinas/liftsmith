"use client";

// The header every month calendar shares (History, coach sessions, the program calendars): ‹ month › with an
// optional count under the month, plus the weekday row for the calendars drawn as a table.
import type { ReactNode } from "react";

import { weekdayNames } from "@/lib/dashboard";
import { t } from "@/lib/i18n";

import { Icon } from "./icons";

const ARROW = "press grid h-11 w-11 place-items-center rounded-xl border border-line bg-raised disabled:opacity-40";

export function MonthNav({
  month,
  sub,
  onShift,
  canBack = true,
  canNext = true,
}: {
  month: string;
  /** A line under the month, such as how many workouts it holds. */
  sub?: ReactNode;
  onShift: (by: number) => void;
  canBack?: boolean;
  canNext?: boolean;
}) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <button type="button" onClick={() => onShift(-1)} disabled={!canBack} className={ARROW} aria-label={t("dash.prevMonth")}>
        <Icon name="chevronLeft" size={20} />
      </button>
      {sub === undefined ? (
        <h3 className="text-center font-semibold" aria-live="polite">
          {month}
        </h3>
      ) : (
        <h3 className="text-center leading-tight" aria-live="polite">
          <span className="block font-semibold">{month}</span> <span className="num block text-sm text-muted">{sub}</span>
        </h3>
      )}
      <button type="button" onClick={() => onShift(1)} disabled={!canNext} className={ARROW} aria-label={t("dash.nextMonth")}>
        <Icon name="chevronRight" size={20} />
      </button>
    </div>
  );
}

/** The weekday names as a table head, in the lifter's week order. */
export function WeekdayHead() {
  return (
    <thead>
      <tr>
        {weekdayNames().map((d) => (
          <th key={d} scope="col" className="pb-1 text-xs font-medium text-faint">
            {d}
          </th>
        ))}
      </tr>
    </thead>
  );
}
