"use client";

// Interactive Liftsmith Learning Lab & Feature Showcase Simulator (/simulator/).
// Combines a 12-lesson guided learning path (Try it yourself + Watch auto-play + Show me recovery),
// a live practice device switcher (Phone, Watch, Desktop, kg/lb, Dark/Light), and a "Show me any feature"
// explorer wired to all 193 features and 24 connections from src/content/features.ts.
import Link from "next/link";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

import { Icon, type IconName } from "@/components/app/icons";
import { Mascot } from "@/components/app/Mascot";
import type { Connection, ConnectionGroup, FeatureGroup, SiteFeature, Tier } from "@/content/features";
import { APP_PATH } from "@/lib/site";

import { SimAwardsScreen, SimSettingsAndMoreScreen, SimWatchDevice } from "./AwardsSettingsWatchScreens";
import { SimBodyScreen, SimProgressScreen } from "./BodyProgressScreens";
import { SimCoachingScreen, SimFriendsScreen, SimGymsScreen, SimProgramsScreen } from "./CommunityCoachScreens";
import { SIM_LESSONS, type SimLesson } from "./lessons";
import { hl } from "./SimPrimitives";
import { cloneSimState, freshSimState, type EarnedThemeId, type SimDevice, type SimScreen, type SimState } from "./state";
import { SIM_CONNECTION_TARGETS, SIM_FEATURE_TARGETS } from "./targets";
import { SimDoneScreen, SimModalSheet, SimStretchAndWidgets, SimTodayScreen, SimWorkoutScreen } from "./TodayWorkoutScreens";

const DONE_STORAGE_KEY = "liftsmith.simDone";
const EMPTY_DONE: readonly string[] = [];
let cachedDoneRaw: string | null = null;
let cachedDoneList: readonly string[] = EMPTY_DONE;
const doneListeners = new Set<() => void>();

function subscribeDone(cb: () => void): () => void {
  doneListeners.add(cb);
  return () => doneListeners.delete(cb);
}

function readDoneSnapshot(): readonly string[] {
  try {
    const raw = localStorage.getItem(DONE_STORAGE_KEY);
    if (raw === cachedDoneRaw) return cachedDoneList;
    cachedDoneRaw = raw;
    if (!raw) {
      cachedDoneList = EMPTY_DONE;
      return cachedDoneList;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedDoneList = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : EMPTY_DONE;
    return cachedDoneList;
  } catch {
    return EMPTY_DONE;
  }
}

function getServerDoneSnapshot(): readonly string[] {
  return EMPTY_DONE;
}

const EARNED_DARK_PALETTE: Record<EarnedThemeId, Record<string, string>> = {
  midnight: {
    "--color-accent": "#4c8dff",
    "--color-accent-ink": "#06122a",
    "--grad-a": "#5b9cff",
    "--grad-b": "#7f8bff",
    "--grad-c": "#9b86ff",
    "--btn-ink": "#06122a",
  },
  forge: {
    "--color-accent": "#ff8a3d",
    "--color-accent-ink": "#1a0900",
    "--grad-a": "#ffb067",
    "--grad-b": "#ff8a3d",
    "--grad-c": "#f97316",
    "--btn-ink": "#1a0900",
  },
  glacier: {
    "--color-accent": "#38d6e8",
    "--color-accent-ink": "#041820",
    "--grad-a": "#6ee7f5",
    "--grad-b": "#38d6e8",
    "--grad-c": "#4c8dff",
    "--btn-ink": "#041820",
  },
  aurora: {
    "--color-accent": "#34d399",
    "--color-accent-ink": "#041b11",
    "--grad-a": "#5eead4",
    "--grad-b": "#34d399",
    "--grad-c": "#38bdf8",
    "--btn-ink": "#041b11",
  },
  royal: {
    "--color-accent": "#b49bff",
    "--color-accent-ink": "#12082e",
    "--grad-a": "#c4b5fd",
    "--grad-b": "#a78bfa",
    "--grad-c": "#818cf8",
    "--btn-ink": "#12082e",
  },
};

function deviceThemeVars(s: SimState): CSSProperties {
  if (s.theme === "light") {
    return {
      colorScheme: "light",
      color: "#0e1621",
      backgroundColor: "#f4f6f9",
      "--color-bg": "#f4f6f9",
      "--color-surface": "#ffffff",
      "--color-raised": "#eaeef3",
      "--color-line": "#d3dae3",
      "--color-ink": "#0e1621",
      "--color-muted": "#4b5868",
      "--color-faint": "#5c6876",
      "--color-accent": "#1d4fc4",
      "--color-accent-ink": "#ffffff",
      "--color-violet": "#5f3fc4",
      "--color-cyan": "#0b6f80",
      "--color-ember": "#b24a00",
      "--color-mint": "#0a7350",
      "--color-gold": "#8a5a00",
      "--color-bad": "#b91c1c",
      "--grad-a": "#1d4fc4",
      "--grad-b": "#3a45c8",
      "--grad-c": "#5a3dc6",
      "--btn-ink": "#ffffff",
    } as CSSProperties;
  }
  return {
    colorScheme: "dark",
    color: "#eef2f7",
    backgroundColor: "#080b10",
    "--color-bg": "#080b10",
    "--color-surface": "#10151d",
    "--color-raised": "#18202b",
    "--color-line": "#232d3a",
    "--color-ink": "#eef2f7",
    "--color-muted": "#94a1b2",
    "--color-faint": "#808c9d",
    "--color-violet": "#a78bfa",
    "--color-cyan": "#38d6e8",
    "--color-ember": "#ff8a3d",
    "--color-mint": "#34d399",
    "--color-gold": "#f2c14e",
    "--color-bad": "#f0605d",
    ...EARNED_DARK_PALETTE[s.earnedTheme],
  } as CSSProperties;
}

const PHONE_TABS: readonly { screen: SimScreen; label: string; icon: IconName; tid: string }[] = [
  { screen: "today", label: "Today", icon: "today", tid: "nav-today" },
  { screen: "body", label: "Body", icon: "recovery", tid: "nav-body" },
  { screen: "progress", label: "Progress", icon: "progress", tid: "nav-progress" },
  { screen: "friends", label: "Friends", icon: "globe", tid: "nav-friends" },
  { screen: "awards", label: "Awards", icon: "trophy", tid: "nav-awards" },
];

const DESK_TABS: readonly { screen: SimScreen; label: string; icon: IconName; tid?: string }[] = [
  { screen: "today", label: "Today", icon: "today" },
  { screen: "body", label: "Body", icon: "recovery" },
  { screen: "progress", label: "Progress", icon: "progress" },
  { screen: "friends", label: "Friends", icon: "globe" },
  { screen: "awards", label: "Awards", icon: "trophy" },
  { screen: "programs", label: "Programs", icon: "layers", tid: "desk-nav-programs" },
  { screen: "coaching", label: "Coaching", icon: "flag" },
  { screen: "gyms", label: "Gyms", icon: "gym" },
  { screen: "labs", label: "Labs", icon: "sparkle" },
  { screen: "settings", label: "Settings", icon: "settings", tid: "desk-nav-settings" },
];

interface ActiveLessonState {
  def: SimLesson;
  step: number;
  finished: boolean;
  watch: boolean;
  snaps: SimState[];
}

interface SpotlightCaption {
  id: string;
  name: string;
  tier: Tier;
  body: string;
  proPart?: string;
  note?: string;
  landing?: string;
  hint: string;
}

const TIER_LABELS: Record<Tier, string> = {
  free: "Free",
  both: "Free + Pro",
  pro: "Pro",
  lab: "Labs (Pro)",
};

const TIER_TINT: Record<Tier, string> = {
  free: "var(--color-mint)",
  both: "var(--color-cyan)",
  pro: "var(--color-violet)",
  lab: "var(--color-ember)",
};

function SimTierChip({ tier }: { tier: Tier }) {
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-ink"
      style={{
        borderColor: `color-mix(in srgb, ${TIER_TINT[tier]} 48%, transparent)`,
        background: `color-mix(in srgb, ${TIER_TINT[tier]} 14%, transparent)`,
      }}
    >
      {TIER_LABELS[tier]}
    </span>
  );
}

export function SimulatorApp({
  groups,
  connectionGroups,
}: {
  groups: readonly FeatureGroup[];
  connectionGroups: readonly ConnectionGroup[];
}) {
  const [sim, setSim] = useState<SimState>(() => freshSimState("phone"));
  const [lesson, setLesson] = useState<ActiveLessonState | null>(() => {
    const first = SIM_LESSONS[0]!;
    const init = freshSimState(first.device);
    first.start(init);
    return { def: first, step: 0, finished: false, watch: false, snaps: [cloneSimState(init)] };
  });
  const [spotlight, setSpotlight] = useState<SpotlightCaption | null>(null);
  const doneIds = useSyncExternalStore(subscribeDone, readDoneSnapshot, getServerDoneSnapshot);

  // Feature catalog filter state
  const [query, setQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<"all" | Tier>("all");
  const [groupFilter, setGroupFilter] = useState<string>("all");

  const workbenchRef = useRef<HTMLDivElement>(null);
  const deviceStageRef = useRef<HTMLDivElement>(null);
  const pendingShowMeTarget = useRef<string | null>(null);

  const markLessonDone = useCallback((id: string) => {
    const cur = readDoneSnapshot();
    if (cur.includes(id)) return;
    const next = [...cur, id];
    try {
      localStorage.setItem(DONE_STORAGE_KEY, JSON.stringify(next));
      cachedDoneRaw = null;
      for (const fn of doneListeners) fn();
    } catch {}
  }, []);

  // Live 1-second rest/hold ticker when active
  useEffect(() => {
    const watch = sim.device === "watch";
    const resting = watch ? sim.watchScreen === "rest" : sim.screen === "workout" && sim.workoutPhase === "rest";
    const holding = watch && sim.watchScreen === "hold";
    if (!resting && !holding) return;
    const timer = window.setInterval(() => {
      setSim((prev) => {
        if (holding) return prev.holdLeft > 0 ? { ...prev, holdLeft: prev.holdLeft - 1 } : prev;
        if (prev.restLeft <= 1) return { ...prev, restLeft: 90, workoutPhase: "set", watchScreen: watch ? "set" : prev.watchScreen };
        return { ...prev, restLeft: prev.restLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sim.screen, sim.workoutPhase, sim.device, sim.watchScreen]);

  // Auto-clear device toast after 4 seconds
  useEffect(() => {
    if (!sim.toast) return undefined;
    const id = window.setTimeout(() => setSim((prev) => ({ ...prev, toast: null })), 4000);
    return () => window.clearTimeout(id);
  }, [sim.toast]);

  const activeTarget = lesson && !lesson.finished ? (lesson.def.steps[lesson.step]?.target ?? null) : null;

  const startLesson = useCallback((id: string, scroll = false) => {
    const def = SIM_LESSONS.find((l) => l.id === id);
    if (!def) return;
    const init = freshSimState(def.device);
    def.start(init);
    setSim(init);
    setSpotlight(null);
    setLesson({ def, step: 0, finished: false, watch: false, snaps: [cloneSimState(init)] });
    if (scroll && workbenchRef.current) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      workbenchRef.current.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  }, []);

  const jumpToFeature = useCallback(
    (f: SiteFeature, scroll = true) => {
      const jump = SIM_FEATURE_TARGETS[f.id];
      if (!jump) return;
      const dev = jump.device ?? (sim.device === "desktop" ? "desktop" : "phone");
      const next = freshSimState(dev);
      next.unit = sim.unit;
      jump.setup(next);
      setLesson(null);
      setSim(next);
      setSpotlight({
        id: f.id,
        name: f.name,
        tier: f.tier,
        body: f.body,
        proPart: f.proPart,
        note: f.note,
        landing: f.landing,
        hint: jump.hint,
      });
      if (scroll && workbenchRef.current) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        workbenchRef.current.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    },
    [sim.device, sim.unit],
  );

  const jumpToConnection = useCallback(
    (c: Connection, scroll = true) => {
      const jump = SIM_CONNECTION_TARGETS[c.id];
      if (!jump) return;
      const dev = jump.device ?? "phone";
      const next = freshSimState(dev);
      next.unit = sim.unit;
      jump.setup(next);
      setLesson(null);
      setSim(next);
      setSpotlight({
        id: `conn-${c.id}`,
        name: c.name,
        tier: c.tier,
        body: c.does,
        hint: jump.hint,
      });
      if (scroll && workbenchRef.current) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        workbenchRef.current.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    },
    [sim.unit],
  );

  // Follow URL hash (#create, #lesson-<id>, #go-<featureId>, #conn-<connectionId>)
  const followLink = useEffectEvent(() => {
    const raw = window.location.hash.slice(1);
    if (raw === "create" || raw.startsWith("lesson-")) {
      startLesson(raw === "create" ? raw : raw.slice(7), true);
    } else if (raw.startsWith("go-")) {
      const feature = groups.flatMap((g) => g.features).find((f) => f.id === raw.slice(3));
      if (feature) jumpToFeature(feature);
    } else if (raw.startsWith("conn-")) {
      const connection = connectionGroups.flatMap((g) => g.rows).find((c) => c.id === raw.slice(5));
      if (connection) jumpToConnection(connection);
    }
  });
  useEffect(() => {
    const applyHash = () => followLink();
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  // Keep the highlighted control visible without moving the surrounding page.
  useEffect(() => {
    const viewport = deviceStageRef.current?.querySelector<HTMLElement>("[data-viewport]");
    if (!viewport) return;
    viewport.scrollTop = 0;
    const target = viewport.querySelector<HTMLElement>(`[data-sim-t="${activeTarget}"]`);
    if (sim.screen === "settings" && !target && !sim.sheet) {
      const section = sim.settingsSection === "calendar" ? "reminders" : sim.settingsSection;
      const card = viewport.querySelector<HTMLElement>(`[data-setting="${section}"]`);
      if (card) viewport.scrollTop = card.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 10;
    }
    if (target) {
      const box = target.getBoundingClientRect();
      viewport.scrollTop = box.top - viewport.getBoundingClientRect().top - (viewport.clientHeight - box.height) / 2;
    }
  }, [activeTarget, sim.screen, sim.device, sim.sheet, sim.settingsSection, spotlight]);

  const update = (fn: (draft: SimState) => void, targetClicked?: string) => {
    const next = cloneSimState(sim);
    fn(next);
    setSim(next);
    if (!lesson || lesson.finished || !targetClicked || targetClicked !== activeTarget) return;
    const step = lesson.step + 1;
    const finished = step >= lesson.def.steps.length;
    if (finished) markLessonDone(lesson.def.id);
    setLesson({
      ...lesson,
      step: finished ? lesson.step : step,
      finished,
      watch: lesson.watch && !finished,
      snaps: [...lesson.snaps.slice(0, step), cloneSimState(next)],
    });
  };

  // If Show Me had to restore a wandered-off snapshot first, fire the click once re-rendered
  useEffect(() => {
    if (!pendingShowMeTarget.current || !deviceStageRef.current) return;
    const t = pendingShowMeTarget.current;
    pendingShowMeTarget.current = null;
    const btn = deviceStageRef.current.querySelector<HTMLElement>(`[data-sim-t="${t}"]`);
    btn?.click();
  });

  const runShowMe = useCallback(() => {
    if (!lesson || lesson.finished) return;
    const expected = lesson.def.steps[lesson.step]?.target;
    if (!expected || !deviceStageRef.current) return;
    const btn = deviceStageRef.current.querySelector<HTMLElement>(`[data-sim-t="${expected}"]`);
    if (btn) {
      btn.click();
      return;
    }
    // Visitor wandered off to explore another screen — restore this step's snapshot, then click
    const snap = lesson.snaps[lesson.step] ?? lesson.snaps[0];
    if (snap) {
      pendingShowMeTarget.current = expected;
      setSim(cloneSimState(snap));
    }
  }, [lesson]);

  // Watch mode auto-player
  useEffect(() => {
    if (!lesson || !lesson.watch || lesson.finished) return undefined;
    const id = window.setTimeout(() => {
      runShowMe();
    }, 1750);
    return () => window.clearTimeout(id);
  }, [lesson, runShowMe]);

  // Desktop keyboard shortcut `L` logs a set when focused inside the simulator workbench
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.key === "l" || e.key === "L") && sim.device === "desktop" && sim.screen === "workout") {
        const logBtn = deviceStageRef.current?.querySelector<HTMLElement>('[data-sim-t="log-set"]');
        logBtn?.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sim.device, sim.screen]);

  const renderScreenBody = () => {
    const props = { s: sim, activeTarget, update };
    switch (sim.screen) {
      case "today":
        return <SimTodayScreen {...props} />;
      case "workout":
        return <SimWorkoutScreen {...props} />;
      case "done":
        return <SimDoneScreen {...props} />;
      case "body":
        return <SimBodyScreen {...props} />;
      case "progress":
      case "recap":
      case "forged":
        return <SimProgressScreen {...props} />;
      case "programs":
        return <SimProgramsScreen {...props} />;
      case "gyms":
        return <SimGymsScreen {...props} />;
      case "friends":
        return <SimFriendsScreen {...props} />;
      case "coaching":
        return <SimCoachingScreen {...props} />;
      case "awards":
        return <SimAwardsScreen {...props} />;
      case "stretch":
      case "widgets":
        return <SimStretchAndWidgets {...props} />;
      case "settings":
      case "labs":
      case "connections":
      case "data":
      case "community":
        return <SimSettingsAndMoreScreen {...props} />;
    }
  };

  // Filtered feature groups for the directory
  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .filter((g) => groupFilter === "all" || g.id === groupFilter)
      .map((g) => ({
        ...g,
        features: g.features.filter((f) => {
          if (tierFilter !== "all" && f.tier !== tierFilter) return false;
          if (!q) return true;
          return (
            f.name.toLowerCase().includes(q) ||
            f.body.toLowerCase().includes(q) ||
            (f.proPart?.toLowerCase().includes(q) ?? false) ||
            g.title.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((g) => g.features.length > 0);
  }, [groups, query, tierFilter, groupFilter]);

  const filteredConnections = useMemo(() => {
    if (groupFilter !== "all" && groupFilter !== "connections") return [];
    const q = query.trim().toLowerCase();
    return connectionGroups
      .map((g) => ({
        ...g,
        rows: g.rows.filter((r) => {
          if (tierFilter !== "all" && r.tier !== tierFilter) return false;
          if (!q) return true;
          return r.name.toLowerCase().includes(q) || r.does.toLowerCase().includes(q) || g.title.toLowerCase().includes(q);
        }),
      }))
      .filter((g) => g.rows.length > 0);
  }, [connectionGroups, query, tierFilter, groupFilter]);

  const totalFeatures = useMemo(() => groups.reduce((acc, g) => acc + g.features.length, 0), [groups]);
  const nextLesson = useMemo(() => {
    if (!lesson) return SIM_LESSONS[0]!;
    const idx = SIM_LESSONS.findIndex((l) => l.id === lesson.def.id);
    return SIM_LESSONS[(idx + 1) % SIM_LESSONS.length]!;
  }, [lesson]);

  const hidePhoneTabBar = sim.screen === "workout" || sim.screen === "done";

  return (
    <div className="space-y-14">
      {/* 3-Column Interactive Simulator Workbench */}
      <section id="simulator" ref={workbenchRef} aria-label="Interactive Liftsmith simulator" className="scroll-mt-20">
        <div
          className={`grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1fr)_280px] ${sim.device === "desktop" ? "" : "lg:grid-cols-[236px_minmax(0,1fr)_280px]"}`}
        >
          {/* LEFT: Learning Path (12 Guided Lessons) */}
          <nav
            aria-label="Your learning path"
            className={`min-w-0 col-span-full rounded-2xl border border-line bg-surface p-3.5 ${sim.device === "desktop" ? "" : "lg:col-span-1"}`}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line/70">
              <p className="text-xs font-extrabold tracking-wider text-muted uppercase">Your learning path</p>
              <span className="num rounded-full bg-raised px-2 py-0.5 text-xs font-bold text-ink">
                {doneIds.length} / {SIM_LESSONS.length}
              </span>
            </div>
            <ol className={`mt-2.5 flex gap-1.5 max-h-[540px] overflow-auto pr-0.5 ${sim.device === "desktop" ? "" : "lg:flex-col"}`}>
              {SIM_LESSONS.map((l) => {
                const active = lesson?.def.id === l.id;
                const done = doneIds.includes(l.id);
                return (
                  <li key={l.id} className={`shrink-0 w-52 ${sim.device === "desktop" ? "" : "lg:w-auto"}`}>
                    <button
                      type="button"
                      data-lesson-btn={l.id}
                      aria-current={active ? "step" : undefined}
                      onClick={() => startLesson(l.id)}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        active ? "bg-accent text-accent-ink" : "hover:bg-raised text-ink"
                      }`}
                    >
                      <span
                        className={`num mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          active ? "bg-white/20 text-accent-ink" : done ? "bg-mint/20 text-ink" : "bg-raised text-muted"
                        }`}
                      >
                        {done && !active ? "✓" : l.num}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold leading-snug">{l.title}</span>
                        <span className={`block text-xs ${active ? "opacity-85" : "text-muted"}`}>
                          {l.mins} min · {l.steps.length} steps · {l.device}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* CENTRE: Practice Device Stage (Phone / Watch / Desktop) */}
          <div className="min-w-0 space-y-3" ref={deviceStageRef}>
            {/* Stage toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface p-2">
              <div className="flex gap-1 rounded-xl bg-raised p-1" role="group" aria-label="Practice device">
                {(
                  [
                    ["phone", "Phone"],
                    ["watch", "Watch"],
                    ["desktop", "Desktop"],
                  ] as readonly [SimDevice, string][]
                ).map(([dev, label]) => (
                  <button
                    key={dev}
                    type="button"
                    aria-pressed={sim.device === dev}
                    onClick={() => {
                      if (lesson && lesson.def.device !== dev) setLesson(null);
                      setSim((prev) => ({ ...prev, device: dev }));
                    }}
                    className={`min-h-8 rounded-lg px-3 text-xs font-bold transition-colors ${
                      sim.device === dev ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex gap-0.5 rounded-xl bg-raised p-1" role="group" aria-label="Weight unit">
                  {(["kg", "lb"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={sim.unit === u}
                      onClick={() => setSim((prev) => ({ ...prev, unit: u }))}
                      className={`min-h-7 rounded-lg px-2 text-xs font-bold ${
                        sim.unit === u ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  title="Toggle practice device dark or light mode"
                  onClick={() => setSim((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }))}
                  className="min-h-8 rounded-xl bg-raised px-2.5 text-xs font-semibold text-ink hover:bg-raised/80"
                >
                  {sim.theme === "dark" ? "Light UI" : "Dark UI"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLesson(null);
                    setSpotlight(null);
                    setSim(freshSimState(sim.device));
                  }}
                  className="min-h-8 rounded-xl bg-raised px-2.5 text-xs font-semibold text-muted hover:text-ink"
                >
                  Reset
                </button>
              </div>
            </div>

            {lesson && !lesson.finished && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-raised px-3 py-2 md:hidden">
                <p className="text-xs font-bold">
                  {lesson.step + 1}/{lesson.def.steps.length} · {lesson.def.steps[lesson.step]!.title}
                </p>
                <button
                  type="button"
                  onClick={runShowMe}
                  className="min-h-9 shrink-0 rounded-lg bg-accent px-3 text-xs font-bold text-accent-ink"
                >
                  Show me
                </button>
              </div>
            )}

            {/* Device Frame */}
            {sim.device === "watch" ? (
              <div className="flex min-h-[440px] items-center justify-center rounded-3xl border border-line bg-surface/60 p-5">
                <SimWatchDevice s={sim} activeTarget={activeTarget} update={update} />
              </div>
            ) : sim.device === "desktop" ? (
              <div
                style={deviceThemeVars(sim)}
                data-testid="sim-device-desktop"
                className="sim-device-surface relative overflow-hidden rounded-2xl border-2 border-line shadow-2xl"
              >
                {/* Browser / Desktop App Title Bar */}
                <div className="flex items-center justify-between border-b border-line bg-surface px-3.5 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/icon.svg" alt="" width={18} height={18} className="size-4.5 rounded" />
                    <span className="font-extrabold text-ink">Liftsmith Web</span>
                    <span className="text-muted">· Offline-ready · Press L in workout to log set</span>
                  </div>
                  {sim.screen === "workout" && sim.workoutPhase === "rest" && (
                    <span className="num rounded-full bg-cyan/20 px-2.5 py-0.5 font-bold text-ink">
                      Floating rest {Math.floor(sim.restLeft / 60)}:{String(sim.restLeft % 60).padStart(2, "0")}
                    </span>
                  )}
                </div>

                <div className="grid min-h-[500px] grid-cols-1 lg:grid-cols-[136px_minmax(0,1fr)]">
                  {/* Persistent Desktop Sidebar */}
                  <aside
                    aria-label="Practice desktop sidebar"
                    className="flex overflow-x-auto border-r border-line bg-surface p-2 lg:block lg:space-y-1 [&>button]:shrink-0 max-lg:[&>button]:w-auto"
                  >
                    {DESK_TABS.map((item) => {
                      const on = sim.screen === item.screen;
                      return (
                        <button
                          key={item.screen}
                          type="button"
                          data-sim-t={item.tid}
                          aria-current={on ? "page" : undefined}
                          onClick={() =>
                            update((d) => {
                              d.screen = item.screen;
                              d.sheet = null;
                            }, item.tid)
                          }
                          className={`flex min-h-9 w-full items-center gap-2 rounded-xl px-2.5 text-left text-xs font-bold transition-colors ${
                            on ? "bg-accent text-accent-ink" : "text-muted hover:bg-raised hover:text-ink"
                          } ${item.tid ? hl(activeTarget, item.tid) : ""}`}
                        >
                          <Icon name={item.icon} size={15} />
                          {item.label}
                        </button>
                      );
                    })}
                  </aside>

                  <div data-viewport className="relative max-h-[520px] overflow-y-auto bg-bg">
                    {renderScreenBody()}
                    <SimModalSheet s={sim} activeTarget={activeTarget} update={update} />
                  </div>
                </div>

                {sim.toast && (
                  <div role="status" className="border-t border-line bg-surface px-3.5 py-2 text-center text-xs font-semibold text-ink">
                    {sim.toast}
                  </div>
                )}
              </div>
            ) : (
              /* PHONE FRAME */
              <div className="mx-auto w-full max-w-[392px]">
                <div
                  style={deviceThemeVars(sim)}
                  data-testid="sim-device-phone"
                  className="sim-device-surface relative overflow-hidden rounded-[2.2rem] border-4 border-[#283344] shadow-2xl"
                >
                  {/* Status bar */}
                  <div className="flex items-center justify-between bg-surface/90 px-5 pt-2.5 pb-1.5 text-xs font-semibold text-muted">
                    <span className="num text-ink">09:41</span>
                    <span className="text-xs">Practice workspace · Pro &amp; Labs</span>
                    <span className="num">100%</span>
                  </div>

                  {/* Scrollable phone viewport */}
                  <div data-viewport className="relative h-[clamp(320px,55dvh,580px)] overflow-y-auto bg-bg">
                    {renderScreenBody()}
                    <SimModalSheet s={sim} activeTarget={activeTarget} update={update} />
                  </div>

                  {/* Toast notification */}
                  {sim.toast && (
                    <div role="status" className="border-t border-line bg-raised px-3 py-1.5 text-center text-xs font-semibold text-ink">
                      {sim.toast}
                    </div>
                  )}

                  {/* 5-Tab Bottom Navigation Bar (hidden on full-screen workout/done, matching App.tsx) */}
                  {!hidePhoneTabBar && (
                    <nav aria-label="Practice app tabs" className="grid grid-cols-5 gap-1 border-t border-line bg-surface px-2 py-1.5">
                      {PHONE_TABS.map((tab) => {
                        const on =
                          sim.screen === tab.screen || (tab.screen === "progress" && (sim.screen === "recap" || sim.screen === "forged"));
                        return (
                          <button
                            key={tab.screen}
                            type="button"
                            data-sim-t={tab.tid}
                            aria-current={on ? "page" : undefined}
                            onClick={() =>
                              update((d) => {
                                d.screen = tab.screen;
                                d.sheet = null;
                              }, tab.tid)
                            }
                            className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs font-bold transition-colors ${
                              on ? "bg-accent/15 text-accent" : "text-muted hover:text-ink"
                            } ${hl(activeTarget, tab.tid)}`}
                          >
                            <Icon name={tab.icon} size={17} />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </nav>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Guided Coach & Feature Spotlight Panel */}
          <aside aria-label="Walkthrough guide" className="rounded-2xl border border-line bg-surface p-4 space-y-4">
            {lesson ? (
              lesson.finished ? (
                <div className="space-y-3 text-center py-2">
                  <Mascot mood="cheer" size={68} />
                  <p className="text-xs font-extrabold tracking-wider text-mint uppercase">Lesson {lesson.def.num} complete</p>
                  <h2 className="text-lg font-extrabold text-ink">{lesson.def.title}</h2>
                  <p className="text-sm text-muted">
                    You&apos;ve completed {doneIds.length} of {SIM_LESSONS.length} guided lessons. Keep exploring freely on the device or
                    try the next lesson.
                  </p>
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() => startLesson(nextLesson.id)}
                      className="btn-primary press flex min-h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-bold"
                    >
                      Next: {nextLesson.num} {nextLesson.title} →
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => startLesson(lesson.def.id)}
                        className="min-h-10 rounded-xl bg-raised px-3 text-xs font-bold text-ink"
                      >
                        Replay lesson
                      </button>
                      <button
                        type="button"
                        onClick={() => setLesson(null)}
                        className="min-h-10 rounded-xl bg-raised px-3 text-xs font-semibold text-muted hover:text-ink"
                      >
                        Free explore
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                (() => {
                  const curStep = lesson.def.steps[lesson.step]!;
                  const pct = Math.round((lesson.step / lesson.def.steps.length) * 100);
                  return (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold tracking-wider text-accent uppercase">
                          Lesson {lesson.def.num} · {lesson.def.mins} min
                        </span>
                        <button
                          type="button"
                          onClick={() => setLesson(null)}
                          className="rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-raised hover:text-ink"
                        >
                          Free explore
                        </button>
                      </div>

                      <div>
                        <h2 className="text-lg font-extrabold tracking-tight text-ink">{lesson.def.title}</h2>
                        <p className="mt-0.5 text-xs text-muted">{lesson.def.subtitle}</p>
                      </div>

                      {/* Mode toggle: Try it yourself vs Watch */}
                      <div className="grid grid-cols-2 gap-1 rounded-xl bg-raised p-1" role="group" aria-label="Walkthrough mode">
                        <button
                          type="button"
                          aria-pressed={!lesson.watch}
                          onClick={() => setLesson((prev) => (prev ? { ...prev, watch: false } : prev))}
                          className={`min-h-8 rounded-lg text-xs font-bold ${
                            !lesson.watch ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink"
                          }`}
                        >
                          Try it yourself
                        </button>
                        <button
                          type="button"
                          aria-pressed={lesson.watch}
                          onClick={() => setLesson((prev) => (prev ? { ...prev, watch: !prev.watch } : prev))}
                          className={`min-h-8 rounded-lg text-xs font-bold ${
                            lesson.watch ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
                          }`}
                        >
                          {lesson.watch ? "⏸ Watching…" : "▶ Watch demo"}
                        </button>
                      </div>

                      {/* Step progress */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="num text-muted">
                            STEP {String(lesson.step + 1).padStart(2, "0")} OF {lesson.def.steps.length} · {curStep.action}
                          </span>
                          <span className="num text-accent">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised">
                          <div
                            className="h-full rounded-full bg-accent transition-all duration-300"
                            style={{ width: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                      </div>

                      {/* Step instruction box */}
                      <div aria-live="polite" className="rounded-xl bg-raised/80 p-3 space-y-1.5">
                        <p className="text-sm font-extrabold text-ink">{curStep.title}</p>
                        <p className="text-xs leading-relaxed text-muted">{curStep.say}</p>
                      </div>

                      {/* Step controls */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={lesson.step === 0}
                          onClick={() => {
                            if (lesson.step === 0) return;
                            const prevIdx = lesson.step - 1;
                            const snap = lesson.snaps[prevIdx];
                            if (snap) setSim(cloneSimState(snap));
                            setLesson((cur) => (cur ? { ...cur, step: prevIdx, watch: false } : cur));
                          }}
                          className="min-h-10 rounded-xl bg-raised px-3 text-xs font-bold text-ink disabled:opacity-40"
                        >
                          ‹ Back
                        </button>
                        <button
                          type="button"
                          data-sim-show-me
                          onClick={runShowMe}
                          className="btn-primary press min-h-10 rounded-xl px-3 text-xs font-bold"
                        >
                          Show me →
                        </button>
                      </div>
                      <p className="text-center text-xs text-muted">Tap the glowing control on the device, or press Show me.</p>
                    </div>
                  );
                })()
              )
            ) : spotlight ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold tracking-wider text-cyan uppercase">Feature spotlight</span>
                  <SimTierChip tier={spotlight.tier} />
                </div>
                <h2 className="text-lg font-extrabold tracking-tight text-ink">{spotlight.name}</h2>
                <p className="text-xs leading-relaxed text-muted">{spotlight.body}</p>
                {spotlight.proPart && (
                  <p className="rounded-xl bg-violet/15 p-2.5 text-xs text-ink">
                    <strong>Pro:</strong> {spotlight.proPart}
                  </p>
                )}
                {spotlight.note && <p className="text-xs text-muted">{spotlight.note}</p>}
                <div className="rounded-xl bg-raised p-3 space-y-1">
                  <p className="text-xs font-bold text-accent">Try it right now</p>
                  <p className="text-xs text-ink">{spotlight.hint}</p>
                </div>
                {spotlight.landing && (
                  <a
                    href={`/features/${spotlight.landing}/`}
                    className="inline-block text-xs font-bold text-accent underline underline-offset-2"
                  >
                    Read the full {spotlight.name} guide →
                  </a>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => startLesson("workout")}
                    className="min-h-10 w-full rounded-xl bg-raised px-3 text-xs font-bold text-ink hover:bg-raised/80"
                  >
                    Start guided Lesson 01
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <span className="text-xs font-extrabold tracking-wider text-mint uppercase">Free explore</span>
                <h2 className="text-lg font-extrabold text-ink">Tap anything on the device</h2>
                <p className="text-xs leading-relaxed text-muted">
                  Switch tabs, change a weight or try the watch controls. Pick a lesson to get step-by-step instructions.
                </p>
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => startLesson("workout")}
                    className="btn-primary min-h-10 w-full rounded-xl px-3 text-xs font-bold"
                  >
                    Start Lesson 01 · Log a workout
                  </button>
                  <button
                    type="button"
                    onClick={() => startLesson("create")}
                    className="min-h-10 w-full rounded-xl bg-raised px-3 text-xs font-bold text-ink"
                  >
                    Lesson 02 · Create a routine
                  </button>
                </div>
              </div>
            )}

            <div className="border-t border-line/70 pt-3">
              <Link
                href={APP_PATH}
                prefetch={false}
                data-cta="simulator-coach"
                className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-line bg-raised/60 px-3 text-xs font-bold text-ink hover:border-accent/60"
              >
                Open the real app (free, no account) →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <aside className="card-tint my-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between" aria-label="Try the app">
        <div>
          <p className="font-bold">Ready to train with your own gym and weights?</p>
          <p className="mt-1 text-sm text-muted">Start free on Android, iPhone or the web. Your practice workouts stay here.</p>
        </div>
        <div className="shrink-0">
          <Link
            href={APP_PATH}
            prefetch={false}
            data-cta="simulator-mid"
            className="press btn-primary inline-flex min-h-12 items-center justify-center rounded-2xl px-6 font-semibold"
          >
            Start free in the app
          </Link>
        </div>
      </aside>

      {/* EVERY FEATURE & CONNECTION DIRECTORY ("Show me any feature") */}
      <section id="every-feature" aria-labelledby="every-feature-heading" className="scroll-mt-20 space-y-6">
        <div>
          <p className="text-xs font-extrabold tracking-wider text-accent uppercase">Complete feature directory</p>
          <h2 id="every-feature-heading" className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
            Show me any of Liftsmith&apos;s {totalFeatures} features.
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            Choose a feature from{" "}
            <Link href="/features/" className="text-accent underline underline-offset-2">
              /features/
            </Link>{" "}
            or a connection to open its practice screen. Watches, sensors and accounts use sample data.
          </p>
        </div>

        {/* Search + Tier + Category Filter Bar */}
        <div className="rounded-2xl border border-line bg-surface p-3.5 space-y-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <label className="flex flex-1 items-center gap-2 rounded-xl bg-raised px-3 py-2">
              <span className="text-xs font-semibold text-muted">Filter:</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search plate math, watch, superset, rehab, camera, Sonos…"
                aria-label="Filter simulator features"
                className="w-full bg-transparent text-sm text-ink outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-1 rounded-xl bg-raised p-1" role="group" aria-label="Filter by plan tier">
              {(
                [
                  ["all", "All"],
                  ["free", "Free"],
                  ["both", "Free + Pro"],
                  ["pro", "Pro"],
                  ["lab", "Labs"],
                ] as const
              ).map(([t, label]) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tierFilter === t}
                  onClick={() => setTierFilter(t)}
                  className={`min-h-8 rounded-lg px-2.5 text-xs font-bold ${
                    tierFilter === t ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(query || groupFilter !== "all" || tierFilter !== "all") && (
            <div className="flex items-center justify-between gap-2 text-sm">
              <p role="status">
                {filteredGroups.length || filteredConnections.length
                  ? `${filteredGroups.reduce((n, g) => n + g.features.length, 0)} features · ${filteredConnections.reduce((n, g) => n + g.rows.length, 0)} connections`
                  : "No matches. Try another search or clear the filters."}
              </p>
              <button
                type="button"
                className="min-h-10 shrink-0 px-2 font-semibold text-accent"
                onClick={() => {
                  setQuery("");
                  setTierFilter("all");
                  setGroupFilter("all");
                }}
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Category chips */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Feature categories">
            <button
              type="button"
              aria-pressed={groupFilter === "all"}
              onClick={() => setGroupFilter("all")}
              className={`min-h-8 rounded-full px-3 text-xs font-semibold ${
                groupFilter === "all" ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
              }`}
            >
              All categories
            </button>
            {groups.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={groupFilter === g.id}
                onClick={() => setGroupFilter(g.id)}
                className={`min-h-8 rounded-full px-3 text-xs font-semibold ${
                  groupFilter === g.id ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
                }`}
              >
                {g.title} ({g.features.length})
              </button>
            ))}
            <button
              type="button"
              aria-pressed={groupFilter === "connections"}
              onClick={() => setGroupFilter("connections")}
              className={`min-h-8 rounded-full px-3 text-xs font-semibold ${
                groupFilter === "connections" ? "bg-accent text-accent-ink" : "bg-raised text-muted hover:text-ink"
              }`}
            >
              Connections ({connectionGroups.reduce((n, g) => n + g.rows.length, 0)})
            </button>
          </div>
        </div>

        {/* Feature Groups Grid (gap-4 = 16px so no two cards ever touch) */}
        <div className="space-y-10">
          {filteredGroups.map((g) => (
            <div key={g.id} id={`sim-group-${g.id}`} className="space-y-3">
              <div>
                <h3 className="text-xl font-extrabold tracking-tight text-ink">{g.title}</h3>
                <p className="text-sm text-muted">{g.intro}</p>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.features.map((f) => {
                  const jump = SIM_FEATURE_TARGETS[f.id];
                  const active = spotlight?.id === f.id;
                  return (
                    <li
                      key={f.id}
                      className={`flex flex-col justify-between rounded-2xl border bg-surface p-4 gap-3 ${
                        active ? "border-accent" : "border-line"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold leading-snug text-ink">{f.name}</h4>
                          <SimTierChip tier={f.tier} />
                        </div>
                        <p className="text-xs leading-relaxed text-muted">{f.body}</p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-xs font-medium text-faint">
                          {jump?.device === "watch" ? "Watch" : jump?.device === "desktop" ? "Desktop" : "Phone & Web"}
                        </span>
                        <button
                          type="button"
                          aria-label={`Show me ${f.name}`}
                          data-sim-jump={f.id}
                          onClick={() => jumpToFeature(f)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-xl bg-raised px-3 text-xs font-bold text-ink hover:bg-accent hover:text-accent-ink transition-colors"
                        >
                          Show me ↑
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Connected Apps & Hardware */}
          {filteredConnections.length > 0 && (
            <div id="sim-group-connections" className="space-y-3">
              <div>
                <h3 className="text-xl font-extrabold tracking-tight text-ink">Connected apps, watches &amp; gym gear</h3>
                <p className="text-sm text-muted">
                  Health platforms, smartwatches, Bluetooth sensors, speakers, calendars and AI assistants.
                </p>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredConnections.flatMap((cg) =>
                  cg.rows.map((c) => (
                    <li key={c.id} className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-ink">{c.name}</h4>
                          <SimTierChip tier={c.tier} />
                        </div>
                        <p className="text-xs leading-relaxed text-muted">{c.does}</p>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-faint">
                          {c.android === "soon" ? "Coming soon" : c.android === "investigating" ? "Investigating" : "Practice preview"}
                        </span>
                        <button
                          type="button"
                          aria-label={`Show me ${c.name}`}
                          data-sim-conn={c.id}
                          onClick={() => jumpToConnection(c)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-xl bg-raised px-3 text-xs font-bold text-ink hover:bg-accent hover:text-accent-ink transition-colors"
                        >
                          Show me ↑
                        </button>
                      </div>
                    </li>
                  )),
                )}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
