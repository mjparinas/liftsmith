"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { bodyFor, LiftDemo } from "@/components/demo/LiftDemo";
import { SCREEN_TITLE } from "@/components/titles";
import { cleanA11y } from "@/lib/a11y";
import { track } from "@/lib/analytics";
import { beatStyle } from "@/lib/beat";
import { bumpDistance, distUnit, fromMetres } from "@/lib/cardio";
import { estimate } from "@/lib/e1rm";
import { endWorkout } from "@/lib/endWorkout";
import { can } from "@/lib/entitlements";
import { exercise } from "@/lib/exercises";
import { COSMETICS } from "@/lib/game";
import { alternatives } from "@/lib/generator";
import { msLeft, nextCount, type Counted } from "@/lib/handsFree";
import { hrSupported } from "@/lib/heartRate";
import { hrLink } from "@/lib/hrLink";
import { currentTag, num, t } from "@/lib/i18n";
import { activeInjuries, effectFor, type Injury } from "@/lib/injury";
import { haptic, isNative, keepAwake, oops, sound } from "@/lib/juice";
import { labOn } from "@/lib/labs";
import { barFor, stepLoad } from "@/lib/loads";
import { machineSupported } from "@/lib/machine";
import { meanFullSpeed } from "@/lib/partMetrics";
import { pickWeights } from "@/lib/pickWeights";
import { loadBar, withBumpers } from "@/lib/plates";
import { bodyMode } from "@/lib/pregnancy";
import { target, TIMED } from "@/lib/progression";
import { barSpeed, type BarSpeedReadout } from "@/lib/reps/barSpeed";
import { fastestMetres, lastFullMetres } from "@/lib/reps/speedMax";
import type { SetSummary } from "@/lib/reps/types";
import { watchCountable } from "@/lib/reps/watchMotion";
import { hrRestCut } from "@/lib/restReady";
import {
  notifyPermission,
  onWatchHeartRate,
  restOverAlert,
  stopSession,
  updateSession,
  type AheadStep,
  type TakenAheadStep,
  type WatchMoment,
} from "@/lib/sessionNotify";
import { timerLength, type TimerSpec } from "@/lib/setTimer";
import { countedReps, implementsFor, perSide } from "@/lib/sides";
import { followWorkout, sonosOn } from "@/lib/sonos";
import { partNow, useApp, warmingUp, type Active } from "@/lib/store";
import { afterSet, groupRange, supersetLabel } from "@/lib/superset";
import { useRestTitle } from "@/lib/tabTitle";
import { takenPick, takenTarget } from "@/lib/takenSwap";
import { tempoOf } from "@/lib/tempo";
import { timerOffer, watchTimerOffer } from "@/lib/timerRun";
import { toast } from "@/lib/toast";
import { REST_WARN_S, restAlertOf, restWarnOn } from "@/lib/training";
import { MUSCLE_LABEL, MUSCLES, type AppEvent, type Gym, type LoadKind, type Muscle, type Profile } from "@/lib/types";
import { fmtNum, fromKg } from "@/lib/units";
import { useNow } from "@/lib/useNow";
import { isVisible, useVisible } from "@/lib/visibility";
import { prCue, say } from "@/lib/voice";
import { cueId, startsEarly, watchingRest, withCarry, type Carry } from "@/lib/watchAuto";
import { pickBpm, type WatchReading } from "@/lib/watchHr";

import { AutoCount, AutoCountButton, countable, countSource, loadCountPrefs, saveCountPrefs, type CountPrefs } from "./AutoCount";
import { burst } from "./burst";
import { WorkoutCoachAsk } from "./CoachAiBubble";
import { MachineSettings, ReplanSheet, WhySheet } from "./CoachExtras";
import { ExerciseBrowser } from "./ExerciseBrowser";
import { clock, loadText, repsText, setText } from "./format";
import { FaultList, faultsFor } from "./FormFaults";
import { Icon } from "./icons";
import { LiftStars } from "./MasteryStars";
import { useMyShape } from "./myShape";
import { NowPlayingBar } from "./NowPlaying";
import { type PlateFinish } from "./Plates";
import { go, replaceRoute } from "./router";
import { GripHint, SetHints } from "./SetHints";
import { SonosBar } from "./Sonos";
import { PartStep } from "./Stretch";
import { muscleHue } from "./theme";
import { ExercisePrefsEditor, FavouriteButton } from "./TrainingSettings";
import { Button, EmptyState, InlineSwitch, Sheet, Stepper } from "./ui";
import { AddExercise } from "./workout/AddExercise";
import { CheerRain } from "./workout/CheerRain";
import { ComingUp } from "./workout/ComingUp";
import { FloatRest } from "./workout/FloatRest";
import { HandsFree } from "./workout/HandsFree";
import { KeyboardLog } from "./workout/KeyboardLog";
import { MachineCard } from "./workout/MachineCard";
import { countdownTick, UndoChip, warnTick } from "./workout/Polish";
import { Feedback, RestCard } from "./workout/RestCard";
import { aheadSteps, sessionFields, takenStep } from "./workout/sessionAhead";
import { SetCard } from "./workout/SetCard";
import {
  sessionTimer,
  SetTimerClock,
  SetTimerStart,
  startTimer,
  takeTimer,
  useTimerRun,
  useTimerStartAt,
  type Held,
} from "./workout/SetTimer";
import { recordWarmupSpeed, SpeedNudge, trimWarmupSpeeds } from "./workout/SpeedNudge";
import { TempoCoach } from "./workout/TempoCoach";
import { useWatchReps } from "./workout/useWatchReps";
import { VoiceLog } from "./workout/VoiceLog";
import { VolumeLog } from "./workout/VolumeLog";
import { watchAdj, watchAsk } from "./workout/watchAdjust";
import { watchPr } from "./workout/watchCelebrate";
import { restEndCue, useGhost, useVoiceCoach, type VoiceState } from "./WorkoutExtras";
import { PrMoment } from "./WorkoutJuice";

// However a workout ends (End, Discard, the automatic end of a forgotten one), the heart rate monitor
// is released fully, so the next workout can reach it again.
if (typeof window !== "undefined") {
  useApp.subscribe((st, prev) => {
    if (prev.active && !st.active) void hrLink.stop();
  });
  // Sonos (a lab): the music follows the workout, louder for sets, quieter for rest (sonos.ts).
  followWorkout(useApp);
}

/** How often a heart-rate-only change reaches the live notification (iOS's Live Activity has its own 15 s budget). */
export const HR_NOTIFY_MS = 5_000;

export function Workout() {
  const s = useApp();
  const { active, gyms, profile, events } = s;
  const shape = useMyShape();
  const gym = gyms.find((g) => g.id === active?.plan.gymId) ?? gyms[0];
  // While hidden the clock stops (the native notification counts the rest down itself); the web has no
  // native alert, so it asks for one tick when rest ends, for its rest-over notification.
  const restAt = useApp((st) => st.active?.restUntil);
  // Ticks on rest's (or the set timer's) own seconds too, so the countdown here turns over with the lock screen and
  // the watches, which count to the same moment (watch-apps.md "Same second as the phone").
  const timerStartAt = useTimerStartAt();
  const now = useNow(250, !isNative() && restAt ? restAt : undefined, Math.max(restAt ?? 0, timerStartAt ?? 0) || undefined);
  // In a browser, the rest countdown in the tab's title, so a lifter in another tab sees it (tabTitle.ts).
  useRestTitle(restAt ?? null, { rest: t("workout.rest"), over: t("workout.notify.over") });
  const visible = useVisible();
  const [swapOpen, setSwapOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  // Discarding deletes every set logged so far and can't be undone, so with sets logged it takes a second tap.
  const [discardSure, setDiscardSure] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [lastBpm, setBpm] = useState<number | null>(null);
  const hr = useSyncExternalStore(hrLink.subscribe, hrLink.get, hrLink.get);
  const hrBusy = hr.status === "connecting";
  const hrError = hr.error;
  // Heart rate from our own watch app (Wear OS, Apple Watch), used when no Bluetooth monitor is live (watchHr.ts).
  const [watchHr, setWatchHr] = useState<WatchReading | null>(null);
  // A reading only counts while the monitor is connected, or while the watch's is fresh.
  const bpm = pickBpm(hr.status === "live" ? lastBpm : null, watchHr, now);
  const [popKey, setPopKey] = useState(0);
  // Rest auto-start off leaves Log set on screen: ignore a second tap in the same moment.
  const lastLogAt = useRef(0);
  const autoRest = useApp((st) => st.profile.training?.autoRest !== false);
  // Camera rep counting (AutoCount.tsx): remembered on this device, front camera by default.
  const [savedCountPrefs, setCountPrefs] = useState<CountPrefs>(loadCountPrefs);
  // Camera and phone motion are separate labs (Settings › Labs): the source is the one that's on, or the
  // lifter's choice when both are; with neither on there's no counting.
  const source = countSource(savedCountPrefs.source);
  const countPrefs: CountPrefs = source ? { ...savedCountPrefs, source } : savedCountPrefs;
  const changeCount = (p: CountPrefs) => {
    setCountPrefs(p);
    saveCountPrefs(p);
  };
  const logRef = useRef<HTMLDivElement>(null);
  const restRef = useRef<number | null>(null);
  const lastBeep = useRef(0);
  const warned = useRef(0);

  const awake = profile.training?.keepAwake !== false;
  const alert = restAlertOf(profile);
  const warn = restWarnOn(profile);
  const scale = profile.training?.effort;
  useEffect(() => {
    void notifyPermission();
    sound.enabled = profile.restSounds;
  }, [profile.restSounds]);
  // The screen stays on while this screen is in front. The phone drops the lock when the app is hidden,
  // so it's asked for again on return, and let go when the lifter leaves the screen.
  useEffect(() => {
    void keepAwake(awake && visible);
    return () => void keepAwake(false);
  }, [awake, visible]);

  // Heart rate: readings go to this screen and the workout's HR log; a monitor that connected before
  // connects by itself when the workout starts (once, quietly; the Connect button stays as the fallback).
  const sessionId = active?.sessionId;
  useEffect(() => {
    hrLink.onBpm((b) => {
      setBpm(b);
      useApp.getState().pushHr(b);
    });
    if (sessionId && hrSupported()) hrLink.auto(sessionId);
    // The watch's readings go into the workout's log only while no monitor is, so one stream never mixes with another.
    const offWatch = sessionId
      ? onWatchHeartRate((b) => {
          setWatchHr({ bpm: b, at: Date.now() });
          if (hrLink.get().status !== "live") useApp.getState().pushHr(b);
        })
      : () => {};
    return () => {
      hrLink.onBpm(() => {});
      offWatch();
    };
  }, [sessionId]);

  const planItems = active?.plan.items;
  const activeIndex = active?.index;
  const item = active ? active.plan.items[active.index] : undefined;
  const exId = item?.exerciseId;
  const ex = item ? exercise(item.exerciseId) : null;
  // The exercise the screen opened on: its header stays still, and every later one (after Log set or a swap) rises in.
  const [openedOn] = useState(ex?.id);
  const doneSets = useMemo(() => {
    if (!sessionId || !exId) return 0;
    let n = 0;
    for (const e of events) if (e.type === "set" && e.sessionId === sessionId && e.exerciseId === exId && !e.tag) n++;
    return n;
  }, [events, sessionId, exId]);
  const setsLogged = useMemo(() => {
    if (!sessionId) return 0;
    let n = 0;
    for (const e of events) if (e.type === "set" && e.sessionId === sessionId && !e.tag) n++;
    return n;
  }, [events, sessionId]);
  const planSkip = useMemo(() => (planItems ? planItems.map((i) => i.exerciseId) : []), [planItems]);
  const hurt = useMemo(() => (swapOpen ? activeInjuries(events) : []), [swapOpen, events]);
  const resting = !!active?.restUntil && active.restUntil > now;
  const left = active?.restUntil ? (active.restUntil - now) / 1000 : 0;
  const finished = !!active && active.index >= active.plan.items.length;
  // Workouts with parts: a warm-up first plays on its own screen; a cool-down may come after the lifting.
  const partKind = partNow(active);
  const coolNext = !!active?.parts?.slice((active.part ?? 0) + 1).some((p) => p.kind === "cool");
  useEffect(() => {
    if (partKind === "warm") go("stretch", "warmup");
  }, [partKind]);
  // The latest note on this exercise (from any workout), and the set just logged, for the optional
  // reps-left rating during rest.
  const note = useMemo(() => {
    if (!exId) return "";
    for (let i = events.length - 1; i >= 0; i--) {
      const e = events[i]!;
      if (e.type === "note" && e.exerciseId === exId) return e.text;
    }
    return "";
  }, [events, exId]);
  const lastEv = useMemo(() => {
    if (!sessionId) return undefined;
    for (let i = events.length - 1; i >= 0; i--) {
      const e = events[i]!;
      if (e.type === "set" && e.sessionId === sessionId) return e;
    }
    return undefined;
  }, [events, sessionId]);
  // Effort / Extra set show for the set just logged while its rest is running. Key off restStart (set at Log
  // set), not lastAt — adjust() bumps lastAt and used to hide these mid-rest after ~5 s.
  const lastSet =
    lastEv?.type === "set" &&
    active &&
    active.restStart !== undefined &&
    Math.abs(lastEv.at - active.restStart) <= 1500 &&
    (active.restUntil !== null || active.restReady !== undefined)
      ? lastEv
      : undefined;
  const lastSetId = lastSet?.id;
  const rated = useMemo(() => !!lastSetId && events.some((e) => e.type === "effort" && e.setId === lastSetId), [events, lastSetId]);
  const warming = !!active && warmingUp(active);
  const warmTotal = item?.warmup?.length ?? 0;
  const warmDone = Math.min(active?.warm ?? 0, warmTotal);
  const ssLabel = active && item ? supersetLabel(active.plan.items, active.index) : null;
  // In a superset, which exercise comes after this set (the next one of the round, or back to the first).
  const ssNext = useMemo(() => {
    if (!ssLabel || !sessionId || !planItems || activeIndex === undefined) return null;
    const done = (i: number) => {
      const targetId = planItems[i].exerciseId;
      let n = i === activeIndex ? 1 : 0;
      for (const e of events) if (e.type === "set" && e.sessionId === sessionId && e.exerciseId === targetId && !e.tag) n++;
      return n;
    };
    const step = afterSet(planItems, activeIndex, done);
    const [s0, e0] = groupRange(planItems, activeIndex);
    return step.index !== activeIndex && step.index >= s0 && step.index <= e0 ? exercise(planItems[step.index].exerciseId).name : null;
  }, [ssLabel, sessionId, planItems, activeIndex, events]);
  const setLabel = active?.tag
    ? t(active.tag === "drop" ? "wk.dropSet" : "wk.restPause")
    : warming
      ? t("workout.warmupOf", { n: warmDone + 1, total: warmTotal })
      : t("workout.setOf", { n: Math.min(doneSets + 1, item?.sets ?? 1), total: item?.sets ?? 1 });
  // Delightful extras: ghost mode, "same as last time" and the voice coach (WorkoutExtras.tsx).
  const ghost = useGhost(events, item?.exerciseId, active?.sessionId);
  const voiceOn = !!profile.delight?.voice;
  const voiceEngine = profile.delight?.voiceEngine === "amy" ? "amy" : "system";
  const voiceId = profile.delight?.voiceId ?? "";
  const voiceState: VoiceState | null =
    active && ex && item
      ? {
          exName: ex.name,
          exerciseId: ex.id,
          setNo: Math.min(doneSets + 1, item.sets),
          sets: item.sets,
          kg: active.weight,
          reps: active.reps,
          rir: item.target.rir,
          unit: profile.unit,
          load: ex.load,
          challenge: item.challenge,
          resting,
          left,
          index: active.index,
          warmup: warming,
        }
      : null;
  useVoiceCoach(voiceState, voiceOn, voiceEngine, voiceId);

  // The set timer (SetTimer.tsx): holds, carries and hangs count down from the seconds dialled in (each side, one
  // after the other, for a hold done on each side) and log the set when they run out; cardio counts up.
  // The same offer a watch's Start timer reads (timerRun.ts), so the phone and the wrist agree on the set and its key.
  const offer = !finished ? timerOffer(active, events, now) : null;
  const timerSpec: TimerSpec | null = offer?.spec ?? null;
  const timerKey = offer?.key ?? `${active?.sessionId}:${active?.index}:${doneSets}:${active?.tag ?? ""}`;
  const timerRun = useTimerRun(timerKey);
  const timing = !!timerRun && (!!timerRun.spec.up || now - timerRun.startAt < timerLength(timerRun.spec)!);

  // Rest countdown: beeps in the last 3 seconds, then the alert.
  useEffect(() => {
    if (!active?.restUntil) {
      restRef.current = null;
      return;
    }
    restRef.current = active.restUntil;
    const secs = Math.ceil(left);
    // The heads-up: once per rest (and again after +30 s), only when it crosses 10 s left with the app open.
    if (secs === REST_WARN_S && warned.current !== active.restUntil) {
      warned.current = active.restUntil;
      warnTick(warn);
    }
    if (secs <= 3 && secs > 0 && lastBeep.current !== secs) {
      lastBeep.current = secs;
      sound.countdown(alert.sound);
      countdownTick(alert.vibrate);
    }
    if (left <= 0) {
      lastBeep.current = 0;
      // Rest that ran out while the app was away already got its alert (the native notification, or the
      // web's one tick at restUntil); coming back doesn't chime again.
      const late = left < -2;
      // The rest-over alert follows its own setting (Workout preferences), not only Sounds and Vibration.
      if (!late) sound.restEnd(alert.sound);
      if (alert.vibrate && !late) haptic("thud", true);
      if (!late || !isVisible())
        void restOverAlert(
          ex ? `${ex.name}, ${setText(ex, active.weight, active.reps, profile.unit, active.distanceM)}` : t("wk.nextSet"),
          alert,
        );
      s.skipRest();
    }
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  // Hands-free sets (Labs, handsFree.ts): whichever counter is counting reports here too, and the set logs
  // itself once the reps stop. The key is the set being counted, so a new set starts from nothing.
  const countKey = `${active?.index}:${ex?.id ?? ""}:${doneSets}:${warmDone}:${active?.tag ?? ""}`;
  const [counted, setCounted] = useState<Counted | null>(null);
  const noteCount = (n: number) => setCounted((c) => nextCount(c, countKey, n, Date.now()));
  const planReps = !item
    ? undefined
    : warming
      ? item.warmup?.[warmDone]?.reps
      : item.setTargets?.[doneSets]?.amrap || (item.challenge && doneSets + 1 >= item.sets)
        ? undefined
        : (item.setTargets?.[doneSets]?.reps ?? item.target.reps);
  // Watch rep counting (Labs): the watch streams its motion during a set, unless the phone (camera or motion) is already counting.
  const phoneCounting = !!ex && countPrefs.on && !!source && countable(ex.id, ex.pattern, countPrefs.source);
  const watchCountOn = !!ex && !!active && labOn("labWatchReps") && !resting && !finished && !phoneCounting;
  // Hands-free watch sets (Labs, watchAuto.ts): the watch also watches rest for the next set starting, and every set
  // it counts logs itself, whether or not the hands-free sets lab is on.
  const watchAuto = labOn("labWatchAuto") && !!ex && !ex.cardio && !phoneCounting && watchCountable(ex.id, ex.pattern);
  const handsFree =
    (labOn("labHandsFree") || (watchAuto && watchCountOn)) &&
    !!ex &&
    !ex.cardio &&
    !resting &&
    !finished &&
    !infoOpen &&
    !swapOpen &&
    !endOpen &&
    !whyOpen &&
    !planOpen;
  const autoLeft = handsFree ? msLeft(counted, countKey, planReps, now) : null;
  // The watch buzzes once each time this changes: the set started by itself, logged itself, or slowed enough to end.
  const [cue, setCue] = useState<string | undefined>(undefined);
  const carry = useRef<Carry | null>(null);
  const cues = useRef(0);
  // Today's max from warm-ups (its lab, or wrist bar speed's): each warm-up's fastest rep while the camera or the
  // watch counts it, kept by its place in the ramp, and each working set's last full rep, which teaches the lifter's
  // own threshold. One handler for both counters, so the camera and the wrist feed the same numbers.
  const watchSpeedOn = labOn("labWatchSpeed");
  const speedMaxOn = labOn("labSpeedMax") || watchSpeedOn;
  const warmSpeed = useRef<{ key: string; index: number; kg: number; speed: number } | null>(null);
  const noteSpeeds = (sum: SetSummary) => {
    const a = useApp.getState().active;
    if (!a || !ex) return;
    if (!warmingUp(a)) {
      const last = lastFullMetres(sum);
      if (last !== undefined) s.noteSetSpeed(ex.id, last.speed, last.failedAfter, meanFullSpeed(sum.reps));
      return;
    }
    const v = fastestMetres(sum);
    if (v === undefined) return;
    warmSpeed.current = { key: `${a.sessionId}:${ex.id}`, index: a.warm ?? 0, kg: a.weight, speed: v };
  };
  // Wrist bar speed (Labs, `labWatchSpeed`): the watch's last rep speed for this set, and one buzz once it says stop.
  const [wristSpeed, setWristSpeed] = useState<{ key: string; read: BarSpeedReadout } | null>(null);
  const slowBuzzed = useRef("");
  const watchReps = useWatchReps({
    on: watchCountOn,
    exerciseId: ex?.id,
    pattern: ex?.pattern,
    setKey: countKey,
    onCount: (raw) => {
      const n = withCarry(carry.current, countKey, raw);
      const a = useApp.getState().active;
      // A counter sees both sides of a one-side move: the set's reps are per side.
      if (a && ex) s.adjust(a.weight, countedReps(ex.id, n));
      noteCount(n);
    },
    onSummary: watchSpeedOn
      ? (sum) => {
          noteSpeeds(sum);
          const read = barSpeed(sum);
          if (!read?.metres) return;
          setWristSpeed({ key: countKey, read });
          if (read.advice === "stop" && slowBuzzed.current !== countKey) {
            slowBuzzed.current = countKey;
            setCue(cueId("slow", ++cues.current));
          }
        }
      : undefined,
  });
  const wrist = watchSpeedOn && wristSpeed?.key === countKey ? wristSpeed.read : undefined;
  // During rest, after it has settled: three reps on the wrist mean the next set has started, so rest ends now and
  // those reps carry into the set.
  const restWatch = watchAuto && !!active && resting && !finished && !warming && !active.tag && watchingRest(active.restStart, now);
  useWatchReps({
    on: restWatch,
    exerciseId: ex?.id,
    pattern: ex?.pattern,
    setKey: `rest:${active?.restStart ?? ""}`,
    onCount: (n) => {
      if (!startsEarly(n) || !useApp.getState().active?.restUntil) return;
      carry.current = { key: countKey, n };
      setCue(cueId("go", ++cues.current));
      s.skipRest();
      noteCount(n);
      const a = useApp.getState().active;
      if (a && ex) s.adjust(a.weight, countedReps(ex.id, n));
    },
  });
  const watchMotion = (watchCountOn && !!ex && watchCountable(ex.id, ex.pattern)) || restWatch;
  const logHandsFree = () => {
    if (watchAuto && watchCountOn) setCue(cueId("logged", ++cues.current));
    log();
  };

  // Heart-rate rest timer (Labs, restReady.ts): once the heart rate is back down, the rest is cut to a few
  // seconds left (never under its floor), once per rest; the countdown above then ends it as usual.
  const hrRest = labOn("labHrRest");
  const lastStart = lastEv?.type === "set" ? lastEv.startedAt : undefined;
  useEffect(() => {
    if (!hrRest || !active || !resting || warming || active.tag || !lastStart) return;
    if (active.hrCut?.restStart === active.restStart) return;
    const cut = hrRestCut(active, lastStart, now);
    if (!cut) return;
    s.cutRest(cut.until, cut);
  }, [now, bpm]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the live notification in step. A new heart rate reading alone (about one a second) updates it at
  // most every HR_NOTIFY_MS, so a locked phone isn't redrawing its notification every second.
  const notified = useRef({ key: "", at: 0 });
  // The sets after this one, for Log set on the notification with the app closed (sessionAhead.ts). Worked out
  // again only when the workout moves, not on every heart rate reading.
  const ahead = useRef({ key: "", steps: [] as AheadStep[] });
  // "Machine taken" on the watches (takenSwap.ts): what one tap would swap to, worked out again only when the workout moves on.
  const takenOffer = useRef({ key: "", text: undefined as string | undefined, step: undefined as TakenAheadStep | undefined });
  // A personal best the last set made, for a moment on the watches (watchCelebrate.ts): looked for once per logged set.
  const prMoment = useRef({ key: "", pr: undefined as WatchMoment | undefined });
  // Plan shape for the notification ahead: extracted so the effect deps stay statically checkable.
  const planAheadKey = active?.plan.items.map((i) => `${i.exerciseId}:${i.sets}:${i.group ?? ""}`).join("|");
  useEffect(() => {
    if (!active || !ex || !gym) return;
    const key = `${active.index}:${active.restUntil}:${active.weight}:${active.reps}:${active.distanceM ?? ""}:${doneSets}:${warmDone}:${watchMotion}:${ex.id}:${active.tag ?? ""}:${planAheadKey ?? ""}:${timerRun?.startAt ?? ""}:${cue ?? ""}:${active.askFeedback ?? ""}`;
    const t0 = Date.now();
    if (key === notified.current.key && t0 - notified.current.at < HR_NOTIFY_MS) return;
    notified.current = { key, at: t0 };
    const f = sessionFields(active, events, profile.unit, gym);
    if (!f) return;
    if (ahead.current.key !== key)
      ahead.current = {
        key,
        steps: aheadSteps(active, events, profile.unit, gym, profile.training?.autoRest !== false, undefined, profile),
      };
    // Not on every weight or reps bump: the swap and the sets after it only change when the workout moves on.
    const takenKey = `${active.index}:${ex.id}:${active.restUntil}:${doneSets}:${warmDone}:${planAheadKey ?? ""}`;
    if (takenOffer.current.key !== takenKey)
      takenOffer.current = { key: takenKey, text: undefined, step: undefined, ...watchTaken(active, events, profile, gym) };
    const prKey = `${active.sessionId}:${doneSets}:${warmDone}:${active.index}`;
    if (prMoment.current.key !== prKey) prMoment.current = { key: prKey, pr: watchPr(events, active.sessionId, profile.unit) };
    void updateSession({
      title: resting ? t("workout.restTitle", { name: ex.name }) : ex.name,
      setLabel: f.setLabel,
      next: f.next,
      plates: f.plates,
      restUntil: resting ? active.restUntil : null,
      restTotal: resting ? active.restTotal : undefined,
      hr: bpm ?? undefined,
      sound: alert.sound,
      vibrate: alert.vibrate,
      warn,
      // The voice coach's rest-over cue, said by the native service so it's heard with the screen locked.
      speak: voiceOn && resting && voiceState ? restEndCue(voiceState) : undefined,
      speakLang: currentTag(),
      // Android 16 Live Updates (status bar chip, Samsung's Now Bar) and the iOS Live Activity.
      chip: f.chip,
      done: f.done,
      total: f.total,
      segs: f.segs,
      sessionId: active.sessionId,
      motion: watchMotion || undefined,
      motionRest: (restWatch && watchMotion) || undefined,
      cue,
      taken: takenOffer.current.text,
      takenStep: takenOffer.current.step,
      why: item?.takenFrom ? t("why.taken", { name: exercise(item.takenFrom).name }) : undefined,
      ahead: ahead.current.steps,
      // The set timer (holds, carries, cardio): the lock screen and the watches count it down on their own clocks.
      timer: timerRun && !resting ? sessionTimer(timerRun) : undefined,
      timerOver: timerRun && !resting ? t("timer.over") : undefined,
      // A timed set the watches can start themselves: Start timer on the wrist counts it there and tells the phone.
      ts: offer && !resting ? watchTimerOffer(offer, clock) : undefined,
      // The watches change the weight and reps on the wrist, and answer "How did it feel?" (watchAdjust.ts).
      adj: watchAdj(active, events, profile.unit, gym),
      ask: watchAsk(active),
      // A best just set: the watches mark it once (by its id), with no tap. It goes with the next logged set.
      pr: prMoment.current.pr,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    active?.index,
    active?.restUntil,
    active?.weight,
    active?.reps,
    active?.distanceM,
    doneSets,
    warmDone,
    bpm,
    watchMotion,
    timerRun?.startAt,
    cue,
    active?.askFeedback,
    // Plan shape and current exercise: supersets, move, add, swap (same load/reps) and tags must refresh ahead.
    ex?.id,
    active?.tag,
    planAheadKey,
    active?.plan.items.length,
  ]);

  // Today's max from warm-ups: the speeds noted above are recorded when the warm-up is logged, whichever way
  // (here, the dock or the notification).
  useEffect(() => {
    if (!sessionId || !exId) return;
    const w = warmSpeed.current;
    if (w && w.key === `${sessionId}:${exId}` && w.index === warmDone - 1)
      recordWarmupSpeed(sessionId, exId, w.index, { kg: w.kg, speed: w.speed });
    trimWarmupSpeeds(sessionId, exId, warmDone);
    warmSpeed.current = null;
  }, [sessionId, exId, warmDone]);

  if (!active || !gym) {
    return (
      <div className="card mt-10">
        <EmptyState
          icon="dumbbell"
          mascot="curious"
          title={t("wk.none")}
          body={t("wk.noneBody")}
          action={<Button onClick={() => go("today")}>{t("wk.back")}</Button>}
        />
      </div>
    );
  }

  const elapsed = Math.floor((now - active.startedAt) / 1000);
  const totalSets = active.plan.items.reduce((n, i) => n + i.sets, 0);
  // The final working set of the whole workout gets its own label and a bigger burst.
  const lastOfAll = !warming && !finished && setsLogged + 1 >= totalSets;
  // Undo sits above the big button, so the page leaves room for it while it's there.
  const undoShown = !!s.undoable && now <= s.undoable.until;
  // Voice set logging is a lab (Settings › Labs, Pro): a microphone above Log set while it's on.
  const voiceLog = !finished && !!ex && !ex.cardio && labOn("labVoiceLog");
  // The tempo coach is a lab too: on tempo and paused lifts, a button above Log set that counts each rep out.
  const tempo = !finished && !resting && ex ? tempoOf(ex.id) : undefined;
  const tempoCoach = !!tempo && labOn("labTempo");
  // The set timer's Start sits with them; once running, its clock takes the row.
  const timerStart = !!timerSpec && !timing;

  // Log set saves the seconds the timer counted, when it's running; a countdown that ran out logs at its end.
  const logAt = (at?: number, held: Held = null) => {
    // During rest the set isn't being done: Skip rest first, then Log set. Lock screen and watches still
    // log through the store, because those surfaces have Log set and no Skip rest.
    const live = useApp.getState().active;
    if (live?.restUntil && live.restUntil > Date.now()) return;
    // Only when rest doesn't start itself: Log set stays up, so a double tap could log two sets.
    // With rest on, Skip rest then Log set on the next set is a new tap, even inside half a second.
    if (at == null && !autoRest) {
      const tapped = Date.now();
      if (tapped - lastLogAt.current < 500) return;
      lastLogAt.current = tapped;
    }
    if (held) {
      const a = useApp.getState().active;
      if (a) s.adjust(a.weight, held.reps);
      if (held.repsR !== undefined) s.adjustRight(held.repsR);
    }
    haptic("tap");
    sound.log();
    if (voiceOn && ex && active.weight > 0) {
      const best = Math.max(0, ...(s.stats.e1rmSeries.get(ex.id) ?? []).map((p) => p.e1rm));
      if (best > 0 && estimate(active.weight, active.reps) > best + 0.01) say(prCue(ex.name));
    }
    setPopKey((k) => k + 1);
    // From the top edge of Log set, so the check rises clear of the button's label.
    const r = logRef.current?.getBoundingClientRect();
    if (r)
      burst(
        { x: r.left + r.width / 2, y: r.top },
        lastOfAll ? { check: true, count: 24, reach: 130 } : { check: true, count: 12, reach: 80 },
      );
    s.logSet(at);
  };
  const log = () => logAt(undefined, takeTimer(timerKey));

  // Finish: on to the cool-down when it's one of today's parts, else the workout ends here.
  const end = () => {
    // Back here from the cool-down: Finish ends the workout without it.
    if (partKind === "cool") endWorkout({ skip: true });
    else if (s.toCoolDown()) return go("stretch", "cooldown");
    else endWorkout();
    // Done takes the workout's place in history, so back from it doesn't land on an empty workout screen.
    replaceRoute("done");
  };

  const connectHr = async () => {
    await hrLink.tap();
    const st = hrLink.get();
    if (st.error) oops();
    else if (st.status === "live") track("feature", { name: "heart_rate", detail: "workout" });
  };

  const unit = gym.unit;
  // Rep counting is in Labs (Settings › Labs, Pro): offered only while camera or phone motion counting is on.
  const canCount = !!ex && !!source && countable(ex.id, ex.pattern, countPrefs.source);
  const counting = canCount && countPrefs.on;
  // The working set the plan wrote, when every set has the same weight (a program's ramp has its own logic).
  const plannedWork =
    item && (!item.setTargets || item.setTargets.every((x) => x.weight === item.setTargets![0]!.weight))
      ? { weight: (item.setTargets?.[0] ?? item.target).weight, reps: (item.setTargets?.[0] ?? item.target).reps, rir: item.target.rir }
      : null;
  // One-handed controls (Settings › Accessibility): the bump buttons dock beside Log set.
  const { hand, big } = cleanA11y(profile.a11y);
  // Per-side exercises (one-arm rows, split squats): both sides the same is the one-tap default;
  // "Sides differ" adds a stepper for the right side.
  const sidesSplit = !!ex && !!active && perSide(ex.id) && active.repsR !== undefined;
  const docked = hand !== "off";
  // Big numbers ("quiet mode", Settings › Workout): only while a set is up, so rest keeps its extras.
  const quiet = big && !resting && !finished;
  const weightStep =
    ex && gym && active
      ? {
          label: t("workout.weight"),
          suffix: (ex.load === "dumbbell" || ex.load === "kettlebell") && implementsFor(ex) === 2 ? t("workout.each", { unit }) : unit,
          value: fmtNum(fromKg(active.weight, unit)),
          onDown: () => s.adjust(stepLoad(active.weight, -1, ex, gym), active.reps),
          onUp: () => s.adjust(stepLoad(active.weight, 1, ex, gym), active.reps),
        }
      : null;
  const cardio = ex?.cardio;
  const dist = distUnit(profile.unit);
  const repStep =
    ex && active && cardio
      ? {
          label: t("workout.time"),
          suffix: t("workout.minSec"),
          value: clock(active.reps),
          onDown: () => s.adjust(active.weight, Math.max(60, active.reps - 60)),
          onUp: () => s.adjust(active.weight, active.reps + 60),
        }
      : ex && active
        ? {
            label: sidesSplit ? t("workout.left") : t("workout.reps"),
            suffix: TIMED.has(ex.id)
              ? perSide(ex.id)
                ? t("workout.secondsEachSide")
                : t("workout.seconds")
              : sidesSplit
                ? t("workout.leftReps")
                : perSide(ex.id)
                  ? t("workout.repsEachSide")
                  : t("workout.reps"),
            value: String(active.reps),
            // Seconds step by 1 (Melvin, 2026-11-27); a long hold speeds up to 2 and 5 at a time.
            jump: TIMED.has(ex.id),
            onDown: (n = 1) => s.adjust(active.weight, active.reps - n),
            onUp: (n = 1) => s.adjust(active.weight, active.reps + n),
          }
        : null;
  const rightStep =
    ex && active && cardio === "distance"
      ? {
          label: t("workout.distance"),
          suffix: dist,
          value: fmtNum(fromMetres(active.distanceM ?? 0, dist)),
          onDown: () => s.adjustDistance(bumpDistance(active.distanceM ?? 0, -1, ex, dist)),
          onUp: () => s.adjustDistance(bumpDistance(active.distanceM ?? 0, 1, ex, dist)),
        }
      : ex && active && sidesSplit
        ? {
            label: t("workout.right"),
            suffix: t("workout.rightReps"),
            value: String(active.repsR),
            onDown: () => s.adjustRight(Math.max(0, (active.repsR ?? active.reps) - 1)),
            onUp: () => s.adjustRight((active.repsR ?? active.reps) + 1),
          }
        : null;
  const barbell = ex?.load === "barbell";
  const bar = ex && barbell ? barFor(ex, gym) : null;
  const loading = ex && bar ? withBumpers(loadBar(fromKg(active.weight, unit), bar.weight, gym.plates, ex.oneEnd), gym.bumper) : null;
  const bellWeight = ex?.load === "dumbbell" ? fromKg(active.weight, unit) : null;
  const finish = (COSMETICS.find((c) => c.id === profile.cosmetics?.plates)?.value ?? "classic") as PlateFinish;

  return (
    <div
      className={
        docked
          ? undoShown || voiceLog || timerStart
            ? "pb-[17.5rem]"
            : "pb-56"
          : undoShown || voiceLog || timerStart
            ? "pb-[14.5rem]"
            : "pb-44"
      }
      style={timing ? { paddingBottom: docked ? "24rem" : "21rem" } : undefined}
    >
      <PrMoment />
      <CheerRain sessionId={active.sessionId} startedAt={active.startedAt} />
      <header className="flex max-w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-1">
        <button
          type="button"
          onClick={() => go("today")}
          className="press -ml-2 inline-flex min-h-11 min-w-0 items-center gap-0.5 rounded-full pl-1 pr-2 text-muted hover:text-ink"
        >
          <Icon name="chevronLeft" size={20} />
          {t("nav.back.today")}
        </button>
        <div className="flex min-w-0 flex-col items-center leading-tight">
          <span className="display text-lg">{clock(elapsed)}</span>
          <span className="num text-[0.6875rem] font-medium text-muted">
            {t("workout.setsDone", { done: setsLogged, total: totalSets })}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 basis-[min(100%,8rem)] flex-wrap items-center justify-end gap-2">
          {/* Rest only: kettlebell left of heart rate, never a card under the timer (docs/decisions/liftsmith-coach.md). */}
          <WorkoutCoachAsk resting={resting} finished={!!finished} />
          {bpm ? (
            <span className="num flex min-h-9 items-center gap-1 rounded-full border border-heart/40 bg-surface px-2.5 text-sm font-bold text-heart">
              <span className="animate-beat inline-flex" style={beatStyle(bpm)}>
                <Icon name="heart" size={14} filled strokeWidth={1.5} />
              </span>{" "}
              {bpm}
            </span>
          ) : hrSupported() ? (
            <button
              type="button"
              onClick={connectHr}
              disabled={hrBusy}
              aria-busy={hrBusy}
              className="press inline-flex min-h-11 min-w-0 max-w-full items-center gap-1 rounded-full border border-line px-3 text-center text-sm text-muted whitespace-normal"
            >
              <Icon name="heart" size={14} className="text-heart" />
              {hr.status === "connecting" ? t("hr.connecting") : hr.status === "reconnecting" ? t("hr.reconnecting") : t("hr.connect")}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setEndOpen(true)}
            className="press min-h-11 min-w-11 rounded-full border border-line bg-surface px-4 text-sm font-semibold"
          >
            {t("workout.end")}
          </button>
        </div>
      </header>
      {hrError && !bpm && (
        <div role="alert" className="card mt-2 flex items-start gap-2 p-3 text-sm">
          <Icon name="heart" size={16} className="mt-0.5 shrink-0 text-bad" />
          <p className="flex-1 text-muted">{hrError}</p>
          <button
            type="button"
            onClick={() => hrLink.dismiss()}
            className="press -m-2 min-h-11 min-w-11 rounded-full px-2 text-muted hover:text-ink"
          >
            {t("hr.dismiss")}
          </button>
        </div>
      )}

      <div className="mt-3 flex gap-1" role="group" aria-label={t("wk.progress")}>
        {active.plan.items.map((it, i) => (
          <button
            key={i}
            type="button"
            aria-label={i < active.index ? t("wk.progressDone", { name: exercise(it.exerciseId).name }) : exercise(it.exerciseId).name}
            aria-current={i === active.index ? "step" : undefined}
            onClick={() => s.goTo(i)}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < active.index ? "bg-mint" : i === active.index ? "bg-gradient-to-r from-accent to-accent-2 shadow-[0_0_10px_rgb(76_141_255/0.6)]" : "bg-line"}`}
          />
        ))}
      </div>

      {finished ? (
        <div className="card animate-pop mt-6 p-6 text-center">
          <span aria-hidden className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-mint/15 text-mint">
            <Icon name="flag" size={28} />
          </span>
          <h2 className="mt-2 text-2xl font-bold">{t(active.keepGoing?.length ? "hb.one.doneTitle" : "wk.allDone")}</h2>
          <p className="mt-1 text-muted">{t(active.keepGoing?.length ? "hb.one.doneBody" : "wk.allDoneBody")}</p>
          {active.keepGoing?.length ? (
            <div className="mt-4">
              <Button
                kind="ghost"
                icon="play"
                className="w-full"
                data-testid="one-lift-expand"
                onClick={() => {
                  haptic("tap");
                  sound.start();
                  s.expandWorkout();
                }}
              >
                {t("hb.one.keepGoing", { count: active.keepGoing.length })}
              </Button>
            </div>
          ) : null}
          <Feedback ask={active.askFeedback} onPick={s.feedback} />
        </div>
      ) : ex && item ? (
        <>
          <section className="mt-5">
            <div className="flex items-start justify-between gap-3">
              <div key={ex.id} className={`min-w-0 ${ex.id !== openedOn ? "animate-rise" : ""}`}>
                {active.parts && (
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                    <PartStep parts={active.parts} index={active.part ?? 0} />
                  </p>
                )}
                {ssLabel && (
                  <p className="mb-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                    <Icon name="link" size={13} />
                    {ssLabel}
                  </p>
                )}
                {ssNext && (
                  <p
                    className="mb-1 ml-1.5 inline-flex max-w-full items-center truncate text-xs font-medium text-muted"
                    data-testid="superset-next"
                  >
                    {t("workout.ssThen", { name: ssNext })}
                  </p>
                )}
                <p className="text-sm font-semibold" style={{ color: item.focus ? muscleHue(item.focus) : undefined }}>
                  {item.focus && MUSCLE_LABEL[item.focus]} · {setLabel}
                </p>
                <h1 className={`mt-0.5 ${SCREEN_TITLE}`}>{ex.name}</h1>
                <LiftStars exerciseId={ex.id} />
                <SetHints ex={ex} className="mt-1" />
                <GripHint ex={ex} className="mt-1" />
                {note && (
                  <p className="mt-1 text-sm text-muted">
                    <span className="font-semibold text-ink">{t("wk.yourNote")}</span> {note}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 gap-2">
                {/* "Short on time" is free; working around taken equipment inside the sheet is Pro (Melvin, 2026-11-12). */}
                <button
                  type="button"
                  onClick={() => setPlanOpen(true)}
                  className="press relative grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink"
                  aria-label={t("coach.changePlan")}
                >
                  <Icon name="clock" size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setSwapOpen(true)}
                  className="press grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink"
                  aria-label={t("workout.swap")}
                >
                  <Icon name="swap" size={20} />
                </button>
              </div>
            </div>
            <MachineSettings exerciseId={ex.id} gym={gym} />
            <div className="mt-2.5 flex items-center gap-1.5" aria-hidden>
              {Array.from({ length: warmTotal }, (_, i) => (
                <span
                  key={`w${i}`}
                  className={`h-1.5 w-4 rounded-full transition-all duration-300 ${i < warmDone ? "bg-mint/60" : warming && i === warmDone ? "bg-accent/70" : "bg-line"}`}
                />
              ))}
              {Array.from({ length: item.sets }, (_, i) => (
                <span
                  key={i}
                  className={`h-2 w-8 rounded-full transition-all duration-300 ${i < doneSets ? "bg-mint" : !warming && i === doneSets ? "w-10 bg-gradient-to-r from-accent to-accent-2" : "bg-line"}`}
                />
              ))}
            </div>
          </section>

          {counting ? (
            <div className="relative mt-4 h-72">
              {/* The camera and pose model shut off while the app is in the background, and start fresh on return. */}
              {visible && (
                <AutoCount
                  key={`${ex.id}:${countPrefs.facing}:${countPrefs.source}`}
                  exerciseId={ex.id}
                  pattern={ex.pattern}
                  body={bodyFor(profile.sex)}
                  heightCm={profile.heightCm}
                  bpm={bpm}
                  hrTrend={active.hr}
                  prefs={countPrefs}
                  onPrefs={changeCount}
                  counting={!resting}
                  setKey={`${active.index}:${doneSets}:${warmDone}`}
                  onCount={(n) => {
                    const a = useApp.getState().active;
                    // A counter sees both sides of a one-side move: the set's reps are per side.
                    if (a && ex) s.adjust(a.weight, countedReps(ex.id, n));
                    noteCount(n);
                  }}
                  onSummary={labOn("labSpeedMax") ? noteSpeeds : undefined}
                  onClose={() => changeCount({ ...countPrefs, on: false })}
                  paused={infoOpen || swapOpen || endOpen}
                />
              )}
            </div>
          ) : (
            <div className={`relative mt-4 ${quiet ? "h-32" : "h-52"}`}>
              <LiftDemo
                exerciseId={ex.id}
                body={bodyFor(profile.sex)}
                shape={shape}
                bpm={bpm}
                hrTrend={active.hr}
                loading={loading}
                unit={unit}
                bellWeight={bellWeight}
                // Keeps moving during rest too (Melvin, 2026-11-17), so the next set's lift is on show (docs/decisions/speed.md).
                paused={infoOpen || swapOpen || endOpen}
                className="h-full"
              />
              {/* One way into the how-to sheet: the whole demo card is the button (AGENTS.md "One control, one destination"). */}
              <button type="button" onClick={() => setInfoOpen(true)} className="press absolute inset-0 rounded-2xl">
                <span className="absolute bottom-2 right-2 inline-flex min-h-11 items-center rounded-full border border-line bg-bg/70 px-3 text-sm text-muted">
                  {t("workout.howTo")}
                </span>
              </button>
              {watchReps !== null && (
                <div className="absolute left-2 right-2 top-2 flex flex-col items-start gap-1">
                  <span
                    className={`inline-flex min-h-8 items-center gap-1 rounded-full border bg-bg/80 px-3 text-sm font-semibold tabular-nums ${wrist?.advice === "stop" ? "border-warn text-warn" : "border-line"}`}
                    data-testid="watch-reps"
                  >
                    <Icon name="watch" size={16} className="text-accent" />
                    {t("count.watch", { count: watchReps })}
                    {wrist && (
                      <span data-testid="wrist-speed">
                        {" · "}
                        {t("count.speed.ms", { speed: num(wrist.speed, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) })}
                      </span>
                    )}
                  </span>
                  {wrist?.advice && (
                    <span
                      className="max-w-full rounded-xl border border-line bg-bg/80 px-3 py-1 text-xs text-muted"
                      data-testid="wrist-advice"
                    >
                      {wrist.advice === "stop"
                        ? t("count.speed.stop", { loss: Math.round(wrist.loss * 100) })
                        : t("count.speed.left", { count: wrist.rir ?? 0, loss: Math.round(wrist.loss * 100) })}
                    </span>
                  )}
                </div>
              )}
              {canCount && (
                <AutoCountButton
                  on={false}
                  onToggle={() => changeCount({ ...countPrefs, on: true })}
                  source={countPrefs.source}
                  className="absolute bottom-2 left-2"
                />
              )}
            </div>
          )}

          {/* Screen readers hear the rest start, ten seconds left and rest over, not every second. */}
          <p className="sr-only" aria-live="polite">
            {resting
              ? left <= 10
                ? t("workout.sr.tenLeft")
                : t("workout.sr.rest", { time: clock(active.restTotal) })
              : lastEv
                ? t("workout.sr.over", { load: loadText(ex, active.weight, profile.unit), reps: repsText(ex, active.reps) })
                : ""}
          </p>
          {speedMaxOn && resting && !warming && warmTotal > 0 && doneSets === 0 && !active.tag && plannedWork && (
            <SpeedNudge
              sessionId={active.sessionId}
              ex={ex}
              gym={gym}
              planned={plannedWork}
              weight={active.weight}
              reps={active.reps}
              onUse={(kg, reps) => s.adjust(kg, reps)}
            />
          )}
          {!!ex.cardio && !finished && labOn("labGymMachines") && machineSupported() && <MachineCard />}
          {resting ? (
            <RestCard
              active={active}
              ex={ex}
              gym={gym}
              left={left}
              ghost={ghost}
              doneSets={doneSets}
              warmDone={warmDone}
              warming={warming}
              lastSet={lastSet}
              rated={rated}
              scale={scale}
              loading={loading}
              bar={bar}
              finish={finish}
              now={now}
              setsLogged={setsLogged}
              lastSetStart={lastEv?.type === "set" ? lastEv.startedAt : undefined}
              float={
                <FloatRest
                  until={active.restUntil ?? now}
                  total={active.restTotal}
                  next={`${ex.name} · ${loadText(ex, active.weight, profile.unit)} × ${repsText(ex, active.reps)}`}
                  onSkip={() => s.skipRest()}
                />
              }
            />
          ) : (
            <SetCard
              key={popKey}
              active={active}
              item={item}
              ex={ex}
              gym={gym}
              doneSets={doneSets}
              warmDone={warmDone}
              warming={warming}
              docked={docked}
              big={quiet}
              weightStep={weightStep}
              repStep={repStep}
              rightStep={rightStep}
              sidesSplit={sidesSplit}
              scale={scale}
              ghost={ghost}
              loading={loading}
              bar={bar}
              finish={finish}
              onWhy={() => setWhyOpen(true)}
            />
          )}
        </>
      ) : null}

      {!finished && !quiet && (sonosOn() ? <SonosBar resting={resting} /> : <NowPlayingBar className="mt-3" />)}
      {!finished && !quiet && active.plan.items.length > active.index + 1 && <ComingUp />}
      {!quiet && <AddExercise />}
      {/* Big numbers' taller Log set needs a little more room under the set card. */}
      {quiet && <div aria-hidden className="h-8" />}

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-bg via-bg to-transparent px-5 pt-8">
        <div className="mx-auto max-w-lg">
          {autoLeft !== null && <HandsFree left={autoLeft} onLog={logHandsFree} />}
          {!finished && !!ex && !ex.cardio && labOn("labVolumeLog") && (
            <VolumeLog
              setKey={`${active.index}:${doneSets}`}
              onLog={log}
              paused={!visible || infoOpen || swapOpen || endOpen || whyOpen || planOpen}
            />
          )}
          {/* Mounted while a timer runs for this set, so a countdown that ran out (even while the app was away) logs the set. */}
          {timerRun && (
            <div className={timing ? "mb-2" : ""}>
              <SetTimerClock run={timerRun} now={now} onDone={logAt} />
            </div>
          )}
          {((undoShown && !resting) || voiceLog || tempoCoach || timerStart) && (
            <div className="mb-2 flex flex-wrap items-start justify-center gap-2">
              {/* While resting, Undo sits in the bottom bar instead, clear of the rest card. */}
              {!resting && <UndoChip now={now} warmup={!!s.undoable && s.undoable.prev.warm !== undefined && warmingUp(s.undoable.prev)} />}
              {voiceLog && <VoiceLog unit={unit} onLog={log} paused={!visible || infoOpen || swapOpen || endOpen || whyOpen || planOpen} />}
              {tempoCoach && tempo && (
                <TempoCoach
                  key={`${active.index}:${doneSets}`}
                  tempo={tempo}
                  reps={active.reps}
                  paused={!visible || infoOpen || swapOpen || endOpen || whyOpen || planOpen}
                />
              )}
              {timerStart && timerSpec && <SetTimerStart spec={timerSpec} onStart={() => startTimer(timerKey, timerSpec)} />}
            </div>
          )}
          {finished ? (
            <Button icon={coolNext ? "stretch" : "flag"} className="w-full py-5 text-xl" onClick={end}>
              {coolNext ? t("str.part.toCool") : t("workout.finish")}
            </Button>
          ) : resting ? (
            <div className="flex justify-center">
              <UndoChip
                now={now}
                className="rounded-2xl"
                warmup={!!s.undoable && s.undoable.prev.warm !== undefined && warmingUp(s.undoable.prev)}
              />
            </div>
          ) : (
            <div className={docked ? `flex items-stretch gap-3 ${hand === "left" ? "flex-row-reverse" : ""}` : ""}>
              {docked && repStep && (
                <div
                  className="card flex min-w-0 flex-1 flex-col justify-center gap-2 px-2 py-2"
                  role="group"
                  aria-label={t("workout.adjust")}
                >
                  {ex?.load !== "bodyweight" && weightStep && <Stepper compact {...weightStep} />}
                  <Stepper compact {...repStep} />
                  {rightStep && <Stepper compact {...rightStep} />}
                </div>
              )}
              <div ref={logRef} className={`relative ${docked ? "w-[42%] shrink-0" : ""}`}>
                {popKey > 0 && (
                  <span
                    key={popKey}
                    className="animate-burst pointer-events-none absolute inset-0 rounded-2xl border-2 border-accent"
                    aria-hidden
                  />
                )}
                <Button
                  className={`relative w-full ${quiet ? "text-2xl" : "text-xl"} ${docked ? `h-full flex-col ${quiet ? "min-h-36" : "min-h-28"}` : quiet ? "py-8" : "py-5"}`}
                  onClick={log}
                >
                  {warming ? t("workout.logWarmup") : t("workout.logSet")} <Icon name="check" size={24} strokeWidth={2.8} />
                  {lastOfAll && (
                    <span
                      className="rounded-full bg-(--btn-ink)/15 px-2.5 py-0.5 text-sm font-bold uppercase tracking-wider"
                      data-testid="last-set"
                    >
                      {t("pol.lastSet")}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          )}
          {!finished && !!ex && (
            <KeyboardLog
              onLog={log}
              weight={ex.load !== "bodyweight" ? weightStep : null}
              reps={repStep}
              paused={!visible || infoOpen || swapOpen || endOpen || whyOpen || planOpen}
            />
          )}
        </div>
      </div>

      <Sheet open={swapOpen} onClose={() => setSwapOpen(false)} title={t("wk.swapTitle", { name: ex?.name ?? "" })}>
        {ex && (
          <SwapList
            fromId={ex.id}
            gymEquipment={gym}
            skip={planSkip}
            hurt={hurt}
            onPick={(id, avoid, exclude) => {
              s.swap(id, avoid, false, exclude);
              setSwapOpen(false);
              haptic("tap");
              sound.swap();
            }}
          />
        )}
        {ex && (
          <CustomExercise
            muscle={ex.primary[0]}
            onCreate={(c) => {
              const id = s.addCustomExercise(c);
              s.swap(id, false);
              setSwapOpen(false);
              haptic("tap");
              sound.swap();
            }}
          />
        )}
      </Sheet>
      <Sheet open={infoOpen} onClose={() => setInfoOpen(false)} title={ex?.name ?? ""}>
        {ex && (
          <div className="space-y-4">
            <LiftDemo
              exerciseId={ex.id}
              body={bodyFor(profile.sex)}
              shape={shape}
              bpm={bpm}
              loading={loading}
              unit={unit}
              bellWeight={bellWeight}
              controls
            />
            <FavouriteButton exerciseId={ex.id} />
            <SetHints ex={ex} />
            <GripHint ex={ex} />
            <p className="text-muted">{ex.setup}</p>
            <ol className="space-y-2">
              {ex.cues.map((c, i) => (
                <li key={c} className="flex gap-3">
                  <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-sm font-bold text-accent">
                    {i + 1}
                  </span>
                  {c}
                </li>
              ))}
            </ol>
            <FaultList faults={faultsFor(ex)} />
            <NoteEditor
              key={ex.id + note}
              initial={note}
              onSave={(text) => {
                s.addNote(ex.id, text);
                setInfoOpen(false);
                toast(t("dlt.noteSaved"));
              }}
            />
            <ExercisePrefsEditor exerciseId={ex.id} note={t("train.ex.nextWorkout")} />
          </div>
        )}
      </Sheet>
      <WhySheet open={whyOpen} onClose={() => setWhyOpen(false)} item={item} gym={gym} />
      <ReplanSheet open={planOpen} onClose={() => setPlanOpen(false)} gym={gym} doneOnCurrent={doneSets} />
      <Sheet
        open={endOpen}
        onClose={() => {
          setEndOpen(false);
          setDiscardSure(false);
        }}
        title={t("wk.endTitle")}
      >
        <div className="space-y-3">
          <Button icon="check" className="w-full" onClick={end}>
            {t("wk.finishSave")}
          </Button>
          <Button
            kind="danger"
            className="w-full"
            onClick={() => {
              if (setsLogged > 0 && !discardSure) {
                haptic("warning");
                setDiscardSure(true);
                return;
              }
              haptic("warning");
              sound.back();
              s.discard();
              void stopSession();
              go("today");
            }}
          >
            {discardSure ? t("wk.discardSure", { count: setsLogged }) : t("wk.discard")}
          </Button>
          <Button
            kind="quiet"
            className="w-full"
            onClick={() => {
              setEndOpen(false);
              setDiscardSure(false);
            }}
          >
            {t("wk.keepGoing")}
          </Button>
        </div>
      </Sheet>
    </div>
  );
}

export function SwapList({
  fromId,
  gymEquipment,
  skip,
  hurt,
  onPick,
}: {
  fromId: string;
  gymEquipment: Parameters<typeof alternatives>[1];
  skip: string[];
  hurt: Injury[];
  onPick: (id: string, avoid: boolean, exclude: boolean) => void;
}) {
  const [avoid, setAvoid] = useState(false);
  const [exclude, setExclude] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const profile = useApp((s) => s.profile);
  const now = useNow(3600_000);
  const hour = Math.floor(now / 3600_000);
  const allSkip = useMemo(() => [...skip, ...(profile.training?.excluded ?? [])], [skip, profile.training?.excluded]);
  const list = useMemo(
    () => alternatives(fromId, gymEquipment, allSkip, hurt, bodyMode(profile, now)).slice(0, 12),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fromId, gymEquipment, allSkip, hurt, profile, hour],
  );
  const browserSkip = useMemo(() => [fromId, ...allSkip], [fromId, allSkip]);
  return (
    <div>
      <div className="mb-3 space-y-2">
        <InlineSwitch
          className="rounded-xl bg-raised px-3 py-1.5 text-sm"
          label={t("wk.notHere")}
          on={avoid}
          onChange={(v) => {
            setAvoid(v);
            if (v) setExclude(false);
          }}
        />
        <InlineSwitch
          className="rounded-xl bg-raised px-3 py-1.5 text-sm"
          label={t("wk.neverSuggest")}
          on={exclude}
          onChange={(v) => {
            setExclude(v);
            if (v) setAvoid(false);
          }}
        />
      </div>
      <ul className="divide-y divide-line">
        {list.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => onPick(e.id, avoid, exclude)}
              className="press flex w-full items-center justify-between py-3 text-left"
            >
              <span>
                <span className="block font-medium">{e.name}</span>
                <span className="text-sm text-muted">
                  {e.primary.map((m) => MUSCLE_LABEL[m]).join(", ")}
                  {hurt.length
                    ? effectFor(e, hurt)
                      ? effectFor(e, hurt)!.action === "light"
                        ? t("wk.injuryLoad", { n: effectFor(e, hurt)!.pct ?? 0 })
                        : t("wk.markedFine")
                      : t("wk.avoids")
                    : ""}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
                <Icon name="swap" size={16} />
                {t("wk.swap")}
              </span>
            </button>
          </li>
        ))}
        {!list.length && <li className="py-3 text-muted">{t("wk.noAlt")}</li>}
      </ul>
      {/* Anything else in the library, searchable and filtered (the best matches stay above). */}
      {browsing ? (
        <div className="mt-3 border-t border-line pt-3">
          <ExerciseBrowser
            id="swap"
            gym={gymEquipment}
            skip={browserSkip}
            startGroup={exercise(fromId).cardio ? "cardio" : (exercise(fromId).primary[0] ?? null)}
            onPick={(id) => onPick(id, avoid, exclude)}
            action={<Icon name="swap" size={16} />}
          />
        </div>
      ) : (
        <Button kind="quiet" className="mt-2 w-full" onClick={() => setBrowsing(true)}>
          {t("wk.find.all")}
        </Button>
      )}
      <button
        type="button"
        onClick={() => go("injuries")}
        className="press mt-3 w-full rounded-xl border border-line bg-raised px-3 py-3 text-left text-sm"
      >
        {t("wk.hurts")}
        <span className="font-semibold text-accent">{t("wk.logInjury")}</span>
        {t("wk.hurtsAfter")}
      </button>
    </div>
  );
}

export function NoteEditor({ initial, onSave }: { initial: string; onSave: (text: string) => void }) {
  const [text, setText] = useState(initial);
  return (
    <div className="border-t border-line pt-4">
      <label htmlFor="ex-note" className="text-sm font-semibold">
        {t("wk.noteLabel")}
      </label>
      <textarea
        id="ex-note"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={500}
        placeholder={t("wk.notePlaceholder")}
        className="mt-1 w-full rounded-xl border border-line bg-raised p-3 text-sm"
      />
      <p className="text-xs text-faint">{t("wk.noteHint")}</p>
      <Button kind="ghost" className="mt-2 w-full" onClick={() => onSave(text)}>
        {t("wk.saveNote")}
      </Button>
    </div>
  );
}

const LOADS: LoadKind[] = ["barbell", "dumbbell", "machine", "kettlebell", "bodyweight"];

/** "Add your own exercise", at the bottom of the swap sheet. */
export function CustomExercise({
  muscle,
  onCreate,
}: {
  muscle: Muscle;
  onCreate: (c: { name: string; primary: Muscle; load: LoadKind; compound: boolean }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [primary, setPrimary] = useState<Muscle>(muscle);
  const [load, setLoad] = useState<LoadKind>("machine");
  const [compound, setCompound] = useState(false);
  if (!open)
    return (
      <Button kind="quiet" className="mt-3 w-full" onClick={() => setOpen(true)}>
        {t("wk.addOwn")}
      </Button>
    );
  return (
    <form
      className="mt-4 space-y-3 border-t border-line pt-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onCreate({ name, primary, load, compound });
      }}
    >
      <h3 className="font-semibold">{t("wk.own")}</h3>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={60}
        placeholder={t("wk.ownName")}
        aria-label={t("wk.ownNameLabel")}
        className="w-full rounded-xl border border-line bg-raised px-3 py-3"
      />
      <label className="block text-sm">
        {t("wk.mainMuscle")}
        <select
          value={primary}
          onChange={(e) => setPrimary(e.target.value as Muscle)}
          className="mt-1 w-full rounded-xl border border-line bg-raised px-3 py-3"
        >
          {MUSCLES.map((m) => (
            <option key={m} value={m}>
              {MUSCLE_LABEL[m]}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        {t("wk.equipment")}
        <select
          value={load}
          onChange={(e) => setLoad(e.target.value as LoadKind)}
          className="mt-1 w-full rounded-xl border border-line bg-raised px-3 py-3"
        >
          {LOADS.map((v) => (
            <option key={v} value={v}>
              {t(`wk.load.${v}`)}
            </option>
          ))}
        </select>
      </label>
      <InlineSwitch className="text-sm" label={t("wk.compound")} on={compound} onChange={setCompound} />
      <button
        type="submit"
        disabled={!name.trim()}
        className="press min-h-11 w-full rounded-2xl bg-accent px-5 py-3 font-semibold text-accent-ink disabled:opacity-40"
      >
        {t("wk.addUse")}
      </button>
    </form>
  );
}

/**
 * The watches' "Machine taken" (takenSwap.ts): the line saying what one tap swaps to, with its weight and reps, and the
 * state after it for a tap with the phone app asleep. None without Pro or a pick.
 */
function watchTaken(a: Active, events: AppEvent[], profile: Profile, gym: Gym): { text?: string; step?: TakenAheadStep } {
  if (!can("replan")) return {};
  const now = Date.now();
  const hurt = activeInjuries(events);
  const mode = bodyMode(profile, now);
  const to = takenPick(
    a.plan.items[a.index],
    a.plan.items.map((i) => i.exerciseId),
    gym,
    hurt,
    mode,
    pickWeights(events, profile, now),
  );
  if (!to) return {};
  const ex = exercise(to);
  const tg = takenTarget(to, target(ex, events, profile, gym, now), hurt, gym, mode);
  return {
    text: t("coach.takenTo", { name: ex.name, set: setText(ex, tg.weight, tg.reps, profile.unit) }),
    step: takenStep(a, events, profile, gym, to, profile.training?.autoRest !== false) ?? undefined,
  };
}
