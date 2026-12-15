"use client";

// Body (Muscles, Health Twin, Photos & Measurements, Food & Maintenance) and
// Progress (Coach's Notes, Plateau Detective, Forge Score, Bests, Calendar History, Recap, Forged).
import { Icon } from "@/components/app/icons";

import { MUSCLE_RECOVERY } from "./data";
import { bandForPct, hl, MUSCLE_NAMES, SimBodyMap, SimPill, SimSwitch } from "./SimPrimitives";
import type { ScreenProps } from "./TodayWorkoutScreens";

export function SimBodyScreen({ s, activeTarget, update }: ScreenProps) {
  const tab = ["muscles", "health", "photos", "nutrition"].includes(s.subTab) ? s.subTab : "muscles";
  const mInfo = MUSCLE_RECOVERY[s.pickedMuscle];
  const mBand = bandForPct(mInfo.pct, s.cvd);
  const bwDisplay = s.unit === "kg" ? `${s.bodyWeightKg.toFixed(1)} kg` : `${(s.bodyWeightKg * 2.20462).toFixed(1)} lb`;

  return (
    <div className="space-y-3 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Body</h3>
        <SimPill tone="cyan">{s.cvd ? "Colour-blind safe" : "18 muscle groups"}</SimPill>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Body views">
        {(
          [
            ["muscles", "Muscles"],
            ["health", "Health"],
            ["photos", "Photos & tape"],
            ["nutrition", "Food & TDEE"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-sim-t={id === "health" ? "body-tab-health" : undefined}
            aria-pressed={tab === id}
            onClick={() => update((d) => (d.subTab = id), id === "health" ? "body-tab-health" : undefined)}
            className={`min-h-8 rounded-xl px-2.5 text-xs font-semibold ${
              tab === id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
            } ${id === "health" ? hl(activeTarget, "body-tab-health") : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "muscles" && (
        <>
          <div className="rounded-2xl border border-line bg-surface p-3">
            <SimBodyMap
              picked={s.pickedMuscle}
              cvd={s.cvd}
              activeTarget={activeTarget}
              onPick={(m) => update((d) => (d.pickedMuscle = m), `muscle-${m}`)}
            />
          </div>
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-extrabold text-ink">
                {MUSCLE_NAMES[s.pickedMuscle]} · <span className="num">{mInfo.pct}%</span> ({mBand.label})
              </p>
              <span className="text-xs text-muted">Trained {mInfo.lastTrained.toLowerCase()}</span>
            </div>
            <p className="text-xs text-muted">
              Weekly volume:{" "}
              <strong className="num text-ink">
                {mInfo.setsDone} / {mInfo.setsTarget} sets
              </strong>{" "}
              ·{" "}
              {mInfo.pct < 50
                ? "Recovering from yesterday — Today's adaptive plan rests this muscle."
                : "Ready for progressive build sets today."}
            </p>
          </div>
        </>
      )}

      {tab === "health" && (
        <div className="space-y-3">
          {/* Fitness Age card */}
          <div className="rounded-2xl border border-line bg-surface p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-mint uppercase">Fitness Age</p>
                <p className="num text-2xl font-extrabold text-ink">
                  31 <span className="text-xs font-normal text-muted">(5 years younger than 36)</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  update((d) => (d.toast = "Worked out from resting HR (51), weekly strength minutes, dead hang & waist-to-height"))
                }
                className="min-h-8 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
              >
                How?
              </button>
            </div>
            <p className="mt-1 text-xs text-muted">Resting HR 51 bpm · Sleep 8h 12m · 185 strength min/wk · HRV 68 ms</p>
          </div>

          {/* Weigh-in & body fat bumpers */}
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2.5">
            <p className="text-xs font-bold text-ink">Weigh-in &amp; body fat (Health Connect &amp; Apple Health synced)</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center justify-between rounded-xl bg-raised p-1.5">
                <button
                  type="button"
                  aria-label="Decrease body weight"
                  onClick={() => update((d) => (d.bodyWeightKg = Number((d.bodyWeightKg - 0.1).toFixed(1))))}
                  className="inline-flex size-8 items-center justify-center rounded-lg bg-surface text-sm font-bold text-ink"
                >
                  −
                </button>
                <span className="num text-xs font-bold text-ink">{bwDisplay}</span>
                <button
                  type="button"
                  aria-label="Increase body weight"
                  data-sim-t="bump-bw-up"
                  onClick={() => update((d) => (d.bodyWeightKg = Number((d.bodyWeightKg + 0.1).toFixed(1))), "bump-bw-up")}
                  className={`inline-flex size-8 items-center justify-center rounded-lg bg-surface text-sm font-bold text-ink ${hl(activeTarget, "bump-bw-up")}`}
                >
                  +
                </button>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-raised p-1.5">
                <button
                  type="button"
                  aria-label="Decrease body fat"
                  onClick={() => update((d) => (d.bodyFatPct = Number((d.bodyFatPct - 0.1).toFixed(1))))}
                  className="inline-flex size-8 items-center justify-center rounded-lg bg-surface text-sm font-bold text-ink"
                >
                  −
                </button>
                <span className="num text-xs font-bold text-ink">{s.bodyFatPct.toFixed(1)}% fat</span>
                <button
                  type="button"
                  aria-label="Increase body fat"
                  onClick={() => update((d) => (d.bodyFatPct = Number((d.bodyFatPct + 0.1).toFixed(1))))}
                  className="inline-flex size-8 items-center justify-center rounded-lg bg-surface text-sm font-bold text-ink"
                >
                  +
                </button>
              </div>
            </div>
            <SimSwitch
              label="Shape the 3D figure like me"
              sub="Reshapes exercise & recovery figures from height, weight, body fat and tape"
              checked={s.shapeLikeMe}
              onToggle={() => update((d) => (d.shapeLikeMe = !d.shapeLikeMe))}
            />
          </div>

          {/* Fitness tests */}
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="text-xs font-bold text-ink">Published Fitness Tests</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["Dead Hang", "78 s", true],
                  ["One-Leg Stand", "45 s", false],
                  ["Chair Stand", "24 reps", false],
                ] as const
              ).map(([title, val, primary]) => (
                <button
                  key={title}
                  type="button"
                  data-sim-t={primary ? "open-fit-test" : undefined}
                  onClick={() => update((d) => (d.sheet = "fitnessTest"), primary ? "open-fit-test" : undefined)}
                  className={`rounded-xl bg-raised p-2 text-left hover:bg-raised/80 ${primary ? hl(activeTarget, "open-fit-test") : ""}`}
                >
                  <span className="block text-xs font-bold text-ink">{title}</span>
                  <span className="num block text-xs text-mint">{val} ›</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "photos" && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-ink">Aligned Progress Photos</p>
              <SimPill tone="mint">Private on-device</SimPill>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-xl bg-raised p-3">
                <p className="font-bold text-muted">Week 1 · Sep 4</p>
                <p className="mt-1 text-ink">82.8 kg · 17.6% fat</p>
              </div>
              <div className="rounded-xl bg-raised p-3">
                <p className="font-bold text-cyan">Week 14 · Today</p>
                <p className="mt-1 text-ink">
                  {bwDisplay} · {s.bodyFatPct.toFixed(1)}% fat
                </p>
              </div>
            </div>
            <p className="text-xs text-muted">Ghost-guide camera overlay lines up shoulders and hips; photos never sync to servers.</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5 text-xs">
            <p className="font-bold text-ink">9-Site Tape Measurements</p>
            <div className="grid grid-cols-2 gap-1.5 text-muted">
              <p>
                Waist: <strong className="num text-ink">81.2 cm</strong> (−1.8 cm)
              </p>
              <p>
                Chest: <strong className="num text-ink">105.4 cm</strong> (+1.4 cm)
              </p>
              <p>
                Upper arm: <strong className="num text-ink">38.6 cm</strong> (+0.7 cm)
              </p>
              <p>
                Thigh: <strong className="num text-ink">60.5 cm</strong> (+1.1 cm)
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === "nutrition" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-1.5">
            <p className="font-bold text-ink">Coach&apos;s Note from Health food sync</p>
            <p className="text-muted">
              Protein averaged <strong className="num text-ink">138 g</strong> over the last 3 logged days against your{" "}
              <strong className="num text-ink">175 g</strong> muscle-building target. Add ~35 g protein today (no meal logging needed in
              Liftsmith).
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-1.5">
            <p className="font-bold text-cyan">Measured Maintenance (2+ weeks of food &amp; scale)</p>
            <p className="num text-lg font-extrabold text-ink">2,640 kcal / day</p>
            <p className="text-muted">Calculated from your real intake (2,790 kcal avg) and steady +0.15 kg/wk lean gain.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function SimProgressScreen({ s, activeTarget, update }: ScreenProps) {
  if (s.screen === "recap") {
    return (
      <div className="space-y-3 p-3.5">
        <button
          type="button"
          onClick={() => update((d) => (d.screen = "progress"))}
          className="min-h-8 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
        >
          ‹ Progress
        </button>
        <div className="rounded-2xl border border-line bg-surface p-4 space-y-2">
          <p className="text-xs font-bold text-violet uppercase">
            {s.subTab === "anniversary" ? "1-Year Lifting Anniversary" : "Monthly Recap · November"}
          </p>
          <h3 className="text-lg font-extrabold text-ink">17 workouts · 9 personal bests</h3>
          <p className="text-xs text-muted">
            Squat +12.5 kg · Bench +5 kg · Hit your 4-day weekly goal every single week. Top muscle focus: Chest &amp; Lats.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => update((d) => (d.sheet = "shareCard"))}
              className="btn-primary min-h-9 rounded-xl px-3.5 text-xs font-bold"
            >
              Share recap card
            </button>
            <button
              type="button"
              data-sim-t="open-forged"
              onClick={() => update((d) => (d.screen = "forged"), "open-forged")}
              className={`min-h-9 rounded-xl bg-raised px-3.5 text-xs font-bold text-ink ${hl(activeTarget, "open-forged")}`}
            >
              Forged year story ›
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (s.screen === "forged") {
    return (
      <div className="space-y-3 p-3.5">
        <button
          type="button"
          onClick={() => update((d) => (d.screen = "progress"))}
          className="min-h-8 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
        >
          ‹ Progress
        </button>
        <div className="rounded-2xl border border-line bg-surface p-4 text-center space-y-2">
          <p className="text-xs font-bold text-ember uppercase">Forged · Your Year in Iron</p>
          <h3 className="num text-2xl font-extrabold text-ink">942,600 kg lifted</h3>
          <p className="text-xs text-muted">That&apos;s roughly 6 Boeing 737 airliners across 184 sessions and 52 unbroken streak weeks.</p>
          <button
            type="button"
            onClick={() => update((d) => (d.sheet = "shareCard"))}
            className="btn-primary min-h-9 rounded-xl px-4 text-xs font-bold"
          >
            Share my Forged story
          </button>
        </div>
      </div>
    );
  }

  const tab = ["overview", "bests", "history", "stats"].includes(s.subTab) ? s.subTab : "overview";

  return (
    <div className="space-y-3 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Progress</h3>
        <button
          type="button"
          onClick={() => update((d) => (d.sheet = "shareCard"))}
          className="inline-flex min-h-8 items-center gap-1 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
        >
          <Icon name="share" size={13} /> Share
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Progress sections">
        {(
          [
            ["overview", "What to do next"],
            ["bests", "Bests"],
            ["history", "Calendar"],
            ["stats", "Volume"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-sim-t={id === "bests" ? "progress-tab-bests" : undefined}
            aria-pressed={tab === id}
            onClick={() => update((d) => (d.subTab = id), id === "bests" ? "progress-tab-bests" : undefined)}
            className={`min-h-8 rounded-xl px-2.5 text-xs font-semibold ${
              tab === id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
            } ${id === "bests" ? hl(activeTarget, "progress-tab-bests") : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-3">
          {/* Plateau Detective */}
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-violet">Coach&apos;s Note · Plateau Detective (Pro)</span>
              <span className="text-xs text-muted">Action over stats</span>
            </div>
            <p className="text-xs text-ink font-semibold">
              {s.plateauFixed
                ? "✓ 3-week Bench Press wave fix running (Week 1: paused 6s + 10-rep volume day)."
                : "Bench Press held at 104 kg e1RM for 3 weeks — likely sticky midrange & narrow rep range."}
            </p>
            {!s.plateauFixed && (
              <button
                type="button"
                data-sim-t="fix-plateau"
                onClick={() =>
                  update((d) => {
                    d.plateauFixed = true;
                    d.toast = "Started 3-week Bench Press plateau fix";
                  }, "fix-plateau")
                }
                className={`btn-primary min-h-9 rounded-xl px-3 text-xs font-bold ${hl(activeTarget, "fix-plateau")}`}
              >
                Run 3-week wave fix
              </button>
            )}
          </div>

          {/* Weekly set gap insight */}
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="text-xs font-bold text-cyan">Coach&apos;s Note · Weekly volume gap</p>
            <p className="text-xs text-muted">Side delts averaged 5 sets/wk vs 12 target over 2 weeks.</p>
            <button
              type="button"
              data-sim-t="prioritize-delts"
              onClick={() =>
                update((d) => {
                  d.sideDeltsPriority = !d.sideDeltsPriority;
                  d.toast = d.sideDeltsPriority ? "Side delts added to Priority muscles" : "Side delts priority cleared";
                }, "prioritize-delts")
              }
              className={`min-h-9 rounded-xl bg-raised px-3 text-xs font-bold text-ink ${hl(activeTarget, "prioritize-delts")}`}
            >
              {s.sideDeltsPriority ? "✓ Side delts prioritized" : "Prioritize side delts"}
            </button>
          </div>

          {/* Forge Score */}
          <div className="rounded-2xl border border-line bg-surface p-3 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-muted uppercase">Forge Score</p>
              <p className="num text-2xl font-extrabold text-ink">
                74 <span className="text-sm font-bold text-mint">· Forged (+4 in 6 wks)</span>
              </p>
              <p className="text-xs text-muted">Balanced across Squat 78 · Push 73 · Pull 75 · Hinge 71</p>
            </div>
          </div>

          {/* Recap & Forged stories */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              data-sim-t="open-recap"
              onClick={() => update((d) => (d.screen = "recap"), "open-recap")}
              className={`rounded-2xl border border-line bg-surface p-3 text-left hover:border-accent/60 ${hl(activeTarget, "open-recap")}`}
            >
              <span className="block text-xs font-bold text-violet">Monthly recap</span>
              <span className="block text-xs text-muted">17 workouts · 9 PRs ›</span>
            </button>
            <button
              type="button"
              data-sim-t="open-forged"
              onClick={() => update((d) => (d.screen = "forged"), "open-forged")}
              className={`rounded-2xl border border-line bg-surface p-3 text-left hover:border-accent/60 ${hl(activeTarget, "open-forged")}`}
            >
              <span className="block text-xs font-bold text-ember">Forged year story</span>
              <span className="block text-xs text-muted">942t lifted ›</span>
            </button>
          </div>
        </div>
      )}

      {tab === "bests" && (
        <div className="space-y-2.5">
          {[
            ["Barbell Back Squat", "138 kg", "306 lb", "Top 14% of lifters your weight & age"],
            ["Barbell Bench Press", "106.5 kg", "235 lb", "Top 18% · +5% in last 6 weeks"],
            ["Romanian Deadlift", "126 kg", "284 lb", "Top 21% · Heaviest set: 105 kg × 8"],
          ].map(([lift, kg, lb, pct]) => (
            <div key={lift} className="flex items-center justify-between rounded-2xl border border-line bg-surface p-3">
              <div>
                <p className="text-xs font-bold text-ink">{lift}</p>
                <p className="num text-base font-extrabold text-accent">{s.unit === "kg" ? kg : lb} e1RM</p>
                <p className="text-xs text-muted">{pct}</p>
              </div>
              <button
                type="button"
                aria-label={`Share ${lift} max card`}
                onClick={() => update((d) => (d.sheet = "shareCard"))}
                className="inline-flex size-9 items-center justify-center rounded-xl bg-raised text-ink"
              >
                <Icon name="share" size={14} />
              </button>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              data-sim-t="open-recap"
              onClick={() => update((d) => (d.screen = "recap"), "open-recap")}
              className={`rounded-2xl border border-line bg-surface p-3 text-left hover:border-accent/60 ${hl(activeTarget, "open-recap")}`}
            >
              <span className="block text-xs font-bold text-violet">Monthly recap</span>
              <span className="block text-xs text-muted">17 workouts · 9 PRs ›</span>
            </button>
            <button
              type="button"
              data-sim-t="open-forged"
              onClick={() => update((d) => (d.screen = "forged"), "open-forged")}
              className={`rounded-2xl border border-line bg-surface p-3 text-left hover:border-accent/60 ${hl(activeTarget, "open-forged")}`}
            >
              <span className="block text-xs font-bold text-ember">Forged year story</span>
              <span className="block text-xs text-muted">942t lifted ›</span>
            </button>
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-bold text-ink">December Workout Calendar</p>
              <button
                type="button"
                onClick={() =>
                  update((d) => {
                    d.logPastOpen = !d.logPastOpen;
                    d.toast = "Logged yesterday's 45 min Upper session into history";
                  })
                }
                className="min-h-8 rounded-lg bg-raised px-2.5 font-semibold text-ink"
              >
                + Log past workout
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-mono">
              {Array.from({ length: 14 }, (_, i) => {
                const trained = [0, 1, 3, 5, 7, 8, 10, 12].includes(i);
                return (
                  <span key={i} className={`rounded-lg py-1.5 ${trained ? "bg-mint/25 font-bold text-ink" : "bg-raised text-muted"}`}>
                    {i + 1}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="font-bold text-ink">Yesterday · Lower Body Build (51 min)</p>
            <p className="text-muted">Back Squat 4 × 6 @ 115 kg · Romanian Deadlift 3 × 8 @ 100 kg</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => update((d) => (d.toast = "Opened set editor for yesterday's session"))}
                className="min-h-8 rounded-lg bg-raised px-2.5 font-semibold text-ink"
              >
                Edit sets
              </button>
              <button
                type="button"
                onClick={() =>
                  update((d) => {
                    d.planIds = ["back-squat", "romanian-deadlift", "plank"];
                    d.screen = "today";
                    d.toast = "Loaded Lower Body Build into Today";
                  })
                }
                className="min-h-8 rounded-lg bg-accent px-2.5 font-bold text-accent-ink"
              >
                Do again today
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === "stats" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="font-bold text-ink">Weekly sets per muscle vs target</p>
            {[
              ["Chest", 12, 14],
              ["Lats & Upper Back", 13, 14],
              ["Quads & Glutes", 13, 14],
              ["Side Delts", 5, 12],
            ].map(([m, done, target]) => (
              <div key={String(m)}>
                <div className="flex justify-between text-muted">
                  <span className="text-ink font-semibold">{m}</span>
                  <span className="num">
                    {done} / {target} sets
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-raised overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${Math.min(100, (Number(done) / Number(target)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-line bg-surface p-3 grid grid-cols-2 gap-2">
            <div>
              <p className="text-muted">Lifetime workouts</p>
              <p className="num text-lg font-extrabold text-ink">184</p>
            </div>
            <div>
              <p className="text-muted">Total sets logged</p>
              <p className="num text-lg font-extrabold text-ink">2,940</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
