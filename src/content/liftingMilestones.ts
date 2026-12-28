// Milestone pages for the lifting goal calculator. Each has its own training content; the calculator is shared.
import type { GoalLift } from "@/lib/publicLiftingTools";
import type { Unit } from "@/lib/types";

export interface LiftingMilestone {
  slug: string;
  name: string;
  title: string;
  description: string;
  blurb: string;
  lift: GoalLift;
  target: number;
  unit: Unit;
  /** Starting set for the calculator. */
  start: { weight: number; reps: number };
  /** Starting one-rep maxes for the timeline table. */
  from: number[];
  intro: string;
  sections: { title: string; paragraphs: string[]; list?: string[] }[];
  week: [string, string][];
  faq: [string, string][];
  reading: { href: string; label: string }[];
}

export const LIFTING_MILESTONES: LiftingMilestone[] = [
  {
    slug: "two-plate-bench-press",
    name: "Two-plate bench press",
    title: "Two-plate bench press: how to reach a 225 lb bench",
    description:
      "A two-plate bench press is 225 lb (102.06 kg): two 45 lb plates on each side of a 45 lb bar. Estimate when you'll reach it and how to train for it.",
    blurb: "225 lb on the bench, with the setup, weekly plan and timeline to get there.",
    lift: "bench-press",
    target: 225,
    unit: "lb",
    start: { weight: 175, reps: 5 },
    from: [135, 155, 175, 185, 205, 215],
    intro:
      "A two-plate bench press is 225 lb: a 45 lb barbell with two 45 lb plates on each side. Enter a recent bench set to estimate how long it may take you to bench 225 lb for one rep.",
    sections: [
      {
        title: "Why the bench press often stalls before 225 lb",
        paragraphs: [
          "The bench press uses less muscle than the squat or deadlift, and the smallest standard jump, 5 lb, is a bigger share of the weight. Adding 5 lb to a 185 lb bench is a larger relative increase than adding 5 lb to a 315 lb deadlift.",
          "That's why it helps to earn each increase with reps. If you bench 185 lb for three sets of five, build up to three sets of eight before moving to 190 or 195 lb. Smaller 1.25 lb plates, where your gym has them, let you add 2.5 lb at a time.",
        ],
      },
      {
        title: "Set up a consistent bench press",
        paragraphs: ["Repeat the same setup on every set so your strength, rather than your position, decides the lift."],
        list: [
          "Lie with your eyes under or slightly behind the bar. Pull your shoulder blades back and down into the bench.",
          "Plant your feet and keep them still throughout the set.",
          "Lower the bar under control to the lower chest, with your forearms roughly vertical when seen from the front.",
          "Press back up and slightly toward your face, finishing over your shoulders.",
          "Use safety arms or a spotter whenever you attempt a heavy single.",
        ],
      },
      {
        title: "Choose assistance work for your sticking point",
        paragraphs: [
          "If the bar slows just off your chest, add paused bench presses: hold the bar on your chest for one to two seconds before pressing. If it slows near the top, add close-grip bench presses, dips or triceps extensions.",
          "Keep your upper back strong with rows and pull-ups. A stable upper back gives you a firmer base to press from.",
        ],
      },
      {
        title: "When to attempt 225 lb",
        paragraphs: [
          "A good sign is a clean set of three to five reps at a weight whose estimated max is at or above 225 lb. For example, use the calculator above with your latest set. If the estimate is close, take a lighter week, then warm up in several steps and try a single.",
          "If you miss, take the bar back to the safeties or your spotter and return to training. Another few weeks of regular sets usually does more than repeated attempts on the same day.",
        ],
      },
    ],
    week: [
      ["Monday", "Bench press, 4 sets of 5; barbell row, 4 sets of 8; triceps extensions, 3 sets of 10–12"],
      ["Wednesday", "Overhead press, 3 sets of 6–8; pull-ups or lat pulldowns, 3 sets of 8–10"],
      ["Friday", "Paused bench press, 3 sets of 6–8; incline dumbbell press, 3 sets of 10; dumbbell row, 3 sets of 10"],
    ],
    faq: [
      [
        "How much is a two-plate bench?",
        "225 lb, or about 102 kg. That's a 45 lb bar plus two 45 lb plates on each side. In a gym with kilogram plates, two 20 kg plates a side on a 20 kg bar is 100 kg.",
      ],
      [
        "Is a 225 lb bench press good?",
        "It's a common intermediate goal, but how it compares depends on your body weight, sex and training history. The strength standards tool compares your lift with trained lifters of similar size.",
      ],
      [
        "How often should I bench to reach 225 lb?",
        "Twice a week works well for many lifters: one heavier day and one lighter day with paused reps or higher repetitions.",
      ],
    ],
    reading: [
      { href: "/exercises/bench-press/", label: "bench press technique" },
      { href: "/blog/how-to-increase-your-bench-press/", label: "how to increase your bench press" },
      { href: "/tools/strength-standards/", label: "strength standards" },
    ],
  },
  {
    slug: "100-kg-squat",
    name: "100 kg squat",
    title: "100 kg squat: how to squat 100 kg and when",
    description:
      "A 100 kg squat is a 20 kg bar with two 20 kg plates on each side. Estimate your time to 100 kg and follow a squat plan built around depth and bracing.",
    blurb: "Two 20 kg plates a side, with depth, bracing and a weekly squat plan.",
    lift: "back-squat",
    target: 100,
    unit: "kg",
    start: { weight: 70, reps: 5 },
    from: [40, 50, 60, 70, 80, 90],
    intro:
      "A 100 kg squat is a 20 kg bar with two 20 kg plates on each side, or about 220 lb in total. Enter a recent squat set to see an estimate of when you could squat 100 kg.",
    sections: [
      {
        title: "Loading a 100 kg squat",
        paragraphs: [
          "The simplest loading is two 20 kg plates per side. You can also use a 25 kg and a 15 kg plate per side, or 25, 10 and 5 kg. All three total 100 kg on a 20 kg bar. If your gym's bar weighs 15 kg, you'll need 42.5 kg on each side.",
        ],
      },
      {
        title: "Build a squat you can repeat",
        paragraphs: [
          "Many lifters reach 60 to 80 kg quickly and then find that technique changes as the weight rises. Settle on a stance and depth now, and keep them the same as you add weight.",
        ],
        list: [
          "Rest the bar on your upper back and squeeze it toward you with your hands.",
          "Take a breath into your belly and brace before each descent.",
          "Sit down between your hips, letting your knees travel in the same direction as your toes.",
          "Go to a depth you control, ideally with the crease of your hip at or just below the top of your knee.",
          "Set the safety pins in the rack just below your lowest position.",
        ],
      },
      {
        title: "Progress from 60 kg to 100 kg",
        paragraphs: [
          "New lifters can often add 2.5 kg to the squat every week or two. Later, use a rep range: squat three sets of five, add reps until you reach three sets of eight, then add weight and return to five.",
          "Squatting twice a week spreads the work out. Make one day the main squat and use the other for a variation such as front squats, paused squats or split squats. Take a lighter week when your legs feel heavy for several sessions in a row.",
        ],
      },
      {
        title: "If your squat stalls around 80 to 90 kg",
        paragraphs: [
          "Film a set from the side. Heels lifting can mean you need a slightly wider stance or more ankle mobility; the hips shooting up first often means the weight is too heavy or your brace is loosening.",
          "Check sleep and food as well. Squats are demanding, and progress slows when you're eating well below what you need or sleeping poorly.",
        ],
      },
    ],
    week: [
      ["Monday", "Back squat, 4 sets of 5; Romanian deadlift, 3 sets of 8; plank, 3 sets"],
      ["Wednesday", "Front squat or paused squat, 3 sets of 6; split squat, 3 sets of 8 per leg"],
      ["Friday", "Back squat, 3 sets of 6–8 with a lighter weight; leg curl, 3 sets of 10–12; calf raise, 3 sets of 12"],
    ],
    faq: [
      [
        "How many plates is a 100 kg squat?",
        "Two 20 kg plates on each side of a 20 kg bar. Each side carries 40 kg, and the bar adds 20 kg.",
      ],
      ["What is a 100 kg squat in pounds?", "100 kg is about 220.46 lb, just under a two-plate 225 lb squat."],
      ["Does a 100 kg squat include the bar?", "Yes. Squat weights include the barbell and all the plates on it."],
    ],
    reading: [
      { href: "/exercises/back-squat/", label: "back squat technique" },
      { href: "/blog/how-to-increase-your-squat/", label: "how to increase your squat" },
      { href: "/tools/warm-up-calculator/", label: "the warm-up calculator" },
    ],
  },
  {
    slug: "315-lb-deadlift",
    name: "315 lb deadlift",
    title: "315 lb deadlift: three-plate deadlift timeline",
    description:
      "A 315 lb deadlift is three 45 lb plates on each side of a 45 lb bar, about 142.88 kg. Estimate your timeline and learn how to train your pull and grip.",
    blurb: "Three 45 lb plates a side, with grip, setup and recovery for heavy pulls.",
    lift: "deadlift",
    target: 315,
    unit: "lb",
    start: { weight: 245, reps: 5 },
    from: [185, 225, 245, 275, 295, 305],
    intro:
      "A 315 lb deadlift is three 45 lb plates on each side of a 45 lb bar. Enter a recent deadlift set to estimate when you could pull 315 lb for one rep.",
    sections: [
      {
        title: "Three plates a side",
        paragraphs: [
          "Load three 45 lb plates on each side: 45 + 3 × 45 + 3 × 45 = 315 lb. Standard 45 lb plates are all about the same diameter, so the bar starts at the same height as it does with a single 45. Use collars, especially if the plates leave room to slide.",
        ],
      },
      {
        title: "Make every pull start from the same position",
        paragraphs: ["Deadlifts begin with the bar at rest, so the setup determines much of the lift."],
        list: [
          "Stand with the bar over the middle of your feet, about an inch from your shins.",
          "Hinge down and grip the bar just outside your legs, or choose a sumo stance with your hands inside your legs.",
          "Brace, pull the slack out of the bar until you hear the plates touch the inside of the collars, and keep your back neutral.",
          "Push the floor away and keep the bar close to your legs until you're standing upright.",
          "Lower the bar with control and reset before the next rep.",
        ],
      },
      {
        title: "Keep your grip from limiting the lift",
        paragraphs: [
          "Many lifters find their hands give out before their legs and back somewhere between 225 and 315 lb. Use chalk if your gym allows it, and hold the last rep of lighter sets for a couple of seconds.",
          "For your heaviest sets, a hook grip or lifting straps can let you train the deadlift itself. Keep some strap-free work in your week so your grip continues to improve.",
        ],
      },
      {
        title: "Manage fatigue from heavy deadlifts",
        paragraphs: [
          "Heavy deadlifts are tiring, so one main deadlift session a week is enough for many people, with a second lighter hinge such as Romanian deadlifts. Avoid taking every set to failure.",
          "Deadlift estimates from high-rep sets can be less reliable because form often changes as you tire. Use a set of three to five clean reps for the calculator, and stop sets when your back starts to round.",
        ],
      },
    ],
    week: [
      ["Monday", "Deadlift, 4 sets of 3–5; chest-supported row, 3 sets of 10; farmer's carry, 3 rounds"],
      ["Wednesday", "Back squat, 3 sets of 5–6; bench press, 3 sets of 6–8"],
      ["Friday", "Romanian deadlift, 3 sets of 8; lat pulldown, 3 sets of 10; back extension, 2 sets of 12"],
    ],
    faq: [
      ["How many plates is a 315 lb deadlift?", "Three 45 lb plates on each side of a 45 lb bar."],
      [
        "What is 315 lb in kg?",
        "315 lb is about 142.88 kg. In a kilogram gym, 140 kg is a 20 kg bar with three 20 kg plates on each side.",
      ],
      [
        "Should I deadlift conventional or sumo to reach 315 lb?",
        "Either counts. Choose the stance that feels strongest and most comfortable, and practise it consistently.",
      ],
    ],
    reading: [
      { href: "/exercises/deadlift/", label: "deadlift technique" },
      { href: "/blog/how-to-increase-your-deadlift/", label: "how to increase your deadlift" },
      { href: "/blog/grip-strength/", label: "improving grip strength" },
    ],
  },
  {
    slug: "135-lb-overhead-press",
    name: "135 lb overhead press",
    title: "135 lb overhead press: one-plate press calculator",
    description:
      "A 135 lb overhead press is one 45 lb plate on each side of a 45 lb bar. Estimate when you'll press it and see a weekly plan for strict overhead pressing.",
    blurb: "One 45 lb plate a side overhead, with strict pressing technique and small progress steps.",
    lift: "overhead-press",
    target: 135,
    unit: "lb",
    start: { weight: 95, reps: 5 },
    from: [65, 75, 85, 95, 105, 115, 125],
    intro:
      "A 135 lb overhead press, often called a one-plate press, is one 45 lb plate on each side of a 45 lb bar. Enter a recent strict press to estimate when you'll reach it.",
    sections: [
      {
        title: "A smaller lift with slower jumps",
        paragraphs: [
          "The overhead press usually moves the least weight of the main barbell lifts. Going from 115 to 120 lb is more than a 4% increase, so lifters often need several weeks to earn a single jump.",
          "Use fractional plates if you have them, or progress by adding reps. Once you can press a weight for three sets of eight, add 5 lb and start again at three sets of five.",
        ],
      },
      {
        title: "Strict press technique",
        paragraphs: [
          "Count a strict press only when your legs don't help drive the bar. If you dip and drive with your knees, it's a push press.",
        ],
        list: [
          "Start with the bar on the front of your shoulders, hands just outside shoulder width, and forearms vertical.",
          "Squeeze your glutes and brace your stomach so your ribs don't flare.",
          "Move your head back slightly and press the bar straight up.",
          "Once the bar passes your forehead, bring your head forward so the bar finishes over the middle of your feet.",
          "Lower the bar under control to your shoulders.",
        ],
      },
      {
        title: "Train the press twice a week",
        paragraphs: [
          "Pair a heavier day of sets of three to five with a lighter day of sets of eight to ten. Seated dumbbell presses, lateral raises and triceps work add volume without as much fatigue as more heavy barbell pressing.",
          "If overhead pressing bothers your shoulders, reduce the range or try a landmine press while you build strength, and get persistent pain checked by a professional.",
        ],
      },
      {
        title: "Prepare for a 135 lb attempt",
        paragraphs: [
          "Warm up with the empty bar, then 65, 85, 105 and 120 lb, doing fewer reps as the bar gets heavier. Rest two to three minutes before the attempt. Take the bar from a rack set at about upper-chest height so you don't have to clean it first.",
        ],
      },
    ],
    week: [
      ["Monday", "Overhead press, 5 sets of 3–5; pull-ups, 3 sets of 6–10; lateral raise, 3 sets of 12–15"],
      ["Wednesday", "Bench press, 3 sets of 6–8; barbell row, 3 sets of 8"],
      [
        "Friday",
        "Seated dumbbell press, 3 sets of 8–10; overhead press with lighter weight, 2 sets of 8; triceps extensions, 3 sets of 12",
      ],
    ],
    faq: [
      ["What is a one-plate overhead press?", "Usually 135 lb: one 45 lb plate on each side of a 45 lb bar, about 61.23 kg."],
      [
        "Does a push press count as a 135 lb overhead press?",
        "A push press uses leg drive to move the bar, so it's recorded separately. This page and its calculator are about the strict press.",
      ],
      [
        "Why is my overhead press so much lower than my bench press?",
        "The standing press has no bench to support you, and your shoulders do more of the work. Most lifters press considerably less overhead than they bench.",
      ],
    ],
    reading: [
      { href: "/exercises/overhead-press/", label: "overhead press technique" },
      { href: "/guides/progressive-overload/", label: "progressive overload" },
      { href: "/tools/rpe-chart/", label: "the RPE chart" },
    ],
  },
];

export const milestonePath = (m: Pick<LiftingMilestone, "slug">) => `/tools/${m.slug}/`;
