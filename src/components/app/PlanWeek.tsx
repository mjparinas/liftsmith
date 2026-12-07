"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";

import { CARD_TITLE, SECTION_LABEL } from "@/components/titles";
import { track } from "@/lib/analytics";
import { readFlag, weekKept, writeFlag } from "@/lib/delightPass";
import { clockTime, date, t } from "@/lib/i18n";
import { haptic, sound } from "@/lib/juice";
import { useApp } from "@/lib/store";
import type { WeekPlan } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import {
  addLocalDays,
  currentPlan,
  dayStartLocal,
  draftPlan,
  firstDayOf,
  offerPlan,
  planDays,
  planFit,
  plannedToday,
  savePlan,
  stepTime,
  toggleDay,
  weekDays,
  weekOf,
} from "@/lib/weekPlan";

import { Icon } from "./icons";
import { HUE } from "./theme";
import { Bump, Button, Chip, Sheet } from "./ui";

// Plan my week (Melvin, 2026-11-29; weekPlan.ts, docs/decisions/week-plan.md): a card on Today that offers to plan the
// week (once there's a workout behind the lifter) or shows the plan, and the sheet where the days, times and gym are
// picked with chips and − / + only. Reminders then quote the plan back.

const DISMISS_KEY = "liftsmith.planWeekDismissed";

function dismissedWeek(): number | null {
  try {
    const v = Number(localStorage.getItem(DISMISS_KEY));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

const timeOf = (at: number) => {
  const d = new Date(at);
  return clockTime(d.getHours(), d.getMinutes());
};

/** Today's card: the offer to plan the week, or this week's plan with today's session and its gym. */
export function WeekPlanCard() {
  const { profile, gyms, stats, setProfile } = useApp();
  const now = useNow(60_000);
  const [open, setOpen] = useState<number | null>(null);
  const [waved, setWaved] = useState(() => dismissedWeek());
  const plan = currentPlan(profile, now);
  const offer = offerPlan(profile, stats.sessions.length, now, waved);
  const today = plannedToday(profile, now);
  const starts = useMemo(() => stats.sessions.map((s) => s.start), [stats.sessions]);
  // Every planned day trained: the card says the week was kept, with one success buzz per week on this device. A
  // week that wasn't kept just shows its days, never a count of missed ones.
  const kept = !!plan && weekKept(planDays(plan, starts, now).map((d) => d.state));
  const keptWeek = kept ? plan.week : null;
  useEffect(() => {
    if (keptWeek === null || readFlag("weekKept") === String(keptWeek)) return;
    writeFlag("weekKept", String(keptWeek));
    haptic("success");
  }, [keptWeek]);
  const sheet = open !== null && <PlanWeekSheet week={open} onClose={() => setOpen(null)} />;
  const tint = { "--tint": HUE.cyan } as CSSProperties;
  const tile = (
    <span
      aria-hidden
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
      style={{ background: `color-mix(in srgb, ${HUE.cyan} 18%, transparent)`, color: HUE.cyan }}
    >
      <Icon name="calendar" size={20} />
    </span>
  );

  // No plan for the week the sheet opens on (this week, or next week on the last day): the offer.
  if (offer !== null) {
    const next = offer !== weekOf(now, firstDayOf(profile));
    return (
      <>
        <section className="card-tint mt-4 flex items-start gap-3 p-4" style={tint} data-testid="plan-week-offer">
          {tile}
          <div className="min-w-0 flex-1">
            <h2 className={CARD_TITLE}>{t(next ? "pw.offer.titleNext" : "pw.offer.title")}</h2>
            <p className="mt-1 text-sm text-muted">{t("pw.offer.body")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button kind="ghost" icon="calendar" className="py-2 text-sm" onClick={() => setOpen(offer)}>
                {t(next ? "pw.offer.ctaNext" : "pw.offer.cta")}
              </Button>
              <Button
                kind="quiet"
                className="py-2 text-sm"
                onClick={() => {
                  try {
                    localStorage.setItem(DISMISS_KEY, String(offer));
                  } catch {}
                  setWaved(offer);
                }}
              >
                {t("pw.offer.notNow")}
              </Button>
            </div>
          </div>
        </section>
        {sheet}
      </>
    );
  }
  if (!plan) return sheet || null;

  const days = planDays(plan, starts, now);
  const gym = today?.gymId ? gyms.find((g) => g.id === today.gymId) : undefined;
  const otherGym = !!gym && gym.id !== profile.activeGymId && !starts.some((s) => dayStartLocal(s) === dayStartLocal(now));
  return (
    <>
      <section className="card-tint mt-4 p-4" style={tint} data-testid="plan-week">
        <div className="flex items-start gap-3">
          {tile}
          <div className="min-w-0 flex-1">
            <h2 className={SECTION_LABEL}>{t("pw.card.title")}</h2>
            <p
              className={`mt-0.5 font-semibold ${kept ? "flex items-center gap-1.5 text-mint" : ""}`}
              data-testid={kept ? "plan-week-kept" : undefined}
            >
              {kept && <Icon name="check" size={16} strokeWidth={2.6} className="shrink-0" />}
              {kept
                ? t("dlt.pw.kept", { day: date(plan.setAt, { weekday: "long" }) })
                : today
                  ? today.gym
                    ? t("pw.card.todayGym", { time: timeOf(today.at), gym: today.gym })
                    : t("pw.card.today", { time: timeOf(today.at) })
                  : t("pw.card.count", { count: plan.days.length })}
            </p>
          </div>
          <Button kind="quiet" className="-mr-2 -mt-1 px-3 py-2 text-sm" onClick={() => setOpen(plan.week)}>
            {t("pw.card.change")}
          </Button>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label={t("pw.card.title")}>
          {days.map(({ day, state }) => (
            <li
              key={day.at}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${state === "done" ? "border-mint/40 bg-mint/12 text-mint" : state === "today" ? "border-accent/60 bg-accent/12 text-ink" : "border-line bg-surface text-muted"}`}
            >
              {state === "done" && <Icon name="check" size={14} strokeWidth={2.5} />}
              {date(day.at, { weekday: "short" })} {timeOf(day.at)}
              <span className="sr-only">{t(`pw.state.${state}`)}</span>
            </li>
          ))}
        </ul>
        {otherGym && gym && (
          <div className="mt-3">
            <Button
              kind="ghost"
              icon="pin"
              className="py-2 text-sm"
              onClick={() => {
                haptic("tick");
                setProfile({ activeGymId: gym.id });
              }}
            >
              {t("pw.card.useGym", { gym: gym.name })}
            </Button>
          </div>
        )}
      </section>
      {sheet}
    </>
  );
}

/** The sheet: the week's seven days as switches; a picked day gets a − / + time and, with more than one gym, gym chips. */
export function PlanWeekSheet({ week: startWeek, onClose }: { week: number; onClose: () => void }) {
  const { profile, gyms, setProfile } = useApp();
  const now = useNow(60_000);
  const first = firstDayOf(profile);
  const thisWeek = weekOf(now, first);
  const [week, setWeek] = useState(startWeek);
  const nameOf = (id: string) => gyms.find((g) => g.id === id)?.name;
  const [drafts, setDrafts] = useState<Record<number, { plan: WeekPlan; from: "saved" | "last" | "days" }>>(() => ({
    [startWeek]: draftPlan(profile, startWeek, now, nameOf),
  }));
  const draft = drafts[week] ?? draftPlan(profile, week, now, nameOf);
  const plan = draft.plan;
  const setPlan = (p: WeekPlan) => setDrafts((d) => ({ ...d, [week]: { ...draft, plan: p } }));
  const pickWeek = (w: number) => {
    setWeek(w);
    setDrafts((d) => (d[w] ? d : { ...d, [w]: draftPlan(profile, w, now, nameOf) }));
  };
  const today = dayStartLocal(now);
  const saved = !!profile.weekPlans?.some((p) => p.week === week);
  const fit = planFit(plan.days.length, profile.daysPerWeek);
  const active = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const fallback = { time: profile.calendar?.time ?? "18:00", ...(active ? { gymId: active.id, gym: active.name } : {}) };

  const save = () => {
    haptic("success");
    sound.toggle(true);
    setProfile({ weekPlans: savePlan(profile, plan, Date.now()) });
    track("feature", { name: "week_plan", detail: String(plan.days.length) });
    onClose();
  };
  const clear = () => {
    haptic("tick");
    setProfile({ weekPlans: savePlan(profile, { ...plan, days: [] }, Date.now()) });
    onClose();
  };

  return (
    <Sheet open onClose={onClose} title={t("pw.sheet.title")}>
      <p className="text-sm text-muted">{t("pw.sheet.intro")}</p>
      <div className="mt-3 flex gap-2" role="group" aria-label={t("pw.sheet.week")}>
        <Chip active={week === thisWeek} onClick={() => pickWeek(thisWeek)}>
          {t("pw.sheet.thisWeek")}
        </Chip>
        <Chip active={week !== thisWeek} onClick={() => pickWeek(addLocalDays(thisWeek, 7))}>
          {t("pw.sheet.nextWeek")}
        </Chip>
      </div>
      <p className="mt-3 text-xs text-faint" data-testid="plan-week-from">
        {t(`pw.from.${draft.from}`)}
      </p>
      <ul className="mt-2 space-y-2">
        {weekDays(week).map((day) => {
          const picked = plan.days.find((d) => dayStartLocal(d.at) === day);
          const gone = day < today;
          const name = date(day, { weekday: "long" });
          return (
            <li key={day} className={`rounded-2xl border p-3 ${picked ? "border-accent/50 bg-accent/10" : "border-line bg-surface"}`}>
              <div className="flex min-h-11 items-center justify-between gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={!!picked}
                  disabled={gone}
                  onClick={() => {
                    haptic("toggle");
                    sound.toggle(!picked);
                    setPlan(toggleDay(plan, day, fallback));
                  }}
                  className="press flex min-h-11 flex-1 items-center gap-3 text-left disabled:opacity-50"
                >
                  <span
                    aria-hidden
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${picked ? "border-accent bg-accent text-accent-ink" : "border-line"}`}
                  >
                    {picked && <Icon name="check" size={14} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-xs text-muted">
                      {gone ? t("pw.sheet.gone") : date(day, { month: "short", day: "numeric" })}
                    </span>
                  </span>
                </button>
                {picked && (
                  <div className="flex shrink-0 items-center gap-2">
                    <Bump
                      dir={-1}
                      size="sm"
                      aria={t("pw.sheet.earlier", { day: name })}
                      onStep={(_d, n) => {
                        const at = stepTime(picked.at, -n);
                        if (at === picked.at) return false;
                        setPlan({ ...plan, days: plan.days.map((d) => (d === picked ? { ...d, at } : d)) });
                        return true;
                      }}
                    />
                    <span className="num min-w-[4.5rem] text-center font-semibold" aria-live="polite">
                      {timeOf(picked.at)}
                    </span>
                    <Bump
                      dir={1}
                      size="sm"
                      aria={t("pw.sheet.later", { day: name })}
                      onStep={(_d, n) => {
                        const at = stepTime(picked.at, n);
                        if (at === picked.at) return false;
                        setPlan({ ...plan, days: plan.days.map((d) => (d === picked ? { ...d, at } : d)) });
                        return true;
                      }}
                    />
                  </div>
                )}
              </div>
              {picked && gyms.length > 1 && (
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t("pw.sheet.gymFor", { day: name })}>
                  {gyms.map((g) => (
                    <Chip
                      key={g.id}
                      active={picked.gymId === g.id}
                      onClick={() =>
                        setPlan({ ...plan, days: plan.days.map((d) => (d === picked ? { ...d, gymId: g.id, gym: g.name } : d)) })
                      }
                    >
                      {g.name}
                    </Chip>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted" data-testid="plan-week-fit">
        {t(`pw.fit.${fit}`, { count: plan.days.length, goal: Math.max(1, profile.daysPerWeek) })}
      </p>
      <Button className="mt-4 w-full" disabled={!plan.days.length} onClick={save}>
        {t("pw.sheet.save")}
      </Button>
      <p className="mt-2 text-center text-xs text-faint">{t("pw.sheet.promise")}</p>
      {saved && (
        <Button kind="quiet" className="mt-2 w-full" onClick={clear}>
          {t("pw.sheet.clear")}
        </Button>
      )}
    </Sheet>
  );
}
