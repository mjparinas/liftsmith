import type { Article } from "../articles";

// Blog, part eight: stretching. Cool-down stretches after lifting, dynamic versus static stretching,
// a rest-day routine and tight hips. Stretches link to their pages in the public stretching library.
export const BLOG_H: Article[] = [
  {
    slug: "stretches-after-lifting",
    kind: "blog",
    title: "Stretches after lifting: a 5-minute cool-down that's worth it",
    description:
      "Should you stretch after lifting? What a cool-down actually does, a 5-minute routine for the muscles you trained, and how long to hold each stretch.",
    date: "2026-11-11",
    tag: "Recovery",
    cta: "stretch",
    body: [
      {
        p: "Most lifters rack the bar and head for the door. A few minutes of stretching on the way out won't make or break your progress, but it's the easiest time of day to work on flexibility: your muscles are warm, you're already in the gym, and the routine can target exactly what you just trained.",
      },
      { h2: "What a cool-down does (and doesn't) do" },
      {
        ul: [
          "**It does improve flexibility over time.** Regular static stretching increases how far you can comfortably move, and warm muscles stretch more easily.",
          "**It does help you wind down.** Slow breathing in a long hold brings your heart rate down and marks the end of the session.",
          "**It doesn't prevent soreness.** Reviews of the research (Herbert and colleagues, Cochrane, 2011) found stretching after exercise makes almost no difference to next-day soreness. See [should you train when sore](/blog/should-you-train-when-sore/).",
        ],
      },
      { h2: "How to stretch after a workout" },
      {
        ol: [
          "**Pick the muscles you trained.** Three to five stretches is plenty.",
          "**Hold each one for 30 to 45 seconds,** each side for one-sided stretches.",
          "**Go to a mild pull, not pain.** Breathe out slowly and let the stretch deepen on its own.",
          "**Keep it to about five minutes.** That's enough to do it every time.",
        ],
      },
      { cta: "stretch" },
      { h2: "A cool-down for each kind of day" },
      {
        ul: [
          "**Push day (chest, shoulders, triceps):** [doorway chest stretch](/stretches/doorway-chest-stretch/), [cross-body shoulder stretch](/stretches/cross-body-shoulder-stretch/), [overhead triceps stretch](/stretches/overhead-triceps-stretch/), [child's pose](/stretches/childs-pose/).",
          "**Pull day (back, biceps):** [kneeling lat stretch](/stretches/kneeling-lat-stretch/), [thread the needle](/stretches/thread-the-needle/), child's pose, [hands-behind-back stretch](/stretches/hands-behind-back-stretch/).",
          "**Leg day:** [standing quad stretch](/stretches/standing-quad-stretch/), [half-kneeling hip flexor stretch](/stretches/half-kneeling-hip-flexor-stretch/), [lying hamstring stretch](/stretches/lying-hamstring-stretch/), [figure-four](/stretches/figure-four-stretch/), [wall calf stretch](/stretches/wall-calf-stretch/).",
          "**Full body:** [downward dog](/stretches/downward-dog/), [pigeon](/stretches/pigeon-stretch/), doorway chest stretch, [lying twist](/stretches/lying-twist/).",
        ],
      },
      { h2: "A cool-down made from your workout" },
      {
        p: "When you finish a workout in Liftsmith, the Done screen offers a **Cool down** for the muscles you just trained: about five minutes of holds, each with a line saying why it's there. A player times every stretch, tells you when to switch sides and shows each one on the same 3D figure as the exercise demos. You can drop any stretch, skip the whole thing, or turn the offer off in Settings.",
      },
      {
        p: "The [stretching and mobility library](/stretches/) has instructions and a demo for every stretch. If you want to prepare for your next session, try the [warm-up before squats](/stretches/warm-up-before-squats/) or the [warm-up before bench press](/stretches/warm-up-before-bench-press/).",
      },
    ],
    faq: [
      [
        "Should you stretch before or after lifting?",
        "Do dynamic moves before lifting to warm up, and save long static holds for after, when your muscles are warm and you're not about to lift heavy.",
      ],
      [
        "Does stretching after a workout reduce soreness?",
        "Not by much. Studies find stretching makes little difference to next-day soreness. Do it for flexibility and to wind down.",
      ],
    ],
  },
  {
    slug: "dynamic-vs-static-stretching",
    kind: "blog",
    title: "Dynamic vs static stretching: which to do and when",
    description:
      "The difference between dynamic and static stretching, which one belongs before lifting, which after, and whether static stretching makes you weaker.",
    date: "2026-11-11",
    tag: "Recovery",
    cta: "stretch",
    body: [
      {
        p: "There are two main kinds of stretching. **Dynamic** stretching moves a joint through its range again and again: leg swings, arm circles, walking lunges with a reach. **Static** stretching takes a muscle to a comfortable end position and holds it: a hamstring stretch for 30 seconds. Both are useful. They just belong at different times.",
      },
      { h2: "Dynamic stretching: before you lift" },
      {
        p: "Dynamic moves raise your temperature, wake up the muscles you're about to use and rehearse the positions you'll lift in. A few minutes of them, followed by lighter [warm-up sets](/blog/how-to-warm-up-for-lifting/) of your first lift, is the best warm-up there is.",
      },
      {
        ul: [
          "**For legs:** [leg swings](/stretches/leg-swings/), [bodyweight squats](/stretches/bodyweight-squats/), [side lunges](/stretches/side-lunges/), [toy soldiers](/stretches/toy-soldiers/), a [lunge with a reach](/stretches/lunge-with-a-reach/).",
          "**For upper body:** [arm circles](/stretches/arm-circles/), [band pull-aparts](/stretches/band-pull-aparts/), [scapular push-ups](/stretches/scapular-push-ups/), [open-book rotations](/stretches/open-book-rotations/).",
          "**To raise your pulse:** [marching](/stretches/marching-in-place/), [jumping jacks](/stretches/jumping-jacks/) or a few minutes on a rower.",
        ],
      },
      { cta: "stretch" },
      { h2: "Static stretching: after you lift, or on rest days" },
      {
        p: "Long holds are the best way to gain flexibility over time. They're most comfortable when you're warm, so the end of a workout or a rest day is the natural place for them.",
      },
      { h2: "Does static stretching make you weaker?" },
      {
        p: "Long static holds right before lifting can reduce strength and power slightly for a short while. A review by Behm and colleagues (2016) found the effect is small, and mostly comes from holds of 60 seconds or more per muscle. Short holds inside a full warm-up are fine. If a tight spot stops you getting into position, a quick static stretch first is better than lifting badly.",
      },
      { h2: "A simple rule" },
      {
        ol: [
          "**Before lifting:** 3 to 5 minutes of dynamic moves for today's muscles, then warm-up sets.",
          "**After lifting:** 3 to 5 static holds of 30 to 45 seconds for what you trained.",
          "**On rest days:** a longer session of static holds, if you want more flexibility.",
        ],
      },
      {
        p: "Liftsmith keeps the two apart for you: 25 warm-up moves and 23 cool-down holds, each with a 3D demo. **Warm up first** on Today builds a warm-up for today's plan, and the Done screen offers a cool-down for what you trained.",
      },
      {
        p: "Follow a complete sequence with the [warm-up before squats](/stretches/warm-up-before-squats/), [warm-up before deadlifts](/stretches/warm-up-before-deadlift/) or [warm-up before running](/stretches/warm-up-before-running/). The [stretching and mobility library](/stretches/) lists all the warm-up moves and cool-down holds by body area.",
      },
    ],
    faq: [
      [
        "Is dynamic stretching better than static stretching?",
        "Neither is better overall. Dynamic stretching is better before lifting; static stretching is better for building flexibility afterwards.",
      ],
      ["How long should I hold a static stretch?", "About 30 to 45 seconds per muscle, each side, at a mild pull rather than pain."],
    ],
  },
  {
    slug: "rest-day-stretching-routine",
    kind: "blog",
    title: "Rest day stretching: an 8-minute routine for lifters",
    description:
      "What to do on a rest day: an easy 8-minute full-body stretching routine for lifters, plus why light movement helps you recover for the next session.",
    date: "2026-11-11",
    tag: "Recovery",
    cta: "stretch",
    body: [
      {
        p: "Rest days are where you recover from training, but resting doesn't have to mean sitting still. A walk and a few minutes of easy stretching keep you moving, ease stiffness, and give you a calm habit on the days you don't lift. Nothing here is hard enough to cut into your recovery.",
      },
      { h2: "Why move on a rest day" },
      {
        ul: [
          "**Stiffness eases with movement.** Gentle stretching and walking often make sore muscles feel better, even if they don't speed up repair.",
          "**Flexibility builds with practice.** Rest days are the best time for longer holds.",
          "**It keeps the habit going.** Something small on off days makes training days easier to start.",
        ],
      },
      { h2: "The 8-minute routine" },
      {
        p: "Hold each stretch for 30 to 45 seconds, each side where it's one-sided. Breathe slowly and stay at a mild pull.",
      },
      {
        ol: [
          "[Cat and cow](/stretches/cat-cow/), slowly, 8 reps, to loosen your back.",
          "[Downward dog](/stretches/downward-dog-pedal/), pedalling your heels gently.",
          "[Half-kneeling hip flexor stretch](/stretches/half-kneeling-hip-flexor-stretch/), squeezing the glute of the back leg.",
          "[Pigeon](/stretches/pigeon-stretch/) or [figure-four](/stretches/figure-four-stretch/) for your glutes and hips.",
          "[Lying hamstring stretch](/stretches/lying-hamstring-stretch/) with a towel or band round your foot.",
          "[Doorway chest stretch](/stretches/doorway-chest-stretch/) for tight pecs and shoulders.",
          "[Thread the needle](/stretches/thread-the-needle/) for your upper back.",
          "[Child's pose](/stretches/childs-pose/) to finish, arms long.",
        ],
      },
      { cta: "stretch" },
      { h2: "Make it fit what you trained" },
      {
        p: "If yesterday was leg day, spend more of the routine on hips, hamstrings, quads and calves. After an upper-body day, favour the chest, lats and shoulders. See [how long muscles take to recover](/blog/how-long-do-muscles-take-to-recover/) for how long each muscle needs.",
      },
      {
        p: "Liftsmith does this on its own. On a rest day, Today's rest card offers **Stretch today**: about eight minutes of holds for what you trained in the last two days, or the whole body if you've had a break. A player times each one and tells you when to switch sides, and the **Stretch library** under Progress › All tools lets you pick any stretches you like, any day.",
      },
      {
        p: "For more choices, browse the [stretching and mobility library](/stretches/), including [hip stretches](/stretches/hips/), [hamstring stretches](/stretches/hamstrings/) and [back stretches](/stretches/back/).",
      },
    ],
    faq: [
      [
        "Is it OK to stretch every day?",
        "Yes. Gentle stretching is safe daily, and flexibility improves faster when you stretch most days.",
      ],
      [
        "What else should I do on a rest day?",
        "Walk, sleep well and eat enough protein. Save hard cardio and heavy lifting for training days.",
      ],
    ],
  },
  {
    slug: "stretches-for-tight-hips",
    kind: "blog",
    title: "Stretches for tight hips: help for lifters who sit all day",
    description:
      "Why hips get tight when you sit and lift, six stretches for hip flexors, glutes and inner thighs, and how better hip mobility helps your squat.",
    date: "2026-11-11",
    tag: "Recovery",
    cta: "stretch",
    body: [
      {
        p: "Sitting for most of the day keeps your hips bent for hours, and heavy squats and deadlifts load the same muscles hard. Put the two together and many lifters feel tight at the front of the hips, deep in the glutes, or both. A few targeted stretches, done often, make a real difference to how your hips feel and how easily you reach depth.",
      },
      { h2: "Where hip tightness comes from" },
      {
        ul: [
          "**Hip flexors** at the front shorten when you sit, which can make standing tall and locking out a deadlift feel stiff.",
          "**Glutes and deep hip rotators** get tight from training and from sitting on them.",
          "**Inner thighs** limit how wide and deep you can squat.",
        ],
      },
      { h2: "Six stretches for tight hips" },
      {
        ol: [
          "[Half-kneeling hip flexor stretch](/stretches/half-kneeling-hip-flexor-stretch/): one knee down, squeeze that side's glute and shift forward gently. 30 to 45 seconds each side.",
          "[Pigeon](/stretches/pigeon-stretch/): front shin across, back leg long, fold forward over the front leg.",
          "[Figure-four](/stretches/figure-four-stretch/): on your back, ankle over the opposite knee, pull the bottom leg in. A gentler pigeon.",
          "[Butterfly](/stretches/butterfly-stretch/): soles together, knees out, lean forward with a long back.",
          "[Side lunges](/stretches/side-lunges/): shift side to side to open the inner thighs, slowly, 8 reps each side.",
          "[Lunge with a reach](/stretches/lunge-with-a-reach/): a deep lunge with a twist and reach that moves the whole hip. Great before leg day.",
        ],
      },
      { cta: "stretch" },
      { h2: "Better hips, better squats" },
      {
        p: "If your squat depth is limited, stretching alone rarely fixes it. Combine it with practice in the bottom position: [goblet squats](/exercises/goblet-squat/) and [side-to-side squats](/exercises/cossack-squat/) teach depth under light load. Pair them with strength in the end range, like [Bulgarian split squats](/exercises/bulgarian-split-squat/). See [how to increase your squat](/blog/how-to-increase-your-squat/) for more.",
      },
      {
        tip: "Stretch your hips little and often: a minute or two after sitting for a long spell does more than one long session a week.",
      },
      { h2: "Find them in the stretch library" },
      {
        p: "Every one of these is in Liftsmith's stretch library (Progress › All tools), with a 3D demo and how-to. Search by name or muscle, or pick a muscle chip, tick the ones you want and press Start, any day, no workout needed.",
      },
      {
        p: "Read more about these and other movements in [hip stretches](/stretches/hips/), or try the [couch stretch](/stretches/couch-stretch/). Before leg day, follow the [warm-up before squats](/stretches/warm-up-before-squats/).",
      },
    ],
    faq: [
      [
        "How long does it take to loosen tight hips?",
        "Most people notice a difference within a few weeks of stretching most days. Holding each stretch 30 to 45 seconds is enough.",
      ],
      [
        "Should I stretch my hips before squatting?",
        "Do dynamic hip moves like leg swings and a lunge with a reach before squatting, and save long holds for afterwards.",
      ],
    ],
  },
];
