// Public calculator and test pages. Its own file so /llms.txt can list them without loading the sitemap's engine imports.
export const TOOL_PAGES = [
  {
    path: "/tools/workout-generator/",
    name: "Workout generator",
    blurb: "A free workout for your equipment, your time and what you want to train, with sets, reps and why for each exercise.",
  },
  {
    path: "/tools/plate-calculator/",
    name: "Plate calculator",
    blurb: "Which plates go on each side of the bar for any weight, with the plates you own.",
  },
  {
    path: "/tools/one-rep-max-calculator/",
    name: "One-rep max calculator",
    blurb: "Your estimated max from any set, with a reps-to-weight table and every formula's answer.",
  },
  {
    path: "/tools/warm-up-calculator/",
    name: "Warm-up calculator",
    blurb: "The warm-up sets for any working weight on the squat, bench, deadlift, press or row, with the plates for each.",
  },
  {
    path: "/tools/rpe-chart/",
    name: "RPE chart",
    blurb: "The weight for every rep count at every RPE and reps in reserve, from your one-rep max.",
  },
  {
    path: "/tools/strength-standards/",
    name: "Strength standards",
    blurb: "How strong am I? One lift against lifters of your body weight, age and sex.",
  },
  {
    path: "/tools/dots-calculator/",
    name: "DOTS calculator",
    blurb: "Your powerlifting total scored for body weight, so lifters of any size can compare.",
  },
  {
    path: "/tools/tdee-calculator/",
    name: "TDEE calculator",
    blurb: "Calories a day to maintain, cut or lean bulk, with a protein range for lifters.",
  },
  {
    path: "/tools/wilks-calculator/",
    name: "Wilks calculator",
    blurb: "Your total scored with Wilks, IPF GL points and DOTS, and how far the next level is.",
  },
  {
    path: "/tools/macro-calculator/",
    name: "Macro calculator",
    blurb: "Protein, fat and carbs to lose fat, maintain or build muscle, with protein set for lifters.",
  },
  {
    path: "/tools/body-fat-calculator/",
    name: "Body fat calculator",
    blurb: "Your body fat from a tape measure and your height, with the US Navy method.",
  },
  {
    path: "/tools/ffmi-calculator/",
    name: "FFMI calculator",
    blurb: "How much muscle you carry for your height, and the lean mass to the next band.",
  },
  {
    path: "/tools/heart-rate-zone-calculator/",
    name: "Heart rate zone calculator",
    blurb: "Your maximum heart rate and five zones, from your age and resting heart rate.",
  },
  {
    path: "/tools/interval-timer/",
    name: "Interval timer",
    blurb: "EMOM, Tabata or your own work and rest rounds, with a count before every change.",
  },
  {
    path: "/tools/training-max-calculator/",
    name: "Training max calculator",
    blurb: "Every main set for four-week waves on the squat, bench, deadlift and press.",
  },
  {
    path: "/tools/lifting-goal-calculator/",
    name: "Lifting goal calculator",
    blurb: "How long it may take to reach a target lift, from a recent set and your experience.",
  },
  {
    path: "/tools/weight-converter/",
    name: "Gym weight converter",
    blurb: "Kilograms to pounds and back, with common dumbbells, plates, bars and kettlebells.",
  },
  {
    path: "/tools/protein-calculator/",
    name: "Protein calculator",
    blurb: "Your daily protein from your body weight, age and goal, spread across your meals.",
  },
  {
    path: "/tools/30-second-chair-stand-test/",
    name: "30-second chair stand test",
    blurb: "A 30-second timer for chair stands, with published ranges by age.",
  },
  {
    path: "/tools/one-leg-balance-test/",
    name: "One-leg balance test",
    blurb: "Time a one-leg stand with eyes open or closed and compare it with published times.",
  },
  {
    path: "/tools/dead-hang-test/",
    name: "Dead hang test",
    blurb: "Time your dead hang and compare it with a published study of adults.",
  },
] as const;
