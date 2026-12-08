"use client";

// Public Official Plans save counts (docs/decisions/official-plans.md Phase C polish).
// Same threshold as the app: hide until a few people have saved.
import { useEffect, useState } from "react";

import { fetchPlanStats } from "@/lib/planStats";
import { fill, type SiteLang } from "@/lib/siteLang";
import { PLAN_TEXT } from "@/locales/site/plan";

const SAVES_SHOWN = 3;

export function PlanSaves({ planId, lang }: { planId: string; lang: SiteLang }) {
  const [saves, setSaves] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchPlanStats().then((stats) => {
      if (alive) setSaves(stats[planId]?.saves ?? 0);
    });
    return () => {
      alive = false;
    };
  }, [planId]);

  if (saves == null || saves < SAVES_SHOWN) return null;
  return <p className="mt-2 text-sm text-muted">{fill(PLAN_TEXT[lang].saves, { n: saves })}</p>;
}
