// Public pages added on 2026-12-27 (tools). Keep this module free of imports that reach src/lib/seo.ts.
export interface AddedRoute {
  path: string;
  priority: number;
  date?: string;
  languages?: Record<string, string>;
}

// Milestone pages share the lifting goal calculator. The main new tools are listed in TOOL_PAGES.
const MILESTONES: Record<string, string> = {
  "/tools/two-plate-bench-press/": "exercises/bench-press.jpg",
  "/tools/100-kg-squat/": "exercises/back-squat.jpg",
  "/tools/315-lb-deadlift/": "exercises/deadlift.jpg",
  "/tools/135-lb-overhead-press/": "exercises/overhead-press.jpg",
};

export function routes(): AddedRoute[] {
  return Object.keys(MILESTONES).map((path) => ({ path, priority: 0.7, date: "2026-12-27" }));
}

/** Optional preview card under public/og/ for one of these pages. */
export function og(path: string): string | undefined {
  return MILESTONES[path];
}
