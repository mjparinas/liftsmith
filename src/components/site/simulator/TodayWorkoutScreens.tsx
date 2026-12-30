"use client";

// Today, Active Workout, Workout Done, Stretching, Widgets and Modal Sheets for the Liftsmith simulator.
import { burst } from "@/components/app/burst";
import { Icon } from "@/components/app/icons";
import { Mascot } from "@/components/app/Mascot";

import { fmtWeight, SIM_EXERCISES, SIM_GYMS, weightValue } from "./data";
import { hl, SimPill, SimPlateBar, SimSwitch } from "./SimPrimitives";
import type { SimState } from "./state";

export interface ScreenProps {
  s: SimState;
  activeTarget: string | null;
  update: (fn: (draft: SimState) => void, targetClicked?: string) => void;
}

export function SimTodayScreen({ s, activeTarget, update }: ScreenProps) {
  const gym = SIM_GYMS[s.gymId];
  const baseIds = s.planIds.map((id) => (s.injuryShoulder && id === "overhead-press" ? "landmine-press" : id));
  const count = s.justOneLift ? 1 : s.minutes <= 25 ? 2 : s.minutes <= 35 ? 4 : baseIds.length;
  const shownIds = baseIds.slice(0, count);

  const callMeta = {
    push: { label: "Today's call: Push", tone: "mint" as const, why: "Sleep 8h 12m · HRV 68 ms (+9%) · Chest & upper back 94%+ fresh." },
    normal: { label: "Today's call: As planned", tone: "cyan" as const, why: "Recovery balanced · Week 3 of 4 Build (target 1–2 RIR)." },
    easy: { label: "Today's call: Go easy", tone: "ember" as const, why: "1 set trimmed per lift & +1 RIR margin so you recover cleanly." },
  }[s.call];

  if (s.doneToday) {
    return (
      <div className="space-y-3 p-3.5" data-testid="sim-done-today">
        <div className="rounded-2xl border border-line bg-surface p-4 text-center">
          <Mascot mood="happy" size={72} />
          <p className="mt-2 text-lg font-extrabold text-ink">Today&apos;s lifting is in the books</p>
          <p className="mt-1 text-xs text-muted">
            Chest &amp; lats are recovering · Next up: Lower Body Build ({s.nextLockedDay ?? "Thursday 17:30"}).
          </p>
          <button
            type="button"
            onClick={() => update((d) => (d.doneToday = false))}
            className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-raised px-4 text-xs font-semibold text-ink hover:bg-raised/80"
          >
            Train again today
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-3.5">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">Week 3 of 4 · Build (1–2 RIR)</p>
          <h3 className="text-xl font-extrabold tracking-tight text-ink">Today</h3>
        </div>
        <div className="flex items-center gap-1.5">
          {!s.keepSimple && (
            <button
              type="button"
              onClick={() =>
                update((d) => {
                  d.screen = "awards";
                  d.subTab = "overview";
                })
              }
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-ember/15 px-2.5 py-1 text-xs font-bold text-ink"
            >
              <Icon name="flame" size={14} /> 14w
            </button>
          )}
          <button
            type="button"
            data-sim-t="today-gym-chip"
            onClick={() =>
              update((d) => {
                d.screen = "gyms";
                d.subTab = "equipment";
              }, "today-gym-chip")
            }
            className={`inline-flex min-h-9 items-center gap-1 rounded-full bg-raised px-2.5 py-1 text-xs font-semibold text-ink hover:bg-raised/80 ${hl(activeTarget, "today-gym-chip")}`}
          >
            <Icon name="gym" size={13} /> {gym.name}
          </button>
          <button
            type="button"
            aria-label="Open Settings"
            onClick={() =>
              update((d) => {
                d.screen = "settings";
                d.settingsSection = "all";
              })
            }
            className="inline-flex size-9 items-center justify-center rounded-full bg-raised text-ink hover:bg-raised/80"
          >
            <Icon name="settings" size={15} />
          </button>
        </div>
      </div>

      {/* Special banners */}
      {s.freshStartBanner && (
        <div className="rounded-2xl border border-line bg-surface p-3">
          <p className="text-xs font-bold text-cyan">Clean slate · Welcome back</p>
          <p className="mt-0.5 text-xs text-muted">
            First week back after 12 quiet days: 1 fewer set per exercise and 2+ reps in reserve so soreness stays low.
          </p>
        </div>
      )}
      {s.coachAssignedBanner && (
        <div className="rounded-2xl border border-line bg-surface p-3">
          <p className="text-xs font-bold text-violet">From Coach Jordan · Upper Build Day 2</p>
          <p className="mt-0.5 text-xs text-muted">Runs in order · Up next after today: Day 3 Lower Hinge.</p>
        </div>
      )}
      {s.injuryShoulder && (
        <div className="rounded-2xl border border-line bg-surface p-3">
          <p className="text-xs font-bold text-ember">Left shoulder protected</p>
          <p className="mt-0.5 text-xs text-muted">Overhead pressing swapped for Single-Arm Landmine Press; rows kept pain-free.</p>
        </div>
      )}

      {/* Today's call card */}
      <div className="rounded-2xl border border-line bg-surface p-3">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            data-sim-t="today-call"
            onClick={() => update((d) => (d.sheet = "whyCall"), "today-call")}
            className={`text-left ${hl(activeTarget, "today-call")} rounded-xl p-1 -m-1`}
          >
            <SimPill tone={callMeta.tone} icon="bolt">
              {callMeta.label} ›
            </SimPill>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">{callMeta.why}</p>
          </button>
          <button
            type="button"
            onClick={() => update((d) => (d.sheet = "coachAi"))}
            className="shrink-0 rounded-xl bg-raised px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-raised/80"
          >
            Ask Coach
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="How do you feel?">
          {(
            [
              ["great", "Great", "push"],
              ["okay", "Okay", "normal"],
              ["low", "Low energy", "easy"],
              ["sore", "Sore", "easy"],
            ] as const
          ).map(([id, label, nextCall]) => (
            <button
              key={id}
              type="button"
              aria-pressed={s.feel === id}
              onClick={() =>
                update((d) => {
                  d.feel = id;
                  d.call = nextCall;
                })
              }
              className={`min-h-8 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                s.feel === id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Time, Split, Just 1 lift & Parts */}
      <div className="rounded-2xl border border-line bg-surface p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-ink">
            Time: <strong className="num">{s.justOneLift ? 10 : s.minutes} min</strong> · {shownIds.length}{" "}
            {shownIds.length === 1 ? "lift" : "lifts"}
          </span>
          <div className="flex gap-1" role="group" aria-label="Workout minutes">
            {[25, 35, 50, 70].map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={!s.justOneLift && s.minutes === m}
                onClick={() =>
                  update((d) => {
                    d.justOneLift = false;
                    d.minutes = m;
                  })
                }
                className={`num min-h-8 rounded-lg px-2 text-xs font-semibold ${
                  !s.justOneLift && s.minutes === m ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={s.justOneLift}
            onClick={() => update((d) => (d.justOneLift = !d.justOneLift))}
            className={`min-h-8 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              s.justOneLift ? "bg-accent text-accent-ink" : "bg-raised text-ink"
            }`}
          >
            Just 1 lift (10m)
          </button>
          <button
            type="button"
            onClick={() => update((d) => (d.sheet = "planWeek"))}
            className="min-h-8 rounded-lg bg-raised px-2.5 py-1 text-xs font-semibold text-ink hover:bg-raised/80"
          >
            Plan week ({s.weekDays.length}d)
          </button>
          <button
            type="button"
            data-sim-t="open-programs"
            onClick={() =>
              update((d) => {
                d.screen = "programs";
                d.subTab = "plans";
              }, "open-programs")
            }
            className={`min-h-8 rounded-lg bg-raised px-2.5 py-1 text-xs font-semibold text-ink hover:bg-raised/80 ${hl(activeTarget, "open-programs")}`}
          >
            Programs &amp; Routines ›
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2" data-testid="sim-today-parts">
          <SimSwitch label="Warm-up (6m)" checked={s.warmupPartOn} onToggle={() => update((d) => (d.warmupPartOn = !d.warmupPartOn))} />
          <SimSwitch
            label="Cool-down (5m)"
            checked={s.cooldownPartOn}
            onToggle={() => update((d) => (d.cooldownPartOn = !d.cooldownPartOn))}
          />
        </div>
      </div>

      {/* Planned exercises */}
      <div className="space-y-3">
        {s.warmupPartOn && (
          <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-3">
            <div>
              <p className="text-xs font-bold text-cyan">Part 1 · Dynamic Warm-Up (6 min)</p>
              <p className="text-xs text-muted">Band pull-aparts, thoracic rotations &amp; scapular push-ups.</p>
            </div>
            <button
              type="button"
              onClick={() => update((d) => (d.screen = "stretch"))}
              className="shrink-0 rounded-xl bg-raised px-2.5 py-1.5 text-xs font-semibold text-ink"
            >
              Preview ›
            </button>
          </div>
        )}

        {shownIds.map((id, idx) => {
          const ex = SIM_EXERCISES[id] ?? SIM_EXERCISES["bench-press"]!;
          const pairedA1 = s.autoSupersets && id === "bench-press" && shownIds.includes("barbell-row");
          const pairedA2 = s.autoSupersets && id === "barbell-row" && shownIds.includes("bench-press");
          const setsCount = s.call === "easy" ? Math.max(2, ex.sets - 1) : ex.sets;
          const starred = s.starredIds.includes(ex.id);
          return (
            <div key={ex.id} className="rounded-2xl border border-line bg-surface p-3">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ex.still} alt="" width={52} height={52} className="size-13 shrink-0 rounded-xl bg-raised object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-accent">
                      {pairedA1 ? "Superset A1 · " : pairedA2 ? "Superset A2 · " : `#${idx + 1} · `}
                      {setsCount} × {ex.timedSeconds ? `${ex.timedSeconds} s` : ex.reps} · {fmtWeight(ex, s.unit)}
                    </span>
                    <button
                      type="button"
                      aria-label={starred ? `Unstar ${ex.name}` : `Star ${ex.name} as favourite`}
                      onClick={() =>
                        update((d) => {
                          d.starredIds = starred ? d.starredIds.filter((x) => x !== ex.id) : [...d.starredIds, ex.id];
                          d.toast = starred ? `${ex.name} unstarred` : `${ex.name} starred — picked more often`;
                        })
                      }
                      className={`rounded-lg px-1.5 py-0.5 text-xs font-bold ${starred ? "text-gold" : "text-faint hover:text-ink"}`}
                    >
                      {starred ? "★" : "☆"}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      update((d) => {
                        d.exIndex = idx;
                        d.sheet = "swap";
                      })
                    }
                    className="w-full text-left"
                  >
                    <p className="truncate text-sm font-bold text-ink">{ex.name}</p>
                    <p className="mt-1 text-xs leading-snug text-muted">{ex.why}</p>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {s.cooldownPartOn && (
          <div className="rounded-2xl border border-line bg-surface p-3">
            <p className="text-xs font-bold text-violet">Part 3 · Post-Lift Stretch (5 min)</p>
            <p className="text-xs text-muted">Doorway pec stretch &amp; lat hang · 5 s get-ready timer, screen stays awake.</p>
          </div>
        )}
      </div>

      {/* Start workout CTA */}
      <button
        type="button"
        data-sim-t="start-workout"
        onClick={() =>
          update((d) => {
            d.screen = "workout";
            d.exIndex = 0;
            d.setIndex = 1;
            d.workoutPhase = "set";
          }, "start-workout")
        }
        className={`btn-primary press flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold ${hl(activeTarget, "start-workout")}`}
      >
        <Icon name="play" size={16} />
        Start workout ({shownIds.length} {shownIds.length === 1 ? "lift" : "lifts"})
      </button>
    </div>
  );
}

export function SimWorkoutScreen({ s, activeTarget, update }: ScreenProps) {
  const baseIds = s.planIds.map((id) => (s.injuryShoulder && id === "overhead-press" ? "landmine-press" : id));
  const exId = baseIds[s.exIndex % baseIds.length] ?? "bench-press";
  const ex = SIM_EXERCISES[exId] ?? SIM_EXERCISES["bench-press"]!;
  const baseLoad = weightValue(ex, s.unit, s.weightDelta);
  const effectiveLoad = s.setType === "warmup" ? Math.round(baseLoad * 0.6) : s.setType === "drop" ? Math.round(baseLoad * 0.8) : baseLoad;
  const reps = Math.max(1, ex.reps + s.repsDelta);
  const totalSets = ex.sets;

  const controls = (
    <div className="grid grid-cols-2 gap-2">
      <div className="flex items-center justify-between rounded-xl bg-raised p-1.5">
        <button
          type="button"
          aria-label="Decrease weight"
          onClick={() => update((d) => d.weightDelta--)}
          className="inline-flex size-9 items-center justify-center rounded-lg bg-surface text-base font-bold text-ink"
        >
          −
        </button>
        <span className="num text-xs font-bold text-ink">{ex.timedSeconds ? `${effectiveLoad} s` : `${effectiveLoad} ${s.unit}`}</span>
        <button
          type="button"
          aria-label="Increase weight"
          data-sim-t="bump-weight-up"
          onClick={() => update((d) => d.weightDelta++, "bump-weight-up")}
          className={`inline-flex size-9 items-center justify-center rounded-lg bg-surface text-base font-bold text-ink ${hl(activeTarget, "bump-weight-up")}`}
        >
          +
        </button>
      </div>
      <div className="flex items-center justify-between rounded-xl bg-raised p-1.5">
        <button
          type="button"
          aria-label="Decrease reps"
          onClick={() => update((d) => d.repsDelta--)}
          className="inline-flex size-9 items-center justify-center rounded-lg bg-surface text-base font-bold text-ink"
        >
          −
        </button>
        <span className="num text-xs font-bold text-ink">{ex.timedSeconds ? "Hold" : `${reps} reps`}</span>
        <button
          type="button"
          aria-label="Increase reps"
          onClick={() => update((d) => d.repsDelta++)}
          className="inline-flex size-9 items-center justify-center rounded-lg bg-surface text-base font-bold text-ink"
        >
          +
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-3 p-3.5">
      {/* Top workout bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => update((d) => (d.screen = "today"))}
          className="inline-flex min-h-9 items-center gap-1 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
        >
          ‹ Today
        </button>
        <div className="flex items-center gap-1.5">
          <span className="num inline-flex items-center gap-1 rounded-full bg-raised px-2.5 py-1 text-xs font-bold text-ink">
            <span aria-hidden className="text-bad">
              ♥
            </span>{" "}
            {s.heartRate} bpm · Z3
          </span>
          <button
            type="button"
            data-sim-t="open-lockscreen"
            onClick={() => update((d) => (d.sheet = "lockscreen"), "open-lockscreen")}
            className={`min-h-9 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink ${hl(activeTarget, "open-lockscreen")}`}
          >
            Lock screen
          </button>
          <button
            type="button"
            data-sim-t="finish-workout"
            onClick={() =>
              update((d) => {
                d.screen = "done";
                d.prMoment = true;
              }, "finish-workout")
            }
            className={`min-h-9 rounded-xl bg-mint/20 px-2.5 text-xs font-bold text-ink ${hl(activeTarget, "finish-workout")}`}
          >
            Finish
          </button>
        </div>
      </div>

      {/* Exercise picker strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="Workout exercises">
        {baseIds.slice(0, 5).map((id, i) => {
          const item = SIM_EXERCISES[id] ?? SIM_EXERCISES["bench-press"]!;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={s.exIndex === i}
              onClick={() =>
                update((d) => {
                  d.exIndex = i;
                  d.setIndex = 1;
                  d.weightDelta = 0;
                  d.repsDelta = 0;
                  d.workoutPhase = item.timedSeconds ? "hold" : "set";
                })
              }
              className={`min-h-8 shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                s.exIndex === i ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
              }`}
            >
              {i + 1}. {item.name.split(" ").slice(-2).join(" ")}
            </button>
          );
        })}
      </div>

      {/* Set card */}
      <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-bold tracking-wider text-cyan uppercase">
              Set {s.setIndex} of {totalSets} ·{" "}
              {s.setType === "drop"
                ? "Drop set (−20%)"
                : s.setType === "warmup"
                  ? "Warm-up"
                  : s.setType === "restPause"
                    ? "Rest-pause"
                    : "Working set"}
            </p>
            <h3 className="text-base font-extrabold text-ink">{ex.name}</h3>
          </div>
          <button
            type="button"
            onClick={() => update((d) => (d.sheet = "swap"))}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-raised px-2.5 text-xs font-semibold text-ink"
          >
            <Icon name="swap" size={13} /> Swap
          </button>
        </div>

        {/* Big numbers display */}
        <p className={`num font-extrabold tracking-tight text-ink ${s.bigNumbers ? "text-4xl py-2" : "text-3xl"}`}>
          {ex.timedSeconds ? (
            <>
              {s.holdLeft}
              <span className="text-lg text-muted"> s hold</span>
            </>
          ) : (
            <>
              {effectiveLoad === 0 ? "BW" : effectiveLoad}
              {effectiveLoad > 0 && (
                <span className="text-base text-muted">
                  {" "}
                  {s.unit}
                  {ex.eachSide ? "/hand" : ""}
                </span>
              )}
              <span className="px-2 text-muted">×</span>
              {reps}
            </>
          )}
        </p>

        <p className="text-xs leading-snug text-muted">{s.midAdjustedNote ?? ex.why}</p>

        {s.labTempoOn && (
          <div className="rounded-xl bg-violet/15 px-3 py-1.5 text-xs font-semibold text-ink">
            Tempo Coach active: <strong className="num">3 s</strong> down · <strong className="num">1 s</strong> pause ·{" "}
            <strong className="num">1 s</strong> drive
          </div>
        )}

        {/* Set type selector */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Set type">
          {(
            [
              ["working", "Working"],
              ["warmup", "Warm-up"],
              ["drop", "Drop set"],
              ["restPause", "Rest-pause"],
            ] as const
          ).map(([kind, label]) => (
            <button
              key={kind}
              type="button"
              data-sim-t={kind === "drop" ? "set-type-drop" : undefined}
              aria-pressed={s.setType === kind}
              onClick={() => update((d) => (d.setType = kind), kind === "drop" ? "set-type-drop" : undefined)}
              className={`min-h-8 rounded-lg px-2.5 text-xs font-semibold ${
                s.setType === kind ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
              } ${kind === "drop" ? hl(activeTarget, "set-type-drop") : ""}`}
            >
              {label}
            </button>
          ))}
        </div>

        {s.oneHand === "off" && controls}

        {/* Barbell plate math when applicable */}
        {ex.barbell && effectiveLoad >= (s.unit === "kg" ? 20 : 45) && (
          <SimPlateBar total={effectiveLoad} unit={s.unit} gymId={s.gymId} oneEnd={ex.oneEnd} finish={s.plateFinish} />
        )}

        {/* 3D Demo & Camera Lab row */}
        {!s.bigNumbers && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-sim-t="open-demo"
              onClick={() => update((d) => (d.sheet = "demo"), "open-demo")}
              className={`flex items-center gap-2 rounded-xl bg-raised p-2 text-left hover:bg-raised/80 ${hl(activeTarget, "open-demo")}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ex.still} alt="" width={36} height={36} className="size-9 rounded-lg object-cover" />
              <span className="min-w-0">
                <span className="block text-xs font-bold text-ink">3D How to ›</span>
                <span className="block truncate text-xs text-muted">Cues &amp; fixes</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => update((d) => (d.sheet = "cameraLab"))}
              className="flex items-center gap-2 rounded-xl bg-raised p-2 text-left hover:bg-raised/80"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-ember/15 text-ink">
                <Icon name="camera" size={16} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-ink">Camera Lab</span>
                <span className="block truncate text-xs text-muted">Reps &amp; m/s</span>
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Rest or Effort rating card */}
      {s.workoutPhase === "rest" ? (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted">
                {s.hrRestAuto ? "HR recovery rest (ready < 118 bpm)" : "Rest timer · Lock screen synced"}
              </p>
              <p className="num text-2xl font-extrabold text-cyan" role="timer">
                {Math.floor(s.restLeft / 60)}:{String(s.restLeft % 60).padStart(2, "0")}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => update((d) => (d.restLeft += 30))}
                className="min-h-9 rounded-xl bg-raised px-3 text-xs font-bold text-ink"
              >
                +30 s
              </button>
              <button
                type="button"
                onClick={() => update((d) => (d.breathingOpen = !d.breathingOpen))}
                className="min-h-9 rounded-xl bg-raised px-3 text-xs font-semibold text-ink"
              >
                Breathe
              </button>
              <button
                type="button"
                onClick={() => update((d) => (d.workoutPhase = "set"))}
                className="min-h-9 rounded-xl bg-accent px-3 text-xs font-bold text-accent-ink"
              >
                Ready
              </button>
            </div>
          </div>
          {s.breathingOpen && (
            <p className="rounded-xl bg-cyan/15 px-3 py-2 text-xs text-ink">
              Box breathing: Inhale 4 s · Hold 4 s · Exhale 4 s · Hold 4 s — lowers heart rate between heavy sets.
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-3">
          <p className="text-xs font-semibold text-muted">How did that set feel? (Adapts next set live)</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {(
              [
                [3, "3+ RIR · Easy", 1, "Added +2.5 kg (+5 lb) after 3+ RIR so you hit your build target."],
                [2, "1–2 RIR · Right on", 0, "Stayed right on target (1–2 RIR) — keeping planned weight."],
                [0, "0 RIR · Max", -1, "Stepped −2.5 kg (−5 lb) lighter after 0 RIR so you hit all reps cleanly."],
              ] as const
            ).map(([rir, label, delta, note]) => (
              <button
                key={rir}
                type="button"
                data-sim-t={rir === 0 ? "rate-effort-hard" : undefined}
                aria-pressed={s.effortRir === rir}
                onClick={() =>
                  update(
                    (d) => {
                      d.effortRir = rir;
                      d.weightDelta = delta;
                      d.midAdjustedNote = note;
                    },
                    rir === 0 ? "rate-effort-hard" : undefined,
                  )
                }
                className={`min-h-8 rounded-lg px-2.5 text-xs font-semibold ${
                  s.effortRir === rir ? "bg-accent text-accent-ink" : "bg-raised text-ink"
                } ${rir === 0 ? hl(activeTarget, "rate-effort-hard") : ""}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Music / Sonos bar */}
      {!s.bigNumbers && (
        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink">
              {s.sonosConnected ? "Sonos · Gym Era 300 (Set boost +15%)" : "Now Playing · Iron Pulse"}
            </p>
            <p className="text-xs text-muted">
              {s.musicPlaying ? "Playing" : "Paused"} · Voice coach: {s.voiceAmy ? "Amy" : "Standard"}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={s.musicPlaying ? "Pause music" : "Play music"}
              onClick={() => update((d) => (d.musicPlaying = !d.musicPlaying))}
              className="inline-flex size-8 items-center justify-center rounded-lg bg-raised text-ink"
            >
              <Icon name={s.musicPlaying ? "pause" : "play"} size={14} />
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={() => update((d) => (d.toast = "Skipped to next track"))}
              className="inline-flex size-8 items-center justify-center rounded-lg bg-raised text-ink"
            >
              <Icon name="skipNext" size={14} />
            </button>
          </div>
        </div>
      )}

      {/* One-handed dock + Log Set */}
      <div className="space-y-2" role="group" aria-label={s.oneHand !== "off" ? "Adjust this set" : undefined}>
        {s.oneHand !== "off" && controls}
        <button
          type="button"
          data-sim-t="log-set"
          onClick={(e) => {
            if (!s.leanMode) burst(e.currentTarget, { check: true });
            update((d) => {
              if (d.setIndex >= totalSets) {
                d.setIndex = 1;
                d.exIndex = (d.exIndex + 1) % baseIds.length;
                d.toast = "Exercise complete — moved to next lift!";
              } else {
                d.setIndex++;
                d.workoutPhase = "rest";
                d.restLeft = 90;
                d.heartRate = 138;
              }
            }, "log-set");
          }}
          className={`btn-primary press flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-bold ${hl(activeTarget, "log-set")}`}
        >
          <Icon name="check" size={18} />
          {ex.timedSeconds
            ? `Log ${s.holdLeft} s hold`
            : `Log Set ${s.setIndex} (${effectiveLoad === 0 ? "BW" : `${effectiveLoad} ${s.unit}`} × ${reps})`}
        </button>
      </div>
    </div>
  );
}

export function SimDoneScreen({ s, update }: ScreenProps) {
  return (
    <div className="space-y-3 p-3.5 text-center">
      <div className="rounded-2xl border border-line bg-surface p-4">
        <Mascot mood="cheer" size={76} />
        <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-gold/20 px-3 py-0.5 text-xs font-bold text-ink">
          ★ New estimated 1RM · Bench Press {s.unit === "kg" ? "106.5 kg" : "235 lb"}
        </p>
        <h3 className="mt-2 text-xl font-extrabold text-ink">Workout complete!</h3>
        <p className="mt-1 text-xs text-muted">
          16 sets · {s.unit === "kg" ? "5,840 kg" : "12,870 lb"} (about 3 family cars) · Next bench session:{" "}
          <strong className="text-ink">{s.unit === "kg" ? "85 kg" : "190 lb"} × 8</strong> (hit all target reps with 2 RIR).
        </p>

        {!s.keepSimple && (
          <div className="mt-3">
            <button
              type="button"
              onClick={(e) => {
                if (!s.leanMode) burst(e.currentTarget, { count: 20, reach: 90 });
                update((d) => {
                  d.crateOpened = true;
                  d.plateFinish = "ember";
                });
              }}
              className="w-full rounded-xl bg-violet/20 px-4 py-2.5 text-xs font-bold text-ink hover:bg-violet/30"
            >
              {s.crateOpened ? "✓ Unboxed Epic Ember Plate Finish (+180 XP)" : "🎁 You earned a crate — tap to open"}
            </button>
          </div>
        )}
      </div>

      {/* Lock in next workout habit hook */}
      <div className="rounded-2xl border border-line bg-surface p-3 text-left">
        <p className="text-xs font-bold text-ink">Lock in your next workout</p>
        <p className="text-xs text-muted">We&apos;ll remind you 30 min before with Lower Body Build ready to go.</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["Thu 17:30", "Fri 17:30", "Sat 10:00"].map((slot) => (
            <button
              key={slot}
              type="button"
              aria-pressed={s.nextLockedDay === slot}
              onClick={() =>
                update((d) => {
                  d.nextLockedDay = slot;
                  d.toast = `Locked in ${slot} at ${SIM_GYMS[d.gymId].name}`;
                })
              }
              className={`min-h-8 rounded-lg px-2.5 text-xs font-semibold ${
                s.nextLockedDay === slot ? "bg-accent text-accent-ink" : "bg-raised text-ink"
              }`}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => update((d) => (d.sheet = "shareCard"))}
          className="min-h-11 rounded-xl bg-raised px-3 text-xs font-bold text-ink"
        >
          Share card
        </button>
        <button
          type="button"
          onClick={() =>
            update((d) => {
              d.doneToday = true;
              d.screen = "today";
            })
          }
          className="btn-primary min-h-11 rounded-xl px-3 text-xs font-bold"
        >
          Done
        </button>
      </div>
    </div>
  );
}

export function SimStretchAndWidgets({ s, update }: ScreenProps) {
  if (s.screen === "stretch") {
    return (
      <div className="space-y-3 p-3.5" data-testid="sim-stretch">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => update((d) => (d.screen = "today"))}
            className="min-h-9 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
          >
            ‹ Today
          </button>
          <SimPill tone="cyan">Screen stays awake</SimPill>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4 text-center space-y-2">
          <p className="text-xs font-bold text-violet uppercase">Get ready · 5 s transition</p>
          <h3 className="text-lg font-extrabold text-ink">1 / 4 · Doorway Chest &amp; Shoulder Opener</h3>
          <p className="num text-3xl font-extrabold text-cyan">0:30 / side</p>
          <p className="text-xs text-muted">Forearm on frame at 90°, step gently through until chest opens without pinching.</p>
          <div className="pt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => update((d) => (d.toast = "Started stretch timer (screen wake-lock active)"))}
              className="btn-primary min-h-10 rounded-xl px-4 text-xs font-bold"
            >
              Start now
            </button>
            <button
              type="button"
              onClick={() => update((d) => (d.screen = "today"))}
              className="min-h-10 rounded-xl bg-raised px-4 text-xs font-semibold text-ink"
            >
              Finish routine
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Home-screen widgets & system shortcuts
  return (
    <div className="space-y-3 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-ink">Home Widgets &amp; Shortcuts</h3>
        <button
          type="button"
          onClick={() => update((d) => (d.screen = "today"))}
          className="min-h-8 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
        >
          Open app ›
        </button>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-3.5">
        <p className="text-xs font-bold text-mint uppercase">Today&apos;s Call Widget (4×2)</p>
        <p className="mt-1 text-sm font-extrabold text-ink">Push · Upper Push &amp; Pull (50 min)</p>
        <p className="text-xs text-muted">Bench Press 82.5 kg · Barbell Row 75 kg · +4 lifts</p>
        <button
          type="button"
          onClick={() =>
            update((d) => {
              d.screen = "workout";
              d.exIndex = 0;
            })
          }
          className="btn-primary mt-2.5 min-h-9 rounded-xl px-3.5 text-xs font-bold"
        >
          Start from widget
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-surface p-3">
          <p className="text-xs font-bold text-ember">Streak Widget</p>
          <p className="num mt-1 text-xl font-extrabold text-ink">14 weeks</p>
          <p className="text-xs text-muted">3 / 4 sessions done</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-3">
          <p className="text-xs font-bold text-cyan">Siri &amp; Quick Tile</p>
          <p className="mt-1 text-xs text-muted">&ldquo;Hey Siri, start my Liftsmith workout&rdquo; &amp; Android Quick Settings tile.</p>
        </div>
      </div>
    </div>
  );
}

export function SimModalSheet({ s, activeTarget, update }: ScreenProps) {
  if (!s.sheet) return null;
  const close = () => update((d) => (d.sheet = null), "sheet-close");
  const ex = SIM_EXERCISES[s.planIds[s.exIndex] ?? "bench-press"] ?? SIM_EXERCISES["bench-press"]!;

  return (
    <div className="absolute inset-0 z-30 flex items-end bg-black/65 p-2.5 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Practice sheet"
        className="max-h-[86%] w-full overflow-y-auto rounded-2xl border border-line bg-surface p-3.5 shadow-2xl space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-extrabold text-ink">
            {s.sheet === "whyCall" && "Why Today says Push"}
            {s.sheet === "demo" && `${ex.name} · 3D How-to`}
            {s.sheet === "swap" && "Swap exercise (Ironworks equipment)"}
            {s.sheet === "lockscreen" && "Lock-screen Live Update & Live Activity"}
            {s.sheet === "planWeek" && "Plan my week"}
            {s.sheet === "coachAi" && "Liftsmith Coach"}
            {s.sheet === "shareCard" && "Share card (carries your invite)"}
            {s.sheet === "fitnessTest" && "Dead Hang Fitness Test"}
            {s.sheet === "printPlan" && "One-Page Printable Routine (PDF)"}
            {s.sheet === "cameraLab" && "Labs · On-Device Camera Rep & Speed"}
            {s.sheet === "whatsNew" && "What's new in Liftsmith"}
          </p>
          <button
            type="button"
            aria-label="Close sheet"
            data-sim-t="sheet-close"
            onClick={close}
            className={`inline-flex size-9 items-center justify-center rounded-xl bg-raised text-sm font-bold text-ink ${hl(activeTarget, "sheet-close")}`}
          >
            ✕
          </button>
        </div>

        {s.sheet === "whyCall" && (
          <div className="space-y-2 text-xs text-muted">
            <p className="text-ink font-semibold">Readiness score: 88 / 100 (Push)</p>
            <ul className="space-y-1">
              <li>
                • Sleep: <strong className="text-ink">8h 12m</strong> (+26 min above your 30-day baseline)
              </li>
              <li>
                • HRV: <strong className="text-ink">68 ms</strong> (Oura &amp; Apple Health / Health Connect synced)
              </li>
              <li>
                • Resting HR: <strong className="text-ink">51 bpm</strong> · Chest 96% fresh, Lats 91% fresh
              </li>
              <li>• Block: Week 3 of 4 Build · Adding +2.5 kg (+5 lb) where last week finished with 2+ RIR.</li>
            </ul>
          </div>
        )}

        {s.sheet === "demo" && (
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-3 rounded-xl bg-raised p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ex.still} alt="" width={72} height={72} className="size-18 rounded-xl object-cover" />
              <div>
                <p className="font-bold text-ink">3D Figure · Always plays smoothly (drag to rotate 360°)</p>
                <p className="mt-0.5 text-muted">
                  Primary: {ex.primary.join(", ")} · Equipment: {ex.equipment}
                </p>
              </div>
            </div>
            <div>
              <p className="font-bold text-ink">Form cues</p>
              <ul className="mt-1 space-y-1 text-muted">
                {ex.cues.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-bold text-ember">Common mistakes &amp; fixes</p>
              {ex.mistakes.map((m) => (
                <p key={m.title} className="mt-1 text-muted">
                  <strong className="text-ink">{m.title}:</strong> {m.fix}
                </p>
              ))}
            </div>
          </div>
        )}

        {s.sheet === "swap" && (
          <div className="space-y-2">
            <SimSwitch
              label="Don't suggest this exercise again"
              checked={s.excludeOnSwap}
              onToggle={() => update((d) => (d.excludeOnSwap = !d.excludeOnSwap))}
            />
            {["db-bench-press", "incline-db-press", "landmine-press"].map((altId) => {
              const alt = SIM_EXERCISES[altId]!;
              return (
                <button
                  key={altId}
                  type="button"
                  onClick={() =>
                    update((d) => {
                      d.planIds[d.exIndex] = altId;
                      d.sheet = null;
                      d.toast = d.excludeOnSwap
                        ? `Swapped to ${alt.name} · ${ex.name} excluded`
                        : `Swapped to ${alt.name} (${fmtWeight(alt, d.unit)})`;
                      d.excludeOnSwap = false;
                    })
                  }
                  className="flex w-full items-center justify-between rounded-xl bg-raised p-2.5 text-left hover:bg-raised/80"
                >
                  <span>
                    <span className="block text-xs font-bold text-ink">{alt.name}</span>
                    <span className="block text-xs text-muted">{alt.why}</span>
                  </span>
                  <span className="num text-xs font-bold text-accent">{fmtWeight(alt, s.unit)}</span>
                </button>
              );
            })}
          </div>
        )}

        {s.sheet === "lockscreen" && (
          <div className="space-y-2.5">
            <div className="rounded-xl bg-bg p-3 border border-line space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-cyan">Liftsmith · Live Update (Now Bar / Dynamic Island)</span>
                <span className="num font-bold text-ink">♥ {s.heartRate} bpm</span>
              </div>
              <p className="num text-xl font-extrabold text-ink">
                Rest {Math.floor(s.restLeft / 60)}:{String(s.restLeft % 60).padStart(2, "0")} · Next: Set {s.setIndex} (
                {fmtWeight(ex, s.unit)} × {ex.reps})
              </p>
              <p className="text-xs text-muted">Plates/side: 25 + 5 + 1.25 · 10 s heads-up gentle buzz enabled</p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    update((d) => {
                      d.setIndex = Math.min(ex.sets, d.setIndex + 1);
                      d.toast = "Logged set from lock screen (queued while app asleep)";
                    })
                  }
                  className="btn-primary min-h-9 rounded-xl text-xs font-bold"
                >
                  Log set (app closed)
                </button>
                <button
                  type="button"
                  onClick={() => update((d) => (d.restLeft += 30))}
                  className="min-h-9 rounded-xl bg-raised text-xs font-bold text-ink"
                >
                  +30 s
                </button>
              </div>
            </div>
          </div>
        )}

        {s.sheet === "planWeek" && (
          <div className="space-y-2 text-xs">
            <p className="text-muted">Tap days to schedule reminders quoting your exact plan and gym:</p>
            <div className="flex flex-wrap gap-1.5">
              {["Mon 17:30", "Tue 17:30", "Wed 17:30", "Thu 17:30", "Fri 17:00", "Sat 10:00"].map((d) => {
                const on = s.weekDays.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      update((st) => {
                        st.weekDays = on ? st.weekDays.filter((x) => x !== d) : [...st.weekDays, d];
                      })
                    }
                    className={`min-h-8 rounded-lg px-2.5 font-semibold ${on ? "bg-accent text-accent-ink" : "bg-raised text-ink"}`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {s.sheet === "coachAi" && (
          <div className="space-y-2 text-xs">
            <div className="rounded-xl bg-raised p-2.5">
              <p className="font-bold text-ink">You: &ldquo;Why did bench go up 2.5 kg today?&rdquo;</p>
              <p className="mt-1 text-muted">
                Liftsmith Coach: You hit 8, 8, 8 at 80 kg last Thursday with 2 RIR, slept 8h 12m last night and your chest is 96% fresh in
                Week 3 Build.
              </p>
            </div>
          </div>
        )}

        {s.sheet === "shareCard" && (
          <div className="rounded-xl bg-[#080b10] p-3.5 text-[#eef2f7] border border-[#232d3a] space-y-1.5">
            <p className="text-xs font-bold text-[#5cc8ff]">LIFTSMITH · PERSONAL BEST</p>
            <p className="text-lg font-extrabold">Barbell Bench Press · {s.unit === "kg" ? "106.5 kg" : "235 lb"} e1RM</p>
            <p className="text-xs text-[#94a1b2]">14-week streak · Ironworks Downtown</p>
            <p className="pt-1 font-mono text-xs text-[#34d399]">www.getliftsmith.com/invite/SAM2026</p>
          </div>
        )}

        {s.sheet === "fitnessTest" && (
          <div className="space-y-2 text-xs">
            <p className="font-bold text-ink">Dead Hang (Grip &amp; Shoulder Endurance)</p>
            <p className="text-muted">
              Your best: <strong className="num text-mint">78 seconds</strong> · Typical range for age 35–39: 45–75 s (Above average).
            </p>
            <div className="h-3 w-full rounded-full bg-raised overflow-hidden">
              <div className="h-full w-4/5 bg-mint rounded-full" />
            </div>
          </div>
        )}

        {s.sheet === "printPlan" && (
          <div className="rounded-xl bg-white p-3 text-[#0e1621] space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-[#d3dae3] pb-1.5">
              <strong>{s.routineDraft.name} · 1-Page Clipboard PDF</strong>
              <span className="font-mono">QR: getliftsmith.com</span>
            </div>
            <p>A1. Barbell Bench Press — 4 × 8 @ {s.unit === "kg" ? "82.5 kg" : "185 lb"} | [ ] [ ] [ ] [ ]</p>
            <p>A2. Barbell Bent-Over Row — 4 × 8 @ {s.unit === "kg" ? "75 kg" : "165 lb"} | [ ] [ ] [ ] [ ]</p>
            <p>3. Incline Dumbbell Press — 3 × 10 @ {s.unit === "kg" ? "28 kg" : "60 lb"} | [ ] [ ] [ ] [ ]</p>
          </div>
        )}

        {s.sheet === "cameraLab" && (
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-3 rounded-xl bg-raised p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ex.still} alt="" width={64} height={64} className="size-16 rounded-xl object-cover" />
              <div className="space-y-1">
                <p className="num text-base font-extrabold text-ink">
                  Reps: {s.labCameraReps} / 8 · <span className="text-mint">{s.labBarSpeed.toFixed(2)} m/s</span>
                </p>
                <p className="text-muted">
                  Warm-up speed max today: <strong className="text-ink">106.5 kg</strong> · Bar path: straight (+1.2 cm drift)
                </p>
                <p className="text-cyan">Form check: Good elbow tuck (52°), full lockout</p>
              </div>
            </div>
            <button
              type="button"
              data-sim-t="camera-sim-rep"
              onClick={() =>
                update((d) => {
                  d.labCameraReps++;
                  d.labBarSpeed = Math.max(0.34, Number((d.labBarSpeed - 0.05).toFixed(2)));
                }, "camera-sim-rep")
              }
              className={`btn-primary min-h-10 w-full rounded-xl font-bold ${hl(activeTarget, "camera-sim-rep")}`}
            >
              +1 Tracked rep (on-device MediaPipe)
            </button>
          </div>
        )}

        {s.sheet === "whatsNew" && (
          <div className="space-y-1.5 text-xs text-muted">
            <p className="font-bold text-ink">Sample release notes</p>
            <p>
              • <strong className="text-mint">New:</strong> Sets adapt mid-workout from how previous sets felt, with a short why.
            </p>
            <p>
              • <strong className="text-cyan">New:</strong> Official Plans library (~200 filterable workouts &amp; multi-week programs).
            </p>
            <p>
              • <strong className="text-violet">Better:</strong> Watch and phone rest clocks turn over on the exact same second.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
