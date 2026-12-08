"use client";

// Forged year story: training-log flipbook (#/forged/YYYY). docs/decisions/forged.md
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { BRAND } from "@/lib/brand";
import { forged, forgedYear, forgedYearLabel, monthRibbonTone, type Forged, type ForgedPersonaId } from "@/lib/forged";
import { createForgedLink, forgedLinkError } from "@/lib/forgedLinks";
import { toPublicPayload } from "@/lib/forgedPublic";
import { date, num, t } from "@/lib/i18n";
import { withInvite } from "@/lib/inviteLink";
import { confetti, haptic, oops, sound } from "@/lib/juice";
import { fmtTonnage } from "@/lib/moments";
import type { Shareable } from "@/lib/shareCards";
import { copyText } from "@/lib/shareLinks";
import { useApp } from "@/lib/store";
import { toast } from "@/lib/toast";
import { fmtNum, fromKg } from "@/lib/units";
import { useCountUp } from "@/lib/useCountUp";
import { useNow } from "@/lib/useNow";
import { GOALS, yearChallenge, type YearChallengeGoal } from "@/lib/yearChallenge";

import { go } from "./router";
import { loadPrefs, ShareSheet } from "./ShareSheet";
import { Button, EmptyState } from "./ui";
import { useShareInvite } from "./useShareInvite";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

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
        {MONTHS.map((m, i) => {
          const tone = monthRibbonTone(i, byMonth, best);
          return (
            <span
              key={m}
              title={m}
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

function BigNum({ value, label }: { value: number; label: string }) {
  const n = useCountUp(value);
  return (
    <div>
      <p className="display text-5xl font-extrabold tracking-tight">{num(n)}</p>
      <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-muted">{label}</p>
    </div>
  );
}

function LogPage({
  children,
  tint,
  year,
  byMonth,
  bestMonth,
}: {
  children: ReactNode;
  tint?: string;
  year: number;
  byMonth: readonly number[] | null;
  bestMonth: number | null;
}) {
  return (
    <div
      className="card relative flex min-h-[28rem] flex-col overflow-hidden p-5"
      style={{
        background: tint
          ? `linear-gradient(160deg, color-mix(in srgb, ${tint} 28%, var(--color-surface)), var(--color-surface))`
          : undefined,
      }}
    >
      <div className="pointer-events-none absolute inset-y-3 left-0 w-px bg-[repeating-linear-gradient(to_bottom,transparent,transparent_6px,color-mix(in_srgb,var(--color-ink)_12%,transparent)_6px,color-mix(in_srgb,var(--color-ink)_12%,transparent)_7px)] opacity-40" />
      <div className="mb-4">
        <MonthRibbon year={year} byMonth={byMonth} best={bestMonth} />
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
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
  const [sharing, setSharing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const shareInvite = useShareInvite();
  const [goal, setGoal] = useState<YearChallengeGoal>(8);
  const celebrated = useRef(false);
  const hours = Math.round(f.seconds / 360) / 10;
  const unit = profile.unit;

  const pages = useMemo(
    () =>
      f.eligible ? (["cover", "showed", "lifted", "stronger", "persona", "share", "challenge"] as const) : (["thin", "challenge"] as const),
    [f.eligible],
  );

  const goPage = (delta: number) => {
    haptic("select");
    setPage((p) => Math.max(0, Math.min(pages.length - 1, p + delta)));
  };

  useEffect(() => {
    if (pages[page] === "persona" && !celebrated.current) {
      celebrated.current = true;
      haptic("celebrate");
      sound.badge();
      void confetti();
    }
  }, [page, pages]);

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
    touchOnControl.current = start instanceof Element && !!start.closest("button, a, input, textarea, select, [role='radio']");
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
  const items = shareItems(f, unit);
  const yearLabel = forgedYearLabel(f.year);
  /** Same Jan–Dec activity ribbon on every rich page — not a page scrubber. */
  const yearRibbon = f.workoutsByMonth;
  const pageProps = { year: f.year, byMonth: yearRibbon as readonly number[], bestMonth: f.bestMonth };
  // Share and challenge own the taps; side hit-zones would steal the buttons underneath.
  const pageId = pages[page];
  const edgeTurns = pageId !== "share" && pageId !== "challenge";
  return (
    <div className="pb-2" data-testid="forged">
      <div className="flex items-center justify-between gap-2">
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

      <div className="relative mt-3" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {edgeTurns && (
          <>
            <button
              type="button"
              className="absolute inset-y-0 left-0 z-10 w-1/3 cursor-w-resize opacity-0"
              aria-label={t("forged.prev")}
              onClick={() => goPage(-1)}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 z-10 w-1/3 cursor-e-resize opacity-0"
              aria-label={t("forged.next")}
              onClick={() => goPage(1)}
            />
          </>
        )}

        {pages[page] === "cover" && (
          <LogPage tint="var(--color-accent)" {...pageProps}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.kicker")}</p>
            <h1 className="display mt-3 text-5xl font-extrabold tracking-tight">
              Forged <span className="text-accent">{yearLabel}</span>
            </h1>
            <p className="mt-4 text-muted">{t("forged.coverLine")}</p>
            <p className="mt-auto pt-8 text-sm text-faint">{BRAND.name}</p>
          </LogPage>
        )}

        {pages[page] === "thin" && (
          <LogPage year={f.year} byMonth={null} bestMonth={null}>
            <EmptyState icon="trophy" mascot="curious" title={t("forged.thinTitle")} body={t("forged.thinBody")} />
          </LogPage>
        )}

        {pages[page] === "showed" && (
          <LogPage tint="var(--color-cyan)" {...pageProps}>
            <h2 className="text-xl font-bold">{t("forged.showedUp", { year: yearLabel })}</h2>{" "}
            <div className="mt-6">
              <BigNum value={f.workouts} label={t("forged.workouts")} />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 text-center">
              {f.workoutsByMonth.map((n, i) => (
                <div
                  key={MONTHS[i]}
                  className="rounded-xl bg-raised/60 px-1 py-2"
                  style={f.bestMonth === i ? { boxShadow: "inset 0 0 0 1px var(--color-ember)" } : undefined}
                >
                  <p className="text-[0.65rem] uppercase text-faint">{MONTHS[i]}</p>
                  <p className="num text-sm font-bold">{n || "—"}</p>
                </div>
              ))}
            </div>
            <div className="mt-auto grid grid-cols-2 gap-3 pt-6">
              <div>
                <p className="display text-2xl font-bold">{num(hours)}</p>
                <p className="text-xs text-muted">{t("forged.hours")}</p>
              </div>
              {f.longestStreakWeeks > 0 && (
                <div>
                  <p className="display text-2xl font-bold">{t("forged.streak", { n: f.longestStreakWeeks })}</p>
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

        {pages[page] === "lifted" && (
          <LogPage tint="var(--color-violet)" {...pageProps}>
            <h2 className="text-xl font-bold">{t("forged.lifted")}</h2>
            <div className="mt-6">
              <p className="display text-4xl font-extrabold">{fmtTonnage(f.volumeKg, unit)}</p>
              {f.likeA && <p className="mt-2 text-muted">{t("forged.liftedLike", { thing: f.likeA })}</p>}
            </div>
            {f.bestMonth !== null && (
              <p className="mt-auto pt-8 font-semibold" style={{ color: "var(--color-ember)" }}>
                {t("forged.bestMonthLine", { month: date(new Date(f.year, f.bestMonth, 1), { month: "long" }) })}
              </p>
            )}
          </LogPage>
        )}

        {pages[page] === "stronger" && (
          <LogPage tint="var(--color-ember)" {...pageProps}>
            <h2 className="text-xl font-bold">{t("forged.stronger")}</h2>
            <p className="mt-4 display text-4xl font-extrabold">{t("forged.prs", { n: num(f.prs.length) })}</p>
            {f.improved.length > 0 && (
              <div className="mt-6 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.improved")}</p>
                {f.improved.map((row) => {
                  const pct = Math.round((row.gain / Math.max(row.fromE1rm, 0.01)) * 100);
                  return (
                    <p key={row.exerciseId} className="text-sm">
                      {t("forged.gainLine", { name: row.name, pct: num(pct) })}
                    </p>
                  );
                })}
              </div>
            )}
            {f.heaviest && (
              <p className="mt-auto pt-6 text-sm text-muted">
                {t("forged.heaviest", { name: f.heaviest.name })} · {fmtNum(fromKg(f.heaviest.weight, unit))} {unit}
              </p>
            )}
          </LogPage>
        )}

        {pages[page] === "persona" && (
          <LogPage tint="var(--grad-c)" {...pageProps}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("forged.persona.kicker")}</p>
            <h2 className="display mt-3 text-4xl font-extrabold">{t(`forged.persona.${persona}`)}</h2>
            <p className="mt-3 text-lg text-muted">{t(`forged.persona.${persona}.d`)}</p>
          </LogPage>
        )}

        {pages[page] === "share" && (
          <LogPage tint="var(--color-accent)" {...pageProps}>
            <h2 className="display text-3xl font-extrabold">{t("forged.summary", { year: yearLabel })}</h2>{" "}
            <ul className="mt-4 space-y-1 text-sm text-muted">
              <li>
                {num(f.workouts)} {t("forged.workouts")}
              </li>
              <li>{fmtTonnage(f.volumeKg, unit)}</li>
              <li>{t(`forged.persona.${persona}`)}</li>
            </ul>
            <p className="mt-4 text-sm text-faint">{t("forged.shareHint")}</p>
            <Button
              className="mt-auto w-full py-4"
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
            <Button kind="ghost" className="mt-2 w-full" onClick={() => goPage(1)}>
              {t("forged.toChallenge")}
            </Button>
          </LogPage>
        )}

        {pages[page] === "challenge" && (
          <LogPage tint="var(--color-violet)" year={f.year} byMonth={null} bestMonth={null}>
            <h2 className="text-2xl font-extrabold tracking-tight">{t("ych.title")}</h2>
            {ch ? (
              <>
                <p className="mt-1 text-sm text-muted">
                  {t("ych.range", {
                    from: date(ch.start, { month: "short", day: "numeric", year: "numeric" }),
                    to: date(ch.end - 1, { month: "short", day: "numeric", year: "numeric" }),
                  })}
                </p>
                <p className="mt-3 text-sm">{t("ych.body", { year: String(ch.seasonYear) })}</p>
                {ch.joined && ch.goal ? (
                  <div className="mt-6">
                    <p className="display text-3xl font-bold">
                      {ch.done ? t("ych.done") : t("ych.progress", { n: ch.progress, goal: ch.goal })}
                    </p>
                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-raised"
                      role="progressbar"
                      aria-valuenow={ch.progress}
                      aria-valuemax={ch.goal}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-accent to-good"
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
                            setGoal(g);
                          }}
                          className="press flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-left"
                          style={{
                            borderColor: goal === g ? "var(--color-accent)" : "var(--color-line)",
                            boxShadow: goal === g ? "0 0 0 1px var(--color-accent)" : undefined,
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
                        haptic("tap");
                        joinYearChallenge(goal);
                        sound.done();
                      }}
                    >
                      {t("ych.join")}
                    </Button>
                    <p className="mt-2 text-xs text-faint">{t("ych.late")}</p>
                  </>
                )}
              </>
            ) : (
              <p className="mt-4 text-sm text-muted">{t("ych.late")}</p>
            )}
          </LogPage>
        )}
      </div>

      {page < pages.length - 1 && pages[page] !== "share" && (
        <Button kind="ghost" className="mt-4 w-full" onClick={() => goPage(1)}>
          {t("forged.next")}
        </Button>
      )}

      <ShareSheet open={sharing} onClose={() => setSharing(false)} items={items} />
    </div>
  );
}
