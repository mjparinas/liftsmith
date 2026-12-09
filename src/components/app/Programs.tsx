"use client";

import { useEffect, useMemo, useState } from "react";

import { track } from "@/lib/analytics";
import { useAccount } from "@/lib/auth";
import { loadMine, shownHere, type CoachProgram } from "@/lib/coachPrograms";
import { clearFlag, notePick } from "@/lib/delightPass";
import { can } from "@/lib/entitlements";
import { inSentence, list, t } from "@/lib/i18n";
import { haptic } from "@/lib/juice";
import { useDesktop } from "@/lib/layout";
import { liveRead } from "@/lib/liveRead";
import { missingFor, PICKER_ORDER, pickProgram, PROGRAM_BY_ID, weeklyPreview, type ProgramId, type ProgramInfo } from "@/lib/programs";
import { useApp } from "@/lib/store";
import { EQUIPMENT_LABEL, MUSCLE_LABEL, MUSCLES } from "@/lib/types";
import { useNow } from "@/lib/useNow";

import { ProgramCard } from "./CoachProgram";
import { Icon, type IconName } from "./icons";
import { go } from "./router";
import { Button, ProTag, ScreenHeader, Section, Sheet } from "./ui";

// Pick how Today's workout is planned: the adaptive engine (the default), a classic fixed program,
// or a split the adaptive engine fills in. Program details (summary, steps, credit) are still English.

const level = (l: ProgramInfo["level"]) => t(`prog.level.${l}`);

/**
 * A destination on this screen (coaches' programs, routine library): same shape as Settings'
 * NavRow — title, a line of what's there, chevron — so it reads as navigation, not a primary action.
 */
function DestRow({ title, sub, icon, onClick }: { title: string; sub?: string; icon: IconName; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="press card flex w-full items-center gap-3 px-4 py-3 text-left">
      <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-raised text-accent">
        <Icon name={icon} size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="font-semibold">{title}</span>
        {sub && <span className="mt-0.5 block text-sm text-muted">{sub}</span>}
      </span>
      <span aria-hidden className="text-faint">
        ›
      </span>
    </button>
  );
}

export function Programs() {
  const { profile, gyms, events, setProfile } = useApp();
  const desktop = useDesktop();
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const [open, setOpen] = useState<ProgramInfo | null>(null);
  const src = profile.planSource;
  const currentId = src?.kind === "program" ? src.id : null;

  const choose = (id: ProgramId | null) => {
    haptic("tap");
    if (!gym) return;
    // Adaptive plans and splits are Pro: without it, the paywall instead.
    if (!id && !can("adaptive")) return go("pro", "programs");
    if (id && PROGRAM_BY_ID.get(id)?.tier === "pro" && !can("adaptiveSplits")) return go("pro", "splits");
    setProfile({ planSource: id ? pickProgram(id, { profile, gym, events, now: Date.now() }) : { kind: "adaptive" }, proPlan: undefined });
    track("feature", { name: "program", detail: id ?? "adaptive" });
    // Today greets the program once (ProgramPicked in TodayDelight.tsx), so the pick isn't silent.
    if (id) notePick(id);
    else clearFlag("program");
    setOpen(null);
    go("today");
  };

  return (
    <div className="pb-2">
      {/* On desktop Programs is in the sidebar, a screen of its own, so it has nothing to go back to. */}
      <ScreenHeader
        back={desktop ? undefined : { label: t("train.back"), onClick: () => go("settings") }}
        title={t("prog.title")}
        info="standingProgram"
      />
      <p className="mt-1 text-sm text-muted">{t("prog.intro")}</p>

      <Section title={t("prog.standing")} icon="layers">
        <ul className="space-y-3">
          <li>
            <button
              type="button"
              onClick={() => choose(null)}
              aria-pressed={!currentId}
              className={`press card w-full p-4 text-left ${!currentId ? "border-accent" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{t("prog.adaptive")}</span>
                {!currentId && (
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">{t("prog.current")}</span>
                )}
                {!can("adaptive") && <ProTag />}
              </div>
              <p className="mt-1 text-sm text-muted">{t("prog.adaptiveBlurb")}</p>
            </button>
          </li>
          {PICKER_ORDER.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  haptic("tick");
                  setOpen(p);
                }}
                className={`press card w-full p-4 text-left ${currentId === p.id ? "border-accent" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{p.name}</span>
                  <span className="flex shrink-0 gap-1.5">
                    {currentId === p.id && (
                      <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">{t("prog.current")}</span>
                    )}
                    {p.kind === "fixed" && (
                      <span className="rounded-full bg-raised px-2 py-0.5 text-xs font-semibold text-muted">{t("prog.builtIn")}</span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.tier === "pro" ? "bg-warn/15 text-warn" : "bg-raised text-muted"}`}
                    >
                      {p.tier === "pro" ? t("prog.pro") : t("prog.free")}
                    </span>
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-faint">
                  {level(p.level)} · {t("prog.perWeek", { count: p.daysPerWeek })}
                  {akaName(p.aka) ? ` · ${t("prog.aka", { name: akaName(p.aka)! })}` : ""}
                </p>
                <p className="mt-1 text-sm text-muted">{p.summary}</p>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      <FromLiftsmithPlans />
      <FromCoaches />
      <FromLifters />

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ""}>
        {open && gym && <Detail p={open} current={currentId === open.id} onStart={() => choose(open.id)} />}
      </Sheet>
    </div>
  );
}

function Detail({ p, current, onStart }: { p: ProgramInfo; current: boolean; onStart: () => void }) {
  const { profile, gyms, events } = useApp();
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const missing = missingFor(p.id, gym);
  const now = useNow(3600_000);
  const week = useMemo(() => weeklyPreview(p.id, { profile, gym, events, now }), [p.id, profile, gym, events, now]);
  const rows = MUSCLES.filter((m) => week[m] >= 1).sort((a, b) => week[b] - week[a]);
  const max = Math.max(1, ...rows.map((m) => week[m]));
  const allowed = p.tier === "free" || can("adaptiveSplits");
  return (
    <div className="space-y-4">
      <p className="text-muted">{p.summary}</p>
      {p.kind === "fixed" && <p className="rounded-xl bg-raised px-3 py-2 text-sm text-muted">{t("prog.builtInNote")}</p>}
      <p className="text-sm text-muted">{t("prog.templatesNote")}</p>
      <ol className="space-y-2 text-sm">
        {p.how.map((h, i) => (
          <li key={h} className="flex gap-3">
            <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">{i + 1}</span>
            {h}
          </li>
        ))}
      </ol>
      {missing.length > 0 && (
        <p className="rounded-xl bg-warn/10 px-3 py-2 text-sm text-warn">
          {t("prog.needs", { items: list(missing.map((e) => inSentence(EQUIPMENT_LABEL[e], true))) })}
        </p>
      )}
      <div>
        <h3 className="text-sm font-semibold text-muted">{t("prog.week")}</h3>
        <ul className="mt-2 space-y-1">
          {rows.map((m) => (
            <li key={m} className="flex items-center gap-2 text-sm">
              <span className="w-24 shrink-0 text-muted">{MUSCLE_LABEL[m]}</span>
              <span className="h-2 rounded-full bg-accent/70" style={{ width: `${(week[m] / max) * 60}%` }} aria-hidden />
              <span className="num text-xs text-faint">{Math.round(week[m])}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-faint">
        {p.basedOn}
        {!p.own && ` ${t("prog.owners")}`}
      </p>
      <Button className="w-full" onClick={onStart}>
        {!allowed ? t("prog.unlock") : current ? t("prog.restart") : t("prog.start")}
      </Button>
    </div>
  );
}

/** The current program's name, for Settings and Today. */
export function programName(id: string | undefined): string | null {
  return id ? (PROGRAM_BY_ID.get(id)?.name ?? null) : null;
}

/**
 * The other name a program goes by, when it has one: a proper name ("Starting Strength", "GZCLP"), never a
 * plain English description ("dumbbell workout"), which would read as untranslated in the other languages.
 */
const akaName = (aka: readonly string[]) => aka.find((a) => /^[A-Z0-9]/.test(a));

/** Official Plans shelf (~200 first-party workouts and multi-week programs). */
function FromLiftsmithPlans() {
  return (
    <Section title={t("opl.fromLiftsmith")} icon="layers" info="workoutTemplate">
      <DestRow title={t("opl.browse")} sub={t("opl.introShort")} icon="search" onClick={() => go("plans")} />
    </Section>
  );
}

/** Coaches' programs (docs/decisions/coach-programs.md): the ones this lifter has, and the way to the list. */
function FromCoaches() {
  const signedIn = !!useAccount((s) => s.account);
  const [owned, setOwned] = useState<CoachProgram[]>([]);
  useEffect(() => {
    if (!signedIn) return;
    liveRead(
      "programs.owned",
      async () => (await loadMine()).owned,
      (o) => setOwned(o.filter(shownHere)),
    ).catch(() => undefined);
  }, [signedIn]);
  return (
    <Section title={t("cpg.fromCoaches")} icon="people" info="coachPrograms">
      {owned.length > 0 && (
        <ul className="mb-3 space-y-3">
          {owned.map((p) => (
            <li key={p.id}>
              <ProgramCard p={p} onOpen={() => go("program", p.id)} />
            </li>
          ))}
        </ul>
      )}
      <DestRow title={t("cpg.title")} sub={owned.length > 0 ? undefined : t("cpg.introApp")} icon="layers" onClick={() => go("program")} />
    </Section>
  );
}

/** The public routine library (docs/decisions/routine-library.md): routines lifters published, to search and save. */
function FromLifters() {
  return (
    <Section title={t("rl.fromLifters")} icon="layers" info="workoutTemplate">
      <DestRow title={t("rl.title")} sub={t("rl.introShort")} icon="search" onClick={() => go("library")} />
    </Section>
  );
}
