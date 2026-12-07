"use client";

// The monthly recap and the year in lifting (#/recap/m<start> or #/recap/y<year>): a short run of big
// cards with the period's highlights, and a share button. Derived from events (recap.ts).
import { useMemo, useState } from "react";

import { BRAND } from "@/lib/brand";
import { date, num, t } from "@/lib/i18n";
import { haptic } from "@/lib/juice";
import { fmtTonnage } from "@/lib/moments";
import { recapNext } from "@/lib/progressDelight";
import { monthOf, recap, recapMonths, yearOf, type Period } from "@/lib/recap";
import type { Shareable } from "@/lib/shareCards";
import { useApp } from "@/lib/store";
import { MUSCLE_LABEL } from "@/lib/types";
import { fmtNum, fromKg } from "@/lib/units";
import { useNow } from "@/lib/useNow";
import { addLocalDays, firstDayOf, weekOf } from "@/lib/weekPlan";

import { PlanWeekSheet } from "./PlanWeek";
import { go } from "./router";
import { ShareSheet } from "./ShareSheet";
import { Button, Chip, EmptyState, ScreenHeader } from "./ui";

const cap = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

export function parsePeriod(arg: string | undefined, now: number): Period {
  if (arg?.startsWith("y")) {
    const y = Number(arg.slice(1));
    if (y > 2000) return yearOf(new Date(y, 6, 1).getTime());
  }
  if (arg?.startsWith("m")) {
    const ms = Number(arg.slice(1));
    if (ms > 0) return monthOf(ms + 86400_000);
  }
  return monthOf(now);
}

export function Recap({ arg }: { arg?: string }) {
  const { events, profile } = useApp();
  const now = useNow(3600_000);
  const [period, setPeriod] = useState(() => parsePeriod(arg, now));
  const r = useMemo(() => recap(events, period, now), [events, period, now]);
  const months = useMemo(() => recapMonths(events).slice(0, 12), [events]);
  const [sharing, setSharing] = useState(false);
  const [planning, setPlanning] = useState<number | null>(null);
  const unit = profile.unit;
  const hours = Math.round(r.seconds / 360) / 10;
  const cards: { k: string; big: string; small: string }[] = [
    {
      k: "workouts",
      big: num(r.workouts),
      small:
        r.weeks > 1
          ? t("recap.workoutsWeeks", { count: r.workouts, active: r.activeWeeks, weeks: r.weeks })
          : t("recap.workouts", { count: r.workouts }),
    },
    { k: "volume", big: fmtTonnage(r.volumeKg, unit), small: r.likeA ? t("recap.liftedLike", { thing: r.likeA }) : t("recap.lifted") },
    {
      k: "sets",
      big: num(r.sets),
      // Under an hour in all reads in minutes ("in 6 min"), never "in 0 hours".
      small:
        r.seconds < 3600
          ? t("recap.setsMin", { reps: num(r.reps), min: num(Math.max(1, Math.round(r.seconds / 60))) })
          : t("recap.sets", { reps: num(r.reps), hours: num(hours) }),
    },
  ];
  if (r.prs.length)
    cards.push({
      k: "prs",
      big: num(r.prs.length),
      small: t("recap.prs", {
        count: r.prs.length,
        name: r.prs[0].name,
        weight: fmtNum(fromKg(r.prs[0].weight, unit)),
        unit,
        reps: r.prs[0].reps,
      }),
    });
  if (r.topExercise) cards.push({ k: "top", big: r.topExercise.name, small: t("recap.top", { sets: r.topExercise.sets }) });
  if (r.topMuscle) cards.push({ k: "muscle", big: MUSCLE_LABEL[r.topMuscle.muscle], small: t("recap.muscle") });
  if (r.favouriteDay)
    cards.push({
      k: "day",
      big: cap(r.favouriteDay),
      small: r.timeOfDay ? t("recap.dayTod", { tod: t(`recap.tod.${r.timeOfDay}`) }) : t("recap.day"),
    });
  if (r.heaviest)
    cards.push({
      k: "heavy",
      big: `${fmtNum(fromKg(r.heaviest.weight, unit))} ${unit}`,
      small: t("recap.heavy", { name: r.heaviest.name }),
    });
  if (r.volumeChange !== null)
    cards.push({
      k: "change",
      big: `${r.volumeChange >= 0 ? "+" : ""}${num(Math.round(r.volumeChange * 100))}%`,
      small: t(period.kind === "year" ? "recap.changeYear" : "recap.changeMonth"),
    });
  if (r.avgHr) cards.push({ k: "hr", big: `${num(r.avgHr)} bpm`, small: t("recap.hr") });

  // What can be shared: the summary card, then one highlight per card ("Wrapped" for the year, growth plan item 5),
  // each built for a story (big number, one line) so a lifter can post their year a card at a time.
  const kicker = t(period.kind === "year" ? "recap.year" : "recap.month");
  const base = { kicker, footer: BRAND.name, tiles: [] as [string, string][], lines: [] as string[] };
  const summary: Shareable = {
    id: `recap-${period.kind}`,
    kind: "recap",
    label: t("recap.card.summary"),
    figure: r.topExercise?.id,
    file: `liftsmith-recap-${period.kind}`,
    card: (o) => ({
      kicker,
      headline: r.label,
      tiles: [
        [t("recap.card.workouts"), num(r.workouts)],
        ...(o.weights ? ([[t("recap.card.lifted"), fmtTonnage(r.volumeKg, unit)]] as [string, string][]) : []),
        [t("recap.card.sets"), num(r.sets)],
        [t("recap.card.prs"), num(r.prs.length)],
      ],
      lines: [
        o.weights && r.likeA ? t("recap.card.like", { thing: r.likeA }) : null,
        r.topExercise ? t("recap.card.top", { name: r.topExercise.name }) : null,
        o.weights && r.prs[0]
          ? t("recap.card.pr", { name: r.prs[0].name, weight: fmtNum(fromKg(r.prs[0].weight, unit)), unit, reps: r.prs[0].reps })
          : null,
        r.favouriteDay ? t("recap.card.day", { day: r.favouriteDay }) : null,
      ].filter((x): x is string => !!x),
      footer: BRAND.name,
      name: o.name,
    }),
  };
  const highlights: Shareable[] = [
    {
      id: `recap-${period.kind}-workouts`,
      kind: "recap",
      label: t("recap.card.workouts"),
      figure: r.topExercise?.id,
      file: `liftsmith-recap-${period.kind}-workouts`,
      card: (o) => ({
        ...base,
        headline: r.label,
        big: { value: num(r.workouts), label: t("recap.card.workouts") },
        lines: r.weeks > 1 ? [t("recap.card.weeks", { active: num(r.activeWeeks), weeks: num(r.weeks) })] : [],
        name: o.name,
      }),
    },
    {
      id: `recap-${period.kind}-lifted`,
      kind: "recap",
      label: t("recap.card.lifted"),
      figure: r.topExercise?.id,
      file: `liftsmith-recap-${period.kind}-lifted`,
      // Without weights it shows the sets instead, so the card still says something.
      card: (o) => ({
        ...base,
        headline: r.label,
        big: o.weights
          ? { value: fmtTonnage(r.volumeKg, unit), label: t("recap.card.lifted") }
          : { value: num(r.sets), label: t("recap.card.sets") },
        lines: o.weights && r.likeA ? [t("recap.card.like", { thing: r.likeA })] : [],
        name: o.name,
      }),
    },
    ...(r.prs[0]
      ? [
          {
            id: `recap-${period.kind}-pr`,
            kind: "recap" as const,
            label: t("recap.card.prs"),
            figure: r.prs[0].exerciseId,
            file: `liftsmith-recap-${period.kind}-pr`,
            card: (o: { weights: boolean; name: string | null }) => ({
              ...base,
              headline: r.prs[0]!.name,
              big: o.weights
                ? { value: `${fmtNum(fromKg(r.prs[0]!.weight, unit))} ${unit} × ${r.prs[0]!.reps}`, label: r.label }
                : { value: num(r.prs.length), label: t("recap.card.prs") },
              name: o.name,
            }),
          },
        ]
      : []),
    ...(r.topExercise
      ? [
          {
            id: `recap-${period.kind}-top`,
            kind: "recap" as const,
            label: t("recap.card.topLift"),
            figure: r.topExercise.id,
            file: `liftsmith-recap-${period.kind}-top`,
            card: (o: { weights: boolean; name: string | null }) => ({
              ...base,
              headline: r.topExercise!.name,
              big: {
                value: t("recap.card.setsOf", { count: r.topExercise!.sets, n: num(r.topExercise!.sets) }),
                label: t("recap.card.topLift"),
              },
              name: o.name,
            }),
          },
        ]
      : []),
  ];
  const shareItems = [summary, ...highlights];

  return (
    <div className="pb-2">
      <ScreenHeader
        back={{ label: t("recap.back"), onClick: () => go("stats") }}
        kicker={t(period.kind === "year" ? "recap.year" : "recap.month")}
        title={r.label}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip active={period.kind === "year"} onClick={() => setPeriod(yearOf(period.start))}>
          {t("recap.wholeYear")}
        </Chip>
        {months.map((m) => (
          <Chip key={m.start} active={period.kind === "month" && period.start === m.start} onClick={() => setPeriod(m)}>
            {date(m.start, { month: "short", year: "2-digit" })}
          </Chip>
        ))}
      </div>
      {r.workouts === 0 ? (
        <div className="card mt-6">
          <EmptyState icon="calendar" mascot="curious" title={t("recap.noneTitle")} body={t("recap.none", { period: r.label })} />
        </div>
      ) : (
        <ol className="mt-5 space-y-3">
          {cards.map((c, i) => (
            <li
              key={c.k}
              className="card animate-rise overflow-hidden p-5"
              style={{
                animationDelay: `${i * 70}ms`,
                background:
                  i === 0
                    ? "linear-gradient(135deg, color-mix(in srgb, var(--color-accent) 22%, var(--color-surface)), var(--color-surface))"
                    : undefined,
              }}
            >
              <p className="num text-4xl font-bold leading-tight">{c.big}</p>
              <p className="mt-1 text-muted">{c.small}</p>
            </li>
          ))}
          {/* The recap ends on what to do with it: plan next week around the lifter's own pattern. */}
          <li className="card animate-rise p-5" style={{ animationDelay: `${cards.length * 70}ms` }} data-testid="recap-next">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("dlp.recap.next")}</p>
            <p className="mt-1 text-lg font-bold">{recapNext(r)}</p>
            <p className="mt-1 text-sm text-muted">{t("dlp.recap.why")}</p>
            <Button
              kind="ghost"
              icon="calendar"
              className="mt-3 w-full"
              onClick={() => setPlanning(weekOf(addLocalDays(now, 7), firstDayOf(profile)))}
            >
              {t("dlp.recap.plan")}
            </Button>
          </li>
        </ol>
      )}
      {planning !== null && <PlanWeekSheet week={planning} onClose={() => setPlanning(null)} />}
      {r.workouts > 0 && (
        <Button
          className="mt-5 w-full py-4"
          icon="share"
          onClick={() => {
            haptic("tap");
            setSharing(true);
          }}
        >
          {t(period.kind === "year" ? "recap.shareYear" : "recap.shareMonth")}
        </Button>
      )}
      <ShareSheet open={sharing} onClose={() => setSharing(false)} items={shareItems} />
    </div>
  );
}
