"use client";

// The Forged flipbook, shared by the in-app story and the public /forged/<id>/ page (docs/decisions/forged.md).
import { useCallback, useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";

import { bodyFor, LiftDemo } from "@/components/demo/LiftDemo";
import { BRAND } from "@/lib/brand";
import type { Body } from "@/lib/demo/rig";
import { forgedYearLabel, monthRibbonTone, type ForgedPersonaId } from "@/lib/forged";
import type { ForgedStoryView } from "@/lib/forgedStory";
import { date, num, t } from "@/lib/i18n";
import { calm, confetti, haptic, sound } from "@/lib/juice";
import { fmtTonnage } from "@/lib/moments";
import { APP_PATH } from "@/lib/site";
import { isSiteLang, localPath } from "@/lib/siteLang";
import { MUSCLE_LABEL } from "@/lib/types";
import { fmtNum, fromKg } from "@/lib/units";
import { useLang } from "@/lib/useLang";
import { GOALS, yearChallenge, type YearChallengeGoal } from "@/lib/yearChallenge";

import { burst } from "./burst";
import { Backdrop, Count, DotCalendar, GainRow, Medallion, MonthBars, ShareBars, StatTile, type BackdropKind } from "./ForgedJuice";
import type { IconName } from "./icons";
import { Mascot } from "./Mascot";
import { Button, EmptyState } from "./ui";

type PageId = "cover" | "thin" | "showed" | "lifted" | "signature" | "stronger" | "persona" | "share" | "challenge" | "cta";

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

function bookPages(mode: "app" | "public", story: ForgedStoryView): PageId[] {
  if (mode === "public") {
    return ["cover", "showed", "lifted", ...(story.topExercise?.id ? (["signature"] as const) : []), "stronger", "persona", "cta"];
  }
  if (!story.eligible) return ["thin", "challenge"];
  return ["cover", "showed", "lifted", ...(story.topExercise ? (["signature"] as const) : []), "stronger", "persona", "share", "challenge"];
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

export function ForgedBook({
  mode,
  story,
  sex,
  shape,
  onBack,
  challenge,
  onShare,
  onPublish,
  publishing = false,
  onJoinChallenge,
  appHref,
}: {
  mode: "app" | "public";
  story: ForgedStoryView;
  /** LiftDemo body. The public page leaves this out and uses the default figure. */
  sex?: string | null;
  /** The lifter's own figure in the app. Omitted on the public page. */
  shape?: Body;
  /** App: back to Today. Public: the site home, or leave it out to hide Close. */
  onBack?: () => void;
  challenge?: ReturnType<typeof yearChallenge>;
  onShare?: () => void;
  onPublish?: () => void;
  publishing?: boolean;
  onJoinChallenge?: (goal: YearChallengeGoal) => void;
  /** Public call to action: the app, with the sharer's invite when the link carried one. */
  appHref?: string;
}) {
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [revealed, setRevealed] = useState(false);
  const [goal, setGoal] = useState<YearChallengeGoal>(8);
  const fired = useRef(new Set<PageId>());
  const stampRef = useRef<HTMLSpanElement>(null);
  const prRef = useRef<HTMLParagraphElement>(null);
  const uiLang = useLang();

  const pages = bookPages(mode, story);
  const pageIndex = Math.min(page, pages.length - 1);
  const cur = pages[pageIndex]!;
  // Pages with buttons of their own keep the whole card for them: the page turns by swipe, arrow keys or its buttons.
  const interactive = cur === "share" || cur === "challenge" || cur === "cta";

  const goPage = (delta: 1 | -1) => {
    const to = Math.max(0, Math.min(pages.length - 1, pageIndex + delta));
    if (to === pageIndex) return;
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
    if (cur === "stronger" && story.prs > 0)
      later(600, () => {
        burst(prRef.current, { count: 18, reach: 100, colours: SPARKS });
        haptic("double");
        sound.pr();
      });
    if (cur === "share" || cur === "cta") later(350, () => sound.done());
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [cur, story.prs]);

  const reveal = useCallback(() => {
    setRevealed(true);
    haptic("celebrate");
    sound.badge();
    sound.applause();
    void confetti(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Don't steal Space/arrows from buttons, radios or fields on share/challenge/cta.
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
      if (e.key === "Escape") onBack?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const touchX = useRef<number | null>(null);
  const touchOnControl = useRef(false);
  const onTouchStart = (e: TouchEvent) => {
    touchX.current = e.changedTouches[0]?.clientX ?? null;
    const start = e.target;
    // Invisible page-turn hit zones are buttons, but a swipe that starts on them must still turn the page —
    // especially swipe-right (back), which usually begins on the left third.
    touchOnControl.current =
      start instanceof Element &&
      !!start.closest("button, a, input, textarea, select, [role='radio']") &&
      !start.closest("[data-page-turn]");
  };
  const onTouchEnd = (e: TouchEvent) => {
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

  const persona = story.persona;
  const yearLabel = forgedYearLabel(story.year);
  /** Same Jan–Dec activity ribbon on every rich page — not a page scrubber. */
  const ribbonMonths = story.workoutsByMonth.length === 12 ? story.workoutsByMonth : null;
  const pageProps = { year: story.year, byMonth: ribbonMonths, bestMonth: story.bestMonth };
  const weight = (kg: number) => fmtNum(fromKg(kg, story.unit));
  const hoursText = (n: number) => num(n / 10);
  const tonnage = (kg: number) => fmtTonnage(kg, story.unit);
  const gainRange = (from: number, to: number) =>
    story.showWeights && from > 0 && to > 0 ? t("forged.fromTo", { from: weight(from), to: weight(to), unit: story.unit }) : undefined;
  const featuresHref = `${localPath(isSiteLang(uiLang) ? uiLang : "en", "/")}#features`;
  const strip = (
    <div className="grid grid-cols-3 gap-2">
      <StatTile icon="calendar" token="--color-cyan" value={num(story.workouts)} label={t("recap.card.workouts")} />
      <StatTile icon="clock" token="--color-violet" value={hoursText(story.tenths)} label={t("forged.stat.hours")} />
      <StatTile icon="medal" token="--color-ember" value={num(story.prs)} label={t("recap.card.prs")} />
    </div>
  );
  const summaryTiles = (
    <div className="mt-4 grid grid-cols-3 gap-2">
      <StatTile icon="calendar" token="--color-cyan" value={num(story.workouts)} label={t("recap.card.workouts")} />
      {story.showWeights ? (
        <StatTile icon="dumbbell" token="--color-violet" value={tonnage(story.volumeKg)} label={t("recap.card.lifted")} />
      ) : (
        <StatTile icon="dumbbell" token="--color-violet" value={num(story.sets)} label={t("recap.card.sets")} />
      )}
      <StatTile icon="medal" token="--color-ember" value={num(story.prs)} label={t("recap.card.prs")} />
    </div>
  );

  // Fill the viewport above the tab bar and Next button so the log page isn't a short card with empty space under it.
  const fill =
    mode === "app"
      ? "min-h-[calc(100dvh-var(--nav-h,5.5rem)-max(12px,env(safe-area-inset-top,0px))-1.5rem)]"
      : "min-h-[calc(100dvh-6.5rem)]";

  return (
    <div className={`flex ${fill} flex-col pb-2`} data-testid="forged">
      <div className="flex shrink-0 items-center justify-between gap-2">
        {mode === "app" ? (
          <button type="button" className="press text-sm text-muted" onClick={() => onBack?.()}>
            {t("forged.back")}
          </button>
        ) : (
          <span className="w-16" />
        )}
        <p className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("forged.pageOf", { n: pageIndex + 1, total: pages.length })}
        </p>
        {onBack ? (
          <button type="button" className="press text-sm text-muted" aria-label={t("forged.close")} onClick={() => onBack()}>
            ✕
          </button>
        ) : (
          <span className="w-8" aria-hidden />
        )}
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
              {story.name ? <p className="mt-2 font-semibold">{story.name}</p> : null}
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
            <LogPage backdrop="embers" year={story.year} byMonth={null} bestMonth={null}>
              <EmptyState icon="trophy" mascot="curious" title={t("forged.thinTitle")} body={t("forged.thinBody")} />
            </LogPage>
          )}

          {cur === "showed" && (
            <LogPage tint="var(--color-cyan)" backdrop="calendar" {...pageProps}>
              <h2 className="text-xl font-bold">{t("forged.showedUp", { year: yearLabel })}</h2>
              <div>
                <p className="display mt-3 text-7xl font-extrabold leading-none tracking-tight">
                  <Count value={story.workouts} />
                </p>
                <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-muted">{t("forged.workouts")}</p>
              </div>
              <div className="mt-4">
                <DotCalendar
                  year={story.year}
                  days={story.daysByMonth}
                  counts={story.workoutsByMonth}
                  best={story.bestMonth}
                  line={(month, n) => t("forged.monthLine", { month, n: num(n) })}
                />
              </div>
              <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
                <div>
                  <p className="display text-2xl font-bold">
                    <Count value={story.tenths} format={hoursText} />
                  </p>
                  <p className="text-xs text-muted">{t("forged.hours")}</p>
                </div>
                {story.longestStreakWeeks > 0 && (
                  <div>
                    <p className="display text-2xl font-bold" style={{ color: "var(--color-ember)" }}>
                      {t("forged.streak", { n: story.longestStreakWeeks })}
                    </p>
                    {story.longestStreakRange && (
                      <p className="text-xs text-muted">
                        {t("forged.streakRange", {
                          from: date(story.longestStreakRange.start, { month: "short", day: "numeric" }),
                          to: date(story.longestStreakRange.end - 1, { month: "short", day: "numeric" }),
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
              {story.showWeights ? (
                <>
                  <div>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.volumeLabel")}</p>
                    <p className="display text-5xl font-extrabold leading-tight tracking-tight">
                      <Count value={Math.round(story.volumeKg)} ms={1800} format={tonnage} />
                    </p>
                    {story.likeA && <p className="mt-1 text-muted">{t("forged.liftedLike", { thing: story.likeA })}</p>}
                  </div>
                  <div className="mt-5">
                    <MonthBars year={story.year} values={story.volumeByMonth} best={story.bestMonth} />
                    {story.bestMonth !== null && (
                      <p className="mt-2 text-sm font-semibold" style={{ color: "var(--color-ember)" }}>
                        {t("forged.bestMonthLine", { month: date(new Date(story.year, story.bestMonth, 1), { month: "long" }) })}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <p className="display mt-3 text-7xl font-extrabold leading-none tracking-tight">
                    <Count value={story.sets} />
                  </p>
                  <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-muted">{t("recap.card.sets")}</p>
                </div>
              )}
              {story.muscles.length > 0 && (
                <div className="mt-auto pt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.muscles")}</p>
                  <ShareBars rows={story.muscles.map((m) => ({ label: MUSCLE_LABEL[m.muscle], share: m.share }))} />
                </div>
              )}
            </LogPage>
          )}

          {cur === "signature" && story.topExercise && (
            <LogPage tint="var(--color-mint)" backdrop="aurora" {...pageProps}>
              <h2 className="text-xl font-bold">{t("forged.signature")}</h2>
              <p className="text-muted">{t("forged.signatureLine")}</p>
              {story.topExercise.id ? (
                <div className="mt-2 h-64">
                  <LiftDemo
                    exerciseId={story.topExercise.id}
                    body={bodyFor(sex)}
                    shape={shape}
                    bare
                    fps={30}
                    frameClassName="h-64 w-full"
                  />
                </div>
              ) : null}
              <div className="mt-auto pt-4">
                <p className="display text-3xl font-extrabold tracking-tight">{story.topExercise.name}</p>
                <p className="mt-1 font-semibold" style={{ color: "var(--color-mint)" }}>
                  {t("forged.signatureSets", { n: num(story.topExercise.sets) })}
                </p>
              </div>
            </LogPage>
          )}

          {cur === "stronger" && (
            <LogPage tint="var(--color-ember)" backdrop="rays" {...pageProps}>
              <h2 className="text-xl font-bold">{t("forged.stronger")}</h2>
              <p ref={prRef} className="display mt-3 text-4xl font-extrabold tracking-tight">
                {t("forged.prs", { n: num(story.prs) })}
              </p>
              {story.improved.length > 0 && (
                <div className="mt-6">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.improved")}</p>
                  <ul className="space-y-4">
                    {story.improved.map((row, i) => (
                      <GainRow
                        key={`${row.name}-${i}`}
                        rank={i + 1}
                        name={row.name}
                        from={row.fromE1rm}
                        to={row.toE1rm}
                        pct={row.pct}
                        range={gainRange(row.fromE1rm, row.toE1rm)}
                      />
                    ))}
                  </ul>
                </div>
              )}
              {story.showWeights && story.heaviest && (
                <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {t("forged.heaviest", { name: story.heaviest.name })}
                    </p>
                    <p className="display text-3xl font-extrabold">
                      <Count value={Math.round(fromKg(story.heaviest.weight, story.unit))} />{" "}
                      <span className="text-base font-semibold text-muted">{story.unit}</span>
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
              {summaryTiles}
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
                    onShare?.();
                  }}
                >
                  {t("forged.share")}
                </Button>
                <Button
                  kind="ghost"
                  className="mt-2 w-full py-4"
                  disabled={publishing}
                  onClick={() => {
                    haptic("tap");
                    onPublish?.();
                  }}
                >
                  {t("forged.publish")}
                </Button>
              </div>
            </LogPage>
          )}

          {cur === "cta" && (
            <LogPage tint="var(--color-accent)" backdrop="stars" {...pageProps}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="display text-3xl font-extrabold tracking-tight">{t("forged.summary", { year: yearLabel })}</h2>
                  <p className="mt-1 font-semibold text-accent">{t(`forged.persona.${persona}`)}</p>
                  {story.name ? <p className="mt-1 text-sm text-muted">{story.name}</p> : null}
                </div>
                <Mascot mood="happy" size={64} />
              </div>
              {summaryTiles}
              <div className="mt-auto pt-4">
                <h3 className="text-lg font-bold">{t("link.try.recap")}</h3>
                <p className="mt-1 text-sm text-muted">{t("pub.ctaBody")}</p>
                <a
                  href={appHref || APP_PATH}
                  data-cta="forged-public"
                  className="btn btn-primary press mt-4 inline-flex w-full items-center justify-center rounded-2xl px-5 py-4 font-semibold"
                >
                  {t("link.get")}
                </a>
                <a href={featuresHref} className="mt-3 block min-h-11 py-2 text-center text-sm font-semibold text-accent">
                  {t("pub.ctaFeatures")} ›
                </a>
              </div>
            </LogPage>
          )}

          {cur === "challenge" && (
            <LogPage tint="var(--color-violet)" backdrop="stars" year={story.year} byMonth={null} bestMonth={null}>
              <h2 className="text-2xl font-extrabold tracking-tight">{t("ych.title")}</h2>
              {challenge ? (
                <div>
                  <p className="mt-1 text-sm text-muted">
                    {t("ych.range", {
                      from: date(challenge.start, { month: "short", day: "numeric", year: "numeric" }),
                      to: date(challenge.end - 1, { month: "short", day: "numeric", year: "numeric" }),
                    })}
                  </p>
                  <p className="mt-3 text-sm">{t("ych.body", { year: String(challenge.seasonYear) })}</p>
                  {challenge.joined && challenge.goal ? (
                    <div className="mt-6">
                      <div className="flex items-center gap-3">
                        <Mascot mood="cheer" size={64} />
                        <p className="display text-3xl font-bold">
                          {challenge.done ? t("ych.done") : t("ych.progress", { n: challenge.progress, goal: challenge.goal })}
                        </p>
                      </div>
                      <div
                        className="mt-3 h-2.5 overflow-hidden rounded-full bg-raised"
                        role="progressbar"
                        aria-valuenow={challenge.progress}
                        aria-valuemax={challenge.goal}
                      >
                        <div
                          className="fg-fill h-full rounded-full bg-gradient-to-r from-accent to-good"
                          style={{ width: `${Math.min(100, (challenge.progress / challenge.goal) * 100)}%` }}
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
                          onJoinChallenge?.(goal);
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

      {(pageIndex > 0 || (pageIndex < pages.length - 1 && !interactive)) && (
        <div className="mt-4 flex shrink-0 gap-2">
          {pageIndex > 0 && (
            <Button
              kind="ghost"
              className={`py-4 ${pageIndex < pages.length - 1 && !interactive ? "flex-1" : "w-full"}`}
              onClick={() => goPage(-1)}
            >
              {t("forged.prev")}
            </Button>
          )}
          {pageIndex < pages.length - 1 && !interactive && (
            <Button className={`py-4 ${pageIndex > 0 ? "flex-1" : "w-full"}`} onClick={() => goPage(1)}>
              {t("forged.next")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
