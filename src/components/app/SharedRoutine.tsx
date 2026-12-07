"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";

import { track } from "@/lib/analytics";
import { readAccount } from "@/lib/auth";
import { available, exercise } from "@/lib/exercises";
import { inSentence, t } from "@/lib/i18n";
import { PART_LABEL } from "@/lib/injury";
import { haptic, sound } from "@/lib/juice";
import { rehabInjuries } from "@/lib/partExtras";
import { PHASES, phaseTitle } from "@/lib/rehab";
import { pendingGiver, saveGiver, type Giver } from "@/lib/routineGift";
import { MAX_ROUTINES } from "@/lib/routines";
import { decodeRoutine, sameItems } from "@/lib/routineShare";
import { social, socialOn } from "@/lib/social";
import type { PersonRow } from "@/lib/socialTypes";
import { useApp } from "@/lib/store";
import { useCoachNotes } from "@/lib/trainer";
import { MUSCLE_LABEL } from "@/lib/types";

import { Icon } from "./icons";
import { go } from "./router";
import { routinePartsLine } from "./Stretch";
import { Button, EmptyState, InlineSwitch, ScreenHeader } from "./ui";

// A routine someone shared (#/routine/<code>, routines.ts): a preview of its exercises and sets, then
// one tap saves it to this lifter's own routines. Weights and reps come from their own progression.

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2));

export function SharedRoutine({ code }: { code?: string }) {
  // A new link starts fresh (what was saved from the last one doesn't carry over).
  return <SharedPreview key={code ?? ""} code={code} />;
}

/**
 * The preview and its Save button. The routine library (Library.tsx) shows it under its own header (`header`, which
 * replaces the title card) and hears about a save (`onSaved`); `onBack` replaces the way out to Today.
 */
export function SharedPreview({
  code,
  header,
  onSaved,
  onBack,
}: {
  code?: string;
  header?: ReactNode;
  onSaved?: () => void;
  onBack?: () => void;
}) {
  const { profile, gyms, active, events, saveShared, pickRoutine } = useApp();
  const plans = useCoachNotes((s) => s.plans);
  const shared = useMemo(() => (code ? decodeRoutine(code) : null), [code]);
  const [savedId, setSavedId] = useState<string | null>(null);
  // Who gave it (a friend's post or a sent workout): "From <name>" on the preview, kept with the routine once saved so
  // finishing it can thank them (routineGift.ts). Not for the public library (`header`), whose routines aren't gifts.
  const [giver, setGiver] = useState<Giver | null>(() => (header ? null : pendingGiver(code)));
  useEffect(() => {
    if (header || giver || !code || !readAccount() || !socialOn()) return;
    let live = true;
    social<{ from: PersonRow | null }>("sentBy", { code })
      .then((r) => live && r.from && setGiver({ handle: r.from.handle, name: r.from.name }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [code, giver, header]);
  // A rehab program for an area with no injury logged there: saving it adds that injury, unless switched off.
  const [logInjury, setLogInjury] = useState(true);
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const can = useMemo(() => new Set(available(gym?.equipment ?? []).map((e) => e.id)), [gym]);
  if (!shared) {
    return (
      <div className="pt-10">
        <EmptyState
          icon="layers"
          title={t("rt.linkBroken")}
          body={t("rt.linkBrokenBody")}
          action={<Button onClick={() => go("today")}>{t("remix.back")}</Button>}
        />
      </div>
    );
  }
  const routines = profile.routines ?? [];
  const existing = (savedId ? routines.find((r) => r.id === savedId) : undefined) ?? routines.find((r) => sameItems(r.items, shared.items));
  // A new phase of a protocol already saved replaces that routine (2026-11-17).
  const plan = shared.rehab ? shared.rehabPlan : undefined;
  const replaces = plan && !existing ? routines.find((r) => r.rehab && r.rehabPlan?.id === plan.id) : undefined;
  const full = !existing && !replaces && routines.length >= MAX_ROUTINES;
  const missing = shared.items.filter((i) => !can.has(i.exerciseId)).length;
  const letters = new Map<string, string>();
  for (const it of shared.items) if (it.group && !letters.has(it.group)) letters.set(it.group, String.fromCharCode(65 + letters.size));
  const sets = shared.items.reduce((n, i) => n + i.sets, 0);
  const area = shared.rehab ? shared.rehabPart : undefined;
  const linked = !!area && rehabInjuries(events, shared).length > 0;
  const fromCoach = plans.find((p) => p.code === code);
  const save = () => {
    const id = newId();
    const at = Date.now();
    haptic("success");
    sound.tick();
    saveShared(
      {
        id,
        name: shared.name,
        items: shared.items,
        createdAt: at,
        updatedAt: at,
        ...(shared.rehab ? { rehab: true } : {}),
        ...(area ? { rehabPart: area } : {}),
        ...(shared.rehab && shared.perWeek ? { perWeek: shared.perWeek } : {}),
        ...(plan ? { rehabPlan: plan } : {}),
        ...(shared.parts ? { parts: shared.parts } : {}),
        ...(fromCoach ? { assignedPlan: { id: fromCoach.id, coachId: fromCoach.coachId } } : {}),
      },
      logInjury,
    );
    if (giver) saveGiver(id, giver, at);
    track("feature", { name: "routine_share", detail: giver ? "import_friend" : "import" });
    setSavedId(id);
    onSaved?.();
  };
  return (
    <div className="pb-2">
      {header ?? <ScreenHeader title={t("rt.sharedTitle")} kicker={t("rt.sharedKicker")} />}
      <section className="card card-tint mt-4 p-4" style={{ ["--tint" as string]: "var(--color-accent)" }}>
        {!header && <h2 className="text-xl font-bold break-words">{shared.name}</h2>}
        {giver && (
          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium" data-testid="shared-from">
            <Icon name="people" size={16} className="shrink-0 text-accent" />
            {t("dlf.from", { name: giver.name || `@${giver.handle}` })}
          </p>
        )}
        <p className={`num text-sm text-muted ${header ? "" : "mt-1"}`}>
          {t("rt.summary", { exercises: t("rt.exercises", { count: shared.items.length }), sets: t("rt.sets", { count: sets }) })}
        </p>
        <p className="mt-2 text-sm text-muted">{t("rt.sharedWhy")}</p>
        {shared.rehab && <p className="mt-2 text-sm text-muted">{t("rt.rehabWhy")}</p>}
        {(area || (shared.rehab && shared.perWeek)) && (
          <p className="mt-2 text-sm font-medium" data-testid="shared-rehab">
            {[
              area ? t("rt.rehabPart", { part: PART_LABEL[area] }) : null,
              shared.perWeek ? t("rt.rehabWeek", { count: shared.perWeek }) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
        {plan && (
          <p className="mt-2 text-sm text-muted" data-testid="shared-phase">
            {t("rhp.phaseOf", { phase: plan.phase, of: PHASES, title: phaseTitle(plan.phase) })}
            {replaces ? ` ${t("rhp.replaces", { name: replaces.name })}` : ""}
          </p>
        )}
        {shared.parts && (
          <p className="mt-2 text-sm text-muted" data-testid="shared-parts">
            {routinePartsLine(shared)}
          </p>
        )}
      </section>
      <ol className="card mt-4 divide-y divide-line">
        {shared.items.map((it, i) => {
          const e = exercise(it.exerciseId);
          const here = can.has(it.exerciseId);
          return (
            <li key={`${it.exerciseId}-${i}`} className={`flex items-center gap-3 px-4 py-3 ${it.group ? "bg-accent/5" : ""}`}>
              <div className="min-w-0 flex-1">
                <div className="font-medium break-words">
                  {it.group && <span className="mr-1.5 text-xs font-bold text-accent">{letters.get(it.group)}</span>}
                  {e.name}
                </div>
                <div className="text-xs text-muted">
                  {e.primary.map((m) => MUSCLE_LABEL[m]).join(", ")}
                  {!here && <span className="text-warn"> · {t("rt.notHere")}</span>}
                </div>
              </div>
              <span className="num shrink-0 text-sm text-muted">{t("rt.sets", { count: it.sets })}</span>
            </li>
          );
        })}
      </ol>
      {missing > 0 && <p className="mt-3 text-sm text-muted">{t("rt.sharedMissing", { gym: gym?.name ?? t("remix.yourGym") })}</p>}
      {area && !existing && (
        <div className="card mt-4 p-4">
          {linked ? (
            <p className="text-sm text-muted">{t("rt.rehabLinked", { part: inSentence(PART_LABEL[area]) })}</p>
          ) : (
            <InlineSwitch
              label={t("rt.rehabLog", { part: inSentence(PART_LABEL[area]) })}
              hint={t("rt.rehabLogWhy")}
              on={logInjury}
              onChange={setLogInjury}
            />
          )}
        </div>
      )}
      <div className="mt-6 grid gap-2">
        {existing ? (
          <>
            <p className="text-center text-sm text-muted" role="status">
              {savedId ? t("rt.sharedSaved") : t("rt.sharedHave", { name: existing.name })}
            </p>
            {active ? (
              <p className="text-center text-sm text-muted">{t("remix.finishFirst")}</p>
            ) : (
              <Button
                icon="check"
                className="w-full py-4 text-lg"
                onClick={() => {
                  haptic("tap");
                  pickRoutine(existing.id);
                  go("today");
                }}
              >
                {t("rt.sharedUse")}
              </Button>
            )}
          </>
        ) : full ? (
          <p className="text-center text-sm text-muted" role="status">
            {t("rt.sharedFull", { count: MAX_ROUTINES })}
          </p>
        ) : (
          <Button icon="plus" className="w-full py-4 text-lg" onClick={save}>
            {t("rt.sharedSave")}
          </Button>
        )}
        {onBack ? (
          <Button kind="quiet" className="w-full" onClick={onBack}>
            {t("rl.backToLibrary")}
          </Button>
        ) : (
          <Button kind="quiet" className="w-full" onClick={() => go("today")}>
            {existing ? t("remix.back") : t("remix.notNow")}
          </Button>
        )}
      </div>
    </div>
  );
}
