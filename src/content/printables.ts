// Blank printable templates (/printables/, docs/decisions/printable-plans.md). English only, like the blog.
export type PrintableBlock =
  | {
      kind: "table";
      caption: string;
      columns: string[];
      /** Percent of the table's width for each column. */
      widths: number[];
      /** The first cell of each row is its label; an empty label leaves a blank row. */
      rows: string[];
      /** Group consecutive rows under one label (the weekly log's days). */
      group?: { labels: string[]; each: number };
      /** A first row for dates under the headings. */
      dateRow?: string;
      tall?: boolean;
    }
  | { kind: "lines"; title: string; lines: number }
  | { kind: "days"; days: number };

export interface Printable {
  slug: string;
  name: string;
  title: string;
  description: string;
  summary: string;
  intro: string;
  sheetNote: string;
  fields: string[];
  blocks: PrintableBlock[];
  steps: { title: string; body: string }[];
  example: { title: string; body: string };
  tips: { title: string; body: string }[];
  faq: { q: string; a: string }[];
  related: { href: string; title: string; body: string }[];
  og: string;
}

export const PRINTABLES_PATH = "/printables/";
export const printablePath = (slug: string) => `${PRINTABLES_PATH}${slug}/`;

const blank = (n: number) => Array.from({ length: n }, () => "");

const PDF_FAQ = {
  q: "Can I save the template as a PDF?",
  a: "Yes. Choose Print or save as PDF, then select Save as PDF as the destination in your browser's print window. The sheet fits on one Letter or A4 page.",
};
const FREE_FAQ = {
  q: "Do I need an account to print this?",
  a: "No. Every template is free, and you can print as many copies as you like without signing in.",
};

export const PRINTABLES: Printable[] = [
  {
    slug: "weekly-workout-log",
    name: "Weekly workout log",
    title: "Printable blank weekly workout log",
    description:
      "Print a free blank weekly workout log with three exercise rows for every day, space for four sets, and room for notes. Fits on one page.",
    summary: "Seven days on one sheet, with space to record the weight and reps of each set.",
    intro:
      "A blank week of training you can fill in by hand. Write down your own exercises or copy a workout from a program, then record what you actually lifted.",
    sheetNote: "Write each set as weight × reps. Mark rest days with R.",
    fields: ["Name", "Week starting", "Units: kg / lb"],
    blocks: [
      {
        kind: "table",
        caption: "Weekly workout log",
        columns: ["Day", "Exercise", "Set 1", "Set 2", "Set 3", "Set 4"],
        widths: [16, 32, 13, 13, 13, 13],
        rows: [],
        group: { labels: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], each: 3 },
      },
    ],
    steps: [
      {
        title: "Set up the week",
        body: "Write the date your week starts and circle kilograms or pounds. Add the date beside each day if you want to file the sheets later.",
      },
      {
        title: "Choose your exercises",
        body: "Each day has three rows. Use one sheet for a week of short sessions, or print several copies and use a fresh sheet whenever a day's rows fill up.",
      },
      {
        title: "Record every working set",
        body: "Write the weight and the reps you completed, such as 60 × 8. For holds and carries, write seconds. For bodyweight exercises, write BW and the reps.",
      },
      {
        title: "Plan the next week",
        body: "At the end of the week, pick one or two exercises to improve. Add a rep or a small amount of weight only where your last session went well.",
      },
    ],
    example: {
      title: "An example entry",
      body: "Monday, goblet squat: 16 × 10, 16 × 10, 16 × 9, 16 × 8. The third and fourth sets had fewer reps, so the next time you do this exercise you could keep 16 kg and try to reach 10 reps on every set.",
    },
    tips: [
      {
        title: "Log what you did",
        body: "Write the set as soon as you finish it. A record of completed reps is more useful than a copy of the plan.",
      },
      {
        title: "Keep warm-ups separate",
        body: "Use the set columns for working sets so you compare similar work from week to week. If you want to remember a warm-up, put it in the notes.",
      },
      {
        title: "Use the same names",
        body: "Call each exercise the same thing every week. Dumbbell bench press and barbell bench press are different exercises and should be tracked separately.",
      },
    ],
    faq: [
      {
        q: "What should I write in a workout log?",
        a: "Record the date, the exercise, and the weight and reps of each working set. A short note about how the session felt helps you decide what to do next.",
      },
      {
        q: "What if I do more than three exercises a day?",
        a: "Print another copy for the same week and continue on the matching day. You can also write only the main exercises here and keep accessory work in the app.",
      },
      PDF_FAQ,
      FREE_FAQ,
    ],
    related: [
      { href: "/programs/", title: "Workout programs", body: "Ready-made programs you can follow and print." },
      { href: "/blog/how-to-track-your-workouts/", title: "How to track your workouts", body: "What to record and how to use it." },
      { href: "/guides/progressive-overload/", title: "Progressive overload", body: "When to add reps or weight." },
    ],
    og: "apps/workout-tracker.jpg",
  },
  {
    slug: "body-measurement-tracker",
    name: "Body measurement tracker",
    title: "Printable body measurement tracker",
    description:
      "Print a free body measurement tracker for body weight and nine tape measurements across five dates. See where to measure and how to stay consistent.",
    summary: "Track body weight and nine tape measurements over five check-ins.",
    intro:
      "Keep your tape measurements and body weight on one sheet. Measuring the same places in the same way makes changes easier to compare over several weeks.",
    sheetNote: "Every entry is optional. Measure in the morning and use the same side for arms and legs.",
    fields: ["Name", "Length: cm / in", "Weight: kg / lb"],
    blocks: [
      {
        kind: "table",
        caption: "Body measurements",
        columns: ["Measurement", "Start", "Check 2", "Check 3", "Check 4", "Check 5"],
        widths: [25, 15, 15, 15, 15, 15],
        dateRow: "Date",
        rows: ["Body weight", "Waist", "Hips", "Chest", "Shoulders", "Neck", "Upper arm", "Forearm", "Thigh", "Calf"],
        tall: true,
      },
      { kind: "lines", title: "Notes (side measured, time of day)", lines: 2 },
    ],
    steps: [
      {
        title: "Choose your units",
        body: "Circle the units at the top of the sheet and keep them for every check-in.",
      },
      {
        title: "Take your starting measurements",
        body: "Write today's date under Start. Record only the measurements you care about and leave the rest blank.",
      },
      {
        title: "Repeat every two to four weeks",
        body: "Measure at the same time of day, ideally in the morning before eating. Keep the tape snug and level without pulling it into the skin.",
      },
      {
        title: "Compare with your starting point",
        body: "Look across each row from Start to your latest check. Read the changes alongside your training, because a single measurement can move with food, water and time of day.",
      },
    ],
    example: {
      title: "Where to place the tape",
      body: "Measure your waist at your belly button after breathing out, your hips at the widest part of your buttocks, and your chest under the armpits with your arms relaxed. For your upper arm, measure halfway between shoulder and elbow; for your thigh, halfway between hip and knee. Note which side you used.",
    },
    tips: [
      {
        title: "Pick a few measurements",
        body: "Waist, hips and one arm or leg measurement are often enough. Skipping the others makes the routine quicker to repeat.",
      },
      {
        title: "Note anything unusual",
        body: "If you measured in the evening or after a workout, write that down so you know why the number may differ.",
      },
      {
        title: "Keep the sheet private",
        body: "These numbers are personal. Store printed sheets somewhere safe, especially if you fill them in for someone else.",
      },
    ],
    faq: [
      {
        q: "How often should I measure my body?",
        a: "Every two to four weeks is enough for most people. Changes from one day to the next are mostly water and food.",
      },
      {
        q: "Do I have to record every measurement?",
        a: "No. Fill in only the rows that matter to you.",
      },
      PDF_FAQ,
    ],
    related: [
      {
        href: "/blog/how-to-take-body-measurements/",
        title: "How to take body measurements",
        body: "Detailed instructions for each site.",
      },
      { href: "/blog/progress-photos-that-line-up/", title: "Progress photos", body: "Take photos you can compare over time." },
      { href: "/tools/body-fat-calculator/", title: "Body fat calculator", body: "Estimate body fat from tape measurements." },
    ],
    og: "features/body-tracking.jpg",
  },
  {
    slug: "personal-trainer-client-check-in",
    name: "Personal trainer client check-in form",
    title: "Printable personal trainer client check-in form",
    description:
      "Print a free weekly client check-in form for personal trainers. Review training, sleep, energy and soreness, then agree on a plan for next week.",
    summary: "A weekly form for reviewing a client's training, recovery and next steps.",
    intro:
      "Give your clients the same short set of questions each week. A consistent check-in helps you spot changes early and agree on what to adjust before the next session.",
    sheetNote: "Answer for the past seven days. Leave out anything you prefer not to share.",
    fields: ["Client", "Trainer", "Date"],
    blocks: [
      {
        kind: "table",
        caption: "Weekly check-in",
        columns: ["Question", "Client's answer"],
        widths: [43, 57],
        rows: [
          "Workouts planned / completed",
          "Energy (circle): 1  2  3  4  5",
          "Sleep quality (circle): 1  2  3  4  5",
          "Stress (circle): 1  2  3  4  5",
          "What went well this week?",
          "What was difficult?",
          "Soreness, pain or discomfort",
          "Questions for your trainer",
        ],
        tall: true,
      },
      { kind: "lines", title: "Trainer's notes and plan for next week", lines: 3 },
      { kind: "lines", title: "Next check-in date", lines: 1 },
    ],
    steps: [
      {
        title: "Agree on a day",
        body: "Send or hand over the form before the same session each week, so both of you have time to read it.",
      },
      {
        title: "Explain the ratings",
        body: "Tell the client that 1 means very low and 5 means very high. For stress, a higher number means more stress.",
      },
      {
        title: "Review the answers together",
        body: "Compare completed workouts with planned ones and ask about anything that changed since last week. If the client reports pain, adjust the session and suggest a qualified health professional when needed.",
      },
      {
        title: "Agree on one or two actions",
        body: "Write the plan for next week at the bottom and set the next check-in date. Start the following check-in by asking how those actions went.",
      },
    ],
    example: {
      title: "An example plan",
      body: "A client planned three workouts and completed two because of late shifts, and rated sleep 2 out of 5. The trainer could schedule two shorter sessions for next week and review sleep at the next check-in.",
    },
    tips: [
      {
        title: "Ask only what you need",
        body: "Collect information that helps you coach. Tell clients who will see their answers and ask before sharing them.",
      },
      {
        title: "Store completed forms securely",
        body: "Keep paper forms in a locked place and dispose of them securely when you no longer need them.",
      },
      {
        title: "Keep the questions consistent",
        body: "Using the same form each week makes it easier to compare answers and notice a trend.",
      },
    ],
    faq: [
      {
        q: "How often should a personal trainer check in with a client?",
        a: "Once a week works for many clients. A new client or someone whose schedule changes often may prefer a shorter check-in at every session.",
      },
      {
        q: "Is this a medical screening form?",
        a: "No. It is a weekly coaching form. Use your usual health screening process before starting a new client.",
      },
      PDF_FAQ,
    ],
    related: [
      { href: "/coaches/", title: "Liftsmith for coaches", body: "Coach your clients and follow their training." },
      {
        href: "/blog/weekly-check-in-questions-for-clients/",
        title: "Weekly check-in questions",
        body: "Ideas for what to ask your clients.",
      },
      { href: "/blog/client-check-in-forms/", title: "Client check-in forms in the app", body: "Collect and review check-ins digitally." },
    ],
    og: "features/coaching.jpg",
  },
  {
    slug: "personal-best-tracker",
    name: "Personal best tracker",
    title: "Printable personal best tracker for lifting",
    description:
      "Print a free personal best tracker to record your best lifts with the date, weight, reps and next goal. Track strength and bodyweight records on paper.",
    summary: "Record your best lifts, the date you set them and the goal you're working toward.",
    intro:
      "Keep a running list of the lifts you're proud of. A personal best can be your heaviest single lift, more reps with the same weight, or a longer hold.",
    sheetNote: "Add a new row whenever you beat a previous result.",
    fields: ["Name", "Units: kg / lb"],
    blocks: [
      {
        kind: "table",
        caption: "Personal bests",
        columns: ["Date", "Exercise", "Weight", "Reps or time", "Next goal"],
        widths: [15, 31, 15, 17, 22],
        rows: blank(16),
      },
      { kind: "lines", title: "Notes", lines: 2 },
    ],
    steps: [
      {
        title: "Write down your current bests",
        body: "Start with the exercises you train most often. Use a recent set you remember clearly or copy one from your workout log.",
      },
      {
        title: "Add a row for each new best",
        body: "Record the date, weight and reps. Keeping older entries lets you see how far you've come.",
      },
      {
        title: "Compare like with like",
        body: "Compare the same exercise with the same equipment and technique. A pause squat and a regular squat count as separate lifts.",
      },
      {
        title: "Set the next goal",
        body: "Choose a small step, such as one more rep at the same weight or the next weight your gym has.",
      },
    ],
    example: {
      title: "Two kinds of personal best",
      body: "If your best bench press was 80 kg for 5 reps, then 80 kg for 6 reps is a new best, and so is 82.5 kg for 5 reps. Write both down and note which kind of record each one is.",
    },
    tips: [
      {
        title: "Include bodyweight exercises",
        body: "Write BW in the weight column for push-ups or pull-ups, and use the reps column for seconds when you track a plank or another hold.",
      },
      {
        title: "Don't test your maximum every week",
        body: "Most new bests can come from your normal working sets. Testing a true one-rep maximum takes preparation and a safe setup.",
      },
      {
        title: "Note the conditions",
        body: "If you used straps, a belt or a different machine, mention it in the notes.",
      },
    ],
    faq: [
      {
        q: "What counts as a personal best?",
        a: "Any result that improves on your own previous performance: more weight, more reps with the same weight, a longer hold or a longer carry.",
      },
      {
        q: "Should I write estimated one-rep maximums here?",
        a: "This sheet is for sets you actually performed. If you also want to write an estimate, mark it clearly as estimated.",
      },
      PDF_FAQ,
    ],
    related: [
      { href: "/tools/one-rep-max-calculator/", title: "One-rep max calculator", body: "Estimate your maximum from a set of reps." },
      {
        href: "/blog/how-to-break-a-strength-plateau/",
        title: "How to break a strength plateau",
        body: "What to change when a lift stops improving.",
      },
      { href: "/tools/plate-calculator/", title: "Plate calculator", body: "Work out which plates to load on each side." },
    ],
    og: "apps/strength-training.jpg",
  },
  {
    slug: "30-day-workout-tracker",
    name: "30-day workout tracker",
    title: "Printable 30-day workout tracker",
    description:
      "Print a free 30-day workout tracker. Write any workout or rest day in each of 30 boxes and tick it off to build a consistent training habit.",
    summary: "Thirty blank days for any kind of workout, with room for rest days.",
    intro:
      "Use this tracker to build a habit over the next 30 days. Start on any date and record whatever training you do, from lifting and walking to stretching.",
    sheetNote: "Write the workout and how long it took. Tick the box when you're done.",
    fields: ["Name", "Start date", "Goal for these 30 days"],
    blocks: [{ kind: "days", days: 30 }],
    steps: [
      {
        title: "Set a realistic goal",
        body: "Choose something you control, such as training three times a week or walking for 20 minutes on most days.",
      },
      {
        title: "Write the start date",
        body: "Day 1 can be today or any other day. You don't need to wait for the first of the month.",
      },
      {
        title: "Fill in each day",
        body: "Write a few words about what you did and how long it took. Write Rest on recovery days so the sheet shows your whole month.",
      },
      {
        title: "Review after day 30",
        body: "Count the days you trained and decide what to keep for the next 30 days. Notice which days were easiest to stick to.",
      },
    ],
    example: {
      title: "An example first week",
      body: "Day 1: full-body workout, 40 min. Day 2: walk, 25 min. Day 3: rest. Day 4: upper body, 35 min. A short workout still counts, and planned rest is part of training.",
    },
    tips: [
      {
        title: "Put it where you'll see it",
        body: "Keep the sheet on the fridge or in your gym bag so filling it in becomes part of finishing a workout.",
      },
      {
        title: "Continue after a missed day",
        body: "Leave the missed day as it is and carry on with the next one. One missed day doesn't undo the days before it.",
      },
      {
        title: "Plan rest in advance",
        body: "Mark a few rest days before you start, especially if you're lifting weights.",
      },
    ],
    faq: [
      {
        q: "Do I need to exercise every day for 30 days?",
        a: "No. The tracker records every day, including rest days. Choose a number of workouts that fits your schedule.",
      },
      {
        q: "Can I use it for a specific exercise?",
        a: "Yes. Write the same exercise and your reps or time in each box. If you want a ready-made plan, the 30-day challenges set daily targets for you.",
      },
      PDF_FAQ,
    ],
    related: [
      { href: "/challenges/", title: "30-day challenges", body: "Guided bodyweight challenges with daily targets." },
      {
        href: "/blog/how-to-stay-consistent-with-workouts/",
        title: "How to stay consistent",
        body: "Make training easier to fit into your week.",
      },
      { href: "/tools/workout-generator/", title: "Workout generator", body: "Get a workout for the time and equipment you have." },
    ],
    og: "challenges/30-day-plank-challenge.jpg",
  },
  {
    slug: "cardio-log",
    name: "Cardio log",
    title: "Printable cardio log for runs, rides and walks",
    description:
      "Print a free cardio log to record the date, activity, time, distance and effort of every run, ride, row or walk. Sixteen sessions fit on one page.",
    summary: "Record cardio sessions with time, distance and how hard each one felt.",
    intro:
      "Track running, cycling, rowing, swimming or walking on one sheet. Recording effort alongside time and distance helps you compare sessions on different days.",
    sheetNote: "Effort: 1 is very easy, 10 is the hardest you can go.",
    fields: ["Name", "Distance: km / mi"],
    blocks: [
      {
        kind: "table",
        caption: "Cardio sessions",
        columns: ["Date", "Activity", "Time", "Distance", "Effort", "Notes"],
        widths: [14, 22, 12, 14, 11, 27],
        rows: blank(16),
      },
      { kind: "lines", title: "Weekly totals", lines: 2 },
    ],
    steps: [
      {
        title: "Choose a distance unit",
        body: "Circle kilometres or miles. For swimming, write the unit in the distance cell if you use metres or yards.",
      },
      {
        title: "Add a row after each session",
        body: "Write the activity and the time you spent moving. Leave distance blank for activities where it doesn't apply, such as some indoor classes.",
      },
      {
        title: "Rate the effort",
        body: "Use a number from 1 to 10. An easy session where you can talk in full sentences might be a 3; a hard session where you can say only a few words might be an 8.",
      },
      {
        title: "Add up your week",
        body: "Write your total time or distance at the bottom. Increase your weekly amount gradually and keep some sessions easy.",
      },
    ],
    example: {
      title: "An example entry",
      body: "Tuesday, cycling, 35 min, 14 km, effort 4, flat route. If the same ride feels easier a few weeks later, or you cover more distance at the same effort, your endurance is likely improving.",
    },
    tips: [
      {
        title: "Describe intervals in the notes",
        body: "For an interval session, write something like 8 × 1 min hard, 1 min easy.",
      },
      {
        title: "Note the conditions",
        body: "Hills, heat, wind and the machine's settings all affect your pace.",
      },
      {
        title: "Consider your lifting days",
        body: "If you also lift weights, note hard leg days nearby to see how they affect your cardio.",
      },
    ],
    faq: [
      {
        q: "What counts as cardio?",
        a: "Any activity that keeps you moving and raises your heart rate for a sustained time, such as brisk walking, running, cycling, rowing or swimming.",
      },
      {
        q: "Do I need to record distance?",
        a: "No. Time and effort are enough to track most cardio sessions.",
      },
      PDF_FAQ,
    ],
    related: [
      { href: "/blog/cardio-and-strength-training/", title: "Cardio and strength training", body: "Fit both into the same week." },
      { href: "/tools/heart-rate-zone-calculator/", title: "Heart rate zone calculator", body: "Estimate your heart rate zones." },
      { href: "/tools/interval-timer/", title: "Interval timer", body: "Time work and rest periods." },
    ],
    og: "articles/cardio-and-strength-training.jpg",
  },
];

export const printableBySlug = (slug: string) => PRINTABLES.find((p) => p.slug === slug) ?? null;
