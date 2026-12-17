"use client";

import { useDeferredValue, useEffect, useMemo, useState, type CSSProperties } from "react";

import { achName, CATEGORY_LABEL, TIER_LABEL, type Achievement, type Category, type Tier } from "@/lib/achievements";
import type { Stats } from "@/lib/derive";
import {
  badgeForItem,
  COSMETICS,
  game,
  LEAGUE_LABEL,
  LEAGUES,
  levelForItem,
  masteryProgress,
  masteryRuleFor,
  RARITY_LABEL,
  rarityOdds,
  type Cosmetic,
  type Game,
  type LevelReward,
  type MasteryRule,
} from "@/lib/game";
import { currentLang, t } from "@/lib/i18n";
import { applyAccent, calm, haptic, sound, type TimerSound } from "@/lib/juice";
import { mastered } from "@/lib/mastery";
import { streakRecord } from "@/lib/progressDelight";
import { DROP_ODDS, kitName, kitOfReward, seasonsOn, stillOpen } from "@/lib/seasons";
import { badgeTierKeys, newBadgeIds, rememberSet, seenSet } from "@/lib/seenSet";
import { badgeShare, levelShare } from "@/lib/shareCards";
import { frameStops } from "@/lib/shareImage";
import { skinsForBadge } from "@/lib/skins";
import { useApp } from "@/lib/store";
import { themesForBadge } from "@/lib/themes";
import { LIFT_TITLES, type TitleId } from "@/lib/titles";
import { titleLine } from "@/lib/titleText";
import type { AppEvent, Profile } from "@/lib/types";
import { fmtNum } from "@/lib/units";
import { useCountUpFromSeen } from "@/lib/useCountUp";
import { useNow } from "@/lib/useNow";
import type { MessageKey } from "@/locales/en";

import { Avatar } from "./AvatarFace";
import { Icon, type IconName } from "./icons";
import { MasteryList } from "./Mastery";
import { MonthCard } from "./MonthChallenge";
import { useRoute } from "./router";
import { SeasonCard } from "./SeasonCard";
import { ShareSheet, useShareContext } from "./ShareSheet";
import { HUE } from "./theme";
import { Chip, EmptyState, ScreenHeader, Section } from "./ui";
import { useUnlocked } from "./useUnlocked";

// Achievements, quests, the league, streak freezes and the locker of crate cosmetics, in one place.

// CSS variables (globals.css), so each has a dark and a light value.
export const TIER_COLOUR: Record<Tier, string> = {
  bronze: "var(--tier-bronze)",
  silver: "var(--tier-silver)",
  gold: "var(--tier-gold)",
  platinum: "var(--tier-platinum)",
};
export const RARITY_COLOUR = {
  common: "var(--rarity-common)",
  rare: "var(--rarity-rare)",
  epic: "var(--rarity-epic)",
  legendary: "var(--rarity-legendary)",
} as const;

// One shared result for every screen part that reads the game (Today alone has four, and the home screen
// widget is always mounted), so it's worked out once per change instead of once per caller (2026-11-13).
let shared: { events: unknown; stats: unknown; profile: unknown; hour: number; lang: string; game: Game } | null = null;

function sharedGame(events: AppEvent[], stats: Stats, profile: Profile, now: number, lang: string): Game {
  const hour = Math.floor(now / 3600_000);
  const s = shared;
  if (s && s.events === events && s.stats === stats && s.profile === profile && s.hour === hour && s.lang === lang) return s.game;
  const g = game(events, stats, profile, now);
  shared = { events, stats, profile, hour, lang, game: g };
  return g;
}

export function useGame(): Game {
  // Deferred, so Log set and other taps paint first and the game catches up just after, in a render React
  // can interrupt. On a screen's first render these are the current values.
  const events = useDeferredValue(useApp((s) => s.events));
  const stats = useDeferredValue(useApp((s) => s.stats));
  const profile = useDeferredValue(useApp((s) => s.profile));
  const now = useNow(3600_000);
  // Recomputed when the events change, or when the hour ticks over (quests and streaks are weekly).
  const hour = Math.floor(now / 3600_000);
  const lang = currentLang();
  return useMemo(() => sharedGame(events, stats, profile, now, lang), [events, stats, profile, hour, lang]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function Badge({ a, size = 56 }: { a: Pick<Achievement, "icon" | "tier" | "hidden" | "name">; size?: number }) {
  const c = a.tier ? TIER_COLOUR[a.tier] : "var(--color-line)";
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.46,
        background: a.tier
          ? `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${c} 33%, transparent), color-mix(in srgb, ${c} 8%, transparent) 70%)`
          : "var(--color-raised)",
        boxShadow: `inset 0 0 0 3px ${c}`,
        filter: a.tier || a.hidden ? undefined : "grayscale(1)",
        opacity: a.tier ? 1 : 0.55,
      }}
    >
      {a.hidden ? <Icon name="question" size={Math.round(size * 0.46)} className="text-muted" /> : a.icon}
    </span>
  );
}

export function Bar({ value, label, colour = "var(--color-accent)" }: { value: number; label: string; colour?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-raised"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: colour }} />
    </div>
  );
}

function progressText(a: Achievement) {
  if (!a.next) return t("awards.allTiers");
  if (a.hidden) return t("awards.secret");
  const amount = (n: number) =>
    a.unit ? t(`awards.u.${a.unit === "×" ? "x" : a.unit}` as MessageKey, { n: fmtNum(n), count: n }) : fmtNum(n);
  return t("awards.of", { value: amount(a.value), goal: amount(a.next.at) });
}

export function AchievementRow({ a, onShare, lit, fresh }: { a: Achievement; onShare?: () => void; lit?: boolean; fresh?: boolean }) {
  return (
    <li
      id={`badge-${a.id}`}
      className={`flex scroll-my-24 items-center gap-3 py-3 pl-4 transition-colors duration-700 ${onShare ? "pr-1" : "pr-4"} ${lit ? "bg-accent/15" : ""}`}
    >
      <Badge a={a} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="truncate font-semibold">{a.name}</span>
            {fresh && (
              <span className="animate-pop shrink-0 rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">
                <span aria-hidden>{t("dlp.new")}</span>
                <span className="sr-only">{t("dlp.newSr")}</span>
              </span>
            )}
          </span>
          {a.tier && (
            <span className="shrink-0 text-xs font-semibold" style={{ color: TIER_COLOUR[a.tier] }}>
              {TIER_LABEL[a.tier]}
            </span>
          )}
        </div>
        <p className="truncate text-sm text-muted">{a.next ? a.next.detail : a.detail}</p>
        {nextUnlockLines(a)}
        {!a.hidden && (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex-1">
              <Bar
                value={a.progress}
                label={t("awards.progress", { name: a.name })}
                colour={a.next ? TIER_COLOUR[a.next.tier] : TIER_COLOUR.platinum}
              />
            </div>
            <span className="num shrink-0 text-xs text-faint">{progressText(a)}</span>
          </div>
        )}
        <span className="sr-only">{t("awards.tiers", { level: a.level, count: a.levels })}</span>
      </div>
      {onShare && (
        <button
          type="button"
          onClick={() => {
            haptic("tick");
            onShare();
          }}
          aria-label={t("card.shareBadge", { name: a.name })}
          className="press grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted hover:text-ink"
        >
          <Icon name="share" size={20} />
        </button>
      )}
    </li>
  );
}

export function StreakCard({ g }: { g: Game }) {
  const s = g.streak;
  const record = streakRecord(s);
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Icon name="flame" size={18} className="text-ember" />
          {t("awards.streak", { count: s.weeks })}
        </span>
        <span className="inline-flex items-center gap-1 text-sm text-muted" title={t("awards.freezeHelp")}>
          {s.freezes > 0 && <Icon name="snowflake" size={15} className="text-cyan" />}
          {s.freezes === 0 ? t("awards.noFreezes") : t("awards.freezes", { count: s.freezes })}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">
        {s.needed === 0
          ? s.earnedNow
            ? t("ewb.earned", { count: s.weeks })
            : t("awards.goalDone")
          : s.earnBack
            ? t("ewb.offer", { count: s.needed, weeks: s.weeks })
            : s.atRisk
              ? s.freezeReady
                ? t("awards.atRiskFreeze")
                : s.earnNext
                  ? t("ewb.next", { count: s.weeks })
                  : t("awards.atRisk")
              : t(s.weeks > 0 ? "awards.needKeep" : "awards.needStart", { count: s.needed })}
      </p>
      {/* The longest streak, said as something to reach when this week can beat it. */}
      {record ? (
        <p className="mt-1 text-xs font-semibold">
          {record.kind === "record" ? t("dlp.streak.record") : t("dlp.streak.beat", { count: record.weeks })}
        </p>
      ) : (
        <p className="mt-1 text-xs text-faint">{t("awards.best", { count: s.best })}</p>
      )}
    </div>
  );
}

/** Theme / skin teasers only for the next tier — later unlocks wait until they're next. */
function nextUnlockLines(a: Achievement) {
  if (a.hidden || !a.next) return null;
  const tier = a.next.tier;
  return (
    <>
      {themesForBadge(a.id)
        .filter((x) => x.tier === tier)
        .map(({ theme }) => (
          <p key={theme.id} className="text-xs" style={{ color: TIER_COLOUR[tier] }}>
            {t("awards.unlocksTheme", { tier: TIER_LABEL[tier], theme: theme.name })}
          </p>
        ))}
      {skinsForBadge(a.id)
        .filter((x) => x.tier === tier)
        .map(({ skin }) => (
          <p key={skin.id} className="text-xs" style={{ color: TIER_COLOUR[tier] }}>
            {t("awards.unlocksSkin", { tier: TIER_LABEL[tier], skin: skin.name })}
          </p>
        ))}
    </>
  );
}

/** A quest's own icon in a tinted tile, or a tick once it's done (no emoji in the chrome). */
export function QuestMark({ icon, done, size = 36 }: { icon: IconName; done: boolean; size?: number }) {
  const tint = done ? "var(--color-good)" : "var(--color-accent)";
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-xl"
      style={{ width: size, height: size, background: `color-mix(in srgb, ${tint} 16%, transparent)`, color: tint }}
    >
      <Icon name={done ? "check" : icon} size={Math.round(size * 0.5)} strokeWidth={done ? 2.6 : 2} />
    </span>
  );
}

export function QuestsCard({ g }: { g: Game }) {
  return (
    <ul className="card divide-y divide-line" aria-label={t("awards.quests")}>
      {g.quests.map((q) => (
        <li key={q.id} className="flex items-center gap-3 px-4 py-3">
          <QuestMark icon={q.icon} done={q.done} />
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-2">
              <span className={`truncate ${q.done ? "text-muted line-through" : "font-medium"}`}>{q.title}</span>
              <span className="num shrink-0 text-sm text-accent">{t("awards.plusXp", { xp: q.xp })}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex-1">
                <Bar
                  value={q.have / q.goal}
                  label={t("awards.progress", { name: q.title })}
                  colour={q.done ? "var(--color-good)" : undefined}
                />
              </div>
              <span className="num text-xs text-faint">
                {q.have}/{q.goal}
              </span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function LeagueCard({ g }: { g: Game }) {
  const l = g.league;
  const pct = l.promoteAt ? l.weekXp / l.promoteAt : 1;
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Icon name="medal" size={18} className="text-gold" />
          {t("awards.league", { league: LEAGUE_LABEL[l.league] })}
        </span>
        <span className="num text-sm text-muted">{t("awards.weekXp", { xp: l.weekXp })}</span>
      </div>
      <div className="mt-2">
        <Bar value={pct} label={t("awards.leagueProgress")} />
      </div>
      <p className="mt-1.5 text-xs text-faint">
        {l.promoteAt
          ? l.weekXp >= l.promoteAt
            ? t("awards.moveUp", { league: LEAGUE_LABEL[LEAGUES[l.index + 1]] })
            : t("awards.toMoveUp", { xp: l.promoteAt - l.weekXp, league: LEAGUE_LABEL[LEAGUES[l.index + 1]] })
          : t("awards.topLeague")}
        {l.demoteBelow > 0 && l.weekXp < l.demoteBelow ? ` ${t("awards.drop", { xp: l.demoteBelow })}` : ""}
      </p>
      <ol className="mt-3 flex gap-1" aria-label={t("awards.leagues")}>
        {LEAGUES.map((name, i) => (
          <li key={name} title={LEAGUE_LABEL[name]} className={`h-1.5 flex-1 rounded-full ${i <= l.index ? "bg-accent" : "bg-raised"}`}>
            <span className="sr-only">
              {LEAGUE_LABEL[name]}
              {i === l.index ? ` ${t("awards.you")}` : ""}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A level reward in words: "Chrome (Epic)" or "a bonus crate for your new title". */
export function rewardText(r: LevelReward): string {
  if (r.source === "crate") return t("awards.reward.crate");
  return t("awards.reward.item", { name: r.item.name, rarity: RARITY_LABEL[r.item.rarity] });
}

/** A frame's colours as a CSS gradient, for its swatch. */
const frameFill = (value: string) => {
  const stops = frameStops(value);
  return stops.length ? `linear-gradient(135deg, ${stops.join(", ")})` : undefined;
};

/** How a locked mastery item is earned, with how far along the lifter is. */
function masteryHint(name: string, rule: MasteryRule, counts: ReadonlyMap<string, number>): string {
  const [have] = masteryProgress(rule, counts);
  return "family" in rule
    ? t("mst.how.family", { name, sets: fmtNum(rule.sets), family: t(`mst.fam.${rule.family}`), have: fmtNum(have) })
    : t("mst.how.stars", { name, count: rule.lifts, stars: rule.stars, have });
}

/** One chip per locker item, and for a title that names a lift, one per lift with the stars it needs. */
function lockerChips(
  kind: Cosmetic["kind"],
  shown: readonly Cosmetic[],
  g: Game,
): { key: string; item: Cosmetic; label: string; value: string }[] {
  const out: { key: string; item: Cosmetic; label: string; value: string }[] = [];
  for (const c of shown) {
    if (c.kind !== kind) continue;
    const stars = LIFT_TITLES[c.id as TitleId];
    if (stars !== undefined && g.owned.has(c.id)) {
      for (const m of mastered(g.mastery).filter((x) => x.stars >= stars)) {
        const code = `${c.id}:${m.exerciseId}`;
        out.push({ key: code, item: c, label: titleLine(code), value: code });
      }
    } else out.push({ key: c.id, item: c, label: c.name, value: c.id });
  }
  return out;
}

function Locker({ g }: { g: Game }) {
  const { profile, setProfile } = useApp();
  const [hint, setHint] = useState<string | null>(null);
  const eq = profile.cosmetics ?? {};
  const equip = (c: Cosmetic, value: string) => {
    const next = { ...eq, [c.kind]: value };
    setProfile({
      cosmetics: next,
      ...(c.kind === "figure" && profile.delight?.skin !== "holo" ? { delight: { ...profile.delight, skin: "holo" } } : {}),
    });
    if (c.kind === "accent") applyAccent(c.value);
    // Equipping is felt: a tick, and the sound itself when it's a rest-timer sound.
    haptic("tick");
    if (c.kind === "sound") sound.preview(c.value as TimerSound);
    else sound.tick();
  };
  const groups: [Cosmetic["kind"], string, string][] = [
    ["accent", t("awards.locker.accent"), "accent-blue"],
    ["sound", t("awards.locker.sound"), "sound-classic"],
    ["plates", t("awards.locker.plates"), "plates-classic"],
    ["avatar", t("awards.locker.avatar"), ""],
    ["figure", t("mst.locker.figure"), "fig-holo"],
    ["frame", t("mst.locker.frame"), "frame-none"],
    ["title", t("mst.locker.title"), "title-none"],
  ];
  const now = useNow(3600_000);
  // A season's items show while that season can still be earned, or once owned (seasons.ts); seasons turned off hides the unowned ones.
  const shown = COSMETICS.filter((c) => !c.season || g.owned.has(c.id) || (seasonsOn(profile) && stillOpen(c.id, now)));
  const have = shown.filter((c) => g.owned.has(c.id)).length;
  return (
    <div className="space-y-4">
      <p className="num text-sm">
        <span className="font-semibold">{t("awards.locker.count", { have, total: shown.length })}</span>{" "}
        <span className="text-muted">· {t("awards.locker.howTo")}</span>
      </p>
      {groups.map(([kind, label, def]) => {
        const picked = shown.find((c) => c.id === hint && c.kind === kind);
        const viaSeason = picked?.season ? kitOfReward(picked.id) : null;
        const at = picked ? levelForItem(picked.id) : null;
        const viaBadge = picked ? badgeForItem(picked.id) : null;
        const viaMastery = picked ? masteryRuleFor(picked.id) : null;
        return (
          <div key={kind}>
            <p className="mb-2 text-sm text-muted">{label}</p>
            <div className="flex flex-wrap gap-2">
              {lockerChips(kind, shown, g).map(({ key, item: c, label: name, value }) => {
                const mine = g.owned.has(c.id);
                const on = (eq[kind] || def) === value;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={mine ? on : undefined}
                    aria-expanded={mine ? undefined : hint === c.id}
                    onClick={() => (mine ? equip(c, value) : setHint(hint === c.id ? null : c.id))}
                    className={`press flex items-center gap-2 rounded-full border px-3 py-2 text-sm ${on ? "border-accent bg-accent/15" : "border-line bg-surface"} ${mine ? "" : "text-muted"}`}
                  >
                    {(kind === "accent" || kind === "figure") && (
                      <span aria-hidden className={`h-4 w-4 rounded-full ${mine ? "" : "opacity-45"}`} style={{ background: c.value }} />
                    )}
                    {kind === "frame" && c.value && (
                      <span
                        aria-hidden
                        className={`grid h-4 w-4 rounded-[5px] p-[3px] ${mine ? "" : "opacity-45"}`}
                        style={{ background: frameFill(c.value) }}
                      >
                        <span className="rounded-[2px] bg-surface" />
                      </span>
                    )}
                    {kind === "avatar" && <Avatar name={c.name} avatar={c.id} size={24} dim={!mine} />}
                    {!mine && <Icon name="lock" size={14} />}
                    {!mine && <span className="sr-only">{t("awards.locker.locked")}</span>}
                    <span>{name}</span>
                    <span className="text-xs" style={{ color: RARITY_COLOUR[c.rarity] }}>
                      {RARITY_LABEL[c.rarity]}
                    </span>
                  </button>
                );
              })}
            </div>
            {kind === "title" && <p className="mt-2 text-xs text-faint">{t("mst.locker.titleNote")}</p>}
            <p aria-live="polite" className="text-sm text-muted">
              {picked && (
                <span className="mt-2 block">
                  {viaSeason
                    ? viaSeason.reward
                      ? t(viaSeason.reward.pro ? "ssn.howPro" : "ssn.how", { name: kitName(viaSeason.kit.id), tier: viaSeason.reward.tier })
                      : t("ssn.dropHint", { name: kitName(viaSeason.kit.id), n: Math.round(1 / DROP_ODDS) })
                    : viaBadge
                      ? t("awards.locker.badge", { name: picked.name, badge: achName(viaBadge.badge), tier: TIER_LABEL[viaBadge.tier] })
                      : viaMastery
                        ? masteryHint(picked.name, viaMastery, g.mastery)
                        : rarityOdds(picked.id) > 0
                          ? `${t("awards.locker.odds", { name: picked.name, n: Math.round(1 / rarityOdds(picked.id)) })}${at !== null ? ` ${t("awards.locker.atLevel", { level: at })}` : ""}`
                          : at !== null && t("awards.locker.levelOnly", { name: picked.name, level: at })}
                </span>
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/** Views always on the first row; categories sit behind Browse by. */
const VIEWS = ["next", "all", "earned"] as const;
type View = (typeof VIEWS)[number];
const CATEGORIES: readonly Category[] = ["consistency", "strength", "volume", "records", "explore", "smart", "secret"];
type Filter = View | Category;
const isCategory = (f: Filter): f is Category => (CATEGORIES as readonly string[]).includes(f);

/**
 * `#/achievements/<id>` (Today's "Almost there" row) scrolls to that badge and lights its row for a moment.
 * The screen opens fresh on All, so the badge is in the list.
 */
function useFocusBadge(): string | null {
  const { arg } = useRoute();
  const [faded, setFaded] = useState<string | null>(null);
  useEffect(() => {
    if (!arg) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById(`badge-${arg}`)?.scrollIntoView?.({ block: "center", behavior: calm() ? "auto" : "smooth" }),
    );
    const off = setTimeout(() => setFaded(arg), 2400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(off);
    };
  }, [arg]);
  return arg && faded !== arg ? arg : null;
}

const SEEN_BADGES = "badgeTiers";

/**
 * Badges whose tier was reached since Awards was last open on this device (seenSet.ts), and whether their rows are
 * still lit (the same two seconds as a linked badge). The first visit ever marks everything seen, with nothing new.
 */
function useNewBadges(list: readonly Achievement[]): { fresh: Set<string>; lit: boolean } {
  const [seen] = useState(() => seenSet(SEEN_BADGES));
  const fresh = useMemo(() => newBadgeIds(seen, list), [seen, list]);
  const [lit, setLit] = useState(true);
  useEffect(() => {
    rememberSet(SEEN_BADGES, [...(seenSet(SEEN_BADGES) ?? []), ...badgeTierKeys(list)]);
  }, [list]);
  useEffect(() => {
    const off = setTimeout(() => setLit(false), 2400);
    return () => clearTimeout(off);
  }, []);
  return { fresh, lit };
}

/** How many unearned badges Highlights shows after the earned ones. */
const CLOSEST = 6;

export function Achievements() {
  const g = useGame();
  const { arg } = useRoute();
  // Highlights (earned plus the closest few) keeps the screen short; a link to one badge opens on All so it's there.
  const [filter, setFilter] = useState<Filter>(arg ? "all" : "next");
  // Categories stay behind Browse by until the lifter opens them (or lands on a category).
  const [browseOpen, setBrowseOpen] = useState(false);
  const quests = useUnlocked("quests");
  const seasons = useUnlocked("seasons");
  const more = useUnlocked("more");
  const focus = useFocusBadge();
  const fresh = useNewBadges(g.achievements);
  const pickView = (v: View) => {
    setFilter(v);
    setBrowseOpen(false);
  };
  const pickCategory = (c: Category) => {
    setFilter(c);
    setBrowseOpen(true);
  };
  const list = g.achievements.filter((a) =>
    filter === "all" || filter === "next" ? true : filter === "earned" ? a.level > 0 : a.category === filter,
  );
  const hiddenLeft = filter === "next" ? 0 : list.filter((a) => a.hidden).length;
  const byProgress = [...list].sort((a, b) => Number(b.level > 0) - Number(a.level > 0) || b.progress - a.progress);
  const isNew = (a: Achievement) => fresh.fresh.has(a.id);
  const sorted =
    filter === "next"
      ? [
          ...byProgress.filter((a) => a.level > 0 && isNew(a)),
          ...byProgress.filter((a) => a.level > 0 && !isNew(a)),
          ...byProgress.filter((a) => a.level === 0 && !a.hidden).slice(0, CLOSEST),
        ]
      : byProgress;
  const { stats } = useApp();
  const ctx = useShareContext(g);
  const [sharing, setSharing] = useState<string | null>(null);
  const shared = g.achievements.find((a) => a.tier && sharing === `badge-${a.id}-${a.tier}`);
  const shareItems =
    sharing === "level" ? [levelShare(g, stats.sessions.length, ctx)] : shared?.tier ? [badgeShare(shared, shared.tier, ctx)] : [];
  const showBrowse = browseOpen || isCategory(filter);
  // XP earned since Awards was last open counts up (useCountUp.ts): the one number here a workout just moved.
  const xp = useCountUpFromSeen("xp", g.xp);
  return (
    // Desktop layout: the level card runs across, the rest flows into two columns (.desk-cols).
    <div className="desk-cols pb-2">
      {/* Peer tab: no Progress back link — the tab bar / sidebar is the way in and out (Friends pattern). */}
      <ScreenHeader className="desk-span" title={t("awards.title")} />
      <ShareSheet open={!!shareItems.length} onClose={() => setSharing(null)} items={shareItems} />
      <div className="card-tint desk-span mt-4 p-4" style={{ "--tint": HUE.violet } as CSSProperties}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold">
            {t("progress.level", { level: g.level.level })} · <span className="text-gradient">{g.level.title}</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="num text-sm text-muted">{t("progress.xp", { xp })}</span>
            <button
              type="button"
              onClick={() => {
                haptic("tick");
                setSharing("level");
              }}
              aria-label={t("card.shareLevel")}
              className="press -my-2 -mr-2 grid h-11 w-11 place-items-center rounded-xl text-muted hover:text-ink"
            >
              <Icon name="share" size={20} />
            </button>
          </span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-raised"
          role="progressbar"
          aria-label={t("awards.levelProgress")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(Math.min(1, g.level.into / g.level.span) * 100)}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-violet shadow-[0_0_12px_rgb(139_123_255/0.6)]"
            style={{ width: `${Math.min(100, (g.level.into / g.level.span) * 100)}%` }}
          />
        </div>
        {g.level.next && (
          <p className="num mt-1.5 text-xs text-faint">{t("progress.xpTo", { xp: g.level.span - g.level.into, next: g.level.next })}</p>
        )}
        {g.next && (
          <p className="num mt-1 text-xs text-muted">{t("awards.nextReward", { level: g.next.level, reward: rewardText(g.next) })}</p>
        )}
        <p className="num mt-3 text-sm">
          <span className="font-semibold">{fmtNum(g.badges.earned)}</span>{" "}
          <span className="text-muted">{t("awards.badgesOf", { total: g.badges.total })}</span>
        </p>
      </div>
      {/* Quests and the league, seasons and the locker, and the monthly challenge appear as a new lifter gets used to
          the app (unlocks.ts). */}
      {more && <MonthCard />}
      {seasons && <SeasonCard />}
      {quests && (
        <>
          <Section title={t("awards.weekQuests")}>
            <QuestsCard g={g} />
          </Section>
          <Section title={t("awards.leagueTitle")}>
            <LeagueCard g={g} />
          </Section>
        </>
      )}
      <Section title={t("awards.streakTitle")}>
        <StreakCard g={g} />
      </Section>
      <Section title={t("awards.badges")} info="badges">
        {/* Highlights / All / Earned first; categories behind Browse by so a phone isn't three rows of chips. */}
        <div className="-mx-1 mb-3 space-y-2 px-1 pb-1">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("awards.views")}>
            {VIEWS.map((f) => (
              <Chip key={f} active={filter === f} onClick={() => pickView(f)}>
                {f === "next" ? t("awards.highlights") : f === "all" ? t("awards.all") : t("awards.earned")}
              </Chip>
            ))}
            <Chip active={showBrowse} onClick={() => (showBrowse && !isCategory(filter) ? setBrowseOpen(false) : setBrowseOpen(true))}>
              {t("awards.browse")}
            </Chip>
          </div>
          {showBrowse && (
            <div className="flex flex-wrap gap-2" role="group" aria-label={t("awards.browse")}>
              {CATEGORIES.map((c) => (
                <Chip key={c} active={filter === c} onClick={() => pickCategory(c)}>
                  {CATEGORY_LABEL[c]}
                </Chip>
              ))}
            </div>
          )}
        </div>
        <ul className="card divide-y divide-line">
          {sorted
            .filter((a) => !a.hidden || filter === "secret")
            .map((a) => (
              <AchievementRow
                key={a.id}
                a={a}
                lit={focus === a.id || (fresh.lit && isNew(a))}
                fresh={isNew(a)}
                onShare={a.tier && !a.hidden ? () => setSharing(`badge-${a.id}-${a.tier}`) : undefined}
              />
            ))}
          {filter !== "secret" && hiddenLeft > 0 && (
            <li>
              <button
                type="button"
                onClick={() => pickCategory("secret")}
                className="press flex w-full items-center gap-3 px-4 py-3 text-left"
              >
                <Badge a={{ icon: "❔", tier: null, hidden: true, name: "" }} />
                <span>
                  <span className="block font-semibold">{t("awards.secretCount", { count: hiddenLeft })}</span>
                  <span className="text-sm text-muted">{t("awards.hidden")}</span>
                </span>
              </button>
            </li>
          )}
          {filter === "next" && (
            <li>
              <button
                type="button"
                onClick={() => pickView("all")}
                className="press flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left font-medium text-accent"
              >
                {t("awards.showAll", { total: g.badges.total })}
                <Icon name="chevronRight" size={16} />
              </button>
            </li>
          )}
          {!sorted.length && (
            <li>
              <EmptyState icon="medal" tint="var(--color-gold)" title={t("awards.noneTitle")} body={t("awards.noneBody")} />
            </li>
          )}
        </ul>
      </Section>
      <MasteryList />
      {seasons && (
        <Section title={t("awards.locker")} info="crate">
          <Locker g={g} />
        </Section>
      )}
    </div>
  );
}
