"use client";

// The public interval timer (/tools/interval-timer/): EMOM, Tabata or custom rounds from the app's own engine
// (intervals.ts), worked out from the start time on every tick so a background tab never drifts. Soft counts
// before each change and a chime when work starts, from the app's sound set (juice.ts). Nothing is stored or sent.
import { useEffect, useRef, useState } from "react";

import { changed, clampPlan, INTERVAL_MODES, stateAt, totalSeconds, type IntervalPlan, type IntervalState } from "@/lib/intervals";
import { keepAwake, sound } from "@/lib/juice";
import { fill } from "@/lib/siteLang";
import { intervalToolQuery } from "@/lib/toolQuery";
import type { IntervalUi } from "@/locales/site/tools/types";

import { Choice, NumBox } from "./NumBox";
import { useToolQuery } from "./useToolQuery";

const clock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const BAR: Record<IntervalState["phase"], string> = { ready: "bg-muted", work: "bg-accent", rest: "bg-cyan", done: "bg-good" };

/** The calculator's words in English; translated pages pass their own (src/locales/site/tools/). */
export const INTERVAL_EN: IntervalUi = {
  kind: "Kind",
  modes: { emom: "EMOM", tabata: "Tabata", custom: "Your own" },
  every: "Every (seconds)",
  work: "Work (seconds)",
  rest: "Rest (seconds)",
  rounds: "Rounds",
  total: "Total {time}, with a 5-second count-in.",
  phases: { ready: "Get ready", work: "Work", rest: "Rest", done: "Done" },
  waiting: "Ready when you are",
  roundOf: "Round {round} of {of}",
  workRound: "Work, round {round} of {of}",
  start: "Start",
  pause: "Pause",
  resume: "Resume",
  reset: "Reset",
  again: "Start again",
  finished: "Rounds: {rounds} · Work: {work}",
};

/** What a finished plan did: its rounds and the work time in them. */
export const finishedLine = (t: IntervalUi, plan: IntervalPlan) =>
  fill(t.finished, { rounds: String(plan.rounds), work: clock(plan.rounds * plan.work * 1000) });

export function IntervalTimer({ t = INTERVAL_EN }: { t?: IntervalUi }) {
  const [tool, setTool] = useToolQuery(intervalToolQuery);
  const { mode, plans } = tool;
  const [run, setRun] = useState<{ startedAt: number; pausedAt?: number } | null>(null);
  const [now, setNow] = useState(0);
  const [said, setSaid] = useState("");
  const plan = plans[mode];
  const st = run ? stateAt(plan, (run.pausedAt ?? now) - run.startedAt) : null;
  const running = !!run && run.pausedAt === undefined && st?.phase !== "done";
  const prev = useRef<IntervalState>(stateAt(plan, 0));
  const count = useRef<number | null>(null);

  useEffect(() => {
    if (!running || !run) return;
    const id = setInterval(() => {
      const at = Date.now();
      const next = stateAt(plan, at - run.startedAt);
      if (changed(prev.current, next)) {
        count.current = null;
        if (next.phase === "work") sound.restEnd();
        else if (next.phase === "rest") sound.log();
        else if (next.phase === "done") sound.fanfare();
        setSaid(
          next.phase === "work"
            ? fill(t.workRound, { round: String(next.round), of: String(plan.rounds) })
            : next.phase === "done"
              ? `${t.phases.done}. ${finishedLine(t, plan)}`
              : t.phases[next.phase],
        );
      } else if (next.left > 0 && next.left <= 3000 && count.current !== Math.ceil(next.left / 1000)) {
        count.current = Math.ceil(next.left / 1000);
        sound.countdown();
      }
      prev.current = next;
      setNow(at);
    }, 200);
    return () => clearInterval(id);
  }, [running, run, plan, t]);

  // The browser drops the lock when the tab is hidden, so it's asked for again on return.
  useEffect(() => {
    if (!running) return;
    void keepAwake(true);
    const back = () => {
      if (document.visibilityState === "visible") void keepAwake(true);
    };
    document.addEventListener("visibilitychange", back);
    return () => {
      document.removeEventListener("visibilitychange", back);
      void keepAwake(false);
    };
  }, [running]);

  const set = (patch: Partial<IntervalPlan>) => setTool({ plans: { ...plans, [mode]: clampPlan({ ...plans[mode], ...patch }) } });
  const start = () => {
    const at = Date.now();
    prev.current = stateAt(plan, 0);
    setNow(at);
    setRun({ startedAt: at });
    sound.start();
  };
  const toggle = () => {
    if (!run) return;
    const at = Date.now();
    if (run.pausedAt === undefined) setRun({ ...run, pausedAt: at });
    else {
      setNow(at);
      setRun({ startedAt: run.startedAt + (at - run.pausedAt) });
    }
  };
  const btn = "btn-primary press min-h-12 rounded-2xl px-5 font-semibold";
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0">
      <div className="card space-y-5 p-5">
        <Choice
          label={t.kind}
          value={mode}
          options={INTERVAL_MODES.map((m) => [m, t.modes[m]] as const)}
          onChange={(m) => !run && setTool({ mode: m })}
        />
        <NumBox
          key={`${mode}-w`}
          id="work"
          label={mode === "emom" ? t.every : t.work}
          value={plan.work}
          onChange={(n) => set({ work: n })}
          step={1}
          min={5}
          max={600}
        />
        {mode !== "emom" && (
          <NumBox
            key={`${mode}-r`}
            id="rest"
            label={t.rest}
            value={plan.rest}
            onChange={(n) => set({ rest: n })}
            step={1}
            min={0}
            max={600}
          />
        )}
        <NumBox
          key={`${mode}-n`}
          id="rounds"
          label={t.rounds}
          value={plan.rounds}
          onChange={(n) => set({ rounds: n })}
          step={1}
          min={1}
          max={99}
        />
        <p className="text-sm text-muted">{fill(t.total, { time: clock(totalSeconds(plan) * 1000) })}</p>
      </div>
      <div className="card flex flex-col items-center justify-center p-5 text-center">
        <div role="timer" aria-label="Interval timer">
          <p className="font-semibold text-muted">{st ? t.phases[st.phase] : t.waiting}</p>
          <p className="display text-7xl font-extrabold">{clock(st ? st.left : plan.work * 1000)}</p>
          <div aria-hidden className="mx-auto mt-2 mb-3 h-1.5 w-48 max-w-full overflow-hidden rounded-full bg-line/60">
            {st && (st.length > 0 || st.phase === "done") && (
              <div
                key={`${st.phase}-${st.round}`}
                data-testid="interval-progress"
                className={`h-full rounded-full transition-[width] duration-200 ease-linear ${BAR[st.phase]}`}
                style={{ width: `${st.length > 0 ? Math.min(100, (1 - st.left / st.length) * 100) : 100}%` }}
              />
            )}
          </div>
          <p className="num text-muted">
            {st?.phase === "done"
              ? finishedLine(t, plan)
              : fill(t.roundOf, { round: String(Math.max(1, st?.round ?? 1)), of: String(plan.rounds) })}
          </p>
        </div>
        <p className="sr-only" aria-live="polite">
          {said}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {!run ? (
            <button type="button" className={btn} onClick={start}>
              {t.start}
            </button>
          ) : (
            <>
              {st?.phase !== "done" && (
                <button type="button" className={btn} onClick={toggle}>
                  {run.pausedAt === undefined ? t.pause : t.resume}
                </button>
              )}
              <button
                type="button"
                className="press min-h-12 rounded-2xl border border-line px-5 font-semibold"
                onClick={() => setRun(null)}
              >
                {st?.phase === "done" ? t.again : t.reset}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
