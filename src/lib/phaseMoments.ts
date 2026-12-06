import { blockWeek } from "./block";
import { coachProgramEndAt, coachProgramNext } from "./coachProgramAssign";
import { weekOf, type Stats } from "./derive";
import { t } from "./i18n";
import type { Moment } from "./moments";
import { PROGRAM_BY_ID, programSessions } from "./programs";
import type { AppEvent, Profile, SessionStartEvent } from "./types";

// The end of a stretch of training, said on the Done screen with what comes next (action over stats): the last
// workout of a deload week, the last workout of a block's build weeks, a finished cycle of the training-max waves
// program, and the last day of a coach's program. Derived from the event log and the profile, never stored.

const WEEK = 7 * 86_400_000;

/** Sessions in one cycle of the waves program: four lifts, each through its four weeks. */
export const WAVE_CYCLE = 16;

/** The newest workout's start event. */
function startOf(events: readonly AppEvent[], sessionId: string): SessionStartEvent | undefined {
  return events.find((e): e is SessionStartEvent => e.type === "sessionStart" && e.sessionId === sessionId);
}

/** The block (build weeks, then a deload) shapes adaptive workouts and the adaptive splits, not routines or fixed programs. */
function onBlock(start: SessionStartEvent | undefined): boolean {
  if (!start || start.routine) return false;
  return !start.program || PROGRAM_BY_ID.get(start.program.id)?.kind === "split";
}

/** Was the newest workout done in a deload week of the lifter's block? (The mascot rests with them.) */
export function deloadWorkout(events: readonly AppEvent[], stats: Stats, profile: Profile): boolean {
  const s = stats.sessions[0];
  return !!s && onBlock(startOf(events, s.sessionId)) && blockWeek(profile, s.start).deload;
}

/**
 * What the newest workout finished, if anything, each with what comes next. `stats` already includes the workout.
 * A week counts as finished by the workout that meets the weekly goal, so the card shows once.
 */
export function phaseMoments(events: readonly AppEvent[], stats: Stats, profile: Profile): Moment[] {
  const s = stats.sessions[0];
  if (!s) return [];
  const start = startOf(events, s.sessionId);
  const out: Moment[] = [];
  const src = profile.planSource;

  if (onBlock(start)) {
    const week = weekOf(s.start);
    const done = stats.sessions.filter((x) => weekOf(x.start) === week).length;
    if (done === profile.daysPerWeek) {
      const now = blockWeek(profile, s.start);
      const next = blockWeek(profile, s.start + WEEK);
      if (now.deload)
        out.push({
          id: "deload-done",
          kind: "phase",
          icon: "leaf",
          tint: "mint",
          title: t("mom.deloadDone"),
          detail: t("mom.deloadDoneBody", { rir: next.rir }),
        });
      else if (next.deload)
        out.push({
          id: "block-done",
          kind: "phase",
          icon: "layers",
          tint: "accent",
          title: t("mom.blockDone"),
          detail: t("mom.blockDoneBody"),
        });
    }
  }

  if (src?.kind === "program" && src.id === "waves" && start?.program?.id === "waves") {
    const n = programSessions(events, src.id, src.startedAt).length;
    if (n > 0 && n % WAVE_CYCLE === 0)
      out.push({
        id: `cycle-${n / WAVE_CYCLE}`,
        kind: "phase",
        icon: "repeat",
        tint: "violet",
        title: t("mom.cycleDone", { n: n / WAVE_CYCLE }),
        detail: t("mom.cycleDoneBody", { next: n / WAVE_CYCLE + 1 }),
      });
  }

  if (src?.kind === "coachProgram" && start?.routine && src.dayIds.includes(start.routine) && s.start < coachProgramEndAt(src)) {
    // No program day left before it ends: on set weekdays none is scheduled; in order, tomorrow is past the end.
    const d = new Date(s.start);
    const tomorrow = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    const over = src.inOrder ? tomorrow >= coachProgramEndAt(src) : coachProgramNext(src, s.start, events) === null;
    if (over)
      out.push({
        id: `program-done-${src.assignId}`,
        kind: "phase",
        icon: "flag",
        tint: "mint",
        title: t("mom.programDone", { name: src.title }),
        detail: t("mom.programDoneBody"),
      });
  }
  return out;
}
