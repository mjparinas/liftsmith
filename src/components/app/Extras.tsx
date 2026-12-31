"use client";

// Delightful extras on Today, Done and Progress: moments (anniversaries, comebacks, tonnage), seasonal
// challenges, newly earned themes, "same as last time", the general warm-up, Check in to friends, the
// the strength score and the recap and photos entry. Kept here so the screens they sit on only
// gain one line each.
import { useEffect, useMemo, useState, type CSSProperties } from "react";

import { canCheckIn, checkinText, sendCheckin } from "@/lib/buddy";
import { exercise } from "@/lib/exercises";
import { forged, forgedHomeOpen, forgedYear, forgedYearLabel } from "@/lib/forged";
import { COSMETICS } from "@/lib/game";
import { lastWorkout, repeatPlan } from "@/lib/ghost";
import { date, t as tr } from "@/lib/i18n";
import { haptic, oops } from "@/lib/juice";
import { milestoneMoment, sessionMilestones } from "@/lib/liftMilestones";
import { useLiveStandards } from "@/lib/liveStandards";
import { anniversaryLook, doneMoments, fmtTonnage, todayMoments, type AnniversaryLook, type LiftSet, type Moment } from "@/lib/moments";
import { phaseMoments } from "@/lib/phaseMoments";
import { PROGRAM_BY_ID } from "@/lib/programs";
import { suggestedPeriod } from "@/lib/recap";
import { nextSeasonal, seasonalChallenges } from "@/lib/seasonal";
import { anniversaryShare, forgeScoreShare } from "@/lib/shareCards";
import { newlyUnlockedSkins } from "@/lib/skins";
import { social, socialError, useSocial } from "@/lib/social";
import type { PersonRow } from "@/lib/socialTypes";
import { useApp } from "@/lib/store";
import { scoreBand, scoreFocus, strength, twins } from "@/lib/strength";
import { currentKg } from "@/lib/tdee";
import { isTeen } from "@/lib/teen";
import { newlyUnlocked, unlockContext } from "@/lib/themes";
import { MUSCLE_LABEL, type Muscle } from "@/lib/types";
import { fmtNum, fromKg } from "@/lib/units";
import { useNow } from "@/lib/useNow";
import { yearChallenge } from "@/lib/yearChallenge";
import type { MessageKey } from "@/locales/en";

import { SECTION_LABEL } from "../titles";
import { useGame } from "./Achievements";
import { openStats } from "./BodyStats";
import { skinSwatchStyle } from "./DelightSettings";
import { Icon } from "./icons";
import { go } from "./router";
import { RoutinesSheet } from "./Routines";
import { ShareSheet } from "./ShareSheet";
import { ShareStat } from "./ShareStat";
import { StatsShareSheet } from "./StatsShare";
import { HUE } from "./theme";
import { Badge, Button, InlineSwitch, Section, Sheet, Skeleton } from "./ui";

/** A moment's icon in a tile of its own hue, from the app's stroke set (no emoji in app chrome). */
function MomentCard({ m, onClose }: { m: Moment; onClose?: () => void }) {
  const hue = HUE[m.tint];
  return (
    <div className="card animate-rise flex items-start gap-3 p-4" role="status" data-moment={m.kind}>
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
        style={{ background: `color-mix(in srgb, ${hue} 15%, transparent)`, color: hue }}
        aria-hidden
      >
        <Icon name={m.icon} size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{m.title}</p>
        <p className="mt-0.5 text-sm text-muted">{m.detail}</p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={tr("x.dismiss")}
          className="press -mr-1 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-faint"
        >
          <Icon name="close" size={18} />
        </button>
      )}
    </div>
  );
}

// --- Today ------------------------------------------------------------------------------------

/**
 * The anniversary of the first workout (Melvin, 2026-11-14: "a yearly recap of your first workout versus today"):
 * day one against today, the lift from that first workout that has grown most, and one Share button for its card.
 * Shown on Today for a week from the day, until closed.
 */
function AnniversaryCard({ a, onClose }: { a: AnniversaryLook; onClose: () => void }) {
  const { profile } = useApp();
  const g = useGame();
  const [sharing, setSharing] = useState(false);
  const unit = profile.unit;
  const set = (s: LiftSet) => `${fmtNum(fromKg(s.weight, unit))} ${unit} × ${s.reps}`;
  const share = anniversaryShare(a, { unit, game: g, accent: COSMETICS.find((c) => c.id === profile.cosmetics?.accent)?.value });
  const rows: [string, string, string][] = [
    [tr("mom.rowWorkouts"), fmtNum(1), fmtNum(a.today.workouts)],
    [tr("mom.rowSets"), fmtNum(a.dayOne.sets), fmtNum(a.today.sets)],
    [tr("mom.rowLifted"), fmtTonnage(a.dayOne.volume, unit), fmtTonnage(a.today.volume, unit)],
  ];
  if (a.lift) rows.push([exercise(a.lift.exerciseId).name, set(a.lift.then), set(a.lift.best)]);
  return (
    <div className="card-tint animate-rise p-4" style={{ "--tint": HUE.gold } as CSSProperties} data-testid="anniversary">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold" aria-hidden>
          <Icon name="trophy" size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{tr("mom.anniv", { count: a.years })}</p>
          <p className="mt-0.5 text-sm text-muted">
            {tr("mom.firstOn", { date: date(a.firstAt, { month: "long", day: "numeric", year: "numeric" }) })}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={tr("x.dismiss")}
          className="press -mr-1 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-faint"
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">{tr("mom.compare")}</caption>
        <thead>
          <tr className="text-xs text-muted">
            <th scope="col" className="sr-only">
              {tr("mom.compare")}
            </th>
            <th scope="col" className="pb-1 text-right font-medium">
              {tr("mom.dayOne")}
            </th>
            <th scope="col" className="pb-1 text-right font-medium">
              {tr("mom.today")}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, then, nowV]) => (
            <tr key={label} className="border-t border-line/60">
              <th scope="row" className="py-1.5 pr-2 text-left font-normal text-muted">
                {label}
              </th>
              <td className="num py-1.5 text-right text-muted">{then}</td>
              <td className="num py-1.5 pl-3 text-right font-semibold">{nowV}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {a.lift && (
        <p className="mt-2 text-sm text-gold">
          {tr("mom.liftUp", { name: exercise(a.lift.exerciseId).name, pct: fmtNum(Math.round(a.lift.pct)) })}
        </p>
      )}
      <Button
        kind="ghost"
        icon="share"
        className="mt-3 w-full"
        onClick={() => {
          haptic("tick");
          setSharing(true);
        }}
      >
        {tr("card.shareIt")}
      </Button>
      <ShareSheet open={sharing} onClose={() => setSharing(false)} items={[share]} />
    </div>
  );
}

/**
 * "Name starts Monday" for the next seasonal challenge. Lives in Today's extras (side column on desktop), never
 * above the call: a non-card line there pushed the call below the side column (e2e-devices; Melvin, 2026-11-26).
 */
export function SeasonalTeaser() {
  const { events, profile, stats, active } = useApp();
  const now = useNow(60_000);
  if (active) return null;
  // Same wait as the seasonal cards: the first Today is about the first workout.
  const beforeFirst = !!profile.reveal && !profile.reveal.all && !profile.reveal.peak && stats.sessions.length === 0;
  if (beforeFirst) return null;
  if (seasonalChallenges(events, now).length) return null;
  const teaser = nextSeasonal(now);
  if (!teaser || teaser.start - now >= 7 * 86400_000) return null;
  return (
    <p className="mt-3 px-1 text-sm text-faint" data-testid="seasonal-teaser">
      {teaser.def.emoji} {tr("x.starts", { name: teaser.def.name, day: date(teaser.start, { weekday: "long" }) })}
    </p>
  );
}

/** Anniversary, Forged, welcome back, new theme and seasonal challenge cards. */
export function TodayMoments() {
  const { stats, events, profile, setProfile, active } = useApp();
  const now = useNow(60_000);
  const seen = profile.delight?.seenMoments ?? [];
  const day = new Date(now).toDateString();
  const moments = todayMoments(stats, now).filter((m) => !seen.includes(`${m.id}:${day}`));
  const anniv = anniversaryLook(events, stats, now);
  // Keyed by the anniversary's own day, so a dismissed card stays gone for the whole week it shows.
  const annivKey = anniv ? `anniversary-${anniv.years}:${new Date(anniv.day).toDateString()}` : "";
  const uctx = unlockContext(events, stats, profile, now);
  const fresh = newlyUnlocked(profile.delight?.seenThemes ?? [], uctx);
  const freshSkins = newlyUnlockedSkins(profile.delight?.seenSkins ?? [], uctx);
  // A new lifter's first Today is about the first workout; challenges appear once it's finished.
  const beforeFirst = !!profile.reveal && !profile.reveal.all && !profile.reveal.peak && stats.sessions.length === 0;
  const seasonal = beforeFirst ? [] : seasonalChallenges(events, now);
  const y = forgedYear(now);
  const forgedKey = `forged-${y}`;
  // First week of the season only; opening does not dismiss — ✕ does (docs/decisions/forged.md).
  const showForged = forgedHomeOpen(now) && !seen.includes(forgedKey) && forged(events, y, now).workouts >= 1;
  const ych = yearChallenge(events, now);
  // Forged owns Today first; after dismiss or the home week ends, the New Year challenge card may show.
  const showYch = !!ych && !showForged && (ych.joined || (!beforeFirst && !seen.includes(`ych-${ych.seasonYear}`)));
  if (active) return null;
  const showAnniv = !!(anniv && !seen.includes(annivKey));
  // Cards only: no non-card teaser here (SeasonalTeaser sits with the extras).
  if (!showAnniv && !showForged && !showYch && !moments.length && !fresh.length && !freshSkins.length && !seasonal.length) return null;
  const dismiss = (id: string) => setProfile({ delight: { ...profile.delight, seenMoments: [...seen.slice(-40), `${id}:${day}`] } });
  const dismissForged = () => setProfile({ delight: { ...profile.delight, seenMoments: [...seen.slice(-40), forgedKey] } });
  return (
    <div className="mt-4 space-y-3">
      {showForged && (
        <div
          className="card-tint flex w-full items-start gap-3 p-4"
          style={{ ["--tint" as string]: "var(--color-violet)" }}
          data-testid="forged-today"
        >
          <button
            type="button"
            onClick={() => {
              haptic("tick");
              go("forged", String(y));
            }}
            className="press flex min-w-0 flex-1 items-center gap-3 text-left"
          >
            <Badge icon="trophy" tint="var(--color-violet)" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{tr("forged.cardTitle", { year: forgedYearLabel(y) })}</span>{" "}
              <span className="block text-sm text-muted">{tr("forged.cardBody")}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              haptic("tick");
              dismissForged();
            }}
            aria-label={tr("x.dismiss")}
            className="press -mr-1 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-faint"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
      {showYch && ych && (
        <button
          type="button"
          data-testid="ych-today"
          onClick={() => {
            haptic("tick");
            if (!ych.joined) setProfile({ delight: { ...profile.delight, seenMoments: [...seen.slice(-40), `ych-${ych.seasonYear}`] } });
            go("forged", String(forgedYear(now)));
          }}
          className="press card-tint flex w-full items-center gap-3 p-4 text-left"
          style={{ ["--tint" as string]: "var(--color-ember)" }}
        >
          <Badge icon="flame" tint="var(--color-ember)" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{tr("ych.cardTitle")}</span>
            <span className="block text-sm text-muted">
              {ych.joined && ych.goal
                ? `${tr("ych.progress", { n: ych.progress, goal: ych.goal })}${ych.daysLeft ? tr("ych.daysLeft", { count: ych.daysLeft }) : ""}`
                : tr("ych.cardJoin", { year: forgedYearLabel(ych.seasonYear) })}{" "}
            </span>
          </span>
        </button>
      )}
      {showAnniv && (
        <AnniversaryCard
          a={anniv!}
          onClose={() => setProfile({ delight: { ...profile.delight, seenMoments: [...seen.slice(-40), annivKey] } })}
        />
      )}
      {moments.map((m) => (
        <MomentCard key={m.id} m={m} onClose={() => dismiss(m.id)} />
      ))}
      {fresh.length > 0 && (
        <button
          type="button"
          onClick={() => {
            haptic("tick");
            setProfile({
              delight: { ...profile.delight, seenThemes: [...(profile.delight?.seenThemes ?? []), ...fresh.map((t) => t.id)] },
            });
            go("settings", "themes");
          }}
          className="press card flex w-full items-center gap-3 p-4 text-left"
        >
          <span
            className="h-10 w-10 shrink-0 rounded-full border-4"
            style={{ background: fresh[0].palette.bg, borderColor: fresh[0].palette.accent }}
            aria-hidden
          />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{tr("x.newTheme", { name: fresh[0].name })}</span>
            <span className="block text-sm text-muted">{tr("x.tryTheme", { how: fresh[0].how })}</span>
          </span>
        </button>
      )}
      {freshSkins.length > 0 && (
        <button
          type="button"
          onClick={() => {
            haptic("tick");
            setProfile({
              delight: { ...profile.delight, seenSkins: [...(profile.delight?.seenSkins ?? []), ...freshSkins.map((s) => s.id)] },
            });
            go("settings", "skins");
          }}
          className="press card flex w-full items-center gap-3 p-4 text-left"
        >
          <span className="h-10 w-10 shrink-0 rounded-full border-4" style={skinSwatchStyle(freshSkins[0])} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{tr("x.newSkin", { name: freshSkins[0].name })}</span>
            <span className="block text-sm text-muted">{tr("x.tryTheme", { how: freshSkins[0].how })}</span>
          </span>
        </button>
      )}
      {seasonal.map((c) => (
        <div key={c.id} className="card p-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden>
              {c.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {c.name}
                {c.done ? tr("x.done") : ""}
              </p>
              <p className="text-sm text-muted">{c.detail}</p>
            </div>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-raised"
            role="progressbar"
            aria-label={tr("x.progress", { name: c.name })}
            aria-valuemin={0}
            aria-valuemax={c.goal}
            aria-valuenow={c.progress}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent to-good"
              style={{ width: `${(c.progress / c.goal) * 100}%` }}
            />
          </div>
          <p className="num mt-1.5 text-xs text-faint">
            {c.measure === "kg"
              ? tr("x.ofKg", {
                  n: fmtNum(Math.round(fromKg(c.progress, profile.unit))),
                  goal: fmtNum(Math.round(fromKg(c.goal, profile.unit))),
                  unit: profile.unit,
                })
              : tr(`x.of.${c.measure}` as MessageKey, { n: c.progress, goal: c.goal })}
            {!c.done && c.daysLeft > 0 ? tr("x.daysLeft", { count: c.daysLeft }) : ""}
          </p>
        </div>
      ))}
    </div>
  );
}

/** "Same as last time" and saved routines, above the plan. Routines is a full row so Use today is easy to find. */
export function PlanExtras() {
  const { events, preview, profile, gyms, setPlan, replan, active, routineId } = useApp();
  const [routinesOpen, setRoutinesOpen] = useState(false);
  const routines = profile.routines ?? [];
  const routine = routines.find((r) => r.id === routineId);
  const now = useNow(60_000);
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const last = useMemo(() => lastWorkout(events), [events]);
  const [repeating, setRepeating] = useState(false);
  if (active || !preview || !gym) return null;
  const toggleRepeat = () => {
    haptic("tick");
    if (repeating) {
      setRepeating(false);
      replan();
      return;
    }
    const p = repeatPlan(preview, events, profile, gym, now);
    if (p) {
      setPlan(p);
      setRepeating(true);
    }
  };
  const count = routines.length;
  // Standing program (Settings › Program): say clearly that a one-off workout keeps the next program day.
  const standing = profile.planSource?.kind === "program" ? (PROGRAM_BY_ID.get(profile.planSource.id)?.name ?? null) : null;
  const routinesTitle = routine ? routine.name : standing ? tr("x.routinesOther") : tr("x.routines");
  const routinesHint = standing
    ? routine
      ? tr("x.routinesInUseProgram", { program: standing })
      : count
        ? tr("x.routinesHintProgram", { count, program: standing })
        : tr("x.routinesHintProgramEmpty", { program: standing })
    : routine
      ? tr("x.routinesInUse")
      : count
        ? tr("x.routinesHint", { count })
        : tr("x.routinesHintEmpty");
  return (
    <div className="mt-3 space-y-2">
      {last && (
        <div className="flex flex-wrap gap-2 text-sm">
          <button
            type="button"
            aria-pressed={repeating}
            onClick={toggleRepeat}
            className={`press inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 ${repeating ? "border-accent bg-accent/15" : "border-line bg-surface text-muted"}`}
          >
            <Icon name={repeating ? "check" : "repeat"} size={15} />
            {repeating ? tr("x.sameOn") : tr("x.sameOff")}
          </button>
        </div>
      )}
      <button
        type="button"
        data-testid="today-routines"
        aria-pressed={!!routine}
        onClick={() => {
          haptic("tick");
          setRoutinesOpen(true);
        }}
        className={`press card flex w-full items-center gap-3 p-4 text-left ${routine ? "border-accent/50 bg-accent/10" : ""}`}
      >
        <span
          aria-hidden
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
          style={{ background: `color-mix(in srgb, ${HUE.violet} 18%, transparent)`, color: HUE.violet }}
        >
          <Icon name="layers" size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{routinesTitle}</span>
          <span className="mt-0.5 block text-sm text-muted">{routinesHint}</span>
        </span>
        <Icon name="chevronRight" size={18} className="shrink-0 text-faint" aria-hidden />
      </button>
      <RoutinesSheet open={routinesOpen} onClose={() => setRoutinesOpen(false)} />
    </div>
  );
}

/**
 * Check in, in the top row of Today's chips (Melvin, 2026-11-14): tells the mutual friends the lifter picks that they're
 * at the gym, as a push and a toast in their app. Only for adults in Friends (canCheckIn); nothing for anyone else.
 */
export function CheckInChip() {
  const { profile } = useApp();
  const joined = useSocial((s) => !!s.me?.profile && !s.me.suspended);
  const [open, setOpen] = useState(false);
  if (!canCheckIn({ joined, teen: isTeen(profile) })) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          haptic("tick");
          setOpen(true);
        }}
        className="press inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-muted"
      >
        <Icon name="chat" size={15} className="text-accent" />
        {tr("x.checkIn")}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={tr("x.checkInTitle")}>
        {open && <FriendCheckIn onDone={() => setOpen(false)} />}
      </Sheet>
    </>
  );
}

function FriendCheckIn({ onDone }: { onDone: () => void }) {
  const { profile, preview, gyms, checkin } = useApp();
  const me = useSocial((s) => s.me?.profile);
  const [friends, setFriends] = useState<PersonRow[] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    social<{ people: PersonRow[] }>("people", { list: "friends" })
      .then((r) => {
        if (!live) return;
        setFriends(r.people);
        setPicked(r.people.map((p) => p.handle));
      })
      .catch((e: unknown) => live && (setFriends([]), setNote(socialError(e))));
    return () => {
      live = false;
    };
  }, []);
  const gym = (gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0])?.name ?? "";
  const focus = preview ? [...new Set(preview.items.map((i) => i.focus))].slice(0, 3) : [];
  const send = async () => {
    if (!picked.length || busy) return;
    setBusy(true);
    setNote(null);
    try {
      await sendCheckin(picked, gym, focus);
      checkin((friends ?? []).filter((f) => picked.includes(f.handle)).map((f) => f.name));
      haptic("success");
      onDone();
    } catch (e) {
      oops();
      setNote(socialError(e));
    } finally {
      setBusy(false);
    }
  };
  if (friends === null) return <Skeleton className="h-32" />;
  if (!friends.length)
    return (
      <div>
        <p className="text-sm text-muted">{note ?? tr("x.checkInNone")}</p>
        <Button
          kind="ghost"
          className="mt-4 w-full"
          onClick={() => {
            onDone();
            go("friends");
          }}
        >
          {tr("x.checkInFind")}
        </Button>
      </div>
    );
  return (
    <div>
      <p className="text-sm text-muted">{tr("x.checkInIntro")}</p>
      <p className={`mb-2 mt-4 px-1 ${SECTION_LABEL}`}>{tr("x.checkInTo")}</p>
      <ul className="flex flex-wrap gap-2">
        {friends.map((f) => {
          const on = picked.includes(f.handle);
          return (
            <li key={f.handle}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => {
                  haptic("select");
                  setPicked(on ? picked.filter((x) => x !== f.handle) : [...picked, f.handle]);
                }}
                className={`press inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm ${on ? "border-accent bg-accent/15" : "border-line bg-surface text-muted"}`}
              >
                {on && <Icon name="check" size={15} />}
                {f.name}
              </button>
            </li>
          );
        })}
      </ul>
      <p className={`mb-2 mt-4 px-1 ${SECTION_LABEL}`}>{tr("x.checkInPreview")}</p>
      <p className="rounded-2xl bg-raised p-3 text-sm">{checkinText({ name: me?.name ?? "", gym, focus })}</p>
      {note && (
        <p className="mt-2 text-sm text-bad" role="status">
          {note}
        </p>
      )}
      <Button className="mt-4 w-full" onClick={() => void send()} disabled={!picked.length || busy}>
        {tr("x.send")}
      </Button>
    </div>
  );
}

// --- Done -------------------------------------------------------------------------------------

/** Count, tonnage, comeback and anniversary moments after a workout. */
/**
 * The milestone cards on the end-of-workout screen: this workout's strength milestones (plates a side, body-weight
 * lifts), what it finished (a deload week, a block, a program) with what comes next, then the lifetime moments.
 * Always shown, Lean mode included: Lean cuts the motion (`.calm` stills the rise), never the words.
 */
export function DoneMoments() {
  const { stats, events, profile } = useApp();
  const s = stats.sessions[0];
  const ms = useMemo(() => {
    if (!s) return [];
    const bodyKg = currentKg(events, profile);
    return [
      ...sessionMilestones(events, s.sessionId, bodyKg).map((m) => milestoneMoment(m, profile.unit, bodyKg)),
      ...phaseMoments(events, stats, profile),
      ...doneMoments(stats),
    ];
  }, [events, stats, profile, s]);
  if (!ms.length) return null;
  return (
    <div className="mt-4 space-y-3 text-left" data-testid="done-moments">
      {ms.map((m) => (
        <MomentCard key={m.id} m={m} />
      ))}
    </div>
  );
}

// --- Progress ---------------------------------------------------------------------------------

/** The month or year recap, body photos, and Share my training (Progress). */
export function RecapAndPhotos() {
  const now = useNow(3600_000);
  const { stats } = useApp();
  const p = suggestedPeriod(now);
  const [shareOpen, setShareOpen] = useState(false);
  const canShare = stats.sessions.length > 0;
  const yearStory = p.kind === "year";
  return (
    <div className="desk-span mt-3 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => (yearStory ? go("forged", String(new Date(p.start).getFullYear())) : go("recap", `m${p.start}`))}
          className="press card p-4 text-left"
        >
          <Badge icon={yearStory ? "trophy" : "calendar"} tint="var(--color-violet)" />
          <span className="mt-2 block font-semibold">
            {yearStory ? tr("forged.summary", { year: forgedYearLabel(new Date(p.start).getFullYear()) }) : tr("x.month")}{" "}
          </span>
          <span className="block text-xs text-muted">{yearStory ? tr("forged.cardBody") : tr("x.highlights")}</span>
        </button>
        <button type="button" onClick={() => go("photos")} className="press card p-4 text-left">
          <Badge icon="camera" tint="var(--color-cyan)" />
          <span className="mt-2 block font-semibold">{tr("x.photos")}</span>
          <span className="block text-xs text-muted">{tr("x.private")}</span>
        </button>
      </div>
      {/* Peer destination with the recap and photos: same card language, so it isn't a lone ghost
          button under the tiles (Progress UX, 2026-12-02). */}
      {canShare && (
        <button type="button" onClick={() => setShareOpen(true)} className="press card flex w-full items-center gap-3 p-4 text-left">
          <Badge icon="share" tint="var(--color-accent)" />
          <span className="min-w-0">
            <span className="block font-semibold">{tr("card.shot.open")}</span>
            <span className="block text-xs text-muted">{tr("x.shareHint")}</span>
          </span>
        </button>
      )}
      <StatsShareSheet open={shareOpen} onClose={() => setShareOpen(false)} from="progress" />
    </div>
  );
}

/** Forge Score by muscle, adjustable for age, plus strength twins on the big lifts. */
export function StrengthCard() {
  const { events, profile, setProfile } = useApp();
  const now = useNow(3600_000);
  const p = profile;
  const adjustAge = profile.delight?.ageAdjust !== false;
  const standards = useLiveStandards();
  const r = useMemo(() => strength(events, p, now, { adjustAge, standards }), [events, p, now, adjustAge, standards]);
  if (r.overall === null) return null;
  const ms = (Object.entries(r.muscles) as [Muscle, number][]).sort((a, b) => b[1] - a[1]);
  const tw = twins(r);
  const focus = scoreFocus(r);
  const band = scoreBand(r.overall);
  return (
    <Section title={tr("x.score")} icon="medal">
      <div className="card p-4">
        <div className="flex items-center gap-4">
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-4 border-accent">
            <span className="num text-3xl font-bold">{r.overall}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold">{band}</p>
              <ShareStat label={tr("x.score")} items={(ctx) => [forgeScoreShare(r.overall!, band, ctx)]} />
            </div>
            <p className="text-sm text-muted">
              {tr(r.live ? (r.adjusted.age ? "x.scoreBodyLiveAge" : "x.scoreBodyLive") : r.adjusted.age ? "x.scoreBodyAge" : "x.scoreBody")}
            </p>
          </div>
        </div>
        {focus && (
          <button
            type="button"
            onClick={() => go("exercise", focus.exerciseId)}
            className="press mt-4 flex w-full items-center gap-3 rounded-xl border border-line bg-raised/40 p-3 text-left"
            data-testid="forge-focus"
          >
            <Badge icon="target" tint="var(--color-accent)" />
            <span className="min-w-0">
              <span className="block font-semibold">{tr("x.focus", { name: focus.name })}</span>
              <span className="block text-xs text-muted">
                {focus.gap > 0 ? tr("x.focusBody", { gap: focus.gap }) : tr("x.focusBodyLow")}
              </span>
            </span>
            <span className="shrink-0 text-accent" aria-hidden>
              ›
            </span>
          </button>
        )}
        <ul className="mt-4 space-y-2">
          {ms.slice(0, 8).map(([m, v]) => (
            <li key={m} className="flex items-center gap-3 text-sm">
              <span className="w-24 shrink-0 text-muted">{MUSCLE_LABEL[m]}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-raised">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${v}%` }} />
              </span>
              <span className="num w-8 text-right">{v}</span>
            </li>
          ))}
        </ul>
        {p.birthYear ? (
          <InlineSwitch
            className="mt-3 text-sm"
            label={tr("x.adjustAge")}
            on={adjustAge}
            onChange={(v) => setProfile({ delight: { ...profile.delight, ageAdjust: v } })}
          />
        ) : (
          <button type="button" onClick={openStats} className="press mt-3 min-h-11 text-left text-sm font-semibold text-accent">
            {tr("x.addBirth")} ›
          </button>
        )}
      </div>
      {tw.length > 0 && (
        <div className="card mt-3 p-4">
          <p className="font-semibold">{tr("x.twins")}</p>
          <p className="text-sm text-muted">
            {tr(p.birthYear && p.sex ? "x.twinsAgeSex" : p.birthYear ? "x.twinsAge" : p.sex ? "x.twinsSex" : "x.twinsBody")}
          </p>
          <ul className="mt-3 divide-y divide-line">
            {tw.map((l) => (
              <li key={l.exerciseId} className="flex items-center justify-between py-2.5">
                <span>
                  <span className="block font-medium">{l.name}</span>
                  <span className="num text-xs text-muted">
                    {tr("x.estMax", { kg: `${fmtNum(Math.round(fromKg(l.e1rm, profile.unit)))} ${profile.unit}` })}
                  </span>
                </span>
                <span className="num text-right text-sm">
                  {tr("x.stronger")}
                  <br />
                  <span className="text-lg font-bold text-accent">{l.percentile}%</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-faint">{tr(tw.some((l) => l.live) ? "x.twinsNoteLive" : "x.twinsNote")}</p>
        </div>
      )}
    </Section>
  );
}
