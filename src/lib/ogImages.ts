// Social preview images (og:image) for every public page. Each page maps to one 1200×630 card under
// public/og/, drawn by scripts/og-images.mjs from the app's own 3D figure. Exercise pages and their
// alternatives share the exercise's card; a muscle page and its muscle + equipment pages share the
// muscle's card, so about 450 cards cover all 800 pages. A page with no card of its own gets the default.
import { ARTICLES } from "@/content/articles";
import { BLOG_TOPICS, postsIn } from "@/content/blogTopics";
import { COMPETITORS } from "@/content/compare";
import { IMPORT_SOURCES } from "@/content/imports";
import { LANDINGS } from "@/content/landings";

import { articleFigures } from "./articleImages";
import { BRAND } from "./brand";
import { EXERCISE_BY_ID, EXERCISES } from "./exercises";
import { OFFICIAL_BY_ID } from "./officialPlans";
import { equipmentLabel, equipmentSlug, equipmentWithPages, exercisesFor, exercisesWith, MUSCLE_NAME, muscleSlug, TOOL_PAGES } from "./seo";
import { addedOg } from "./seoAdditions";
import { isSiteLang } from "./siteLang";
import { THIRTY_BY_SLUG, THIRTY_CHALLENGES } from "./thirtyDay";
import { MUSCLES } from "./types";
import { vsBySlug } from "./versus";

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** The figure on the default card and on articles that don't name an exercise. */
export const DEFAULT_FIGURE = "back-squat";

export interface OgCard {
  /** Under public/og/, e.g. "exercises/back-squat.jpg". */
  file: string;
  kicker: string;
  title: string;
  /** The exercise whose 3D figure is drawn on the card. */
  exercise: string;
}

/** The card file for a public path ("/exercises/back-squat/alternatives/" → "exercises/back-squat.jpg"). */
/** The lift on each program page's card (/programs/<id>/). */
export const PROGRAM_FIGURE: Partial<Record<string, string>> = {
  "classic-5x5": "back-squat",
  "novice-3x5": "back-squat",
  "5x5-plus": "back-squat",
  "ramping-5x5": "back-squat",
  tiered: "deadlift",
  waves: "overhead-press",
  calisthenics: "pull-up",
  "dumbbell-full-body": "goblet-squat",
};

export function ogFile(path: string): string {
  const added = addedOg(path);
  if (added) return added;
  const all = path.split("/").filter(Boolean);
  // A page in another language shares its English page's card (/es/exercises/<id>/ → the exercise's card).
  const seg = all.length > 1 && isSiteLang(all[0]!) ? all.slice(1) : all;
  const [kind, a] = seg;
  if (kind === "simulator") return "simulator.jpg";
  if (!kind || !a) return "default.jpg";
  if (kind === "exercises" && EXERCISE_BY_ID.has(a)) return `exercises/${a}.jpg`;
  // A comparison shares the card of its first lift (/exercises/vs/back-squat-vs-front-squat/).
  if (kind === "exercises" && a === "vs" && seg[2]) {
    const pair = vsBySlug(seg[2]);
    if (pair) return `exercises/${pair.a}.jpg`;
  }
  if (kind === "muscles") return `muscles/${a}.jpg`;
  // A program shares the card of its first main lift; the splits, which have none, the site's own.
  if (kind === "programs") return PROGRAM_FIGURE[a] ? `exercises/${PROGRAM_FIGURE[a]}.jpg` : "default.jpg";
  // Official Plans share the card of the first lift on day 1 (catalogue in officialPlans/).
  if (kind === "plans") {
    const lift = OFFICIAL_BY_ID.get(a)?.days[0]?.items[0]?.exerciseId;
    return lift && EXERCISE_BY_ID.has(lift) ? `exercises/${lift}.jpg` : "default.jpg";
  }
  if (kind === "equipment") return `equipment/${a}.jpg`;
  if (kind === "challenges") return THIRTY_BY_SLUG.has(a) ? `challenges/${a}.jpg` : "default.jpg";
  if (kind === "blog" && a === "topic" && seg[2]) return `blog-topics/${seg[2]}.jpg`;
  if (kind === "blog" || kind === "guides") return `articles/${a}.jpg`;
  if (kind === "compare") return `compare/${a}.jpg`;
  if (kind === "tools") return `tools/${a}.jpg`;
  if (kind === "import") return `import/${a}.jpg`;
  if (kind === "apps" || kind === "features") return `${kind}/${a}.jpg`;
  return "default.jpg";
}

/** The image URL for a public path's og:image (made absolute by metadataBase). */
export const ogImage = (path: string) => `/og/${ogFile(path)}`;

/** The first exercise an article links to or lists, for its card's figure. */
function articleFigure(body: unknown): string {
  const text = JSON.stringify(body);
  for (const m of text.matchAll(/\/exercises\/([a-z0-9-]+)\//g)) if (m[1] && EXERCISE_BY_ID.has(m[1])) return m[1];
  for (const m of text.matchAll(/"exercises":\["([a-z0-9-]+)"/g)) if (m[1] && EXERCISE_BY_ID.has(m[1])) return m[1];
  return DEFAULT_FIGURE;
}

/** Every card to draw. scripts/og-images.mjs reads this list from the build. */
export function ogCards(): OgCard[] {
  const cards: OgCard[] = [
    { file: "default.jpg", kicker: "Adaptive strength training", title: "Your next set, already planned.", exercise: DEFAULT_FIGURE },
    { file: "simulator.jpg", kicker: "Learning Lab", title: "Explore Liftsmith in your browser.", exercise: "bench-press" },
  ];
  for (const e of EXERCISES)
    cards.push({ file: `exercises/${e.id}.jpg`, kicker: `Exercise · ${MUSCLE_NAME[e.primary[0]!]}`, title: e.name, exercise: e.id });
  for (const m of MUSCLES) {
    const list = exercisesFor(m);
    const top = list.find((e) => e.compound) ?? list[0];
    if (top)
      cards.push({ file: `muscles/${muscleSlug(m)}.jpg`, kicker: "Muscle guide", title: `${MUSCLE_NAME[m]} exercises`, exercise: top.id });
  }
  for (const eq of equipmentWithPages()) {
    const top = exercisesWith(eq)[0];
    if (top)
      cards.push({
        file: `equipment/${equipmentSlug(eq)}.jpg`,
        kicker: "Equipment guide",
        title: `${equipmentLabel(eq)} exercises`,
        exercise: top.id,
      });
  }
  for (const a of ARTICLES)
    cards.push({
      file: `articles/${a.slug}.jpg`,
      kicker: a.kind === "guide" ? "Guide" : "Blog",
      title: a.title,
      // The post's first lift, else one from its subject (articleImages.ts), so the cards aren't all a back squat.
      exercise: articleFigures(a)[0] ?? DEFAULT_FIGURE,
    });
  for (const t of BLOG_TOPICS) {
    const first = postsIn(t)[0];
    cards.push({
      file: `blog-topics/${t.slug}.jpg`,
      kicker: "Blog",
      title: t.title.split(":")[0]!,
      exercise: first ? articleFigure(first.body) : DEFAULT_FIGURE,
    });
  }
  for (const c of COMPETITORS)
    cards.push({ file: `compare/${c.slug}.jpg`, kicker: "Compare", title: `${BRAND.name} vs ${c.name}`, exercise: DEFAULT_FIGURE });
  cards.push({
    file: "compare/best-workout-apps.jpg",
    kicker: "Compare",
    title: "Workout tracker apps compared",
    exercise: DEFAULT_FIGURE,
  });
  for (const s of IMPORT_SOURCES)
    cards.push({
      file: `import/${s.slug}.jpg`,
      kicker: "Switch apps",
      title: `Switch from ${s.name} to ${BRAND.name}`,
      exercise: DEFAULT_FIGURE,
    });
  for (const t of TOOL_PAGES)
    cards.push({
      file: `tools/${t.path.split("/")[2]}.jpg`,
      kicker: "Free tool",
      title: t.name,
      exercise: TOOL_FIGURE[t.path] ?? (t.path.includes("plate") ? "bench-press" : DEFAULT_FIGURE),
    });
  // 30-day challenges: the name is the page's address in words ("30-day push-up challenge").
  for (const c of THIRTY_CHALLENGES)
    cards.push({
      file: `challenges/${c.slug}.jpg`,
      kicker: "Free printable calendar",
      title: c.slug
        .replace(/-/g, " ")
        .replace(/^30 day/, "30-day")
        .replace(/\b(push|pull|sit) up\b/, "$1-up"),
      exercise: c.levels.intermediate.exercise,
    });
  for (const l of LANDINGS)
    cards.push({
      file: `${l.group}/${l.slug}.jpg`,
      kicker: l.group === "apps" ? "App guide" : "Feature",
      title: l.h1,
      exercise: LANDING_FIGURE[l.slug] ?? DEFAULT_FIGURE,
    });
  return cards;
}

/** The figure on a tool's card, where another exercise fits better than the squat. */
const TOOL_FIGURE: Record<string, string> = {
  "/tools/lifting-goal-calculator/": "bench-press",
  "/tools/weight-converter/": "db-bench-press",
  "/tools/protein-calculator/": "goblet-squat",
  "/tools/30-second-chair-stand-test/": "box-squat",
  "/tools/one-leg-balance-test/": "single-leg-rdl",
  "/tools/dead-hang-test/": "dead-hang",
};

/** The figure on a landing page's card, where another lift fits better than the squat. */
const LANDING_FIGURE: Record<string, string> = {
  powerlifting: "deadlift",
  bodybuilding: "barbell-curl",
  "home-gym": "goblet-squat",
  calisthenics: "pull-up",
  beginners: "goblet-squat",
  "plate-math": "bench-press",
  "warm-up-sets": "bench-press",
  "heart-rate": "push-up",
  "injury-mode": "romanian-deadlift",
  "rest-timer": "overhead-press",
  "sets-per-muscle": "barbell-row",
};
