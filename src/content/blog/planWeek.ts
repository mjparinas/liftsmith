import type { Article } from "../articles";

// Blog: Plan my week (Melvin, 2026-11-29; docs/decisions/week-plan.md). Only what ships, and no other app named
// (seo.test.ts).
export const BLOG_PLAN_WEEK: Article[] = [
  {
    slug: "plan-your-training-week",
    kind: "blog",
    title: "Plan your training week, and let your reminders quote it back",
    description:
      "Pick this week's training days, a time for each and the gym in a few taps. On those days your reminder comes at the time you picked and repeats your own plan.",
    date: "2026-11-29",
    tag: "Training",
    cta: "plan",
    body: [
      {
        p: "Most missed workouts aren't decided at the gym door. They're decided on Tuesday afternoon, when the day fills up and \"I'll train later\" quietly becomes tomorrow. A plan written in advance, with a day, a time and a place, takes that decision off the busy afternoon. Research on what psychologists call implementation intentions keeps finding the same thing: people who say when and where they'll do something follow through more often than people who only mean to.",
      },
      {
        p: "Plan my week turns that into a few taps, and then it does the one thing a plan on paper can't: it reminds you of it, in your own words.",
      },
      { h2: "How it works" },
      {
        ol: [
          "On Today, tap Plan my week. The card shows up once you've finished your first workout.",
          "The week is filled in from your training days and time, or from last week's plan once you've made one. Tap a day to add it or take it off.",
          "Move each day's time with − and + in 15-minute steps. If you train at more than one gym, pick where for each day.",
          "Tap Commit to this plan. That's it.",
        ],
      },
      {
        p: "On the last day of your week the card offers next week instead, so Sunday evening can be when you plan, if that suits you. Plans for this week and next are kept, and you can change either one any time.",
      },
      { cta: "plan" },
      { h2: "Reminders that quote your plan" },
      {
        p: 'On a day you planned, your reminder comes at the time you picked, not at a time the app guessed. It says "Your plan: 07:30 at Iron Works" and, below it, the week as you wrote it: "Your week, as you planned it on Sunday: Tuesday, Thursday and Saturday." Days you didn\'t plan stay quiet.',
      },
      {
        p: "On the web, where a browser can't send a reminder with the page closed, the email on the first morning of your week lists your plan day by day, with each time and gym.",
      },
      { h2: "Your week on Today" },
      {
        p: "Once the week is planned, Today shows it as a row of days: the ones you've trained ticked, today's highlighted with its time and gym, the rest still to come. If today's plan is at another gym, one tap switches to it, so the workout fits the equipment there.",
      },
      {
        tip: "Plan the days you're sure of, not the days you hope for. Three sessions you keep beat five you move, and a lighter week is fine when life is busy. The plan only repeats what you chose.",
      },
      { h2: "No guilt, by design" },
      {
        p: "The plan is yours. The app never counts the days you missed or tells you you've let yourself down. If you plan more days than your weekly goal, it suggests leaving a rest day between hard sessions; if you plan fewer, it says a lighter week is fine. And if the week goes sideways, open the plan and move a day.",
      },
    ],
    faq: [
      ["Is Plan my week free?", "Yes, on Android, iPhone and the web."],
      [
        "What happens to my usual reminders?",
        "In a week you've planned, reminders follow the plan: the planned days at the planned times. In a week without a plan, they come on your training days at your workout time, as before.",
      ],
      [
        "Can I plan next week before this one ends?",
        "Yes. Pick Next week at the top of the plan. On the last day of your week, Today offers next week on its own.",
      ],
      ["Does it work with Lock in next session?", "Yes. If you lock in a session on a planned day, the locked-in time wins for that day."],
    ],
  },
];
