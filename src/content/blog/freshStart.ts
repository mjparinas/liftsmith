import type { Article } from "../articles";

// Blog: fresh starts, a clean slate and an easier first week after a break or a short month (Melvin, 2026-11-29;
// docs/decisions/fresh-starts.md). Only what ships, and no other app named.
export const BLOG_FRESH_START: Article[] = [
  {
    slug: "clean-slate-easier-first-week-back",
    kind: "blog",
    title: "A clean slate after a break, and an easier first week back",
    seoTitle: "Back at the gym after a break? Start with a clean slate",
    description:
      "Missed a couple of weeks? Liftsmith treats coming back as a fresh start: no catching up, a lighter first week and weights that build back on their own.",
    date: "2026-11-29",
    tag: "Comebacks",
    cta: "comeback",
    body: [
      {
        p: "The hardest workout after a break is the first one, and most of what makes it hard isn't the weight. It's the feeling of being behind: a streak gone, a month that didn't go to plan, a program waiting where you left it. Liftsmith now treats coming back as a fresh start instead, and makes the first week back easier on purpose.",
      },
      { h2: "A clean slate, not a debt" },
      {
        p: "Once 10 days or more have gone by without a workout, Coach's notes on Today say **Clean slate**, with how long you were away and one plain line: there's nothing to make up, and this week starts fresh. You don't do extra sets to catch up and you don't owe the plan anything. You just train this week.",
      },
      {
        p: "The start of a month works the same way. On the first three days of a month that follows one where you trained well under your weekly goal, the note says **New month, clean slate**, with last month's count, and offers **Ease me in this week** in one tap. A month where you kept to your goal gets no note, because there's nothing to fix.",
      },
      { h2: "What the easier week changes" },
      {
        ul: [
          "**A set fewer per exercise**, never under two, so the first sessions back are shorter.",
          "**Every set two or more reps short of failure.** You'll finish feeling you had more in you, and that's the point.",
          "**No push days or challenges** that week, whatever your readiness says.",
          "**Weights that build back over three workouts.** The first session back starts about 10% lighter for each week you missed (at most 30%), then closes the gap a third at a time.",
        ],
      },
      {
        p: "Every exercise on Today says why it has fewer sets, and a small **Easier week** chip shows how many days are left. Tap it to read what's changed, or press **Train as usual** if you'd rather go straight back to your normal plan. After seven days the plan returns to its usual sets and effort on its own.",
      },
      {
        p: "To work out your own numbers, use the [return-to-lifting calculator](/blog/getting-back-into-lifting/#return-calculator). Enter your previous weight and the days you were away.",
      },
      { cta: "comeback" },
      { h2: "Why easier is the faster way back" },
      {
        p: "Strength comes back quickly after a break, usually within a few weeks, but the soreness after the first hard session back can be brutal, and soreness is a common reason people stop again. A lighter week keeps the first sessions enjoyable, keeps you sore enough to know you trained and not so sore you skip the next one, and gives your joints and tendons time to catch up with muscles that remember more than they should.",
      },
      {
        tip: "Short on time or energy on the first day back? Just 1 lift on Today starts with one main exercise, about ten minutes, and you can unfold the rest once you're warmed up. It still counts toward your week.",
      },
    ],
    faq: [
      ["Is it free?", "Yes. Clean slate notes and the easier week are free for everyone, on Android, iPhone and the web."],
      [
        "Does it change a routine or my coach's program?",
        "No. A saved routine and a program from your coach run as written. The easier week changes the adaptive plan and the built-in programs.",
      ],
      [
        "What if I'm already on a deload?",
        "A deload week is already lighter, so the easier week leaves it alone and picks up after it if any days are left.",
      ],
    ],
  },
];
