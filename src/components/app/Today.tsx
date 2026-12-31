"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import { Info } from "@/components/Info";
import { SCREEN_TITLE } from "@/components/titles";
import { track } from "@/lib/analytics";
import { useProMember } from "@/lib/billing";
import { busyTimes, fitLength, freeMinutes, type Busy } from "@/lib/calendar";
import { scheduleOn } from "@/lib/coachSchedule";
import { dayKey as calendarDayKey, sessionDetail } from "@/lib/dashboard";
import type { SessionSummary } from "@/lib/derive";
import { flameTaps, LOGO_TAP_GAP_MS } from "@/lib/eggs";
import { can } from "@/lib/entitlements";
import { exercise, EXERCISE_BY_ID } from "@/lib/exercises";
import { bonusToday, freeAdaptiveLeft } from "@/lib/freeAdaptive";
import { gameChromeOn } from "@/lib/gameChrome";
import { itemSeconds, planSeconds } from "@/lib/generator";
import { useOutOfOrder } from "@/lib/gymExtrasApi";
import { activeCommit, commitIsToday, makeOneLiftPlan, shouldOfferOneLift } from "@/lib/habits";
import { prSetIds } from "@/lib/history";
import { clockTime, inSentence, list, t } from "@/lib/i18n";
import { activeInjuries, PART_LABEL } from "@/lib/injury";
import { haptic, sound } from "@/lib/juice";
import { useDesktop } from "@/lib/layout";
import { useLiveStandards } from "@/lib/liveStandards";
import { queueStep, useOneLiftQueue } from "@/lib/oneLiftQueue";
import { bodyMode } from "@/lib/pregnancy";
import { quoteIndexOfDay, QUOTES } from "@/lib/quotes";
import { dayKey } from "@/lib/random";
import { CALL_TEXT, todayFeel, type Call } from "@/lib/readiness";
import { recovery } from "@/lib/recovery";
import { hasOtherParts } from "@/lib/sessionSplit";
import { partNow, useApp } from "@/lib/store";
import { scoreBand, scoreFocus, strength } from "@/lib/strength";
import { linkedToNext, supersetLabel } from "@/lib/superset";
import { toast } from "@/lib/toast";
import { coachWaiting, useCoachNotes } from "@/lib/trainer";
import { effortLabel } from "@/lib/training";
import { EQUIPMENT_LABEL, MUSCLE_LABEL, type Muscle } from "@/lib/types";
import { fmtVolume } from "@/lib/units";
import { useNow } from "@/lib/useNow";
import { planWeekdays } from "@/lib/weekPlan";
import { callWhy, itemWhy, itemWhyWithoutLoad, pairWhy, sharedLoadNote, whyContext } from "@/lib/why";
import type { MessageKey } from "@/locales/en";

import { useGame } from "./Achievements";
import { TodayCoachAiChip } from "./CoachAiBubble";
import { ScheduleToday } from "./CoachCalendar";
import { CoachDiscoverTip } from "./CoachDiscover";
import { CoachBadge } from "./CoachHome";
import { ExerciseStill } from "./ExerciseStill";
import { CheckInChip, PlanExtras, SeasonalTeaser, TodayMoments } from "./Extras";
import { loadText, repsText, setText } from "./format";
import { FreshStartChip } from "./FreshStart";
import { Icon } from "./icons";
import { CoachNotes } from "./Insights";
import { Mascot } from "./Mascot";
import { NextUpCard } from "./NextUp";
import { NowPlayingBar } from "./NowPlaying";
import { WeekPlanCard } from "./PlanWeek";
import { CoachProgramChip, CoachProgramEndedToday, ProgramAssignToday } from "./ProgramAssignToday";
import { programName } from "./Programs";
import { RecoveryMap } from "./RecoveryMap";
import { NextDayPain, RehabPhaseToday } from "./RehabPhase";
import { PlanEnded, PlanToday, RehabToday } from "./RehabToday";
import { MoveButtons, useReorder } from "./Reorder";
import { go } from "./router";
import { SaveNudge } from "./Saving";
import { CoolDownCard, SplitBar, StretchLibraryCard, TodayParts } from "./Stretch";
import { CALL_STYLE, FEEL_HUE, HUE, muscleHue } from "./theme";
import { ThirtyTodayCards } from "./ThirtyDay";
import { FirstWorkoutCard, ProgramPicked, RestDayCard } from "./TodayDelight";
import { TodayGame } from "./TodayGame";
import { TodayItemSheet } from "./TodayItemSheet";
import { CoachNoteToday } from "./Trainer";
import { Button, Chip, CountDot, LinkToggle, ProBadge, ProTag, Ring, Section } from "./ui";
import { useUnlocked } from "./useUnlocked";

export function Flame({ weeks, freezes = 0 }: { weeks: number; freezes?: number }) {
  const lit = weeks > 0;
  // The streak flame easter egg (eggs.ts, freeAdaptive.ts): seven quick taps give a free lifter an extra day of
  // adaptive workouts. A single tap opens the week streak on Progress, after the tap window so the egg still works.
  const taps = useRef<number[]>([]);
  const goTimer = useRef(0);
  const bonusDay = useApp((s) => s.bonusDay);
  useEffect(() => () => window.clearTimeout(goTimer.current), []);
  const openStreak = () => go("stats", "streak");
  const tap = (immediate: boolean) => {
    const now = Date.now();
    const r = flameTaps(taps.current, now);
    taps.current = r.taps;
    window.clearTimeout(goTimer.current);
    if (r.open) {
      const got = bonusDay(now);
      if (got) {
        if (got === "ok") {
          haptic("celebrate");
          sound.badge();
        } else haptic("tick");
        toast(t(`egg.flame.${got}`));
        return;
      }
    }
    if (immediate) {
      openStreak();
      return;
    }
    goTimer.current = window.setTimeout(openStreak, LOGO_TAP_GAP_MS);
  };
  return (
    <span className="relative inline-flex">
      <span aria-hidden>
        <FlamePill weeks={weeks} freezes={freezes} lit={lit} />
      </span>
      {/* It covers the pill, so it carries the pill's hover title too. */}
      <button
        type="button"
        onClick={(e) => tap(e.detail === 0)}
        aria-label={streakTitle(weeks, freezes)}
        title={streakTitle(weeks, freezes)}
        className="press absolute inset-0 rounded-full"
      />
    </span>
  );
}

const streakTitle = (weeks: number, freezes: number) =>
  freezes
    ? t("td.streakTitle", { streak: t("awards.streak", { count: weeks }), freezes: t("awards.freezes", { count: freezes }) })
    : t("awards.streak", { count: weeks });

function FlamePill({ weeks, freezes, lit }: { weeks: number; freezes: number; lit: boolean }) {
  return (
    <span
      // h-12 matches Lv / coach / Settings on the utility row (one control band).
      className={`num inline-flex h-12 items-center gap-1 rounded-full border px-2.5 text-sm font-bold ${lit ? "border-ember/40 bg-ember/12 text-ember" : "border-line bg-surface text-faint"}`}
      title={streakTitle(weeks, freezes)}
    >
      <Icon name="flame" size={16} filled={lit} strokeWidth={1.6} className={lit ? "drop-shadow-[0_0_6px_rgb(255_138_61/0.7)]" : ""} />
      {weeks}
      {freezes > 0 && (
        <span className="ml-0.5 inline-flex items-center gap-0.5 text-cyan" aria-label={t("td.freezeLabel", { count: freezes })}>
          <Icon name="snowflake" size={14} strokeWidth={2} />
          {freezes > 1 ? freezes : ""}
        </span>
      )}
    </span>
  );
}

/**
 * The pre-workout check-in (Melvin, 2026-11-10): how the lifter feels today, in one tap. Low, sore and
 * unwell take today easier (unwell makes it an easy day outright), great nudges it up; the call above, the
 * plan follow at once. Optional, and changeable all day.
 */
function FeelCheckIn({ now, hurts }: { now: number; hurts: boolean }) {
  const { events, feel } = useApp();
  const said = todayFeel(events, now);
  const energies = [
    { v: -1, key: "td.feelLow", hue: FEEL_HUE.low },
    { v: 0, key: "td.feelOk", hue: FEEL_HUE.ok },
    { v: 1, key: "td.feelGreat", hue: FEEL_HUE.great },
  ] as const;
  return (
    <div className="mt-3" role="group" aria-labelledby="feel-title">
      <p id="feel-title" className="text-sm font-medium">
        {t("td.feel")}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {energies.map((e) => (
          <Chip key={e.v} hue={e.hue} active={said?.energy === e.v} onClick={() => feel({ energy: e.v })}>
            {t(e.key)}
          </Chip>
        ))}
        <Chip hue={FEEL_HUE.sore} active={!!said?.sore} onClick={() => feel({ sore: !said?.sore })}>
          {t("td.feelSore")}
        </Chip>
        <Chip hue={FEEL_HUE.unwell} active={!!said?.unwell} onClick={() => feel({ unwell: !said?.unwell })}>
          {t("td.feelUnwell")}
        </Chip>
        {hurts && (
          <button
            type="button"
            onClick={() => go("injuries")}
            className="press inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-muted underline-offset-2 hover:underline"
          >
            <Icon name="bandage" size={15} className="text-ember" />
            {t("today.somethingHurts")}
          </button>
        )}
      </div>
    </div>
  );
}

/** The greeting, by local time of day, with the lifter's first name when they've given one. */
export function greeting(hour: number, name: string): string {
  const part = t(hour < 5 ? "today.night" : hour < 12 ? "today.morning" : hour < 18 ? "today.afternoon" : "today.evening");
  const first = name.trim().split(/\s+/)[0];
  return first ? t("today.hello", { greeting: part, name: first }) : part;
}

export function Today() {
  const {
    profile,
    gyms,
    preview,
    events,
    stats,
    setProfile,
    start,
    active,
    readiness,
    callOverride,
    setCall,
    pickedByLocation,
    toggleSuperset,
    split,
  } = useApp();
  const [lenKey, setLenKey] = useState(0);
  const [itemIndex, setItemIndex] = useState<number | null>(null);
  const desktop = useDesktop();
  // Once today's workout is done, Today says so instead of offering the same plan again (polish pass, 2026-11-12).
  // "Train again", or picking a plan (a routine, "Same as last time", a past workout), brings the plan back.
  const againAt = useApp((st) => st.againAt);
  const trainAgain = useApp((st) => st.trainAgain);
  const routineId = useApp((st) => st.routineId);
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  // Standing program from Settings › Program. A one-off routine clears preview.program but keeps planSource.
  const standingProgramName = profile.planSource?.kind === "program" ? programName(profile.planSource.id) : null;
  const oneOffOnProgram = !!standingProgramName && !!routineId && !preview?.program;
  // Equipment reported broken or missing at this real gym: the plan leaves it out, and says so (gymExtrasApi.ts).
  const outAt = useOutOfOrder((st) => (gym?.placeId ? st.byPlace[gym.placeId] : undefined));
  const broken = [...new Set((outAt ?? []).map((x) => x.equipment))].filter((e) => gym?.equipment.includes(e));
  const moveExercise = useApp((st) => st.moveExercise);
  // Press and hold an exercise to drag it, or tap its number to move it with buttons (Reorder.tsx).
  const reorder = useReorder(moveExercise, { min: 0, max: (preview?.items.length ?? 1) - 1 });
  const now = useNow();
  const assignment = useCoachNotes(() => scheduleOn(calendarDayKey(now)));
  const g = useGame();
  const member = useProMember();
  const streak = g.streak;
  const lvl = g.level;
  const awards = useUnlocked("awards");
  const chrome = gameChromeOn(profile);
  const focus = [...new Set(preview?.items.map((i) => i.focus) ?? [])] as Muscle[];
  const hurt = useMemo(() => activeInjuries(events), [events]);
  const mode = bodyMode(profile, now);
  const hello = greeting(new Date(now).getHours(), profile.name);
  const call = preview ? CALL_STYLE[preview.call] : null;
  // The call's heading nudges when the check-in (or the picker) actually changes it, never when Today opens.
  const [callSeen, setCallSeen] = useState({ call: preview?.call, moved: false });
  if (preview && callSeen.call !== preview.call) setCallSeen({ call: preview.call, moved: callSeen.call !== undefined });
  // Where the thumb's centre sits: the browser keeps the 28 px thumb inside the track, so a value's spot is half a
  // thumb in from each end (Melvin, 2026-11-14: 50 looked like 44 against a "45" placed at the middle).
  const onTrack = (min: number) => `calc(14px + ${(min - 15) / 75} * (100% - 28px))`;
  const fill = onTrack(profile.minutes);
  const fixed = !!preview?.program?.fixed;
  const tryAdaptive = useApp((st) => st.tryAdaptive);
  const setTryAdaptive = useApp((st) => st.setTryAdaptive);
  const freeLeft = useMemo(() => freeAdaptiveLeft(events, now), [events, now]);
  const bonus = useMemo(() => bonusToday(events, now), [events, now]);
  // Every recommendation says why (why.ts): one line per exercise, one sentence for the day's call.
  const why = useMemo(() => (preview ? whyContext(preview, events, profile, now) : null), [preview, events, profile, now]);
  // While a workout runs, the list shows the live workout and can't be changed here: linking and
  // reordering what's left happen in one place, Coming up on the workout screen.
  const live = !!active;
  const items = useMemo(() => active?.plan.items ?? preview?.items ?? [], [active?.plan.items, preview?.items]);
  const whys = useMemo(() => (why ? items.map((it, i) => itemWhy(it, why, pairWhy(items, i))) : null), [items, why]);
  // A note every exercise shares is said once above the list instead of on every row (UX audit, 2026-11-13).
  const shared = whys ? sharedLoadNote(whys) : "";
  const last = stats.sessions[0];
  const doneToday = !active && !!last && new Date(last.start).toDateString() === new Date(now).toDateString() ? last : null;
  const resting = !!doneToday && doneToday.start > againAt;
  // Readiness card: shown on adaptive days before the workout starts.
  const showCall = !!(readiness && preview && call && !active && !fixed && !resting);
  // Before the first workout and with no health data, the score is a placeholder: the card says so in one line
  // and keeps the check-in, without the ring, signals or the call picker (UX audit, 2026-11-13).
  const fresh = !!readiness && stats.sessions.length === 0 && readiness.signals.every((g) => g.points === 0);
  const startOneLift = useApp((st) => st.startOneLift);
  const commit = activeCommit(profile, now);
  const todayCommit = !active && !resting && commitIsToday(commit, now) ? commit : null;
  const oneLiftOffer = useMemo(() => {
    if (active || resting) return null;
    if (!shouldOfferOneLift({ now, profile, events, stats, preview, streak, readiness, days: planWeekdays(profile, now) })) return null;
    return preview ? makeOneLiftPlan(preview) : null;
  }, [active, resting, now, profile, events, stats, preview, streak, readiness]);

  // Just 1 lift from a reminder's button: start it once today's plan is ready (oneLiftQueue.ts).
  const queuedAt = useOneLiftQueue((q) => q.at);
  useEffect(() => {
    const step = queueStep({
      at: queuedAt,
      now: Date.now(),
      active: !!active,
      trainedToday: !!last && new Date(last.start).toDateString() === new Date().toDateString(),
      ready: !!preview,
      splits: !!preview && !!makeOneLiftPlan(preview),
    });
    if (!step || step === "wait") return;
    useOneLiftQueue.getState().clear();
    if (step === "open") go("workout");
    else if (step === "start" && startOneLift()) {
      track("feature", { name: "one_lift_notif" });
      if (partNow(useApp.getState().active) === "warm") go("stretch", "warmup");
      else go("workout");
    }
  }, [queuedAt, active, last, preview, startOneLift]);

  // Beside the plan on the desktop, between the call and the plan on a phone (see the columns below).
  const sideCards = (
    <>
      {!active && !assignment && <ProgramAssignToday />}
      {!active && <CoachProgramEndedToday />}
      {!active && <PlanToday />}
      {!active && <PlanEnded />}
      {!active && <NextDayPain />}
      {!active && <RehabPhaseToday />}
      {/* The physio's rehab on a day without lifting; beside the lifting it's the Rehab row in the parts. */}
      {!active && (resting || !(preview && preview.items.length > 0)) && <RehabToday />}
      {!active && <CoachNotes limit={2} />}
      {/* First-show tip after awards unlock: Ask opens the real coach chat (CoachDiscover.tsx). */}
      {!active && <CoachDiscoverTip />}
      {/* Plan my week (weekPlan.ts): the offer to plan, or this week's plan with today's time and gym. */}
      {!active && <WeekPlanCard />}
    </>
  );
  const extras = (
    <>
      {!active && <ThirtyTodayCards />}
      {!active && <StretchLibraryCard />}
      {profile.quotes !== false && <DailyQuote now={now} />}
      {!active && <SeasonalTeaser />}
      {!active && <SaveNudge />}
      {!active && <TodayGame />}
    </>
  );

  return (
    <div className="pb-28">
      <header className="pt-3">
        {/* Greeting owns its own line so Coach / streak / level / AI / Settings never truncate it (Option A, 2026-12-09). */}
        <p className="truncate text-sm font-medium text-muted">{hello}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          {/* "Coached by Sam" under the greeting (Melvin, 2026-11-13); a tap opens their coach. */}
          <div className="min-w-0">
            <TodayCoachBadge />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {/* No streak yet: the This week card says how many more days start one, rather than a flat 0 here. */}
            {(streak.weeks > 0 || streak.freezes > 0) && <Flame weeks={streak.weeks} freezes={streak.freezes} />}
            {awards && chrome && (
              <button
                type="button"
                onClick={() => go("achievements")}
                aria-label={`${t("td.lv", { n: lvl.level })}. ${t("td.openAwards", { n: lvl.level })}`}
                className="press num inline-flex h-12 items-center rounded-full border border-violet/40 bg-violet/12 px-2.5 text-sm font-bold text-violet"
                title={t("td.lvlTitle", { title: lvl.title, into: lvl.into, span: lvl.span, next: lvl.next ?? t("td.max") })}
              >
                {t("td.lv", { n: lvl.level })}
              </button>
            )}
            {/* Liftsmith coach lives here on Today so it never fights Start workout (CoachAiBubble.tsx). */}
            <TodayCoachAiChip />
            <button
              type="button"
              aria-label={t("td.settings")}
              onClick={() => go("settings")}
              // The desktop sidebar has Settings (App.tsx), so the gear would be a second way there.
              // size-12 matches the coach chip so the utility row keeps one control band.
              className="press grid desk:hidden size-12 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink"
            >
              <Icon name="settings" size={18} />
            </button>
          </div>
        </div>
        <div className="mt-1.5 flex items-center gap-2.5">
          <h1 className={SCREEN_TITLE}>{resting ? t("today.doneTitle") : t("td.title")}</h1>
          {member && <ProBadge />}
        </div>
      </header>

      {active && (
        <button
          type="button"
          onClick={() => go("workout")}
          className="press btn-primary animate-glow mt-4 flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-left font-semibold"
        >
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent-ink" />
            {t("td.inProgress")}
          </span>
          <span className="flex items-center gap-1">
            {t("td.resume")} <Icon name="chevronRight" size={18} strokeWidth={2.6} />
          </span>
        </button>
      )}

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <button
          type="button"
          onClick={() => go("gym")}
          className="press inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5"
        >
          <Icon name="pin" size={15} className="text-accent" />
          {gym?.name ?? t("td.addGym")}
          {gym && pickedByLocation === gym.id ? t("td.here") : ""}
        </button>
        {broken.length > 0 && (
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-muted">
            {t("td.outOfOrder", { items: list(broken.map((e) => EQUIPMENT_LABEL[e])) })}
          </span>
        )}
        {preview?.program && (
          <button
            type="button"
            onClick={() => go("programs")}
            // On desktop the sidebar has Programs (App.tsx), so the chip only says which program and day it is.
            disabled={desktop}
            className="press inline-flex disabled:cursor-default items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5"
          >
            <Icon name="layers" size={15} className="text-accent" />
            {programName(preview.program.id)} · {preview.program.dayName}
          </button>
        )}
        {oneOffOnProgram && (
          <button
            type="button"
            onClick={() => go("programs")}
            disabled={desktop}
            data-testid="today-program-kept"
            className="press inline-flex disabled:cursor-default items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5"
          >
            <Icon name="layers" size={15} className="text-accent" />
            {t("td.programKept", { program: standingProgramName! })}
          </button>
        )}
        {preview && fixed && (
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-muted">{preview.program!.note}</span>
        )}
        {!can("adaptive") && tryAdaptive && preview && !preview.program && profile.planSource?.kind === "program" && (
          // This week's free adaptive workout is on: one tap goes back to the free program's day.
          <button
            type="button"
            onClick={() => setTryAdaptive(false)}
            className="press inline-flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet/10 px-3 py-1.5"
          >
            <Icon name="sparkle" size={15} className="text-violet" />
            {t(bonus ? "td.freeAdaptive.bonusBack" : "td.freeAdaptive.back", { name: programName(profile.planSource.id) ?? "" })}
          </button>
        )}
        {preview?.program && !can("adaptive") && freeLeft && (
          // One adaptive workout a week is free (freeAdaptive.ts): it swaps today's program day for the adaptive plan.
          <button
            type="button"
            onClick={() => setTryAdaptive(true)}
            className="press inline-flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet/10 px-3 py-1.5"
          >
            <Icon name="sparkle" size={15} className="text-violet" />
            {t(bonus ? "td.freeAdaptive.bonusTry" : "td.freeAdaptive.try")}
          </button>
        )}
        {preview?.program && !can("adaptive") && !freeLeft && (
          // Free lifters follow a fixed program; this shows what Pro would plan instead and opens the paywall there.
          <button
            type="button"
            onClick={() => go("pro", "today")}
            aria-label={t("pro.locked", { what: t("pro.ft.adaptive") })}
            className="press inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-muted"
          >
            <Icon name="sparkle" size={15} className="text-violet" />
            {t("pro.ft.adaptive")}
            <ProTag />
          </button>
        )}
        {preview && !fixed && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 ${preview.week.deload ? "border-warn/40 bg-warn/12 text-warn" : "border-line bg-surface text-muted"}`}
          >
            <Icon name="layers" size={15} className={preview.week.deload ? "" : "text-violet"} />
            {preview.week.label} · {effortLabel(preview.week.rir, profile.training?.effort)}
            <Info term={preview.week.deload ? "deload" : profile.training?.effort === "rpe" ? "rpe" : "rir"} className="-ml-1.5 -mr-3.5" />
          </span>
        )}
        {/* Check in sits with the gym and the week (Melvin, 2026-11-14): a message to the lifter's coach. */}
        {!active && !resting && <CheckInChip />}
        {todayCommit && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-mint/40 bg-mint/12 px-3 py-1.5 text-mint"
            data-testid="today-commit-chip"
          >
            <Icon name="check" size={14} strokeWidth={2.5} />
            {t("hb.commit.todayChip", {
              time: clockTime(new Date(todayCommit.at).getHours(), new Date(todayCommit.at).getMinutes()),
            })}
          </span>
        )}
        {/* "Something hurts?" sits with How do you feel? in the readiness card when that's on screen; an injury
            being trained around stays up here, where it reads as today's status. */}
        {/* Pregnancy and after birth (pregnancy.ts): today's status, and the way to the setting that explains it. */}
        {mode && (
          <button
            type="button"
            onClick={() => go("settings", "body")}
            className="press inline-flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet/12 px-3 py-1.5 text-violet"
          >
            <Icon name="heart" size={15} />
            {t(`preg.chip.${mode.kind}`, { week: mode.week })}
          </button>
        )}
        {/* The easier week after a break or a fresh month (freshStart.ts): its days left, and the sheet that explains it. */}
        {!resting && <FreshStartChip now={now} eased={items.some((it) => it.fresh)} />}
        {(hurt.length > 0 || !showCall) && (
          <button
            type="button"
            onClick={() => go("injuries")}
            className={`press inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 ${hurt.length ? "border-warn/40 bg-warn/15 text-warn" : "border-line bg-surface text-muted"}`}
          >
            <Icon name="bandage" size={15} className={hurt.length ? "" : "text-ember"} />
            {hurt.length
              ? t("today.trainingAround", { parts: list(hurt.map((i) => inSentence(PART_LABEL[i.part], true))) })
              : t("today.somethingHurts")}
          </button>
        )}
      </div>

      {/* Today in two columns on the desktop (layout.ts), one on phones (Melvin, 2026-11-26). The left column is the
          day itself: a note from the coach (Melvin, 2026-11-25: "it's at the top of their Today"), then the call, then
          the plan (or the finished workout). The right column, the coach's and program cards and then the quote,
          saving and the week's quests, starts level with the first card on the left. A phone shows one list in the
          order of the UX audit (2026-11-13): the coach's note, the call, the coach's and program cards, the plan,
          then the extras. The side cards move between the two places rather than being reordered with CSS, so
          keyboard and screen reader order always matches what's on screen. */}
      <div className="desk:flex desk:items-start desk:gap-x-6">
        <div data-testid="today-main" className="desk:w-[calc(60%-0.6rem)] desk:min-w-0">
          {!active && <CoachNoteToday />}
          <NowPlayingBar className="mt-3" />
          {!active && assignment && <ScheduleToday cell={assignment} />}
          <TodayMoments />
          <FirstWorkoutCard />
          <ProgramPicked />
          {/* Once the day's workout is done it takes the plan's place, so the page isn't empty beside the notes
              (Melvin, 2026-11-13). */}
          {doneToday && resting && <DoneToday session={doneToday} onAgain={trainAgain} />}
          {showCall && readiness && preview && call && (
            <section className="card-tint mt-4 p-4" style={{ "--tint": call.hue } as CSSProperties} aria-labelledby="call-title">
              <div className="flex items-center gap-4">
                {!fresh && (
                  <Ring
                    value={readiness.score / 100}
                    size={64}
                    stroke={6}
                    from={call.hue}
                    to={call.hue}
                    track="color-mix(in srgb, var(--color-ink) 8%, transparent)"
                  >
                    {/* aria-label is ignored on a plain span, so the spoken text is its own hidden span. */}
                    <span className="display text-xl" aria-hidden>
                      {readiness.score}
                    </span>
                    <span className="sr-only">{t("td.readinessN", { n: readiness.score })}</span>
                  </Ring>
                )}
                <div className="min-w-0 flex-1">
                  <div
                    className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold uppercase tracking-[0.12em]"
                    style={{ color: call.hue }}
                  >
                    <Icon name={call.icon} size={14} strokeWidth={2.4} />
                    <span>{t("td.readiness")}</span>
                  </div>
                  {/* One "i" for the score and the call: they're explained together. */}
                  <h2 id="call-title" className="mt-0.5 text-xl font-bold">
                    <span key={preview.call} className={`inline-block ${callSeen.moved ? "animate-nudge" : ""}`}>
                      {CALL_TEXT[preview.call].label}
                    </span>
                    <Info term="call" also="readiness" />
                  </h2>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted">
                {preview.challenge
                  ? t("td.challenge")
                  : fresh
                    ? t("td.callFresh")
                    : callWhy(readiness, preview.call, preview.week.deload, true)}
              </p>
              {!fresh && readiness.signals.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm">
                  {readiness.signals.slice(0, 3).map((g) => (
                    <li
                      key={g.text}
                      className={`flex items-center gap-2 ${g.points > 0 ? "text-mint" : g.points < 0 ? "text-warn" : "text-muted"}`}
                    >
                      <span aria-hidden className="grid h-4 w-4 place-items-center text-[0.625rem]">
                        {g.points > 0 ? "▲" : g.points < 0 ? "▼" : "•"}
                      </span>
                      <span className="text-ink/90">{g.text}</span>
                    </li>
                  ))}
                </ul>
              )}
              <FeelCheckIn now={now} hurts={!hurt.length} />
              {!fresh && (
                <div
                  className="mt-4 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-bg/60 p-1"
                  role="group"
                  aria-label={t("td.call")}
                >
                  {(["recover", "normal", "push"] as Call[]).map((c) => {
                    const on = preview.call === c;
                    const hue = CALL_STYLE[c].hue;
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          haptic("select");
                          sound.tick();
                          setCall(c === readiness.call ? null : c);
                        }}
                        className={`press inline-flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-x-1.5 rounded-xl px-1 text-center text-sm leading-tight font-semibold ${on ? "text-ink" : "text-muted"}`}
                        style={
                          on
                            ? {
                                background: `color-mix(in srgb, ${hue} 30%, var(--color-surface))`,
                                boxShadow: `inset 0 0 0 1.5px color-mix(in srgb, ${hue} 75%, transparent)`,
                              }
                            : undefined
                        }
                      >
                        <span className="inline-flex" style={{ color: hue }}>
                          <Icon name={CALL_STYLE[c].icon} size={15} strokeWidth={2.4} />
                        </span>
                        {c === "recover" ? t("td.goEasy") : c === "normal" ? t("td.asPlanned") : t("td.push")}
                      </button>
                    );
                  })}
                </div>
              )}
              {callOverride && (
                <p className="mt-2 text-xs text-faint">{t("td.yourCall", { call: inSentence(CALL_TEXT[readiness.call].label, true) })}</p>
              )}
            </section>
          )}
          {!desktop && sideCards}
          <div className={resting ? "hidden" : undefined}>
            {!fixed && !resting && (
              <div className="card mt-4 p-4">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="len" className="flex items-center gap-1.5 text-sm font-medium text-muted">
                    <Icon name="clock" size={16} className="text-cyan" />
                    {t("td.length")}
                  </label>
                  <span className="display text-[1.875rem]">
                    <span key={lenKey} className={`inline-block ${lenKey ? "animate-nudge" : ""}`}>
                      {profile.minutes}
                    </span>
                    <span className="ml-1 text-base font-semibold tracking-normal text-muted">{t("td.min")}</span>
                  </span>
                </div>
                <input
                  id="len"
                  type="range"
                  min={15}
                  max={90}
                  step={5}
                  value={profile.minutes}
                  onChange={(e) => {
                    const minutes = Number(e.target.value);
                    // Each step of the length slider is a light tick, the same as the other sliders.
                    if (minutes === profile.minutes) return;
                    haptic("select");
                    sound.tick();
                    setLenKey((k) => k + 1);
                    setProfile({ minutes, minutesDay: dayKey(Date.now()) });
                  }}
                  className="slider mt-4 w-full"
                  style={{ "--fill": fill } as CSSProperties}
                />
                <div className="num relative mt-1.5 flex justify-between text-xs text-faint" data-testid="len-ticks">
                  <span>15</span>
                  <span className="absolute -translate-x-1/2" style={{ left: onTrack(45) }}>
                    45
                  </span>
                  <span>90</span>
                </div>
                {/* The slider is the whole workout: with other parts on, where its minutes go (sessionSplit.ts). */}
                {hasOtherParts(split) && <SplitBar split={split} />}
                <FitAroundCalendar />
              </div>
            )}
            {/* Also on fixed programs: a one-off routine (arms blast, hotel day) replaces today and does not
                advance the standing program (programs.md). Hiding this row made that path undiscoverable. */}
            {!resting && <PlanExtras />}
            {oneLiftOffer && (
              <section
                className="card-tint animate-rise mt-4 flex items-start gap-3 p-4"
                style={{ "--tint": HUE.ember } as CSSProperties}
                data-testid="one-lift-card"
              >
                <span
                  aria-hidden
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                  style={{ background: `color-mix(in srgb, ${HUE.ember} 18%, transparent)`, color: HUE.ember }}
                >
                  <Icon name="flame" size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{t("hb.one.title")}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {t("hb.one.body", {
                      name: exercise(oneLiftOffer.starter.items[0]!.exerciseId).name,
                      sets: oneLiftOffer.starter.items[0]!.sets,
                      min: oneLiftOffer.starter.estMinutes,
                    })}
                  </p>
                  <div className="mt-3">
                    <Button
                      kind="ghost"
                      icon="play"
                      className="py-2 text-sm"
                      data-testid="one-lift-start"
                      onClick={() => {
                        haptic("tap");
                        sound.start();
                        if (startOneLift()) {
                          if (partNow(useApp.getState().active) === "warm") go("stretch", "warmup");
                          else go("workout");
                        }
                      }}
                    >
                      {t("hb.one.cta", {
                        name: exercise(oneLiftOffer.starter.items[0]!.exerciseId).name,
                        min: oneLiftOffer.starter.estMinutes,
                      })}
                    </Button>
                  </div>
                </div>
              </section>
            )}

            {resting ? null : preview && preview.items.length > 0 ? (
              <>
                {!active && <TodayParts />}
                {!active && <CoachProgramChip />}
                {/* Lifting off for today (cardio and stretches only): the exercise list isn't run, so it isn't shown. */}
                {!(split?.noLift && !active) && (
                  <Section title={t("td.planTitle", { count: items.length, min: (active?.plan ?? preview).estMinutes })} icon="dumbbell">
                    {shared && (
                      <p className="mb-2 flex items-start gap-1.5 px-1 text-sm text-muted" data-testid="plan-shared-why">
                        <Icon name="target" size={14} className="mt-[3px] shrink-0 text-accent" />
                        <span>{shared.charAt(0).toUpperCase() + shared.slice(1)}</span>
                      </p>
                    )}
                    <ol className="stagger card overflow-hidden" data-testid="plan-list">
                      {items.map((it, i) => {
                        const ex = exercise(it.exerciseId);
                        const hue = muscleHue(it.focus);
                        const ss = supersetLabel(items, i);
                        const joinsPrev = i > 0 && linkedToNext(items, i - 1);
                        const joinsNext = linkedToNext(items, i);
                        const look = live ? { className: "", css: {} } : reorder.style(i);
                        const picked = !live && reorder.picked === i;
                        // Supersets read as one block: a shared tint, one accent bracket down the left that runs
                        // across the rows, and a dashed join where the link button sits on the line between them.
                        return (
                          <li
                            key={it.exerciseId}
                            {...(live ? {} : reorder.row(i))}
                            data-superset={it.group ?? undefined}
                            className={`animate-rise relative flex select-none items-center gap-3 px-4 py-3.5 transition-shadow ${picked ? "flex-wrap" : ""} ${i > 0 ? (joinsPrev ? "border-t border-dashed border-accent/40" : "border-t border-line/70") : ""} ${ss ? "bg-accent/10" : ""} ${look.className}`}
                            style={{ animationDelay: `${i * 40}ms`, ...look.css }}
                          >
                            <span
                              className={`absolute left-0 ${ss ? "w-1 bg-accent" : "w-[3px] rounded-r-full"} ${joinsPrev ? "top-0" : "top-3"} ${joinsNext ? "bottom-0" : "bottom-3"} ${ss && !joinsPrev ? "rounded-tr-full" : ""} ${ss && !joinsNext ? "rounded-br-full" : ""}`}
                              style={ss ? undefined : { background: hue }}
                              aria-hidden
                            />
                            {/* Still on the left; the number on it is the button for moving without dragging (and by keyboard). */}
                            {live ? (
                              <ExerciseStill id={it.exerciseId} n={i + 1} hue={hue} />
                            ) : (
                              <button
                                type="button"
                                data-no-drag
                                onClick={() => reorder.setPicked(picked ? null : i)}
                                aria-label={t("pol.moveNumbered", { n: i + 1, name: ex.name })}
                                aria-pressed={picked}
                                className={`press inline-grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border-0 bg-transparent p-0 ${picked ? "ring-2 ring-accent" : ""}`}
                              >
                                <ExerciseStill id={it.exerciseId} n={i + 1} hue={hue} />
                              </button>
                            )}
                            {/* A long muscle name (Portuguese, German) moves under the exercise rather than squeezing it. */}
                            {(() => {
                              const w = whys?.[i];
                              const line = w ? (shared ? itemWhyWithoutLoad(w) : w.short) : "";
                              const body = (
                                <>
                                  <span className={`block min-w-0 flex-[1_1_9rem] ${items.length > 1 && !live ? "max-[389px]:pr-9" : ""}`}>
                                    {ss && (
                                      <span className="flex items-center gap-1 truncate text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                        <Icon name="link" size={12} />
                                        {ss}
                                      </span>
                                    )}
                                    <span className="block font-semibold break-words" data-testid="plan-exercise-name">
                                      {ex.name}
                                    </span>
                                    <span className="block text-sm text-muted num">
                                      {it.label ? `${it.label} · ` : ""}
                                      {it.scheme ?? `${it.sets} × ${repsText(ex, it.target.reps)}`} ·{" "}
                                      {(it.setTargets ?? []).some((st) => st.weight > it.target.weight) ? t("td.upTo") : ""}
                                      {loadText(
                                        ex,
                                        Math.max(it.target.weight, ...(it.setTargets ?? []).map((st) => st.weight)),
                                        profile.unit,
                                      )}
                                      {" · "}
                                      {it.warmup ? t("td.warmups", { count: it.warmup.length }) : ""}
                                      {t("td.mins", { n: Math.max(1, Math.round(itemSeconds(it) / 60)) })}
                                    </span>
                                    {line ? (
                                      <span className="mt-0.5 block text-xs leading-snug text-faint" data-testid="item-why">
                                        {line}
                                      </span>
                                    ) : null}
                                  </span>
                                  {it.injuryPct ? (
                                    <span className="shrink-0 rounded-full bg-warn/15 px-2.5 py-0.5 text-xs font-medium text-warn">
                                      {t(it.mode ? `preg.td.${it.mode}` : "td.injury", { n: it.injuryPct })}
                                    </span>
                                  ) : (
                                    <span
                                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${items.length > 1 && !live ? "hidden min-[390px]:inline" : ""}`}
                                      style={{ borderColor: `color-mix(in srgb, ${hue} 35%, transparent)`, color: hue }}
                                    >
                                      {MUSCLE_LABEL[it.focus]}
                                    </span>
                                  )}
                                </>
                              );
                              return live ? (
                                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">{body}</div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    haptic("tick");
                                    setItemIndex(i);
                                  }}
                                  className="press flex min-h-11 min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl text-left"
                                >
                                  {body}
                                </button>
                              );
                            })()}
                            {picked && (
                              <MoveButtons
                                name={ex.name}
                                canUp={i > 0}
                                canDown={i < items.length - 1}
                                onUp={() => reorder.step(i, -1)}
                                onDown={() => reorder.step(i, 1)}
                                onDone={() => reorder.setPicked(null)}
                              />
                            )}
                            {/* Sits on the line between this exercise and the one above, which is the pair it joins. */}
                            {i > 0 && !live && (
                              <LinkToggle
                                className="absolute -top-[22px] right-3 z-10"
                                on={joinsPrev}
                                first={exercise(items[i - 1]!.exerciseId).name}
                                second={ex.name}
                                onToggle={() => toggleSuperset(i - 1)}
                              />
                            )}
                          </li>
                        );
                      })}
                    </ol>
                    {items.length > 1 &&
                      (() => {
                        const grouped = items.some((x) => x.group);
                        const saved = grouped
                          ? // eslint-disable-next-line @typescript-eslint/no-unused-vars
                            Math.round((planSeconds(items.map(({ group: _g, ...x }) => x)) - planSeconds(items)) / 60)
                          : 0;
                        return (
                          <p className="mt-2 flex items-start gap-1.5 px-1 text-sm text-muted" data-testid="superset-hint">
                            <Icon name="link" size={14} className="mt-[3px] shrink-0" />
                            <span>
                              {live
                                ? t("td.ssLive", { section: t("workout.comingUp") })
                                : grouped
                                  ? saved > 0
                                    ? t("td.ssLinkedSaves", { n: saved })
                                    : t("td.ssLinked")
                                  : t("td.ssHint")}
                              <Info term="superset" />
                            </span>
                          </p>
                        );
                      })()}
                  </Section>
                )}
                {!(split?.noLift && !active) && (
                  <Section title={t("td.whyMuscles")} icon="recovery">
                    {/*
                      Plan why in words only (Melvin, 2026-12-02): the recovery map lived here and again on
                      Body › Muscles; Today keeps the reason, Body keeps the figure. Recovering now after a
                      workout still shows the map with today's muscles lit.
                    */}
                    <div className="card p-4">
                      <p className="text-sm text-muted">
                        {preview.program && !preview.routineId
                          ? t(fixed ? "td.programDay" : "td.programDayAdaptive", {
                              day: preview.program.dayName ?? "",
                              program: programName(preview.program.id) ?? "",
                              note: preview.program.note ?? "",
                            })
                          : preview.routineId
                            ? t("td.routineWorks", {
                                muscles: list(focus.slice(0, 4).map((m) => inSentence(MUSCLE_LABEL[m], true))),
                              })
                            : t("td.targets", {
                                muscles: list(focus.slice(0, 4).map((m) => inSentence(MUSCLE_LABEL[m], true))),
                              })}
                      </p>
                      <Button kind="ghost" icon="recovery" className="mt-3" onClick={() => go("recovery", "muscles")}>
                        {t("td.seeRecovery")}
                      </Button>
                    </div>
                  </Section>
                )}
              </>
            ) : (
              <>
                {!active && <CoachProgramChip />}
                <RestDayCard />
              </>
            )}
          </div>
          {!desktop && extras}
        </div>
        {desktop && (
          <div data-testid="today-side" className="min-w-0 flex-1">
            {sideCards}
            {extras}
          </div>
        )}
      </div>

      {!active && !resting && preview && preview.items.length > 0 && (
        <div className="after-side pointer-events-none fixed inset-x-0 bottom-[var(--nav-h,4rem)] z-30 pb-3 bg-gradient-to-t from-bg via-bg/90 to-transparent px-5 pt-8">
          <div className="pointer-events-auto mx-auto max-w-lg">
            <Button
              icon="play"
              className="w-full py-4 text-lg"
              onClick={() => {
                haptic("tap");
                sound.start();
                start();
                // Workouts with parts: a warm-up part comes first, on the warm-up screen, with Skip.
                if (partNow(useApp.getState().active) === "warm") go("stretch", "warmup");
                else go("workout");
              }}
            >
              {t("today.start")}
            </Button>
          </div>
        </div>
      )}
      <TodayItemSheet index={live ? null : itemIndex} items={items} gym={gym} hurt={hurt} onClose={() => setItemIndex(null)} />
    </div>
  );
}

/**
 * Today once today's workout is done (polish pass, Melvin 2026-11-12): what was done, when the next one is and
 * why, and the cool-down while the muscles are warm, instead of the same plan and a Start button. "Train again"
 * brings the plan back for anyone doing a second session.
 */
function DoneToday({ session, onAgain }: { session: SessionSummary; onAgain: () => void }) {
  const { profile, events } = useApp();
  const now = useNow(60_000);
  const min = Math.max(1, Math.round(session.seconds / 60));
  const rec = useMemo(() => recovery(events, now), [events, now]);
  // The muscles today's lifts worked most, lit on the figure.
  const worked = useMemo(() => [...new Set(session.exercises.flatMap((id) => EXERCISE_BY_ID.get(id)?.primary ?? []))], [session.exercises]);
  // The cool-down only makes sense soon after the workout.
  const warm = now - (session.start + session.seconds * 1000) < 3 * 3600_000;
  const standards = useLiveStandards();
  const forge = useMemo(
    () => strength(events, profile, now, { adjustAge: profile.delight?.ageAdjust !== false, standards }),
    [events, profile, now, standards],
  );
  const focus = forge.overall !== null ? scoreFocus(forge) : null;
  return (
    <>
      <section
        className="card-tint animate-rise mt-4 flex items-start gap-4 p-4"
        style={{ "--tint": HUE.mint } as CSSProperties}
        data-testid="done-today"
      >
        <Mascot mood="happy" size={56} className="-my-1 shrink-0" />
        <div className="min-w-0">
          <p className="num font-semibold">
            {t("today.doneLine", { count: session.sets, min, volume: fmtVolume(session.volume, profile.unit) })}
          </p>
          <p className="mt-1 text-sm text-muted">{t("today.doneRest")}</p>
        </div>
      </section>
      {forge.overall !== null && (
        <button
          type="button"
          onClick={() => go("stats", "strength")}
          className="press card mt-3 flex w-full items-center gap-3 p-4 text-left"
          data-testid="today-forge"
        >
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-accent">
            <span className="num text-lg font-bold">{forge.overall}</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t("x.score")}</span>
            <span className="block text-sm text-muted">
              {scoreBand(forge.overall)}
              {focus ? ` · ${t("x.focus", { name: focus.name })}` : ""}
            </span>
          </span>
          <span className="shrink-0 text-accent" aria-hidden>
            ›
          </span>
        </button>
      )}
      <NextUpCard sessionId={session.sessionId} />
      {warm && <CoolDownCard />}
      <Button kind="ghost" icon="play" className="mt-4 w-full" onClick={onAgain}>
        {t("today.again")}
      </Button>
      {/* What was done and what it's recovering: on a desktop they fill the wide column beside the notes. */}
      <DoneLifts sessionId={session.sessionId} />
      <Section title={t("today.recovering")} icon="recovery" info="recovery">
        <div className="card p-4">
          <RecoveryMap rec={rec} focus={worked} compact chips={false} />
          <p className="mt-3 text-sm text-muted">{t("today.recoveringLine")}</p>
        </div>
      </Section>
    </>
  );
}

/** Today's lifts, one row each: how many sets and the best one, with a PR mark; a row opens that lift's page. */
function DoneLifts({ sessionId }: { sessionId: string }) {
  const { events, stats, profile } = useApp();
  const detail = useMemo(() => sessionDetail(events, sessionId), [events, sessionId]);
  const prIds = useMemo(() => prSetIds(events, stats.prs), [events, stats.prs]);
  if (!detail) return null;
  return (
    <Section title={t("td.title")} icon="dumbbell">
      <ul className="card divide-y divide-line/70 overflow-hidden" data-testid="done-lifts">
        {detail.exercises.map((g, i) => {
          const ex = EXERCISE_BY_ID.get(g.exerciseId);
          // The heaviest set (the longest for cardio and holds): the one worth remembering.
          const best = g.sets.reduce((a, b) => (b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps) ? b : a));
          const pr = g.sets.some((s) => prIds.has(s.id));
          const body = (
            <>
              {ex && <ExerciseStill id={ex.id} />}
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{ex?.name ?? g.exerciseId}</span>
                <span className="num block text-sm text-muted">
                  {t("progress.sessionSets", { count: g.sets.length })}
                  {ex && ` · ${setText(ex, best.weight, best.reps, profile.unit, best.distanceM, best)}`}
                </span>
              </span>
              {pr && (
                <span className="flex shrink-0 items-center text-gold">
                  <Icon name="trophy" size={16} />
                  <span className="sr-only">{t("progress.cal.prSet")}</span>
                </span>
              )}
              {ex && (
                <span className="shrink-0 text-accent" aria-hidden>
                  ›
                </span>
              )}
            </>
          );
          return (
            <li key={i}>
              {ex ? (
                <button
                  type="button"
                  onClick={() => go("exercise", g.exerciseId)}
                  className="press flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left"
                >
                  {body}
                </button>
              ) : (
                <div className="flex min-h-14 items-center gap-3 px-4 py-2.5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** One quote a day from quotes.ts, with its author. Turned off in Settings › Daily quote. */
function DailyQuote({ now }: { now: number }) {
  const i = quoteIndexOfDay(now);
  const q = QUOTES[i];
  return (
    <figure
      className="card-tint relative mt-4 overflow-hidden p-4 pl-12"
      style={{ "--tint": "var(--color-violet)" } as CSSProperties}
      aria-label={t("td.quote")}
    >
      <span className="absolute left-4 top-4 text-violet" aria-hidden>
        <Icon name="quote" size={20} strokeWidth={2.4} />
      </span>
      <blockquote className="text-[0.9375rem] font-medium leading-snug text-ink">{t(`quote.${i}` as MessageKey)}</blockquote>
      <figcaption className="mt-2 text-xs text-muted">
        <span className="font-semibold text-ink/80">{q.by}</span>
        {q.source && <span>, {q.source}</span>}
      </figcaption>
    </figure>
  );
}

/**
 * Calendar (MVP+2): when the lifter allowed reading busy times and something starts before the planned
 * workout could finish, offer a length that fits. Only start and end times are read, on the phone.
 */
function FitAroundCalendar() {
  const { profile, setProfile, active } = useApp();
  const on = !!profile.calendar?.read && !active;
  const now = useNow(60_000);
  const bucket = Math.floor(now / 300_000); // look again every 5 minutes
  const [busy, setBusy] = useState<Busy[] | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    void busyTimes(Date.now()).then((b) => live && setBusy(b));
    return () => {
      live = false;
    };
  }, [on, bucket]);
  if (!on || !busy) return null;
  const free = freeMinutes(busy, now);
  const fit = fitLength(free.minutes, profile.minutes);
  if (!fit || !free.until) return null;
  const until = new Date(free.until);
  const at = clockTime(until.getHours(), until.getMinutes());
  return (
    <button
      type="button"
      onClick={() => {
        haptic("tick");
        setProfile({ minutes: fit, minutesDay: dayKey(now) });
      }}
      className="press mt-3 flex w-full items-center gap-2 rounded-xl border border-cyan/30 bg-cyan/8 px-3 py-2.5 text-left text-sm"
    >
      <Icon name="calendar" size={16} className="text-cyan" />
      <span>
        {t("td.busy", { at })}
        <span className="font-semibold text-cyan">{t("td.fit", { n: fit })}</span>
      </span>
    </button>
  );
}

/**
 * The coaching badge on Today's utility row (left of streak / level / AI / Settings), as the way to the lifter's
 * coach (or to a coach's clients). Unread messages put a red count on it (Melvin, 2026-11-19: "make it clear where
 * the notifications are coming from"), the same number that's part of the app icon's badge (iconBadge.ts).
 */
function TodayCoachBadge() {
  const shown = useCoachNotes((s) => s.who.coaches.length > 0 || s.who.clients > 0);
  const unread = useCoachNotes(coachWaiting);
  if (!shown) return null;
  return (
    <button type="button" onClick={() => go("trainer")} className="press flex min-h-8 max-w-full items-center gap-1.5">
      <CoachBadge />
      <CountDot n={unread} />
      {unread > 0 && <span className="sr-only">{t("trn.unread", { count: unread })}</span>}
    </button>
  );
}
