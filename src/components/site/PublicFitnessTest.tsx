"use client";

// Public fitness tests: the app's timer and references (fitTests.ts). Everything stays in this page's memory:
// nothing is stored, sent, or written to the address.
import { useEffect, useState } from "react";

import {
  BALANCE_CAP,
  CHAIR_SECONDS,
  cleanResult,
  FIT_RANGE,
  FIT_START,
  fitLine,
  nextGoal,
  reference,
  RETEST_DAYS,
  verdict,
  type FitVerdict,
} from "@/lib/fitTests";
import { keepAwake, sound } from "@/lib/juice";
import type { FitTest } from "@/lib/types";

import { TOOL_GRID, ToolChoice, ToolField } from "./PublicToolControls";

export interface FitnessTestText {
  how: string[];
  field: string;
  todo: string;
  topped: string;
  disclaimer: string;
}

const GET_READY = 5;
const VERDICT: Record<FitVerdict, string> = {
  above: "Above typical",
  typical: "Typical",
  below: "Room to build",
  topped: "Full 45 seconds",
};
const TONE: Record<FitVerdict, string> = {
  above: "border-good/50 bg-good/10 text-good",
  topped: "border-good/50 bg-good/10 text-good",
  typical: "border-cyan/45 bg-cyan/10 text-cyan",
  below: "border-line text-muted",
};
const BAND = { below: "bg-faint/45", typical: "bg-cyan", above: "bg-good" } as const;
export const FIT_SOURCES = {
  stepan: "Stepan et al., Applied Sciences 2026",
  springer: "Springer et al., Journal of Geriatric Physical Therapy 2007",
  lein: "Lein et al., International Journal of Sports Physical Therapy 2022",
  rikli: "Rikli and Jones, Journal of Aging and Physical Activity 1999",
} as const;

const result = (test: FitTest, n: number) => (test === "chair" ? `${n} ${n === 1 ? "stand" : "stands"}` : `${n} s`);

type Phase = "idle" | "ready" | "run";

export function PublicFitnessTest({ test, text }: { test: FitTest; text: FitnessTestText }) {
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<"all" | "male" | "female">("all");
  const [eyes, setEyes] = useState<"open" | "closed">("open");
  const [value, setValue] = useState("");
  const [tries, setTries] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [from, setFrom] = useState(0);
  const [now, setNow] = useState(0);
  const [live, setLive] = useState("");
  const [lo, hi] = FIT_RANGE[test];
  const limit = test === "chair" ? CHAIR_SECONDS : test === "balance" ? BALANCE_CAP : FIT_RANGE.hang[1];
  const elapsed = phase === "idle" ? 0 : Math.max(0, (now - from) / 1000);
  const runFor = phase === "run" ? Math.max(0, elapsed - GET_READY) : 0;
  const balanceFull = test === "balance" && tries.length >= 3;

  const ageN = Number(age);
  const ageOk = age.trim() !== "" && Number.isInteger(ageN) && ageN >= 13 && ageN <= 110;
  const ref = reference(test, ageOk ? ageN : null, sex === "all" ? undefined : sex, eyes);
  const score = value.trim() === "" ? null : cleanResult(test, Number(value));
  const v = ref && score !== null ? verdict(test, score, ref) : null;

  useEffect(() => {
    if (phase === "idle") return;
    const id = setInterval(() => {
      const at = Date.now();
      setNow(at);
      const secs = (at - from) / 1000;
      if (phase === "ready" && secs >= GET_READY) {
        setPhase("run");
        setLive("Go");
        sound.start();
      } else if (phase === "run" && secs - GET_READY >= limit) {
        setPhase("idle");
        sound.restEnd();
        setLive(test === "chair" ? "Time's up. Enter the number of stands you completed." : `Time's up: ${limit} seconds.`);
        if (test === "balance") {
          setTries((prev) => {
            const all = [...prev, limit].slice(0, 3);
            setValue(String(Math.max(...all)));
            return all;
          });
        } else if (test === "hang") setValue(String(limit));
      }
    }, 100);
    return () => clearInterval(id);
  }, [phase, from, limit, test]);

  const running = phase !== "idle";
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

  const start = () => {
    const at = Date.now();
    if (test === "chair") setValue("");
    setFrom(at);
    setNow(at);
    setPhase("ready");
    setLive("Get ready");
  };
  const stop = () => {
    setPhase("idle");
    if (phase === "run" && test !== "chair") {
      const seconds = Math.min(limit, Math.max(0, (Date.now() - from) / 1000 - GET_READY));
      const n = Math.min(hi, Math.max(lo, Math.round(seconds)));
      setLive(`Stopped at ${n} seconds`);
      if (test === "balance") {
        const all = [...tries, n];
        setTries(all);
        setValue(String(Math.max(...all)));
      } else setValue(String(n));
    } else setLive("Timer cancelled");
  };
  const clear = () => {
    setPhase("idle");
    setValue("");
    setTries([]);
    setLive("");
  };

  const shown =
    phase === "ready"
      ? `Get ready: ${Math.max(1, Math.ceil(GET_READY - elapsed))}`
      : test === "chair"
        ? phase === "run"
          ? Math.max(0, Math.ceil(limit - runFor))
          : CHAIR_SECONDS
        : Math.floor(Math.min(limit, runFor));

  const line = ref && score !== null ? fitLine(test, score, ref) : null;
  const goal = score !== null ? nextGoal(test, score) : null;
  const primary = "btn-primary press min-h-12 rounded-2xl px-5 font-semibold";
  const secondary = "press min-h-12 rounded-2xl border border-line px-5 font-semibold";

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{text.disclaimer}</p>
      <div className={TOOL_GRID}>
        <div className="card space-y-5 p-5" data-testid="fitness-timer-card">
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
            {text.how.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ol>
          {test === "balance" && (
            <ToolChoice
              label="Eyes"
              value={eyes}
              options={[
                ["open", "Eyes open"],
                ["closed", "Eyes closed"],
              ]}
              onChange={(e) => {
                if (running || e === eyes) return;
                setEyes(e);
                clear();
              }}
            />
          )}
          <div className="flex flex-col items-center gap-4 py-2">
            <div role="timer" aria-label="Test timer" className={`display num leading-none ${phase === "ready" ? "text-2xl" : "text-6xl"}`}>
              {shown}
            </div>
            <div className="flex w-full flex-wrap justify-center gap-3">
              {phase === "idle" ? (
                !balanceFull && (
                  <button type="button" className={primary} onClick={start}>
                    {test === "balance" && tries.length > 0
                      ? `Start try ${tries.length + 1} of 3`
                      : value !== ""
                        ? "Time it again"
                        : "Start test"}
                  </button>
                )
              ) : phase === "run" && test !== "chair" ? (
                <button type="button" className={`${primary} min-h-16 w-full text-lg`} onClick={stop}>
                  Stop
                </button>
              ) : (
                <button type="button" className={secondary} onClick={stop}>
                  Cancel
                </button>
              )}
              {(value !== "" || tries.length > 0) && phase === "idle" && (
                <button type="button" className={secondary} onClick={clear}>
                  Clear result
                </button>
              )}
            </div>
          </div>
          {test === "balance" && tries.length > 0 && (
            <p className="text-center text-sm text-muted">
              Tries: {tries.map((n) => `${n} s`).join(", ")}. Best: {Math.max(...tries)} s.
            </p>
          )}
          <p className="sr-only" aria-live="polite">
            {live}
          </p>
          <ToolField id="fitness-result" label={text.field} value={value} onChange={setValue} min={lo} max={hi} start={FIT_START[test]} />
          <p className="text-sm text-muted">The timer fills this in, or you can enter a result timed by someone else.</p>
        </div>

        <div className="card space-y-5 p-5">
          <ToolField id="fitness-age" label="Your age" value={age} onChange={setAge} min={13} max={110} start={30} />
          <ToolChoice
            label="Reference group"
            value={sex}
            options={[
              ["all", "Prefer not to say"],
              ["female", "Women"],
              ["male", "Men"],
            ]}
            onChange={setSex}
          />
          <div aria-live="polite" data-testid="fitness-result-card">
            {score !== null ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="display text-4xl font-extrabold">{result(test, score)}</span>
                  {v && <span className={`rounded-full border px-2.5 py-1 text-sm font-semibold ${TONE[v]}`}>{VERDICT[v]}</span>}
                </div>
                {line && ref && v && (
                  <div
                    className="mt-3"
                    role="img"
                    aria-label={`Your result, ${result(test, score)}: ${VERDICT[v]}. Typical is ${result(test, Math.round(ref.low))} to ${result(test, Math.round(ref.high))}.`}
                  >
                    <div aria-hidden className="relative px-2 pt-4">
                      <div className="relative flex h-2.5 gap-0.5">
                        {(
                          [
                            ["below", 0, line.low],
                            ["typical", line.low, line.high],
                            ["above", line.high, 1],
                          ] as const
                        )
                          .filter(([, a, b]) => b - a > 0.001)
                          .map(([band, a, b]) => (
                            <span key={band} className={`h-full basis-0 rounded-full ${BAND[band]}`} style={{ flexGrow: b - a }} />
                          ))}
                      </div>
                      <span
                        className="absolute top-2 h-5 w-1 -translate-x-1/2 rounded-full bg-ink"
                        style={{ left: `calc(0.5rem + (100% - 1rem) * ${line.at})` }}
                      />
                      <div className="num mt-1 flex justify-between text-xs text-muted">
                        <span>0</span>
                        <span>{line.max}</span>
                      </div>
                    </div>
                    <ul aria-hidden className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                      {(["below", "typical", "above"] as const)
                        .filter((b) => (b === "below" ? line.low > 0.001 : b === "above" ? line.high < 0.999 : true))
                        .map((b) => (
                          <li key={b} className="flex items-center gap-1">
                            <span className={`h-2 w-2 rounded-full ${BAND[b]}`} />
                            {VERDICT[b]}
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </>
            ) : value.trim() !== "" ? (
              <p className="text-sm">
                Enter a result from {lo} to {hi}.
              </p>
            ) : (
              <p className="text-muted">Finish the test or enter your result to see where it sits.</p>
            )}
            <p className="mt-4 text-sm text-muted">
              {ref
                ? `${
                    ref.source === "stepan"
                      ? `One small study of 38 adults aged 24 to 62 averaged ${Math.round(ref.mean ?? 0)} s for ${ref.sex === "male" ? "men" : ref.sex === "female" ? "women" : "adults"}. `
                      : ""
                  }Typical range: ${result(test, Math.round(ref.low))} to ${result(test, Math.round(ref.high))}${
                    test === "balance" ? `, eyes ${eyes}` : ""
                  }. Source: ${FIT_SOURCES[ref.source]}.`
                : !ageOk
                  ? "Enter your age to see the published reference for your age group."
                  : test === "chair" && ageN >= 60 && ageN <= 94 && sex === "all"
                    ? "The published chair stand ranges for ages 60 to 94 are separate for women and men. Choose a reference group to compare, or see both in the table below."
                    : "There's no published reference here for your age. Write down your result and compare it with your own next test."}
            </p>
            <p className="mt-3 text-sm">{v === "topped" ? (eyes === "closed" ? text.todo : text.topped) : text.todo}</p>
            {goal !== null && (
              <p className="mt-2 text-sm font-semibold">
                Next time, in about {RETEST_DAYS / 7} weeks, aim for {result(test, goal)}.
              </p>
            )}
          </div>
        </div>
      </div>
      <p className="text-sm text-muted">This page doesn&apos;t save your result. Reloading or closing it clears the test.</p>
    </div>
  );
}
