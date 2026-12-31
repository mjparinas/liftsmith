// Public pages added on 2026-12-27 (printables). Keep this module free of imports that reach src/lib/seo.ts.
export interface AddedRoute {
  path: string;
  priority: number;
  date?: string;
  languages?: Record<string, string>;
}

const CARDS: Record<string, string> = {
  "/printables/": "apps/workout-tracker.jpg",
  "/printables/weekly-workout-log/": "apps/workout-tracker.jpg",
  "/printables/body-measurement-tracker/": "features/body-tracking.jpg",
  "/printables/personal-trainer-client-check-in/": "features/coaching.jpg",
  "/printables/personal-best-tracker/": "apps/strength-training.jpg",
  "/printables/30-day-workout-tracker/": "challenges/30-day-plank-challenge.jpg",
  "/printables/cardio-log/": "articles/cardio-and-strength-training.jpg",
};

export function routes(): AddedRoute[] {
  return Object.keys(CARDS).map((path) => ({
    path,
    priority: path === "/printables/" ? 0.7 : 0.6,
    date: "2026-12-27",
  }));
}

/** Optional preview card under public/og/ for one of these pages. */
export function og(path: string): string | undefined {
  return Object.hasOwn(CARDS, path) ? CARDS[path] : undefined;
}
