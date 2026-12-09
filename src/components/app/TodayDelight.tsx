"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";

import { nextStart, trainingDays } from "@/lib/calendar";
import { clearFlag, pickShows, readFlag, readPick, restNextLine, welcomeLines, writeFlag } from "@/lib/delightPass";
import { t } from "@/lib/i18n";
import { haptic } from "@/lib/juice";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { nextPlanned } from "@/lib/weekPlan";

import { Icon } from "./icons";
import { Mascot } from "./Mascot";
import { programName } from "./Programs";
import { go } from "./router";
import { HUE } from "./theme";
import { Button, EmptyState } from "./ui";

// Today's one-time cards from the delight pass (docs/decisions/delightful-extras.md): the first workout waiting
// after setup, and the program just picked on Programs.

/**
 * Before the first workout: what setup made of the answers (length, gym, goal) and how the weights start. It goes
 * once a workout is finished (derived from events) or with ✕, remembered on the device.
 */
export function FirstWorkoutCard() {
  const { profile, gyms, stats, active } = useApp();
  const [hidden, setHidden] = useState(() => readFlag("welcome") === "1");
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  if (hidden || active || stats.sessions.length > 0 || !gym) return null;
  const known = Object.values(profile.knownMaxes ?? {}).some((v) => !!v);
  const l = welcomeLines({ goal: profile.goal, minutes: profile.minutes, known }, gym.name);
  return (
    <section
      className="card card-tint animate-rise mt-4 flex items-start gap-3 p-4"
      style={{ "--tint": HUE.accent } as CSSProperties}
      data-testid="today-welcome"
    >
      <Mascot mood="cheer" size={56} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold">{l.title}</h2>
        <p className="mt-0.5 text-sm">{l.body}</p>
        <p className="mt-0.5 text-sm text-muted">{l.weights}</p>
      </div>
      <button
        type="button"
        aria-label={t("x.dismiss")}
        onClick={() => {
          haptic("tick");
          writeFlag("welcome", "1");
          setHidden(true);
        }}
        className="press -mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted"
      >
        <Icon name="close" size={18} />
      </button>
    </section>
  );
}

/**
 * The program just picked on Programs, greeted once: the device flag is read when Today opens and cleared, and it
 * never shows after a workout started since the pick or when today's plan is another program.
 */
export function ProgramPicked() {
  const { preview, stats, active } = useApp();
  const [pick] = useState(readPick);
  // Cleared once today's plan is ready to compare against, so a slow first plan doesn't lose the greeting.
  const ready = !!preview;
  useEffect(() => {
    if (pick && ready) clearFlag("program");
  }, [pick, ready]);
  const id = preview?.program?.id;
  if (
    active ||
    !pickShows(
      pick,
      id,
      stats.sessions.map((s) => s.start),
    )
  )
    return null;
  return (
    <p
      className="animate-rise mt-4 flex items-center gap-2 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm font-medium"
      role="status"
      data-testid="today-program-picked"
    >
      <Icon name="layers" size={16} className="shrink-0 text-accent" />
      {t("dlt.prog.picked", { program: programName(id) ?? "" })}
    </p>
  );
}

/**
 * Planned rest day: recovery is the work, with Stretch today and when the next session is from the schedule.
 * No streak guilt; Coach's notes above still show when something needs doing.
 */
export function RestDayCard() {
  const { profile } = useApp();
  const now = useNow(60_000);
  const next = useMemo(() => {
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const usual = (from: number) => nextStart(trainingDays(profile), profile.calendar?.time ?? "18:00", from);
    return nextPlanned(profile, tomorrow.getTime(), now, usual);
  }, [profile, now]);
  const when = restNextLine(next);
  return (
    <div className="card mt-6" data-testid="today-rest-day">
      <EmptyState
        icon="moon"
        mascot="sleepy"
        tint="var(--color-cyan)"
        title={t("dlt.rest.title")}
        body={t("dlt.rest.body")}
        action={
          <div className="flex w-full flex-col items-center gap-2">
            {when && <p className="text-sm text-muted">{when}</p>}
            <Button kind="ghost" icon="stretch" onClick={() => go("stretch", "rest")}>
              {t("str.restCard")}
            </Button>
          </div>
        }
      />
    </div>
  );
}
