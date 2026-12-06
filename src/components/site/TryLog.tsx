"use client";

// "Try it" on the home page: the app's workout loop in one card. Log set bursts like the app, the rest timer starts
// itself (ten seconds here), the next set is already filled in, the last set says so, and the end says what next
// time's weight is and why (action over stats). Nothing is saved. Weights follow the page's kg / lb switch.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { burst } from "@/components/app/burst";
import { Mascot } from "@/components/app/Mascot";
import { APP_PATH } from "@/lib/site";

import { TRY_LOAD } from "./heroProgram";
import { useSiteUnit } from "./siteUnit";

export interface TryWords {
  setOf: string;
  log: string;
  last: string;
  rest: string;
  restOver: string;
  next: string;
  logged: string;
  demoRest: string;
  done: string;
  nextTime: string;
  again: string;
  cta: string;
  eachSide: string;
}

const SETS = 3;
const REPS = 8;
const REST_S = 10;

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

export function TryLog({ name, words: w, plates }: { name: string; words: TryWords; plates: { kg: number[]; lb: number[] } }) {
  const unit = useSiteUnit();
  const [set, setSet] = useState(0);
  const [phase, setPhase] = useState<"ready" | "rest" | "done">("ready");
  const [restEnd, setRestEnd] = useState(0);
  const [now, setNow] = useState(0);
  const [said, setSaid] = useState("");
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (phase !== "rest") return undefined;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= restEnd) {
        setPhase("ready");
        setSaid(w.restOver);
      }
    }, 200);
    return () => clearInterval(id);
  }, [phase, restEnd, w.restOver]);

  const weight = unit === "kg" ? TRY_LOAD.kg : TRY_LOAD.lb;
  const last = set === SETS - 1;

  const log = () => {
    if (last) {
      burst(button.current, { check: true, count: 24, reach: 110 });
      setPhase("done");
      setSaid(w.done);
      return;
    }
    burst(button.current, { check: true });
    const t = Date.now();
    setSaid(fill(w.logged, { n: set + 1 }));
    setSet(set + 1);
    setNow(t);
    setRestEnd(t + REST_S * 1000);
    setPhase("rest");
  };

  const again = () => {
    setSet(0);
    setPhase("ready");
    setSaid("");
  };

  const left = Math.max(0, Math.ceil((restEnd - now) / 1000));
  const ring = 2 * Math.PI * 22;

  return (
    <div className="relative rounded-[20px] border border-line bg-surface p-5 sm:p-7">
      <p className="sr-only" role="status">
        {said}
      </p>
      {phase === "done" ? (
        <div className="flex min-h-[22rem] flex-col items-center justify-center text-center">
          <Mascot mood="cheer" size={88} />
          <p className="mt-4 text-2xl font-bold tracking-tight">{w.done}</p>
          <p className="mt-2 max-w-sm text-muted">
            {fill(w.nextTime, { weight: unit === "kg" ? `${TRY_LOAD.nextKg} kg` : `${TRY_LOAD.nextLb} lb` })}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={APP_PATH}
              prefetch={false}
              data-cta="try-done"
              className="press inline-flex min-h-14 items-center justify-center rounded-2xl bg-accent px-7 text-lg font-semibold text-accent-ink"
            >
              {w.cta}
            </Link>
            <button
              type="button"
              onClick={again}
              className="press inline-flex min-h-14 items-center justify-center rounded-2xl border border-line bg-raised px-6 text-lg font-semibold"
            >
              {w.again}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[22rem] flex-col">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p key={set} className="animate-[pop_300ms_var(--ease-bounce)_both] font-mono text-xs tracking-widest text-holo uppercase">
                {phase === "rest" ? `${w.next} · ` : ""}
                {fill(w.setOf, { n: set + 1, total: SETS })}
              </p>
              <p className="mt-1 truncate text-xl font-bold">{name}</p>
            </div>
            <ol className="flex shrink-0 gap-1.5 pt-1" aria-hidden>
              {Array.from({ length: SETS }, (_, k) => (
                <li
                  key={k}
                  className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${k < set ? "bg-mint" : k === set ? "bg-accent" : "bg-line"}`}
                />
              ))}
            </ol>
          </div>

          <p className="num mt-5 text-5xl leading-none font-bold sm:text-6xl">
            {weight}
            <span className="text-2xl text-muted"> {unit}</span>
            <span className="px-3 text-3xl text-muted">×</span>
            {REPS}
          </p>
          <p className="num mt-2 text-sm text-muted">
            {w.eachSide} {plates[unit].join(" + ")}
          </p>

          <div className="mt-5 flex min-h-14 items-center gap-3">
            {phase === "rest" ? (
              <>
                <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden className="-rotate-90">
                  <circle cx="26" cy="26" r="22" fill="none" stroke="var(--color-line)" strokeWidth="4" />
                  <circle
                    cx="26"
                    cy="26"
                    r="22"
                    fill="none"
                    stroke="var(--color-cyan)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={ring}
                    strokeDashoffset={ring * (1 - Math.max(0, restEnd - now) / (REST_S * 1000))}
                    className="transition-[stroke-dashoffset] duration-200 ease-linear"
                  />
                </svg>
                <p>
                  <span className="block text-xs text-muted">{w.rest}</span>
                  <span className="num text-2xl font-bold text-cyan" role="timer">
                    0:{String(left).padStart(2, "0")}
                  </span>
                </p>
              </>
            ) : set > 0 ? (
              <p className="animate-[pop_300ms_var(--ease-bounce)_both] font-semibold text-cyan">{w.restOver}</p>
            ) : null}
          </div>

          <button
            ref={button}
            type="button"
            onClick={log}
            className="press squash mt-auto inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-accent text-lg font-semibold text-accent-ink shadow-[0_8px_24px_-12px_rgb(0_0_0/0.55)]"
          >
            {last ? w.last : w.log}
          </button>
          <p className="mt-3 text-center text-xs text-muted">{w.demoRest}</p>
        </div>
      )}
    </div>
  );
}
