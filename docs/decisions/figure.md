# The 3D figure

Melvin, 2026-12-26: "take a look at the 3d character and see if you can improve it. Make it look more anatomically
correct for men and women. Men should have more of the muscular hour glass shape and women … more feminine but still
athletic". He was shown several builds and picked **Athlete** for both, kept **the wireframe** ("I don't want to see
textures rendered. I still like the wireframe the best") and asked for it to be the default everywhere, still pictures
included. This file holds how the figure is drawn; what each exercise looks like is still
[Borrowed from Gradelings](borrowed-from-gradelings.md) (demos) and [Training engine](training-engine.md) (the audits).

## Rules

- **Wireframe by default, everywhere:** the live demos, the home page, the recovery map, the health twin, share cards,
  stills, preview cards and Pinterest clips. The default skin is Classic cyan (`DEFAULT_SKIN` is `holo`); the other
  skins stay a choice in Settings ([Delightful extras](delightful-extras.md)).
- **A plain athletic mannequin.** No face, and no nipples, navel or groin detail on either body. The man is a V: wide
  shoulders and lats, a narrow waist, full arms and legs. The woman is athletic: a waist, and hips no wider than her
  chest and shoulders (the 2026-11-11 rule, still tested).
- **Breathing is barely there** (Melvin, 2026-12-26: "Make breathing more subtle, it's way too exaggerated"). The chest
  moves about 1 cm from full to empty and the shoulders rise with it by about the same (`BREATH` in `pose.ts`, `SHOULDER_RISE` in
  `natural.ts`). `figure.test.ts` holds the chest between 0.8 and 1.8 cm, so it can't creep back up. Lean mode and
  reduced motion show no breathing.
- **Movement eases in and out** (Melvin, 2026-12-26: "they look too stiff"). Reps start and stop softly, the hands and
  the bar lead, and the head and loose limbs follow a moment later.
- **Hands do what the lift asks.** Fingers close round a bar, handle, cable or dumbbell; palms lie flat in a push-up or
  a plank; free hands are relaxed. Reverse flys (bent-over, seated and incline) hold the dumbbells palms in, handles
  front to back, the same as a lateral raise, so the weights stay level as the arms open (Melvin, 2026-12-28: they
  stood on end).
- **Nothing passes through anything.** The bar rests on the skin (on the upper back in a back squat, on the front of the
  shoulders with the elbows high in a front squat), stays centred on the lifter, and clears the head, thighs and shins on
  the way past. Feet stay planted where the exercise puts them, on the ball of the foot when the heel is up, and toes don't
  go through the floor.
- **Knees and hands stay above the floor in a burpee** (Melvin, 2026-12-30: "fix the knees dipping into the floor on
  burpees"; the thighs went 6 cm under). When the feet jump back to a plank or in from it, the shoulders stay over the
  hands, the hips pike up and the feet leave the floor (`jumpedTo` on a `Key`, `keyframes` in `motions.ts`), in every
  burpee, squat thrust and devil press. A hand on the floor doesn't move while the chest trails the hips (`natural.ts`),
  and one coming off it keeps its palm level until the fingers have room to hang (`hands.ts`). A new move where the feet
  jump to a plank sets `jumpedTo`.
- **A kneeling knee rests on the floor, not in it** (Melvin, 2026-12-30: "fix these … thighs on knee push-ups, knee
  planks and the cobra stretch, and the head on handstand push-ups"; 5 to 6 cm under). A move on the knees or lying face
  down puts the ankle with `ankleBehind(body, knee, z)` and the knee at `KNEEL.knee` (`rig.ts`), never by eye: slack in the
  leg folds the knee down. A handstand push-up stops when the crown touches, and in a glute bridge the chin tucks as the
  hips rise (`layHead`).
- **Climbers, archers, hindu push-ups, nordics and the pigeon and World's Greatest stretches stay out of the floor too**
  (Melvin, 2026-12-31, "the other fixes"; they went 2.5 to 3.5 cm under, now under 1 cm). A **mountain climber** swings each thigh from the long leg behind to a knee under the chest,
  the shin trailing it, with the hips a little higher and the knees a little out as they pass, because a thigh is longer
  than a plank's hips are high. Its still picture is taken with the knee driven up (`still` on a `Motion`), not
  halfway, where the passing knees look like a bear crawl. An **archer or typewriter push-up** has the hands wide and goes over one until the other
  arm is straight. A **hindu push-up** comes up on straight legs. The **band-assisted nordic**'s band comes from overhead
  to the chest, as its setup says, so the hands are free to catch the floor. A **reverse
  Nordic** leans back from the knees (it used to play the Nordic curl, leaning forward). Pigeon's front shin lies across the floor. Still
  1.5 to 2 cm: the thighs at the far end of an ab-wheel or ring rollout and a deficit push-up, and a forearm in a plank hip
  twist and a knee plank.

## How it's built

- **The exercises' motions are untouched.** `motions.ts`, `stretchMotions.ts` and `dance.ts` still say where the joints
  go, and the new body follows them, so every existing animation works and a new exercise needs nothing extra. Some motions
  run past 0 to 1 (cleans, snatches, travelling push-ups), so code that samples one uses `spanOf` and `samples` (`mesh.ts`).
- **`perform(exerciseId, body, figure)`** (`src/lib/demo/figure/index.ts`) is the one way to draw a lifter. The live
  engine, the share-card still, the clips and the recovery map all go through it, so they can't disagree. It adds, in
  order: bar contact and clearance (`barRest.ts`), feet and the head on the floor (`footing.ts`), hands (`hands.ts`),
  natural timing (`natural.ts`) and the skin (`pose.ts`).
- **The two bodies are baked offline** by `scripts/figure-bake.mjs` (with `scripts/figure/`; about a minute, no
  randomness) from a CC0 MakeHuman body (licence in `public/lab/glb/LICENSE.txt`) into `src/lib/demo/figure/data/`:
  one smooth mesh each with three hand shapes, packed as text in a module of its own. Never edit those files by hand:
  change the recipe in the script and run it again.
- **Loaded only when a figure is drawn** (`loadFigure`, a dynamic import of one body, about 107 KB compressed), and part
  of the app bundle, so demos work offline and in both phone apps. Pure web code, so Android, iOS and the web get it
  together.
- **Shape the figure like me** ([Health twin](health-twin.md)) works on the new bodies: `bodyShape.ts` still turns height,
  weight, body fat and tape measurements into a `Body`, and `fitSkin` in `pose.ts` fits the mesh to it.

## Redrawing the pictures

After a change to the figure, redraw everything that shows it:

```bash
STILLS=1 npm run build:static
node scripts/og-images.mjs            # cards, stills and article figures; GPU=1 on a Mac takes two minutes
node scripts/site-screenshots.mjs     # home page screens
node scripts/article-screens.mjs      # app screens in guides and posts
node scripts/weekly-email-shots.mjs   # weekly emails
node scripts/play-capture.mjs         # Google Play screens; then PLAY_LANG=es (fr, de, it, ja, pt, ko, pl, tr)
node scripts/play-compose.mjs && node scripts/play-video.mjs && node scripts/email-images.mjs
node scripts/play-promotions.mjs      # Google Play events
```

`GPU=1` (`GL_ARGS` in `scripts/helpers.mjs`) draws on the Mac's own graphics chip instead of in software: the same
picture, about ten times faster. `SHOT_DAY=2026-11-18` makes the app screens an ordinary week, so a run in December
doesn't put holiday cards on them.
