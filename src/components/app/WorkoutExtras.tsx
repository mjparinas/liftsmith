"use client";

// Extras on the workout screen, all between sets or as optional one-tap shortcuts, never an extra tap
// during a set: smart plate memory, ghost mode, "same as last time", and the voice coach.
import { memo, useEffect, useMemo, useRef } from "react";

import { ghostFor, paceDelta, paceText, sameAsLast, type Ghost } from "@/lib/ghost";
import { t } from "@/lib/i18n";
import { haptic } from "@/lib/juice";
import { barFor } from "@/lib/loads";
import { changeText, lastLoadedKg, plateChange } from "@/lib/plateMemory";
import { loadBar } from "@/lib/plates";
import { TIMED } from "@/lib/progression";
import { useApp } from "@/lib/store";
import type { AppEvent, Exercise, Gym, Unit } from "@/lib/types";
import { fmtNum, fromKg } from "@/lib/units";
import { exerciseCue, restCue, say, setCue, setVoicePrefs } from "@/lib/voice";

import { clock } from "./format";
import { Icon } from "./icons";

export function useGhost(events: readonly AppEvent[], exerciseId: string | undefined, sessionId: string | undefined): Ghost | null {
  return useMemo(() => (exerciseId ? ghostFor(events, exerciseId, sessionId) : null), [events, exerciseId, sessionId]);
}

/** "Take off 2.5, then add 10 kg each side" under the plate graphic, once the bar has plates on it. */
export const PlateChange = memo(function PlateChange({
  ex,
  gym,
  kg,
  sessionId,
}: {
  ex: Exercise;
  gym: Gym;
  kg: number;
  sessionId: string;
}) {
  const events = useApp((s) => s.events);
  const enabled = useApp((s) => s.profile.delight?.plateMemory !== false);
  const c = useMemo(() => {
    if (!enabled || ex.load !== "barbell") return null;
    const prev = lastLoadedKg(events, sessionId, ex.id);
    if (prev === null) return null;
    const bar = barFor(ex, gym);
    const from = loadBar(fromKg(prev, gym.unit), bar.weight, gym.plates, ex.oneEnd).perSide;
    const to = loadBar(fromKg(kg, gym.unit), bar.weight, gym.plates, ex.oneEnd).perSide;
    return plateChange(from, to);
  }, [enabled, ex, gym, kg, sessionId, events]);
  if (!c) return null;
  const same = !c.add.length && !c.remove.length;
  return (
    <div
      className={`mt-2 rounded-xl px-3 py-2 text-center text-sm font-medium ${same ? "bg-good/10 text-good" : "bg-accent/10 text-accent"}`}
    >
      {/* The change, drawn: take-offs fade (struck through), then adds appear. Groups stay apart so chips never overlap. */}
      {!same && (
        <div className="mb-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1" aria-hidden data-testid="plate-change">
          {c.remove.length > 0 && (
            <span className="inline-flex flex-wrap items-center justify-center gap-1">
              {c.remove.map((p, i) => (
                <span
                  key={`r${i}`}
                  className="motion-safe:animate-plate-off num rounded-md border border-dashed border-line px-1.5 py-0.5 text-xs text-muted line-through [.calm_&]:animate-none"
                >
                  {fmtNum(p)}
                </span>
              ))}
            </span>
          )}
          {c.remove.length > 0 && c.add.length > 0 && (
            <span className="text-faint" aria-hidden>
              →
            </span>
          )}
          {c.add.length > 0 && (
            <span className="inline-flex flex-wrap items-center justify-center gap-1">
              {c.add.map((p, i) => (
                <span
                  key={`a${i}`}
                  className="motion-safe:animate-plate-chip-on num rounded-md bg-accent/20 px-1.5 py-0.5 text-xs font-bold text-accent [.calm_&]:animate-none"
                  style={{ animationDelay: `${450 + i * 90}ms` }}
                >
                  {fmtNum(p)}
                </span>
              ))}
            </span>
          )}
        </div>
      )}
      <p aria-live="polite">{changeText(c, gym.unit, fmtNum, ex.oneEnd)}</p>
    </div>
  );
});

/** Last time's numbers for this set, with one tap to use them. Shown on the set card. */
export function SameAsLastChip({
  ghost,
  setIndex,
  warming,
  ex,
  unit,
  weight,
  reps,
  onUse,
}: {
  ghost: Ghost | null;
  setIndex: number;
  /** Warm-up sets look up last session's warm-ups, not working sets. */
  warming?: boolean;
  ex: Exercise;
  unit: Unit;
  weight: number;
  reps: number;
  onUse: (w: number, r: number) => void;
}) {
  const last = sameAsLast(ghost, setIndex, !!warming);
  if (!last) return null;
  const same = Math.abs(last.weight - weight) < 0.01 && last.reps === reps;
  const txt = `${ex.load === "bodyweight" && last.weight === 0 ? t("ghost.bodyweight") : `${fmtNum(fromKg(last.weight, unit))} ${unit}`} × ${last.reps}${TIMED.has(ex.id) ? " s" : ""}`;
  return (
    <div className="mt-3 flex justify-center">
      {same ? (
        <span className="text-xs text-faint">{t("ghost.same", { set: txt })}</span>
      ) : (
        <button
          type="button"
          onClick={() => {
            haptic("tick");
            onUse(last.weight, last.reps);
          }}
          className="press min-h-11 rounded-full border border-line bg-raised px-4 text-sm text-muted"
        >
          {t("ghost.last", { set: txt })} · <span className="text-accent">{t("ghost.use")}</span>
        </button>
      )}
    </div>
  );
}

/** Ghost mode on the rest card: last time's rest and pace for this set. */
export function GhostLine({
  ghost,
  logged,
  nextIndex,
  unit,
  warming,
}: {
  ghost: Ghost | null;
  logged: readonly { at: number }[];
  nextIndex: number;
  unit: Unit;
  /** Rest between warm-ups races last session's warm-ups. */
  warming?: boolean;
}) {
  const enabled = useApp((s) => s.profile.delight?.ghost !== false);
  if (!enabled || !ghost) return null;
  const sets = warming ? ghost.warmups : ghost.sets;
  const next = sets[nextIndex];
  const delta = paceDelta(warming ? { ...ghost, sets: ghost.warmups } : ghost, logged);
  if (!next && delta === null) return null;
  return (
    <p className="mt-3 text-center text-sm text-muted">
      <span aria-hidden className="mr-1 inline-flex align-[-2px]">
        <Icon name="ghost" size={13} />
      </span>
      {next
        ? t(next.restSec ? "ghost.lastSetRest" : "ghost.lastSet", {
            weight: fmtNum(fromKg(next.weight, unit)),
            unit,
            reps: next.reps,
            rest: next.restSec ? clock(next.restSec) : "",
          })
        : t("ghost.stopped")}
      {delta !== null && <span className={delta >= 5 ? "text-good" : delta <= -5 ? "text-warn" : ""}> · {paceText(delta)}</span>}
    </p>
  );
}

/** The ghost's rest as a marker on the ring: where last time's rest ended. */
export function ghostRestFraction(ghost: Ghost | null, nextIndex: number, restTotal: number, warming = false): number | null {
  const r = (warming ? ghost?.warmups : ghost?.sets)?.[nextIndex]?.restSec;
  if (!r || restTotal <= 0) return null;
  return Math.max(0, Math.min(1, 1 - r / restTotal));
}

// --- Voice coach ------------------------------------------------------------------------------

export interface VoiceState {
  exName: string;
  exerciseId: string;
  setNo: number;
  sets: number;
  kg: number;
  reps: number;
  rir: number;
  unit: Unit;
  load: string;
  challenge?: boolean;
  resting: boolean;
  left: number;
  index: number;
  warmup?: boolean;
}

const platform = () =>
  (typeof window !== "undefined"
    ? (window as unknown as { Capacitor?: { getPlatform?: () => string } }).Capacitor?.getPlatform?.()
    : undefined) ?? "web";

/** The cue said when rest ends. Android's workout service says it (screen locked too); elsewhere this hook does. */
export function restEndCue(v: VoiceState): string {
  return setCue({
    name: v.exName,
    setNo: v.setNo,
    sets: v.sets,
    kg: v.kg,
    reps: v.reps,
    rir: v.rir,
    unit: v.unit,
    load: v.load,
    timed: TIMED.has(v.exerciseId),
    challenge: v.challenge,
    warmup: v.warmup,
  });
}

export function useVoiceCoach(v: VoiceState | null, enabled: boolean, engine: "system" | "amy" = "system", voiceId = "") {
  useEffect(() => {
    setVoicePrefs({ enabled, engine, voiceId });
  }, [enabled, engine, voiceId]);
  const lastIndex = useRef<number | null>(null);
  const said10 = useRef(false);
  const wasResting = useRef(false);
  useEffect(() => {
    if (!v || !enabled) return;
    // A new exercise on screen (not the first render of the workout).
    if (lastIndex.current !== null && lastIndex.current !== v.index && !v.resting) {
      say(
        exerciseCue(v.exName, v.sets, { kg: v.kg, reps: v.reps, rir: v.rir, unit: v.unit, load: v.load, timed: TIMED.has(v.exerciseId) }),
      );
    }
    lastIndex.current = v.index;
    if (v.resting && v.left <= 10.5 && v.left > 9 && !said10.current) {
      said10.current = true;
      say(restCue.ten);
    }
    if (!v.resting) said10.current = false;
    if (wasResting.current && !v.resting && platform() !== "android") say(restEndCue(v));
    wasResting.current = v.resting;
  }, [v?.index, v?.resting, Math.ceil(v?.left ?? 0), enabled]); // eslint-disable-line react-hooks/exhaustive-deps
}
