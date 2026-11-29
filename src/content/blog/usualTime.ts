import type { Article } from "../articles";

// Blog: reminders at your usual training time (Melvin, 2026-11-29, idea 6 of "Get lifters working out more often";
// docs/decisions/reminders-and-lifecycle-messages.md "At my usual time"). Only what ships, and no other app named.
export const BLOG_USUAL_TIME: Article[] = [
  {
    slug: "workout-reminders-at-your-usual-time",
    kind: "blog",
    title: "Workout reminders that learn when you actually train",
    description:
      "Liftsmith's workout reminders now come 30 minutes before you usually start, learned from your own workouts, instead of at one fixed time.",
    date: "2026-11-29",
    tag: "Training",
    cta: "plan",
    body: [
      {
        p: "A reminder only helps if it lands while you can still act on it. One at 6 PM is perfect for someone who trains at 6:30 and useless for someone who lifts at 6 AM before work. Until now, Liftsmith's workout reminders came at one time you picked in setup, and most people never changed it. Now they follow you.",
      },
      { h2: "Thirty minutes before you usually start" },
      {
        p: "Liftsmith looks at when you started your workouts over the last eight weeks and finds your usual start time. Your workout reminder then comes 30 minutes before it, on your training days, which is long enough to finish what you're doing, grab your bag and go.",
      },
      {
        ul: [
          "**Each weekday on its own.** If you lift at 6:30 AM on Mondays and 6 PM on Thursdays, each day gets its own reminder time once it has two workouts behind it. Days with less history use your usual time across the week.",
          "**Only real starts count.** Workouts you log by hand after the fact or import from another app are left out, because their start times are a guess.",
          "**It waits for a habit.** It needs three workouts before it changes anything, and if your start times are all over the day, reminders stay at the time you picked.",
          "**Quiet hours still hold.** A reminder never comes before 6 AM or after 9 PM.",
        ],
      },
      { cta: "plan" },
      { h2: "Your plans still come first" },
      {
        p: "A learned time is a good guess, not a rule. When you lock in your next session on the summary screen, that reminder comes at the time you chose. Everything else follows the learned time, and the time you picked is the fallback.",
      },
      { h2: "See it, or turn it off" },
      {
        p: 'Settings › Reminders has a new switch, At my usual time. Under it, the app says what it learned, for example "You usually start around 6:30 PM, so workout reminders come 30 minutes before", or why it\'s still using your picked time. Turn it off to go back to one fixed time. The weekly email that lists your training days also names the time you usually start, so it works on the web too.',
      },
      {
        tip: "Training at a new time? Nothing to change. Within a couple of weeks the reminders move with you, because only the last eight weeks count.",
      },
    ],
    faq: [
      ["Is this a Pro feature?", "No. Reminders at your usual time are free, on Android, iPhone and the web's weekly email."],
      [
        "Does my workout history leave my phone?",
        "No. The usual time is worked out on your phone from your own workouts. The weekly email only receives the time itself.",
      ],
      [
        "Why is my reminder still at 6 PM?",
        "It needs three workouts in the last eight weeks that started around the same time. Until then, or if your times vary a lot, reminders come at the time you picked, and Settings › Reminders says which.",
      ],
    ],
  },
];
