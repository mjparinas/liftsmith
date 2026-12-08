"use client";

import { useEffect, useState } from "react";

import { BodyMap, Swatch } from "@/components/BodyMap";
import { Info } from "@/components/Info";
import { track } from "@/lib/analytics";
import { blockWeek, muscleSets, weekStart } from "@/lib/block";
import { can } from "@/lib/entitlements";
import { weeklySets } from "@/lib/generator";
import { relative, t } from "@/lib/i18n";
import { haptic, sound } from "@/lib/juice";
import { isDesktop } from "@/lib/layout";
import { outsideName, recentOutside } from "@/lib/outside";
import { bandOf, recovery } from "@/lib/recovery";
import { useApp } from "@/lib/store";
import { MUSCLE_LABEL, MUSCLES, type Muscle } from "@/lib/types";
import { useNow } from "@/lib/useNow";

import { HealthTwin } from "./HealthTwin";
import { Icon } from "./icons";
import { Advice, RecoveryMap } from "./RecoveryMap";
import { BODY_VIEWS, go, replaceRoute, setBodyView, type BodyView } from "./router";
import { Button, ProTag, ScreenHeader, Section } from "./ui";

const VIEW_KEY = "liftsmith.body.view";
/** Every muscle alike, so the locked figure is only a shape. */
const SILHOUETTE_REC = Object.fromEntries(MUSCLES.map((m) => [m, 100])) as Record<Muscle, number>;
/** The view the Body tab opens: the one looked at last, and Health without Pro. */
const savedView = (): BodyView => {
  if (!can("recoveryMap")) return "health";
  try {
    return localStorage.getItem(VIEW_KEY) === "health" ? "health" : "muscles";
  } catch {
    return "muscles";
  }
};
setBodyView(savedView);

/**
 * The Body tab (health twin, 2026-11-09): one figure, two views. Muscles is the recovery map (Pro);
 * Health is the health twin (free). Without Pro it opens on Health. Each view has its own address,
 * #/muscles and #/health (Melvin, 2026-11-14); switching swaps the address without adding a step for back.
 */
export function Recovery({ view: named }: { view?: string }) {
  const view: BodyView = named === "health" || named === "muscles" ? named : savedView();
  const pick = (v: BodyView) => {
    haptic("select");
    sound.tick();
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {}
    replaceRoute("recovery", v);
  };
  return (
    <div className="pb-2">
      <ScreenHeader title={t("body.title")} />
      <div className="desk-fit mt-3 flex rounded-full border border-line bg-surface p-1" role="group" aria-label={t("body.views")}>
        {BODY_VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => pick(v)}
            data-testid={`body-${v}`}
            className={`press min-h-11 flex-1 rounded-full text-sm font-semibold ${view === v ? "bg-raised text-ink shadow-[inset_0_0_0_1px_var(--color-line)]" : "text-muted"}`}
          >
            {t(v === "muscles" ? "body.muscles" : "body.health")}
          </button>
        ))}
      </div>
      {view === "health" ? <HealthTwin /> : <Muscles />}
    </div>
  );
}

function Muscles() {
  const { events, profile } = useApp();
  const now = useNow();
  const rec = recovery(events, now);
  const wk = blockWeek(profile, now);
  const done = weeklySets(events, weekStart(profile, now));
  const list = [...MUSCLES].sort((a, b) => rec[a] - rec[b]);
  const [picked, setPicked] = useState<Muscle | null>(null);
  // The preview's one view a lifter without Pro sees (pro_preview in the admin Features list).
  useEffect(() => {
    if (!can("recoveryMap")) track("feature", { name: "pro_preview", detail: "recovery:figure:shown" });
  }, []);
  if (!can("recoveryMap")) {
    // The locked map shows the figure greyed with every muscle alike, and no count: how many muscles are ready is
    // the recovery model's own answer, so it stays Pro (docs/decisions/money.md "Previews show the lifter's own inputs").
    return (
      <div className="card mt-4 p-4">
        <div aria-hidden className="pointer-events-none opacity-40 grayscale [&>div>*:not(:first-child)]:hidden">
          <BodyMap rec={SILHOUETTE_REC} compact />
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="font-semibold">{t("recovery.locked.title")}</p>
          <ProTag />
        </div>

        <p className="mt-1 text-sm text-muted">{t("recovery.locked.body")}</p>
        <Button
          className="mt-4 w-full"
          onClick={() => {
            track("feature", { name: "pro_preview", detail: "recovery:figure:tap" });
            go("pro", "recovery");
          }}
        >
          {t("pro.settings.see")}
        </Button>
      </div>
    );
  }
  return (
    // Desktop: sticky map on the left; advice, weekly sets and outside workouts stay in the right
    // column so full-width rows never scroll under the figure (desktop-layout.md). On a phone the
    // same column sits under the map, so scroll-to-top still lands on the advice.
    <div className="desk:grid desk:grid-cols-2 desk:items-start desk:gap-x-6 desk:gap-y-0">
      {/* The "i" sits beside the paragraph rather than in its flow, so it never drops onto a line of its own. */}
      <div className="mt-3 flex items-start text-muted desk:col-span-2">
        <p className="min-w-0 flex-1">
          {t("recovery.lead")} {t("map.pick")}
        </p>
        <Info term="recovery" className="-mr-3 mt-0 shrink-0" />
      </div>
      <div className="card relative z-10 mt-4 bg-surface p-4 desk:sticky desk:top-6 desk:self-start">
        <RecoveryMap rec={rec} chips={false} advice={false} selected={picked} onSelect={setPicked} />
      </div>
      <div className="min-w-0">
        <div aria-live="polite">{picked && <Advice muscle={picked} rec={rec} onClose={() => setPicked(null)} />}</div>
        <Section title={t("recovery.muscles")} icon="target">
          <ul className="card divide-y divide-line/70 overflow-hidden">
            {list.map((m) => {
              const b = bandOf(rec[m]);
              // Each muscle has its own goal: the big muscles the week's number, the small ones a share (block.ts).
              const goal = muscleSets(wk.setsPerMuscle, m);
              const pct = Math.min(100, (done[m] / goal) * 100);
              return (
                <li key={m}>
                  <button
                    type="button"
                    aria-pressed={picked === m}
                    onClick={() => {
                      setPicked(picked === m ? null : m);
                      // On a phone the map sits above the list, so scroll up to show the muscle's advice. On the
                      // desktop layout the map is pinned beside the list and already in view, so keep the place
                      // (Melvin, 2026-11-14).
                      if (!isDesktop()) window.scrollTo?.({ top: 0, behavior: "smooth" });
                    }}
                    className={`press flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-left ${picked === m ? "picked-row" : ""}`}
                  >
                    <span title={b.label} className="flex">
                      <Swatch band={b.band} colour={b.colour} />
                      <span className="sr-only">{b.label},</span>
                    </span>
                    {/* Recovery goes with the colour mark and the name; the bar is only this week's sets. */}
                    <span className="flex w-28 shrink-0 flex-col">
                      <span className={picked === m ? "font-bold text-ink" : "font-medium"}>{MUSCLE_LABEL[m]}</span>
                      <span className="num text-xs text-muted">{t("recovery.pct", { pct: rec[m] })}</span>
                    </span>
                    <div
                      className="h-2 min-w-20 flex-1 overflow-hidden rounded-full bg-raised"
                      aria-hidden
                      title={t("recovery.setsOf", { done: Math.round(done[m]), goal })}
                    >
                      <div
                        className={`h-full rounded-full ${pct >= 100 ? "bg-mint" : "bg-gradient-to-r from-accent to-accent-2"}`}
                        style={{ width: `${pct}%`, transition: "width 600ms var(--ease-out-expo)" }}
                      />
                    </div>
                    <span className="num ml-auto flex min-w-20 shrink-0 flex-col items-end whitespace-nowrap text-right text-sm text-muted">
                      {t("recovery.setsShort", { done: Math.round(done[m]), goal })}
                      {/* Met is said in words and a tick, not only the mint bar (WCAG 1.4.1). */}
                      {pct >= 100 && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-good" data-testid="goal-met">
                          <Icon name="check" size={14} strokeWidth={2.6} />
                          <span aria-hidden>{t("dlp.goalMet")}</span>
                          <span className="sr-only">{t("dlp.goalMetSr")}</span>
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>
        <OutsideList />
      </div>
    </div>
  );
}

/** Calendar days between two times, on the lifter's clock. */
const daysAgo = (at: number, now: number) => {
  const a = new Date(at);
  const b = new Date(now);
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
};

/**
 * This week's workouts from other apps (outside.ts), when Count workouts from other apps brought any in: what the
 * map is counting besides the lifting, so tired legs after a long run make sense.
 */
function OutsideList() {
  const events = useApp((s) => s.events);
  const now = useNow();
  const list = recentOutside(events, now);
  if (!list.length) return null;
  // Stays in the right column under the muscle list, so it never runs under the sticky figure.
  return (
    <Section title={t("conn.outside.list")} icon="bolt">
      <ul className="card divide-y divide-line/70 overflow-hidden">
        {list.map((e) => (
          <li key={e.id} className="flex flex-wrap items-baseline justify-between gap-x-3 px-4 py-3">
            <span className="min-w-0">
              <span className="font-medium">
                {t("conn.outside.line", { what: outsideName(e.kind), minutes: Math.round(e.seconds / 60) })}
              </span>
              {e.source && <span className="block text-xs text-muted">{e.source}</span>}
            </span>
            <span className="text-sm text-muted">{relative(-daysAgo(e.at, now), "day")}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted">{t("conn.outside.listNote")}</p>
    </Section>
  );
}
