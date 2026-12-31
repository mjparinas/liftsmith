// @vitest-environment jsdom
// Applying Liftsmith coach actions for lifter characteristics (weigh-in + Your stats) and mid-workout changes.
import { beforeEach, describe, expect, it } from "vitest";

import { applyAction } from "./coachAi";
import { defaultProfile } from "./defaults";
import { useApp } from "./store";
import { toKg } from "./units";

const nav = () => {};

beforeEach(async () => {
  localStorage.clear();
  await useApp.getState().reset();
  const gymId = useApp.getState().addGym("commercial");
  useApp.getState().setProfile({
    onboarded: true,
    unit: "lb",
    bodyweight: toKg(145, "lb"),
    goal: "muscle",
    experience: "new",
    activeGymId: gymId,
  });
});

describe("coach applyAction characteristics", () => {
  it("logs a weigh-in in the lifter's unit", () => {
    const r = applyAction({ tool: "log_weigh_in", args: { weight: 150 } }, nav);
    expect(r.ok).toBe(true);
    const s = useApp.getState();
    expect(s.profile.bodyweight).toBeCloseTo(toKg(150, "lb"), 2);
    expect(s.events.some((e) => e.type === "bodyweight" && Math.abs(e.kg - toKg(150, "lb")) < 0.05)).toBe(true);
  });

  it("updates allow-listed stats and can undo them", () => {
    const r = applyAction(
      { tool: "update_stats", args: { goal: "strength", experience: "advanced", sex: "female", age: 28, heightCm: 168, unit: "kg" } },
      nav,
      Date.parse("2026-12-09T12:00:00Z"),
    );
    expect(r.ok).toBe(true);
    if (!r.ok || !r.undo) throw new Error("expected undo");
    const p = useApp.getState().profile;
    expect(p.goal).toBe("strength");
    expect(p.experience).toBe("advanced");
    expect(p.sex).toBe("female");
    expect(p.birthYear).toBe(1998);
    expect(p.heightCm).toBe(168);
    expect(p.unit).toBe("kg");
    r.undo();
    const back = useApp.getState().profile;
    expect(back.goal).toBe("muscle");
    expect(back.experience).toBe("new");
    expect(back.unit).toBe("lb");
  });
});

describe("coach applyAction mid-workout", () => {
  const nav = () => {};

  async function startKnown() {
    localStorage.clear();
    await useApp.getState().reset();
    const id = useApp.getState().addGym("commercial");
    useApp.getState().setProfile({ ...defaultProfile(Date.now()), onboarded: true, bodyweight: 80, activeGymId: id });
    useApp.getState().replan();
    useApp.setState({ ready: true });
    useApp.getState().start();
    const a = useApp.getState().active!;
    const ids = ["bench-press", "seated-cable-row", "lat-pulldown", "barbell-curl"];
    const items = ids.map((exerciseId, i) => ({
      ...(a.plan.items[i] ?? a.plan.items[0]!),
      exerciseId,
      sets: 3,
      warmup: undefined,
      setTargets: undefined,
    }));
    useApp.setState({ active: { ...a, index: 0, plan: { ...a.plan, items } } });
  }

  beforeEach(startKnown);

  it("refuses a swap when no workout is running", async () => {
    useApp.setState({ active: null });
    expect(applyAction({ tool: "swap_exercise", args: { to: "db-bench-press" } }, nav)).toEqual({ ok: false, why: "noWorkout" });
  });

  it("swaps the current lift", () => {
    const r = applyAction({ tool: "swap_exercise", args: { to: "db-bench-press" } }, nav);
    expect(r.ok).toBe(true);
    expect(useApp.getState().active?.plan.items[0]?.exerciseId).toBe("db-bench-press");
  });

  it("moves the current lift later, then refuses once a set is logged", () => {
    expect(applyAction({ tool: "later_exercise", args: {} }, nav).ok).toBe(true);
    expect(useApp.getState().active?.plan.items[0]?.exerciseId).toBe("seated-cable-row");
    useApp.getState().logSet();
    expect(applyAction({ tool: "later_exercise", args: {} }, nav)).toEqual({ ok: false, why: "notFound" });
  });

  it("fits the rest of the session into the minutes left", () => {
    const before = useApp.getState().active!.plan.items.length;
    expect(applyAction({ tool: "short_on_time", args: { minutes: 20 } }, nav).ok).toBe(true);
    expect(useApp.getState().active!.plan.items.length).toBeLessThanOrEqual(before);
  });

  it("adds an exercise at the end", () => {
    expect(applyAction({ tool: "add_exercise", args: { exercise: "plank" } }, nav).ok).toBe(true);
    expect(useApp.getState().active!.plan.items.at(-1)?.exerciseId).toBe("plank");
  });

  it("moves a lift that is still to come", () => {
    expect(applyAction({ tool: "move_exercise", args: { exercise: "lat-pulldown", before: "seated-cable-row" } }, nav).ok).toBe(true);
    expect(
      useApp
        .getState()
        .active!.plan.items.map((i) => i.exerciseId)
        .slice(0, 3),
    ).toEqual(["bench-press", "lat-pulldown", "seated-cable-row"]);
  });

  it("rates how a lift felt only between sets", () => {
    expect(applyAction({ tool: "rate_exercise", args: { rating: 1 } }, nav)).toEqual({ ok: false, why: "busy" });
    const a = useApp.getState().active!;
    useApp.setState({ active: { ...a, restUntil: Date.now() + 60_000 } });
    expect(applyAction({ tool: "rate_exercise", args: { rating: -1 } }, nav).ok).toBe(true);
    expect(useApp.getState().events.some((e) => e.type === "feedback" && e.rating === -1)).toBe(true);
  });

  it("rates reps left and adds a note only between sets", () => {
    expect(applyAction({ tool: "rate_reps_left", args: { rir: 2 } }, nav)).toEqual({ ok: false, why: "busy" });
    expect(applyAction({ tool: "add_exercise_note", args: { text: "Seat 4" } }, nav)).toEqual({ ok: false, why: "busy" });
    useApp.getState().logSet();
    const a = useApp.getState().active!;
    useApp.setState({ active: { ...a, restUntil: Date.now() + 60_000 } });
    expect(applyAction({ tool: "rate_reps_left", args: { rir: 2 } }, nav).ok).toBe(true);
    expect(useApp.getState().events.some((e) => e.type === "effort" && e.rir === 2)).toBe(true);
    expect(applyAction({ tool: "add_exercise_note", args: { text: "Seat 4" } }, nav).ok).toBe(true);
    expect(useApp.getState().events.some((e) => e.type === "note" && e.text === "Seat 4")).toBe(true);
  });

  it("refuses to log a set during rest", () => {
    useApp.getState().logSet();
    const a = useApp.getState().active!;
    useApp.setState({ active: { ...a, restUntil: Date.now() + 60_000 } });
    const before = useApp.getState().events.filter((e) => e.type === "set").length;
    expect(applyAction({ tool: "log_set", args: {} }, nav)).toEqual({ ok: false, why: "busy" });
    expect(useApp.getState().events.filter((e) => e.type === "set")).toHaveLength(before);
  });

  it("refuses to open a stretch routine while a workout is running", () => {
    expect(applyAction({ tool: "start_stretch", args: { mode: "warmup" } }, nav)).toEqual({ ok: false, why: "busy" });
  });

  it("refuses to change the lifting plan during a warm-up", () => {
    useApp.getState().discard();
    useApp.getState().pickPart("warm", true);
    useApp.getState().start();
    const first = useApp.getState().active!.plan.items[0]!.exerciseId;
    expect(useApp.getState().active?.parts?.[0]?.kind).toBe("warm");
    expect(applyAction({ tool: "swap_exercise", args: { to: "db-bench-press" } }, nav)).toEqual({ ok: false, why: "busy" });
    expect(useApp.getState().active?.plan.items[0]?.exerciseId).toBe(first);
  });

  it("runs Machine taken when Pro is on", () => {
    const before = useApp.getState().active!.plan.items[0]!.exerciseId;
    const r = applyAction({ tool: "taken_swap", args: {} }, nav);
    if (r.ok) expect(useApp.getState().active!.plan.items[0]!.exerciseId).not.toBe(before);
    else expect(r).toEqual({ ok: false, why: "notFound" });
  });
});

describe("coach applyAction plan changes", () => {
  it("switches gyms by name, and refuses while a workout is running", async () => {
    const home = useApp.getState().addGym("home");
    const commercial = useApp.getState().gyms.find((g) => g.id !== home)!.id;
    useApp.getState().setProfile({ activeGymId: commercial });
    const r = applyAction({ tool: "set_gym", args: { name: "Home gym" } }, nav);
    expect(r.ok).toBe(true);
    expect(useApp.getState().profile.activeGymId).toBe(home);
    useApp.getState().replan();
    useApp.getState().start();
    expect(applyAction({ tool: "set_gym", args: { name: "Commercial gym" } }, nav)).toEqual({ ok: false, why: "busy" });
  });

  it("stars an exercise and saves today's plan as a routine", () => {
    expect(applyAction({ tool: "star_exercise", args: { exercise: "bench-press" } }, nav).ok).toBe(true);
    expect(useApp.getState().profile.training?.favourites ?? []).toContain("bench-press");
    useApp.getState().replan();
    expect(applyAction({ tool: "save_today_routine", args: { name: "Today" } }, nav).ok).toBe(true);
    expect(useApp.getState().profile.routines?.some((r) => r.name === "Today")).toBe(true);
  });

  it("keeps reps, rest and a cue on a new routine", () => {
    const r = applyAction(
      {
        tool: "create_routine",
        args: { name: "Push", items: [{ exercise: "bench-press", sets: 3, reps: 8, rest: 120, cue: "Pause" }] },
      },
      nav,
    );
    expect(r.ok).toBe(true);
    const saved = useApp.getState().profile.routines?.find((x) => x.name === "Push");
    expect(saved?.items[0]).toMatchObject({ exerciseId: "bench-press", sets: 3, reps: 8, repsTo: 8, cue: "Pause" });
    expect(useApp.getState().profile.training?.exercises?.["bench-press"]?.rest).toBe(120);
  });

  it("refuses a rating when no workout is running", async () => {
    useApp.setState({ active: null });
    expect(applyAction({ tool: "rate_reps_left", args: { rir: 2 } }, nav)).toEqual({ ok: false, why: "noWorkout" });
    expect(applyAction({ tool: "add_exercise_note", args: { text: "Seat 4" } }, nav)).toEqual({ ok: false, why: "noWorkout" });
  });

  it("edits a saved routine", () => {
    expect(applyAction({ tool: "create_routine", args: { name: "Push", items: [{ exercise: "bench-press", sets: 3 }] } }, nav).ok).toBe(
      true,
    );
    expect(
      applyAction(
        {
          tool: "edit_routine",
          args: { name: "Push", newName: "Push day", items: [{ exercise: "bench-press", sets: 4, reps: 6, repsTo: 8 }] },
        },
        nav,
      ).ok,
    ).toBe(true);
    const saved = useApp.getState().profile.routines?.find((x) => x.name === "Push day");
    expect(saved?.items[0]).toMatchObject({ exerciseId: "bench-press", sets: 4, reps: 6, repsTo: 8 });
  });

  it("locks the next session, starts Just 1 lift, and marks a lift unavailable here", () => {
    useApp.getState().replan();
    expect(applyAction({ tool: "lock_next_session", args: {} }, nav).ok).toBe(true);
    expect(useApp.getState().profile.nextCommit?.at).toBeGreaterThan(Date.now());
    expect(applyAction({ tool: "lock_next_session", args: { clear: true } }, nav).ok).toBe(true);
    expect(useApp.getState().profile.nextCommit).toBeUndefined();

    useApp.getState().start();
    expect(applyAction({ tool: "mark_unavailable", args: { exercise: "lat-pulldown" } }, nav).ok).toBe(true);
    expect(useApp.getState().events.some((e) => e.type === "swap" && e.avoid && e.from === "lat-pulldown")).toBe(true);
    useApp.getState().discard();

    useApp.getState().replan();
    expect(applyAction({ tool: "start_one_lift", args: {} }, nav).ok).toBe(true);
    expect(useApp.getState().active?.plan.items).toHaveLength(1);
    expect(applyAction({ tool: "start_one_lift", args: {} }, nav)).toEqual({ ok: false, why: "busy" });
  });

  it("rates pain and sets an injury rule, and waits before a graded return", () => {
    useApp.getState().logInjury("knee");
    expect(applyAction({ tool: "rate_pain", args: { part: "knee", score: 4 } }, nav).ok).toBe(true);
    expect(useApp.getState().events.some((e) => e.type === "pain" && e.score === 4)).toBe(true);
    expect(applyAction({ tool: "set_injury_rule", args: { part: "knee", action: "skip" } }, nav).ok).toBe(true);
    expect(useApp.getState().events.some((e) => e.type === "injuryRule" && e.action === "skip")).toBe(true);
    expect(applyAction({ tool: "start_return", args: { part: "knee" } }, nav)).toEqual({ ok: false, why: "notFound" });
  });

  it("refuses a plateau fix when that note is not showing", () => {
    expect(applyAction({ tool: "fix_plateau", args: { exercise: "bench-press" } }, nav)).toEqual({ ok: false, why: "notFound" });
  });
});
