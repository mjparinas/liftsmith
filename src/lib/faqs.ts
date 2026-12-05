// The public questions and answers. The home page shows FAQS (and its FAQPage data); /help/ shows every group in
// HELP (and FAQPage data for all of them); the admin Inbox's "Draft with AI" answers from ALL_FAQS
// (src/server/replyDraft.ts), so a drafted reply never says something the site doesn't.
import { BRAND } from "./brand";
import { REPLY_TIME } from "./contact";
import { FLAGS } from "./flags";
import { CONTACT_EMAIL } from "./site";
import { LIFETIME_PRICE, PRICES } from "./trial";

const TRIAL_DAYS = FLAGS.trialDays.default;
const name = BRAND.name;

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: `Is ${name} free?`,
    a: `Yes. The workout logger, plate graphic, rest timer, lock-screen notification and every fixed program (classic 5×5 and friends) are free. Pro adds adaptive programming, readiness adjustments, the recovery map and advanced stats, for ${PRICES.monthly.price} a month or ${PRICES.annual.price} a year, with a ${TRIAL_DAYS}-day free trial.`,
  },
  { q: "Are there ads?", a: "No, and there never will be. The subscription is the only way we make money." },
  {
    q: "Is it on Android and iPhone?",
    a: "Yes. The Android app is on Google Play now. The iPhone app is on the way to the App Store, with the same features. The full app also runs in your browser and works offline once it has loaded.",
  },
  {
    q: "What equipment do I need?",
    a: "Whatever you have. Tell it your gym's equipment and plates, or choose bodyweight only, and every exercise it plans is one you can do there.",
  },
  {
    q: "Does it work with my heart rate monitor?",
    a: "Any strap or watch that broadcasts standard Bluetooth heart rate works, including Polar and Wahoo straps, Garmin watches set to broadcast, Fitbit Charge 6 and Pixel Watch.",
  },
  {
    q: "Do I need an account?",
    a: "No. Everything works on your phone without one. Sign in with Google, Apple or your email when you want your workouts synced and backed up.",
  },
  { q: "How do I cancel?", a: "In two taps, from your Google Play or App Store subscriptions. No tricks and no countdowns." },
];

export interface HelpTopic {
  /** Its page is /help/<id>/. */
  id: string;
  title: string;
  /** The page's meta description and the line under the topic on /help/, 70 to 160 characters. */
  blurb: string;
  faqs: Faq[];
}

/** The help topics, in the order shown. /help/ lists them with their questions; each has its own page with the answers. */
export const HELP: HelpTopic[] = [
  {
    id: "basics",
    title: "The basics",
    blurb: `What ${name} costs, whether there are ads, which phones it runs on, the equipment you need, heart rate monitors, accounts and cancelling.`,
    faqs: FAQS,
  },
  {
    id: "training",
    title: "How the training works",
    blurb:
      "How the app picks your workout, exercises and weights, what RIR and today's call mean, fixed programs, and training around an injury.",
    faqs: [
      {
        q: `How does ${name} pick my workout?`,
        a: "It starts from your gym's equipment, the time you have and the muscles that have recovered, then picks exercises, sets, reps and weights from your own logged sets and where you are in your training block. Every pick shows a short line saying why.",
      },
      {
        q: "What is RIR?",
        a: "Reps in reserve: how many more reps you could have done at the end of a set. A block starts with a few in reserve and works closer to your limit week by week, then a lighter deload week lets you recover before the next block.",
      },
      {
        q: "How does it choose my weights?",
        a: "From what you actually lifted last time and how hard it felt. Hit every rep with reps to spare and the weight goes up; miss reps and it holds or comes down. Barbell weights are rounded to plates you own, and the plate graphic shows what to load on each side.",
      },
      {
        q: "What is today's call?",
        a: "Each day the app reads your recent training and, if you allow it, sleep, resting heart rate and HRV from Health Connect or Apple Health. It then suggests pushing harder, training as planned or going easy, and says which signals led to it. You can always pick a different call.",
      },
      {
        q: "Can I follow a fixed program instead?",
        a: "Yes, and they're free. Classic 5×5, novice 3×5, 5×5 plus arms, ramping 5×5, tiered progression, training max waves and bodyweight skills all follow their own published rules. You can also build your own routines.",
      },
      {
        q: "I'm injured. Can it work around that?",
        a: "Tell it what hurts under Injuries and sore spots and it skips or lightens the exercises that load that area, swapping in ones that don't. It isn't medical advice, so see a professional for anything more than everyday soreness.",
      },
    ],
  },
  {
    id: "data",
    title: "Your data, accounts and sync",
    blurb:
      "Where your workouts are kept, moving to a new phone, Health Connect and Apple Health, exporting your data, deleting your account and the app's languages.",
    faqs: [
      {
        q: "Where are my workouts kept?",
        a: "On your phone first, so the app works with no signal in the gym. If you sign in, they're also synced to your account so your other devices and the web dashboard have them.",
      },
      {
        q: "How do I move to a new phone?",
        a: "Sign in on the new phone with the same Google, Apple or email sign-in and everything comes back. Without an account, make a backup file under Settings › Saving and backup and restore it on the new phone. App data isn't included in phone backups, so use one of these two ways.",
      },
      {
        q: "Does it read Health Connect or Apple Health?",
        a: "Only if you allow it. It can read weigh-ins and body fat (from smart scales, for example), sleep, resting heart rate, HRV and VO₂ max, and save your workouts there. You choose each permission, and you can turn them off at any time.",
      },
      {
        q: "Can I export my data?",
        a: "Yes. Settings has a CSV of every working set for spreadsheets, and a full backup file under Saving and backup.",
      },
      {
        q: "How do I delete my account?",
        a: "In the app, open Settings › Account and sync and choose Delete my account. It's deleted straight away, along with everything synced to it. The delete account page on this site has the steps and what is kept.",
      },
      {
        q: "Which languages does it speak?",
        a: "The app is in English, Spanish, French, German, Italian, Japanese, Brazilian Portuguese, Korean, Polish and Turkish, and follows your phone's language unless you pick one in Settings. This site's home and pricing pages are in all ten too.",
      },
    ],
  },
  {
    id: "billing",
    title: "Pro, trials and billing",
    blurb:
      "What Pro costs, how the free trial works, sharing Pro with your family, refunds, and what to do when Pro doesn't show after you buy it.",
    faqs: [
      {
        q: "What does Pro cost?",
        a: `${PRICES.monthly.price} a month or ${PRICES.annual.price} a year (${PRICES.annual.note?.toLowerCase()}), in US dollars. On the website you can also buy personal Pro once for ${LIFETIME_PRICE.price}: Pro for the life of the Liftsmith service, not a Coach plan. The store shows the price in your own currency before you pay.`,
      },
      {
        q: "What does lifetime Pro mean?",
        a: `Lifetime is personal Pro for as long as Liftsmith offers Pro — not a promise the service runs forever, and not Coach. Your workouts and a free export stay yours on the free plan even if Pro or the service ends. Buy it on the website (${LIFETIME_PRICE.price} once). If you have an open subscription, cancel it after you buy so you aren't billed twice.`,
      },
      {
        q: "How does the free trial work?",
        a: `Eligible lifters can try Pro free for ${TRIAL_DAYS} days on a monthly or yearly plan. Lifetime has no trial. On the web, you'll need an account and a card. To avoid a charge, cancel before the trial ends in Manage subscription in the web app, or in the store where you signed up. Otherwise, the plan you picked starts when the trial ends.`,
      },
      {
        q: "Can my family share Pro?",
        a: "Yes, on the annual plan, through Google Play's or Apple's own family sharing. The monthly plan and lifetime are for one person.",
      },
      {
        q: "How do I get a refund?",
        a: "If you paid on the web (subscription or lifetime), contact us to request a refund. A full refund of lifetime removes Pro from that account. For store purchases, use Google Play's order history or Apple's Report a Problem page.",
      },
      {
        q: "I bought Pro but it isn't showing.",
        a: "Open Settings › Liftsmith Pro and tap Restore purchases, signed in to the same Google or Apple account you paid with (or your Liftsmith account on the web). If it still doesn't show, write to us with the store's order number or your Stripe receipt.",
      },
    ],
  },
  {
    id: "trouble",
    title: "Something isn't working",
    blurb:
      "Fixes for a rest timer missing from your lock screen and a heart rate monitor that won't connect, plus how to report a bug to us.",
    faqs: [
      {
        q: "The rest timer doesn't show on my lock screen.",
        a: "Allow notifications for the app. On Android the timer is an ongoing notification; on iPhone it's a Live Activity, so check that Live Activities are on in iPhone Settings › Liftsmith.",
      },
      {
        q: "My heart rate monitor won't connect.",
        a: "Make sure it's broadcasting (on many watches that's a setting), close other apps that might be connected to it, and keep it close to your phone. The app retries and tells you what went wrong if it can't connect.",
      },
      {
        q: "How do I report a bug?",
        a: `In the app, go to Settings › Send feedback or report a bug. You can add a screenshot and the device details that help us find it. Or use the contact page or email ${CONTACT_EMAIL}. A person replies within ${REPLY_TIME}.`,
      },
    ],
  },
];

export const helpPath = (t: HelpTopic) => `/help/${t.id}/`;
export const HELP_BY_ID = new Map(HELP.map((t) => [t.id, t]));

/** A question's anchor on its topic page: "How do I cancel?" → "how-do-i-cancel". */
export const faqAnchor = (q: string) =>
  q
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Every question on the site, home page and help page together, each once. */
export const ALL_FAQS: Faq[] = HELP.flatMap((g) => g.faqs);

/** schema.org FAQPage data for a list of questions. */
export const faqJsonLd = (faqs: Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
