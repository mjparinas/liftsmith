"use client";

import { useEffect, useId, useMemo, useState } from "react";

import { track } from "@/lib/analytics";
import { readPicked } from "@/lib/coachMode";
import { available, exercise } from "@/lib/exercises";
import { SAVED_RING_MS } from "@/lib/friendsDelight";
import { currentLang, t } from "@/lib/i18n";
import { PART_LABEL } from "@/lib/injury";
import { invitePrinted, withInvite } from "@/lib/inviteLink";
import { haptic, oops, sound } from "@/lib/juice";
import { useDesktop } from "@/lib/layout";
import { canPrint, printSheet } from "@/lib/print";
import { TIMED } from "@/lib/progression";
import { moveItem as moveTo } from "@/lib/reorder";
import { CUE_MAX, MAX_ITEMS, moveItem, NAME_MAX, REPS_MAX, routineFrom } from "@/lib/routines";
import { codeFromLink, encodeRoutine, routineUrl } from "@/lib/routineShare";
import { copyText, shareUrl } from "@/lib/shareLinks";
import { SITE_URL } from "@/lib/site";
import { useApp } from "@/lib/store";
import { linkedToNext, linksOf, toggleLink, withLinks } from "@/lib/superset";
import { useCoachNotes } from "@/lib/trainer";
import { BODY_PARTS, MUSCLE_LABEL, type BodyPart, type Gym, type Routine, type RoutineItem, type RoutinePart } from "@/lib/types";

import { PerWeekPicker } from "./CoachRehab";
import { ExerciseBrowser } from "./ExerciseBrowser";
import { Icon } from "./icons";
import { PublishRoutine } from "./PublishRoutine";
import { go } from "./router";
import { routinePrintSheet } from "./routinePrint";
import { SendToFriend } from "./SendToFriend";
import { RoutinePartsEditor, routinePartsLine } from "./Stretch";
import { Bump, Button, Chip, EmptyState, InlineSwitch, LinkToggle, Sheet } from "./ui";
import { useShareInvite } from "./useShareInvite";

// Saved routines (routines.ts): pick one for today, save today's plan or a finished workout, or build
// one from the exercise library. All of it is optional and happens before or after a workout.

/** The rep ranges a coach picks from in the program builder (2026-11-26); Auto keeps each lifter's own. */
const REP_RANGES: readonly [number, number][] = [
  [3, 5],
  [5, 8],
  [6, 10],
  [8, 12],
  [10, 15],
  [12, 20],
];

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2));

function summary(r: Routine): string {
  const sets = r.items.reduce((n, i) => n + i.sets, 0);
  const line = t("rt.summary", { exercises: t("rt.exercises", { count: r.items.length }), sets: t("rt.sets", { count: sets }) });
  // A routine with a warm-up or cool-down says so: "Warm-up → Lifting → Cool-down · 5 exercises · 15 sets".
  return r.parts?.length ? `${routinePartsLine(r)} · ${line}` : line;
}

/** Device-only: the Use today hint shows after the first routine this device ever saves. */
const HINT_SEEN = "liftsmith.rtSavedHint";

function firstSave(): boolean {
  try {
    if (localStorage.getItem(HINT_SEEN)) return false;
    localStorage.setItem(HINT_SEEN, "1");
    return true;
  } catch {
    return false;
  }
}

/** The routines sheet on Today: use one, go back to the adaptive plan, save or build one. */
export function RoutinesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, preview, routineId, pickRoutine, saveRoutine, deleteRoutine } = useApp();
  const [editing, setEditing] = useState<Routine | null>(null);
  // The routine just saved is ringed in the list for a moment; the first one ever also points at Use today.
  const [saved, setSaved] = useState<{ id: string; hint: boolean; ring: boolean } | null>(null);
  useEffect(() => {
    if (!saved?.ring) return;
    const id = setTimeout(() => setSaved((s) => (s ? { ...s, ring: false } : s)), SAVED_RING_MS);
    return () => clearTimeout(id);
  }, [saved?.ring]);
  const routines = profile.routines ?? [];
  const close = () => {
    setEditing(null);
    setSaved(null);
    onClose();
  };
  if (editing) {
    return (
      <Sheet wide open={open} onClose={close} title={routines.some((r) => r.id === editing.id) ? t("rt.edit") : t("rt.new")}>
        <RoutineEditor
          initial={editing}
          onSave={(r) => {
            haptic("success");
            sound.tick();
            saveRoutine(r);
            setEditing(null);
            setSaved({ id: r.id, hint: firstSave(), ring: true });
          }}
          onDelete={
            routines.some((r) => r.id === editing.id)
              ? () => {
                  haptic("warning");
                  deleteRoutine(editing.id);
                  setEditing(null);
                }
              : undefined
          }
          onCancel={() => setEditing(null)}
          shareable={routines.some((r) => r.id === editing.id)}
        />
      </Sheet>
    );
  }
  return (
    <Sheet open={open} onClose={close} title={t("rt.title")}>
      {routineId && (
        <Button
          kind="ghost"
          icon="sparkle"
          className="mb-3 w-full"
          onClick={() => {
            haptic("tick");
            pickRoutine(null);
            close();
          }}
        >
          {t("rt.backAdaptive")}
        </Button>
      )}
      {routines.length ? (
        <ul className="space-y-2">
          {routines.map((r) => {
            const on = r.id === routineId;
            const just = saved?.id === r.id;
            return (
              <li
                key={r.id}
                ref={just && saved.ring ? (el) => el?.scrollIntoView?.({ block: "nearest" }) : undefined}
                data-testid={just ? "routine-saved" : undefined}
                className={`flex flex-wrap items-center gap-2 rounded-2xl border p-3 ring-accent transition-shadow duration-500 ${just && saved.ring ? "ring-2" : "ring-0"} ${on ? "border-accent/50 bg-accent/10" : "border-line bg-raised"}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{r.name}</div>
                  <div className="num text-sm text-muted">{summary(r)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing(r)}
                  aria-label={t("rt.editName", { name: r.name })}
                  className="press grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-muted hover:text-ink"
                >
                  <Icon name="settings" size={18} />
                </button>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    haptic("tap");
                    pickRoutine(on ? null : r.id);
                    close();
                  }}
                  className={`press min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${on ? "bg-accent/20 text-accent" : "border border-accent/50 text-accent"}`}
                >
                  {on ? t("rt.inUse") : t("rt.useToday")}
                </button>
                {just && saved.hint && !on && (
                  <p className="animate-rise flex w-full items-center gap-1.5 text-sm text-muted" role="status">
                    <Icon name="info" size={16} className="shrink-0 text-accent" />
                    {t("dlf.rt.hint", { use: t("rt.useToday") })}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon="layers" mascot="curious" title={t("rt.empty")} body={t("rt.emptyBody")} />
      )}
      <div className="mt-4 grid gap-2">
        {preview && preview.items.length > 0 && (
          <Button
            kind="ghost"
            icon="plus"
            className="w-full"
            onClick={() => setEditing(routineFrom(preview.items, t("rt.todaysPlan"), newId(), Date.now()))}
          >
            {t("rt.saveToday")}
          </Button>
        )}
        <Button
          kind="quiet"
          icon="plus"
          className="w-full"
          onClick={() => {
            const at = Date.now();
            setEditing({ id: newId(), name: "", items: [], createdAt: at, updatedAt: at });
          }}
        >
          {t("rt.build")}
        </Button>
        <Button
          kind="quiet"
          icon="search"
          className="w-full"
          onClick={() => {
            close();
            go("library");
          }}
        >
          {t("rl.find")}
        </Button>
        <AddFromLink onOpen={close} />
      </div>
    </Sheet>
  );
}

/** "Save as routine" on the summary: what was actually done, with any swaps and supersets. */
export function SaveDoneAsRoutine({ items }: { items: RoutineItem[] }) {
  const { saveRoutine } = useApp();
  const [editing, setEditing] = useState<Routine | null>(null);
  const [saved, setSaved] = useState(false);
  if (!items.length) return null;
  return (
    <>
      <Button
        kind="quiet"
        icon={saved ? "check" : "layers"}
        className="w-full"
        disabled={saved}
        onClick={() => setEditing({ ...routineFrom(items, "", newId(), Date.now()), name: "" })}
      >
        {saved ? t("rt.saved") : t("rt.saveAs")}
      </Button>
      <Sheet wide open={!!editing} onClose={() => setEditing(null)} title={t("rt.saveAs")}>
        {editing && (
          <RoutineEditor
            initial={editing}
            onSave={(r) => {
              haptic("success");
              saveRoutine(r);
              setSaved(true);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Sheet>
    </>
  );
}

/** "Add from a link": paste a routine someone shared, for when the link opened somewhere else. */
function AddFromLink({ onOpen }: { onOpen: () => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const code = codeFromLink(text);
  if (!open)
    return (
      <Button kind="quiet" icon="link" className="w-full" onClick={() => setOpen(true)}>
        {t("rt.fromLink")}
      </Button>
    );
  return (
    <div className="rounded-2xl border border-line p-3">
      <label className="block text-sm font-medium" htmlFor="routine-link">
        {t("rt.pasteLink")}
      </label>
      <input
        id="routine-link"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="getliftsmith.com/app/#/routine/…"
        autoComplete="off"
        spellCheck={false}
        className="mt-1 w-full rounded-xl border border-line bg-raised px-3 py-3 text-base outline-none focus:border-accent"
      />
      {text.trim() !== "" && !code && <p className="mt-1 text-sm text-muted">{t("rt.linkBroken")}</p>}
      <Button
        className="mt-2 w-full"
        disabled={!code}
        onClick={() => {
          if (!code) return;
          haptic("tick");
          onOpen();
          go("routine", code);
        }}
      >
        {t("rt.openLink")}
      </Button>
    </div>
  );
}

/** "Share routine": a link to the routine's exercises and sets, nothing personal. */
function ShareRoutine({ routine }: { routine: Routine }) {
  const [note, setNote] = useState<string | null>(null);
  const invite = useShareInvite();
  const share = async () => {
    haptic("tap");
    const url = withInvite(routineUrl(encodeRoutine(routine)), await invite.get());
    track("feature", { name: "routine_share", detail: "share" });
    if (await shareUrl(url, t("rt.shareTitle", { name: routine.name }))) return;
    setNote((await copyText(url)) ? t("rt.copied") : null);
  };
  return (
    <div>
      <Button kind="ghost" icon="share" className="w-full" onClick={share}>
        {t("rt.share")}
      </Button>
      <p className="mt-1 text-xs text-faint" role="status">
        {note ?? t("rt.shareHint")}
      </p>
    </div>
  );
}

/**
 * "Print routine" (docs/decisions/printable-plans.md): the routine on one page with the weights the app plans next,
 * boxes to log four sessions and a QR code of its share link. The phone's print window also saves it as a PDF.
 */
function PrintRoutine({ routine }: { routine: Routine }) {
  const { gyms, profile, events } = useApp();
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const invite = useShareInvite();
  const [note, setNote] = useState<string | null>(null);
  if (!canPrint()) return null;
  const print = async () => {
    haptic("tap");
    const code = await invite.get();
    const link = withInvite(routineUrl(encodeRoutine(routine)), code);
    const shown = code ? invitePrinted(code) : SITE_URL.replace(/^https?:\/\//, "");
    track("feature", { name: "routine_print", detail: "print" });
    const sheet = routinePrintSheet({ routine, events, profile, gym, now: Date.now(), link, shown, lang: currentLang() });
    if (await printSheet(sheet)) setNote(null);
    else {
      oops();
      setNote(t("prt.failed"));
    }
  };
  return (
    <div>
      <Button kind="ghost" icon="print" className="w-full" onClick={print}>
        {t("prt.print")}
      </Button>
      <p className="mt-1 text-xs text-faint" role="status">
        {note ?? t("prt.printHint")}
      </p>
    </div>
  );
}

export function RoutineEditor({
  initial,
  onSave,
  onDelete,
  onCancel,
  shareable,
  coachReps,
}: {
  initial: Routine;
  onSave: (r: Routine) => void;
  onDelete?: () => void;
  onCancel: () => void;
  shareable?: boolean;
  /** The coach program builder (2026-11-26): each exercise may get a rep range, or stay Auto. */
  coachReps?: boolean;
}) {
  const { gyms, profile } = useApp();
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const who = useCoachNotes((s) => s.who);
  const areaLabel = useId();
  // A coach (or a routine that is already a rehab program) can mark it as one. Clients who don't coach don't see the switch.
  const isCoach = !!who.self || who.clients > 0 || readPicked() === "coach" || readPicked() === "school";
  const [name, setName] = useState(initial.name);
  const [items, setItems] = useState<RoutineItem[]>(initial.items);
  const [parts, setParts] = useState<RoutinePart[] | undefined>(initial.parts);
  const [rehab, setRehab] = useState(!!initial.rehab);
  const [rehabPart, setRehabPart] = useState<BodyPart | undefined>(initial.rehabPart);
  const [perWeek, setPerWeek] = useState<number | undefined>(initial.perWeek);
  const showRehab = isCoach || !!initial.rehab;
  const [adding, setAdding] = useState(initial.items.length === 0);
  // Which exercise's rep range choices are open (the program builder only).
  const [rangeOpen, setRangeOpen] = useState<number | null>(null);
  // Desktop layout (layout.ts): the exercise browser stays open beside the routine, and rows drag to a new place
  // (the up and down buttons still work, for the keyboard).
  const desktop = useDesktop();
  const [dragging, setDragging] = useState<number | null>(null);
  const tick = () => {
    haptic("select");
    sound.tick();
  };
  // A bump's own hold gives the tick; at 1 or 10 sets the hold stops.
  const setSets = (i: number, d: number) => {
    const it = items[i];
    if (!it) return false;
    const sets = Math.min(10, Math.max(1, it.sets + d));
    if (sets === it.sets) return false;
    setItems(items.map((x, k) => (k === i ? { ...x, sets } : x)));
    return true;
  };
  // Empty means the app picks the reps. The first step up starts at 8, or 20 seconds for a hold.
  const setReps = (i: number, d: number) => {
    const it = items[i];
    if (!it) return false;
    const cur = it.reps;
    if (cur === undefined) {
      if (d < 0) return false;
      const start = TIMED.has(it.exerciseId) ? 20 : 8;
      setItems(items.map((x, k) => (k === i ? { ...x, reps: start } : x)));
      return true;
    }
    const next = cur + d;
    if (next > REPS_MAX) return false;
    if (next < 1) {
      setItems(items.map((x, k) => (k === i ? { ...x, reps: undefined } : x)));
      return true;
    }
    setItems(items.map((x, k) => (k === i ? { ...x, reps: next } : x)));
    return true;
  };
  const remove = (i: number) => {
    tick();
    const left = items.filter((_, k) => k !== i);
    // Keep the supersets that don't involve the removed exercise; a lone leftover loses its link.
    setItems(withLinks(left, linksOf(left)));
  };
  const add = (id: string) => {
    tick();
    setItems([...items, { exerciseId: id, sets: 3 }]);
    setAdding(false);
  };
  const picker = <ExercisePicker gym={gym} skip={items.map((i) => i.exerciseId)} onPick={add} />;
  return (
    <div className={desktop ? "grid grid-cols-2 items-start gap-6" : undefined}>
      <div className="min-w-0">
        <label className="block text-sm font-medium" htmlFor="routine-name">
          {t("rt.name")}
        </label>
        <input
          id="routine-name"
          value={name}
          maxLength={NAME_MAX}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("rt.namePlaceholder")}
          className="mt-1 w-full rounded-xl border border-line bg-raised px-3 py-3 text-base outline-none focus:border-accent"
        />
        {showRehab && (
          <div className="mt-4">
            <InlineSwitch label={t("rt.rehabSwitch")} hint={t("rt.rehabSwitchHint")} on={rehab} onChange={setRehab} />
            {rehab && (
              <>
                <p className="mt-2 text-xs text-muted">{t("rt.rehabNote")}</p>
                <p className="mt-3 text-sm font-medium" id={areaLabel}>
                  {t("rt.rehabArea")}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-labelledby={areaLabel}>
                  {BODY_PARTS.map((p) => (
                    <Chip key={p} active={rehabPart === p} onClick={() => setRehabPart(rehabPart === p ? undefined : p)}>
                      {PART_LABEL[p]}
                    </Chip>
                  ))}
                </div>
                {!rehabPart && <p className="mt-1 text-xs text-muted">{t("rt.rehabAreaNeed")}</p>}
                <div className="mt-3">
                  <PerWeekPicker value={perWeek} onChange={setPerWeek} />
                </div>
              </>
            )}
          </div>
        )}
        {items.length > 0 && (
          <ol className="mt-4 divide-y divide-line/70 overflow-hidden rounded-2xl border border-line">
            {items.map((it, i) => {
              const ex = exercise(it.exerciseId);
              return (
                // Dragging is a mouse convenience on desktop; the up and down buttons do the same from the keyboard.
                // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
                <li
                  key={`${it.exerciseId}-${i}`}
                  className={`px-3 py-2 ${it.group ? "bg-accent/5" : ""} ${desktop ? "cursor-grab" : ""} ${dragging === i ? "opacity-50" : ""}`}
                  draggable={desktop}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    setDragging(i);
                  }}
                  onDragOver={(e) => {
                    if (dragging !== null) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragging !== null && dragging !== i) {
                      tick();
                      setItems(moveTo(items, dragging, i));
                    }
                    setDragging(null);
                  }}
                  onDragEnd={() => setDragging(null)}
                >
                  <div className="flex items-center gap-2">
                    {i > 0 ? (
                      <LinkToggle
                        on={linkedToNext(items, i - 1)}
                        first={exercise(items[i - 1].exerciseId).name}
                        second={ex.name}
                        onToggle={() => setItems(toggleLink(items, i - 1))}
                      />
                    ) : (
                      <span className="w-11 shrink-0" aria-hidden />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{ex.name}</div>
                      <div className="text-xs text-muted">{ex.primary.map((m) => MUSCLE_LABEL[m]).join(", ")}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      aria-label={t("rt.remove", { name: ex.name })}
                      className="press grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:text-bad"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        aria-hidden
                      >
                        <path d="M6 6l12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </div>
                  <div className="mt-1 flex items-center justify-between pl-[52px]">
                    <div className="flex items-center gap-1">
                      <Bump dir={-1} size="sm" aria={t("rt.fewer", { name: ex.name })} onStep={(d) => setSets(i, d)} />
                      <span className="num w-16 text-center text-sm font-semibold">{t("rt.sets", { count: it.sets })}</span>
                      <Bump dir={1} size="sm" aria={t("rt.more", { name: ex.name })} onStep={(d) => setSets(i, d)} />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() => {
                          tick();
                          setItems(moveItem(items, i, -1));
                        }}
                        aria-label={t("rt.up", { name: ex.name })}
                        className="press grid h-11 w-11 place-items-center rounded-full text-muted disabled:opacity-30"
                      >
                        <Icon name="chevronLeft" size={18} className="rotate-90" />
                      </button>
                      <button
                        type="button"
                        disabled={i === items.length - 1}
                        onClick={() => {
                          tick();
                          setItems(moveItem(items, i, 1));
                        }}
                        aria-label={t("rt.down", { name: ex.name })}
                        className="press grid h-11 w-11 place-items-center rounded-full text-muted disabled:opacity-30"
                      >
                        <Icon name="chevronRight" size={18} className="rotate-90" />
                      </button>
                    </div>
                  </div>
                  {coachReps && !rehab && !ex.cardio && !TIMED.has(it.exerciseId) && (
                    <div className="mt-1 pl-[52px]">
                      <button
                        type="button"
                        aria-expanded={rangeOpen === i}
                        onClick={() => {
                          tick();
                          setRangeOpen(rangeOpen === i ? null : i);
                        }}
                        className="press min-h-11 rounded-full px-1 text-sm text-muted"
                      >
                        {t("rt.range.button", {
                          range: it.repsTo && it.reps ? `${it.reps}–${it.repsTo}` : t("rt.range.auto"),
                        })}
                      </button>
                      {rangeOpen === i && (
                        <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label={t("rt.range.label", { name: ex.name })}>
                          <Chip
                            active={!it.repsTo}
                            onClick={() => setItems(items.map((x, k) => (k === i ? { ...x, reps: undefined, repsTo: undefined } : x)))}
                          >
                            {t("rt.range.auto")}
                          </Chip>
                          {REP_RANGES.map(([lo, hi]) => (
                            <Chip
                              key={lo * 100 + hi}
                              active={it.reps === lo && it.repsTo === hi}
                              onClick={() => setItems(items.map((x, k) => (k === i ? { ...x, reps: lo, repsTo: hi } : x)))}
                            >
                              {`${lo}–${hi}`}
                            </Chip>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {rehab && (
                    <div className="mt-1 space-y-2 pl-[52px]">
                      <div className="flex items-center gap-1">
                        <Bump
                          dir={-1}
                          size="sm"
                          aria={t(TIMED.has(it.exerciseId) ? "rt.secsFewer" : "rt.repsFewer", { name: ex.name })}
                          onStep={(d) => setReps(i, d)}
                        />
                        <span className="num w-28 text-center text-sm font-semibold">
                          {it.reps
                            ? t(TIMED.has(it.exerciseId) ? "rt.secsCount" : "rt.repsCount", { count: it.reps })
                            : t(TIMED.has(it.exerciseId) ? "rt.secsUnset" : "rt.repsUnset")}
                        </span>
                        <Bump
                          dir={1}
                          size="sm"
                          aria={t(TIMED.has(it.exerciseId) ? "rt.secsMore" : "rt.repsMore", { name: ex.name })}
                          onStep={(d) => setReps(i, d)}
                        />
                      </div>
                      <input
                        value={it.cue ?? ""}
                        maxLength={CUE_MAX}
                        aria-label={t("rt.cue", { name: ex.name })}
                        placeholder={t("rt.cuePlaceholder")}
                        onChange={(e) => setItems(items.map((x, k) => (k === i ? { ...x, cue: e.target.value } : x)))}
                        className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm outline-none focus:border-accent"
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        {items.length < MAX_ITEMS &&
          !desktop &&
          (adding ? (
            picker
          ) : (
            <Button kind="quiet" icon="plus" className="mt-3 w-full" onClick={() => setAdding(true)}>
              {t("rt.add")}
            </Button>
          ))}
        <RoutinePartsEditor parts={parts} onChange={setParts} />
        <div className="mt-5 grid gap-2">
          <Button
            icon="check"
            className="w-full"
            disabled={!items.length || (rehab && !rehabPart)}
            onClick={() => {
              // A plain routine keeps only a coach's rep range (both ends); a physio's single number and cue go.
              const plain = items.map((item) => {
                const next = { ...item };
                if (!next.repsTo) delete next.reps;
                delete next.cue;
                return next;
              });
              const out: Routine = { ...initial, name, items: rehab ? items : plain };
              if (parts) out.parts = parts;
              else delete out.parts;
              if (rehab) {
                out.rehab = true;
                if (rehabPart) out.rehabPart = rehabPart;
                else delete out.rehabPart;
                if (perWeek) out.perWeek = perWeek;
                else delete out.perWeek;
                if (!(initial.rehabPlan && rehabPart === initial.rehabPart)) delete out.rehabPlan;
              } else {
                delete out.rehab;
                delete out.rehabPart;
                delete out.perWeek;
                delete out.rehabPlan;
              }
              onSave(out);
            }}
          >
            {t("rt.save")}
          </Button>
          {shareable && <ShareRoutine routine={initial} />}
          {shareable && <PrintRoutine routine={initial} />}
          {shareable && <PublishRoutine routine={initial} />}
          {shareable && <SendToFriend name={initial.name} items={initial.items} />}
          {onDelete && (
            <Button kind="danger" className="w-full" onClick={onDelete}>
              {t("rt.delete")}
            </Button>
          )}
          <Button kind="quiet" className="w-full" onClick={onCancel}>
            {t("rt.cancel")}
          </Button>
        </div>
      </div>
      {desktop && items.length < MAX_ITEMS && <div className="min-w-0 [&>div]:mt-0">{picker}</div>}
    </div>
  );
}

function ExercisePicker({ gym, skip, onPick }: { gym: Gym | undefined; skip: string[]; onPick: (id: string) => void }) {
  const can = useMemo(() => new Set(available(gym?.equipment ?? []).map((e) => e.id)), [gym]);
  return (
    <div className="mt-4 rounded-2xl border border-line p-3">
      <p className="mb-2 text-sm font-medium">{t("rt.add")}</p>
      <ExerciseBrowser
        id="routine"
        gym={gym}
        skip={skip}
        onPick={onPick}
        action={<Icon name="plus" size={18} />}
        note={(e) => (can.has(e.id) ? undefined : t("rt.notHere"))}
      />
    </div>
  );
}
