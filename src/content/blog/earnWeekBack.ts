import type { Article } from "../articles";

// Blog: Earn the week back (Melvin, 2026-11-29, idea 3 of the train-more-often gaps; docs/decisions/engagement-and-juice.md
// "Earn the week back"). Only what ships, and no other app named (seo.test.ts).
export const BLOG_EARN_WEEK_BACK: Article[] = [
  {
    slug: "missed-a-week-earn-it-back",
    kind: "blog",
    title: "Missed a week of training? Earn it back",
    description:
      "A week short of your goal no longer has to reset your streak: one workout past your goal the week after earns it back, and the count stays honest.",
    date: "2026-11-29",
    tag: "Training",
    cta: "comeback",
    body: [
      {
        p: "Life gets in the way. A sick kid, a work trip, a week where the gym just didn't happen. Your strength doesn't vanish in seven days, so your streak shouldn't either. Liftsmith counts streaks in weeks that meet your own weekly goal, and now a missed week can be **earned back**.",
      },
      { h2: "How it works" },
      {
        p: "Miss your weekly goal, and the week after, train one day more than your goal. Three days a week is your goal? Train four the following week. The missed week is saved and your streak keeps going.",
      },
      {
        p: "Today and Awards tell you as soon as the new week starts: how many workouts it takes this week, counting the extra one. Every workout brings the number down, and when the extra one is done you'll see **Last week earned back** on Today and on your workout summary.",
      },
      { cta: "comeback" },
      { h2: "Honest by design" },
      {
        ul: [
          "**A saved week never adds to your streak.** If you'd met your goal for four weeks, missed one and earned it back, the streak says five once this week counts, not six.",
          "**Once every four weeks.** Skipping every other week and doubling up the next can't hold a streak. A second miss too soon resets it, like it always did.",
          "**A freeze comes first.** Every four goal weeks still earn a streak freeze, and a freeze you hold is spent before you'd need an extra workout.",
          "**No false hope.** If the extra workout can't fit in the days left, Today says so and the streak starts again, rather than waiting for the week to end.",
          "**A 7-day goal can't be earned back**, because there's no extra day to train.",
        ],
      },
      { h2: "Why one extra day works" },
      {
        p: "Strength comes from the training you do over months, not from any one week. Making up a missed session the week after keeps your weekly volume close to the plan, and the adaptive plan picks muscles that have recovered, so an extra day doesn't mean training sore. If you need more than one week off, that's what a [deload week](/guides/deload-week/) is for.",
      },
      {
        p: "When this week's goal slips out of reach, Today also tells you that next week can still earn it back, so a bad week isn't the end of a good run. It's free for everyone, on Android, iPhone and the web. Read [how to stay consistent with workouts](/blog/how-to-stay-consistent-with-workouts/) for more on building the habit.",
      },
    ],
    faq: [
      [
        "How do I earn a missed week back?",
        "Train one day more than your weekly goal in the week right after the one you missed. With a goal of three days, that's four.",
      ],
      [
        "Does an earned-back week count toward my streak?",
        "It keeps your streak going but doesn't add to it. The week you trained the extra day counts as usual.",
      ],
      ["How often can I earn a week back?", "Once every four weeks. A streak freeze you hold is used first."],
      ["Do I need Pro?", "No. Earning a week back is free on Android, iPhone and the web."],
    ],
  },
];
