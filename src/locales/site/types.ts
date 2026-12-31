// The shape of the website's translated text (src/lib/siteLang.ts): the home page, the pricing page and the frame
// around them (header, footer, store badges, calls to action). One file per language beside this one; English (en.ts)
// is the source and reads its questions and plan lists from src/lib/faqs.ts and src/lib/plans.ts, so the English
// site, the help page and the Inbox's drafted replies never disagree. Placeholders in braces are filled with `fill()`:
// {name} the app's name, {days} the trial length, {n} a count, {monthly} and {annual} the prices, {perMonth} the
// annual price per month, {store} a store's name.
import type { Faq } from "@/lib/faqs";

export interface Titled {
  title: string;
  body: string;
}

export interface SiteText {
  chrome: {
    nav: {
      features: string;
      simulator: string;
      exercises: string;
      guides: string;
      blog: string;
      tools: string;
      pricing: string;
      faq: string;
    };
    /** aria-label of the header nav, the narrow screens' menu button and its list. */
    siteNav: string;
    menu: string;
    siteMenu: string;
    signIn: string;
    startFree: string;
    tagline: string;
    footerBlurb: string;
    cols: { product: string; learn: string; tools: string; support: string; company: string; exercises: string; otherSites: string };
    links: {
      openApp: string;
      features: string;
      simulator: string;
      whoFor: string;
      /** The gym finder's pages (/gyms/). */
      gyms: string;
      /** The trainer, coach and physio directory (/trainers/). */
      trainers: string;
      coaches: string;
      pricing: string;
      whatsNew: string;
      /** The community: ideas, bugs, roadmap (/community/). */
      community: string;
      exercises: string;
      muscles: string;
      programs: string;
      coachPrograms: string;
      routineLibrary: string;
      equipment: string;
      guides: string;
      blog: string;
      generator: string;
      plates: string;
      oneRm: string;
      warmUp: string;
      rpe: string;
      standards: string;
      dots: string;
      tdee: string;
      help: string;
      contact: string;
      status: string;
      deleteAccount: string;
      about: string;
      compare: string;
      fromStrong: string;
      fromHevy: string;
      privacy: string;
      terms: string;
      trust: string;
      accessibility: string;
    };
    /** The store badge credit the badge guidelines ask for. */
    trademarks: string;
    language: string;
    breadcrumb: string;
    banner: { label: string; points: [string, string, string, string]; button: string };
    sticky: string;
    badges: {
      playSmall: string;
      appleSmall: string;
      soon: string;
      comingSoon: string;
      web: string;
      webSmall: string;
      webBig: string;
    };
  };
  home: {
    title: string;
    shareTitle: string;
    description: string;
    eyebrow: string;
    h1a: string;
    h1b: string;
    lede: string;
    cta: string;
    demosButton: string;
    checks: [string, string, string, string];
    how: {
      eyebrow: string;
      title: string;
      /** A link under the first step to the gym finder (/gyms/). */ findGym: string;
      steps: Titled[];
      cta: string;
    };
    features: {
      eyebrow: string;
      title: string;
      /** In the order of FEATURE_SHOTS in HomeView. */
      items: { eyebrow: string; title: string; body: string; points: string[]; alt: string; cta: string }[];
    };
    mid: { title: string; body: string; cta: string };
    /** `found` is the secret toast for whoever makes the demo figure dance (five quick taps). */
    demos: { eyebrow: string; title: string; body: string; cta: string; picker: string; found: string };
    /** The "Try it" set card (TryLog): placeholders {n}, {total} and {weight}. */
    tryIt: {
      eyebrow: string;
      title: string;
      body: string;
      setOf: string;
      log: string;
      last: string;
      rest: string;
      restOver: string;
      next: string;
      logged: string;
      demoRest: string;
      done: string;
      nextTime: string;
      again: string;
      cta: string;
    };
    more: {
      eyebrow: string;
      title: string;
      items: Titled[];
    };
    /** Links to the free exercise guides and calculators (internal links for search, 2026-11-17). */
    learn: { eyebrow: string; title: string; body: string; exercises: string; tools: string };
    juice: { eyebrow: string; title: string; body: string; cta: string; alt: string };
    quotes: { eyebrow: string; title: string; sample: string; looking: string; lookingRest: string; cta: string };
    pricing: {
      eyebrow: string;
      title: string;
      body: string;
      free: string;
      forever: string;
      startFree: string;
      daysFree: string;
      perYear: string;
      perMonth: string;
      /** "About $3.33 a month, or $6.99 a month" */
      priceNote: string;
      trialCta: string;
      /** The coach band under the plans, linking to /coaches/. */
      coachLead: string;
      coachRest: string;
      coachCta: string;
      billed: string;
    };
    faq: { eyebrow: string; title: string };
    final: { title: string; body: string; cta: string; pricing: string };
  };
  /** The hero's 3D lifter (HeroLift). */
  hero: {
    alt: string;
    figure: string;
    set: string;
    eachSide: string;
    reps: string;
    volume: string;
    e1rm: string;
    total: string;
    loading: string;
    paused: string;
    caption: string;
    /** The chip on a set that beat the last one. */
    best: string;
    /** What the running total weighs about as much as. */
    piano: string;
    car: string;
    /** The kg / lb switch's label. */
    units: string;
    /** The motion's phase labels (English, from src/lib/demo) in this language. */
    phases: Record<string, string>;
  };
  pricing: {
    title: string;
    description: string;
    h1: string;
    intro: string;
    freeAdaptive: string;
    savings: string;
    webTrial: string;
    /** Under the trial button, filled in the browser: {date} is the day a trial started today ends. */
    trialEnds: string;
    /** One-time personal Pro on the website (life of the service + free export). */
    lifetimeTitle: string;
    /** Unit under the one-time price ("once"). */
    lifetimeOnce: string;
    lifetimeNote: string;
    lifetimeCta: string;
    proof: string;
    proofCaption: string;
    coachesJump: string;
    included: string;
    notIncluded: string;
    compare: string;
    caption: string;
    feature: string;
    billing: string;
    termsBefore: string;
    termsLink: string;
    termsAfter: string;
    endTitle: string;
    endBody: string;
    /** Coach plans (src/lib/coachPlans.ts): Pro's few clients, Coach and Coach Plus. */
    coach: {
      title: string;
      intro: string;
      upTo: string;
      noLimit: string;
      inPro: string;
      orMonthly: string;
      free: string;
      cta: string;
      alt: string;
    };
  };
  /** The page for coaches (/coaches/, CoachesView): trainer mode, what clients share, and what it costs. */
  coaches: {
    title: string;
    description: string;
    h1: string;
    intro: string;
    cta: string;
    how: { title: string; steps: Titled[] };
    see: {
      title: string;
      body: string;
      seesLabel: string;
      sees: string[];
      optLabel: string;
      opt: string[];
      neverLabel: string;
      never: string[];
    };
    cost: { title: string; body: string; contactBefore: string; contactLink: string };
    faqTitle: string;
    faqs: Faq[];
    endTitle: string;
    endBody: string;
  };
  /** The home page's questions (FAQS) and the pricing page's billing questions, in the same order as English. */
  faqs: Faq[];
  billing: Faq[];
  plans: {
    free: string[];
    pro: string[];
    /** PLAN_TABLE's group names and each group's feature names, in its order. */
    groups: string[];
    rows: string[][];
    never: string;
    annualPlan: string;
    onceAWeek: string;
  };
}
