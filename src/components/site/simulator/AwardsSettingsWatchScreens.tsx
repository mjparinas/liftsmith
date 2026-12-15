"use client";

// Awards & Locker, Settings & Accessibility, Labs, Connected Apps, Data/Sync/Import,
// In-App Community, and the dedicated Watch Simulator (Wear OS, Apple Watch, Garmin).
import { burst } from "@/components/app/burst";

import { fmtWeight, SIM_EXERCISES, weightValue } from "./data";
import { hl, SimPill, SimSwitch } from "./SimPrimitives";
import type { EarnedThemeId } from "./state";
import type { ScreenProps } from "./TodayWorkoutScreens";

export function SimAwardsScreen({ s, activeTarget, update }: ScreenProps) {
  const tab = ["overview", "season", "mastery", "locker"].includes(s.subTab) ? s.subTab : "overview";

  return (
    <div className="space-y-3 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Awards &amp; Locker</h3>
        <SimPill tone="ember" icon="flame">
          Level 18 · 14w streak
        </SimPill>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Awards views">
        {(
          [
            ["overview", "Streaks & badges"],
            ["season", "Season"],
            ["mastery", "Mastery"],
            ["locker", "Locker"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-sim-t={id === "season" ? "awards-tab-season" : id === "locker" ? "awards-tab-locker" : undefined}
            aria-pressed={tab === id}
            onClick={() =>
              update((d) => (d.subTab = id), id === "season" ? "awards-tab-season" : id === "locker" ? "awards-tab-locker" : undefined)
            }
            className={`min-h-8 rounded-xl px-2.5 text-xs font-semibold ${
              tab === id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
            } ${id === "season" ? hl(activeTarget, "awards-tab-season") : id === "locker" ? hl(activeTarget, "awards-tab-locker") : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="font-bold text-ink">14-Week Streak · 1 Freeze Shield Ready</p>
            <p className="text-muted">
              Missed a chaotic week? Log one extra catch-up workout within 7 days to restore your streak cleanly.
            </p>
            <button
              type="button"
              data-sim-t="earn-week-back"
              onClick={() =>
                update((d) => {
                  d.weekEarnedBack = true;
                  d.toast = "Earned missed week back — 15-week streak restored!";
                }, "earn-week-back")
              }
              className={`min-h-8 rounded-lg bg-raised px-3 font-bold text-ink ${hl(activeTarget, "earn-week-back")}`}
            >
              {s.weekEarnedBack ? "✓ Week earned back (15w)" : "Earn the week back"}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-surface p-3">
              <p className="font-bold text-gold">Gold · Iron Century</p>
              <p className="text-muted">100+ finished workouts</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-3">
              <p className="font-bold text-cyan">Platinum · Plate Scholar</p>
              <p className="text-muted">500+ barbell sets logged</p>
            </div>
          </div>
        </div>
      )}

      {tab === "season" && (
        <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <p className="font-bold text-ember uppercase">Season 1 · Winter Iron</p>
            <span className="num font-bold text-ink">Tier 15 / 20</span>
          </div>
          <p className="text-muted">
            Earned purely by training — never sold. Complete weekly quests to unlock seasonal plate rims and themes.
          </p>
          <button
            type="button"
            data-sim-t="claim-season-tier"
            onClick={(e) => {
              if (!s.leanMode) burst(e.currentTarget, { check: true });
              update((d) => {
                d.seasonClaimed = true;
                d.plateFinish = "ember";
                d.toast = "Claimed Tier 15 Ember Plate Finish!";
              }, "claim-season-tier");
            }}
            className={`btn-primary min-h-9 w-full rounded-xl font-bold ${hl(activeTarget, "claim-season-tier")}`}
          >
            {s.seasonClaimed ? "✓ Tier 15 Ember Plates Claimed" : "Claim Tier 15 · Ember Plate Finish"}
          </button>
        </div>
      )}

      {tab === "mastery" && (
        <div className="space-y-2.5 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1">
            <p className="font-bold text-ink">Lift Mastery Stars</p>
            <p className="text-muted">
              Barbell Back Squat: <strong className="text-gold">★★★★★ (5/5)</strong> · Bench Press:{" "}
              <strong className="text-gold">★★★★☆ (4/5 — 2 sets to 5★)</strong>
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1">
            <p className="font-bold text-cyan">Progressive Unlocks (Calm Day 1)</p>
            <p className="text-muted">
              New lifters see a clean screen on Workout 1; supersets, mastery and advanced stats unlock naturally over your first 5
              sessions.
            </p>
          </div>
        </div>
      )}

      {tab === "locker" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="font-bold text-ink">Earned Themes &amp; Matching App Icons</p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["midnight", "Midnight"],
                  ["forge", "Forge"],
                  ["glacier", "Glacier"],
                  ["aurora", "Aurora"],
                  ["royal", "Royal"],
                ] as readonly [EarnedThemeId, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-sim-t={id === "forge" ? "equip-theme-forge" : undefined}
                  aria-pressed={s.earnedTheme === id}
                  onClick={() =>
                    update(
                      (d) => {
                        d.earnedTheme = id;
                        d.toast = `Equipped ${label} theme & app icon`;
                      },
                      id === "forge" ? "equip-theme-forge" : undefined,
                    )
                  }
                  className={`min-h-8 rounded-lg px-2.5 font-bold ${
                    s.earnedTheme === id ? "bg-accent text-accent-ink" : "bg-raised text-ink"
                  } ${id === "forge" ? hl(activeTarget, "equip-theme-forge") : ""}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="font-bold text-ink">Plate Finishes &amp; 3D Lifter Skins</p>
            <div className="flex flex-wrap gap-1.5">
              {(["classic", "ember", "chrome"] as const).map((pf) => (
                <button
                  key={pf}
                  type="button"
                  aria-pressed={s.plateFinish === pf}
                  onClick={() => update((d) => (d.plateFinish = pf))}
                  className={`min-h-8 rounded-lg px-2.5 font-semibold capitalize ${
                    s.plateFinish === pf ? "bg-accent text-accent-ink" : "bg-raised text-ink"
                  }`}
                >
                  {pf} plates
                </button>
              ))}
              {(["classic", "obsidian", "aurora"] as const).map((sk) => (
                <button
                  key={sk}
                  type="button"
                  aria-pressed={s.skin === sk}
                  onClick={() => update((d) => (d.skin = sk))}
                  className={`min-h-8 rounded-lg px-2.5 font-semibold capitalize ${
                    s.skin === sk ? "bg-accent text-accent-ink" : "bg-raised text-ink"
                  }`}
                >
                  {sk} figure
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SimSettingsAndMoreScreen({ s, activeTarget, update }: ScreenProps) {
  if (s.screen === "labs") {
    return (
      <div className="space-y-3 p-3.5 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold tracking-tight text-ink">Labs (Pro)</h3>
          <button
            type="button"
            onClick={() => update((d) => (d.screen = "settings"))}
            className="min-h-8 rounded-xl bg-raised px-2.5 font-semibold text-ink"
          >
            ‹ Settings
          </button>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
          <p className="font-bold text-ember">On-Device Camera Vision (Self-hosted MediaPipe)</p>
          <p className="text-muted">
            Rep counting, bar speed (m/s), form check, warm-up 1RM estimate, hands-free rack detection and bar path replay.
          </p>
          <button
            type="button"
            data-sim-t="open-camera-lab"
            onClick={() =>
              update((d) => {
                d.sheet = "cameraLab";
              }, "open-camera-lab")
            }
            className={`btn-primary min-h-9 rounded-xl px-3 font-bold ${hl(activeTarget, "open-camera-lab")}`}
          >
            Try Camera Lab on Bench Press
          </button>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
          <p className="font-bold text-cyan">Hands-Free Voice, Volume Key &amp; Tempo</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              data-sim-t="lab-test-voice"
              onClick={() =>
                update((d) => {
                  d.labVoiceLogged = true;
                  d.toast = 'Heard "82.5 times 8" — logged Set 1 hands-free!';
                }, "lab-test-voice")
              }
              className={`min-h-8 rounded-lg bg-raised px-2.5 font-bold text-ink ${hl(activeTarget, "lab-test-voice")}`}
            >
              {s.labVoiceLogged ? '✓ Voice logged "82.5 × 8"' : 'Say "82.5 times 8"'}
            </button>
            <button
              type="button"
              onClick={() => update((d) => (d.toast = "Volume-Up hardware press logged current set!"))}
              className="min-h-8 rounded-lg bg-raised px-2.5 font-semibold text-ink"
            >
              Volume-button log
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
          <p className="font-bold text-violet">Bluetooth Gym Gear &amp; Sonos</p>
          <p className="text-muted">
            • FTMS Rowing Machine: <strong className="num text-ink">205 W · 1:56 / 500m</strong>
          </p>
          <p className="text-muted">
            • BLE Smart Scale: <strong className="num text-ink">81.4 kg · 15.8% body fat</strong>
          </p>
          <button
            type="button"
            data-sim-t="lab-open-sonos"
            onClick={() =>
              update((d) => {
                d.sonosConnected = true;
                d.screen = "workout";
                d.toast = "Connected Sonos Era 300 — set volume boost enabled";
              }, "lab-open-sonos")
            }
            className={`min-h-8 rounded-lg bg-raised px-2.5 font-bold text-ink ${hl(activeTarget, "lab-open-sonos")}`}
          >
            Open workout with Sonos
          </button>
        </div>
      </div>
    );
  }

  if (s.screen === "connections") {
    return (
      <div className="space-y-3 p-3.5 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold tracking-tight text-ink">Connected Apps</h3>
          <button
            type="button"
            onClick={() => update((d) => (d.screen = "settings"))}
            className="min-h-8 rounded-xl bg-raised px-2.5 font-semibold text-ink"
          >
            ‹ Settings
          </button>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="font-bold text-ink">Health Connect &amp; Apple Health</p>
            <SimPill tone="mint">Connected</SimPill>
          </div>
          <p className="text-muted">
            Sleep, HRV, weigh-ins, body fat, nutrition &amp; outside runs/rides in; finished strength workouts saved back.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="font-bold text-ink">Oura Cloud</p>
            <SimPill tone="mint">Connected</SimPill>
          </div>
          <p className="text-muted">Nightly readiness, HRV (68 ms) and sleep duration synced at 06:40.</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="font-bold text-ink">Claude AI Assistant (Read-only MCP)</p>
            <SimPill tone="violet">Read-only</SimPill>
          </div>
          <p className="text-muted">Granular permissions: Workouts ✓ · Recovery ✓ · Body stats Off. Revoke anytime in one tap.</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-1">
          <p className="font-bold text-ink">Honest Partner Status</p>
          <p className="text-muted">
            • <strong className="text-cyan">Coming soon:</strong> Garmin Connect IQ watch app (built, awaiting store listing)
          </p>
          <p className="text-muted">
            • <strong className="text-ink">Investigating:</strong> Strava, Garmin Connect cloud, WHOOP, Withings, Polar, Concept2 (awaiting
            partner API keys)
          </p>
        </div>
      </div>
    );
  }

  if (s.screen === "data") {
    return (
      <div className="space-y-3 p-3.5 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold tracking-tight text-ink">Account, Offline &amp; Data</h3>
          <button
            type="button"
            onClick={() => update((d) => (d.screen = "settings"))}
            className="min-h-8 rounded-xl bg-raised px-2.5 font-semibold text-ink"
          >
            ‹ Settings
          </button>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="font-bold text-ink">Offline-First Event Log + Background Sync</p>
            <SimPill tone="mint">Synced 4 s ago</SimPill>
          </div>
          <p className="text-muted">
            Works in basement gyms with zero signal. Sign in with Google, Sign in with Apple or 6-digit email code.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
          <p className="font-bold text-ink">Import from another app (CSV)</p>
          <p className="text-muted">Imports workout history, saved routines, weigh-ins, body fat % and tape measurements in one pass.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => update((d) => (d.toast = "Imported 142 workouts, 6 routines & 38 weigh-ins from workout-export.csv"))}
              className="btn-primary min-h-8 rounded-lg px-3 font-bold"
            >
              Simulate CSV import
            </button>
            <button
              type="button"
              onClick={() => update((d) => (d.toast = "Downloaded liftsmith-backup.json & sets.csv"))}
              className="min-h-8 rounded-lg bg-raised px-3 font-semibold text-ink"
            >
              Export backup
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (s.screen === "community") {
    return (
      <div className="space-y-3 p-3.5 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold tracking-tight text-ink">Liftsmith Community</h3>
          <button
            type="button"
            onClick={() => update((d) => (d.screen = "settings"))}
            className="min-h-8 rounded-xl bg-raised px-2.5 font-semibold text-ink"
          >
            ‹ Settings
          </button>
        </div>
        {[
          ["Shipped", "Sets that adapt mid-workout from RIR", "94 votes"],
          ["In progress", "Garmin Connect IQ store listing", "67 votes"],
          ["Planned", "Custom plate colours per home gym", "41 votes"],
        ].map(([state, title, votes]) => (
          <div key={title} className="flex items-center justify-between rounded-2xl border border-line bg-surface p-3">
            <div>
              <p className="font-bold text-cyan">{state}</p>
              <p className="font-semibold text-ink">{title}</p>
            </div>
            <button
              type="button"
              onClick={() => update((d) => (d.toast = `Voted on "${title}" — you'll get a push when it moves`))}
              className="min-h-8 rounded-xl bg-raised px-2.5 font-bold text-ink"
            >
              ▲ {votes}
            </button>
          </div>
        ))}
      </div>
    );
  }

  // Main Settings screen
  const query = s.settingsQuery.trim().toLowerCase();
  const match = (labels: string) => labels.includes(query);
  return (
    <div className="space-y-3 p-3.5 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Settings</h3>
        <button
          type="button"
          onClick={() => update((d) => (d.sheet = "whatsNew"))}
          className="min-h-8 rounded-xl bg-raised px-2.5 font-semibold text-ink"
        >
          What&apos;s new
        </button>
      </div>

      {/* Settings search */}
      <label className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
        <span className="text-muted">Search:</span>
        <input
          type="search"
          value={s.settingsQuery}
          onChange={(e) => update((d) => (d.settingsQuery = e.target.value))}
          placeholder="plate, hand, light, language…"
          className="w-full bg-transparent text-xs text-ink outline-none"
        />
      </label>

      {/* Appearance & 10 Languages */}
      <div hidden={!match("appearance languages dark light theme")} className="rounded-2xl border border-line bg-surface p-3 space-y-2">
        <p className="font-bold text-ink">Appearance &amp; 10 Languages</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={s.theme === "dark"}
            onClick={() => update((d) => (d.theme = "dark"))}
            className={`min-h-8 rounded-lg px-2.5 font-bold ${s.theme === "dark" ? "bg-accent text-accent-ink" : "bg-raised text-ink"}`}
          >
            Dark
          </button>
          <button
            type="button"
            data-sim-t="toggle-light-mode"
            aria-pressed={s.theme === "light"}
            onClick={() => update((d) => (d.theme = "light"), "toggle-light-mode")}
            className={`min-h-8 rounded-lg px-2.5 font-bold ${s.theme === "light" ? "bg-accent text-accent-ink" : "bg-raised text-ink"} ${hl(activeTarget, "toggle-light-mode")}`}
          >
            Light
          </button>
          {["EN", "ES", "FR", "DE", "IT", "JA", "PT", "KO", "PL", "TR"].map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={s.langName.startsWith(code)}
              onClick={() =>
                update((d) => {
                  d.langName = code;
                  d.toast = `${code} selected. This practice screen stays in English.`;
                })
              }
              className={`min-h-8 rounded-lg px-2 font-semibold ${
                s.langName.startsWith(code) ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Accessibility & Gym Ergonomics */}
      <div
        hidden={!match("accessibility hand lean battery colour blind simple big numbers")}
        className="rounded-2xl border border-line bg-surface p-3 space-y-2"
      >
        <p className="font-bold text-ink">Accessibility &amp; One-Handed Gym Controls</p>
        <SimSwitch
          label="Colour-blind safe palette & patterns"
          sub="Adds dots & stripes on recovery bands (WCAG 1.4.1)"
          checked={s.cvd}
          onToggle={() => update((d) => (d.cvd = !d.cvd))}
        />
        <SimSwitch
          label="Keep it simple (hide XP, levels & crates)"
          checked={s.keepSimple}
          onToggle={() => update((d) => (d.keepSimple = !d.keepSimple))}
        />
        <SimSwitch
          label="Lean mode & Battery saver 3D demos"
          checked={s.leanMode || s.liteDemos}
          onToggle={() =>
            update((d) => {
              d.leanMode = !d.leanMode;
              d.liteDemos = d.leanMode;
            })
          }
        />
        <button
          type="button"
          data-sim-t="enable-one-hand"
          onClick={() =>
            update((d) => {
              d.oneHand = "right";
              d.bigNumbers = true;
              d.screen = "workout";
            }, "enable-one-hand")
          }
          className={`btn-primary min-h-9 w-full rounded-xl font-bold ${hl(activeTarget, "enable-one-hand")}`}
        >
          Try One-handed dock + Big numbers workout
        </button>
      </div>

      <div
        data-setting="workout"
        hidden={!match("workout voice amy plates gym")}
        className="space-y-2 rounded-2xl border border-line bg-surface p-3"
      >
        <p className="font-bold text-ink">Workout</p>
        <SimSwitch label="Voice coach" checked={s.voiceCoachOn} onToggle={() => update((d) => (d.voiceCoachOn = !d.voiceCoachOn))} />
        <SimSwitch label="Use Amy’s voice" checked={s.voiceAmy} onToggle={() => update((d) => (d.voiceAmy = !d.voiceAmy))} />
        <button type="button" className="min-h-9 w-full rounded-xl bg-raised font-bold" onClick={() => update((d) => (d.screen = "gyms"))}>
          Gym equipment and plates ›
        </button>
      </div>
      {/* Reminders, Calendar & Emails */}
      <div
        data-setting="reminders"
        hidden={!match("reminders calendar emails rest streak badges getting started weekly tips recaps")}
        className="rounded-2xl border border-line bg-surface p-3 space-y-1.5"
      >
        <p className="font-bold text-ink">Reminders, Calendar &amp; Lifecycle Emails</p>
        <p className="text-muted">
          • Learned usual time: <strong className="text-ink">17:00 Tue/Thu, 09:30 Sat</strong> (30m before you lift)
        </p>
        <p className="text-muted">• Calendar fit: Today trimmed to 40m before your 18:30 dinner (.ics on web)</p>
        {["Workout reminders", "Rest over", "Streak reminders", "Getting started emails", "Weekly and monthly recaps", "Weekly tips"].map(
          (label) => (
            <SimSwitch
              key={label}
              label={label}
              checked={s.reminders[label] ?? true}
              onToggle={() =>
                update((d) => {
                  d.reminders = { ...d.reminders, [label]: !(d.reminders[label] ?? true) };
                })
              }
            />
          ),
        )}
        <p className="text-muted">• App icon badge: Shows waiting Friends cheers &amp; Coach video notes</p>
      </div>

      {/* Deep sub-screens */}
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["labs", "Labs (Camera & BLE) ›"],
            ["connections", "Connected Apps ›"],
            ["data", "Offline, Sync & CSV ›"],
            ["community", "Ideas & Roadmap ›"],
            ["widgets", "Widgets & Shortcuts ›"],
            ["coaching", "Coaching Workspace ›"],
          ] as const
        ).map(([dest, label]) => (
          <button
            hidden={!match(label.toLowerCase())}
            key={dest}
            type="button"
            onClick={() => update((d) => (d.screen = dest))}
            className="min-h-9 rounded-xl border border-line bg-surface px-2.5 text-left font-semibold text-ink hover:border-accent/60"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SimWatchDevice({ s, activeTarget, update }: ScreenProps) {
  const exId = s.planIds[s.exIndex] ?? "bench-press";
  const ex = SIM_EXERCISES[exId] ?? SIM_EXERCISES["bench-press"]!;
  const load = weightValue(ex, s.unit, s.weightDelta);
  const brandTitle = { wear: "Wear OS", apple: "watchOS", garmin: "Garmin IQ" }[s.watchBrand];

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Watch OS selector */}
      <div className="flex gap-1 rounded-xl bg-raised p-1" role="group" aria-label="Watch platform">
        {(
          [
            ["wear", "Wear OS"],
            ["apple", "Apple Watch"],
            ["garmin", "Garmin"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={s.watchBrand === id}
            onClick={() => update((d) => (d.watchBrand = id))}
            className={`min-h-8 rounded-lg px-2.5 text-xs font-semibold ${
              s.watchBrand === id ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Watch hardware bezel */}
      <div className="relative w-[276px] max-w-full rounded-[3.2rem] border-4 border-[#2b3646] bg-[#080b10] p-3.5 text-[#eef2f7] shadow-2xl">
        {/* Side Digital Crown / Button decoration */}
        <span aria-hidden className="absolute top-16 -right-2.5 h-10 w-2 rounded-r-md bg-[#3c4a5e]" />
        <span aria-hidden className="absolute top-32 -right-2 h-6 w-1.5 rounded-r-md bg-[#3c4a5e]" />

        <div className="flex items-center justify-between text-xs text-[#94a1b2]">
          <span className="font-bold text-[#5cc8ff]">{brandTitle}</span>
          <span className="num">09:41 · ♥ {s.heartRate}</span>
        </div>

        {/* Watch screens */}
        <div className="mt-2.5 min-h-[228px] flex flex-col justify-between">
          {s.watchScreen === "face" && (
            <div className="space-y-3 text-center my-auto">
              <p className="num text-3xl font-extrabold">09:41</p>
              <button
                type="button"
                data-sim-t="watch-complication"
                onClick={() => update((d) => (d.watchScreen = "set"), "watch-complication")}
                className={`w-full rounded-2xl border border-[#232d3a] bg-[#10151d] p-3 text-left ${hl(activeTarget, "watch-complication")}`}
              >
                <span className="block text-xs font-bold text-[#34d399]">TODAY&apos;S CALL · PUSH</span>
                <span className="block text-sm font-extrabold">Upper Push &amp; Pull</span>
                <span className="block text-xs text-[#94a1b2]">Tap to start on wrist ›</span>
              </button>
              <button
                type="button"
                onClick={() => update((d) => (d.watchScreen = "alone"))}
                className="w-full rounded-xl bg-[#18202b] py-1.5 text-xs font-semibold text-[#eef2f7]"
              >
                Start phone-free workout
              </button>
            </div>
          )}

          {s.watchScreen === "set" && (
            <div className="space-y-2">
              <div>
                <p className="text-xs font-bold text-[#38d6e8]">
                  SET {s.setIndex}/{ex.sets} · 0.56 m/s
                </p>
                <p className="truncate text-sm font-extrabold">{ex.name}</p>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#18202b] px-2 py-1.5">
                <button
                  type="button"
                  aria-label="Watch decrease weight"
                  onClick={() => update((d) => d.weightDelta--)}
                  className="inline-flex size-8 items-center justify-center rounded-lg bg-[#10151d] font-bold"
                >
                  −
                </button>
                <span className="num text-lg font-extrabold">
                  {load} {s.unit} × {ex.reps}
                </span>
                <button
                  type="button"
                  aria-label="Watch increase weight"
                  data-sim-t="watch-weight-up"
                  onClick={() => update((d) => d.weightDelta++, "watch-weight-up")}
                  className={`inline-flex size-8 items-center justify-center rounded-lg bg-[#10151d] font-bold ${hl(activeTarget, "watch-weight-up")}`}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                data-sim-t="watch-log-set"
                onClick={(e) => {
                  if (!s.leanMode) burst(e.currentTarget, { check: true });
                  update((d) => {
                    d.watchScreen = "rest";
                    d.restLeft = 88;
                  }, "watch-log-set");
                }}
                className={`btn-primary min-h-10 w-full rounded-xl text-xs font-extrabold ${hl(activeTarget, "watch-log-set")}`}
              >
                Log set ({ex.reps} reps)
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-sim-t="watch-machine-taken"
                  onClick={() =>
                    update((d) => {
                      d.planIds[d.exIndex] = "db-bench-press";
                      d.weightDelta = 0;
                      d.toast = `Machine taken → Dumbbell Bench (${fmtWeight(SIM_EXERCISES["db-bench-press"]!, d.unit)})`;
                    }, "watch-machine-taken")
                  }
                  className={`min-h-8 rounded-lg bg-[#18202b] px-2 text-xs font-semibold ${hl(activeTarget, "watch-machine-taken")}`}
                >
                  Machine taken
                </button>
                <button
                  type="button"
                  data-sim-t="watch-open-hold"
                  onClick={() =>
                    update((d) => {
                      d.watchScreen = "hold";
                      d.holdLeft = 60;
                    }, "watch-open-hold")
                  }
                  className={`min-h-8 rounded-lg bg-[#18202b] px-2 text-xs font-semibold ${hl(activeTarget, "watch-open-hold")}`}
                >
                  Hold timer
                </button>
              </div>
            </div>
          )}

          {s.watchScreen === "rest" && (
            <div className="space-y-2.5 text-center my-auto">
              <p className="text-xs font-bold text-[#38d6e8]">REST · SAME SECOND AS PHONE</p>
              <p className="num text-3xl font-extrabold text-[#38d6e8]">
                {Math.floor(s.restLeft / 60)}:{String(s.restLeft % 60).padStart(2, "0")}
              </p>
              <p className="text-xs text-[#94a1b2]">10 s heads-up wrist tap enabled</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => update((d) => (d.restLeft += 30))}
                  className="min-h-9 rounded-xl bg-[#18202b] text-xs font-bold"
                >
                  +30 s
                </button>
                <button
                  type="button"
                  data-sim-t="watch-open-hold"
                  onClick={() =>
                    update((d) => {
                      d.watchScreen = "hold";
                      d.holdLeft = 60;
                    }, "watch-open-hold")
                  }
                  className={`min-h-9 rounded-xl bg-[#4c8dff] text-xs font-bold text-[#06122a] ${hl(activeTarget, "watch-open-hold")}`}
                >
                  Hold timer ›
                </button>
              </div>
            </div>
          )}

          {s.watchScreen === "hold" && (
            <div className="space-y-2.5 text-center my-auto">
              <p className="text-xs font-bold text-[#a78bfa]">FRONT PLANK · WRIST TIMER</p>
              <p className="num text-3xl font-extrabold">{s.holdLeft} s</p>
              <p className="text-xs text-[#94a1b2]">Haptic taps at 30 s halfway &amp; 3-2-1</p>
              <button
                type="button"
                data-sim-t="watch-log-hold"
                onClick={(e) => {
                  if (!s.leanMode) burst(e.currentTarget, { check: true });
                  update((d) => (d.watchScreen = "celebrate"), "watch-log-hold");
                }}
                className={`btn-primary min-h-10 w-full rounded-xl text-xs font-bold ${hl(activeTarget, "watch-log-hold")}`}
              >
                Log hold
              </button>
            </div>
          )}

          {s.watchScreen === "rate" && (
            <div className="space-y-2 text-center my-auto">
              <p className="text-xs font-bold text-[#eef2f7]">Last set done · How did it feel?</p>
              <div className="space-y-1.5">
                {["Easy (3+ RIR)", "Right on (1–2 RIR)", "Tough (0 RIR)"].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() =>
                      update((d) => {
                        d.watchScreen = "set";
                        d.toast = `Rated "${lbl}" on watch — synced to progression`;
                      })
                    }
                    className="block min-h-8 w-full rounded-xl bg-[#18202b] text-xs font-semibold"
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {s.watchScreen === "alone" && (
            <div className="space-y-2 text-center my-auto">
              <p className="text-xs font-bold text-[#34d399]">PHONE-FREE WORKOUT</p>
              <p className="text-sm font-extrabold">Phone left in locker</p>
              <p className="text-xs text-[#94a1b2]">
                Today&apos;s plan runs set-by-set on your wrist and replays into your log when back near your phone.
              </p>
              <button
                type="button"
                onClick={() => update((d) => (d.watchScreen = "set"))}
                className="btn-primary min-h-9 w-full rounded-xl text-xs font-bold"
              >
                Log set #1 offline
              </button>
            </div>
          )}

          {s.watchScreen === "celebrate" && (
            <div className="space-y-2 text-center my-auto">
              <p className="text-xs font-bold text-[#f2c14e]">★ NEW PERSONAL BEST</p>
              <p className="text-base font-extrabold">Workout Done!</p>
              <p className="text-xs text-[#94a1b2]">16 sets · 134 avg bpm · Saved to Health</p>
              <button
                type="button"
                onClick={() => update((d) => (d.watchScreen = "face"))}
                className="min-h-8 w-full rounded-xl bg-[#18202b] text-xs font-bold"
              >
                Back to watch face
              </button>
            </div>
          )}
        </div>

        {/* Mini mode pills along bottom of watch */}
        <div className="mt-2.5 flex justify-center gap-1 border-t border-[#232d3a] pt-2">
          {(
            [
              ["face", "Face"],
              ["set", "Set"],
              ["rate", "Rate"],
              ["alone", "Solo"],
            ] as const
          ).map(([m, lbl]) => (
            <button
              key={m}
              type="button"
              onClick={() => update((d) => (d.watchScreen = m))}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                s.watchScreen === m ? "bg-[#232d3a] text-white" : "text-[#94a1b2]"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
