"use client";

import { useEffect, useMemo, useState } from "react";

import { track } from "@/lib/analytics";
import { can } from "@/lib/entitlements";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { t } from "@/lib/i18n";
import { haptic, sound } from "@/lib/juice";
import {
  canOpenPlan,
  cardTags,
  focusLabelKey,
  getOfficialPlan,
  PLAN_GOALS,
  PLAN_LEVELS,
  PLAN_TAG_FILTERS,
  rankOfficialPlans,
  toggleLikedPlan,
  type OfficialPlan,
  type PlanCardTag,
  type PlanFocus,
  type PlanGoal,
  type PlanKind,
  type PlanLevel,
  type PlanSort,
  type RankedPlan,
} from "@/lib/officialPlans";
import { fetchPlanStats, type PlanStat } from "@/lib/planStats";
import { useApp } from "@/lib/store";

import { Icon } from "./icons";
import { go } from "./router";
import { Button, Chip, EmptyState, InlineSwitch, ProTag, ScreenHeader, Sheet } from "./ui";

/** Days-per-week chips that cover most of the catalogue without drowning the row. */
const DAY_CHIPS = [1, 2, 3, 4, 5, 6] as const;

// Official Plans shelf (#/plans): ~200 first-party workouts and multi-week programs with search,
// tag filters, For you / Popular / New sort, likes that pin to the top, and free vs Pro.
// docs/decisions/official-plans.md

export function OfficialPlans({ arg }: { arg?: string }) {
  return arg ? <PlanDetail id={arg} /> : <PlanBrowse />;
}

const backPrograms = { label: t("prog.title"), onClick: () => go("programs") };

function ageYears(birthYear: number | undefined, now: number): number | undefined {
  if (!birthYear) return undefined;
  return new Date(now).getFullYear() - birthYear;
}

/** Save each plan day as a routine. Lives outside the component so Date.now / randomUUID stay off the render path. */
function savePlanDays(
  p: OfficialPlan,
  saveShared: (r: {
    id: string;
    name: string;
    items: { exerciseId: string; sets: number }[];
    createdAt: number;
    updatedAt: number;
  }) => void,
) {
  const at = Date.now();
  for (const d of p.days) {
    saveShared({
      id: crypto.randomUUID(),
      name: p.days.length === 1 ? p.title : `${p.title} · ${d.name}`,
      items: d.items.map((i) => ({ exerciseId: i.exerciseId, sets: i.sets })),
      createdAt: at,
      updatedAt: at,
    });
  }
}

function facts(p: OfficialPlan): string {
  const bits = [
    t(`cpg.goal.${p.goal}`),
    t(`cpg.level.${p.level}`),
    p.kind === "program" ? t("opl.weeks", { count: p.weeks }) : t("opl.workout"),
    t("opl.days", { count: p.daysPerWeek }),
    t("opl.minutes", { count: p.minutes }),
  ];
  return bits.join(" · ");
}

function TagRow({ tags }: { tags: PlanCardTag[] }) {
  if (!tags.length) return null;
  return (
    <span className="mt-2 flex flex-wrap gap-1" role="list" aria-label={t("opl.tags")}>
      {tags.map((tag) => (
        <span
          key={tag}
          role="listitem"
          className="rounded-full border border-line bg-raised px-2 py-0.5 text-[0.7rem] font-medium text-muted"
        >
          {t(focusLabelKey(tag))}
        </span>
      ))}
    </span>
  );
}

/** Show save counts once a few people have saved (same idea as library star thresholds). */
const SAVES_SHOWN = 3;

function PlanCard({
  p,
  onOpen,
  onToggleLike,
  saves,
}: {
  p: RankedPlan;
  onOpen: () => void;
  onToggleLike: () => void;
  saves?: number;
}) {
  const locked = !canOpenPlan(p);
  const tags = cardTags(p);
  return (
    <div className="card w-full p-4" data-testid="official-plan">
      <div className="flex items-start gap-2">
        <button type="button" onClick={onOpen} className="press min-w-0 flex-1 text-left">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold break-words">{p.title}</span>
            <span className="rounded-full bg-raised px-2 py-0.5 text-xs font-semibold text-muted">{t("opl.template")}</span>
            {p.liked && <span className="rounded-full bg-ember/15 px-2 py-0.5 text-xs font-semibold text-ember">{t("opl.liked")}</span>}
            {p.matchWhy && !p.liked && (
              <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">
                {t("opl.matches", { why: p.matchWhy })}
              </span>
            )}
            {locked ? (
              <ProTag />
            ) : p.tier === "free" ? (
              <span className="rounded-full bg-raised px-2 py-0.5 text-xs font-semibold text-muted">{t("opl.free")}</span>
            ) : null}
          </span>
          <span className="mt-0.5 block text-xs text-faint">{facts(p)}</span>
          {saves != null && saves >= SAVES_SHOWN && (
            <span className="mt-0.5 block text-xs text-faint">{t("opl.savesCount", { count: saves })}</span>
          )}
          <span className="mt-1.5 block text-sm text-muted">{p.about}</span>
          <TagRow tags={tags} />
        </button>
        <button
          type="button"
          className="press grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ember"
          aria-label={p.liked ? t("opl.unlikeAria", { title: p.title }) : t("opl.likeAria", { title: p.title })}
          aria-pressed={p.liked}
          onClick={() => {
            haptic("select");
            onToggleLike();
          }}
        >
          <Icon name="star" size={22} filled={p.liked} />
        </button>
      </div>
    </div>
  );
}

function PlanBrowse() {
  const { profile, gyms, setProfile } = useApp();
  const gym = gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0];
  const [text, setText] = useState("");
  const [focus, setFocus] = useState<PlanFocus | null>(null);
  const [goal, setGoal] = useState<PlanGoal | null>(null);
  const [level, setLevel] = useState<PlanLevel | null>(null);
  const [kind, setKind] = useState<PlanKind | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [fits, setFits] = useState(true);
  const [sort, setSort] = useState<PlanSort>("forYou");
  const [stats, setStats] = useState<Record<string, PlanStat>>({});
  // Clock once on mount so ranking age stays pure during render (react-hooks/purity).
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let alive = true;
    void fetchPlanStats().then((s) => {
      if (alive) setStats(s);
    });
    return () => {
      alive = false;
    };
  }, []);

  const list = useMemo(
    () =>
      rankOfficialPlans({
        q: text,
        goal,
        level,
        kind,
        days,
        focus,
        have: fits && gym ? gym.equipment : null,
        sort,
        liked: profile.likedPlans ?? [],
        experience: profile.experience,
        profileGoal: profile.goal,
        sex: profile.sex,
        age: ageYears(profile.birthYear, now),
        priorities: profile.training?.priorities,
        daysPerWeek: profile.daysPerWeek,
        minutes: profile.minutes,
      }),
    [text, goal, level, kind, days, focus, fits, gym, sort, profile, now],
  );

  const toggle = (id: string) => {
    setProfile({ likedPlans: toggleLikedPlan(profile, id) });
    track("feature", { name: "plan_like", detail: id });
  };

  return (
    <div className="pb-2">
      <ScreenHeader back={backPrograms} kicker={t("opl.kicker")} title={t("opl.title")} info="workoutTemplate" />
      <p className="mt-1 text-sm text-muted">{t("opl.intro")}</p>
      <div className="desk-col mt-4">
        <label className="sr-only" htmlFor="plans-search">
          {t("opl.search")}
        </label>
        <input
          id="plans-search"
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("opl.searchPlaceholder")}
          autoComplete="off"
          maxLength={80}
          className="w-full rounded-xl border border-line bg-raised px-3 py-3 text-base outline-none focus:border-accent"
        />
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t("opl.tags")}>
          <Chip active={!focus} onClick={() => setFocus(null)}>
            {t("opl.allTags")}
          </Chip>
          {PLAN_TAG_FILTERS.map((tag) => (
            <Chip key={tag} active={focus === tag} onClick={() => setFocus(focus === tag ? null : tag)}>
              {t(focusLabelKey(tag))}
            </Chip>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t("opl.goal")}>
          <Chip active={!goal} onClick={() => setGoal(null)}>
            {t("opl.allGoals")}
          </Chip>
          {PLAN_GOALS.map((g) => (
            <Chip key={g} active={goal === g} onClick={() => setGoal(goal === g ? null : g)}>
              {t(`cpg.goal.${g}`)}
            </Chip>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t("opl.level")}>
          <Chip active={!level} onClick={() => setLevel(null)}>
            {t("opl.allLevels")}
          </Chip>
          {PLAN_LEVELS.filter((l) => l !== "any").map((l) => (
            <Chip key={l} active={level === l} onClick={() => setLevel(level === l ? null : l)}>
              {t(`cpg.level.${l}`)}
            </Chip>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t("opl.kind")}>
          <Chip active={!kind} onClick={() => setKind(null)}>
            {t("opl.allKinds")}
          </Chip>
          <Chip active={kind === "workout"} onClick={() => setKind(kind === "workout" ? null : "workout")}>
            {t("opl.workout")}
          </Chip>
          <Chip active={kind === "program"} onClick={() => setKind(kind === "program" ? null : "program")}>
            {t("opl.program")}
          </Chip>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t("opl.daysFilter")}>
          <Chip active={days == null} onClick={() => setDays(null)}>
            {t("opl.anyDays")}
          </Chip>
          {DAY_CHIPS.map((d) => (
            <Chip key={d} active={days === d} onClick={() => setDays(days === d ? null : d)}>
              {t("opl.days", { count: d })}
            </Chip>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t("opl.sortBy")}>
          {(["forYou", "popular", "new"] as const).map((s) => (
            <Chip key={s} active={sort === s} onClick={() => setSort(s)}>
              {t(`opl.sort.${s}`)}
            </Chip>
          ))}
        </div>
        {gym && (
          <div className="card mt-3 p-3">
            <InlineSwitch label={t("opl.fitsGym")} hint={t("opl.fitsGymHint", { gym: gym.name })} on={fits} onChange={setFits} />
          </div>
        )}
      </div>
      {list.length === 0 ? (
        <EmptyState icon="search" title={t("opl.none")} body={t("opl.noneBody")} />
      ) : (
        <ul className="desk-cols mt-4 grid gap-3">
          {list.map((p) => (
            <li key={p.id}>
              <PlanCard
                p={p}
                onOpen={() => go("plans", p.id)}
                onToggleLike={() => toggle(p.id)}
                saves={stats[p.id]?.saves}
              />
            </li>
          ))}
        </ul>
      )}
      <div className="card mt-6 p-4">
        <p className="font-semibold">{t("opl.engineLink")}</p>
        <p className="mt-1 text-sm text-muted">{t("opl.engineLinkBody")}</p>
        <Button className="mt-3 w-full" kind="ghost" onClick={() => go("programs")}>
          {t("opl.engineLinkCta")}
        </Button>
      </div>
    </div>
  );
}

function PlanDetail({ id }: { id: string }) {
  const { profile, setProfile, saveShared } = useApp();
  const p = getOfficialPlan(id);
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [saves, setSaves] = useState<number | null>(null);
  const liked = !!profile.likedPlans?.includes(id);
  const back = { label: t("opl.title"), onClick: () => go("plans") };

  useEffect(() => {
    if (!getOfficialPlan(id)) return;
    track("feature", { name: "plan_open", detail: id });
    let alive = true;
    void fetchPlanStats().then((s) => {
      if (alive) setSaves(s[id]?.saves ?? 0);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  if (!p) {
    return (
      <div className="pb-2">
        <ScreenHeader back={back} title={t("opl.title")} />
        <EmptyState
          icon="layers"
          title={t("opl.gone")}
          body={t("opl.goneBody")}
          action={<Button onClick={() => go("plans")}>{t("opl.back")}</Button>}
        />
      </div>
    );
  }

  const allowed = canOpenPlan(p);
  const tags = cardTags(p, 6);
  const saveAll = () => {
    if (!allowed) return go("pro", "plans");
    savePlanDays(p, saveShared);
    sound.pop();
    haptic("success");
    setSaved(true);
    track("feature", { name: "plan_save", detail: p.id });
    setSaves((n) => (n == null ? 1 : n + 1));
  };

  return (
    <div className="pb-2">
      <ScreenHeader back={back} kicker={t("opl.kicker")} title={p.title} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-faint">{facts(p)}</span>
        {saves != null && saves >= SAVES_SHOWN && (
          <span className="text-xs text-faint">{t("opl.savesCount", { count: saves })}</span>
        )}
        {p.tier === "pro" && <ProTag />}
        <button
          type="button"
          className="press inline-flex items-center gap-1 rounded-full bg-raised px-3 py-1.5 text-xs font-semibold"
          aria-pressed={liked}
          onClick={() => {
            haptic("select");
            setProfile({ likedPlans: toggleLikedPlan(profile, id) });
          }}
        >
          <Icon name="star" size={14} filled={liked} className="text-ember" />
          {liked ? t("opl.unlike") : t("opl.like")}
        </button>
      </div>
      <p className="mt-3 text-sm text-muted">{p.about}</p>
      <TagRow tags={tags} />
      <p className="mt-2 text-sm text-muted">
        <span className="font-medium text-ink">{t("opl.forWhom")}: </span>
        {p.forWhom}
      </p>
      <ul className="mt-4 space-y-2">
        {p.days.map((d, i) => (
          <li key={`${d.name}-${i}`}>
            <button type="button" className="press card w-full p-4 text-left" onClick={() => setOpenDay(i)}>
              <span className="font-semibold">{t("opl.dayN", { n: i + 1, name: d.name })}</span>
              <span className="mt-0.5 block text-xs text-faint">
                {t("opl.exercises", { count: d.items.length })} · {d.items.reduce((n, x) => n + x.sets, 0)} sets
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Button className="mt-4 w-full" onClick={saveAll}>
        {!allowed ? t("opl.unlock") : saved ? t("opl.saved") : p.kind === "workout" ? t("opl.saveDay") : t("opl.saveAll")}
      </Button>
      {allowed && <p className="mt-2 text-center text-xs text-faint">{t("opl.saveHint")}</p>}
      {!allowed && !can("planLibrary") && <p className="mt-2 text-center text-xs text-faint">{t("opl.unlock")}</p>}
      <Sheet open={openDay !== null} onClose={() => setOpenDay(null)} title={openDay !== null ? p.days[openDay]!.name : ""}>
        {openDay !== null && (
          <ul className="space-y-2 text-sm">
            {p.days[openDay]!.items.map((item) => (
              <li key={item.exerciseId} className="flex justify-between gap-2">
                <span>{EXERCISE_BY_ID.get(item.exerciseId)?.name ?? item.exerciseId}</span>
                <span className="num text-muted">{item.sets}</span>
              </li>
            ))}
          </ul>
        )}
      </Sheet>
    </div>
  );
}
