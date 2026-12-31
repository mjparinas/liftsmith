"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { Info } from "@/components/Info";
import { FEEDBACK_LINE_MS, feedbackLine } from "@/lib/delightPass";
import { exercise } from "@/lib/exercises";
import { t } from "@/lib/i18n";
import { activeInjuries, effectFor, PART_LABEL } from "@/lib/injury";
import { haptic, sound } from "@/lib/juice";
import { barFor } from "@/lib/loads";
import { rehabInjuries } from "@/lib/partExtras";
import { loadBar } from "@/lib/plates";
import { TIMED } from "@/lib/progression";
import { useApp, type Active } from "@/lib/store";
import { effortChoices, effortKind } from "@/lib/training";
import type { EffortScale, Exercise, Gym, Routine, SetEvent, SetTag } from "@/lib/types";

import { clock, loadText, repsText } from "../format";
import { FormCheckLine } from "../FormFaults";
import { Icon } from "../icons";
import { PainSelect } from "../Injuries";
import { PlateBar, type PlateFinish } from "../Plates";
import { HUE } from "../theme";
import { Button, Ring } from "../ui";
import { GhostLine, PlateChange, useGhost } from "../WorkoutExtras";
import { AlmostThere, RestPrShare } from "../WorkoutJuice";
import { HrReadyLine, TipCard } from "./Polish";

type Ghost = ReturnType<typeof useGhost>;
type Loading = ReturnType<typeof loadBar>;
type Bar = ReturnType<typeof barFor>;

/**
 * The rest card on the workout screen: the countdown with +30 s and Skip, ghost mode, the optional
 * set-effort, feedback and pain checks, and what's next with its plates so the lifter can load while resting.
 */
export function RestCard({
  active,
  ex,
  gym,
  left,
  ghost,
  doneSets,
  warmDone,
  warming,
  lastSet,
  rated,
  scale,
  loading,
  bar,
  finish,
  now,
  setsLogged,
  lastSetStart,
  float,
}: {
  active: Active;
  ex: Exercise;
  gym: Gym;
  /** Seconds of rest left. */
  left: number;
  ghost: Ghost;
  /** Working sets of this exercise logged so far. */
  doneSets: number;
  /** Warm-up sets of this exercise logged so far. */
  warmDone: number;
  /** Still on warm-ups: Last time races last session's warm-ups. */
  warming: boolean;
  /** The set just logged, for the optional reps-left question. */
  lastSet: SetEvent | undefined;
  rated: boolean;
  scale: EffortScale | undefined;
  loading: Loading | null;
  bar: Bar | null;
  finish: PlateFinish;
  now: number;
  /** Working sets logged in this workout, for the tip (one per workout, never on the first rest). */
  setsLogged: number;
  /** When the set just finished started, for the heart-rate-ready line. */
  lastSetStart: number | undefined;
  /** Float the timer, on the desktop web app (FloatRest.tsx). */
  float?: ReactNode;
}) {
  const s = useApp();
  const { events, profile } = s;
  const unit = gym.unit;
  // A bonus set is offered once the exercise's planned sets are all in, not after every set.
  const lastItem = lastSet ? active.plan.items.find((i) => i.exerciseId === lastSet.exerciseId) : undefined;
  const lastOfExercise =
    !!lastSet &&
    (!lastItem ||
      events.filter((e) => e.type === "set" && e.sessionId === active.sessionId && e.exerciseId === lastSet.exerciseId && !e.tag).length >=
        lastItem.sets);
  // What Next up said when this rest began. A reps-left rating that re-aims the next set (rateEffort, midAdjust.ts)
  // nudges the numbers and shows the reason it wrote; the lifter's own stepper changes clear midSnap and stay still.
  const nextKey = `${active.weight}:${active.reps}`;
  const nextNote = active.plan.items[active.index]?.target.note;
  const [base, setBase] = useState({ set: lastSet?.id, key: nextKey, note: nextNote });
  if (base.set !== lastSet?.id) setBase({ set: lastSet?.id, key: nextKey, note: nextNote });
  const byRating = rated && base.set === lastSet?.id && !!active.midSnap;
  const moved = byRating && nextKey !== base.key;
  const reason = byRating && (moved || nextNote !== base.note) ? nextNote : undefined;
  return (
    <section className="card-tint animate-pop mt-5 flex flex-col items-center p-5" style={{ "--tint": HUE.cyan } as CSSProperties}>
      <Ring value={left / Math.max(1, active.restTotal)} from={HUE.cyan} to={HUE.accent} stroke={14}>
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan">{t("workout.rest")}</div>
          <div
            role="timer"
            aria-label={t("workout.restLeft", { time: clock(left) })}
            className={`display mt-1 text-[4rem] ${left <= 3.5 ? "animate-pulse text-cyan" : ""}`}
          >
            {clock(left)}
          </div>
        </div>
      </Ring>
      <div className="mt-4 flex gap-3">
        <Button kind="ghost" icon="plus" onClick={() => s.addRest(30)} label={t("workout.add30")}>
          30 s
        </Button>
        <Button kind="ghost" icon="chevronRight" onClick={() => s.skipRest()}>
          {t("workout.skipRest")}
        </Button>
      </div>
      {float}
      {lastSet && <RestPrShare set={lastSet} />}
      <HrReadyLine active={active} setStart={lastSetStart} now={now} />
      <GhostLine
        ghost={ghost}
        logged={events.filter((e) =>
          warming
            ? e.type === "warmup" && e.sessionId === active.sessionId && e.exerciseId === ex.id
            : e.type === "set" && e.sessionId === active.sessionId && e.exerciseId === ex.id,
        )}
        nextIndex={warming ? warmDone : doneSets}
        unit={profile.unit}
        warming={warming}
      />
      {lastSet && !rated && (
        <Effort
          target={lastSet.rir}
          // Reps left in the tank only fits sets counted in reps: timed sets and cardio ask how hard it was (RPE).
          scale={effortKind(exercise(lastSet.exerciseId)) === "reps" ? scale : "rpe"}
          onPick={(r) => {
            haptic("tick");
            s.rateEffort(lastSet.id, r);
          }}
        />
      )}
      {lastSet && lastOfExercise && !active.tag && !TIMED.has(lastSet.exerciseId) && <ExtraSet lastSet={lastSet} onPick={s.extraSet} />}
      <Feedback ask={active.askFeedback} onPick={s.feedback} />
      {lastSet && (
        <PainCheck sessionId={active.sessionId} exerciseId={lastSet.exerciseId} rehab={rehabOf(active, lastSet, profile.routines)} />
      )}
      <div className="mt-5 w-full border-t border-line/70 pt-4">
        <p className="text-center text-sm text-muted">
          {t("workout.nextUp")}{" "}
          <span key={moved ? nextKey : "base"} className={`inline-block font-semibold text-ink ${moved ? "animate-nudge" : ""}`}>
            {loadText(ex, active.weight, profile.unit)} × {repsText(ex, active.reps)}
          </span>
        </p>
        {reason && (
          <p className="animate-rise mt-1 text-center text-xs text-muted" data-testid="rest-next-why">
            {reason}
          </p>
        )}
        {loading && bar && (
          <div className="mt-2">
            <PlateBar loading={loading} bar={bar.weight} unit={unit} compact finish={finish} ez={bar.id === "ez"} />
          </div>
        )}
        <AlmostThere exerciseId={ex.id} weight={active.weight} reps={active.reps} since={active.startedAt - 1} />
        <PlateChange ex={ex} gym={gym} kg={active.weight} sessionId={active.sessionId} />
        {profile.delight?.formCheck !== false && !ex.custom && <FormCheckLine ex={ex} setsDone={doneSets} />}
      </div>
      <TipCard active={active} setsLogged={setsLogged} />
    </section>
  );
}

/**
 * Optional, during rest: add a bonus set of the exercise just done, a drop set (lighter, straight away)
 * or a rest-pause set (same weight after a short pause). Never shown during a set.
 */
function ExtraSet({ lastSet, onPick }: { lastSet: SetEvent; onPick: (kind: SetTag) => void }) {
  const ex = exercise(lastSet.exerciseId);
  const kinds: SetTag[] = ex.load === "bodyweight" || lastSet.weight <= 0 ? ["restPause"] : ["drop", "restPause"];
  return (
    <div className="animate-rise mt-4 w-full text-center">
      <p className="text-sm text-muted">
        {t("wk.extraAsk")}
        <Info term="setTypes" />
      </p>
      <div className={`mt-1 grid gap-2 ${kinds.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
        {kinds.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              haptic("select");
              sound.tick();
              onPick(k);
            }}
            className="press min-h-11 rounded-xl border border-line bg-surface px-2 py-2 text-sm font-semibold"
          >
            {t(k === "drop" ? "wk.dropSet" : "wk.restPause")}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * "How did it feel?" for the exercise just finished (`ask`, the store's askFeedback). The answer is saved at once,
 * and for a couple of seconds one line says what it does to next time in place of the buttons.
 */
export function Feedback({ ask, onPick }: { ask: string | null | undefined; onPick: (r: -1 | 0 | 1) => void }) {
  const [said, setSaid] = useState<string | null>(null);
  useEffect(() => {
    if (!said) return;
    const id = setTimeout(() => setSaid(null), FEEDBACK_LINE_MS);
    return () => clearTimeout(id);
  }, [said]);
  if (said)
    return (
      <p className="animate-rise mt-4 w-full rounded-2xl border border-line bg-raised/70 p-3 text-center text-sm" role="status">
        <Icon name="check" size={14} strokeWidth={2.6} className="mr-1.5 inline-block align-[-2px] text-good" />
        {said}
      </p>
    );
  if (!ask) return null;
  const name = exercise(ask).name;
  return (
    <div className="animate-rise mt-4 w-full rounded-2xl border border-line bg-raised/70 p-3 text-center">
      <p className="text-sm text-muted">{t("workout.howWas", { name })}</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {(
          [
            [1, t("workout.tooEasy")],
            [0, t("workout.aboutRight")],
            [-1, t("workout.tooHard")],
          ] as const
        ).map(([r, l]) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              haptic("select");
              sound.tick();
              setSaid(feedbackLine(r, name));
              onPick(r);
            }}
            className="press min-h-11 rounded-xl border border-line bg-surface py-2 text-sm font-medium hover:border-accent/50"
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Optional, during rest: how many more reps the lifter could have done on the set just logged. */
function Effort({ target, scale, onPick }: { target: number; scale?: "rir" | "rpe"; onPick: (rir: number) => void }) {
  const rpe = scale === "rpe";
  const aim = effortChoices(scale).find((c) => c.rir === Math.min(4, target))?.label ?? String(target);
  return (
    <div className="animate-rise mt-4 w-full text-center">
      <p className="text-sm text-muted">
        {rpe ? t("wk.rpeAsk", { aim }) : t("wk.rirAsk", { aim: target })}
        <Info term={rpe ? "rpe" : "rir"} />
      </p>
      <p className="text-xs text-muted">{t(rpe ? "wk.failureRpe" : "wk.failureRir")}</p>
      <div className="mt-1 grid grid-cols-5 gap-2" role="group" aria-label={rpe ? t("wk.rpeGroup") : t("wk.rirGroup")}>
        {effortChoices(scale).map((c) => (
          <button
            key={c.rir}
            type="button"
            onClick={() => onPick(c.rir)}
            className="press num min-h-11 rounded-xl border border-line bg-surface text-sm font-semibold"
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A set done in a rehab program: the program, when it's still saved (undefined for one that isn't), or false. */
type RehabSet = false | { routine: Pick<Routine, "rehabPart"> | undefined };

function rehabOf(active: Active, set: SetEvent, routines: readonly Routine[] | undefined): RehabSet {
  const find = (id: string | undefined) => (id ? routines?.find((r) => r.id === id) : undefined);
  if (set.partId === "rehab") return { routine: find(active.parts?.find((p) => p.kind === "rehab")?.ref) };
  return active.plan.rehab ? { routine: find(active.plan.routineId) } : false;
}

/**
 * Between sets, one optional pain check for an exercise trained despite an injury (lighter, marked
 * fine, or in a graded return): once per exercise per workout, never during a set. In a rehab routine from
 * the lifter's physio, every exercise asks, for every injury, so the physio sees pain exercise by exercise.
 */
function PainCheck({ sessionId, exerciseId, rehab }: { sessionId: string; exerciseId: string; rehab: RehabSet }) {
  const { events, ratePain } = useApp();
  const ex = exercise(exerciseId);
  // A rehab program asks about the injuries it's for: its own area, or every one for an older program (2026-11-15).
  const hurt = rehab
    ? rehabInjuries(events, rehab.routine)
    : activeInjuries(events).filter((i) => effectFor(ex, [i]) && effectFor(ex, [i])!.action !== "skip");
  const asked = (id: string) =>
    events.some((e) => e.type === "pain" && e.injuryId === id && e.sessionId === sessionId && e.exerciseId === exerciseId);
  const todo = hurt.filter((i) => !asked(i.id));
  if (!todo.length) return null;
  return (
    <div className="mt-3 w-full space-y-2">
      {todo.map((i) => (
        <PainSelect
          key={i.id}
          label={t("inj.pain.afterSet", { part: PART_LABEL[i.part] })}
          start={i.pain.at(-1)?.score ?? 0}
          onRate={(n) => ratePain(i.id, n, { sessionId, exerciseId })}
        />
      ))}
    </div>
  );
}
