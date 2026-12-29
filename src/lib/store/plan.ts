import { track } from "../analytics";
import { deloadBlockStart } from "../block";
import { coachProgramPhase, coachProgramToday } from "../coachProgramAssign";
import { scheduledRoutine } from "../coachSchedule";
import { makeGym, type GymPreset } from "../defaults";
import { derive, setWeekStart } from "../derive";
import { can } from "../entitlements";
import { bonusDayCheck, bonusDayEvent, freeAdaptiveLeft } from "../freeAdaptive";
import { easyWeek, freshPass } from "../freshStart";
import { generate, injuryPass, planSeconds, type Plan } from "../generator";
import { gymAt, locate, wantsLocation, type Fix } from "../geo";
import { withoutBroken } from "../gymExtrasApi";
import type { GymKit } from "../gymShare";
import { t } from "../i18n";
import { activeInjuries } from "../injury";
import { saveRecord } from "../localdb";
import { withSettings, type Setting } from "../machineSettings";
import { rehabItems } from "../partExtras";
import { applyFixes, startFix, type FixKind, type Plateau } from "../plateau";
import { bodyMode } from "../pregnancy";
import { freeProgramFor, pickProgram, PROGRAM_BY_ID, programPlan } from "../programs";
import { readiness, todayFeel, type Call, type Readiness } from "../readiness";
import { applyOrder } from "../reorder";
import { planFromRoutine } from "../routines";
import { splitSession, STRETCH_PART_MIN, type SessionSplit } from "../sessionSplit";
import type { State } from "../store";
import { healthExternal } from "../twin";
import type { FeelEvent, Gym, Profile } from "../types";
import { withoutWarmups } from "../warmup";
import { firstDayOf, rekeyPlans } from "../weekPlan";
import { relink, uid, type Ctx } from "./shared";
import { partsOn } from "./workout";

// The profile, gyms and Today's plan: settings, the push/easy call, superset links, plateau fixes and deloads.
// One slice of the app's state (store.ts puts them together).

export interface PlanSlice {
  /** The plan preview on Today, rebuilt when the length or gym changes. */
  preview: Plan | null;
  /**
   * How the slider's total splits between the parts that are on (sessionSplit.ts): the adaptive plan is sized to its
   * lifting minutes. Null when the plan doesn't follow the slider (a routine, a fixed program day, a plan picked).
   */
  split: SessionSplit | null;
  /** Today's push / normal / recover call from the lifter's data. */
  readiness: Readiness | null;
  /** The lifter's own call for today, overriding the suggestion. */
  callOverride: Call | null;
  setCall(c: Call | null): void;
  /** Without Pro: today's plan is this week's one free adaptive workout instead of the free program (freeAdaptive.ts). */
  tryAdaptive: boolean;
  setTryAdaptive(on: boolean): void;
  /**
   * The streak flame easter egg (seven taps, freeAdaptive.ts): without Pro, makes today a bonus day of adaptive
   * workouts and switches today's plan to it. Says what happened: "ok", or why not ("today", "week"); null with Pro.
   */
  bonusDay(now?: number): "ok" | "today" | "week" | null;
  /**
   * The pre-workout check-in on Today: merges the change into today's answer, saves it as a new "feel"
   * event (the newest one today counts) and rebuilds the plan, so the call follows.
   */
  feel(change: Partial<Pick<FeelEvent, "energy" | "sore" | "unwell">>): void;
  /** The gym last picked automatically by location, for the hint on Today. */
  pickedByLocation: string | null;
  /**
   * Superset choices made on Today, kept when the plan is rebuilt: "first>second" links a pair, and
   * "!first>second" splits a pair the plan itself linked (a routine or "Same as last time").
   */
  links: string[];
  /** An order chosen on Today by dragging (exercise ids), kept when the plan is rebuilt with the same exercises. */
  order: string[];
  /** Switches to the gym the lifter is at, if they opted in. `fix` is for tests. */
  pickGymByLocation(fix?: Fix | null): Promise<string | null>;
  setProfile(p: Partial<Profile>): void;
  saveGym(g: Gym): void;
  addGym(preset: GymPreset, id?: string): string;
  /** Adds a gym someone shared (gymShare.ts), or a real gym from the finder (`placeId`), and returns its id. */
  importGym(kit: GymKit, placeId?: string, id?: string): string;
  removeGym(id: string): void;
  replan(): void;
  /** Keeps the plan source in step with Pro: free lifters follow a free fixed program, and Pro brings back what they had. */
  applyAccess(): void;
  /** Saves machine settings for an exercise at the active workout's (or active) gym. */
  setMachineSettings(exerciseId: string, list: Setting[], gymId?: string): void;
  /** Starts a three-week plateau fix (plateau.ts). */
  fixPlateau(p: Plateau, kind: FixKind): void;
  /** Use this plan for today instead of the generated one ("same as last time"). Null goes back. */
  setPlan(plan: Plan | null): void;
  /**
   * When the lifter last asked for another workout today (Today's "Train again", or picking a plan). Today shows
   * "Done for today" after a workout that started later than this, and the plan otherwise. Not saved.
   */
  againAt: number;
  trainAgain(): void;
  /** Make the current week the deload week (a coach's note action). The next block starts after it. */
  startDeload(): void;
}

export function planSlice(c: Ctx): PlanSlice {
  const { set, get, gym, commit } = c;

  /**
   * The minutes each part picked on Today takes from the slider's total (sessionSplit.ts): a warm-up and cool-down
   * 5 each, the physio's rehab what its exercises take, and the cardio its minutes. The same picks Start uses.
   */
  const partSplit = (profile: Profile, g: Gym, events: State["events"], now: number): SessionSplit => {
    const on = partsOn(get().partPicks, profile, undefined, {}, g, events, now);
    const { offer } = on;
    const picks = get().partPicks;
    const rehab =
      on.rehab && offer.rehab ? Math.max(1, Math.round(planSeconds(rehabItems(offer.rehab.routine, g, events, profile, now)) / 60)) : 0;
    const cardio = on.cardio && offer.cardio ? (picks.cardioMin ?? offer.cardio.minutes) : 0;
    return splitSession({
      total: profile.minutes,
      lift: on.lift,
      warm: on.warm ? STRETCH_PART_MIN : 0,
      cool: on.cool ? STRETCH_PART_MIN : 0,
      rehab,
      cardio,
    });
  };
  return {
    preview: null,
    split: null,
    readiness: null,
    callOverride: null,
    tryAdaptive: false,
    pickedByLocation: null,
    links: [],
    order: [],
    againAt: 0,
    trainAgain() {
      set({ againAt: Date.now() });
    },

    async pickGymByLocation(fix) {
      const { gyms, active, profile } = get();
      // Never mid-workout, and never ask for location unless a gym opted in.
      if (active || !wantsLocation(gyms)) return null;
      const g = gymAt(gyms, fix === undefined ? await locate() : fix);
      if (!g || g.id === profile.activeGymId) return null;
      get().setProfile({ activeGymId: g.id });
      set({ pickedByLocation: g.id });
      return g.id;
    },

    setProfile(p) {
      const before = firstDayOf(get().profile);
      let profile = { ...get().profile, ...p, updatedAt: Date.now() };
      if ("training" in p && firstDayOf(profile) !== before) {
        profile = { ...profile, weekPlans: rekeyPlans(profile.weekPlans, firstDayOf(profile)) };
      }
      set({ profile });
      void saveRecord("profile", profile);
      if ("training" in p) {
        setWeekStart(profile.training?.weekStart);
        set({ stats: derive(get().events, Date.now()) });
      }
      if (
        "minutes" in p ||
        "training" in p ||
        "pregnancy" in p ||
        "planSource" in p ||
        "activeGymId" in p ||
        "variability" in p ||
        "goal" in p ||
        "experience" in p
      )
        get().replan();
    },

    saveGym(g) {
      const gyms = get().gyms.map((x) => (x.id === g.id ? { ...g, updatedAt: Date.now() } : x));
      set({ gyms });
      void saveRecord("gyms", gyms);
      get().replan();
    },

    addGym(preset, id) {
      // Named in the lifter's language; they can rename it on Gyms.
      const g = { ...makeGym(preset, get().profile.unit, id), name: t(`gym.kind.${preset}`) };
      const gyms = [...get().gyms, g];
      set({ gyms });
      void saveRecord("gyms", gyms);
      return g.id;
    },

    importGym(kit, placeId, id) {
      const g: Gym = { ...kit, ...(placeId ? { placeId } : {}), id: id ?? crypto.randomUUID(), updatedAt: Date.now() };
      const gyms = [...get().gyms, g];
      set({ gyms });
      void saveRecord("gyms", gyms);
      return g.id;
    },

    removeGym(id) {
      const gyms = get().gyms.filter((g) => g.id !== id);
      set({ gyms });
      void saveRecord("gyms", gyms);
      if (get().profile.activeGymId === id && gyms[0]) get().setProfile({ activeGymId: gyms[0].id });
    },

    replan() {
      const active = gym();
      if (!active) return set({ preview: null });
      // Equipment lifters reported broken or missing at this real gym is left out of the plan (gymExtrasApi.ts).
      const g = withoutBroken(active);
      const { profile, events, callOverride } = get();
      const now = Date.now();
      // Health signals (sleep, HRV, resting HR, breathing rate) move the call for Pro only (AGENTS.md "Health twin").
      const read = readiness(events, profile, now, {
        cycle: !!profile.cycle?.enabled,
        ...(can("healthReadiness") ? healthExternal(events, now, profile) : {}),
      });
      // Pregnancy and after birth (pregnancy.ts), and the easier week after a break or a fresh month (freshStart.ts):
      // never a push day or a challenge.
      const ease = easyWeek(events, profile, now);
      const r =
        bodyMode(profile, now) || ease ? { ...read, call: read.call === "push" ? ("normal" as const) : read.call, challenge: false } : read;
      const call = callOverride ?? r.call;
      // This week's free adaptive workout replaces the free program's day (Melvin, 2026-11-12).
      const trying = get().tryAdaptive && !can("adaptive") && freeAdaptiveLeft(events, now);
      const src = trying ? undefined : profile.planSource;
      // A saved routine replaces today's plan (adaptive or program), where this gym can do it.
      // A season coach program (coachProgramAssign.ts) picks today's day (by weekday, or the next one In order) when no
      // one-day override is on.
      const coachDay =
        !get().routineId && src?.kind === "coachProgram"
          ? (() => {
              const i = coachProgramToday(src, events, now);
              return i === null ? null : (profile.routines?.find((x) => x.id === src.dayIds[i]) ?? null);
            })()
          : null;
      const routine = profile.routines?.find((x) => x.id === get().routineId) ?? scheduledRoutine(get().routineId, now) ?? coachDay;
      // The slider is the whole workout (Melvin, 2026-11-14): the parts that are on take their minutes out of the
      // lifting, so the adaptive plan (and a split program's day) is sized to what's left. A routine runs as written.
      const split = routine ? null : partSplit(profile, g, events, now);
      // With lifting off the plan isn't run; it's kept at the full length for when lifting comes back on.
      const sized = split && split.lift > 0 ? { ...profile, minutes: split.lift } : profile;
      const programDay =
        src?.kind === "program" ? programPlan({ src, gym: g, profile: sized, events, now, call, challenge: r.challenge }) : null;
      const fromProgram = programDay?.program?.fixed ? injuryPass(programDay, events, profile, g, now) : programDay;
      // Off day on a coach season program: no forced lift (rest messaging on Today).
      const coachOff = src?.kind === "coachProgram" && !routine && !trying;
      let plan = coachOff
        ? { ...generate({ gym: g, profile, events, minutes: sized.minutes, now, call, challenge: false }), items: [], estMinutes: 0 }
        : (fromProgram ?? generate({ gym: g, profile, events, minutes: sized.minutes, now, call, challenge: r.challenge }));
      // It isn't a program day, so the program's next day stays next.
      // A coach program's Deload or Peak phase changes that day's sets and weights (routines.ts phaseSets).
      const phase = coachDay && routine === coachDay && src?.kind === "coachProgram" ? coachProgramPhase(src, now).kind : undefined;
      const fromRoutine = routine ? planFromRoutine(plan, routine, events, profile, g, now, phase)?.plan : undefined;
      // A rehab routine from the lifter's physio stays as written: it's meant for the injured area (trainer-mode.md).
      if (fromRoutine)
        plan = routine?.rehab
          ? { ...fromRoutine, program: undefined, rehab: true }
          : { ...injuryPass(fromRoutine, events, profile, g, now), program: undefined };
      // Plateau fixes adjust the adaptive plan only; programs and routines stay as written.
      if (!fromProgram && !fromRoutine) plan = applyFixes(plan, profile.plateauFixes, events, profile, g, now);
      // The easier week (freshStart.ts) eases the adaptive plan and built-in programs; routines and coach programs run as written.
      if (!fromRoutine && !coachOff) plan = freshPass(plan, ease, planSeconds);
      // Warm-up sets off (Settings › Training › Adaptive workouts) holds for programs and routines too.
      const bare = withoutWarmups(plan, profile);
      if (bare !== plan) plan = { ...bare, estMinutes: Math.round(planSeconds(bare.items) / 60) };
      set({
        readiness: r,
        split: fromRoutine || fromProgram?.program?.fixed ? null : split,
        preview: relink({ ...plan, items: applyOrder(plan.items, get().order) }, get().links),
      });
    },

    applyAccess() {
      const { profile, events, ready } = get();
      const g = gym();
      if (!ready || !profile.onboarded || !g) return;
      const src = profile.planSource ?? { kind: "adaptive" as const };
      const free = src.kind === "program" && PROGRAM_BY_ID.get(src.id)?.tier === "free";
      if (!can("adaptive")) {
        // Adaptive plans and splits are Pro: keep what they had, and plan the free classic 5x5 meanwhile.
        // The free program fits the gym (freeProgramFor): the 5×5 with a barbell, dumbbell full body, or bodyweight skills.
        if (!free && src.kind !== "routine" && src.kind !== "coachProgram")
          get().setProfile({ proPlan: src, planSource: pickProgram(freeProgramFor(g), { profile, gym: g, events, now: Date.now() }) });
      } else if (profile.proPlan) {
        // Pro again (a purchase, a restore, a renewal the phone just heard about): back to their own plan.
        get().setProfile({ planSource: profile.proPlan, proPlan: undefined });
      }
    },

    setCall(c) {
      set({ callOverride: c });
      get().replan();
    },

    setTryAdaptive(on) {
      if (get().active) return;
      set({ tryAdaptive: on });
      track("feature", { name: "free_adaptive", detail: on ? "on" : "off" });
      get().replan();
    },

    bonusDay(now = Date.now()) {
      if (can("adaptive")) return null;
      const r = bonusDayCheck(get().events, now);
      track("feature", { name: "bonus_day", detail: r });
      if (r !== "ok") return r;
      commit([bonusDayEvent(now)]);
      if (!get().active && get().profile.planSource?.kind === "program") {
        set({ tryAdaptive: true });
        get().replan();
      }
      return r;
    },

    feel(change) {
      const now = Date.now();
      const was = todayFeel(get().events, now);
      const next: FeelEvent = {
        type: "feel",
        id: uid(),
        at: now,
        energy: change.energy ?? was?.energy ?? 0,
        sore: change.sore ?? was?.sore,
        unwell: change.unwell ?? was?.unwell,
      };
      commit([next]);
      // Only that the check-in was used: how the lifter feels stays out of usage stats.
      track("feature", { name: "feel_checkin" });
      get().replan();
    },

    setMachineSettings(exerciseId, list, gymId) {
      const id = gymId ?? get().active?.plan.gymId ?? get().profile.activeGymId;
      const g = get().gyms.find((x) => x.id === id);
      if (!g) return;
      const next = withSettings(g, exerciseId, list);
      const gyms = get().gyms.map((x) => (x.id === g.id ? { ...next, updatedAt: Date.now() } : x));
      set({ gyms });
      void saveRecord("gyms", gyms);
    },

    fixPlateau(p, kind) {
      const now = Date.now();
      const fixes = (get().profile.plateauFixes ?? []).filter((f) => f.exerciseId !== p.exerciseId || f.until < now - 90 * 86400_000);
      get().setProfile({
        plateauFixes: [...fixes, startFix(p, kind, gym() ?? null, now, activeInjuries(get().events, now), bodyMode(get().profile, now))],
      });
      track("feature", { name: "plateau_fix", detail: kind });
      get().replan();
    },

    setPlan(plan) {
      if (get().active) return;
      if (plan) set({ preview: plan, split: null, againAt: Date.now() });
      else get().replan();
    },

    startDeload() {
      const p = get().profile;
      const now = Date.now();
      get().setProfile({ blockStart: deloadBlockStart(p, now) });
      get().replan();
    },
  };
}
