"use client";

// The one chat bubble that animates in: the newest message, once it arrives after the thread first loaded (sent here or
// fetched by a poll). The first load, older pages and polls with nothing new animate nothing (delight pass, 2026-12-07).
// The animation itself is CSS, so Lean mode and reduced motion cut it.
import { useState } from "react";

import { NEWEST_START, stepNewest } from "@/lib/friendsDelight";

/** The id of the bubble to animate, or null. `loaded` is false until the thread's first answer is shown. */
export function useNewestBubble(loaded: boolean, last: string | null | undefined): string | null {
  const [s, setS] = useState(NEWEST_START);
  const next = stepNewest(s, loaded, last ?? null);
  if (next !== s) setS(next);
  return next.newest;
}
