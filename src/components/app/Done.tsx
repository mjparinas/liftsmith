"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";

import { Info } from "@/components/Info";
import { SECTION_LABEL } from "@/components/titles";
import { TIER_LABEL, unlocked } from "@/lib/achievements";
import { track } from "@/lib/analytics";
import { storePro } from "@/lib/billing";
import { goalMetNow, newSecrets, ordinaryDoneLine, secretFoundLine } from "@/lib/delightPass";
import { derive } from "@/lib/derive";
import { doneCelebrated, doneOpenedCrates, doneUnlocks, markDoneCelebrated, markDoneCrateOpened, markDoneUnlocks } from "@/lib/doneOnce";
import { exercise } from "@/lib/exercises";
import { COSMETICS, crates, game, RARITY_LABEL, titleOf, type Cosmetic } from "@/lib/game";
import { gameChromeOn } from "@/lib/gameChrome";
import { date, inSentence, num, t } from "@/lib/i18n";
import { activeInjuries, PART_LABEL } from "@/lib/injury";
import { applyAccent, confetti, haptic, juice, sound, type TimerSound } from "@/lib/juice";
import { sessionMilestones } from "@/lib/liftMilestones";
import { mastered, starsGained } from "@/lib/mastery";
import { doneHeadline, doneMoments, doneMood } from "@/lib/moments";
import { thisMonth } from "@/lib/monthly";
import { nextUp } from "@/lib/nextUp";
import { deloadWorkout } from "@/lib/phaseMoments";
import { deferRating, maybeAskRating, trialLapsedRecently, type AskInput } from "@/lib/rateApp";
import { doneItems } from "@/lib/routines";
import {
  CHALLENGE_POINTS,
  currentSeason,
  rewardLabel,
  seasonGain,
  seasonsOn,
  seasonState,
  TIERS,
  type SeasonGain,
  type SeasonState,
} from "@/lib/seasons";
import { badgeShare, levelShare, previousBest, prShare, workoutShare } from "@/lib/shareCards";
import { socialOn, useSocial } from "@/lib/social";
import { useApp } from "@/lib/store";
import { currentKg } from "@/lib/tdee";
import { LIFT_TITLES, type TitleId } from "@/lib/titles";
import { titleLine } from "@/lib/titleText";
import { toast } from "@/lib/toast";
import { fmtNum, fmtVolume, fromKg } from "@/lib/units";
import { isUnlocked, justUnlocked, unlockCount, type UnlockId } from "@/lib/unlocks";
import { useCountUp } from "@/lib/useCountUp";
import { useNow } from "@/lib/useNow";
import { doneCue, say, voice } from "@/lib/voice";
import type { MessageKey } from "@/locales/en";

import { Badge, RARITY_COLOUR, StreakCard, TIER_COLOUR, useGame } from "./Achievements";
import { burst } from "./burst";
import { CoachUnlockCard } from "./CoachDiscover";
import { WorkoutNoteCard } from "./EditWorkout";
import { DoneMoments } from "./Extras";
import { clock } from "./format";
import { PostToFriends } from "./Friends";
import { Icon, type IconName } from "./icons";
import { PainSelect } from "./Injuries";
import { DoneInvite } from "./Invites";
import { Mascot } from "./Mascot";
import { MasteryDone } from "./Mastery";
import { monthGoal } from "./MonthChallenge";
import { NextUpCard } from "./NextUp";
import { PrReplayButton } from "./PrReplay";
import { ShareWorkout } from "./Remix";
import { go, parse } from "./router";
import { SaveDoneAsRoutine } from "./Routines";
import { SeasonMedal } from "./Season";
import { SendToFriend } from "./SendToFriend";
import { ShareSheet } from "./ShareSheet";
import { CoolDownCard } from "./Stretch";
import { HUE } from "./theme";
import { FreeAdaptiveDone, TrialDone } from "./TrialMoments";
import { Button } from "./ui";

/** The post-workout crate: shakes until tapped (never during a set), then shows its prize. */
/** Locker kinds lift mastery brought (2026-11-27), shown on Done when a workout unlocks one. */
const NEW_KINDS: readonly Cosmetic["kind"][] = ["figure", "frame", "title"];

/** What the crate's opened card says the item is. */
const KIND_LINE: Record<Cosmetic["kind"], MessageKey> = {
  accent: "done.crate.accent",
  sound: "done.crate.sound",
  plates: "done.crate.plate",
  avatar: "done.crate.plate",
  figure: "mst.crate.figure",
  frame: "mst.crate.frame",
  title: "mst.crate.title",
};

function Crate({
  item,
  duplicate,
  label,
  tap,
  value = item.id,
  prizeKey,
  sessionId,
}: {
  item: Cosmetic;
  duplicate: boolean;
  label?: string;
  /** The closed card's second line (default: tap to open the crate). */
  tap?: string;
  /** What equipping saves: the item's id, or a title with its lift ("title-master:squat"). */
  value?: string;
  /** Stable id for this prize card so a remount keeps it open once tapped. */
  prizeKey: string;
  sessionId: string;
}) {
  const { profile, setProfile } = useApp();
  const [open, setOpen] = useState(() => juice.lean || doneOpenedCrates(sessionId).has(prizeKey));
  const rare = item.rarity === "epic" || item.rarity === "legendary";
  const equipped = profile.cosmetics?.[item.kind] === value;
  const reveal = (e: { currentTarget: Element }) => {
    burst(e.currentTarget, { count: rare ? 22 : 14, reach: rare ? 120 : 90 });
    setOpen(true);
    markDoneCrateOpened(sessionId, prizeKey);
    haptic(rare ? "crate" : "tap");
    sound.crate(rare);
    if (rare) void confetti(true);
    track("feature", { name: "crate_open", detail: item.rarity });
  };
  if (!open) {
    return (
      <button type="button" onClick={reveal} className="press card mt-4 flex w-full items-center gap-4 p-4 text-left">
        <span
          aria-hidden
          className="animate-shake grid h-14 w-14 shrink-0 place-items-center rounded-2xl"
          style={{ background: "color-mix(in srgb, var(--color-violet) 18%, transparent)", color: "var(--color-violet)" }}
        >
          <Icon name="gift" size={30} />
        </span>
        <span>
          <span className="block font-semibold">{label ?? t("done.crate")}</span>
          <span className="text-sm text-muted">{tap ?? t("done.crateTap")}</span>
        </span>
      </button>
    );
  }
  return (
    <div className="card animate-pop mt-4 p-4 text-left" style={{ boxShadow: `inset 0 0 0 2px ${RARITY_COLOUR[item.rarity]}` }}>
      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: RARITY_COLOUR[item.rarity] }}>
        {t(KIND_LINE[item.kind], { rarity: RARITY_LABEL[item.rarity] })}
      </p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-lg font-semibold">
          {(item.kind === "accent" || item.kind === "figure") && (
            <span aria-hidden className="h-5 w-5 rounded-full" style={{ background: item.value }} />
          )}
          {value === item.id ? item.name : titleLine(value)}
        </span>
        {duplicate ? (
          <span className="text-sm text-muted">{t("done.crateDup")}</span>
        ) : (
          <Button
            kind={equipped ? "quiet" : "ghost"}
            className="py-2"
            disabled={equipped}
            onClick={() => {
              setProfile({
                cosmetics: { ...profile.cosmetics, [item.kind]: value },
                ...(item.kind === "figure" && profile.delight?.skin !== "holo" ? { delight: { ...profile.delight, skin: "holo" } } : {}),
              });
              if (item.kind === "accent") applyAccent(item.value);
              if (item.kind === "sound") sound.preview(item.value as TimerSound);
            }}
          >
            {equipped ? t("done.equipped") : t("done.useIt")}
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * The season after this workout: its points, a new tier with what it brought, the season challenges it finished, and
 * the rare drop if a best found it.
 */
export function SeasonDone({ s, gain, finished = [] }: { s: SeasonState; gain: SeasonGain; finished?: SeasonState["challenges"] }) {
  const up = gain.to > gain.from;
  const drop = gain.drop ? COSMETICS.find((c) => c.id === s.kit.drop) : undefined;
  const next = s.tier < TIERS ? t("ssn.toTier", { points: num(s.span - s.into), tier: s.tier + 1 }) : null;
  return (
    <section
      className={`card card-tint mt-4 p-4 text-left ${up ? "animate-bump" : "animate-rise"}`}
      style={{ "--tint": s.kit.hue } as CSSProperties}
      aria-label={s.title}
      data-testid="done-season"
    >
      <div className="flex items-center gap-3">
        <SeasonMedal size={44} hue={s.kit.hue} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: s.kit.hue }}>
            {s.title}
          </p>
          <p className="text-lg font-bold" role={up ? "status" : undefined}>
            {up ? t("ssn.done.tier", { tier: gain.to }) : t("ssn.tierN", { tier: s.tier })}
          </p>
          <p className="num text-sm text-muted">
            {t("ssn.done.points", { points: num(gain.points) })}
            {next && ` · ${next}`}
          </p>
        </div>
      </div>
      {(gain.rewards.length > 0 || drop || finished.length > 0) && (
        <ul className="mt-3 space-y-1 text-sm">
          {finished.map((c) => (
            <li key={`ch-${c.id}`} className="flex items-center gap-2" data-testid="done-season-challenge">
              <span className="shrink-0" style={{ color: s.kit.hue }}>
                <Icon name="target" size={16} />
              </span>
              <span>
                {t("dlt.ssn.challenge", { name: t(`ssn.ch.${c.id}` as MessageKey, { count: c.goal }), points: num(CHALLENGE_POINTS) })}
              </span>
            </li>
          ))}
          {gain.rewards.map((r) => (
            <li key={`${r.tier}-${r.id}`} className="flex items-center gap-2">
              <Icon name="check" size={16} strokeWidth={2.6} className="shrink-0 text-good" />
              <span>{rewardLabel(r, s.kit)}</span>
            </li>
          ))}
          {drop && (
            <li className="flex items-center gap-2">
              <span className="shrink-0" style={{ color: s.kit.hue }}>
                <Icon name="sparkle" size={16} />
              </span>
              <span>{t("ssn.done.drop", { name: t(`cos.${drop.id}` as MessageKey) })}</span>
            </li>
          )}
        </ul>
      )}
      <Button kind="ghost" className="mt-3 w-full" onClick={() => go("season")}>
        {t("ssn.done.open")}
      </Button>
    </section>
  );
}

export function Done() {
  const { stats, profile, events } = useApp();
  const now = useNow();
  const after = useGame();
  const s = stats.sessions[0];
  const prs = s ? stats.prs.filter((p) => p.at >= s.start) : [];
  // The same numbers without this workout, to show what it changed.
  const without = useMemo(() => {
    if (!s) return null;
    const ev = events.filter((e) => !("sessionId" in e) || e.sessionId !== s.sessionId);
    return { ev, stats: derive(ev, now) };
  }, [s?.sessionId]); // eslint-disable-line react-hooks/exhaustive-deps
  const before = useMemo(() => (without ? game(without.ev, without.stats, profile, now) : after), [without]); // eslint-disable-line react-hooks/exhaustive-deps
  const gained = Math.max(0, after.xp - before.xp);
  const levelUp = after.level.level > before.level.level;
  const badges = unlocked(before.achievements, after.achievements);
  const questsDone = after.quests.filter((q) => q.done && !before.quests.find((b) => b.id === q.id)?.done);
  // This workout's crate, then any level rewards it reached; each is a repeat if it was already owned or came earlier.
  const prizes = useMemo(() => {
    const crate = s ? crates(stats).find((c) => c.sessionId === s.sessionId) : undefined;
    const fresh = after.rewards.filter((r) => !before.rewards.some((b) => b.key === r.key));
    const seen = new Set(before.owned);
    const list: { key: string; item: Cosmetic; label?: string }[] = [
      ...(crate ? [{ key: "crate", item: crate.item }] : []),
      ...fresh.map((r) => ({
        key: r.key,
        item: r.item,
        label: r.source === "item" ? t("done.reward.item", { level: r.level }) : t("done.reward.crate", { title: titleOf(r.level) }),
      })),
    ];
    return list.map((p) => {
      const duplicate = seen.has(p.item.id);
      seen.add(p.item.id);
      return { ...p, duplicate };
    });
  }, [s?.sessionId, after, before]); // eslint-disable-line react-hooks/exhaustive-deps
  // Lift mastery (mastery.ts): stars this workout added, and figure colours, frames and titles it unlocked.
  const starsUp = useMemo(() => starsGained(before.mastery, after.mastery), [before, after]);
  const unlockedItems = useMemo(
    () =>
      COSMETICS.filter((c) => NEW_KINDS.includes(c.kind) && after.owned.has(c.id) && !before.owned.has(c.id)).map((c) => {
        const stars = LIFT_TITLES[c.id as TitleId];
        const lift = stars === undefined ? undefined : mastered(after.mastery).find((m) => m.stars >= stars)?.exerciseId;
        return { item: c, value: lift ? `${c.id}:${lift}` : c.id };
      }),
    [before, after],
  );
  // A remount after Season / cool-down / Awards must not count up again from zero.
  const skipJuice = !!s && doneCelebrated(s.sessionId);
  const xp = useCountUp(gained, 900, skipJuice ? gained : 0);
  // Counts up in kg and reads like the volume everywhere else (fmtVolume: "2.9k kg").
  const volumeTo = s ? Math.round(s.volume) : 0;
  const vol = useCountUp(volumeTo, 900, skipJuice ? volumeTo : 0);
  const [sharing, setSharing] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const inFriends = useSocial((st) => !!st.me?.profile) && socialOn();
  // What this workout unlocked (unlocks.ts), worked out once from the profile as it was before the workout, then
  // the highest count is kept so nothing hides again if a workout is deleted.
  const setProfile = useApp((st) => st.setProfile);
  // Kept for the session on this device, because the peak written below would leave nothing new on a remount.
  const opened = useMemo(() => {
    if (!s) return [];
    const kept = doneUnlocks(s.sessionId);
    if (kept) return kept;
    const ids = justUnlocked(profile, stats.sessions.length);
    markDoneUnlocks(s.sessionId, ids);
    return ids;
  }, [s?.sessionId]); // eslint-disable-line react-hooks/exhaustive-deps
  const count = stats.sessions.length;
  const chrome = gameChromeOn(profile);
  const quests = chrome && isUnlocked("quests", profile, count);
  const seasons = chrome && isUnlocked("seasons", profile, count);
  // What this workout did for the running season: points, a new tier, its rewards and the rare drop.
  const season = useMemo(() => {
    if (!without || !seasons || !seasonsOn(profile)) return null;
    const nowS = currentSeason(events, stats, profile, now);
    if (!nowS || nowS.status !== "live") return null;
    const was = seasonState(nowS.def, without.ev, without.stats, profile, now);
    const gain = seasonGain(was, nowS);
    const finished = nowS.challenges.filter((c) => c.done && !was.challenges.find((b) => b.id === c.id)?.done);
    return gain ? { s: nowS, gain, finished } : null;
  }, [without, seasons]); // eslint-disable-line react-hooks/exhaustive-deps
  const friends = isUnlocked("friends", profile, count);
  // The weekly goal closed by this workout (a first goal week too), and the month's challenge finished by it. The
  // monthly challenge shows wherever Awards shows it: once "more" is unlocked, whatever Keep it simple says.
  const goalMet = goalMetNow(before.streak, after.streak);
  const monthDone = useMemo(() => {
    if (!s || !without || !isUnlocked("more", profile, count)) return null;
    const m = thisMonth(stats.sessions, s.start);
    return m.done && !thisMonth(without.stats.sessions, s.start).done ? m : null;
  }, [s?.sessionId, without]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const r = profile.reveal;
    if (r && !r.all && unlockCount(r, count) > (r.peak ?? 0)) setProfile({ reveal: { ...r, peak: unlockCount(r, count) } });
  }, [count]); // eslint-disable-line react-hooks/exhaustive-deps

  // What the screen leads with: the first workout and the count milestones (10, 25, 50…) take the headline from
  // new bests. A strength milestone (plates a side, a body-weight lift) is named in its card below either way.
  const head = doneHeadline(stats, prs.length, profile.name);
  const big = head.kind === "first" || head.kind === "count";
  const strong = useMemo(() => (s ? sessionMilestones(events, s.sessionId, currentKg(events, profile)).length > 0 : false), [s?.sessionId]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ordinary days get a calm next-muscle line from recovery when there is one; milestones and bests keep theirs.
  const next = useMemo(() => (s ? nextUp(events, s.sessionId, profile, now) : null), [s?.sessionId, now]); // eslint-disable-line react-hooks/exhaustive-deps
  const sub = head.kind === "plain" ? ordinaryDoneLine(next, s?.start) : head.sub;
  // The mascot reacts to the day: a best, a level or a milestone; back from a break; a deload; an ordinary day.
  const mood = doneMood({
    prs: prs.length,
    levelUp: chrome && levelUp,
    milestone: big || strong,
    comeback: doneMoments(stats).some((m) => m.kind === "comeback"),
    deload: deloadWorkout(events, stats, profile),
  });

  useEffect(() => {
    // Leaving Done (See the season, cool-down, Awards…) remounts this screen; celebrate only once per session.
    if (!s || doneCelebrated(s.sessionId)) return;
    markDoneCelebrated(s.sessionId);
    void confetti(prs.length > 0 || levelUp || big);
    // Rich haptics from native polish; milestones still get the celebration feel.
    haptic(big || strong ? "celebrate" : levelUp ? "levelUp" : prs.length ? "pr" : badges.length ? "celebrate" : "finish");
    // A milestone has its own sound; otherwise the level-up fanfare or the usual one.
    if (big || strong) sound.milestone();
    else if (levelUp) sound.levelUp();
    else sound.fanfare();
    if (badges.length) setTimeout(() => sound.badge(), 1100);
    else if (questsDone.length || goalMet) setTimeout(() => sound.done(), 1100);
    // Secret badges announce themselves once found (still off Features and weekly tips). Keep it simple still hears it.
    const secrets = newSecrets(badges);
    const secretToast = secrets.length
      ? setTimeout(() => {
          toast(secretFoundLine(secrets[0]!), { ms: 3600 });
          haptic("celebrate");
        }, 1600)
      : undefined;
    if (voice.enabled) say(doneCue(s.sets, s.volume, profile.unit));
    // A store rating prompt at a happy moment, once the celebration has played (src/lib/rateApp.ts).
    const first = stats.sessions[stats.sessions.length - 1];
    let asked = false;
    const ratingMoment = (): AskInput | null => {
      if (!first) return null;
      const at = Date.now();
      const pro = useApp.getState().profile.pro;
      return {
        workouts: stats.sessions.length,
        firstAt: first.start,
        prs: prs.length,
        levelUp,
        badges: badges.length,
        goalMet,
        earnedBack: !!after.streak.earnedNow,
        seasonTierUp: !!season && season.gain.to > season.gain.from,
        seasonChallenge: !!season && season.finished.length > 0,
        workoutMilestone: head.kind === "count",
        trialLapsed: trialLapsedRecently(
          at,
          storePro(at),
          pro?.trialStartedAt && pro.trialDays ? { startedAt: pro.trialStartedAt, days: pro.trialDays, subscribed: pro.subscribed } : null,
        ),
        setupDeclinedAt: pro?.declinedAt,
        now: at,
      };
    };
    const later = (delay: number) => {
      const sessionId = s.sessionId;
      deferRating(
        () => {
          const state = useApp.getState();
          if (state.active || !state.profile.onboarded || state.stats.sessions[0]?.sessionId !== sessionId) return null;
          return ratingMoment();
        },
        () => {
          const route = parse(location.hash).route;
          return route === "today" || route === "done";
        },
        delay,
      );
    };
    const shownAt = Date.now();
    const ask = first
      ? setTimeout(() => {
          asked = true;
          const m = ratingMoment();
          if (!m) return;
          // A share sheet or another dialog is open, or the app is in the background: wait, so the ask isn't used up.
          if (document.visibilityState === "hidden" || document.querySelector('[role="dialog"], [role="alertdialog"], dialog[open]'))
            later(1000);
          else void maybeAskRating(m);
        }, 3500)
      : undefined;
    return () => {
      clearTimeout(ask);
      clearTimeout(secretToast);
      // Leaving Done quickly used to lose this workout's chance to ask. Carry it to Today instead.
      if (!asked && first) later(Math.max(1000, 3500 - (Date.now() - shownAt)));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!s)
    return (
      <div className="pt-10 text-center">
        <Button onClick={() => go("today")}>{t("done.back")}</Button>
      </div>
    );

  const ctx = { unit: profile.unit, game: after, accent: COSMETICS.find((c) => c.id === profile.cosmetics?.accent)?.value };
  const shareItems = [
    workoutShare(s, prs, badges, ctx),
    ...prs.map((p) => prShare(p, previousBest(stats.prs, p), ctx)),
    ...(levelUp ? [levelShare(after, stats.sessions.length, ctx)] : []),
    ...badges.map((b) => badgeShare(b.a, b.tier, ctx)),
  ];

  return (
    <div className="pb-24 pt-6 text-center">
      <div className="relative mx-auto w-fit">
        <Mascot mood={mood} size={112} className="animate-spring-in" />
        {prs.length > 0 && (
          <span
            className="animate-pop absolute -right-2 bottom-2 grid h-10 w-10 place-items-center rounded-full border-2 border-bg"
            style={{ background: "var(--color-gold)", color: "var(--color-bg)", animationDelay: "350ms", animationFillMode: "both" }}
            aria-hidden
          >
            <Icon name="trophy" size={20} strokeWidth={2.4} />
          </span>
        )}
      </div>
      <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight" data-headline={head.kind}>
        {head.title}
      </h1>
      {sub && (
        <p className="mx-auto mt-1 max-w-sm text-muted" data-testid={head.kind === "plain" ? "done-ordinary-line" : undefined}>
          {sub}
        </p>
      )}
      {goalMet && (
        <p
          className="mx-auto mt-2 flex w-fit max-w-sm items-center gap-1.5 rounded-full bg-mint/12 px-3 py-1 text-sm font-semibold text-mint"
          data-testid="done-goal-met"
        >
          <span className="animate-pop inline-flex shrink-0" style={{ animationDelay: "500ms", animationFillMode: "both" }} aria-hidden>
            <Icon name="flame" size={16} filled />
          </span>
          {after.streak.earnedNow
            ? t("ewb.earned", { count: after.streak.weeks })
            : t("dlt.goal.met", { done: after.streak.thisWeek, goal: Math.max(1, profile.daysPerWeek) })}
        </p>
      )}
      {chrome && (
        <p className="num mt-2 text-4xl font-bold text-accent" aria-label={t("done.xp", { xp: gained })}>
          +{num(xp)} XP
        </p>
      )}
      {/* A level-up says the level in its own card below, so it isn't said twice. */}
      {chrome && !levelUp && (
        <p className="mt-1 text-sm text-muted">{t("done.level", { level: after.level.level, title: after.level.title })}</p>
      )}

      {chrome && levelUp && (
        <div className="card animate-bump mt-4 border-accent p-4" role="status" style={{ boxShadow: "0 0 0 2px var(--color-accent)" }}>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">{t("done.levelUp")}</p>
          <p className="mt-1 text-2xl font-bold">{t("done.level", { level: after.level.level, title: after.level.title })}</p>
          {after.level.title !== before.level.title && <p className="text-sm text-muted">{t("done.newTitle")}</p>}
        </div>
      )}

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          [t("done.time"), clock(s.seconds), ""],
          [t("done.sets"), fmtNum(s.sets), ""],
          [t("done.volume"), fmtVolume(vol, profile.unit), "volume"],
        ].map(([k, v, term]) => (
          <div key={k} className="card animate-rise p-3">
            <div className="flex items-center justify-center text-xs uppercase tracking-wider text-faint">
              {k}
              {term === "volume" && <Info term="volume" className="-mx-2.5" />}
            </div>
            <div className="num mt-1 text-xl font-bold">{v}</div>
          </div>
        ))}
      </div>
      {s.avgHr && <p className="num mt-3 text-sm text-muted">{t("done.hr", { avg: s.avgHr, max: s.maxHr ?? 0 })}</p>}
      {prs.length > 0 && (
        <ul className="card mt-4 divide-y divide-line text-left">
          {prs.map((p) => (
            <li key={p.exerciseId} className="flex justify-between px-4 py-3">
              <span className="inline-flex min-w-0 items-center gap-2">
                <Icon name="trophy" size={16} className="shrink-0 text-gold" />
                <span className="truncate">{exercise(p.exerciseId).name}</span>
              </span>
              <span className="num text-muted">
                {fmtNum(fromKg(p.weight, profile.unit))} {profile.unit} × {p.reps}
              </span>
            </li>
          ))}
        </ul>
      )}
      <PrReplayButton prs={prs} />
      {/* Milestones sit with the bests, above what's next, and show in Lean mode and with the game chrome off. */}
      <DoneMoments />
      <NewForYou ids={chrome ? opened : opened.filter((id) => id === "friends")} coach={opened.includes("awards")} />
      <TrialDone sessionId={s.sessionId} />
      <FreeAdaptiveDone sessionId={s.sessionId} />
      <NextUpCard sessionId={s.sessionId} />
      <CoolDownCard />

      {chrome && badges.length > 0 && (
        <section className="mt-4 text-left" aria-label={t("done.badges")}>
          <h2 className={`mb-2 ${SECTION_LABEL}`}>{t("done.badges")}</h2>
          <ul className="card divide-y divide-line">
            {badges.map(({ a, tier }, i) => (
              <li
                key={a.id}
                className="animate-rise flex items-center gap-3 px-4 py-3"
                style={{ animationDelay: `${600 + i * 150}ms`, animationFillMode: "both" }}
              >
                <Badge a={a} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{a.name}</div>
                  <div className="truncate text-sm text-muted">{a.detail}</div>
                </div>
                <span className="text-sm font-semibold" style={{ color: TIER_COLOUR[tier] }}>
                  {TIER_LABEL[tier]}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {quests && questsDone.length > 0 && (
        <ul className="card mt-4 divide-y divide-line text-left" aria-label={t("done.quests")}>
          {questsDone.map((q) => (
            <li key={q.id} className="flex justify-between px-4 py-3">
              <span className="inline-flex min-w-0 items-center gap-2">
                <Icon name="check" size={16} strokeWidth={2.6} className="shrink-0 text-good" />
                <span className="truncate">{q.title}</span>
              </span>
              <span className="num text-accent">+{q.xp} XP</span>
            </li>
          ))}
        </ul>
      )}

      <PainAfter sessionId={s.sessionId} />
      <WorkoutNoteCard sessionId={s.sessionId} />

      {monthDone && (
        <section
          className="card card-tint animate-rise mt-4 flex items-center gap-3 p-4 text-left"
          style={{ "--tint": "var(--color-gold)" } as CSSProperties}
          data-testid="done-month"
        >
          <span
            aria-hidden
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
            style={{ background: "color-mix(in srgb, var(--color-gold) 18%, transparent)", color: "var(--color-gold)" }}
          >
            <Icon name="medal" size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{t("dlt.month.title")}</p>
            <p className="mt-0.5 text-sm text-muted">{monthGoal(monthDone)}</p>
            <p className="text-sm">{t("month.done", { month: date(monthDone.start, { month: "long" }) })}</p>
          </div>
        </section>
      )}
      {season && <SeasonDone s={season.s} gain={season.gain} finished={season.finished} />}
      {seasons &&
        prizes.map((p) => (
          <Crate key={p.key} prizeKey={p.key} sessionId={s.sessionId} item={p.item} duplicate={p.duplicate} label={p.label} />
        ))}
      {chrome && <MasteryDone gained={starsUp} />}
      {seasons &&
        unlockedItems.map((p) => (
          <Crate
            key={`new:${p.item.id}`}
            prizeKey={`new:${p.item.id}`}
            sessionId={s.sessionId}
            item={p.item}
            value={p.value}
            duplicate={false}
            label={t("mst.prize")}
            tap={t("mst.prizeTap")}
          />
        ))}

      {/* The streak only once there is one; the weekly league lives on Today and Awards. */}
      {after.streak.weeks > 0 && (
        <div className="mt-4 text-left">
          <StreakCard g={after} />
        </div>
      )}

      {friends && <PostToFriends summary={s} />}
      {/* One button for every way to share or keep this workout, so the end screen stays short. */}
      <button
        type="button"
        aria-expanded={shareOpen}
        onClick={() => setShareOpen((o) => !o)}
        className="press mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-raised px-4 py-3 font-semibold text-ink hover:border-accent/40"
      >
        <Icon name="share" size={18} />
        {t("done.shareSave")}
        <Icon name={shareOpen ? "chevronUp" : "chevronDown"} size={16} />
      </button>
      {shareOpen && (
        <div className="card animate-rise mt-2 space-y-2 p-3 text-left" data-testid="done-share">
          <Button kind="ghost" icon="image" className="w-full" onClick={() => setSharing(true)}>
            {t("done.share")}
          </Button>
          <SendToFriend
            name={t("friends.send.doneName", { date: date(s.start, { month: "short", day: "numeric" }) })}
            items={doneItems(events, s.sessionId)}
          />
          <SaveDoneAsRoutine items={doneItems(events, s.sessionId)} />
          <ShareWorkout sessionId={s.sessionId} />
          {inFriends && friends && <DoneInvite />}
        </div>
      )}
      <ShareSheet open={sharing} onClose={() => setSharing(false)} items={shareItems} />
      <Button className="mt-3 w-full py-4 text-lg" onClick={() => go("today")}>
        {t("done.done")}
      </Button>
      <button type="button" onClick={() => go("achievements")} className="press mt-3 text-sm text-muted underline">
        {t("done.allAchievements")}
      </button>
    </div>
  );
}

/** After a workout, one optional pain rating per active injury, tied to this session. */
function PainAfter({ sessionId }: { sessionId: string }) {
  const { events, ratePain } = useApp();
  const hurt = activeInjuries(events);
  if (!hurt.length) return null;
  return (
    <section className="card mt-4 space-y-2 p-4 text-left" aria-label={t("done.pain")}>
      {hurt.map((i) => (
        <PainSelect
          key={i.id}
          label={t("done.painAsk", { part: inSentence(PART_LABEL[i.part], true) })}
          start={i.pain.at(-1)?.score ?? 0}
          onRate={(n) => ratePain(i.id, n, { sessionId })}
        />
      ))}
      <p className="text-xs text-muted">{t("done.painNote")}</p>
    </section>
  );
}

const UNLOCK_ICON: Record<UnlockId, IconName> = {
  awards: "trophy",
  quests: "target",
  friends: "people",
  seasons: "medal",
  more: "sparkle",
};

/** Where each unlock's button goes: the place the new thing lives. */
const UNLOCK_GO: Record<UnlockId, () => void> = {
  awards: () => go("achievements"),
  quests: () => go("achievements"),
  friends: () => go("friends"),
  seasons: () => go("season"),
  more: () => go("achievements"),
};

/** "New for you": what this workout unlocked, each with one line on why it helps and a button to it (unlocks.ts). */
function NewForYou({ ids, coach }: { ids: readonly UnlockId[]; coach?: boolean }) {
  // Liftsmith coach shares the awards gate; its card stays even when Keep it simple hides game unlock rows.
  if (!ids.length && !coach) return null;
  return (
    <section className="mt-4 text-left" aria-label={t("unl.new")}>
      <h2 className={`mb-2 ${SECTION_LABEL}`}>{t("unl.new")}</h2>
      {ids.length > 0 && (
        <ul className="space-y-3">
          {ids.map((id, i) => (
            <li
              key={id}
              className="card card-tint animate-rise flex items-start gap-3 p-4"
              style={{ "--tint": HUE.violet, animationDelay: `${400 + i * 150}ms`, animationFillMode: "both" } as CSSProperties}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet/15 text-violet" aria-hidden>
                <Icon name={UNLOCK_ICON[id]} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t(`unl.${id}.title`)}</p>
                <p className="mt-0.5 text-sm text-muted">{t(`unl.${id}.body`)}</p>
                <Button kind="ghost" className="mt-2" onClick={UNLOCK_GO[id]}>
                  {t(`unl.${id}.go`)}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {coach && <CoachUnlockCard awardsJustOpened />}
    </section>
  );
}
