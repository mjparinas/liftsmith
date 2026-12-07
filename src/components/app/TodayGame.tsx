"use client";

import { LEAGUE_LABEL } from "@/lib/game";
import { gameChromeOn } from "@/lib/gameChrome";
import { num, t } from "@/lib/i18n";
import { kitName } from "@/lib/seasons";
import { useApp } from "@/lib/store";

import { Badge, Bar, QuestMark, TIER_COLOUR, useGame } from "./Achievements";
import { Icon } from "./icons";
import { go } from "./router";
import { seasonLine, SeasonMedal, useSeason } from "./Season";
import { useUnlocked } from "./useUnlocked";

// The game layer on Today: streak at risk, this week's quests and the closest badge. One glance, no taps
// needed. Tapping the card opens Awards; tapping the "Almost there" row opens Awards at that badge.
// Keep it simple (gameChrome.ts) leaves the weekly goal and streak lines and hides XP, quests, league, seasons
// and "Almost there".

/** The week's goal is met: a mint line with a tick, so the card says so instead of going quiet. */
function GoalMet({ done, goal }: { done: number; goal: number }) {
  return (
    <p className="mt-1 flex items-center gap-1.5 text-sm text-good" data-testid="today-goal-met">
      <Icon name="check" size={14} strokeWidth={2.6} className="shrink-0 text-mint" />
      {t("wdg.goalMet", { done, goal: Math.max(1, goal) })}
    </p>
  );
}

export function TodayGame() {
  const g = useGame();
  const profile = useApp((st) => st.profile);
  const chrome = gameChromeOn(profile);
  const s = g.streak;
  const near = g.nearest[0];
  const open = g.quests.filter((q) => !q.done);
  // One row for the training season (seasons.ts), only while one is near and seasons are on (Settings).
  const season = useSeason();
  // A new lifter sees only the weekly goal at first; XP and badges, quests and the season row appear with their
  // first, second and fifth workouts (unlocks.ts).
  const awards = useUnlocked("awards");
  const quests = useUnlocked("quests");
  const seasons = useUnlocked("seasons");
  if (!awards)
    return (
      <div className="card mt-4 p-4">
        <span className="font-semibold">{t("game.thisWeek")}</span>
        {s.needed === 0 ? (
          <GoalMet done={s.thisWeek} goal={profile.daysPerWeek} />
        ) : (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Icon name="target" size={14} className="shrink-0 text-ember" />
            {t("today.goalMore", { count: s.needed })}
          </p>
        )}
      </div>
    );
  // Keep it simple: weekly goal and streak only — XP, quests, league, seasons and badges wait on Awards.
  if (!chrome)
    return (
      <div className="card mt-4 p-4">
        <span className="font-semibold">{t("game.thisWeek")}</span>
        {s.atRisk && (
          <p
            className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-sm ${s.freezeReady || s.earnNext ? "bg-accent/10 text-accent" : "bg-warn/15 text-warn"}`}
          >
            <Icon name={s.freezeReady ? "snowflake" : "flame"} size={16} className="mt-0.5 shrink-0" />
            <span>
              {s.freezeReady
                ? t("game.freezeSaves", { count: s.weeks })
                : s.earnNext
                  ? t("ewb.next", { count: s.weeks })
                  : t("game.streakResets", { count: s.weeks })}
            </span>
          </p>
        )}
        {s.earnBack && s.needed > 0 && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-accent/10 px-3 py-2 text-sm text-accent">
            <Icon name="flame" size={16} className="mt-0.5 shrink-0" />
            <span>{t("ewb.offer", { count: s.needed, weeks: s.weeks })}</span>
          </p>
        )}
        {s.earnedNow && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-good/10 px-3 py-2 text-sm text-good">
            <Icon name="check" size={16} className="mt-0.5 shrink-0" />
            <span>{t("ewb.earned", { count: s.weeks })}</span>
          </p>
        )}
        {s.needed > 0 && !s.atRisk && !s.earnBack && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Icon name="target" size={14} className="shrink-0 text-ember" />
            {s.weeks > 0 ? t("today.goalMore", { count: s.needed }) : t("today.streakStart", { count: s.needed })}
          </p>
        )}
        {s.needed === 0 && !s.earnedNow && <GoalMet done={s.thisWeek} goal={profile.daysPerWeek} />}
      </div>
    );
  return (
    <div className="card mt-4 overflow-hidden">
      <button type="button" onClick={() => go("achievements")} className="press block w-full p-4 text-left">
        {s.atRisk && (
          <p
            className={`mb-3 flex items-start gap-2 rounded-xl px-3 py-2 text-sm ${s.freezeReady || s.earnNext ? "bg-accent/10 text-accent" : "bg-warn/15 text-warn"}`}
          >
            <Icon name={s.freezeReady ? "snowflake" : "flame"} size={16} className="mt-0.5 shrink-0" />
            <span>
              {s.freezeReady
                ? t("game.freezeSaves", { count: s.weeks })
                : s.earnNext
                  ? t("ewb.next", { count: s.weeks })
                  : t("game.streakResets", { count: s.weeks })}
            </span>
          </p>
        )}
        {/* Earn the week back (game.ts goalStreak): last week missed, one workout past the goal this week keeps the streak. */}
        {s.earnBack && s.needed > 0 && (
          <p className="mb-3 flex items-start gap-2 rounded-xl bg-accent/10 px-3 py-2 text-sm text-accent">
            <Icon name="flame" size={16} className="mt-0.5 shrink-0" />
            <span>{t("ewb.offer", { count: s.needed, weeks: s.weeks })}</span>
          </p>
        )}
        {s.earnedNow && (
          <p className="mb-3 flex items-start gap-2 rounded-xl bg-good/10 px-3 py-2 text-sm text-good">
            <Icon name="check" size={16} className="mt-0.5 shrink-0" />
            <span>{t("ewb.earned", { count: s.weeks })}</span>
          </p>
        )}
        <div className="flex items-baseline justify-between">
          <span className="font-semibold">{t("game.thisWeek")}</span>
          {quests ? (
            <span className="inline-flex items-center gap-1 text-sm text-muted">
              <Icon name="medal" size={14} className="text-gold" />
              {LEAGUE_LABEL[g.league.league]} · <span className="num">{num(g.league.weekXp)} XP</span>
            </span>
          ) : (
            <span className="num text-sm text-muted">{num(g.league.weekXp)} XP</span>
          )}
        </div>
        {/* How many more workouts start or keep the streak: here with the week's quests rather than as a chip on
            Today's header (UX audit, 2026-11-13). */}
        {s.needed > 0 && !s.atRisk && !s.earnBack && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Icon name="target" size={14} className="shrink-0 text-ember" />
            {s.weeks > 0 ? t("today.goalMore", { count: s.needed }) : t("today.streakStart", { count: s.needed })}
          </p>
        )}
        {s.needed === 0 && !s.earnedNow && <GoalMet done={s.thisWeek} goal={profile.daysPerWeek} />}
        {quests && (
          <ul className="mt-2 space-y-2">
            {(open.length ? open : g.quests).slice(0, 3).map((q) => (
              <li key={q.id} className="flex items-center gap-2 text-sm">
                <QuestMark icon={q.icon} done={q.done} size={24} />
                <span className={`min-w-0 flex-1 truncate ${q.done ? "text-muted line-through" : ""}`}>{q.title}</span>
                <span className="num w-10 text-right text-xs text-faint">
                  {q.have}/{q.goal}
                </span>
              </li>
            ))}
          </ul>
        )}
      </button>
      {season && seasons && (
        <button
          type="button"
          onClick={() => go("season")}
          className="press flex w-full items-center gap-3 border-t border-line px-4 py-3 text-left"
        >
          <SeasonMedal hue={season.kit.hue} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">
              <span className="font-medium">{kitName(season.kit.id)}</span> <span className="text-muted">{seasonLine(season)}</span>
            </p>
            {season.status !== "upcoming" && (
              <div className="mt-1">
                <Bar value={season.into / season.span} label={t("ssn.barLabel")} colour={season.kit.hue} />
              </div>
            )}
          </div>
        </button>
      )}
      {near?.next && (
        <button
          type="button"
          onClick={() => go("achievements", near.id)}
          className="press flex w-full items-center gap-3 border-t border-line px-4 py-3 text-left"
        >
          <Badge a={near} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">
              <span className="font-medium">{t("game.almost")}</span> <span className="text-muted">{near.next.detail}</span>
            </p>
            <div className="mt-1">
              <Bar value={near.progress} label={t("awards.progress", { name: near.name })} colour={TIER_COLOUR[near.next.tier]} />
            </div>
          </div>
        </button>
      )}
    </div>
  );
}
