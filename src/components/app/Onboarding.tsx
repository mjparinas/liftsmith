"use client";

import { useEffect, useRef, useState } from "react";

import { Info } from "@/components/Info";
import { SCREEN_TITLE } from "@/components/titles";
import { track } from "@/lib/analytics";
import { markSeen } from "@/lib/appNews";
import { readAccount } from "@/lib/auth";
import { useBack } from "@/lib/back";
import { billingLive, useBilling, webBilling } from "@/lib/billing";
import { BRAND } from "@/lib/brand";
import { coachSignup, isCoachSignupHash, isTeamCode, pendingCoach, saveCoachSignup, savePendingCoach } from "@/lib/coachInvite";
import { savePicked } from "@/lib/coachMode";
import { PRESETS, switchGymUnit, unitFromLocale, type GymPreset } from "@/lib/defaults";
import { estimate } from "@/lib/e1rm";
import { flag } from "@/lib/flags";
import { markAdded, placeKit } from "@/lib/gymDirectory";
import { gymName } from "@/lib/gymNames";
import { decodeGym, kitOf, type GymKit } from "@/lib/gymShare";
import { connectHealth, healthAvailable, readBodyStats, readHints } from "@/lib/health";
import { t } from "@/lib/i18n";
import { haptic } from "@/lib/juice";
import { KNOWN_LIFTS } from "@/lib/progression";
import { keepStorage } from "@/lib/saving";
import { useApp } from "@/lib/store";
import { tooYoung } from "@/lib/teen";
import { declineTrial, startTrial } from "@/lib/trial";
import type { Experience, Goal, Profile, Unit } from "@/lib/types";
import { fromKg, toKg } from "@/lib/units";
import { firstReveal } from "@/lib/unlocks";

import { CoachJoin } from "./CoachJoin";
import { NearbyGyms } from "./NearbyGyms";
import { Plans, ProFeatures } from "./Pro";
import { go } from "./router";
import { SaveStep } from "./Saving";
import { BumpField, Button } from "./ui";
import { Welcome } from "./Welcome";

function Tile({ title, blurb, active, onClick }: { title: string; blurb?: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => {
        haptic("tick");
        onClick();
      }}
      className={`press relative flex w-full flex-col justify-start rounded-2xl border p-4 text-left ${active ? "border-accent/70 bg-accent/12 shadow-[0_0_0_3px_rgb(76_141_255/0.14),0_10px_30px_-14px_rgb(76_141_255/0.7)]" : "border-line bg-surface hover:border-accent/30"}`}
    >
      {active && (
        <span
          className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full border border-accent/70 bg-accent/20 text-accent"
          aria-hidden
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      )}
      <div className="pr-6 font-semibold">{title}</div>
      {blurb && <div className="mt-0.5 text-sm text-muted">{blurb}</div>}
    </button>
  );
}

const GOALS: { id: Goal; title: string; blurb: string }[] = [
  {
    id: "muscle",
    get title() {
      return t("goal.muscle");
    },
    get blurb() {
      return t("setup.goal.muscle.blurb");
    },
  },
  {
    id: "strength",
    get title() {
      return t("goal.strength");
    },
    get blurb() {
      return t("setup.goal.strength.blurb");
    },
  },
  {
    id: "general",
    get title() {
      return t("goal.general");
    },
    get blurb() {
      return t("setup.goal.general.blurb");
    },
  },
];
const LEVELS: { id: Experience; title: string; blurb: string }[] = [
  {
    id: "new",
    get title() {
      return t("setup.exp.new");
    },
    get blurb() {
      return t("setup.exp.new.blurb");
    },
  },
  {
    id: "intermediate",
    get title() {
      return t("setup.exp.intermediate");
    },
    get blurb() {
      return t("setup.exp.intermediate.blurb");
    },
  },
  {
    id: "advanced",
    get title() {
      return t("exp.advanced");
    },
    get blurb() {
      return t("setup.exp.advanced.blurb");
    },
  },
];

type StepId = "goal" | "gym" | "days" | "save" | "pro" | "coach";
const STEP_NAMES: Record<StepId, string> = {
  goal: "Goal and experience",
  gym: "Gym and units",
  days: "Days and body weight",
  save: "Save your progress",
  pro: "Pro trial offer",
  coach: "Coach invite",
};
// Three focused questions, then an optional save/payoff and optional Pro offer. Notifications, heart rate and
// usage stats wait until Start workout or Settings (setup-wizard.md, Melvin 2026-12-01).
const FULL: StepId[] = ["goal", "gym", "days", "save", "pro"];
// Invited by a coach and signed in (trainer mode, 2026-11-12): agree to share, then only the gym and the body. The coach's
// starting setup answers the goal, experience and days; signing in already saves the workouts; and a client doesn't
// need Pro, so there's no trial offer. Everything skipped can be changed later in Settings.
const COACH: StepId[] = ["coach", "gym", "days"];
// Already signed in (coach signup, or signed in on Welcome to an empty account): skip "Save your progress".
const WITHOUT_SAVE = (steps: StepId[]) => steps.filter((s) => s !== "save");

const KNOWN = [
  {
    id: KNOWN_LIFTS.squat,
    get name() {
      return t("setup.knownSquat");
    },
  },
  {
    id: KNOWN_LIFTS.hpush,
    get name() {
      return t("setup.knownBench");
    },
  },
  {
    id: KNOWN_LIFTS.hinge,
    get name() {
      return t("setup.knownDeadlift");
    },
  },
  {
    id: KNOWN_LIFTS.vpush,
    get name() {
      return t("setup.knownPress");
    },
  },
];

/** Turns "weight × reps" entries into estimated one-rep maxes in kg. Blank entries keep what was saved. */
export function knownMaxes(
  entries: Record<string, { w: string; r: string }>,
  unit: Unit,
  prev?: Profile["knownMaxes"],
): Profile["knownMaxes"] {
  const out = { ...(prev ?? {}) };
  for (const [id, { w, r }] of Object.entries(entries)) {
    const weight = Number(w);
    const reps = Math.min(15, Math.max(1, Number(r) || 1));
    if (weight > 0) out[id] = Math.round(estimate(toKg(weight, unit), reps) * 10) / 10;
  }
  return Object.keys(out).length ? out : undefined;
}

/** The setup wizard: first run, and again from Settings ("Run setup again"). */
export function Onboarding({ rerun = false }: { rerun?: boolean }) {
  const { profile, setProfile, addGym, importGym, gyms } = useApp();
  const [step, setStep] = useState(0);
  // First run ends with the Pro trial offer once billing is live; a rerun from Settings doesn't show it again.
  // Until then there's nothing to buy, so no priced offer is shown (store review, AGENTS.md "Money").
  // The web app sells Pro too (Stripe), but only to a signed-in account, so its setup doesn't end on the offer: the
  // Pro tags and the paywall carry it there (money.md, "Pro on the web").
  const withPro = !(rerun || !billingLive() || webBilling());
  // A coach's invite waiting on this device (coachInvite.ts); the coach path starts once the lifter is signed in.
  const [coach, setCoach] = useState(() => (rerun ? "" : pendingCoach()));
  const [coachPath, setCoachPath] = useState(false);
  // The code as of the latest tap (the welcome screen's "Set up on my own" clears it and starts in the same tap).
  const coachNow = useRef(coach);
  // Came in through the coaches page to coach (coachSignup); the coach's own path starts once they're signed in.
  const [coaching, setCoaching] = useState(() => !rerun && !coach && coachSignup());
  const [coachingPath, setCoachingPath] = useState(false);
  const coachingNow = useRef(coaching);
  // Signed in on Welcome (or already) skips the save step: the account already backs things up.
  const [signedInSetup, setSignedInSetup] = useState(() => !!readAccount());
  const base = withPro ? FULL : FULL.filter((s) => s !== "pro");
  const flow = coachPath ? COACH : coachingPath || signedInSetup ? WITHOUT_SAVE(base) : base;
  const STEPS = flow.length;
  const cur = flow[step] ?? "goal";
  // Question steps only (not save/pro) for the "Step N of M" label.
  const questionTotal = flow.filter((s) => s === "goal" || s === "gym" || s === "days" || s === "coach").length;
  const questionIndex = flow.slice(0, step + 1).filter((s) => s === "goal" || s === "gym" || s === "days" || s === "coach").length;
  const trialDays = flag("trialDays");
  // The store's own trial length for this person (null once they've used a trial), else the flag's.
  const offers = useBilling((b) => b.offers);
  const offerDays = offers ? (offers.find((o) => o.trialDays)?.trialDays ?? null) : trialDays;
  // First run opens on the welcome screen; a rerun from Settings goes straight to the questions.
  const [welcome, setWelcome] = useState(!rerun);
  // Signed in on the welcome screen to an account with nothing on it yet: say so on the first question.
  const [freshAccount, setFreshAccount] = useState(false);
  const [keepGyms, setKeepGyms] = useState(rerun && gyms.length > 0);
  // The gym's id seeds the day's plan: the preview at the end of setup and Today's first workout use the same one.
  const [setupGymId] = useState(() => crypto.randomUUID());
  const [name, setName] = useState(profile.name);
  const [goal, setGoal] = useState<Goal>(profile.goal);
  // First run starts on New to lifting, the safe guess (lighter starting weights, familiar lifts); a rerun keeps the answer.
  const [exp, setExp] = useState<Experience>(rerun ? profile.experience : "new");
  const [preset, setPreset] = useState<GymPreset>("commercial");
  // A gym another lifter listed nearby (gymDirectory.ts), taken instead of a preset.
  const [found, setFound] = useState<{ id: string; kit: GymKit; place?: string } | null>(null);
  // First run picks kg/lb from the device locale (US English → lb); a rerun keeps the saved unit.
  const [unit, setUnit] = useState<Unit>(() => (rerun || profile.onboarded ? profile.unit : unitFromLocale()));
  const [days, setDays] = useState(profile.daysPerWeek);
  const [bw, setBw] = useState(() => {
    const u = rerun || profile.onboarded ? profile.unit : unitFromLocale();
    const kg = profile.bodyweight || (u === "lb" ? 77 : 80);
    return Math.round(fromKg(kg, u));
  });
  const [age, setAge] = useState(profile.birthYear ? String(new Date().getFullYear() - profile.birthYear) : "");
  const [sex, setSex] = useState<Profile["sex"]>(profile.sex);
  const [fineTuneOpen, setFineTuneOpen] = useState(false);
  const [maxesOpen, setMaxesOpen] = useState(false);
  // Known lifts as weight × reps, in the lifter's unit.
  const [maxes, setMaxes] = useState<Record<string, { w: string; r: string }>>(() =>
    Object.fromEntries(
      KNOWN.map((k) => [
        k.id,
        { w: profile.knownMaxes?.[k.id] ? String(Math.round(fromKg(profile.knownMaxes[k.id]!, profile.unit))) : "", r: "1" },
      ]),
    ),
  );
  const [canHealth, setCanHealth] = useState(false);
  const [healthNote, setHealthNote] = useState<string | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => void healthAvailable().then(setCanHealth), []);
  // The setup funnel: which step each install reached.
  useEffect(() => {
    if (welcome) return track("onboarding_step", { step: -1, name: "Welcome" });
    track("onboarding_step", { step, name: STEP_NAMES[cur] });
    if (cur === "pro") track("paywall_view", { from: "setup" });
  }, [step, welcome, cur]);

  const fillFromHealth = async () => {
    const ok = await connectHealth();
    track("permission", { name: "health", granted: ok });
    if (!ok) return setHealthNote(t("setup.health.denied"));
    setPrefilled(true);
    const h = await readHints();
    if (h.bodyweight) setBw(Math.round(fromKg(h.bodyweight, unit)));
    // Height isn't asked in setup, but TDEE (Tools) uses it, so keep it when Health has it.
    if (h.height && h.height >= 100 && h.height <= 250) setProfile({ heightCm: Math.round(h.height) });
    // Apple Health also has sex and date of birth (Health Connect has neither); fill the boxes still empty.
    const c = await readBodyStats(true);
    if (c.sex && !sex) setSex(c.sex);
    const years = c.birthYear ? new Date().getFullYear() - c.birthYear : 0;
    if (!age && years >= 13 && years <= 100) setAge(String(years));
    setHealthNote(h.bodyweight ? t("setup.health.filled") : t("setup.health.noWeight"));
  };

  const finish = (pro?: Profile["pro"]) => {
    setProfile({ unit });
    // The pill is the plates' unit: a rerun that keeps gyms still switches their kit when kg ↔ lb changes.
    if (keepGyms) {
      for (const g of useApp.getState().gyms) if (g.unit !== unit) useApp.getState().saveGym(switchGymUnit(g, unit));
    }
    const id = keepGyms ? profile.activeGymId : found ? importGym(found.kit, found.place, setupGymId) : addGym(preset, setupGymId);
    if (!keepGyms && found) markAdded(found.place ? null : found.id, found.place);
    const years = Number(age);
    setProfile({
      name: name.trim(),
      goal,
      experience: exp,
      unit,
      daysPerWeek: days,
      bodyweight: toKg(bw, unit),
      birthYear: years >= 13 && years <= 100 ? new Date().getFullYear() - years : profile.birthYear,
      sex,
      knownMaxes: knownMaxes(maxes, unit, profile.knownMaxes),
      activeGymId: id,
      onboarded: true,
      // A first setup starts unlocks (unlocks.ts): an experienced lifter starts three workouts in. A rerun, or a
      // profile from before unlocks, keeps what it has.
      ...(!rerun && !profile.onboarded && !profile.reveal ? { reveal: firstReveal(exp) } : {}),
      ...(pro ? { pro } : {}),
    });
    // A first setup has nothing to catch up on: the current release isn't announced to it (appNews.ts).
    if (!rerun && !profile.onboarded) markSeen();
    useApp.getState().applyAccess();
    // In a browser, ask it to keep this site's storage, so the workouts saved here aren't cleared (saving.ts).
    void keepStorage();
    track("onboarding_complete", {
      rerun,
      goal,
      experience: exp,
      days,
      preset: keepGyms ? "kept" : found ? "nearby" : preset,
      unit,
      healthPrefill: prefilled,
    });
    haptic("success");
    if (coachPath) {
      savePendingCoach("");
      track("feature", { name: "trainer", detail: "setup" });
    }
    // A coach signing up from the coaches page lands on the coaching screen, ready to send the first invite.
    if (coachingPath) {
      track("feature", { name: "trainer", detail: "coachSetup" });
      // Coaching opens on the coach's pages (coachMode.ts), not the first page that asks which side they're on.
      savePicked("coach");
      return go("trainer", "clients");
    }
    // A first run that came in through the website's "Sign in" link (#/account), or a coach's invite link (#/trainer/<code>)
    // on the coach path, ends on Today, not on that screen.
    // So does a coach's sign-up (#/trainer) turned into the usual setup with "I'm here to train".
    if (rerun || coachPath || location.hash.startsWith("#/account") || isCoachSignupHash(location.hash)) go("today");
  };

  // The coach path: agreed, so take the coach's starting answers and go on to the gym.
  const joined = (s: { goal?: Goal; experience?: Experience; days?: number }) => {
    if (s.goal) setGoal(s.goal);
    if (s.experience) setExp(s.experience);
    if (s.days) setDays(s.days);
    setStep(1);
  };
  // Not joining after all (or the code no longer works): the usual setup, and the code is forgotten.
  const ownWay = () => {
    savePendingCoach("");
    coachNow.current = "";
    setCoach("");
    setCoachPath(false);
    setStep(0);
  };

  // The Back button and the phone's back button do the same thing: the previous question, then the
  // welcome screen on first run. On a rerun's first question, the phone's back leaves for the previous screen.
  const stepBack = () => (step > 0 ? setStep(step - 1) : rerun ? go("settings") : setWelcome(true));
  useBack(!welcome && (step > 0 || !rerun), stepBack);

  if (welcome)
    return (
      <Welcome
        coach={coach}
        onCoach={(c) => {
          savePendingCoach(c);
          coachNow.current = c;
          setCoach(c);
        }}
        coaching={coaching}
        onCoaching={(on) => {
          saveCoachSignup(on);
          coachingNow.current = on;
          setCoaching(on);
        }}
        onStart={(signedIn) => {
          setFreshAccount(!!signedIn);
          setSignedInSetup(!!signedIn || !!readAccount());
          // A school team's code joins after setup (App.tsx opens the team with it), not through the coach path.
          setCoachPath(!!coachNow.current && !isTeamCode(coachNow.current) && !!readAccount());
          setCoachingPath(!coachNow.current && coachingNow.current && !!readAccount());
          setStep(0);
          setWelcome(false);
        }}
      />
    );

  const showUnits = !(preset === "bodyweight" && !found && !keepGyms);
  const years = Number(age);
  const draftBirthYear = years >= 13 && years <= 100 ? new Date().getFullYear() - years : undefined;

  return (
    <main className="aurora safe-top safe-bottom mx-auto flex min-h-dvh max-w-lg flex-col px-5">
      <div className="mt-6 flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" aria-hidden>
          {Array.from({ length: STEPS }, (_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= step ? "bg-gradient-to-r from-accent to-accent-2" : "bg-line"}`}
            />
          ))}
        </div>
        {questionTotal > 0 && (cur === "goal" || cur === "gym" || cur === "days" || cur === "coach") && (
          <p className="shrink-0 text-xs font-semibold tabular-nums text-muted">
            {t("setup.stepOf", { n: questionIndex, total: questionTotal })}
          </p>
        )}
      </div>
      <div key={step} className="animate-rise flex-1 py-8 pb-28">
        {cur === "coach" && <CoachJoin code={coach} name={name} onName={setName} onJoined={joined} onOwn={ownWay} />}
        {cur === "goal" && (
          <>
            <div>
              <p className="text-gradient text-sm font-bold uppercase tracking-[0.16em]">{BRAND.name}</p>
              <h1 className={`mt-1 ${SCREEN_TITLE}`}>{t("setup.goal.title")}</h1>
            </div>
            {freshAccount && (
              <p role="status" className="card mt-4 px-4 py-3 text-sm text-muted">
                {t("setup.welcome.fresh")}
              </p>
            )}
            <div className="mt-6 space-y-3">
              {GOALS.map((g) => (
                <Tile key={g.id} title={g.title} blurb={g.blurb} active={goal === g.id} onClick={() => setGoal(g.id)} />
              ))}
            </div>
            <h2 className="mt-8 text-lg font-semibold">{t("setup.exp.title")}</h2>
            <div className="mt-3 space-y-3">
              {LEVELS.map((g) => (
                <Tile key={g.id} title={g.title} blurb={g.blurb} active={exp === g.id} onClick={() => setExp(g.id)} />
              ))}
            </div>
          </>
        )}
        {cur === "gym" && (
          <>
            <h1 className={SCREEN_TITLE}>{t("setup.gym.title")}</h1>
            <p className="mt-2 text-muted">{t("setup.gym.note")}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {rerun && gyms.length > 0 && (
                <Tile
                  title={t("setup.gym.keep")}
                  blurb={gyms.map((g) => gymName(g.name)).join(", ")}
                  active={keepGyms}
                  onClick={() => {
                    setKeepGyms(true);
                    setFound(null);
                  }}
                />
              )}
              {PRESETS.map((p) => (
                <Tile
                  key={p.id}
                  title={rerun ? t("setup.gym.add", { name: t(`gym.kind.${p.id}`) }) : t(`gym.kind.${p.id}`)}
                  blurb={t(`gym.kind.${p.id}.blurb`)}
                  active={!keepGyms && !found && preset === p.id}
                  onClick={() => {
                    setKeepGyms(false);
                    setFound(null);
                    setPreset(p.id);
                  }}
                />
              ))}
            </div>
            <div className="mt-4">
              <NearbyGyms
                picked={found?.id ?? null}
                onPick={(l) => {
                  const kit = decodeGym(l.code);
                  if (!kit) return;
                  setKeepGyms(false);
                  setFound({ id: l.id, kit: { ...kit, name: l.name } });
                }}
                onPickPlace={(p) => {
                  setKeepGyms(false);
                  setFound({ id: p.id, kit: placeKit(p, unit).kit, place: p.id });
                }}
              />
            </div>
            {showUnits && (
              <div className="mt-6 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-muted">{t("setup.plates.short")}</span>
                <div className="inline-flex rounded-full border border-line bg-surface p-1" role="group" aria-label={t("setup.plates")}>
                  {(["kg", "lb"] as Unit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={unit === u}
                      onClick={() => {
                        haptic("tick");
                        setUnit(u);
                        setBw(Math.round(fromKg(toKg(bw, unit), u)));
                        setFound((f) => (f ? { ...f, kit: kitOf(switchGymUnit({ ...f.kit, id: setupGymId, updatedAt: 0 }, u)) } : f));
                      }}
                      className={`press min-h-9 rounded-full px-4 text-sm font-semibold ${unit === u ? "bg-accent/15 text-accent" : "text-muted"}`}
                    >
                      {u === "kg" ? t("units.kg") : t("units.lb")}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {cur === "days" && (
          <>
            <h1 className={SCREEN_TITLE}>{t("setup.days.title")}</h1>
            <div className="mt-6 grid grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={days === d}
                  onClick={() => {
                    haptic("tick");
                    setDays(d);
                  }}
                  className={`press num aspect-square rounded-2xl border text-xl font-bold ${days === d ? "border-accent/70 bg-accent/15 text-ink" : "border-line bg-surface"}`}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">{t("setup.days.note")}</p>
            <h2 className="mt-8 text-lg font-semibold">{t("setup.bw.title")}</h2>
            <p className="text-sm text-muted">
              {t("setup.bw.note")}
              <Info term="firstWeights" />
            </p>
            {canHealth && (
              <button
                type="button"
                onClick={fillFromHealth}
                className="press mt-3 min-h-11 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold"
              >
                {t("setup.health.fill", { source: /iPhone|iPad/.test(navigator.userAgent) ? "Apple Health" : "Health Connect" })}
              </button>
            )}
            {healthNote && <p className="mt-2 text-sm text-muted">{healthNote}</p>}
            <div className="mt-3 flex items-center gap-3">
              <BumpField
                value={bw ? String(bw) : ""}
                onChange={(v) => setBw(Number(v) || 0)}
                step={1}
                start={unit === "lb" ? 170 : 75}
                max={unit === "lb" ? 700 : 320}
                label={t("settings.bodyweight.label")}
                size="lg"
                className="w-56"
              />
              <span className="text-muted">{unit}</span>
            </div>
            <button
              type="button"
              aria-expanded={fineTuneOpen}
              onClick={() => setFineTuneOpen(!fineTuneOpen)}
              className="press mt-6 min-h-11 text-sm font-semibold text-accent"
            >
              {fineTuneOpen ? t("setup.fineTune.hide") : t("setup.fineTune.show")}
            </button>
            {fineTuneOpen && (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-muted">{t("setup.fineTune.note")}</p>
                <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
                  <label htmlFor="setup-age" className="font-semibold">
                    {t("setup.age")}
                  </label>
                  <BumpField
                    id="setup-age"
                    label={t("setup.age")}
                    placeholder={t("setup.age")}
                    value={age}
                    onChange={(v) => setAge(v.slice(0, 3))}
                    step={1}
                    start={30}
                    min={13}
                    max={110}
                    className="w-56"
                  />
                  <span className="font-semibold" id="setup-sex">
                    {t("setup.sex")}
                  </span>
                  <div className="flex gap-2" role="group" aria-labelledby="setup-sex">
                    {(["female", "male"] as const).map((x) => (
                      <button
                        key={x}
                        type="button"
                        aria-pressed={sex === x}
                        onClick={() => {
                          haptic("tick");
                          setSex(sex === x ? undefined : x);
                        }}
                        className={`press min-h-11 rounded-2xl border px-4 text-sm font-semibold ${sex === x ? "border-accent bg-accent/10" : "border-line bg-surface"}`}
                      >
                        {x === "female" ? t("setup.female") : t("setup.male")}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-muted">{t("setup.ageSex.note")}</p>
                {/* Nobody under 13 sets the app up (teen.ts, docs/decisions/school-teams.md). */}
                {tooYoung(age) && (
                  <p role="alert" className="card border-warn/50 p-3 text-sm text-warn">
                    {t("team.tooYoung")}
                  </p>
                )}
                <button
                  type="button"
                  aria-expanded={maxesOpen}
                  onClick={() => setMaxesOpen(!maxesOpen)}
                  className="press min-h-11 text-sm font-semibold text-accent"
                >
                  {maxesOpen ? t("setup.maxes.hide") : t("setup.maxes.show")}
                </button>
                {maxesOpen && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted">{t("setup.maxes.note")}</p>
                    {KNOWN.map((k) => (
                      <div key={k.id}>
                        <span className="text-sm font-medium">{k.name}</span>
                        <div className="mt-1 grid grid-cols-[1fr_auto_1fr_auto] items-center gap-x-2 gap-y-1.5">
                          <BumpField
                            label={t("setup.maxes.weight", { lift: k.name })}
                            placeholder={unit}
                            value={maxes[k.id].w}
                            onChange={(w) => setMaxes({ ...maxes, [k.id]: { ...maxes[k.id], w } })}
                            step={unit === "lb" ? 5 : 2.5}
                            start={unit === "lb" ? 135 : 60}
                            max={unit === "lb" ? 1500 : 700}
                            className="min-w-0"
                          />
                          <span className="text-sm text-muted">{unit}</span>
                          <BumpField
                            label={t("setup.maxes.reps", { lift: k.name })}
                            value={maxes[k.id].r}
                            onChange={(r) => setMaxes({ ...maxes, [k.id]: { ...maxes[k.id], r: r.slice(0, 2) } })}
                            step={1}
                            start={5}
                            min={1}
                            max={30}
                            className="min-w-0"
                          />
                          <span className="text-sm text-muted">{t("workout.reps")}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
        {cur === "save" && (
          <SaveStep
            draft={{
              gymId: keepGyms ? profile.activeGymId : setupGymId,
              goal,
              experience: exp,
              daysPerWeek: days,
              unit,
              minutes: profile.minutes,
              bodyweightKg: toKg(bw, unit),
              birthYear: draftBirthYear,
              sex,
              knownMaxes: knownMaxes(maxes, unit, profile.knownMaxes),
              training: rerun ? profile.training : undefined,
              preset: keepGyms ? "commercial" : found ? "commercial" : preset,
              gymName: keepGyms ? gyms.map((g) => gymName(g.name)).join(", ") : found ? found.kit.name : t(`gym.kind.${preset}`),
              kit: found?.kit ?? (keepGyms ? gyms.find((g) => g.id === profile.activeGymId) : undefined),
            }}
          />
        )}
        {cur === "pro" && (
          <>
            <h1 className={SCREEN_TITLE}>{offerDays ? t("setup.pro.title", { days: offerDays }) : t("pro.title")}</h1>
            <p className="mt-2 text-muted">{t("pro.lead")}</p>
            <ProFeatures compact />
            <Plans
              from="setup"
              onDone={(plan, trial) => {
                const now = Date.now();
                // Setup's trial step is native-only; lifetime is web Checkout. Still type BuyPlan from Plans.
                if (plan === "lifetime") {
                  finish({ offeredAt: now, plan: "lifetime", subscribed: true });
                  return;
                }
                finish(trial && offerDays ? startTrial(plan, offerDays, now) : { offeredAt: now, plan, subscribed: true });
              }}
            />
            <Button
              kind="quiet"
              className="mt-2 w-full"
              onClick={() => {
                track("paywall_close", { from: "setup" });
                // Choosing the free plan before the first workout is the normal setup path, so it doesn't delay a
                // rating ask a week or more later. Closing the paywall after training still does.
                finish(declineTrial(offerDays ?? trialDays, Date.now()));
              }}
            >
              {t("setup.pro.decline")}
            </Button>
            <p className="mt-2 text-center text-xs text-muted">{t("setup.pro.free")}</p>
          </>
        )}
      </div>
      <div className="sticky bottom-0 z-10 -mx-5 mt-auto border-t border-line/60 bg-bg/85 px-5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md">
        <div className="flex gap-3">
          <Button kind="ghost" onClick={stepBack}>
            {t("setup.back")}
          </Button>
          {cur !== "pro" && cur !== "coach" && (
            <Button
              className="flex-1 py-4 text-lg"
              onClick={() => (step < STEPS - 1 ? setStep(step + 1) : finish())}
              disabled={cur === "days" && (bw < 25 || tooYoung(age))}
            >
              {step < STEPS - 1
                ? t("setup.continue")
                : cur === "save" || (!flow.includes("save") && cur === "days")
                  ? t("setup.startTraining")
                  : t("setup.continue")}
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
