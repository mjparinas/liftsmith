import { BODYFAT_EN } from "@/components/site/BodyFatCalculator";
import { FFMI_EN } from "@/components/site/FfmiCalculator";
import { HRZONE_EN } from "@/components/site/HeartRateZoneCalculator";
import { INTERVAL_EN } from "@/components/site/IntervalTimer";
import { RPE_EN } from "@/components/site/RpeChart";
import { STANDARDS_EN } from "@/components/site/StrengthStandards";
import { TRAINMAX_EN } from "@/components/site/TrainingMaxCalculator";

import type { ToolPageText } from "../types";
import type { ExtraTools } from "./types";

// English page words for the seven batch-3 tools (the live English pages are still under src/app/tools/).
// Other languages translate from this file into extra/<lang>.ts.

const rpePage: ToolPageText = {
  title: "RPE chart: weight for every rep count and RPE",
  description:
    "An RPE and RIR chart: enter your one-rep max and see the weight for 1 to 12 reps at RPE 6.5 to 10, or the percentage of your max for each.",
  name: "RPE chart",
  intro: "How heavy should a set of 5 at RPE 8 be? Enter your one-rep max and read the weight off the chart, or switch to percentages.",
  sticky: "Every set's weight, worked out",
  mid: {
    title: "Skip the chart in the gym",
    body: "{app} sets each set's weight from your reps in reserve target and adjusts it from how your last set went.",
    button: "Plan my workout",
  },
  end: {
    title: "Train by effort, without the math",
    body: "{app} plans your sets by reps in reserve, steps the target down through each training block, and moves the weight when you've earned it.",
  },
  faq: [
    [
      "What does RPE mean in lifting?",
      "Rate of perceived exertion: how hard a set was on a 1 to 10 scale. In lifting, RPE 10 means you couldn't have done another rep, RPE 9 means one more was left, RPE 8 means two, and so on.",
    ],
    [
      "What's the difference between RPE and RIR?",
      "They measure the same thing from opposite ends. RIR is reps in reserve, the reps you had left. RPE is 10 minus RIR, so RPE 8 is 2 RIR. Many lifters find counting reps left easier than rating effort.",
    ],
    [
      "What RPE should I train at?",
      "Most working sets land between RPE 7 and 9 (1 to 3 reps left). That's hard enough to build strength and muscle, and leaves enough in the tank to recover for the next session. Save RPE 10 for the occasional test.",
    ],
    [
      "Why doesn't the chart match my real sets?",
      "The chart comes from one-rep max formulas, which fit most lifters on most lifts but not everyone. If you're better at high reps than the chart expects, trust your sets over the table.",
    ],
  ],
  more: {
    heading: "How to use an RPE chart",
    paragraphs: [
      "Find the row for the reps you're doing and the column for the effort you want. The cell is the weight. A set of 5 at RPE 8 is really a 7-rep effort (5 done, 2 left), so it's the weight you could lift 7 times to failure.",
      'The numbers come from the same one-rep max estimate as our one-rep max calculator: an average of Brzycki, Epley and a newer weight-dependent equation up to 10 reps to failure, and Mayhew, Wathan and the newer equation above that. Half steps (RPE 8.5) mean "maybe one more rep".',
    ],
  },
  reading: [
    { href: "/guides/reps-in-reserve/", label: "reps in reserve" },
    { href: "/tools/one-rep-max-calculator/", label: "the one-rep max calculator" },
    { href: "/blog/should-you-train-to-failure/", label: "should you train to failure?" },
  ],
};

const standardsPage: ToolPageText = {
  title: "Strength standards: how strong am I?",
  description:
    "See how your bench, squat, deadlift, press or row compares with trained lifters of your body weight, age and sex, from any set you've done.",
  name: "Strength standards",
  intro:
    "How strong am I? Enter a recent set of a big lift and see where it stands against trained lifters like you: same body weight, adjusted for age and sex.",
  sticky: "Track your strength score",
  mid: {
    title: "Watch your standing climb",
    body: "{app} scores every lift you log against the same standards, so you can see which lifts are ahead and which need work.",
    button: "Start tracking free",
  },
  end: {
    title: "Close the gaps in your strength",
    body: "{app} sees which lifts lag behind and plans more work for those muscles, with the right weight for every set.",
  },
  faq: [
    [
      "What is a good bench press for my weight?",
      "A trained lifter who's been at it a year or two usually benches a little over their body weight for one rep if they're a man, and around two thirds of it if they're a woman. Pick Bench press above to see the numbers for your own weight and age.",
    ],
    [
      "Why does body weight matter?",
      "Heavier lifters can lift more in absolute terms, so comparing a 60 kg lifter's squat with a 100 kg lifter's isn't fair. The standards scale with your body weight.",
    ],
    [
      "Why adjust for age and sex?",
      "Strength peaks between about 23 and 40 and drops slowly after that, and women typically lift about three quarters of what men of the same weight lift on lower-body lifts and about two thirds on upper-body lifts. Adjusting compares you with lifters like you.",
    ],
    [
      "Is this a ranking of real lifters?",
      "No. It's an estimate from typical standards: a model of where trained lifters fall, not a database of real people's lifts. Use it to see which lifts are ahead and which lag, not as an exact rank.",
    ],
  ],
  more: {
    heading: "How the standards work",
    paragraphs: [
      "Your set becomes an estimated one-rep max, the same way as in our one-rep max calculator. That's compared with what a typical intermediate lifter of your body weight lifts on the same exercise, adjusted for age (a little under 23, about 1.2% a year after 40, more after 60) and sex. Trained lifters spread out around that standard, so the result is the share of them you're likely stronger than.",
      "The table shows the one-rep max at each step of that spread for you. The 50th percentile is the typical intermediate; the 90th is a strong lifter after several years of steady training.",
    ],
  },
  reading: [
    { href: "/tools/one-rep-max-calculator/", label: "the one-rep max calculator" },
    { href: "/blog/how-much-weight-should-i-lift/", label: "finding your starting weights" },
    { href: "/blog/strength-training-over-40/", label: "strength training over 40" },
  ],
};

const bodyFatPage: ToolPageText = {
  title: "Body fat calculator: the tape measure method",
  description:
    "Estimate your body fat percentage from your waist, neck, hips and height with the US Navy method, in centimetres or inches, with the usual categories.",
  name: "Body fat calculator",
  intro: "Your body fat percentage from a tape measure and your height, with the US Navy method: no scale, calipers or scan needed.",
  sticky: "Track body fat with your lifts",
  mid: {
    title: "Your measurements, turned into a trend",
    body: "Log your waist and neck in {app} and one tap saves today's body fat, which keeps your calories, FFMI and coach's notes accurate.",
    button: "Start free",
  },
  end: {
    title: "Lose fat, keep the muscle",
    body: "{app} plans your training around recovery and progress, and its coach notices when your waist or body fat moves the wrong way.",
  },
  faq: [
    [
      "How accurate is the tape measure method?",
      "For most people it lands within 3 to 4 percentage points of a DEXA scan. It tends to read very muscular lifters a little high, because a thick neck and a muscular waist look like fat to the formula. Used the same way each time, it's good for tracking change.",
    ],
    [
      "Where do I measure?",
      "Waist at the belly button, relaxed, after breathing out. Neck just below the Adam's apple, with the tape sloping down slightly at the front. Women also measure the hips at the widest point. Take each one three times and use the middle number.",
    ],
    [
      "What's a healthy body fat percentage?",
      "The American Council on Exercise puts average at about 18 to 24% for men and 25 to 31% for women, fit at 14 to 17% and 21 to 24%, and athletes lower still. Essential fat is about 2 to 5% for men and 10 to 13% for women.",
    ],
    [
      "How often should I measure?",
      "Once a week or two, at the same time of day and before you eat. Day-to-day changes are mostly water.",
    ],
  ],
  more: {
    heading: "The formula",
    paragraphs: [
      "The method was published by Hodgdon and Beckett for the US Navy in 1984. For men, body fat is 495 ÷ (1.0324 − 0.19077 × log(waist − neck) + 0.15456 × log(height)) − 450, in centimetres. For women it uses waist + hips − neck, with its own constants. Inches are converted to centimetres first.",
    ],
  },
  reading: [
    { href: "/tools/ffmi-calculator/", label: "the FFMI calculator" },
    { href: "/tools/tdee-calculator/", label: "the TDEE calculator" },
    { href: "/tools/macro-calculator/", label: "the macro calculator" },
  ],
};

const ffmiPage: ToolPageText = {
  title: "FFMI calculator: fat-free mass index",
  description:
    "Work out your fat-free mass index from your weight, height and body fat, normalized to 1.8 m, with bands for men and women and how much lean mass reaches the next one.",
  name: "FFMI calculator",
  intro:
    "Fat-free mass index: how much muscle you carry for your height, which BMI can't tell you, and how much lean mass reaches the next band.",
  sticky: "Watch your lean mass grow",
  mid: {
    title: "Your FFMI, from your own weigh-ins",
    body: "{app} works out your FFMI from your latest weigh-in and body fat, and tells you how much lean mass reaches the next band.",
    button: "Start free",
  },
  end: {
    title: "Build the muscle, then keep it",
    body: "{app} plans your training in blocks, adds weight and reps when you've earned them, and deloads before fatigue costs you.",
  },
  faq: [
    [
      "What is a good FFMI?",
      "For men, about 18 to 20 is average, 20 to 22 above average, 22 to 23 excellent and 23 to 25 superior. Women's bands run about 4 lower. These are rough guides lifters use.",
    ],
    [
      "What is the natural FFMI limit?",
      "A 1995 study by Kouri and colleagues found that drug-free lifters rarely went above a normalized FFMI of 25, while many who used steroids did. A few people pass it naturally, so it's a guide, not a test.",
    ],
    [
      "What does normalized FFMI mean?",
      "Taller people carry more lean mass for their height, so the normalized figure adds 6.1 × (1.8 − your height in metres). That makes lifters of different heights comparable.",
    ],
    [
      "Why FFMI instead of BMI?",
      "BMI can't tell muscle from fat, so muscular lifters often read as overweight. FFMI only counts lean mass, so it shows muscle.",
    ],
  ],
  more: {
    heading: "How it's worked out",
    paragraphs: [
      "Lean mass is your weight × (1 − body fat ÷ 100). FFMI is lean mass in kilograms divided by height in metres squared, and normalized FFMI adds 6.1 × (1.8 − height). Pounds and inches are converted first. It's only as good as your body fat number, so measure that the same way each time.",
    ],
  },
  reading: [
    { href: "/tools/body-fat-calculator/", label: "the body fat calculator" },
    { href: "/tools/macro-calculator/", label: "the macro calculator" },
    { href: "/tools/strength-standards/", label: "strength standards" },
  ],
};

const hrPage: ToolPageText = {
  title: "Heart rate zone calculator: your five zones",
  description:
    "Work out your maximum heart rate from your age and your five training zones, as a share of max or of heart rate reserve with your resting heart rate.",
  name: "Heart rate zone calculator",
  intro:
    "Your maximum heart rate and five training zones, from your age or your own maximum, with heart rate reserve if you know your resting heart rate.",
  sticky: "Heart rate on every set",
  mid: {
    title: "Live heart rate while you lift",
    body: "{app} reads a chest strap or your watch during workouts, shows your heart rate on every set and can end rest early once you've recovered.",
    button: "Start free",
  },
  end: {
    title: "Rest as long as you need, not longer",
    body: "{app} times your rest, reads your recovery from your heart rate and sleep, and adjusts the day's workout to match.",
  },
  faq: [
    [
      "How is maximum heart rate worked out?",
      "From age with the Tanaka formula, 208 − 0.7 × age, which is more accurate for adults than the older 220 − age. Formulas can be 10 bpm out either way, so if a hard effort has taken you higher, use that number instead.",
    ],
    [
      "What is heart rate reserve?",
      "The gap between your resting and maximum heart rate. Zones worked out from it (the Karvonen method) follow your fitness: as your resting heart rate drops, your zones shift.",
    ],
    [
      "What are the five zones for?",
      "Zone 1 is recovery and warm-ups, zone 2 easy cardio you could talk through, zone 3 steady harder work, zone 4 hard intervals, and zone 5 all-out efforts of a minute or two.",
    ],
    [
      "How does heart rate help with lifting?",
      "Between heavy sets, your heart rate dropping back to about the top of zone 2 is a good sign you're ready for the next one. It also shows how hard a circuit or conditioning finisher really was.",
    ],
  ],
  more: {
    heading: "The zones",
    paragraphs: [
      "Zones run from 50 to 60, 60 to 70, 70 to 80, 80 to 90 and 90 to 100% of maximum heart rate. With heart rate reserve, each percentage is of the gap between resting and maximum, added to your resting heart rate.",
    ],
  },
  reading: [
    { href: "/tools/interval-timer/", label: "the interval timer" },
    { href: "/tools/tdee-calculator/", label: "the TDEE calculator" },
    { href: "/blog/", label: "the blog" },
  ],
};

const intervalPage: ToolPageText = {
  title: "Interval timer: EMOM, Tabata and custom rounds",
  description:
    "A free online interval timer for EMOM, Tabata and your own work and rest rounds, with a count-in, sounds before every change and no sign-up.",
  name: "Interval timer",
  intro:
    "EMOM, Tabata or your own work and rest rounds, with a five-second count-in and a sound before every change. It keeps time even in a background tab.",
  sticky: "The timer that starts itself",
  mid: {
    title: "A rest timer that starts itself",
    body: "In {app} the rest timer starts the moment you log a set, counts down on your lock screen and watch, and the interval timer is one tap away.",
    button: "Start free",
  },
  end: {
    title: "Finish strong",
    body: "{app} plans your lifting and adds conditioning finishers when you have time, with every set and round logged.",
  },
  faq: [
    [
      "What is an EMOM?",
      "Every minute on the minute: at the start of each minute you do a set, and you rest for whatever's left of it. Faster sets mean more rest. Ten rounds is ten minutes.",
    ],
    [
      "What is a Tabata workout?",
      "Eight rounds of 20 seconds of hard work and 10 seconds of rest, four minutes in all. It comes from Izumi Tabata's 1996 study of interval training.",
    ],
    [
      "Does the timer keep going if I switch tabs?",
      "Yes. It works out where you are from the start time, so a background tab or a sleeping screen doesn't throw it off. Sounds may wait until you come back, depending on your browser.",
    ],
    ["Does it cost anything?", "No. It's free, needs no account, and nothing you enter is stored or sent."],
  ],
  reading: [
    { href: "/tools/heart-rate-zone-calculator/", label: "the heart rate zone calculator" },
    { href: "/tools/warm-up-calculator/", label: "the warm-up calculator" },
    { href: "/blog/", label: "the blog" },
  ],
};

const trainingMaxPage: ToolPageText = {
  title: "Training max calculator: four-week waves",
  description:
    "Work out your training max and every main set for four-week waves on the squat, bench, deadlift and press: fives, threes, five-three-one and a light week.",
  name: "Training max calculator",
  intro:
    "Your training max and every main set for four-week waves on the squat, bench press, deadlift and overhead press, rounded to plates you can load.",
  sticky: "Waves that move themselves",
  mid: {
    title: "The whole program, run for you",
    body: "{app}'s free Training max waves program works out these sets each week, logs your last-set reps and raises your training max when you've earned it.",
    button: "Start free",
  },
  end: {
    title: "Slow, steady, strong",
    body: "{app} runs fixed programs like this one for free, with plates drawn for every set and a rest timer that starts itself.",
  },
  faq: [
    [
      "What is a training max?",
      "A number a bit under your real one-rep max, usually 90% of it, that all the week's percentages come from. Starting lighter than your best leaves room to progress for months.",
    ],
    [
      "How do the four weeks work?",
      "Week 1 is three sets of five at 65, 75 and 85% of the training max. Week 2 is threes at 70, 80 and 90%. Week 3 is five, three and one at 75, 85 and 95%. The last set of each of those weeks is for as many clean reps as you can. Week 4 is light, at 40 to 60%.",
    ],
    [
      "When do I raise the training max?",
      "After each four weeks: about 2.5 kg (5 lb) on the bench and press and 5 kg (10 lb) on the squat and deadlift. If you miss the reps on the last sets, drop it to 90% of where it was.",
    ],
    [
      "Where does this come from?",
      "The waves follow a popular program by Jim Wendler; its name belongs to its owner. This calculator and our program are our own take on the idea.",
    ],
  ],
  reading: [
    { href: "/tools/one-rep-max-calculator/", label: "the one-rep max calculator" },
    { href: "/tools/plate-calculator/", label: "the plate calculator" },
    { href: "/tools/warm-up-calculator/", label: "the warm-up calculator" },
  ],
};

/** English reference for translators (not loaded by LocalToolView). */
export const EN_EXTRA: ExtraTools = {
  "rpe-chart": { page: rpePage, ui: RPE_EN },
  "strength-standards": { page: standardsPage, ui: STANDARDS_EN },
  "body-fat-calculator": { page: bodyFatPage, ui: BODYFAT_EN },
  "ffmi-calculator": { page: ffmiPage, ui: FFMI_EN },
  "heart-rate-zone-calculator": { page: hrPage, ui: HRZONE_EN },
  "interval-timer": { page: intervalPage, ui: INTERVAL_EN },
  "training-max-calculator": { page: trainingMaxPage, ui: TRAINMAX_EN },
};
