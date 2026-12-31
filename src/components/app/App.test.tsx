// @vitest-environment jsdom
// Integration test: the whole app from first run to a finished workout, through the real store
// and IndexedDB (fake-indexeddb), the way a lifter uses it.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setBillingLive } from "@/lib/billing";
import { exercise } from "@/lib/exercises";
import { HOLD_DELAY, repeatGap } from "@/lib/holdRepeat";
import { PRO_PRICING_HASH } from "@/lib/site";
import { useApp } from "@/lib/store";
import { makeSet } from "@/test/factories";

import { App } from "./App";
import { finishOnboarding } from "./onboardTest";

// jsdom has no canvas.
vi.mock("canvas-confetti", () => ({ default: () => {} }));

beforeEach(async () => {
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  window.scrollTo = () => {};
  location.hash = "";
  await useApp.getState().reset();
  useApp.setState({ ready: false });
});
afterEach(cleanup);

async function onboard(user: ReturnType<typeof userEvent.setup>, gym = /Commercial gym/) {
  render(<App />);
  await user.click(await screen.findByRole("button", { name: "Get started" }));
  await screen.findByText("What are you training for?");
  await finishOnboarding(user, gym);
}

describe("setup in another language", () => {
  it("runs the setup wizard in the profile's language", async () => {
    const user = userEvent.setup();
    useApp.getState().setProfile({ language: "fr" });
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Commencer" }));
    expect(await screen.findByText("Quel est votre objectif ?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Prendre du muscle/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continuer" }));
    expect(await screen.findByText("Où vous entraînez-vous ?")).toBeInTheDocument();
  });
});

describe("welcome screen", () => {
  it("greets a new install before the first question, with sign-in for an existing account", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByText("Training that adapts to you")).toBeInTheDocument();
    expect(screen.queryByText("What are you training for?")).toBeNull();
    await user.click(screen.getByRole("button", { name: "I already have an account" }));
    expect(await screen.findByRole("dialog", { name: "Sign in or create account" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(screen.getByRole("button", { name: "Get started" }));
    expect(await screen.findByText("What are you training for?")).toBeInTheDocument();
    // Sign-in lives on the welcome screen only, so the goal step has no second button for it.
    expect(screen.queryByRole("button", { name: /Sign in/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(await screen.findByRole("button", { name: "Get started" })).toBeInTheDocument();
  });
});

describe("Pro trial offer", () => {
  afterEach(() => setBillingLive(false));

  it("opens Pro after first setup from the website pricing link", async () => {
    const user = userEvent.setup();
    location.hash = PRO_PRICING_HASH;
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Get started" }));
    await screen.findByText("What are you training for?");
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /Commercial gym/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: "Start training" }));
    expect(await screen.findByRole("heading", { name: "Liftsmith Pro" })).toBeInTheDocument();
    expect(location.hash).toBe(PRO_PRICING_HASH);
  });

  it("shows no priced offer while billing isn't live", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Get started" }));
    await screen.findByText("What are you training for?");
    await finishOnboarding(user, /Commercial gym/);
    expect(screen.queryByText(/Start free trial/)).not.toBeInTheDocument();
    expect(useApp.getState().profile.pro).toBeUndefined();
  });

  it("ends first-run setup with the store's trial offer, yearly first, and a free plan to fall back on", async () => {
    setBillingLive(true, null, [
      { plan: "annual", price: "$39.99", perMonth: "$3.33", trialDays: 14 },
      { plan: "monthly", price: "$6.99", trialDays: 14 },
    ]);
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Get started" }));
    await screen.findByText("What are you training for?");
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /Commercial gym/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await screen.findByText("Try Pro free for 14 days");
    const plans = screen.getAllByRole("button", { name: /free trial/ });
    expect(plans[0].textContent).toMatch(/Yearly/);
    expect(plans[0].textContent).toMatch(/then \$39\.99 a year/);
    expect(screen.getByRole("button", { name: "Restore purchases" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Not now, keep the free plan" }));
    await screen.findByText("Today's workout");
    // No Pro: Today follows the free classic 5x5, the recovery map is locked, and there's no Pro badge.
    expect(screen.queryByTestId("pro-badge")).not.toBeInTheDocument();
    expect(useApp.getState().profile.pro).toMatchObject({ declinedAt: expect.any(Number) });
    expect(useApp.getState().profile.planSource).toMatchObject({ kind: "program", id: "classic-5x5" });
    expect(useApp.getState().profile.proPlan).toEqual({ kind: "adaptive" });
    await user.click(screen.getByRole("button", { name: "Body" }));
    // Without Pro the Body tab opens on Health (free); Muscles is the locked recovery map.
    expect(await screen.findByTestId("body-health")).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByTestId("body-muscles"));
    expect(await screen.findByText("The recovery map is part of Pro")).toBeInTheDocument();
    // Pro arrives (a purchase, a restore): their adaptive plan comes back.
    act(() =>
      setBillingLive(true, { active: true, trial: true, plan: "annual", expiresAt: Date.now() + 14 * 86_400_000, willRenew: true }),
    );
    await waitFor(() => expect(useApp.getState().profile.planSource).toEqual({ kind: "adaptive" }));
    expect(useApp.getState().profile.proPlan).toBeUndefined();
    // A real member: this month is logged for the Pro achievement, and Today shows the Pro badge.
    await waitFor(() => expect(useApp.getState().events.filter((e) => e.type === "pro")).toHaveLength(1));
    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(await screen.findByTestId("pro-badge")).toHaveTextContent("Liftsmith Pro member");
  });
});

describe("first run to finished workout", () => {
  it("setup starts on New to lifting unless the lifter picks another level", async () => {
    const user = userEvent.setup();
    await onboard(user);
    expect(useApp.getState().profile.experience).toBe("new");
  });

  it("onboards, plans, logs sets with rest, and saves the session", async () => {
    const user = userEvent.setup();
    await onboard(user);
    expect(useApp.getState().gyms).toHaveLength(1);
    const plan = useApp.getState().preview!;
    expect(plan.items.length).toBeGreaterThan(2);

    await user.click(screen.getByRole("button", { name: "Start workout" }));
    // Warm-ups first, each logged as its own event with a short rest after it.
    const warmups = plan.items[0].warmup ?? [];
    for (let i = 0; i < warmups.length; i++) {
      expect(await screen.findByText(new RegExp(`Warm-up ${i + 1} of ${warmups.length}`))).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: /Log warm-up/ }));
      await user.click(screen.getByRole("button", { name: "Skip rest" }));
    }
    expect(useApp.getState().events.filter((e) => e.type === "warmup")).toHaveLength(warmups.length);
    await screen.findByRole("button", { name: /Log set/ });
    expect(screen.getByText(/Set 1 of/)).toBeInTheDocument();
    // every exercise shows its demo, and tapping it opens the how-to with full demo controls.
    // One control, one destination: the demo card is the only way in (no info icon beside it).
    expect(screen.getAllByRole("button", { name: /how to/i })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /how to do it/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "How to ›" }));
    expect(await screen.findByRole("button", { name: "Skeleton" })).toBeInTheDocument();
    await user.click(screen.getByRole("dialog").parentElement!); // tap outside the sheet

    await user.click(screen.getByRole("button", { name: /Log set/ }));
    expect(await screen.findByText("Rest")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+30 s" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Log set/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip rest" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Skip rest" }));
    expect(screen.getByText(/Set 2 of/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Log set/ })).toBeInTheDocument();

    const sets = useApp.getState().events.filter((e) => e.type === "set");
    expect(sets).toHaveLength(1);
    expect(sets[0]).toMatchObject({
      exerciseId: plan.items[0].exerciseId,
      reps: plan.items[0].target.reps,
      weight: plan.items[0].target.weight,
    });

    await user.click(screen.getByRole("button", { name: "End" }));
    await user.click(screen.getByRole("button", { name: "Finish and save" }));
    expect(await screen.findByText(/Workout done|First workout done|new PR/)).toBeInTheDocument();
    expect(useApp.getState().stats.sessions).toHaveLength(1);
    expect(useApp.getState().active).toBeNull();
  });

  it("the steppers change what gets logged", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    const before = useApp.getState().active!;
    await user.click(screen.getByRole("button", { name: "More reps" }));
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    const set = useApp.getState().events.find((e) => e.type === "set")!;
    expect(set.type === "set" && set.reps).toBe(before.reps + 1);
  });

  it("one-handed controls dock the bumps beside Log set, and holding a bump keeps stepping", async () => {
    const user = userEvent.setup();
    await onboard(user);
    act(() => useApp.getState().setProfile({ a11y: { hand: "left" } }));
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    const dock = screen.getByRole("group", { name: "Adjust this set" });
    // Only the docked buttons, so a screen reader doesn't hear each control twice.
    expect(screen.getAllByRole("button", { name: "More reps" })).toHaveLength(1);
    expect(dock.parentElement!.className).toContain("flex-row-reverse");
    const more = within(dock).getByRole("button", { name: "More reps" });
    const start = useApp.getState().active!.reps;
    fireEvent.click(more); // keyboard or screen reader: one step
    expect(useApp.getState().active!.reps).toBe(start + 1);
    // Flush each repeat separately so the next step sees the updated reps.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      fireEvent.pointerDown(more, { button: 0 });
      act(() => {
        vi.advanceTimersByTime(HOLD_DELAY);
      });
      expect(useApp.getState().active!.reps).toBe(start + 2);
      act(() => {
        vi.advanceTimersByTime(repeatGap(1));
      });
      expect(useApp.getState().active!.reps).toBe(start + 3);
      fireEvent.pointerUp(more);
      act(() => {
        vi.advanceTimersByTime(repeatGap(2));
      });
      expect(useApp.getState().active!.reps).toBe(start + 3);
    } finally {
      vi.useRealTimers();
    }
  });

  it("big numbers: bigger weight and reps and a taller Log set during a set, the extras back during rest", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = "#/settings/workout";
    await user.click(await screen.findByRole("switch", { name: "Big numbers" }));
    expect(useApp.getState().profile.a11y?.big).toBe(true);
    await user.click(screen.getByRole("button", { name: "Today" }));
    await user.click(await screen.findByRole("button", { name: "Start workout" }));
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    const logSet = await screen.findByRole("button", { name: /Log set/ });
    expect(logSet.className).toContain("py-8");
    expect(document.querySelector("[class*='text-[min(4.75rem']")).not.toBeNull();
    expect(screen.queryByRole("heading", { name: "Coming up" })).not.toBeInTheDocument();
    await user.click(logSet);
    expect(await screen.findByRole("heading", { name: "Coming up" })).toBeInTheDocument();
  });

  it("switches language from Settings, for the app and the page", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = "#/settings/look";
    await user.click(await screen.findByRole("button", { name: "Español" }));
    expect(await screen.findByRole("button", { name: "Hoy" })).toBeInTheDocument();
    expect(document.documentElement.lang).toMatch(/^es/);
    expect(screen.getByRole("heading", { level: 1, name: "Aspecto" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Tamaño del texto" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Français" }));
    expect(await screen.findByRole("button", { name: "Aujourd’hui" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "English" }));
    expect(await screen.findByRole("button", { name: "Today" })).toBeInTheDocument();
  });

  it("shows Progress in the chosen language", async () => {
    const user = userEvent.setup();
    await onboard(user);
    act(() => useApp.getState().setProfile({ language: "fr" }));
    location.hash = "#/stats";
    expect(await screen.findByRole("heading", { level: 1, name: "Progrès" })).toBeInTheDocument();
    expect(screen.getByText("Records personnels")).toBeInTheDocument();
    expect(screen.getByText("Aucune séance pour l’instant")).toBeInTheDocument();
  });

  it("swaps an exercise for one that hits the same muscles", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    const from = useApp.getState().active!.plan.items[0].exerciseId;
    await user.click(screen.getByRole("button", { name: "Swap exercise" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getAllByRole("button", { name: /Swap$/ })[0]);
    const to = useApp.getState().active!.plan.items[0].exerciseId;
    expect(to).not.toBe(from);
    expect(useApp.getState().events.some((e) => e.type === "swap" && e.from === from && e.to === to)).toBe(true);
  });

  it("supersets two exercises on Today and alternates them in the workout", async () => {
    const user = userEvent.setup();
    await onboard(user);
    const before = useApp.getState().preview!;
    const [a, b] = before.items.map((i) => i.exerciseId);
    const toggle = screen.getAllByRole("button", { name: /^Superset .* with / })[0];
    await user.click(toggle);
    const plan = useApp.getState().preview!;
    expect(plan.items[0].group).toBeDefined();
    expect(plan.items[1].group).toBe(plan.items[0].group);
    expect(plan.estMinutes).toBeLessThanOrEqual(before.estMinutes);
    expect(screen.getAllByText("Superset A · 1 of 2").length).toBeGreaterThan(0);
    // The pair reads as one block on Today, and the hint says what linking does.
    const rows = within(screen.getByTestId("plan-list")).getAllByRole("listitem");
    expect(rows[0].getAttribute("data-superset")).toBe(plan.items[0].group);
    expect(rows[1].getAttribute("data-superset")).toBe(plan.items[0].group);
    expect(rows[2]?.getAttribute("data-superset") ?? null).toBeNull();
    expect(screen.getByTestId("superset-hint").textContent).toMatch(/one set of each, then one rest/);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    // The link survives a rebuild of the plan (here, the call changing).
    useApp.getState().setCall("normal");
    expect(useApp.getState().preview!.items[1].group).toBeDefined();

    await user.click(screen.getByRole("button", { name: "Start workout" }));
    const skip = async () => {
      const w = screen.queryByRole("button", { name: "Skip warm-up" });
      if (w) await user.click(w);
    };
    await skip();
    // The workout says where the next set goes.
    expect(screen.getByTestId("superset-next").textContent).toBe(`Then ${exercise(b).name}`);
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    // Straight to the second exercise after a short switch.
    expect(useApp.getState().active!.index).toBe(1);
    expect(useApp.getState().active!.restTotal).toBe(15);
    await user.click(screen.getByRole("button", { name: "Skip rest" }));
    await skip();
    expect(screen.getByTestId("superset-next").textContent).toBe(`Then ${exercise(a).name}`);
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    // Round done: back to the first, after a full rest.
    expect(useApp.getState().active!.index).toBe(0);
    expect(useApp.getState().active!.restTotal).toBeGreaterThan(15);
    const sets = useApp.getState().events.filter((e) => e.type === "set");
    expect(sets.map((e) => e.type === "set" && e.exerciseId)).toEqual([a, b]);
    expect(sets.every((e) => e.type === "set" && e.superset === plan.items[0].group)).toBe(true);

    // Split them mid-workout from the Coming up list. By its full name: an exercise can start with
    // "Split" too (Split jerk on the progress bar).
    await user.click(screen.getByRole("button", { name: `Split ${exercise(b).name} from ${exercise(a).name}` }));
    expect(useApp.getState().active!.plan.items[0].group).toBeUndefined();
  });

  it("shows the live workout on Today, read-only, and says where to link or reorder it", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    // Linked from the workout screen: Today's list follows the live workout, not the plan it started from.
    useApp.getState().toggleSuperset(1);
    const live = useApp.getState().active!.plan.items;
    await user.click(screen.getByRole("button", { name: "Today" }));
    const rows = within(screen.getByTestId("plan-list")).getAllByRole("listitem");
    expect(rows[1].getAttribute("data-superset")).toBe(live[1].group);
    expect(rows[2].getAttribute("data-superset")).toBe(live[1].group);
    // No link or move buttons that would quietly change the workout from here.
    expect(screen.queryAllByRole("button", { name: /^(Superset|Split) / })).toHaveLength(0);
    expect(screen.queryAllByRole("button", { name: /\. Move / })).toHaveLength(0);
    expect(screen.getByTestId("superset-hint").textContent).toMatch(/Your workout is running.*Coming up on the workout screen/);
  });

  it("imports a Strong export from Settings, once", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = "#/settings/data";
    const csv = [
      "Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,Workout Notes,RPE",
      "2026-01-05 18:00:00,Push,50m,Bench Press (Barbell),1,100,5,0,0,,,",
      "2026-01-05 18:00:00,Push,50m,Bench Press (Barbell),2,100,5,0,0,,,",
      "2026-01-05 18:00:00,Push,50m,Mystery Lift,1,20,10,0,0,,,",
    ].join("\n");
    const file = () => new File([csv], "strong.csv", { type: "text/csv" });
    await user.upload(await screen.findByLabelText("CSV file to import"), file());
    const dialog = await screen.findByRole("dialog", { name: "Import from Strong" });
    expect(within(dialog).getByText(/1 workout, 3 sets/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "lb" }));
    expect(within(dialog).getByLabelText("Bench Press (Barbell)")).toHaveValue("bench-press");
    expect(within(dialog).getByLabelText("Mystery Lift")).toHaveValue("custom");
    await user.click(within(dialog).getByRole("button", { name: "Import" }));
    expect(await screen.findByText("Imported 1 workout with 3 sets.")).toBeInTheDocument();
    const ev = useApp.getState().events;
    expect(ev.filter((e) => e.type === "set")).toHaveLength(3);
    expect(ev.some((e) => e.type === "customExercise" && e.exercise.name === "Mystery Lift")).toBe(true);
    expect(useApp.getState().stats.sessions).toHaveLength(1);
    // The same file again adds nothing.
    await user.upload(screen.getByLabelText("CSV file to import"), file());
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Import" }));
    expect(await screen.findByText("Those workouts are already here.")).toBeInTheDocument();
    expect(useApp.getState().events.filter((e) => e.type === "set")).toHaveLength(3);
  });

  it("saves today's plan as a routine, uses it, and saves a finished workout as one", async () => {
    const user = userEvent.setup();
    await onboard(user);
    const plan = useApp.getState().preview!;
    await user.click(screen.getByTestId("today-routines"));
    let dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("No routines yet")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: /Save today's plan as a routine/ }));
    dialog = screen.getByRole("dialog");
    const name = within(dialog).getByLabelText("Name");
    await user.clear(name);
    await user.type(name, "Monday");
    // Drop the last exercise and add one from the library.
    const last = plan.items[plan.items.length - 1].exerciseId;
    await user.click(
      within(dialog)
        .getAllByRole("button", { name: /^Remove / })
        .at(-1)!,
    );
    await user.click(within(dialog).getByRole("button", { name: "Add exercise" }));
    await user.type(within(dialog).getByLabelText("Search by name, muscle or equipment"), "lateral raise");
    await user.click(within(dialog).getAllByRole("button", { name: /Lateral raise/i })[0]);
    await user.click(within(dialog).getByRole("button", { name: "Save routine" }));
    const saved = useApp.getState().profile.routines!;
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toBe("Monday");
    expect(saved[0].items.map((i) => i.exerciseId)).not.toContain(last);
    expect(saved[0].items.at(-1)!.exerciseId).toMatch(/lateral-raise/);

    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Use today" }));
    const today = useApp.getState().preview!;
    expect(today.routineId).toBe(saved[0].id);
    expect(today.items.map((i) => i.exerciseId)).toEqual(saved[0].items.map((i) => i.exerciseId));
    // The Today row names the routine, and the plan survives a rebuild.
    expect(screen.getByTestId("today-routines")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("today-routines")).toHaveTextContent("Monday");
    expect(screen.getByTestId("today-routines")).toHaveTextContent("In use");
    useApp.getState().replan();
    expect(useApp.getState().preview!.routineId).toBe(saved[0].id);

    await user.click(screen.getByRole("button", { name: "Start workout" }));
    expect(useApp.getState().events.find((e) => e.type === "sessionStart")).toMatchObject({ routine: saved[0].id });
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    await user.click(screen.getByRole("button", { name: "End" }));
    await user.click(screen.getByRole("button", { name: "Finish and save" }));
    // Sharing and saving sit behind one button on the end screen.
    await user.click(await screen.findByRole("button", { name: "Share or save" }));
    await user.click(screen.getByRole("button", { name: "Save as a routine" }));
    dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "Short one");
    await user.click(within(dialog).getByRole("button", { name: "Save routine" }));
    const two = useApp.getState().profile.routines!;
    expect(two.map((r) => r.name)).toEqual(["Short one", "Monday"]);
    expect(two[0].items).toEqual([{ exerciseId: saved[0].items[0].exerciseId, sets: 1 }]);
    expect(screen.getByRole("button", { name: "Saved as a routine" })).toBeDisabled();
  });

  it("a bodyweight gym only plans bodyweight exercises", async () => {
    const user = userEvent.setup();
    await onboard(user, /Bodyweight/);
    expect(screen.queryByText(/kg ·|kg each/)).not.toBeInTheDocument();
    expect(screen.getAllByText(/Bodyweight/).length).toBeGreaterThan(0);
  });

  it("setup can be run again from Settings without losing gyms", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = "#/settings/training";
    await user.click(await screen.findByRole("button", { name: "Run setup again" }));
    await screen.findByText("What are you training for?");
    await user.click(screen.getByRole("button", { name: /Get stronger/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: "Start training" }));
    expect(useApp.getState().profile.goal).toBe("strength");
    expect(useApp.getState().gyms).toHaveLength(1);
  });

  it("a workout in progress survives a reload", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    const id = useApp.getState().active!.sessionId;
    cleanup();
    useApp.setState({ ready: false, active: null, events: [] });
    await act(async () => {
      await useApp.getState().init();
    });
    expect(useApp.getState().active?.sessionId).toBe(id);
    expect(useApp.getState().events.filter((e) => e.type === "set")).toHaveLength(1);
  });

  it("discarding a workout with sets logged takes a second tap", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    await user.click(screen.getByRole("button", { name: "End" }));
    await user.click(screen.getByRole("button", { name: "Discard workout" }));
    // One tap only asks: the workout and its set are still there.
    expect(useApp.getState().active).not.toBeNull();
    expect(useApp.getState().events.filter((e) => e.type === "set")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Tap again to delete 1 set" }));
    expect(useApp.getState().active).toBeNull();
    expect(useApp.getState().events.filter((e) => e.type === "set")).toHaveLength(0);
  });

  it("setup skips the name field; Today greets without one, and the daily quote can be turned off", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await screen.findByText("Today's workout");
    expect(useApp.getState().profile.name).toBe("");
    // Midnight to 5 am says "Up late" (delight pass); CI runners often hit that window in UTC.
    expect(screen.getByText(/^(Good (morning|afternoon|evening)|Up late)$/)).toBeInTheDocument();
    expect(screen.queryByLabelText("What should we call you?")).toBeNull();
    expect(screen.getByRole("figure", { name: "Quote of the day" })).toBeInTheDocument();
    act(() => useApp.getState().setProfile({ quotes: false }));
    expect(screen.queryByRole("figure", { name: "Quote of the day" })).not.toBeInTheDocument();
  });
});

describe("greeting", () => {
  it("uses the time of day and the first name only", async () => {
    const { greeting } = await import("./Today");
    expect(greeting(8, "")).toBe("Good morning");
    expect(greeting(14, "  ")).toBe("Good afternoon");
    expect(greeting(20, "Melvin Parinas")).toBe("Good evening, Melvin");
    // Midnight to 5 am has its own line: "Good evening" at 2 am read wrong (delight pass, 2026-12-05).
    expect(greeting(2, "Sam")).toBe("Up late, Sam");
    expect(greeting(0, "")).toBe("Up late");
    expect(greeting(5, "")).toBe("Good morning");
  });
});

describe("programs", () => {
  it("picks a classic program from Settings, plans its day, and logs each set against the program lift", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Settings" }));
    await user.click(await screen.findByRole("button", { name: /^Training/ }));
    await user.click(await screen.findByRole("button", { name: /Adaptive.*Change/ }));
    await screen.findByText("Programs");
    await user.click(screen.getByRole("button", { name: /Classic 5×5/ }));
    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText(/StrongLifts 5×5 by Mehdi Hadim/)).toBeTruthy();
    await user.click(within(sheet).getByRole("button", { name: "Start this program" }));
    await screen.findByText(/Classic 5×5 · Workout A/);
    // Fixed programs follow their own rules: no length slider or push / easy call.
    expect(screen.queryByLabelText("Workout length")).toBeNull();
    const plan = useApp.getState().preview!;
    expect(plan.items.map((i) => i.exerciseId)).toEqual(["back-squat", "bench-press", "barbell-row"]);

    await user.click(screen.getByRole("button", { name: "Start workout" }));
    act(() => useApp.getState().skipWarmup());
    act(() => useApp.getState().logSet());
    const set = useApp.getState().events.find((e) => e.type === "set");
    expect(set).toMatchObject({ slot: "back-squat", targetReps: 5, targetWeight: plan.items[0].target.weight });
    expect(useApp.getState().events.find((e) => e.type === "sessionStart")).toMatchObject({ program: { id: "classic-5x5", day: 0 } });
  });

  it("loads each set's own weight in a ramping program", async () => {
    const user = userEvent.setup();
    await onboard(user);
    const { pickProgram } = await import("@/lib/programs");
    const s = useApp.getState;
    const gym = s().gyms[0];
    act(() => s().setProfile({ planSource: pickProgram("ramping-5x5", { profile: s().profile, gym, events: [], now: Date.now() }) }));
    const ramp = s().preview!.items[0].setTargets!;
    act(() => s().start());
    act(() => s().skipWarmup());
    expect(s().active!.weight).toBe(ramp[0].weight);
    act(() => s().logSet());
    expect(s().active!.weight).toBe(ramp[1].weight);
    expect(ramp[1].weight).toBeGreaterThan(ramp[0].weight);
  });
});

describe("injury mode", () => {
  it("logs an injury from Today, skips its exercises, warns before training one lighter, and ends when healed", async () => {
    const { affects } = await import("@/lib/injury");
    const { exercise } = await import("@/lib/exercises");
    const user = userEvent.setup();
    await onboard(user);
    const kneeIn = (ids: string[]) => ids.filter((id) => affects("knee", exercise(id)));
    await user.click(screen.getByRole("button", { name: "Something hurts?" }));
    expect(await screen.findByText(/isn't medical advice/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Log an injury" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Knee" }));
    // Then a 0–10 pain rating, which starts the trend.
    const rate = within(screen.getByRole("dialog", { name: "How bad is it right now?" }));
    fireEvent.change(rate.getByRole("slider", { name: "Pain from 0 to 10" }), { target: { value: "6" } });
    await user.click(rate.getByRole("button", { name: "Save rating" }));
    expect(useApp.getState().events.find((e) => e.type === "pain")).toMatchObject({ score: 6 });
    expect(screen.getByRole("img", { name: /Knee pain, oldest to newest: 6/ })).toBeInTheDocument();
    // The card's slider starts at the last rating; it records only on Save.
    const today = screen.getByRole("slider", { name: "How does it feel today?" });
    expect(today).toHaveValue("6");
    fireEvent.change(today, { target: { value: "4" } });
    expect(useApp.getState().events.filter((e) => e.type === "pain")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Save rating" }));
    expect(
      useApp
        .getState()
        .events.filter((e) => e.type === "pain")
        .map((e) => e.type === "pain" && e.score),
    ).toEqual([6, 4]);
    expect(kneeIn(useApp.getState().preview!.items.map((i) => i.exerciseId))).toEqual([]);

    // Choosing to train one lighter needs the risk warning ticked first.
    const card = screen.getByRole("region", { name: "Knee injury" });
    const first = within(card).getAllByRole("group", { name: /with a knee injury/ })[0];
    const name = first.getAttribute("aria-label")!.replace(" with a knee injury", "");
    const id = (await import("@/lib/exercises")).EXERCISES.find((e) => e.name === name)!.id;
    await user.click(within(first).getByRole("button", { name: "Lighter" }));
    const warn = screen.getByRole("dialog", { name: "Before you train it" });
    expect(within(warn).getByText(/make the injury worse/)).toBeInTheDocument();
    const go = within(warn).getByRole("button", { name: "Train it at 70%" });
    expect(go).toBeDisabled();
    await user.click(within(warn).getByRole("button", { name: "60%" }));
    await user.click(within(warn).getByRole("checkbox", { name: "I understand the risks" }));
    await user.click(within(warn).getByRole("button", { name: "Train it at 60%" }));
    expect(useApp.getState().events.find((e) => e.type === "injuryRule")).toMatchObject({
      exerciseId: id,
      action: "light",
      pct: 60,
      ack: true,
    });
    expect(within(card).getByText("60% load")).toBeInTheDocument();
    const leg = useApp.getState().preview!.items.find((i) => i.exerciseId === id);
    if (leg) expect(leg.injuryPct).toBe(60);

    await user.click(within(card).getByRole("button", { name: "I'm fully healed" }));
    await user.click(screen.getByRole("button", { name: "Yes, it's fully healed" }));
    expect(screen.queryByRole("region", { name: "Knee injury" })).not.toBeInTheDocument();
    expect(screen.getByText("Nothing hurts")).toBeInTheDocument();
  });

  it("an injury logged mid-workout swaps the exercises not started yet", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    const skip = await screen.findByRole("button", { name: /Skip warm-up|Log set/ });
    if (/Skip warm-up/.test(skip.textContent ?? "")) await user.click(skip);
    await user.click(await screen.findByRole("button", { name: /Log set/ }));
    const { affects } = await import("@/lib/injury");
    const { exercise } = await import("@/lib/exercises");
    const items = useApp.getState().active!.plan.items;
    const part = (["shoulder", "knee", "lowerBack", "chest"] as const).find((p) =>
      items.slice(1).some((i) => affects(p, exercise(i.exerciseId))),
    )!;
    act(() => void useApp.getState().logInjury(part));
    const after = useApp.getState().active!.plan.items;
    expect(after[0].exerciseId).toBe(items[0].exerciseId);
    expect(after.slice(1).filter((i) => affects(part, exercise(i.exerciseId)))).toEqual([]);
  });
});

describe("game layer", () => {
  it("the rest card keeps bonus sets for the exercise's last set, and no PR in reach on a first workout", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    const first = useApp.getState().active!.plan.items[0]!;
    await user.click(await screen.findByRole("button", { name: /Log set/ }));
    // The first of several sets: no drop set or rest-pause offer, and nothing to beat yet.
    expect(await screen.findByRole("timer")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Rest-pause" })).toBeNull();
    expect(screen.queryByText(/PR in reach|would be a new best/i)).toBeNull();
    expect(screen.queryByRole("group", { name: "While you rest" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Breathe" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Plate math" })).toBeNull();
    for (let i = 1; i < first.sets; i++) {
      await user.click(screen.getByRole("button", { name: "Skip rest" }));
      await user.click(await screen.findByRole("button", { name: /Log set/ }));
    }
    // The last planned set of the exercise: now a bonus set is offered.
    expect(await screen.findByRole("button", { name: "Rest-pause" })).toBeInTheDocument();
  });

  it("finishing a first workout unlocks badges and Awards, and Show everything brings quests and the league", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Start workout" }));
    // Warm-ups don't earn XP or badges, so go straight to a working set.
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    await user.click(await screen.findByRole("button", { name: /Log set/ }));
    await user.click(screen.getByRole("button", { name: "End" }));
    await user.click(screen.getByRole("button", { name: "Finish and save" }));
    const unlockedList = await screen.findByRole("region", { name: "Badges unlocked" });
    expect(within(unlockedList).getByText("Showing up")).toBeInTheDocument();
    // The first workout opens Awards with a New for you card; crates wait for the fifth (unlocks.ts).
    const fresh = screen.getByRole("region", { name: "New for you" });
    expect(within(fresh).getByText("Awards are open")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /You earned a crate/ })).toBeNull();
    // No streak yet after one workout, so the end screen leaves the streak card out; the league is on Awards.
    expect(screen.queryByText(/-week streak/)).toBeNull();
    expect(screen.queryByText(/Bronze league/)).toBeNull();

    await user.click(screen.getByRole("button", { name: "See all awards" }));
    expect(await screen.findByRole("heading", { name: "Awards" })).toBeInTheDocument();
    expect(screen.getByText(/of \d+ badges earned/)).toBeInTheDocument();
    // Quests and the league open with the second workout, seasons and the locker with the fifth.
    expect(screen.queryByRole("list", { name: "Weekly quests" })).toBeNull();
    expect(screen.queryByText(/Bronze league/)).toBeNull();
    // Show everything (Settings › Look and feel) opens the rest now.
    useApp.getState().setProfile({ reveal: { ...useApp.getState().profile.reveal, all: true } });
    expect((await screen.findByRole("list", { name: "Weekly quests" })).children).toHaveLength(3);
    expect(screen.getByText(/Bronze league/)).toBeInTheDocument();
    // Categories (Secret included) sit behind Browse by until opened.
    await user.click(screen.getByRole("button", { name: "Browse by" }));
    await user.click(screen.getByRole("button", { name: "Secret" }));
    expect(screen.getAllByText("Secret achievement").length).toBeGreaterThan(5);
  });

  it("lean mode is one switch in Settings", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await user.click(screen.getByRole("button", { name: "Settings" }));
    await user.click(await screen.findByRole("button", { name: /^Look and feel/ }));
    await user.click(await screen.findByRole("switch", { name: "Lean mode" }));
    expect(useApp.getState().profile.lean).toBe(true);
    const { juice } = await import("@/lib/juice");
    expect(juice.lean).toBe(true);
  });

  it("Keep it simple is one switch in Settings and hides seasons UI", async () => {
    const user = userEvent.setup();
    await onboard(user);
    act(() => useApp.getState().setProfile({ reveal: { all: true } }));
    expect(await screen.findByRole("button", { name: /open Awards/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Settings" }));
    await user.click(await screen.findByRole("button", { name: /^Look and feel/ }));
    await user.click(await screen.findByRole("switch", { name: "Keep it simple" }));
    expect(useApp.getState().profile.delight?.simple).toBe(true);
    const { seasonsOn } = await import("@/lib/seasons");
    expect(seasonsOn(useApp.getState().profile)).toBe(false);
    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(await screen.findByText("Today's workout")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /open Awards/ })).toBeNull();
  });
});

describe("saving your progress", () => {
  it("shows the first-workout payoff and optional backup before setup ends", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Get started" }));
    await screen.findByText("What are you training for?");
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /Commercial gym/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    expect(await screen.findByText("Your first workout is ready")).toBeInTheDocument();
    expect(screen.getByText(/Keep your training synced/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Or add to home screen" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start training" }));
    await screen.findByText("Today's workout");
    expect(screen.queryByRole("button", { name: /open Awards/ })).toBeNull();
  });

  it("restores a backup file from Settings", async () => {
    const user = userEvent.setup();
    await onboard(user);
    const { backupJson } = await import("@/lib/exportData");
    const s = useApp.getState();
    const file = backupJson({ ...s.profile, name: "Restored" }, s.gyms, [
      { type: "bodyweight", id: "bw-old", at: Date.now() - 86_400_000, kg: 81 } as never,
    ]);
    Element.prototype.scrollIntoView ??= () => {};
    location.hash = "#/settings/saving";
    await screen.findByText("Saving and backup");
    await user.upload(screen.getByLabelText("Backup file to restore"), new File([file], "backup.json", { type: "application/json" }));
    expect(await screen.findByText("Backup restored.")).toBeInTheDocument();
    expect(useApp.getState().profile.name).toBe("Restored");
    expect(useApp.getState().events.some((e) => e.id === "bw-old")).toBe(true);
    await user.upload(screen.getByLabelText("Backup file to restore"), new File(["{}"], "x.json", { type: "application/json" }));
    expect(await screen.findByText("That file isn't a Liftsmith backup.")).toBeInTheDocument();
  });
});

describe("Labs", () => {
  afterEach(() => {
    setBillingLive(false);
    localStorage.removeItem("liftsmith.flags.local");
  });

  /** Puts back-squat first so camera/motion Count reps has a countable lift (adaptive plans often start on a dip). */
  async function startSquat(user: ReturnType<typeof userEvent.setup>) {
    showAll();
    await user.click(screen.getByRole("button", { name: "Today" }));
    const p = useApp.getState().preview!;
    // Under one plate a side so a later "half weight then log" PR still says "New personal record", not a plate club.
    const squat = {
      ...p.items[0]!,
      exerciseId: "back-squat",
      warmup: undefined,
      setTargets: undefined,
      target: { ...p.items[0]!.target, weight: 40, reps: 5 },
    };
    act(() =>
      useApp.getState().setPlan({
        ...p,
        items: [squat, ...p.items.slice(1).filter((it) => it.exerciseId !== "back-squat")],
      }),
    );
    await user.click(await screen.findByRole("button", { name: "Start workout" }));
    const skip = screen.queryByRole("button", { name: "Skip warm-up" });
    if (skip) await user.click(skip);
    await screen.findByRole("button", { name: /Log set/ });
    expect(screen.getByRole("heading", { name: /Back squat/i })).toBeInTheDocument();
  }

  // The Labs row waits for a new lifter's eighth workout (unlocks.ts); these tests are about Labs, so show everything.
  const showAll = () => useApp.getState().setProfile({ reveal: { all: true } });

  it("is Pro: without it the Labs row is marked Pro and opens Pro, and the workout has no Count reps", async () => {
    setBillingLive(true, null, [{ plan: "annual", price: "$39.99", perMonth: "$3.33", trialDays: 14 }]);
    // Switched on before Pro ran out: still off without Pro.
    localStorage.setItem("liftsmith.flags.local", JSON.stringify({ labRepCount: true }));
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Get started" }));
    await screen.findByText("What are you training for?");
    await finishOnboarding(user, /Commercial gym/, { declinePro: true });
    await startSquat(user);
    expect(screen.queryByRole("button", { name: "Count reps with the camera" })).not.toBeInTheDocument();
    location.hash = "#/settings";
    const row = await screen.findByRole("button", { name: /Labs/ });
    expect(row).toHaveTextContent("Pro");
    await user.click(row);
    expect(location.hash).toBe("#/pro/labs");
  });

  it("switches camera rep counting on, and Count reps appears on the squat", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await startSquat(user);
    expect(screen.queryByRole("button", { name: "Count reps with the camera" })).not.toBeInTheDocument();
    location.hash = "#/settings";
    await user.click(await screen.findByRole("button", { name: /Labs/ }));
    const sw = await screen.findByRole("switch", { name: /Camera rep counting/ });
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
    location.hash = "#/workout";
    expect(await screen.findByRole("button", { name: "Count reps with the camera" })).toBeInTheDocument();
  });

  it("phone motion rep counting works on its own, without camera counting", async () => {
    const user = userEvent.setup();
    await onboard(user);
    showAll();
    location.hash = "#/settings";
    await user.click(await screen.findByRole("button", { name: /Labs/ }));
    // Its own switch, shown with camera counting off.
    const sw = await screen.findByRole("switch", { name: /Phone motion/ });
    expect(screen.getByRole("switch", { name: /Camera rep counting/ })).toHaveAttribute("aria-checked", "false");
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
    await startSquat(user);
    expect(await screen.findByRole("button", { name: "Count reps with phone motion" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Count reps with the camera" })).not.toBeInTheDocument();
  });

  it("heart-rate rest timer: cuts the rest once the heart rate is back down, and says why", async () => {
    const user = userEvent.setup();
    await onboard(user);
    showAll();
    location.hash = "#/settings";
    await user.click(await screen.findByRole("button", { name: /Labs/ }));
    await user.click(await screen.findByRole("switch", { name: /Heart-rate rest timer/ }));
    await startSquat(user);
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    // A minute into a 3-minute rest: 100 bpm when the set started, 150 at its end, 104 now.
    const now = Date.now();
    const restStart = now - 60_000;
    const setStart = restStart - 30_000;
    const st = useApp.getState();
    const a = st.active!;
    const last = [...st.events].reverse().find((e) => e.type === "set")!;
    act(() => {
      useApp.setState({
        events: st.events.map((e) => (e.id === last.id && e.type === "set" ? { ...e, startedAt: setStart } : e)),
        active: {
          ...a,
          startedAt: setStart,
          restStart,
          restTotal: 180,
          restUntil: restStart + 180_000,
          hr: [100, 150, 104],
          hrAt: [0, 30_000, now - setStart],
        },
      });
    });
    const line = await screen.findByTestId("hr-cut");
    expect(line).toHaveTextContent(/back to 104, near the 100 .* rest is \d+ s shorter/);
    const b = useApp.getState().active!;
    expect(b.restUntil).toBe(restStart + 108_000);
    expect(b.hrCut?.restStart).toBe(restStart);
  });

  it("buzzes gently once, 10 seconds before rest ends", async () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
    const user = userEvent.setup();
    await onboard(user);
    await startSquat(user);
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    vibrate.mockClear();
    const a = useApp.getState().active!;
    act(() => useApp.setState({ active: { ...a, restUntil: Date.now() + 10_400 } }));
    await waitFor(() => expect(vibrate).toHaveBeenCalledWith([22, 70, 22]), { timeout: 2500 });
    expect(vibrate.mock.calls.filter((c) => JSON.stringify(c) === "[[22,70,22]]")).toHaveLength(1);
    Reflect.deleteProperty(navigator, "vibrate");
  });

  it("a new personal best flashes gold and offers its share card on the rest screen", async () => {
    const user = userEvent.setup();
    await onboard(user);
    await startSquat(user);
    const st = useApp.getState();
    const a = st.active!;
    const exerciseId = a.plan.items[a.index]!.exerciseId;
    // A lighter set of the same lift last week, so the set about to be logged is a new best.
    const before = {
      ...makeSet({ exerciseId, weight: Math.max(1, a.weight / 2), reps: 5, sessionId: "older" }),
      at: Date.now() - 7 * 86400_000,
    };
    act(() => useApp.setState({ events: [before, ...st.events] }));
    await user.click(screen.getByRole("button", { name: /Log set/ }));
    expect(await screen.findByText("New personal record")).toBeInTheDocument();
    expect(screen.getByTestId("pr-flash")).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Share this PR" }));
    expect(await screen.findByRole("dialog", { name: "Share" })).toBeInTheDocument();
  });
});
