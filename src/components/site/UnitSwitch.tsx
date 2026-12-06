"use client";

import { setSiteUnit, useSiteUnit, type SiteUnit } from "./siteUnit";

/** The home page's kg / lb switch: two small segments, the picked one filled. */
export function UnitSwitch({ label, className = "" }: { label: string; className?: string }) {
  const unit = useSiteUnit();
  return (
    <div role="group" aria-label={label} className={`inline-flex rounded-full border border-line bg-surface p-0.5 ${className}`}>
      {(["kg", "lb"] as SiteUnit[]).map((u) => (
        <button
          key={u}
          type="button"
          aria-pressed={unit === u}
          onClick={() => setSiteUnit(u)}
          className={`press min-h-11 min-w-12 rounded-full px-3 font-mono text-xs font-semibold tracking-wide uppercase transition-colors ${
            unit === u ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
          }`}
        >
          {u}
        </button>
      ))}
    </div>
  );
}
