"use client";

// Tools › Breathing: box breathing (and other patterns) with a guided box, sound and haptics. Moved off
// the rest card (Melvin, 2026-11-30). Pattern choice syncs on the profile; the guide runs while the
// screen is open and keeps the screen awake.
import { useEffect, useMemo, useRef, useState } from "react";

import { track } from "@/lib/analytics";
import {
  boxPoint,
  BREATH_PATTERNS,
  breathAt,
  breathPattern,
  clampCustom,
  CUSTOM_LIMITS,
  DEFAULT_PATTERN,
  patternCounts,
  type BreathCustom,
} from "@/lib/breathing";
import { t } from "@/lib/i18n";
import { haptic, keepAwake, sound } from "@/lib/juice";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";

import { Bump, Chip, Section } from "../ui";
import { ToolScreen } from "./shared";

const BOX_PATH = "M10 90 L10 10 L90 10 L90 90 Z";
const STEP_TEXT = { in: "extra.in", sip: "extra.sip", hold: "extra.hold", out: "extra.out", holdOut: "extra.holdOut" } as const;

export function BreathTool() {
  const { profile, setProfile } = useApp();
  const d = profile.delight ?? {};
  const id = d.breath ?? DEFAULT_PATTERN;
  const custom = clampCustom(d.breathCustom);
  const phases = useMemo(() => breathPattern(id, custom), [id, custom]);
  const [t0, setT0] = useState(() => Date.now());
  const key = patternCounts(phases);
  const secs = (useNow(100) - t0) / 1000;
  const m = breathAt(phases, secs);
  const lastStep = useRef<number | null>(null);

  useEffect(() => {
    track("feature", { name: "tool_breathing" });
  }, []);
  useEffect(() => {
    void keepAwake(true);
    return () => void keepAwake(false);
  }, []);
  useEffect(() => {
    if (lastStep.current !== null && lastStep.current !== m.index) {
      haptic("select");
      sound.breath(m.step === "in" || m.step === "sip" ? "up" : m.step === "out" ? "down" : "hold");
    }
    lastStep.current = m.index;
  }, [m.index, m.step]);

  const put = (p: Partial<{ breath: typeof id; breathCustom: BreathCustom }>) => setProfile({ delight: { ...d, ...p } });
  const pick = (next: typeof id) => {
    haptic("select");
    put({ breath: next });
    lastStep.current = null;
    // updater runs on the event, not during render (react-hooks/purity)
    setT0(() => Date.now());
  };
  const bump = (k: keyof BreathCustom, dir: 1 | -1, size: number) => {
    const next = clampCustom({ ...custom, [k]: custom[k] + dir * size });
    if (next[k] === custom[k]) return false;
    put({ breath: "custom", breathCustom: next });
    lastStep.current = null;
    setT0(() => Date.now());
    return true;
  };

  const scale = 0.3 + 0.7 * m.size;
  const dot = boxPoint(m.cycle);

  return (
    <ToolScreen title={t("tools.breath.title")} blurb={t("tools.breath.blurb")}>
      <Section title={t("delight.pattern")} info="breathPattern">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("delight.pattern")}>
          {BREATH_PATTERNS.map((p) => (
            <Chip key={p} active={id === p} onClick={() => pick(p)}>
              {t(`extra.p.${p}`)}
              {p !== "custom" && p !== "relax" && <span className="text-faint tabular-nums">{patternCounts(breathPattern(p))}</span>}
            </Chip>
          ))}
        </div>
        {id === "custom" && (
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
            {(Object.keys(CUSTOM_LIMITS) as (keyof BreathCustom)[]).map((k) => {
              const what = t(`delight.side.${k}`);
              return (
                <li key={k} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="text-sm">{what}</span>
                  <span className="flex items-center gap-2">
                    <Bump dir={-1} size="sm" aria={t("delight.shorter", { what })} onStep={(dir, n) => bump(k, dir, n)} />
                    <span className="display w-12 text-center text-lg" aria-live="polite">
                      {t("delight.secs", { n: custom[k] })}
                    </span>
                    <Bump dir={1} size="sm" aria={t("delight.longer", { what })} onStep={(dir, n) => bump(k, dir, n)} />
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <div className="mt-7 flex flex-col items-center rounded-2xl bg-raised py-6 text-center">
        <div className="relative grid h-40 w-40 place-items-center text-accent">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
            <path d={BOX_PATH} fill="none" stroke="currentColor" strokeOpacity={0.25} strokeWidth={3} strokeLinejoin="round" />
            <path
              d={BOX_PATH}
              pathLength={1}
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray={`${m.cycle} 1`}
            />
            <circle cx={dot.x} cy={dot.y} r={5} fill="currentColor" />
          </svg>
          <div
            className="absolute rounded-2xl bg-accent/25 motion-reduce:transition-none"
            style={{ width: `${scale * 62}%`, height: `${scale * 62}%`, transition: "width 100ms linear, height 100ms linear" }}
          />
          <span className="display relative text-4xl text-ink" aria-hidden>
            {m.left}
          </span>
        </div>
        <p className="mt-3 text-base font-semibold" aria-live="polite">
          {t(STEP_TEXT[m.step])}
        </p>
        <p className="text-sm text-muted">{t("extra.patternLine", { name: t(`extra.p.${id}`), counts: key })}</p>
        <p className="mt-2 max-w-sm px-4 text-xs text-faint">{t(`extra.why.${id}`)}</p>
      </div>
    </ToolScreen>
  );
}
