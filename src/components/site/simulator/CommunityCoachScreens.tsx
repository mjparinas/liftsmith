"use client";

// Programs & Routine Builder (#create), Gyms & Injury/Modes, Friends & Clubs, and Coaching (Trainer, Physio, School).
import { Icon } from "@/components/app/icons";

import { fmtWeight, SIM_CLIENTS, SIM_EXERCISES, SIM_FRIENDS, SIM_GYMS, SIM_OFFICIAL_PLANS } from "./data";
import { hl, SimPill, SimSwitch } from "./SimPrimitives";
import type { ScreenProps } from "./TodayWorkoutScreens";

export function SimProgramsScreen({ s, activeTarget, update }: ScreenProps) {
  const tab = ["plans", "builder", "library", "challenges", "exercises"].includes(s.subTab) ? s.subTab : "plans";

  return (
    <div className="space-y-3 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Programs &amp; Routines</h3>
        <button
          type="button"
          onClick={() => update((d) => (d.screen = "today"))}
          className="min-h-8 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
        >
          ‹ Today
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Program views">
        {(
          [
            ["plans", "Official Plans"],
            ["builder", "Build routine"],
            ["library", "Community"],
            ["challenges", "30-day"],
            ["exercises", "1,000 lifts"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-sim-t={id === "builder" ? "programs-tab-builder" : undefined}
            aria-pressed={tab === id}
            onClick={() => update((d) => (d.subTab = id), id === "builder" ? "programs-tab-builder" : undefined)}
            className={`min-h-8 rounded-xl px-2.5 text-xs font-semibold ${
              tab === id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
            } ${id === "builder" ? hl(activeTarget, "programs-tab-builder") : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "plans" && (
        <div className="space-y-2.5">
          <p className="text-xs text-muted">~200 first-party plans ranked for your gym &amp; goal, plus free classic engines:</p>
          {SIM_OFFICIAL_PLANS.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface p-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-xs font-extrabold text-ink">{p.name}</p>
                  <SimPill tone={p.tier === "Free" ? "mint" : "violet"}>{p.tier}</SimPill>
                </div>
                <p className="text-xs text-muted">
                  {p.weeks} · {p.tags.join(" · ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  update((d) => {
                    d.screen = "today";
                    d.toast = `Activated ${p.name}`;
                  })
                }
                className="shrink-0 min-h-8 rounded-xl bg-raised px-2.5 text-xs font-bold text-ink hover:bg-raised/80"
              >
                Start
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "builder" && (
        <div className={`grid gap-3 ${s.device === "desktop" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-extrabold text-ink">{s.routineDraft.name}</p>
              <button
                type="button"
                onClick={() => update((d) => (d.toast = "Copied Remix link (exercises & sets only, weights stay private)"))}
                className="min-h-8 rounded-lg bg-raised px-2 text-xs font-semibold text-ink"
              >
                Remix link
              </button>
            </div>

            <ul className="space-y-1.5 text-xs">
              {s.routineDraft.exercises.map((id, i) => {
                const ex = SIM_EXERCISES[id] ?? SIM_EXERCISES["bench-press"]!;
                const tag =
                  s.routineDraft.supersetPair && i === 0 ? "A1 · " : s.routineDraft.supersetPair && i === 1 ? "A2 · " : `${i + 1}. `;
                return (
                  <li key={`${id}-${i}`} className="flex items-center justify-between rounded-xl bg-raised px-2.5 py-2">
                    <span className="font-semibold text-ink">
                      <strong className="text-accent">{tag}</strong>
                      {ex.name} ({ex.sets} × {ex.reps})
                    </span>
                    <span className="num text-muted">{fmtWeight(ex, s.unit)}</span>
                  </li>
                );
              })}
            </ul>

            <SimSwitch
              label="Link A1 / A2 antagonist superset"
              sub="Pairs Bench Press + Barbell Row with shorter rest"
              checked={s.routineDraft.supersetPair}
              targetId="builder-toggle-superset"
              activeTarget={activeTarget}
              onToggle={() =>
                update((d) => {
                  d.routineDraft.supersetPair = !d.routineDraft.supersetPair;
                }, "builder-toggle-superset")
              }
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-sim-t="builder-print"
                onClick={() => update((d) => (d.sheet = "printPlan"), "builder-print")}
                className={`min-h-9 rounded-xl bg-raised px-3 text-xs font-semibold text-ink ${hl(activeTarget, "builder-print")}`}
              >
                <Icon name="print" size={13} /> Print 1-page PDF
              </button>
              <button
                type="button"
                data-sim-t="builder-start-routine"
                onClick={() =>
                  update((d) => {
                    d.planIds = [...d.routineDraft.exercises];
                    d.autoSupersets = d.routineDraft.supersetPair;
                    d.screen = "today";
                    d.toast = `Loaded ${d.routineDraft.name} into Today`;
                  }, "builder-start-routine")
                }
                className={`btn-primary min-h-9 rounded-xl px-3 text-xs font-bold ${hl(activeTarget, "builder-start-routine")}`}
              >
                Use this routine today
              </button>
            </div>
          </div>

          {/* Exercise picker side */}
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="text-xs font-bold text-ink">Add exercise (filtered to {SIM_GYMS[s.gymId].name})</p>
            {["lat-pulldown", "cable-lateral-raise", "romanian-deadlift", "plank"].map((id) => {
              const ex = SIM_EXERCISES[id]!;
              const added = s.routineDraft.exercises.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  data-sim-t={id === "lat-pulldown" ? "builder-add-lat" : undefined}
                  onClick={() =>
                    update(
                      (d) => {
                        if (!d.routineDraft.exercises.includes(id)) {
                          d.routineDraft.exercises = [...d.routineDraft.exercises, id];
                          d.toast = `Added ${ex.name}`;
                        }
                      },
                      id === "lat-pulldown" ? "builder-add-lat" : undefined,
                    )
                  }
                  className={`flex w-full items-center justify-between rounded-xl bg-raised px-2.5 py-2 text-left text-xs ${
                    id === "lat-pulldown" ? hl(activeTarget, "builder-add-lat") : ""
                  }`}
                >
                  <span className="font-semibold text-ink">{ex.name}</span>
                  <span className="font-bold text-accent">{added ? "✓ Added" : "+ Add"}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === "library" && (
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-ink">Public Routine Library · Fits my gym ✓</span>
            <SimPill tone="mint">Free</SimPill>
          </div>
          {[
            ["45-Min Garage Upper Superset", "4.9★ (42 ratings) · Muscle · 6 lifts"],
            ["Lunch-Break Barbell 3-Lift", "4.8★ (29 ratings) · Strength · 3 lifts"],
          ].map(([title, meta]) => (
            <div key={title} className="flex items-center justify-between rounded-2xl border border-line bg-surface p-3">
              <div>
                <p className="font-bold text-ink">{title}</p>
                <p className="text-muted">{meta}</p>
              </div>
              <button
                type="button"
                onClick={() => update((d) => (d.toast = `Saved "${title}" to your routines`))}
                className="min-h-8 rounded-xl bg-accent px-2.5 font-bold text-accent-ink"
              >
                Save
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "challenges" && (
        <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2 text-xs">
          <p className="font-bold text-ember uppercase">30-Day Push-Up Challenge · Day 14 of 30</p>
          <p className="text-sm font-extrabold text-ink">Today: 34 push-ups (or 2 sets of 17)</p>
          <p className="text-muted">Runs alongside your main workouts without throwing off chest recovery.</p>
          <button
            type="button"
            onClick={() => update((d) => (d.toast = "Logged Day 14 of 30-Day Push-Up Challenge!"))}
            className="btn-primary min-h-9 rounded-xl px-3.5 font-bold"
          >
            Mark Day 14 complete
          </button>
        </div>
      )}

      {tab === "exercises" && (
        <div className="space-y-2">
          {Object.values(SIM_EXERCISES)
            .slice(0, 5)
            .map((ex) => (
              <div key={ex.id} className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface p-2.5 text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ex.still} alt="" width={40} height={40} className="size-10 rounded-lg bg-raised object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink">{ex.name}</p>
                  <p className="truncate text-muted">
                    {ex.equipment} · ★{ex.masteryStars}/5 mastery
                  </p>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export function SimGymsScreen({ s, activeTarget, update }: ScreenProps) {
  const tab = ["equipment", "finder", "owner", "injury", "modes", "goals"].includes(s.subTab) ? s.subTab : "equipment";
  const gym = SIM_GYMS[s.gymId];

  return (
    <div className="space-y-3 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Gyms &amp; Training Modes</h3>
        <button
          type="button"
          onClick={() => update((d) => (d.screen = "today"))}
          className="min-h-8 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink"
        >
          ‹ Today
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Gym sections">
        {(
          [
            ["equipment", "My gyms"],
            ["finder", "Gym page"],
            ["owner", "For owners"],
            ["injury", "Injury & rehab"],
            ["modes", "Cycle & pregnancy"],
            ["goals", "Goals"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-sim-t={id === "injury" ? "gyms-tab-injury" : undefined}
            aria-pressed={tab === id}
            onClick={() => update((d) => (d.subTab = id), id === "injury" ? "gyms-tab-injury" : undefined)}
            className={`min-h-8 rounded-xl px-2.5 text-xs font-semibold ${
              tab === id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
            } ${id === "injury" ? hl(activeTarget, "gyms-tab-injury") : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "equipment" && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            {(["ironworks", "garage", "hotel"] as const).map((id) => {
              const g = SIM_GYMS[id];
              return (
                <button
                  key={id}
                  type="button"
                  data-sim-t={id === "garage" ? "pick-gym-garage" : undefined}
                  aria-pressed={s.gymId === id}
                  onClick={() => update((d) => (d.gymId = id), id === "garage" ? "pick-gym-garage" : undefined)}
                  className={`rounded-xl p-2 text-left transition-colors ${
                    s.gymId === id ? "bg-accent text-accent-ink" : "bg-surface border border-line text-ink"
                  } ${id === "garage" ? hl(activeTarget, "pick-gym-garage") : ""}`}
                >
                  <span className="block font-bold">{g.name.split(" ")[0]}</span>
                  <span className="block opacity-80">{g.equipmentCount} items</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="font-extrabold text-sm text-ink">{gym.name}</p>
              <SimPill tone="mint">GPS auto-switch</SimPill>
            </div>
            <p className="text-muted">{gym.equipment.join(" · ")}</p>
            <p className="text-muted">
              Plates ({s.unit}):{" "}
              <strong className="num text-ink">
                {(s.unit === "kg" ? gym.platesKg : gym.platesLb).join(", ") || "Dumbbells & bodyweight"}
              </strong>
              {gym.bumper ? " · Full-diameter bumpers" : ""}
            </p>
            <button
              type="button"
              onClick={() => update((d) => (d.toast = `Copied shareable setup link for ${gym.name}`))}
              className="min-h-8 rounded-lg bg-raised px-2.5 font-semibold text-ink"
            >
              Share gym setup link
            </button>
          </div>

          {gym.buyNext && (
            <div className="rounded-2xl border border-line bg-surface p-3 space-y-1">
              <p className="font-bold text-cyan">What to buy next · +{gym.buyNext.unlocks} exercises</p>
              <p className="font-semibold text-ink">{gym.buyNext.item}</p>
              <p className="text-muted">{gym.buyNext.why}</p>
            </div>
          )}
        </div>
      )}

      {tab === "finder" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="font-extrabold text-sm text-ink">Ironworks Downtown</p>
              <SimPill tone="mint">Open now · 0.4 km</SimPill>
            </div>
            <p className="text-muted">
              {SIM_GYMS.ironworks.chain} · {SIM_GYMS.ironworks.dayPass}
            </p>
            <p className="text-muted">Amenities: {SIM_GYMS.ironworks.amenities.join(" · ")}</p>
            <p className="rounded-lg bg-cyan/15 p-2 text-ink">
              <strong>Gym news:</strong> {SIM_GYMS.ironworks.announcement}
            </p>
            <p className="rounded-lg bg-ember/15 p-2 text-ink">
              <strong>Out of order:</strong> {SIM_GYMS.ironworks.broken}
            </p>
            <p className="text-muted">Classes today: 18:00 Olympic Lifting Club · Trainers: Coach Jordan (4.9★)</p>
            <button
              type="button"
              onClick={() => update((d) => (d.toast = "Reported machine problem to Ironworks staff; workouts will route around it"))}
              className="min-h-8 rounded-lg bg-raised px-2.5 font-semibold text-ink"
            >
              Report broken machine
            </button>
          </div>
        </div>
      )}

      {tab === "owner" && (
        <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2 text-xs">
          <p className="font-bold text-violet uppercase">Verified Gym Owner &amp; Staff Tools</p>
          <p className="text-ink font-semibold">Ironworks Downtown · 142 Liftsmith members active this month</p>
          <ul className="space-y-1 text-muted">
            <li>• Starter QR Program: &ldquo;Ironworks Floor Tour (3-day machine &amp; barbell intro)&rdquo;</li>
            <li>• Insights: Peak rack demand Tue/Thu 17:00–19:00 · 1 repair report open</li>
            <li>• Website widget: Live equipment list &amp; class timetable embed ready</li>
          </ul>
        </div>
      )}

      {tab === "injury" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <SimSwitch
              label="Protect Left Shoulder (Sensitive)"
              sub="Swaps overhead & deep-stretch presses for neutral-angle Landmine Press; keeps pain-free pulls"
              checked={s.injuryShoulder}
              targetId="toggle-shoulder-injury"
              activeTarget={activeTarget}
              onToggle={() => update((d) => (d.injuryShoulder = !d.injuryShoulder), "toggle-shoulder-injury")}
            />
          </div>
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <p className="font-bold text-ink">Rehab Pathways</p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["self", "Gentle self-rehab"],
                  ["physio", "From your physio"],
                  ["done", "Graduated"],
                  ["ended", "Block returned"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={s.rehabMode === mode}
                  onClick={() => update((d) => (d.rehabMode = mode))}
                  className={`min-h-8 rounded-lg px-2.5 font-semibold ${
                    s.rehabMode === mode ? "bg-accent text-accent-ink" : "bg-raised text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-muted">
              {s.rehabMode === "self" && "Gentle isometric external rotations & scapular glides (no physio account required)."}
              {s.rehabMode === "physio" && "Assigned by Dr. Patel · Pain-gated Phase 2 protocol active on Today."}
              {s.rehabMode === "done" && "Rehab graduated! Maintenance shoulder warm-up folded cleanly into your main split."}
              {s.rehabMode === "ended" && "Clinician closed the rehab program; your adaptive 4-day split resumed seamlessly."}
              {s.rehabMode === "none" && "Pick a rehab mode above to preview how Liftsmith handles recovery."}
            </p>
          </div>
        </div>
      )}

      {tab === "modes" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
            <p className="font-bold text-ink">Cycle-Aware Readiness (Private, optional)</p>
            <p className="text-muted">
              Current: <strong className="text-ink">{s.cyclePhase === "luteal" ? "Late luteal (gentler RIR target)" : "Follicular"}</strong>{" "}
              — factors temperature &amp; energy shifts into Today&apos;s call without overriding how you actually feel.
            </p>
            <button
              type="button"
              onClick={() => update((d) => (d.cyclePhase = d.cyclePhase === "luteal" ? "follicular" : "luteal"))}
              className="min-h-8 rounded-lg bg-raised px-2.5 font-semibold text-ink"
            >
              Toggle Follicular / Luteal
            </button>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
            <p className="font-bold text-ink">Pregnancy &amp; Postpartum Mode</p>
            <p className="text-muted">
              Replaces flat supine &amp; heavy Valsalva lifts with incline/supported variations, removes max-effort prompts and guides
              gradual postpartum return.
            </p>
          </div>
        </div>
      )}

      {tab === "goals" && (
        <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2 text-xs">
          <p className="font-bold text-mint uppercase">Goal Planner · Barbell Bench Press</p>
          <p className="num text-lg font-extrabold text-ink">Current 106.5 kg → Goal {s.goalTargetKg} kg (~6 weeks at +0.6 kg/wk)</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => update((d) => (d.goalTargetKg += 2.5))}
              className="min-h-8 rounded-lg bg-raised px-2.5 font-semibold text-ink"
            >
              Raise goal +2.5 kg
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SimFriendsScreen({ s, activeTarget, update }: ScreenProps) {
  const tab = ["feed", "club", "challenges", "profile", "invite"].includes(s.subTab) ? s.subTab : "feed";

  return (
    <div className="space-y-3 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Friends &amp; Clubs</h3>
        <button
          type="button"
          data-sim-t="gym-checkin"
          onClick={() =>
            update((d) => {
              d.checkedIn = true;
              d.toast = "Checked in at Ironworks Downtown";
            }, "gym-checkin")
          }
          className={`min-h-8 rounded-xl px-2.5 text-xs font-bold ${
            s.checkedIn ? "bg-mint/20 text-ink" : "bg-raised text-ink"
          } ${hl(activeTarget, "gym-checkin")}`}
        >
          {s.checkedIn ? "✓ Checked in" : "Check in at gym"}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Friends tabs">
        {(
          [
            ["feed", "Feed"],
            ["club", "Club"],
            ["challenges", "Leaderboards"],
            ["profile", "Profile"],
            ["invite", "Invite → Pro"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-sim-t={id === "club" ? "friends-tab-club" : id === "invite" ? "friends-tab-invite" : undefined}
            aria-pressed={tab === id}
            onClick={() =>
              update((d) => (d.subTab = id), id === "club" ? "friends-tab-club" : id === "invite" ? "friends-tab-invite" : undefined)
            }
            className={`min-h-8 rounded-xl px-2.5 text-xs font-semibold ${
              tab === id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
            } ${id === "club" ? hl(activeTarget, "friends-tab-club") : id === "invite" ? hl(activeTarget, "friends-tab-invite") : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "feed" && (
        <div className="space-y-3 text-xs">
          {SIM_FRIENDS.map((f) => {
            const cheered = s.cheeredIds.includes(f.id);
            return (
              <div key={f.id} className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-ink">
                    {f.name} <span className="font-normal text-muted">{f.handle}</span>
                  </p>
                  <span className="num text-ember font-bold">{f.streak}w 🔥</span>
                </div>
                {f.live && <p className="font-semibold text-mint">● {f.live}</p>}
                <p className="text-ink">{f.workout}</p>
                <p className="text-cyan font-semibold">{f.pr}</p>
                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    data-sim-t={f.id === "maya" ? "cheer-maya" : undefined}
                    onClick={() =>
                      update(
                        (d) => {
                          if (!d.cheeredIds.includes(f.id)) d.cheeredIds = [...d.cheeredIds, f.id];
                          d.toast = f.live ? `Sent live cheer to ${f.name}'s workout screen!` : `Cheered ${f.name}!`;
                        },
                        f.id === "maya" ? "cheer-maya" : undefined,
                      )
                    }
                    className={`min-h-8 rounded-lg px-2.5 font-bold ${
                      cheered ? "bg-mint/20 text-ink" : "bg-raised text-ink"
                    } ${f.id === "maya" ? hl(activeTarget, "cheer-maya") : ""}`}
                  >
                    {cheered ? "✓ Cheered" : f.live ? "Send live cheer" : "Cheer"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "club" && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-extrabold text-sm text-ink">Northside Barbell Club (18 lifters)</p>
              <SimPill tone="violet">Club leader Pro ✓</SimPill>
            </div>
            {s.clubMessages.map((m, idx) => (
              <div key={idx} className="rounded-xl bg-raised p-2">
                <p className="text-ink">
                  <strong>{m.author}:</strong> {m.text}
                </p>
                {m.gif && <p className="mt-1 rounded bg-surface px-2 py-1 font-semibold text-cyan">[GIF: {m.gif}]</p>}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                update((d) => {
                  d.clubMessages = [...d.clubMessages, { author: "Sam", text: "On my way!", gif: "Chalk clap GIF" }];
                })
              }
              className="min-h-8 rounded-lg bg-raised px-2.5 font-semibold text-ink"
            >
              + Post reaction GIF
            </button>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-3 space-y-1.5">
            <p className="font-bold text-ink">Crew Session · Saturday 10:00 @ Ironworks</p>
            <p className="text-muted">Maya, Devon and 3 others · Shared warm-up &amp; combined crew summary card.</p>
            <button
              type="button"
              data-sim-t="join-crew"
              onClick={() =>
                update((d) => {
                  d.joinedCrew = true;
                  d.toast = "Joined Saturday 10:00 Crew Session!";
                }, "join-crew")
              }
              className={`btn-primary min-h-8 rounded-lg px-3 font-bold ${hl(activeTarget, "join-crew")}`}
            >
              {s.joinedCrew ? "✓ In the crew (6 lifters)" : "Join crew session"}
            </button>
          </div>
        </div>
      )}

      {tab === "challenges" && (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2 text-xs">
          <p className="font-bold text-ember uppercase">December Consistency Leaderboard</p>
          <p className="text-ink">1. Maya Chen — 4 / 4 sessions (19w streak)</p>
          <p className="text-ink font-bold">2. Sam Rivera (You) — 3 / 4 sessions (14w streak)</p>
          <p className="text-muted">3. Elena Rossi — 3 / 3 sessions (12w streak)</p>
        </div>
      )}

      {tab === "profile" && (
        <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2 text-xs">
          <p className="font-extrabold text-sm text-ink">Sam Rivera (@samrivera)</p>
          <p className="text-muted">&ldquo;Building steady strength · Home gym &amp; Ironworks Downtown&rdquo;</p>
          <p className="text-cyan">Public profile: getliftsmith.com/u/samrivera/</p>
          <p className="text-muted">Safety controls: Block, Mute and 3-report community moderation built in.</p>
        </div>
      )}

      {tab === "invite" && (
        <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-2 text-xs">
          <p className="font-bold text-mint uppercase">Invite Friends, Both Get 1 Month of Pro</p>
          <p className="font-mono text-ink">www.getliftsmith.com/invite/SAM2026</p>
          <p className="text-muted">
            Devon Brooks: <strong className="text-ink">3 / 3 workouts done — 1 month Pro unlocked!</strong>
          </p>
          <p className="text-muted">
            Chris K.: <strong className="text-ink">2 / 3 workouts done</strong> (1 session away)
          </p>
          <button
            type="button"
            onClick={() => update((d) => (d.sheet = "shareCard"))}
            className="btn-primary min-h-9 rounded-xl px-3 font-bold"
          >
            Preview invite share card
          </button>
        </div>
      )}
    </div>
  );
}

export function SimCoachingScreen({ s, activeTarget, update }: ScreenProps) {
  const tab = ["trainer", "video", "checkins", "programs", "chat", "business", "physio", "school", "teamSession"].includes(s.subTab)
    ? s.subTab
    : "trainer";

  return (
    <div className="space-y-3 p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Coaching</h3>
        <SimPill tone="violet">Trainer · Physio · School</SimPill>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Coaching views">
        {(
          [
            ["trainer", "Clients"],
            ["video", "Form video"],
            ["checkins", "Check-ins"],
            ["programs", "Programs"],
            ["chat", "Chat & voice"],
            ["business", "Stripe & reviews"],
            ["physio", "Physio"],
            ["school", "School team"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-sim-t={
              id === "video" ? "coach-tab-video" : id === "physio" ? "coach-tab-physio" : id === "school" ? "coach-tab-school" : undefined
            }
            aria-pressed={tab === id}
            onClick={() =>
              update(
                (d) => (d.subTab = id),
                id === "video"
                  ? "coach-tab-video"
                  : id === "physio"
                    ? "coach-tab-physio"
                    : id === "school"
                      ? "coach-tab-school"
                      : undefined,
              )
            }
            className={`min-h-8 rounded-xl px-2.5 text-xs font-semibold ${
              tab === id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
            } ${
              id === "video"
                ? hl(activeTarget, "coach-tab-video")
                : id === "physio"
                  ? hl(activeTarget, "coach-tab-physio")
                  : id === "school"
                    ? hl(activeTarget, "coach-tab-school")
                    : ""
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "trainer" && (
        <div className="space-y-2.5 text-xs">
          {SIM_CLIENTS.map((c) => (
            <div key={c.id} className="rounded-2xl border border-line bg-surface p-3 space-y-1">
              <div className="flex items-center justify-between">
                <p className="font-extrabold text-sm text-ink">{c.name}</p>
                <span className="font-semibold text-mint">{c.compliance}</span>
              </div>
              <p className="text-muted">{c.program}</p>
              <p className="text-cyan font-semibold">{c.status}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "video" && (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <p className="font-bold text-ink">Alex Mercer · Back Squat 105 kg × 5</p>
            <SimPill tone="cyan">Private signed clip</SimPill>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-raised p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/stills/back-squat.webp" alt="" width={56} height={56} className="size-14 rounded-lg object-cover" />
            <div className="space-y-1">
              <p className="num font-bold text-ink">
                Timestamp {s.videoTime} / 0:24 · Speed {s.videoSpeed}
              </p>
              <div className="flex gap-1.5">
                {(["0.25x", "0.5x", "1x"] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    data-sim-t={sp === "0.25x" ? "video-speed-quarter" : undefined}
                    aria-pressed={s.videoSpeed === sp}
                    onClick={() => update((d) => (d.videoSpeed = sp), sp === "0.25x" ? "video-speed-quarter" : undefined)}
                    className={`min-h-7 rounded-lg px-2 font-bold ${
                      s.videoSpeed === sp ? "bg-accent text-accent-ink" : "bg-surface text-ink"
                    } ${sp === "0.25x" ? hl(activeTarget, "video-speed-quarter") : ""}`}
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            {s.videoPins.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => update((d) => (d.videoTime = p.at))}
                className="block w-full rounded-xl bg-raised px-2.5 py-1.5 text-left text-ink"
              >
                <strong className="num text-accent">{p.at}</strong> — {p.note}
              </button>
            ))}
          </div>
          <button
            type="button"
            data-sim-t="video-pin-cue"
            onClick={() =>
              update((d) => {
                if (!d.videoPins.some((p) => p.at === "0:11")) {
                  d.videoPins = [...d.videoPins, { at: "0:11", note: "Strong chest drive through the sticking point!" }];
                  d.videoTime = "0:11";
                }
              }, "video-pin-cue")
            }
            className={`btn-primary min-h-9 w-full rounded-xl font-bold ${hl(activeTarget, "video-pin-cue")}`}
          >
            + Pin coaching note at 0:11
          </button>
        </div>
      )}

      {tab === "checkins" && (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2 text-xs">
          <p className="font-bold text-ink">Weekly Check-In · Alex Mercer</p>
          <p className="text-muted">
            Body weight: <strong className="text-ink">79.4 kg</strong> (−0.4 kg/wk trend) · Sleep: 4.5/5 · Soreness: 2/5
          </p>
          <p className="text-muted">
            Nutrition targets set by coach: <strong className="text-ink">175 g protein · 2,450 kcal</strong>
          </p>
          <p className="text-cyan">2 check-in photos attached (private to you, auto-deleted after 24 check-ins).</p>
        </div>
      )}

      {tab === "programs" && (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2 text-xs">
          <p className="font-bold text-ink">Upper / Lower Hypertrophy · 3 Phases</p>
          <p className="text-muted">Phase 1 Accumulation (3 RIR) → Phase 2 Build (1–2 RIR) → Phase 3 Peak + Deload</p>
          <p className="rounded-xl bg-raised p-2 text-ink">
            <strong>Alex&apos;s personal copy:</strong> Day 2 swapped Back Squat → Hack Squat for knee comfort without changing other
            clients.
          </p>
        </div>
      )}

      {tab === "chat" && (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2 text-xs">
          <p className="font-bold text-ink">Coach Chat Dock &amp; Client Sharing Controls</p>
          <div className="rounded-xl bg-raised p-2">
            <p className="text-ink">
              <strong>Coach Jordan (Voice note · 0:18):</strong> ▶ &ldquo;Depth on set 3 looked dialled in — bump +2.5 kg Friday.&rdquo;
            </p>
          </div>
          <p className="text-muted">
            Client shares: Workouts ✓ · Readiness ✓ · Body weight &amp; 3D figure ✓ (Progress photos never leave client&apos;s phone).
          </p>
        </div>
      )}

      {tab === "business" && (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2 text-xs">
          <p className="font-bold text-mint">Trainer Directory · 4.9★ (14 client reviews · 12/13 trained in last 14d)</p>
          <p className="text-muted">• Bookings: Thu 16:00 Alex (1-on-1 floor session) · Fri 11:00 Priya (Rehab review)</p>
          <p className="text-muted">• Payments: Stripe Connect active · Programs sold on website (/coach-programs/)</p>
        </div>
      )}

      {tab === "physio" && (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2.5 text-xs">
          <p className="font-bold text-cyan uppercase">Physio Rehab · Priya Nair (Patellar Tendon)</p>
          <p className="text-ink font-semibold">
            Current: Phase {s.rehabPhase} of 3 · Next-day pain: {s.rehabPain}/10 (Threshold ≤ 3/10)
          </p>
          <p className="text-muted">Shaped exercises: Tempo Spanish Squat (3 s down, 2 s isometric hold, stop above 3/10 pain).</p>
          <button
            type="button"
            data-sim-t="rehab-advance-phase"
            onClick={() =>
              update((d) => {
                d.rehabPhase = 3;
                d.toast = "Advanced Priya to Phase 3 (Progressive Barbell Loading)";
              }, "rehab-advance-phase")
            }
            className={`btn-primary min-h-9 rounded-xl px-3 font-bold ${hl(activeTarget, "rehab-advance-phase")}`}
          >
            {s.rehabPhase >= 3 ? "✓ Phase 3 Progressive Loading active" : "Advance Phase 2 → Phase 3"}
          </button>
        </div>
      )}

      {(tab === "school" || tab === "teamSession") && (
        <div className="rounded-2xl border border-line bg-surface p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <p className="font-bold text-ink">Oakridge Wolves Varsity (28 athletes)</p>
            <SimPill tone="mint">Free for high schools</SimPill>
          </div>
          <p className="text-muted">Assigned season block: Winter Off-Season Power (Mon / Wed / Fri).</p>
          <div className="rounded-xl bg-raised p-2.5 space-y-1">
            <p className="font-bold text-cyan">Shared Weight-Room Tablet · Rack #2 Rotation</p>
            <p className="text-ink">Up now: J. Alvarez (85 kg × 5) · On deck: T. Park (92.5 kg × 5) · K. Singh (80 kg × 5)</p>
          </div>
        </div>
      )}
    </div>
  );
}
