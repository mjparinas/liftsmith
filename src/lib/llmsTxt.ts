// /llms.txt (https://llmstxt.org/): a short Markdown overview of the public website for language models and agents.
// Curated hubs and facts, not a dump of the sitemap. public/llms.txt is this text, written by scripts/llms-txt.mjs.
// Website only (docs/decisions/public-pages-and-seo.md "llms.txt").
import { BLOG_TOPICS, topicPath } from "@/content/blogTopics";
import { GUIDES } from "@/content/guides";
import { IMPORT_SOURCES } from "@/content/imports";
import { landingPath, LANDINGS } from "@/content/landings";

import { BRAND } from "./brand";
import { HELP, helpPath } from "./faqs";
import { FLAGS } from "./flags";
import { CONTACT_EMAIL, SITE_URL, STORE_LINKS } from "./site";
import { SITE_LANG_NAME, SITE_LANGS } from "./siteLang";
import { THIRTY_CHALLENGES, thirtyPath } from "./thirtyDay";
import { TOOL_PAGES } from "./toolPages";
import { LIFETIME_PRICE, PRICES } from "./trial";

const line = (title: string, path: string, note: string) => `- [${title}](${path}): ${note}`;

/** Paths this file may link that are not in siteRoutes() (other sitemaps, discovery files). */
export const LLMS_EXTRA_PATHS = [
  "/llms.txt",
  "/robots.txt",
  "/sitemap.xml",
  "/sitemap-people.xml",
  "/sitemap-gyms.xml",
  "/sitemap-strength.xml",
  "/.well-known/security.txt",
  "/gyms/",
  "/gym-chains/",
  "/trainers/",
  "/coach-programs/",
  "/routines/",
  "/community/",
  "/community/roadmap/",
  "/community/changelog/",
  "/strength-standards/",
] as const;

export function llmsTxt(): string {
  const name = BRAND.name;
  const play = STORE_LINKS.googlePlay;
  const apple = STORE_LINKS.appStore;
  const langs = SITE_LANGS.filter((l) => l !== "en")
    .map((l) => `${SITE_LANG_NAME[l]} (\`/${l}/\`)`)
    .join(", ");
  const tools = TOOL_PAGES.map((t) => line(t.name, t.path, t.blurb));
  const milestones = [
    line("Two-plate bench press", "/tools/two-plate-bench-press/", "What a 225 lb / 100 kg bench takes, and how to get there."),
    line("100 kg squat", "/tools/100-kg-squat/", "What a 100 kg squat takes, and how to get there."),
    line("315 lb deadlift", "/tools/315-lb-deadlift/", "What a 315 lb deadlift takes, and how to get there."),
    line("135 lb overhead press", "/tools/135-lb-overhead-press/", "What a 135 lb overhead press takes, and how to get there."),
  ];
  const guides = GUIDES.map((a) => line(a.title, `/guides/${a.slug}/`, a.description));
  const topics = BLOG_TOPICS.map((t) => line(t.name, topicPath(t), t.intro));
  const apps = LANDINGS.filter((l) => l.group === "apps" && !l.noindex).map((l) => line(l.name, landingPath(l), l.description));
  const features = LANDINGS.filter((l) => l.group === "features" && !l.noindex).map((l) =>
    line(l.name, landingPath(l), `${l.plan}. ${l.description}`),
  );
  const help = HELP.map((t) => line(t.title, helpPath(t), t.blurb));
  const imports = IMPORT_SOURCES.map((s) =>
    line(`Import from ${s.name}`, `/import/${s.slug}/`, `How to bring a ${s.name} CSV export into ${name}.`),
  );
  const challenges = THIRTY_CHALLENGES.map((c) =>
    line(c.slug.replace(/-/g, " ").replace("30 day", "30-day"), thirtyPath(c), "A 30-day bodyweight challenge with a printable calendar."),
  );

  const platforms = [
    play ? `Android is on Google Play.` : `The Android app is not listed yet.`,
    apple ? `iPhone is on the App Store.` : `The iPhone app is not on the App Store yet.`,
    `The full app also runs in the browser at ${SITE_URL}/app/ (that path is the product, not a public article, and is kept out of search).`,
  ].join(" ");

  return `# ${name}

> ${name} is an adaptive strength training app. It plans each workout from the lifter's equipment, recovery and training block, explains every pick in a short line, and stays out of the way while they lift.

Base URL: ${SITE_URL}/

${name} is made by an independent developer. The public site is ${SITE_URL.replace(/^https:\/\//, "")}. Training pages are general guidance, not medical advice. There are no ads, and workouts stay on the phone unless the lifter signs in to sync them.

### How to read this site

- Prefer the pages linked below. The sitemaps list every indexable URL, including thousands of exercise, gym and translated pages this file does not repeat.
- Canonical addresses use the www host and a trailing slash.
- English is the default. Home, features, pricing, coaches, many tools, programs, Official Plans, muscles, stretches, 30-day challenges and some articles also exist in: ${langs}.
- Comparison and import pages name other apps in text only, with dated facts from those apps' own listings. Do not treat a comparison as a ranking we paid for.
- Features that need Pro are labelled Pro on the site. Labs experiments are Pro. Do not describe a Labs experiment as a default feature.
- ${platforms}

### Free and Pro

The logger, plate graphic, rest timer and the fixed programs are free. One adaptive workout a week is free. Pro is ${PRICES.monthly.price} a month or ${PRICES.annual.price} a year, with a ${FLAGS.trialDays.default}-day trial on the public site. A lifetime unlock is ${LIFETIME_PRICE.price}. Coach plans exist for trainers with more clients. School coaches who prove a school email, and their athletes aged 13 to 18, can get Pro free. Nobody under 13.

## Start here

- [Home](/): What the app does, with a live 3D demo and screenshots.
- [About](/about/): Why ${name} exists and what it will not do.
- [Features](/features/): Every shipping feature, Free or Pro, and the connections table.
- [Pricing](/pricing/): Free, Pro and coach plans, with the trial.
- [Help](/help/): Questions and answers, grouped by topic.
- [What's new](/whats-new/): Recent changes a lifter would notice.
- [Web app](/app/): Open ${name} in the browser. Not a documentation page.

## Who it is for

${apps.join("\n")}

## Feature pages

${features.join("\n")}
- [Works with smart scales](/works-with/scales/): Scales that fill in a weigh-in.

## Training library

- [Exercises](/exercises/): The lift library, each with setup, cues, muscles and a 3D demo. Guided lifts also have sets, reps, mistakes and a starting-weight table.
- [Exercise comparisons](/exercises/vs/): Pairs a guide already contrasts, with when to pick each.
- [Muscles](/muscles/): Best exercises for each muscle, ranked, with why.
- [Equipment](/equipment/): Lifts grouped by the kit they need.
- [Stretches](/stretches/): The stretching and mobility library.
- [Workout simulator](/simulator/): Try a planned session without installing the app.

## Free tools

${tools.join("\n")}
${milestones.join("\n")}
- [All tools](/tools/): The index of calculators and tests.

## Programs, plans and challenges

- [Built-in programs](/programs/): Fixed programs and splits, some free and some Pro, with printable pages.
- [Official Plans](/plans/): First-party workouts and multi-week programs. A free starter shelf; the rest is Pro.
- [30-day challenges](/challenges/): Bodyweight challenges at three levels.
${challenges.join("\n")}
- [Printables](/printables/): Blank logs and trackers to print.

## Guides and blog

- [Guides](/guides/): Longer training explainers.
${guides.join("\n")}
- [Blog](/blog/): Training articles, grouped by topic below.
${topics.join("\n")}
- [Editorial standards](/editorial-standards/): Who writes the articles and how claims are checked.

## Gyms, coaches and community

- [Find a gym](/gyms/): Real gyms, hours, equipment and class schedules where an official gym posted them.
- [Gym chains](/gym-chains/): Chains and every branch.
- [Find a trainer](/trainers/): Opt-in adult coaches and physios by city.
- [Coaches](/coaches/): Coaching in ${name}, including physio support.
- [Coach programs](/coach-programs/): Programs coaches list on the website.
- [Routine library](/routines/): Routines lifters published on purpose.
- [Community](/community/): Ideas, bugs and the roadmap.
- [Strength standards from lifters](/strength-standards/): Anonymous grouped results once a lift has enough data. Never BMI.

## Switching from another app

${imports.join("\n")}
- [Compare workout apps](/compare/): Dated, sourced comparisons. The site says when another app may suit the reader better.
- [Workout tracker apps compared](/compare/best-workout-apps/): Apps grouped by what they are for.

## Help and policies

${help.join("\n")}
- [Contact](/contact/): A form that reaches the same inbox as in-app feedback. Email ${CONTACT_EMAIL}.
- [Privacy](/privacy/): What is stored, and what is not.
- [Terms](/terms/): Use of the site and the app. Train safely; not medical advice.
- [Trust](/trust/): Security and privacy practices.
- [security.txt](/.well-known/security.txt): How to report a security issue.
- [Accessibility](/accessibility/): Settings, testing and known gaps.
- [Delete account](/delete-account/): How to delete an account.
- [Status](/status/): Whether the online services are up. The app itself works offline.

## Sitemaps

- [Site sitemap](/sitemap.xml): Public pages this file summarises.
- [People sitemap](/sitemap-people.xml): Public Friends profiles only.
- [Gym sitemap](/sitemap-gyms.xml): Gyms, cities, chains, trainers, coach programs, routines and community.
- [Strength standards sitemap](/sitemap-strength.xml): Published standards pages.
- [robots.txt](/robots.txt): What crawlers may fetch. The app, admin and APIs stay out.
`;
}
