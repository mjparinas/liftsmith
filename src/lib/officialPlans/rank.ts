import { OFFICIAL_PLANS } from "./catalogue";
import type { OfficialPlan, PlanSearch, RankedPlan } from "./types";

function norm(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function fitsGym(p: OfficialPlan, have: readonly string[] | null): boolean {
  if (!have) return true;
  const set = new Set(have);
  return p.equipment.every((e) => set.has(e));
}

function textHit(p: OfficialPlan, q: string): number {
  if (!q.trim()) return 0;
  const n = norm(q.trim());
  const hay = norm([p.title, p.about, p.forWhom, ...p.aka, ...p.focus, p.goal, p.level].join(" "));
  if (hay.includes(n)) return 40;
  const parts = n.split(/\s+/).filter(Boolean);
  let hits = 0;
  for (const w of parts) if (hay.includes(w)) hits += 1;
  return hits ? (hits / parts.length) * 25 : -80;
}

/** Soft score from global save/open counts (log so a few thousand saves don't swamp editorial popularity). */
export function usageBoost(usage: { saves: number; opens: number } | undefined): number {
  if (!usage) return 0;
  const saves = Math.max(0, usage.saves);
  const opens = Math.max(0, usage.opens);
  return Math.log10(1 + saves) * 8 + Math.log10(1 + opens) * 2;
}

/**
 * Rank official plans: liked first, then search match, editorial popularity (including
 * trendy / high-demand plans), live save/open usage, and soft profile boosts (experience,
 * goal, sex-linked focus, age band, gym fit, schedule).
 */
export function rankOfficialPlans(search: PlanSearch, plans: readonly OfficialPlan[] = OFFICIAL_PLANS): RankedPlan[] {
  const liked = new Set(search.liked);
  const scored: RankedPlan[] = [];

  for (const p of plans) {
    if (search.goal && p.goal !== search.goal) continue;
    if (search.level && search.level !== "any" && p.level !== "any" && p.level !== search.level) continue;
    if (search.kind && p.kind !== search.kind) continue;
    if (search.days != null && p.daysPerWeek !== search.days) continue;
    if (search.focus && !p.focus.includes(search.focus)) continue;
    if (!fitsGym(p, search.have)) continue;

    const hit = textHit(p, search.q);
    if (search.q.trim() && hit < 0) continue;

    const used = usageBoost(search.usage?.[p.id]);

    // Popularity is the base so editorial “fads” and high-demand plans surface before soft boosts.
    let score = p.popularity * 1.35 + hit + used;
    if (p.popularity >= 90) score += 10;
    else if (p.popularity >= 85) score += 5;
    let matchWhy: string | undefined;

    if (liked.has(p.id)) {
      score += 10_000;
      matchWhy = "Liked";
    }

    if (search.sort === "forYou" || search.sort === "popular") {
      if (search.experience) {
        const map = { new: "beginner", intermediate: "intermediate", advanced: "advanced" } as const;
        if (p.level === map[search.experience] || p.level === "any") {
          score += 12;
          matchWhy ??= "Matches your experience";
        } else if (
          (search.experience === "new" && p.level === "advanced") ||
          (search.experience === "advanced" && p.level === "beginner")
        ) {
          score -= 8;
        }
      }

      if (search.profileGoal) {
        const g = search.profileGoal === "strength" ? "strength" : search.profileGoal === "muscle" ? "muscle" : "fitness";
        if (p.goal === g) {
          score += 10;
          matchWhy ??= "Matches your goal";
        }
      }

      if (search.sex === "female" && p.focus.includes("glutes")) {
        score += 18;
        matchWhy = "Glute focus";
      }
      if (search.sex === "female" && p.focus.includes("legs") && !p.focus.includes("glutes")) score += 6;
      if (search.sex === "male" && (p.focus.includes("chest") || p.focus.includes("arms"))) {
        score += 14;
        matchWhy = "Chest and arms focus";
      }
      if (search.sex === "male" && p.focus.includes("shoulders")) score += 6;

      if (search.age !== undefined) {
        if (search.age >= 60 && p.focus.includes("seniors")) {
          score += 20;
          matchWhy = "Built for 60+";
        }
        if (search.age < 18 && p.focus.includes("teens")) {
          score += 20;
          matchWhy = "Built for teens";
        }
      }

      if (search.priorities?.length) {
        const pri = new Set(search.priorities.map((x) => x.toLowerCase()));
        if (pri.has("glutes") && p.focus.includes("glutes")) score += 10;
        if ((pri.has("chest") || pri.has("biceps")) && (p.focus.includes("chest") || p.focus.includes("arms"))) score += 10;
      }

      if (search.daysPerWeek && Math.abs(p.daysPerWeek - search.daysPerWeek) <= 1) score += 6;
      if (search.minutes && p.minutes <= search.minutes + 10) score += 4;
    }

    if (search.sort === "new") {
      // Stable faux recency: later catalogue entries count as newer.
      score = plans.indexOf(p) + (liked.has(p.id) ? 10_000 : 0) + hit;
    } else if (search.sort === "popular") {
      score = p.popularity * 2 + used * 1.5 + (liked.has(p.id) ? 10_000 : 0) + hit * 0.25;
      if (p.popularity >= 90) score += 8;
    }

    scored.push({ ...p, score, liked: liked.has(p.id), matchWhy });
  }

  scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return scored;
}

export function getOfficialPlan(id: string): OfficialPlan | undefined {
  return OFFICIAL_PLANS.find((p) => p.id === id);
}
