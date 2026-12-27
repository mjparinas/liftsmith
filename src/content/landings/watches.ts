// Watch app landing pages (2026-12-27). Availability follows the same store signals as the rest of the site.
import { GARMIN_STORE_URL } from "@/lib/garminStore";
import { STORE_LINKS } from "@/lib/site";

import type { Landing } from "../landings";

/** The Apple Watch page is indexed once the iPhone app has an App Store listing. */
export function watchLandings(apple: boolean = !!STORE_LINKS.appStore): Landing[] {
  return [
    {
      slug: "garmin-workout-app",
      group: "apps",
      name: "Garmin workout app",
      title: "Liftsmith for Garmin: strength workouts on your watch",
      description:
        "See what Garmin owners can use with Liftsmith today, how the Connect IQ watch app works with buttons, and which Garmin watches it supports.",
      h1: "Liftsmith for Garmin watches",
      intro: GARMIN_STORE_URL
        ? "The Liftsmith Connect IQ app brings your lifting workout to compatible Garmin watches, with controls designed around their buttons."
        : "You can already use your Garmin's health and activity data in Liftsmith. A dedicated Garmin watch app for logging lifts is built but not yet available in the Connect IQ Store.",
      screen: "rest",
      screenAlt: "Liftsmith rest timer showing the countdown and the next set",
      plan: "Free and Pro",
      sections: [
        {
          h2: "Use your Garmin data today",
          p: [
            "Garmin Connect can share sleep, steps, heart rate and weight with Health Connect on Android. In Garmin Connect, turn on sharing, then open Settings › Connected apps in Liftsmith and connect Health Connect. Liftsmith reads the data that Garmin Connect passes along.",
            "You can also turn on **Count workouts from other apps**, which is off by default. Runs, rides and other workouts that reach Health Connect then count toward your recovery, so your lifting plan takes a long ride or a hard run into account. Those imported workouts don't earn Liftsmith sets, streaks or personal bests.",
            "If your Garmin broadcasts heart rate over Bluetooth, you can pair it with the Liftsmith phone app as a heart rate monitor while you lift.",
          ],
        },
        {
          h2: "A watch app built for Garmin buttons",
          p: [
            GARMIN_STORE_URL
              ? `Get the [Liftsmith app in the Connect IQ Store](${GARMIN_STORE_URL}). During a workout, the watch shows your set or rest countdown, and you control it like this:`
              : "The following describes the Garmin watch app as built. It will be available once Garmin approves its Connect IQ Store listing. During a workout, the watch shows your set or rest countdown, and you control it like this:",
          ],
          ul: [
            "**START:** log the set as shown. On a touchscreen model, you can tap instead.",
            "**DOWN during rest:** add 30 seconds to the rest timer.",
            "**UP and DOWN during a set:** change the weight or the reps. **MENU** switches between the two.",
            "**After the last set of an exercise:** answer how the exercise felt, which helps set your next workout.",
            "**BACK:** leave the watch app.",
          ],
        },
        {
          h2: "Setting up the watch app",
          p: [
            "Install Garmin Connect on your Android phone and pair your watch there. Liftsmith for Android finds paired Garmin watches through Garmin Connect. When you start a workout on the phone, the watch asks whether to open Liftsmith, because Garmin requires the wearer to approve that request.",
            "The watch app is built for Garmin models with Connect IQ 3.2 or later and a heart rate sensor. Supported families include Forerunner 165 through 970, fēnix 7 and 8, epix 2, Enduro 3, Instinct 3 AMOLED, Venu 2 through 4 and Venu X1, and vívoactive 5 and 6.",
            "Open the watch app once after installing it to enable its glance, which shows today's call from your training plan.",
          ],
        },
        {
          h2: "Leave your phone in the locker",
          p: [
            "The phone sends today's plan to the watch ahead of time. When the watch has today's plan, press START on its idle screen to begin a workout without your phone. Each set is saved on the watch, and the workout transfers to your phone when the two reconnect.",
            "Cardio and stretching parts of a workout stay on the phone. With Pro, Machine taken swaps an exercise when someone else is using the equipment, while the watch is connected to a workout running on the phone.",
          ],
        },
        {
          h2: "Where your lifting workout is saved",
          p: [
            "Your phone saves the finished workout and can write it to Health Connect. The Garmin watch app doesn't create a separate activity recording in Garmin Connect, which avoids having the same lifting session saved twice. Heart rate measured by the watch during the workout still goes into the Liftsmith workout.",
            "The Garmin app doesn't include the experimental wrist rep counting available in Labs on some other watches. You log each Garmin set yourself with the button.",
          ],
        },
      ],
      mid: {
        title: "Log your next lifting session",
        body: "Plan your workout on your phone and keep a record of every set, weight and rep.",
        button: "Start free",
      },
      end: {
        title: "Strength training alongside your Garmin activities",
        body: "Keep your runs and rides, and log your lifting with a plan that adapts to your recovery.",
      },
      faq: [
        [
          "Is the Liftsmith Garmin watch app available to download?",
          GARMIN_STORE_URL
            ? "Yes. The Liftsmith watch app is listed in the Connect IQ Store for compatible Garmin watches."
            : "Not yet. The Garmin watch app has no public Connect IQ Store listing at the moment. You can still share Garmin health data with Liftsmith through your phone's health app.",
        ],
        [
          "Does Liftsmith connect directly to my Garmin Connect account?",
          "A direct Garmin Connect connection is not available yet. Sharing through Health Connect or Apple Health is the way to bring Garmin health data into Liftsmith now.",
        ],
        [
          "Does the Garmin watch app work with the web app?",
          "No. The watch app connects to the Liftsmith phone app. You can still log workouts in the web app on its own.",
        ],
        [
          "Do I need Pro to use a Garmin watch?",
          "The watch app's basic logging, rest timer and phone-free workouts are free. Machine taken and the effect of health signals on your daily plan are Pro features.",
        ],
      ],
      links: [
        {
          href: "/blog/garmin-and-liftsmith/",
          label: "sharing Garmin health data",
        },
        {
          href: "/apps/wear-os-workout-app/",
          label: "Liftsmith for Wear OS",
        },
        {
          href: "/features/watch-apps/",
          label: "all watch apps",
        },
      ],
    },
    {
      slug: "wear-os-workout-app",
      group: "apps",
      name: "Wear OS workout app",
      title: "Wear OS workout app for strength training",
      description:
        "Log sets, adjust weights and follow rest timers on a Wear OS watch. See setup steps, watch tiles and how phone-free workouts sync to Android.",
      h1: "Strength training on Wear OS",
      intro:
        "Liftsmith for Wear OS puts your Android phone's workout on your wrist. Log a set, change the weight with the crown or buttons, and feel a vibration when your rest is over.",
      screen: "workout",
      screenAlt: "Liftsmith workout screen with the current exercise, weight, reps and Log set button",
      plan: "Free and Pro",
      sections: [
        {
          h2: "Availability and setup",
          p: [
            "The Liftsmith Android app is on [Google Play](https://play.google.com/store/apps/details?id=com.getliftsmith.app). The companion watch app requires **Wear OS 3 or later** and a paired Android phone with Liftsmith installed. It can't be used without the phone app.",
            "The watch app has been going through Google Play's review for Wear OS, so it may not appear for every watch yet. Open the Play Store on your watch and search for Liftsmith to check whether you can install it.",
          ],
          ul: [
            "Install Liftsmith on your Android phone and set up your gym.",
            "Install Liftsmith from the Play Store on your paired watch, if it is offered there.",
            "Start a workout on your phone. The watch app opens with the same workout.",
            "Allow heart rate access on the watch if you want heart rate readings. You can still log sets without that permission.",
          ],
        },
        {
          h2: "Start from the watch face",
          p: [
            "Add the **Today's workout** tile by swiping to your tiles, choosing to edit them and adding Liftsmith. The tile shows today's call, such as the planned workout or a rest day, with the expected length. A complication can show similar information directly on a compatible watch face.",
            "If your phone is nearby, **Start on phone** on the watch opens today's workout on the phone. If the watch can't find your phone, it tells you to keep the phone nearby with Bluetooth on.",
          ],
        },
        {
          h2: "Controls during a set",
          p: [
            "The watch shows the exercise, the set number, the weight and the reps. Tap **Log set** when you finish the set as planned. If you did something different, tap the weight or the reps and adjust it with the − and + buttons, the rotating crown or the bezel before logging.",
            "During rest, the watch counts down and shows what comes next. Tap **+30 s** if you need a longer break. After the last set of an exercise, rate how it felt. With Pro, **Machine taken** switches to another exercise when the equipment you need is busy.",
          ],
        },
        {
          h2: "Train with your phone left behind",
          p: [
            "Before you head to the gym, open Liftsmith on your phone so today's plan can reach the watch. On the watch, choose **Start on watch**. The watch stores each logged set, even if you close the app, and sends the finished workout to your phone later.",
            "Phone-free workouts cover the lifting, holds and carries in today's plan. Cardio and stretching remain on the phone, and switching away from a taken machine needs the phone.",
          ],
        },
        {
          h2: "Optional wrist experiments",
          p: [
            "Liftsmith Pro includes Labs, a set of experimental features. **Watch rep counting** estimates reps from wrist movement on lifts where your wrist moves. **Hands-free watch sets** builds on it to end rest and log sets automatically. These features may be less accurate than logging yourself, and you can leave them off and use the Log set button.",
          ],
        },
      ],
      mid: {
        title: "Plan a workout for your wrist",
        body: "Set up Liftsmith on Android and your watch follows the workout.",
        button: "Start free",
      },
      end: {
        title: "Your next set, one tap away",
        body: "Log sets and time your rest from a Wear OS watch.",
      },
      faq: [
        ["Does the Wear OS app work with an iPhone?", "No. The Wear OS app pairs with Liftsmith on an Android phone."],
        [
          "What happens if my watch loses connection mid-workout?",
          "The watch tells you the phone is disconnected. Sets you log are kept and applied when they reach the phone. A workout started on the watch itself is stored there until the phone reconnects.",
        ],
        [
          "Why doesn't the watch show my heart rate?",
          "Check that Liftsmith on the watch has permission to read your heart rate. A connected Bluetooth heart rate monitor takes priority over the watch's reading.",
        ],
        [
          "Is the Wear OS app free?",
          "Yes. Logging sets, rest timers, the tile and phone-free workouts are free. Machine taken and the Labs experiments require Pro.",
        ],
      ],
      links: [
        {
          href: "/blog/workouts-on-your-watch-without-your-phone/",
          label: "working out without your phone",
        },
        {
          href: "/apps/garmin-workout-app/",
          label: "Liftsmith for Garmin",
        },
        {
          href: "/features/watch-apps/",
          label: "all watch apps",
        },
      ],
    },
    {
      slug: "apple-watch-workout-app",
      ...(apple ? {} : { noindex: true }),
      group: "apps",
      name: "Apple Watch workout app",
      title: "Apple Watch workout app for strength training",
      description: apple
        ? "Log strength training sets on Apple Watch, adjust weight with the Digital Crown, follow rest timers and save your workouts to Apple Health."
        : "Liftsmith for iPhone and Apple Watch has not launched yet. See how the Apple Watch app is designed to log sets, time rests and sync workouts.",
      h1: "Strength training on Apple Watch",
      intro: apple
        ? "Liftsmith for Apple Watch shows the workout from your iPhone and lets you log sets, adjust weights and follow rest from your wrist."
        : "Liftsmith for iPhone and Apple Watch is **not available yet**. This page describes the Apple Watch app we have built for when the iPhone app launches.",
      screen: "workout",
      screenAlt: "Liftsmith workout screen showing a planned set with weight and reps",
      plan: "Free and Pro",
      sections: [
        {
          h2: apple ? "Getting Liftsmith on Apple Watch" : "Current availability",
          p: [
            apple
              ? `Install Liftsmith from the [App Store](${STORE_LINKS.appStore}) on your iPhone, then check that Liftsmith is installed on your paired Apple Watch.`
              : "There is currently no App Store release of Liftsmith. In the meantime, you can use Liftsmith in your iPhone's web browser; the web app does not connect to Apple Watch.",
            "The watch app is designed for **watchOS 10 or later**. It comes bundled with the iPhone app, so there is no separate Apple Watch download. Once installed, starting a workout on the iPhone opens Liftsmith on the watch.",
          ],
        },
        {
          h2: "Log and adjust sets from your wrist",
          p: [
            "Apple Watch shows the current exercise, your set, the weight and the reps, along with the plates for barbell lifts. Tap **Log set** to record the set. To change it first, select the weight or reps and turn the Digital Crown, or use the − and + buttons.",
            "On Apple Watch models that support Double Tap, that gesture can log a set or add 30 seconds to a rest. The Always On display keeps the current set readable when you lower your wrist. After the last set of an exercise, the watch asks how it felt.",
          ],
        },
        {
          h2: "Rest, heart rate and Apple Health",
          p: [
            "Rest starts automatically after you log a set, and the watch taps your wrist when rest ends if vibration is on. During the workout, the watch measures heart rate and sends it to the iPhone.",
            "When you finish, the iPhone saves the workout and can write it to Apple Health. The watch doesn't save a second copy, so one lifting session appears once.",
          ],
        },
        {
          h2: "Workouts without your iPhone nearby",
          p: [
            "Your iPhone sends today's plan to Apple Watch in advance. Choose **Start on watch** to do that workout while your iPhone stays in a locker. The watch keeps the logged sets and transfers them when your iPhone is reachable again.",
            "Apple Watch can't open an app on the iPhone, so a workout that uses both devices starts on the iPhone. With Pro, the watch also offers **Machine taken** during a workout connected to the iPhone, swapping to an exercise that uses different equipment.",
          ],
        },
        {
          h2: "Experimental features in Labs",
          p: [
            "Pro subscribers can try **Watch rep counting** in Settings › Labs. The watch sends wrist motion to the iPhone, which estimates reps for exercises where the wrist moves. Pull-ups, planks and carries aren't counted this way. These features are optional, and the regular Log set button always remains available.",
          ],
        },
      ],
      mid: {
        title: apple ? "Start your next workout" : "Try Liftsmith in your browser",
        body: apple
          ? "Plan on your iPhone and log from your Apple Watch."
          : "The web app plans and logs your workouts today, without an Apple Watch connection.",
        button: "Start free",
      },
      end: {
        title: "Keep track of every set",
        body: "Liftsmith plans your strength workouts and records your sets, weights and progress.",
      },
      faq: [
        [
          "Can I download Liftsmith for Apple Watch now?",
          apple
            ? "Yes. It is included with the Liftsmith iPhone app on the App Store."
            : "No. The iPhone app and its Apple Watch app have not been released on the App Store yet.",
        ],
        ["Does Apple Watch work with the Android or web version?", "No. The Apple Watch app works with Liftsmith on a paired iPhone."],
        [
          "Can I use Apple Watch without carrying my iPhone?",
          "Yes, when today's plan has already been sent to the watch. Start on watch runs that plan and syncs the result to your iPhone afterwards.",
        ],
        [
          "Is the Apple Watch app included for free?",
          "Yes. Basic workout logging on Apple Watch is free. Machine taken and Labs features require Pro.",
        ],
      ],
      links: [
        {
          href: "/blog/health-connect-and-apple-health-for-lifters/",
          label: "Apple Health and Liftsmith",
        },
        {
          href: "/apps/wear-os-workout-app/",
          label: "Liftsmith for Wear OS",
        },
        {
          href: "/features/watch-apps/",
          label: "all watch apps",
        },
      ],
    },
  ];
}

export const LANDINGS_WATCHES: Landing[] = watchLandings();
