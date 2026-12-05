import type { Profile } from "../types";

/** Toggle a plan id in profile.likedPlans. Liked plans float to the top of the Plans list. */
export function toggleLikedPlan(profile: Pick<Profile, "likedPlans">, id: string): string[] {
  const list = profile.likedPlans ?? [];
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function isLikedPlan(profile: Pick<Profile, "likedPlans">, id: string): boolean {
  return !!profile.likedPlans?.includes(id);
}
