// The public stretching and mobility library (/stretches/ and its copies in every site language), built from the app's
// stretch library. Kept free of src/lib/seo.ts: seoAdditions/stretches.ts reads it for the sitemap.
import { stretch, STRETCHES, type Stretch } from "./stretches";
import type { Muscle } from "./types";

export type StretchPosition = "standing" | "kneeling" | "seated" | "lying" | "hands" | "hanging" | "machine";
export type StretchSetup = "wall" | "door" | "floor" | "support" | "cardio";

export interface StretchGuide {
  slug: string;
  position: StretchPosition;
  setup?: StretchSetup;
  /** The closest substitute, shown first among related stretches. */
  alt: string;
  /** English coaching notes: how to check the movement, and how to make it easier or harder. */
  tip: string;
  adjust: string;
}

const g = (slug: string, position: StretchPosition, alt: string, tip: string, adjust: string, setup?: StretchSetup): StretchGuide => ({
  slug,
  position,
  alt,
  tip,
  adjust,
  ...(setup ? { setup } : {}),
});

export const STRETCH_GUIDES: Record<string, StretchGuide> = {
  march: g(
    "marching-in-place",
    "standing",
    "jacks",
    "Start with an ordinary walking rhythm and lift your knees a little higher as you warm up. Swing the arm opposite each rising knee, and keep your torso upright so the movement stays comfortable.",
    "Marching is a low-impact choice when jumping bothers your joints or your neighbours. To raise your heart rate faster, switch to an easy jog in place and finish able to speak in full sentences.",
  ),
  jacks: g(
    "jumping-jacks",
    "standing",
    "march",
    "Land softly with your knees slightly bent and let your arms travel only as high as your shoulders allow. Check that there is clear space above and beside you before starting.",
    "For a quieter version, step one foot out to the side at a time while raising your arms. Once that feels easy, add a small jump and return both feet together between reps.",
  ),
  rower: g(
    "easy-cardio-warm-up",
    "machine",
    "march",
    "Set the machine to a light resistance and spend the first moments settling into a smooth rhythm. On a rower, push with your legs before pulling with your arms; on a bike, adjust the seat so your knees stay slightly bent at the bottom of the stroke.",
    "Use the talk test: you should be able to hold a conversation throughout. If no cardio machine is free, march in place instead.",
    "cardio",
  ),
  "arm-circles": g(
    "arm-circles",
    "standing",
    "arm-swings",
    "Begin with circles about the size of a plate and widen them gradually. Keep your ribs down and your shoulders away from your ears, and leave enough room on each side for your hands.",
    "If full circles pinch at the top, stay within the range where your shoulders feel smooth. Splitting the time evenly between forward and backward circles prepares the shoulders for both pressing and pulling.",
  ),
  "pull-aparts": g(
    "band-pull-aparts",
    "standing",
    "arm-swings",
    "Choose a light band and hold it at about shoulder width. Move your hands apart until the band reaches your chest, letting your shoulder blades come together, then return slowly without letting the band snap back.",
    "Widen your grip to make the movement easier, or narrow it slightly to add resistance. Check the band for tears before you pull on it.",
  ),
  "scap-pushups": g(
    "scapular-push-ups",
    "hands",
    "arm-swings",
    "Think of your arms as straight posts while only your shoulder blades move. Spread your fingers on the floor and keep your head, hips and heels in one line as your chest lowers and rises.",
    "Do the same movement with your hands on a wall or a sturdy bench if a floor plank is tiring. The wall version also puts less weight through your wrists.",
    "floor",
  ),
  inchworm: g(
    "inchworms",
    "hands",
    "dog-pedal",
    "Bend your knees as much as you need to place your hands on the floor. Walk your hands forward until you reach a plank, brace your stomach there for a moment, and keep your hips from sagging.",
    "Take smaller steps with your hands if the full plank is difficult. You can also start with your hands on a bench and walk them only a short distance.",
    "floor",
  ),
  "t-spine": g(
    "open-book-rotations",
    "lying",
    "thread-needle",
    "Stack your knees and keep them together while the top arm opens. Let your eyes follow your hand, and breathe out as the arm travels behind you so the rotation comes from your upper back.",
    "Stop the arm wherever your knees start to lift or separate. Resting the opening hand on a cushion or the floor is optional; the comfortable end of your range is enough.",
    "floor",
  ),
  "cat-cow": g(
    "cat-cow",
    "hands",
    "t-spine",
    "Place your hands under your shoulders and your knees under your hips. Round your back as you breathe out, then breathe in as your chest moves forward and your back gently arches.",
    "Put a folded towel under your knees if the floor is hard. Start with a small range and let each cycle move a little further through the whole spine.",
    "floor",
  ),
  "dead-hang": g(
    "dead-hang",
    "hanging",
    "kneeling-lat",
    "Use a secure bar and wrap your thumbs around it. Step onto a box if you need help reaching the bar, and step down under control when your grip starts to slip.",
    "Keep your toes on the floor or a box to take some weight off your arms. Build up the time gradually if a full hang is new to you.",
  ),
  wrist: g(
    "wrist-circles",
    "hands",
    "wrist-flexor",
    "Circle both wrists in each direction first. Then place your palms flat on the floor under your shoulders and rock a short way forward and back, spreading your fingers to share the pressure.",
    "Rock over your hands against a wall if kneeling on the floor is uncomfortable. Reduce the range if you feel pinching or tingling in your hands.",
    "floor",
  ),
  "bw-squat": g(
    "bodyweight-squats",
    "standing",
    "deep-squat",
    "Set your feet at the width you use for your working squats. Lower under control, pause briefly at a comfortable depth, and stand up while keeping your whole foot on the floor.",
    "Squat down to a bench or chair if you want a consistent depth target. Hold your arms in front of you for balance.",
  ),
  "leg-swings": g(
    "leg-swings",
    "standing",
    "toy-soldier",
    "Stand beside a wall or rack and rest one hand on it. Begin with small swings and increase the height only while your standing leg and torso remain steady.",
    "When you turn to face the support for side-to-side swings, use both hands if that helps your balance. Keep the swinging leg relaxed rather than forcing it higher.",
    "support",
  ),
  "worlds-greatest": g(
    "lunge-with-a-reach",
    "standing",
    "kneeling-hip-flexor",
    "Take a long step and bend your front knee, keeping the front heel down. Place the hand on the same side inside your front foot, then turn your chest and follow your reaching hand with your eyes.",
    "Lower your back knee to the floor for more stability, or rest your front hand on a low bench if reaching the floor is difficult.",
    "floor",
  ),
  "glute-bridge": g(
    "glute-bridge",
    "lying",
    "hip-hinge",
    "Lie on your back with your knees bent and your heels close enough to your hips that your shins are nearly vertical at the top. Lift your hips until your knees, hips and shoulders form a line.",
    "Stop the lift before your lower back arches. To make the bridge harder, lift one foot slightly and work one leg at a time, keeping your pelvis level.",
    "floor",
  ),
  "hip-hinge": g(
    "hip-hinge-drill",
    "standing",
    "glute-bridge",
    "Unlock your knees slightly and send your hips backward as if closing a door behind you. Return to standing by bringing your hips forward and squeezing your glutes.",
    "Stand a short distance in front of a wall with your back to it and reach the wall with your hips. This gives you a clear target while you learn the movement.",
  ),
  "ankle-rocks": g(
    "ankle-rocks",
    "kneeling",
    "soleus",
    "Point your front foot straight ahead and drive that knee toward your second or third toe. Keep the heel pressed into the floor and pause at the furthest point you can reach without the heel lifting.",
    "Place a folded towel under the kneeling knee. If your foot turns outward as you rock forward, shorten the movement and reset your foot.",
    "floor",
  ),
  "dead-bug": g(
    "dead-bugs",
    "lying",
    "cat-cow",
    "Start with your arms toward the ceiling and your hips and knees bent at right angles. Breathe out as you extend opposite limbs, and return them slowly before changing sides.",
    "Move only your legs, tapping one heel to the floor at a time, if moving both an arm and a leg makes your back arch. Extend the limbs further along the floor to increase the challenge.",
    "floor",
  ),
  "shoulder-rolls": g(
    "shoulder-rolls",
    "standing",
    "chin-tucks",
    "Let your arms hang loosely and draw large, slow circles with your shoulders. Keep your neck relaxed and your head still while your shoulders move.",
    "Reverse the direction for a few reps if you like. This is an easy first movement after sitting at a desk, before you add bigger arm movements.",
  ),
  "arm-swings": g(
    "arm-swings",
    "standing",
    "arm-circles",
    "Stand with your feet about hip-width apart and keep a soft bend in your elbows. Open your arms until you feel the front of your chest, then bring them across your body in a smooth rhythm.",
    "Reduce how far your arms open if the front of your shoulders feels strained. Make sure you have room on both sides before starting.",
  ),
  "knee-hug": g(
    "standing-knee-hugs",
    "standing",
    "knees-to-chest",
    "Hold below the knee or on the shin, whichever is comfortable, and stand tall on the other leg. Lower the foot with control before lifting the opposite knee.",
    "Use one hand on a wall for balance. Keep your standing knee soft and avoid leaning backward to bring the knee higher.",
  ),
  "toy-soldier": g(
    "toy-soldiers",
    "standing",
    "leg-swings",
    "Keep the kicking leg long without locking the knee. Reach the opposite hand forward at a height that lets you stay upright, and alternate sides in a steady rhythm.",
    "Kick lower and reach only toward your shin if your hamstrings feel tight. Hold a wall with one hand if you need support.",
  ),
  "butt-kicks": g(
    "butt-kicks",
    "standing",
    "march",
    "Stay light on the balls of your feet and bend each knee to bring the heel back. Keep your thighs mostly underneath you and your upper body tall.",
    "Walk through the movement slowly before adding a jog. If your heels don't reach your glutes, use the range you can control.",
  ),
  "lateral-lunge": g(
    "side-lunges",
    "standing",
    "butterfly",
    "Start wider than your usual stance and push your hips back as you bend one knee. Keep both feet flat, with the toes of the straight leg pointing forward or slightly outward.",
    "Hold a rack or door frame in front of you and use a shallower bend at first. Lower further only while the bending knee follows the direction of your toes.",
  ),
  "dog-pedal": g(
    "downward-dog-pedal",
    "hands",
    "down-dog",
    "Set your hands shoulder-width apart and lift your hips up and back. Alternate bending one knee and straightening the other leg, keeping your back long throughout.",
    "Place your hands on a bench or counter to reduce the load on your wrists and shoulders. Let the heels stay off the floor if they don't reach comfortably.",
    "floor",
  ),
  "doorway-chest": g(
    "doorway-chest-stretch",
    "standing",
    "behind-back",
    "Use a stable door frame and keep your elbows no higher than your shoulders. Step forward with one foot until you feel a gentle pull across the front of your chest and shoulders.",
    "Take a smaller step to ease the stretch. Keep your stomach gently braced so you don't arch your lower back to move further forward.",
    "door",
  ),
  "cross-body": g(
    "cross-body-shoulder-stretch",
    "standing",
    "sleeper",
    "Support the stretched arm just above the elbow rather than pulling on the joint itself. Keep the shoulder of that arm relaxed and down as you bring the arm across.",
    "You can do this seated as well as standing. Ease off if you feel pinching at the top or front of the shoulder.",
  ),
  "overhead-triceps": g(
    "overhead-triceps-stretch",
    "standing",
    "side-bend",
    "Bend one arm and let the hand rest toward your upper back. Keep your head neutral and your ribs from flaring while the other hand lightly guides the elbow.",
    "Hold a towel between your hands behind your back if you can't comfortably reach. Avoid pulling hard on the elbow.",
  ),
  "behind-back": g(
    "hands-behind-back-stretch",
    "standing",
    "doorway-chest",
    "Stand tall and draw your shoulders gently back before lifting your clasped hands. The lift should be small; stop when you feel the front of your arms and shoulders.",
    "Hold a towel or a light band between your hands if clasping them is uncomfortable. Widen your hands on the towel to make the position easier.",
  ),
  "wrist-flexor": g(
    "forearm-stretch",
    "standing",
    "wrist-extensor",
    "This stretch targets the muscles on the palm side of your forearm, which work hard when you grip a bar. Keep the elbow straight but relaxed and use gentle pressure from the other hand.",
    "Bend the elbow slightly to reduce the stretch. Stop if you feel tingling or numbness in your fingers.",
  ),
  "neck-side": g(
    "neck-and-upper-trap-stretch",
    "standing",
    "neck-levator",
    "Keep your nose pointing forward as you tilt your ear toward your shoulder. Let the opposite shoulder drop away from your ear while your hand rests lightly on your head.",
    "Sit on a chair and hold the seat with the lower hand if you want that shoulder to stay down. Remove the upper hand if even its weight feels like too much.",
  ),
  "kneeling-lat": g(
    "kneeling-lat-stretch",
    "kneeling",
    "childs-pose",
    "Keep your arms straight and your hands about shoulder-width apart on the bench. Move your hips back until you feel a stretch along the sides of your back, and let your head relax between your arms.",
    "A sturdy chair, sofa or counter can replace the bench. Stay closer to the support to reduce the stretch, and pad your knees if needed.",
  ),
  "childs-pose": g(
    "childs-pose",
    "kneeling",
    "kneeling-lat",
    "Separate your knees to a comfortable width and rest your forehead on the floor or a cushion. With each breath out, let your back widen and soften.",
    "Place a cushion between your hips and heels if your hips don't reach them. Rest your arms on a raised surface if reaching forward bothers your shoulders.",
    "floor",
  ),
  "thread-needle": g(
    "thread-the-needle",
    "hands",
    "t-spine",
    "Keep your hips above your knees while one arm slides underneath the other. Let the shoulder and the side of your head settle toward the floor without forcing them down.",
    "Rest your head on a cushion if it doesn't reach the floor. Press through the supporting hand to come back up slowly.",
    "floor",
  ),
  cobra: g(
    "cobra-stretch",
    "lying",
    "kneeling-hip-flexor",
    "Keep the tops of your feet on the floor and your elbows slightly bent. Lift only as far as feels comfortable, drawing your shoulders away from your ears.",
    "Rest on your forearms for a lower, gentler version. Lower yourself if you feel compression or pain in your lower back.",
    "floor",
  ),
  "supine-twist": g(
    "lying-twist",
    "lying",
    "thread-needle",
    "Keep both knees together and move them slowly to one side. Breathe normally and return to the centre before lowering them to the other side.",
    "Place a pillow under your knees to support them if they don't reach the floor. Reduce the range if the opposite shoulder lifts.",
    "floor",
  ),
  "knees-to-chest": g(
    "knees-to-chest",
    "lying",
    "knee-hug",
    "Hold behind your thighs or on your shins and keep your head and shoulders relaxed on the floor. Let each breath out help your lower back settle.",
    "Bring in one knee at a time, leaving the other foot on the floor, for a gentler hold. Avoid pulling so hard that your hips curl off the floor.",
    "floor",
  ),
  "figure-four": g(
    "figure-four-stretch",
    "lying",
    "pigeon",
    "Flex the foot of the crossed leg to keep the ankle secure. Reach through the gap between your legs or hold behind the uncrossed thigh, and keep your head on the floor.",
    "If you can't reach your thigh, loop a towel around it. You can also do a seated version on a chair by crossing one ankle over the opposite knee and sitting tall.",
    "floor",
  ),
  pigeon: g(
    "pigeon-stretch",
    "lying",
    "figure-four",
    "Bring one knee forward from a hands-and-knees position and extend the other leg behind you. Support yourself on your hands first, and fold forward only if your front knee feels comfortable.",
    "Put a cushion under the hip of the bent leg to keep your pelvis level. Switch to the figure-four stretch if pigeon puts pressure on your knee.",
    "floor",
  ),
  "standing-quad": g(
    "standing-quad-stretch",
    "standing",
    "kneeling-hip-flexor",
    "Keep your knees beside each other and gently tuck your pelvis under. Hold the ankle or your shoe without pulling the knee out to the side.",
    "Rest one hand on a wall for balance. Loop a towel around your ankle if you can't reach it comfortably.",
  ),
  "kneeling-hip-flexor": g(
    "half-kneeling-hip-flexor-stretch",
    "kneeling",
    "couch-stretch",
    "Set your front foot so that the front knee sits above the ankle. Tuck your pelvis slightly before shifting forward; a small shift is usually enough to stretch the front of the back hip.",
    "Pad the kneeling knee with a folded towel. Keep both hands on your hips if reaching overhead makes you arch your back.",
    "floor",
  ),
  "forward-fold": g(
    "standing-forward-fold",
    "standing",
    "seated-fold",
    "Hinge at your hips and let your upper body hang. Keep your weight spread across both feet, and come back up slowly by bending your knees and rolling up through your spine.",
    "Bend your knees more or rest your hands on a low bench if the floor is far away. Your hands don't need to touch the floor.",
  ),
  "seated-fold": g(
    "seated-forward-fold",
    "seated",
    "lying-hamstring",
    "Sit on your sitting bones and lengthen your spine before leaning forward. Reach from your hips rather than pulling yourself down by your feet.",
    "Sit on a folded towel or cushion to tilt your pelvis forward more easily. Bend your knees slightly if your back rounds.",
    "floor",
  ),
  "lying-hamstring": g(
    "lying-hamstring-stretch",
    "lying",
    "seated-fold",
    "Keep the back of your pelvis on the floor and relax your shoulders. Straighten the raised leg gradually until you feel the back of your thigh.",
    "Loop a towel around the raised foot or thigh if holding behind your thigh is awkward. Bend the raised knee a little to ease the stretch.",
    "floor",
  ),
  butterfly: g(
    "butterfly-stretch",
    "seated",
    "frog",
    "Hold your feet or ankles and lengthen through your spine. Let gravity lower your knees without pushing them down with your hands.",
    "Move your feet further from your body or place cushions under your knees for a gentler position. Sitting on a cushion can help you stay upright.",
    "floor",
  ),
  straddle: g(
    "wide-leg-forward-fold",
    "seated",
    "butterfly",
    "Point your toes and kneecaps upward. Lead with your chest as you walk your hands forward, and stop before your lower back rounds.",
    "Narrow the distance between your legs or sit on a cushion to make the position easier. Rest your forearms on a stack of cushions if you want support.",
    "floor",
  ),
  "wall-calf": g(
    "wall-calf-stretch",
    "standing",
    "soleus",
    "Keep the back foot pointing straight toward the wall. With the back knee straight, this stretch mainly lengthens the upper calf muscle that crosses both the knee and the ankle.",
    "Bring the back foot closer to the wall to reduce the stretch. Pair it with the bent-knee calf stretch to work the lower part of the calf as well.",
    "wall",
  ),
  "down-dog": g(
    "downward-dog",
    "hands",
    "dog-pedal",
    "Spread your fingers and press evenly through both hands. Keep your hips as the highest point and let your neck relax between your arms.",
    "Bend your knees generously to lengthen your back, or put your hands on a sturdy bench. Move out of the position slowly if you feel light-headed.",
    "floor",
  ),
  "hip-90-90": g(
    "90-90-hip-switches",
    "seated",
    "hip-circles",
    "Keep your chest lifted as both knees rotate from one side to the other. Use your hands behind you for support and move slowly enough to control each change of direction.",
    "Lift your feet slightly or lean further back on your hands if the switch is difficult. Try doing it without your hands once you can control the movement.",
    "floor",
  ),
  "hip-circles": g(
    "standing-hip-circles",
    "standing",
    "hip-90-90",
    "Balance on one leg and keep your pelvis facing forward while the other knee circles outward. Lower the foot under control at the end of each circle.",
    "Hold a wall or chair with one hand for balance. Make the circles smaller if your torso starts to sway.",
  ),
  "pass-throughs": g(
    "band-pass-throughs",
    "standing",
    "wall-slides",
    "Keep a light tension on the band and move slowly overhead. Brace your stomach so your lower back doesn't arch as your arms pass behind your head.",
    "If you can't bring the band all the way behind you comfortably, go only as far as overhead and return. A wider grip gives your shoulders more room.",
  ),
  "wall-slides": g(
    "wall-slides",
    "standing",
    "pass-throughs",
    "Stand with your feet a few inches from the wall and keep your ribs down. Maintain gentle contact with the backs of your arms as you slide upward, and keep your shoulders from shrugging.",
    "Move a little further from the wall or reduce the height if your arms lose contact. Breathe out as you slide your arms up.",
    "wall",
  ),
  "chin-tucks": g(
    "chin-tucks",
    "standing",
    "shoulder-rolls",
    "Imagine drawing your head straight back over your shoulders while keeping your eyes level. The movement is small, and your jaw and shoulders should stay relaxed.",
    "Stand with your back against a wall and use it as a reference, or do the same movement seated. Avoid tilting your chin up or down.",
  ),
  "couch-stretch": g(
    "couch-stretch",
    "kneeling",
    "kneeling-hip-flexor",
    "Place your back knee close to the wall with the shin vertical against it, and put the other foot flat in front. Squeeze the glute of the kneeling leg and tuck your pelvis before raising your chest.",
    "Start further from the wall and support yourself with your hands on the floor or on your front thigh. Use a thick pad under the back knee.",
    "wall",
  ),
  frog: g(
    "frog-stretch",
    "kneeling",
    "butterfly",
    "Turn your feet outward so the inner edges rest on the floor. Shift your hips backward slowly and keep your back in a comfortable, neutral position.",
    "Bring your knees closer together for a gentler stretch. Use a thick mat or folded towels under your knees and forearms.",
    "floor",
  ),
  "deep-squat": g(
    "deep-squat-hold",
    "standing",
    "bw-squat",
    "Turn your toes out slightly and keep your weight balanced over your whole feet. Rest your elbows inside your knees and breathe steadily while holding the bottom position.",
    "Hold a door frame or rack in front of you for support, or sit on a low bench. Slightly raising your heels on a stable wedge can help if your ankles limit your depth.",
  ),
  sleeper: g(
    "sleeper-stretch",
    "lying",
    "cross-body",
    "Keep your shoulder and elbow stacked comfortably, with the upper arm at about a right angle to your body. Use only light pressure, and stop at a gentle stretch in the back of the shoulder.",
    "Roll slightly backward if lying directly on the shoulder is uncomfortable. This stretch should stay mild; skip it if you feel pinching.",
    "floor",
  ),
  "side-bend": g(
    "standing-side-bend",
    "standing",
    "overhead-triceps",
    "Keep both feet planted and your hips facing forward. Reach up first, then curve sideways so the stretch runs along the side of your torso.",
    "Place your other hand on your hip for support. You can also perform this stretch sitting tall on a chair.",
  ),
  "neck-levator": g(
    "chin-to-armpit-neck-stretch",
    "standing",
    "neck-side",
    "Turn your head about halfway toward one shoulder before lowering your chin. You should feel a gentle stretch along the back and side of your neck.",
    "Keep your hands in your lap if the weight of your hand is too much. Return your head to the centre slowly before changing sides.",
  ),
  "wrist-extensor": g(
    "wrist-extensor-stretch",
    "standing",
    "wrist-flexor",
    "This stretch targets the muscles along the top of your forearm. Keep the arm at shoulder height with a soft, straight elbow, and apply gentle pressure with the other hand.",
    "Reduce the pressure or bend the elbow slightly if the stretch is strong. Stop if you notice tingling in your hand.",
  ),
  soleus: g(
    "bent-knee-calf-stretch",
    "standing",
    "wall-calf",
    "Stand closer to the wall than you would for a straight-leg calf stretch. Bend both knees and move forward while the back heel stays down, which puts more of the stretch on the soleus below the knee.",
    "Take a shorter stance to ease the stretch. Keep the back foot pointing forward so the ankle bends straight.",
    "wall",
  ),
};

export type CollectionId = "hips" | "hamstrings" | "quads" | "calves" | "chest" | "shoulders" | "back" | "neck" | "arms" | "core";

export interface StretchCollection {
  id: CollectionId;
  muscles: Muscle[];
  /** Stretches that belong here although their first muscles point elsewhere. */
  include?: string[];
  lifts: string[];
}

export const STRETCH_COLLECTIONS: StretchCollection[] = [
  {
    id: "hips",
    muscles: ["glutes", "adductors"],
    include: ["kneeling-hip-flexor", "couch-stretch", "worlds-greatest"],
    lifts: ["back-squat", "hip-thrust", "goblet-squat"],
  },
  { id: "hamstrings", muscles: ["hamstrings"], lifts: ["romanian-deadlift", "deadlift"] },
  { id: "quads", muscles: ["quads"], lifts: ["back-squat", "goblet-squat", "leg-press"] },
  { id: "calves", muscles: ["calves"], lifts: ["standing-calf-raise", "back-squat"] },
  { id: "chest", muscles: ["chest"], lifts: ["bench-press", "push-up"] },
  { id: "shoulders", muscles: ["frontDelts", "sideDelts", "rearDelts"], lifts: ["overhead-press", "bench-press", "face-pull"] },
  { id: "back", muscles: ["upperBack", "lats", "lowerBack"], lifts: ["deadlift", "pull-up", "barbell-row"] },
  { id: "neck", muscles: ["traps"], lifts: ["deadlift", "face-pull"] },
  { id: "arms", muscles: ["biceps", "triceps", "forearms"], lifts: ["pull-up", "bench-press"] },
  { id: "core", muscles: ["abs", "obliques"], lifts: ["plank", "dead-bug"] },
];

export type RoutineId =
  | "warm-up-before-squats"
  | "warm-up-before-bench-press"
  | "warm-up-before-deadlift"
  | "warm-up-before-running"
  | "warm-up-before-overhead-press";

export interface WarmupRoutine {
  id: RoutineId;
  stretches: string[];
  muscles: Muscle[];
  lift: string;
  cool: string[];
}

export const WARMUP_ROUTINES: WarmupRoutine[] = [
  {
    id: "warm-up-before-squats",
    stretches: ["march", "ankle-rocks", "hip-90-90", "lateral-lunge", "worlds-greatest", "bw-squat"],
    muscles: ["quads", "glutes", "adductors", "calves"],
    lift: "back-squat",
    cool: ["couch-stretch", "figure-four", "butterfly"],
  },
  {
    id: "warm-up-before-bench-press",
    stretches: ["jacks", "arm-circles", "t-spine", "pull-aparts", "wrist", "scap-pushups"],
    muscles: ["chest", "frontDelts", "triceps", "upperBack", "rearDelts", "forearms"],
    lift: "bench-press",
    cool: ["doorway-chest", "cross-body", "overhead-triceps"],
  },
  {
    id: "warm-up-before-deadlift",
    stretches: ["march", "cat-cow", "hip-hinge", "glute-bridge", "inchworm", "dead-bug"],
    muscles: ["hamstrings", "glutes", "lowerBack", "abs"],
    lift: "deadlift",
    cool: ["lying-hamstring", "knees-to-chest", "childs-pose"],
  },
  {
    id: "warm-up-before-running",
    stretches: ["march", "leg-swings", "knee-hug", "toy-soldier", "hip-circles", "butt-kicks"],
    muscles: ["hamstrings", "adductors", "glutes", "quads", "calves"],
    lift: "outdoor-run",
    cool: ["wall-calf", "soleus", "standing-quad", "forward-fold"],
  },
  {
    id: "warm-up-before-overhead-press",
    stretches: ["jacks", "shoulder-rolls", "t-spine", "wall-slides", "pass-throughs", "dead-bug"],
    muscles: ["frontDelts", "sideDelts", "upperBack", "traps", "chest", "abs"],
    lift: "overhead-press",
    cool: ["childs-pose", "doorway-chest", "overhead-triceps"],
  },
];

export const STRETCH_INDEX = "/stretches/";
export const stretchPath = (slug?: string) => (slug ? `/stretches/${slug}/` : STRETCH_INDEX);

export function publicStretchPath(id: string): string {
  const guide = STRETCH_GUIDES[id];
  if (!guide) throw new Error(`No public page for stretch ${id}`);
  return stretchPath(guide.slug);
}

export function collectionStretches(c: StretchCollection): Stretch[] {
  return STRETCHES.filter((s) => c.include?.includes(s.id) || s.for.some((m) => c.muscles.includes(m)));
}

/** The collection a muscle page links to: the one that names the muscle first. */
export function collectionForMuscle(m: Muscle): StretchCollection {
  return STRETCH_COLLECTIONS.find((c) => c.muscles.includes(m)) ?? STRETCH_COLLECTIONS[0]!;
}

/** Collections a stretch belongs to, its main muscle's collection first. */
export function collectionsOf(s: Stretch): StretchCollection[] {
  const out: StretchCollection[] = [];
  for (const m of s.for) {
    const c = collectionForMuscle(m);
    if (!out.includes(c)) out.push(c);
  }
  for (const c of STRETCH_COLLECTIONS) if (c.include?.includes(s.id) && !out.includes(c)) out.push(c);
  return out;
}

/** The closest substitute, then stretches sharing the most muscles. */
export function relatedStretches(s: Stretch, n = 4): Stretch[] {
  const alt = stretch(STRETCH_GUIDES[s.id]?.alt ?? "");
  const score = (o: Stretch) =>
    o.for.reduce((sum, m) => sum + (s.for.includes(m) ? (m === s.for[0] ? 3 : 2) : 0), 0) +
    (o.pulse && s.pulse ? 4 : 0) +
    (o.kind !== s.kind ? 0.5 : 0);
  const rest = STRETCHES.filter((o) => o.id !== s.id && o.id !== alt?.id)
    .map((o, i) => ({ o, i, score: score(o) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.o);
  return [...(alt ? [alt] : []), ...rest].slice(0, n);
}

export type StretchPage =
  | { type: "stretch"; slug: string; stretch: Stretch; guide: StretchGuide }
  | { type: "collection"; slug: string; collection: StretchCollection }
  | { type: "routine"; slug: string; routine: WarmupRoutine };

export function allStretchPages(): StretchPage[] {
  return [
    ...STRETCHES.map((s): StretchPage => {
      const guide = STRETCH_GUIDES[s.id]!;
      return { type: "stretch", slug: guide.slug, stretch: s, guide };
    }),
    ...STRETCH_COLLECTIONS.map((c): StretchPage => ({ type: "collection", slug: c.id, collection: c })),
    ...WARMUP_ROUTINES.map((r): StretchPage => ({ type: "routine", slug: r.id, routine: r })),
  ];
}

export function findStretchPage(slug: string): StretchPage | undefined {
  return allStretchPages().find((p) => p.slug === slug);
}

/** Stretches that share their movement with an exercise, whose still picture shows the same movement. */
export const STRETCH_STILLS: Record<string, string> = {
  "pull-aparts": "band-pull-apart",
  "bw-squat": "bodyweight-squat",
  "glute-bridge": "glute-bridge",
  "dead-bug": "dead-bug",
  "lateral-lunge": "cossack-squat",
  "wall-slides": "wall-slide",
  "deep-squat": "deep-squat-hold",
};
