"use client";

// Forged year story: training-log flipbook (#/forged/YYYY). docs/decisions/forged.md
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { bodyFor, LiftDemo } from "@/components/demo/LiftDemo";
import { BRAND } from "@/lib/brand";
import { forged, forgedYear, forgedYearLabel, monthRibbonTone, type Forged, type ForgedPersonaId } from "@/lib/forged";
import { createForgedLink, forgedLinkError } from "@/lib/forgedLinks";
import { toPublicPayload } from "@/lib/forgedPublic";
import { date, num, t } from "@/lib/i18n";
import { withInvite } from "@/lib/inviteLink";
import { calm, confetti, haptic, oops, sound } from "@/lib/juice";
import { fmtTonnage } from "@/lib/moments";
import type { Shareable } from "@/lib/shareCards";
import { copyText } from "@/lib/shareLinks";
import { useApp } from "@/lib/store";
import { toast } from "@/lib/toast";
import { MUSCLE_LABEL } from "@/lib/types";
import { fmtNum, fromKg } from "@/lib/units";
import { useNow } from "@/lib/useNow";
import { GOALS, yearChallenge, type YearChallengeGoal } from "@/lib/yearChallenge";

import { burst } from "./burst";
import { Backdrop, Count, DotCalendar, GainRow, Medallion, MonthBars, ShareBars, StatTile, type BackdropKind } from "./ForgedJuice";
import type { IconName } from "./icons";
import { Mascot } from "./Mascot";
import { useMyShape } from "./myShape";
import { go } from "./router";
import { loadPrefs, ShareSheet } from "./ShareSheet";
import { Button, EmptyState } from "./ui";
import { useShareInvite } from "./useShareInvite";

type PageId = "cover" | "thin" | "showed" | "lifted" | "signature" | "stronger" | "persona" | "share" | "challenge";

const PERSONA_ICON: Record<ForgedPersonaId, IconName> = {
  consistency: "flame",
  volume: "dumbbell",
  prHunter: "trophy",
  comeback: "repeat",
  nightOwl: "moon",
  allRounder: "compass",
};

/** The warm colours of a struck anvil, for the bursts on the cover and the personal bests. */
const SPARKS = ["var(--color-ember)", "var(--color-gold)", "var(--color-ink)"];

function parseYear(arg: string | undefined, now: number): number {
  const y = Number(arg);
  if (y > 2000 && y < 2100) return y;
  return forgedYear(now);
}

function MonthRibbon({ year, byMonth, best }: { year: number; byMonth: readonly number[] | null; best: number | null }) {
  return (
    <div role="img" aria-label={t("forged.monthRibbon")}>
      <div className="mb-1 flex justify-between text-[0.65rem] font-semibold uppercase tracking-wider text-faint">
        <span>{date(new Date(year, 0, 1), { month: "short" })}</span>
        <span>{date(new Date(year, 11, 1), { month: "short" })}</span>
      </div>
      <div className="flex gap-0.5" aria-hidden>
        {Array.from({ length: 12 }, (_, i) => {
          const tone = monthRibbonTone(i, byMonth, best);
          return (
            <span
              key={i}
              className="h-1.5 flex-1 rounded-full"
              style={{
                background:
                  tone === "best"
                    ? "var(--color-ember)"
                    : tone === "active"
                      ? "color-mix(in srgb, var(--color-accent) 55%, transparent)"
                      : "var(--color-raised)",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

function LogPage({
  children,
  tint,
  backdrop,
  year,
  byMonth,
  bestMonth,
}: {
  children: ReactNode;
  tint?: string;
  backdrop: BackdropKind;
  year: number;
  byMonth: readonly number[] | null;
  bestMonth: number | null;
}) {
  return (
    <div
      className="card relative flex h-full min-h-0 flex-1 flex-col overflow-hidden p-5"
      style={{
        background: tint
          ? `linear-gradient(165deg, color-mix(in srgb, ${tint} 34%, var(--color-surface)), var(--color-surface) 55%, color-mix(in srgb, var(--color-violet) 14%, var(--color-surface)))`
          : undefined,
      }}
    >
      <Backdrop kind={backdrop} />
      <div className="relative mb-4 shrink-0">
        <MonthRibbon year={year} byMonth={byMonth} best={bestMonth} />
      </div>
      <div className="fg-seq relative flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

/** The persona page waits a drum roll before it says who the lifter was this year; a second visit shows it at once. */
function PersonaPage({
  persona,
  revealed,
  onReveal,
  strip,
}: {
  persona: ForgedPersonaId;
  revealed: boolean;
  onReveal: () => void;
  strip: ReactNode;
}) {
  useEffect(() => {
    if (revealed) return undefined;
    sound.drum();
    const id = window.setTimeout(onReveal, calm() ? 0 : 1500);
    return () => window.clearTimeout(id);
  }, [revealed, onReveal]);
  return (
    <>
      <p className="text-center text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.persona.kicker")}</p>
      <div className="mt-5">
        <Medallion icon={PERSONA_ICON[persona]} revealed={revealed} />
      </div>
      <div className="mt-5 text-center" aria-live="polite">
        {revealed ? (
          <div key="name" className="animate-spring-in">
            <h2 className="display text-4xl font-extrabold tracking-tight">{t(`forged.persona.${persona}`)}</h2>
            <p className="mt-2 text-lg text-muted">{t(`forged.persona.${persona}.d`)}</p>
          </div>
        ) : (
          <p className="display animate-glow text-2xl font-bold text-muted">{t("forged.reveal")}</p>
        )}
      </div>
      <div className="mt-auto pt-6">{strip}</div>
    </>
  );
}

function shareItems(f: Forged, unit: "kg" | "lb"): Shareable[] {
  const kicker = t("forged.kicker");
  const year = forgedYearLabel(f.year);
  const base = { kicker, footer: BRAND.name, tiles: [] as [string, string][], lines: [] as string[] };
  return [
    {
      id: `forged-${f.year}-summary`,
      kind: "recap",
      label: t("forged.summary", { year }),
      figure: f.topExercise?.id,
      file: `liftsmith-forged-${f.year}`,
      card: (o) => ({
        kicker,
        headline: t("forged.summary", { year }),
        tiles: [
          [t("recap.card.workouts"), num(f.workouts)],
          ...(o.weights ? ([[t("recap.card.lifted"), fmtTonnage(f.volumeKg, unit)]] as [string, string][]) : []),
          [t("recap.card.prs"), num(f.prs.length)],
        ],
        lines: [t(`forged.persona.${f.persona}` as const), o.weights && f.likeA ? t("forged.liftedLike", { thing: f.likeA }) : null].filter(
          (x): x is string => !!x,
        ),
        footer: BRAND.name,
        name: o.name,
      }),
    },
    {
      id: `forged-${f.year}-workouts`,
      kind: "recap",
      label: t("recap.card.workouts"),
      figure: f.topExercise?.id,
      file: `liftsmith-forged-${f.year}-workouts`,
      card: (o) => ({
        ...base,
        headline: year,
        big: { value: num(f.workouts), label: t("forged.workouts") },
        lines: f.longestStreakWeeks > 1 ? [t("forged.streak", { n: f.longestStreakWeeks })] : [],
        name: o.name,
      }),
    },
    {
      id: `forged-${f.year}-lifted`,
      kind: "recap",
      label: t("recap.card.lifted"),
      figure: f.topExercise?.id,
      file: `liftsmith-forged-${f.year}-lifted`,
      card: (o) => ({
        ...base,
        headline: year,
        big: o.weights
          ? { value: fmtTonnage(f.volumeKg, unit), label: t("recap.card.lifted") }
          : { value: num(f.sets), label: t("recap.card.sets") },
        lines: o.weights && f.likeA ? [t("forged.liftedLike", { thing: f.likeA })] : [],
        name: o.name,
      }),
    },
  ];
}

export function ForgedScreen({ arg }: { arg?: string }) {
  const { events, profile, joinYearChallenge } = useApp();
  const now = useNow(60_000);
  const year = parseYear(arg, now);
  const f = useMemo(() => forged(events, year, now), [events, year, now]);
  const ch = useMemo(() => yearChallenge(events, now), [events, now]);
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [sharing, setSharing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const shareInvite = useShareInvite();
  const shape = useMyShape();
  const [goal, setGoal] = useState<YearChallengeGoal>(8);
  const fired = useRef(new Set<PageId>());
  const stampRef = useRef<HTMLSpanElement>(null);
  const prRef = useRef<HTMLParagraphElement>(null);
  const tenths = Math.round(f.seconds / 360);
  const unit = profile.unit;
  const prCount = f.prs.length;

  const pages = useMemo<PageId[]>(
    () =>
      f.eligible
        ? ["cover", "showed", "lifted", ...(f.topExercise ? (["signature"] as const) : []), "stronger", "persona", "share", "challenge"]
        : ["thin", "challenge"],
    [f.eligible, f.topExercise],
  );
  const cur = pages[Math.min(page, pages.length - 1)]!;
  // Pages with buttons of their own keep the whole card for them: the page turns by swipe, arrow keys or its buttons.
  const interactive = cur === "share" || cur === "challenge";

  const goPage = (delta: 1 | -1) => {
    const to = Math.max(0, Math.min(pages.length - 1, page + delta));
    if (to === page) return;
    haptic("select");
    sound.page();
    setDir(delta);
    setPage(to);
  };

  // What each page does once as it opens: sparks from the year, a climbing run under a counting number, gold for bests.
  useEffect(() => {
    if (fired.current.has(cur)) return undefined;
    fired.current.add(cur);
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    if (cur === "cover")
      later(700, () => {
        burst(stampRef.current, { count: 20, reach: 120, colours: SPARKS });
        haptic("thud");
        sound.start();
      });
    if (cur === "showed" || cur === "lifted") sound.count();
    if (cur === "stronger" && prCount > 0)
      later(600, () => {
        burst(prRef.current, { count: 18, reach: 100, colours: SPARKS });
        haptic("double");
        sound.pr();
      });
    if (cur === "share") later(350, () => sound.done());
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [cur, prCount]);

  const reveal = useCallback(() => {
    setRevealed(true);
    haptic("celebrate");
    sound.badge();
    sound.applause();
    void confetti(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Don't steal Space/arrows from buttons, radios or fields on share/challenge.
      const el = e.target;
      if (el instanceof HTMLElement && el.closest("button, a, input, textarea, select, [role='radio'], [contenteditable='true']")) {
        if (e.key !== "Escape") return;
      }
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goPage(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPage(-1);
      }
      if (e.key === "Escape") go("today");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const touchX = useRef<number | null>(null);
  const touchOnControl = useRef(false);
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.changedTouches[0]?.clientX ?? null;
    const start = e.target;
    // Invisible page-turn hit zones are buttons, but a swipe that starts on them must still turn the page —
    // especially swipe-right (back), which usually begins on the left third.
    touchOnControl.current =
      start instanceof Element &&
      !!start.closest("button, a, input, textarea, select, [role='radio']") &&
      !start.closest("[data-page-turn]");
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const x0 = touchX.current;
    const x1 = e.changedTouches[0]?.clientX;
    const fromControl = touchOnControl.current;
    touchX.current = null;
    touchOnControl.current = false;
    if (fromControl || x0 == null || x1 == null) return;
    const dx = x1 - x0;
    if (Math.abs(dx) < 48) return;
    goPage(dx < 0 ? 1 : -1);
  };

  const persona = f.persona as ForgedPersonaId;
  const yearLabel = forgedYearLabel(f.year);
  /** Same Jan–Dec activity ribbon on every rich page — not a page scrubber. */
  const pageProps = { year: f.year, byMonth: f.workoutsByMonth as readonly number[], bestMonth: f.bestMonth };
  const items = shareItems(f, unit);
  const weight = (kg: number) => fmtNum(fromKg(kg, unit));
  const hoursText = (n: number) => num(n / 10);
  const tonnage = (kg: number) => fmtTonnage(kg, unit);
  const strip = (
    <div className="grid grid-cols-3 gap-2">
      <StatTile icon="calendar" token="--color-cyan" value={num(f.workouts)} label={t("recap.card.workouts")} />
      <StatTile icon="clock" token="--color-violet" value={hoursText(tenths)} label={t("forged.stat.hours")} />
      <StatTile icon="medal" token="--color-ember" value={num(prCount)} label={t("recap.card.prs")} />
    </div>
  );

  // Fill the viewport above the tab bar and Next button so the log page isn't a short card with empty space under it.
  const fill = "min-h-[calc(100dvh-var(--nav-h,5.5rem)-max(12px,env(safe-area-inset-top,0px))-1.5rem)]";

  return (
    <div className={`flex ${fill} flex-col pb-2`} data-testid="forged">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <button type="button" className="press text-sm text-muted" onClick={() => go("today")}>
          {t("forged.back")}
        </button>
        <p className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("forged.pageOf", { n: page + 1, total: pages.length })}
        </p>
        <button type="button" className="press text-sm text-muted" aria-label={t("forged.close")} onClick={() => go("today")}>
          ✕
        </button>
      </div>

      <div className="fg-stage relative mt-3 flex min-h-0 flex-1 flex-col" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {!interactive && (
          <>
            <button
              type="button"
              data-page-turn
              className="absolute inset-y-0 left-0 z-10 w-1/3 cursor-w-resize opacity-0"
              aria-label={t("forged.prev")}
              onClick={() => goPage(-1)}
            />
            <button
              type="button"
              data-page-turn
              className="absolute inset-y-0 right-0 z-10 w-1/3 cursor-e-resize opacity-0"
              aria-label={t("forged.next")}
              onClick={() => goPage(1)}
            />
          </>
        )}

        <div key={cur} className={`flex min-h-0 flex-1 flex-col ${dir > 0 ? "fg-next" : "fg-prev"}`}>
          {cur === "cover" && (
            <LogPage tint="var(--color-accent)" backdrop="embers" {...pageProps}>
              <p className="pt-10 text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.kicker")}</p>
              <h1 className="display mt-3 text-6xl font-extrabold leading-none tracking-tight">
                Forged
                <br />
                <span ref={stampRef} className="fg-stamp text-accent">
                  {yearLabel}
                </span>
              </h1>
              <p className="mt-5 text-lg text-muted">{t("forged.coverLine")}</p>
              <div className="mt-auto flex items-end justify-between gap-3 pt-8">
                <div>
                  <p className="text-sm font-semibold">{BRAND.name}</p>
                  <p className="animate-glow text-xs text-muted">{t("forged.swipe")}</p>
                </div>
                <Mascot mood="cheer" size={112} />
              </div>
            </LogPage>
          )}

          {cur === "thin" && (
            <LogPage backdrop="embers" year={f.year} byMonth={null} bestMonth={null}>
              <EmptyState icon="trophy" mascot="curious" title={t("forged.thinTitle")} body={t("forged.thinBody")} />
            </LogPage>
          )}

          {cur === "showed" && (
            <LogPage tint="var(--color-cyan)" backdrop="calendar" {...pageProps}>
              <h2 className="text-xl font-bold">{t("forged.showedUp", { year: yearLabel })}</h2>
              <div>
                <p className="display mt-3 text-7xl font-extrabold leading-none tracking-tight">
                  <Count value={f.workouts} />
                </p>
                <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-muted">{t("forged.workouts")}</p>
              </div>
              <div className="mt-4">
                <DotCalendar
                  year={f.year}
                  days={f.daysByMonth}
                  counts={f.workoutsByMonth}
                  best={f.bestMonth}
                  line={(month, n) => t("forged.monthLine", { month, n: num(n) })}
                />
              </div>
              <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
                <div>
                  <p className="display text-2xl font-bold">
                    <Count value={tenths} format={hoursText} />
                  </p>
                  <p className="text-xs text-muted">{t("forged.hours")}</p>
                </div>
                {f.longestStreakWeeks > 0 && (
                  <div>
                    <p className="display text-2xl font-bold" style={{ color: "var(--color-ember)" }}>
                      {t("forged.streak", { n: f.longestStreakWeeks })}
                    </p>
                    {f.longestStreakRange && (
                      <p className="text-xs text-muted">
                        {t("forged.streakRange", {
                          from: date(f.longestStreakRange.start, { month: "short", day: "numeric" }),
                          to: date(f.longestStreakRange.end - 1, { month: "short", day: "numeric" }),
                        })}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </LogPage>
          )}

          {cur === "lifted" && (
            <LogPage tint="var(--color-violet)" backdrop="plates" {...pageProps}>
              <h2 className="text-xl font-bold">{t("forged.lifted")}</h2>
              <div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.volumeLabel")}</p>
                <p className="display text-5xl font-extrabold leading-tight tracking-tight">
                  <Count value={Math.round(f.volumeKg)} ms={1800} format={tonnage} />
                </p>
                {f.likeA && <p className="mt-1 text-muted">{t("forged.liftedLike", { thing: f.likeA })}</p>}
              </div>
              <div className="mt-5">
                <MonthBars year={f.year} values={f.volumeByMonth} best={f.bestMonth} />
                {f.bestMonth !== null && (
                  <p className="mt-2 text-sm font-semibold" style={{ color: "var(--color-ember)" }}>
                    {t("forged.bestMonthLine", { month: date(new Date(f.year, f.bestMonth, 1), { month: "long" }) })}
                  </p>
                )}
              </div>
              {f.muscles.length > 0 && (
                <div className="mt-auto pt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.muscles")}</p>
                  <ShareBars rows={f.muscles.map((m) => ({ label: MUSCLE_LABEL[m.muscle], share: m.share }))} />
                </div>
              )}
            </LogPage>
          )}

          {cur === "signature" && f.topExercise && (
            <LogPage tint="var(--color-mint)" backdrop="aurora" {...pageProps}>
              <h2 className="text-xl font-bold">{t("forged.signature")}</h2>
              <p className="text-muted">{t("forged.signatureLine")}</p>
              <div className="mt-2 h-64">
                <LiftDemo
                  exerciseId={f.topExercise.id}
                  body={bodyFor(profile.sex)}
                  shape={shape}
                  bare
                  fps={30}
                  frameClassName="h-64 w-full"
                />
              </div>
              <div className="mt-auto pt-4">
                <p className="display text-3xl font-extrabold tracking-tight">{f.topExercise.name}</p>
                <p className="mt-1 font-semibold" style={{ color: "var(--color-mint)" }}>
                  {t("forged.signatureSets", { n: num(f.topExercise.sets) })}
                </p>
              </div>
            </LogPage>
          )}

          {cur === "stronger" && (
            <LogPage tint="var(--color-ember)" backdrop="rays" {...pageProps}>
              <h2 className="text-xl font-bold">{t("forged.stronger")}</h2>
              <p ref={prRef} className="display mt-3 text-4xl font-extrabold tracking-tight">
                {t("forged.prs", { n: num(prCount) })}
              </p>
              {f.improved.length > 0 && (
                <div className="mt-6">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.improved")}</p>
                  <ul className="space-y-4">
                    {f.improved.map((row, i) => (
                      <GainRow
                        key={row.exerciseId}
                        rank={i + 1}
                        name={row.name}
                        from={row.fromE1rm}
                        to={row.toE1rm}
                        pct={Math.round((row.gain / Math.max(row.fromE1rm, 0.01)) * 100)}
                        range={t("forged.fromTo", { from: weight(row.fromE1rm), to: weight(row.toE1rm), unit })}
                      />
                    ))}
                  </ul>
                </div>
              )}
              {f.heaviest && (
                <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {t("forged.heaviest", { name: f.heaviest.name })}
                    </p>
                    <p className="display text-3xl font-extrabold">
                      <Count value={Math.round(fromKg(f.heaviest.weight, unit))} />{" "}
                      <span className="text-base font-semibold text-muted">{unit}</span>
                    </p>
                  </div>
                  <Mascot mood="cheer" size={72} />
                </div>
              )}
            </LogPage>
          )}

          {cur === "persona" && (
            <LogPage tint="var(--grad-c)" backdrop="spotlight" {...pageProps}>
              <PersonaPage persona={persona} revealed={revealed} onReveal={reveal} strip={strip} />
            </LogPage>
          )}

          {cur === "share" && (
            <LogPage tint="var(--color-accent)" backdrop="stars" {...pageProps}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="display text-3xl font-extrabold tracking-tight">{t("forged.summary", { year: yearLabel })}</h2>
                  <p className="mt-1 font-semibold text-accent">{t(`forged.persona.${persona}`)}</p>
                </div>
                <Mascot mood="happy" size={64} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <StatTile icon="calendar" token="--color-cyan" value={num(f.workouts)} label={t("recap.card.workouts")} />
                <StatTile icon="dumbbell" token="--color-violet" value={tonnage(f.volumeKg)} label={t("recap.card.lifted")} />
                <StatTile icon="medal" token="--color-ember" value={num(prCount)} label={t("recap.card.prs")} />
              </div>
              <p className="mt-4 text-sm text-muted">{t("forged.shareHint")}</p>
              <div className="mt-auto pt-4">
                <Button
                  className="w-full py-4"
                  onClick={() => {
                    haptic("tap");
                    goPage(1);
                  }}
                >
                  {t("forged.toChallenge")}
                </Button>
                <Button
                  kind="ghost"
                  className="mt-2 w-full py-4"
                  icon="share"
                  onClick={() => {
                    haptic("tap");
                    setSharing(true);
                  }}
                >
                  {t("forged.share")}
                </Button>
                <Button
                  kind="ghost"
                  className="mt-2 w-full py-4"
                  disabled={publishing}
                  onClick={() => {
                    void (async () => {
                      haptic("tap");
                      setPublishing(true);
                      try {
                        const prefs = loadPrefs();
                        const displayName = profile.name.trim().slice(0, 40);
                        const payload = toPublicPayload(f, {
                          weights: prefs.weights,
                          name: prefs.name && displayName ? displayName : null,
                        });
                        const link = await createForgedLink(payload);
                        const url = withInvite(link.url, await shareInvite.get());
                        if (await copyText(url)) toast(t("forged.published"));
                        else toast(url);
                      } catch (e) {
                        oops();
                        toast(forgedLinkError(e));
                      } finally {
                        setPublishing(false);
                      }
                    })();
                  }}
                >
                  {t("forged.publish")}
                </Button>
              </div>
            </LogPage>
          )}

          {cur === "challenge" && (
            <LogPage tint="var(--color-violet)" backdrop="stars" year={f.year} byMonth={null} bestMonth={null}>
              <h2 className="text-2xl font-extrabold tracking-tight">{t("ych.title")}</h2>
              {ch ? (
                <div>
                  <p className="mt-1 text-sm text-muted">
                    {t("ych.range", {
                      from: date(ch.start, { month: "short", day: "numeric", year: "numeric" }),
                      to: date(ch.end - 1, { month: "short", day: "numeric", year: "numeric" }),
                    })}
                  </p>
                  <p className="mt-3 text-sm">{t("ych.body", { year: String(ch.seasonYear) })}</p>
                  {ch.joined && ch.goal ? (
                    <div className="mt-6">
                      <div className="flex items-center gap-3">
                        <Mascot mood="cheer" size={64} />
                        <p className="display text-3xl font-bold">
                          {ch.done ? t("ych.done") : t("ych.progress", { n: ch.progress, goal: ch.goal })}
                        </p>
                      </div>
                      <div
                        className="mt-3 h-2.5 overflow-hidden rounded-full bg-raised"
                        role="progressbar"
                        aria-valuenow={ch.progress}
                        aria-valuemax={ch.goal}
                      >
                        <div
                          className="fg-fill h-full rounded-full bg-gradient-to-r from-accent to-good"
                          style={{ width: `${Math.min(100, (ch.progress / ch.goal) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted">{t("ych.pick")}</p>
                      <div className="mt-2 space-y-2" role="radiogroup" aria-label={t("ych.pick")}>
                        {GOALS.map((g) => (
                          <button
                            key={g}
                            type="button"
                            role="radio"
                            aria-checked={goal === g}
                            onClick={() => {
                              haptic("select");
                              sound.tick();
                              setGoal(g);
                            }}
                            className="press flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-left"
                            style={{
                              borderColor: goal === g ? "var(--color-accent)" : "var(--color-line)",
                              boxShadow: goal === g ? "0 0 0 1px var(--color-accent)" : undefined,
                              background: "color-mix(in srgb, var(--color-surface) 70%, transparent)",
                            }}
                          >
                            <span
                              className="mt-1 h-4 w-4 shrink-0 rounded-full border-2"
                              style={{
                                borderColor: goal === g ? "var(--color-accent)" : "var(--color-muted)",
                                background: goal === g ? "var(--color-accent)" : "transparent",
                              }}
                            />
                            <span>
                              <span className="block font-semibold">{t(`ych.goal${g}`)}</span>
                              <span className="block text-sm text-muted">{t(`ych.goal${g}.d`)}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                      <Button
                        className="mt-4 w-full py-4"
                        onClick={() => {
                          haptic("success");
                          joinYearChallenge(goal);
                          sound.milestone();
                          sound.applause(1.8);
                          void confetti(true);
                        }}
                      >
                        {t("ych.join")}
                      </Button>
                      <p className="mt-2 text-xs text-faint">{t("ych.late")}</p>
                    </>
                  )}
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted">{t("ych.late")}</p>
              )}
            </LogPage>
          )}
        </div>
      </div>

      {(page > 0 || (page < pages.length - 1 && !interactive)) && (
        <div className="mt-4 flex shrink-0 gap-2">
          {page > 0 && (
            <Button kind="ghost" className={`py-4 ${page < pages.length - 1 && !interactive ? "flex-1" : "w-full"}`} onClick={() => goPage(-1)}>
              {t("forged.prev")}
            </Button>
          )}
          {page < pages.length - 1 && !interactive && (
            <Button className={`py-4 ${page > 0 ? "flex-1" : "w-full"}`} onClick={() => goPage(1)}>
              {t("forged.next")}
            </Button>
          )}
        </div>
      )}

      <ShareSheet open={sharing} onClose={() => setSharing(false)} items={items} />
    </div>
  );
}
