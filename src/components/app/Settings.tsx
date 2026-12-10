"use client";

// Settings (restructured 2026-11-10, Melvin approved the audit): Liftsmith Pro first, then Account, then one
// row per group, each opening its own page (#/settings/<group>) with a line saying what's in it. Every
// setting lives in exactly one group. Old deep links still land: #/settings/saving opens Your data at
// Saving and backup, #/settings/themes and #/settings/accessibility open Look and feel at that section.
import { useEffect, useId, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { CARD_TITLE, SECTION_LABEL } from "@/components/titles";
import { cleanA11y, TEXT_SIZES, type Colours, type Contrast, type Hand, type TextSize } from "@/lib/a11y";
import { openAdmin } from "@/lib/adminLink";
import { analyticsOn, askFirstHere, installId, setAnalytics, track } from "@/lib/analytics";
import { crossFade } from "@/lib/appearance";
import { useAccount } from "@/lib/auth";
import { entActive, useBilling } from "@/lib/billing";
import { BRAND } from "@/lib/brand";
import { COMMIT, versionLabel } from "@/lib/build";
import { coachAvailable } from "@/lib/coachAi";
import { coachingNav } from "@/lib/coachMode";
import { communityOn } from "@/lib/community";
import { weekOf } from "@/lib/derive";
import { can } from "@/lib/entitlements";
import { saveFile, setsCsv, stamp } from "@/lib/exportData";
import type { Term } from "@/lib/glossary";
import { visitsOn } from "@/lib/gymVisits";
import { t, tFor } from "@/lib/i18n";
import { installInfo, type InstallInfo } from "@/lib/installInfo";
import { feel, isNative } from "@/lib/juice";
import { labOn, LABS, setLab, type LabFlag } from "@/lib/labs";
import { useDesktop } from "@/lib/layout";
import { canRateInSettings, openStoreListing } from "@/lib/rateApp";
import { BANDS } from "@/lib/recovery";
import { deleteEmail } from "@/lib/reminders";
import { screenshotsSupported } from "@/lib/screenshots";
import { searchSettings } from "@/lib/settingsIndex";
import { jumpTo, useSettingJump } from "@/lib/settingsJump";
import { SITE_URL } from "@/lib/site";
import { useApp } from "@/lib/store";
import { currentKg } from "@/lib/tdee";
import { isTeen } from "@/lib/teen";
import { useCoachNotes } from "@/lib/trainer";
import type { Experience, Goal, Variability } from "@/lib/types";
import { fmtBodyweight } from "@/lib/units";
import { anyLocked } from "@/lib/unlocks";
import { useNow } from "@/lib/useNow";

import { BodyStats } from "./BodyStats";
import { CalendarSettings } from "./CalendarSettings";
import { CoachAiSettingsPage } from "./CoachAiSettings";
import { CycleSettings } from "./CycleSettings";
import { DelightSettings } from "./DelightSettings";
import { HandsFree } from "./HandsFree";
import { Icon, type IconName } from "./icons";
import { ImportWorkouts } from "./ImportCsv";
import { LanguageChoices } from "./LanguagePicker";
import { LogoEgg } from "./LogoEgg";
import { MessageSettings } from "./MessageSettings";
import { PregnancySettings } from "./PregnancySettings";
import { programName } from "./Programs";
import { go, useRoute } from "./router";
import { SavingSettings } from "./Saving";
import { allSettings, openPlace, PLACE_TITLE, settingWords } from "./settingsPlace";
import { StretchSettings } from "./Stretch";
import { RestTimerSettings } from "./TrainingSettings";
import { Button, Chip, ProTag, ScreenHeader, Section, SwitchRow } from "./ui";
import { useUnlocked } from "./useUnlocked";
import { VersionRow } from "./WhatsNew";

const GROUPS = ["training", "workout", "reminders", "look", "body", "data"] as const;
type Group = (typeof GROUPS)[number];

// Every row on the Settings screen has its own icon, so none reads as a repeat of another.
const GROUP_ICON: Record<Group, IconName> = {
  training: "target",
  workout: "dumbbell",
  reminders: "clock",
  look: "moon",
  body: "heart",
  data: "layers",
};

/** Old deep links into the single long Settings screen, and the group (and section) they open now. */
const LEGACY: Record<string, [Group, string]> = {
  saving: ["data", "saving"],
  themes: ["look", "themes"],
  skins: ["look", "skins"],
  accessibility: ["look", "accessibility"],
  // Your stats (BodyStats.tsx): every screen that needs age, sex or height links here.
  stats: ["body", "stats"],
};

function Row<T extends string | number>({
  label,
  value,
  options,
  onPick,
  info,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onPick: (v: T) => void;
  info?: Term;
}) {
  return (
    <Section title={label} info={info}>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map(([v, l]) => (
          <Chip key={String(v)} active={v === value} onClick={() => onPick(v)}>
            {l}
          </Chip>
        ))}
      </div>
    </Section>
  );
}

/** A row that opens another page: a title, a line saying what's there, and a chevron. The whole row is the one button. */
function NavRow({ title, sub, icon, pro, onClick }: { title: string; sub?: string; icon?: IconName; pro?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="press card flex w-full items-center gap-3 px-4 py-3 text-left">
      {icon && (
        <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-raised text-accent">
          <Icon name={icon} size={20} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-semibold">
          {title}
          {pro && <ProTag />}
        </span>
        {sub && <span className="block text-sm text-muted">{sub}</span>}
      </span>
      <span aria-hidden className="text-faint">
        ›
      </span>
    </button>
  );
}

/** Liftsmith Pro, first on Settings and the one tinted card there (Melvin, 2026-11-10: "it should be at the very top"). */
function ProCard() {
  const { live, ent } = useBilling();
  const now = useNow(60_000);
  // Pro on the account (a web subscription, a store one from another phone, a lifetime code) counts here too.
  const viaAccount = useAccount((s) => !!s.account?.pro);
  const pro = !live || entActive(ent, now) || viaAccount;
  const status = !live
    ? t("pro.settings.unlocked")
    : entActive(ent, now)
      ? ent?.plan === "monthly"
        ? t("pro.status.monthly")
        : t("pro.status.yearly")
      : viaAccount
        ? t("pro.settings.account")
        : t("pro.settings.free");
  return (
    <section
      className="card card-tint mt-4 p-4"
      style={{ "--tint": "var(--color-violet)" } as React.CSSProperties}
      aria-labelledby="pro-card"
    >
      <h2 id="pro-card" className={CARD_TITLE}>
        {t("pro.settings")}
      </h2>
      <p className="mt-1 text-sm text-ink">{status}</p>
      {!pro && <p className="mt-1 text-sm text-muted">{t("settings.pro.lead")}</p>}
      <Button className="mt-3 w-full" icon="sparkle" onClick={() => go("pro", "settings")}>
        {pro && live ? t("settings.pro.manage") : t("pro.settings.see")}
      </Button>
    </section>
  );
}

/** Coaching: what it holds for this lifter, their coach's name or how many clients they coach. */
function CoachingRow() {
  const who = useCoachNotes((s) => s.who);
  const nav = coachingNav(who.role);
  const first = who.coaches[0];
  const sub = first
    ? t("trn.rowClient", { name: first.name || t("trn.noName") })
    : who.clients
      ? tFor(who.role === "coach", "trn.rowCoach", { count: who.clients })
      : t("trn.rowNote");
  return (
    <NavRow title={nav ? t(`trn.role.${nav.role}`) : t("trn.row")} sub={sub} icon={nav?.icon ?? "people"} onClick={() => go("trainer")} />
  );
}

/** Settings' second row: sign in to back up and sync, or who's signed in. */
/** Where the lifter's data lives: on the device only, or on the device and synced to their account. */
function StorageNote() {
  const signedIn = useAccount((s) => !!s.account);
  return (
    <p className="mt-3 text-center text-xs text-faint">
      {t(signedIn ? "settings.footer.synced" : "settings.footer.local", { brand: BRAND.name })}
    </p>
  );
}

function AccountRow() {
  const account = useAccount((s) => s.account);
  return (
    <div className="mt-3">
      <NavRow
        title={t("account.row")}
        sub={account ? (account.email ? t("account.row.in", { email: account.email }) : t("account.syncNow")) : t("account.row.out")}
        icon="lock"
        onClick={() => go("account")}
      />
    </div>
  );
}

/**
 * Search settings (Melvin, 2026-11-19; settingsIndex.ts): a box at the top of Settings. While it holds words the
 * page shows only the settings that match, each saying where it is; a pick opens that page with the setting in view.
 */
function SettingsSearch({ query, onQuery }: { query: string; onQuery: (q: string) => void }) {
  const id = useId();
  const hits = searchSettings(query, allSettings(), settingWords);
  return (
    <div className="mt-4">
      <label className="sr-only" htmlFor={`${id}-q`}>
        {t("settings.search")}
      </label>
      <input
        id={`${id}-q`}
        type="search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder={t("settings.search")}
        autoComplete="off"
        enterKeyHint="search"
        className="w-full rounded-xl border border-line bg-raised px-3 py-3 text-base outline-none focus:border-accent"
      />
      {query.trim() && (
        <div className="mt-3">
          <p className="sr-only" role="status">
            {hits.length ? t("settings.searchCount", { count: hits.length }) : t("settings.searchNone", { q: query.trim() })}
          </p>
          {hits.length ? (
            <ul className="space-y-2" aria-label={t("settings.search")}>
              {hits.map((h) => (
                <li key={h.key}>
                  <NavRow
                    title={t(h.key)}
                    sub={t(PLACE_TITLE[h.place])}
                    onClick={() => {
                      jumpTo(t(h.key));
                      onQuery("");
                      openPlace(h.place);
                    }}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-1 text-sm text-muted" aria-hidden>
              {t("settings.searchNone", { q: query.trim() })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function Settings() {
  const { arg } = useRoute();
  const [query, setQuery] = useState("");
  const legacy = arg ? LEGACY[arg] : undefined;
  const group: Group | null = legacy ? legacy[0] : (GROUPS as readonly string[]).includes(arg ?? "") ? (arg as Group) : null;
  const anchor = legacy?.[1];
  useEffect(() => {
    if (anchor) document.getElementById(anchor)?.scrollIntoView?.({ block: "start" });
  }, [anchor]);
  if (arg === "labs") return <LabsPage />;
  if (arg === "coach") return <CoachAiSettingsPage />;
  if (group) return <GroupPage group={group} />;
  return (
    <div className="pb-2">
      <ScreenHeader back={{ label: `‹ ${t("nav.back.today")}`, onClick: () => go("today") }} title={t("settings.title")} />
      <SettingsSearch query={query} onQuery={setQuery} />
      {query.trim() ? null : <SettingsMain />}
    </div>
  );
}

/** Settings' own list, under the search box. */
function SettingsMain() {
  const { profile } = useApp();
  const desktop = useDesktop();
  const inNav = useCoachNotes((s) => !!coachingNav(s.who.role));
  const more = useUnlocked("more");
  const staff = useAccount((s) => !!s.account?.staff);
  const coachOn = coachAvailable(
    profile,
    useAccount((s) => !!s.account),
  );
  const goal = t(`goal.${profile.goal}`);
  const program = programName(profile.planSource?.kind === "program" ? profile.planSource.id : undefined) ?? t("settings.adaptive");
  const sums: Record<Group, string> = {
    training: t("settings.g.training.sum", { program, goal, count: profile.daysPerWeek }),
    workout: t("settings.g.workout.sum"),
    reminders: t("settings.g.reminders.sum"),
    look: t("settings.g.look.sum"),
    body: t("settings.g.body.sum"),
    data: t("settings.g.data.sum"),
  };
  return (
    <>
      <ProCard />
      <AccountRow />
      <div className="mt-2">
        <NavRow title={t("gym.row")} sub={t("gym.rowNote")} icon="pin" onClick={() => go("gym")} />
      </div>
      <div className="mt-2">
        <NavRow title={t("conn.row")} sub={t("conn.rowNote")} icon="link" onClick={() => go("connections")} />
      </div>
      {/* Liftsmith coach (docs/decisions/liftsmith-coach.md): signed-in adults, from the start (the floating bubble waits
          for the first workout). */}
      {coachOn && (
        <div className="mt-2">
          <NavRow title={t("lsc.name")} sub={t("lsc.set.row")} icon="sparkle" onClick={() => go("settings", "coach")} />
        </div>
      )}
      {/* On desktop, a trainer, coach or physio has their item in the sidebar (App.tsx), so the row goes. */}
      {!(desktop && inNav) && (
        <div className="mt-2">
          <CoachingRow />
        </div>
      )}
      <ul className="mt-3 space-y-2">
        {GROUPS.map((g) => (
          <li key={g}>
            <NavRow title={t(`settings.g.${g}`)} sub={sums[g]} icon={GROUP_ICON[g]} onClick={() => go("settings", g)} />
          </li>
        ))}
      </ul>
      {/* Labs waits for a new lifter's eighth workout (unlocks.ts); while waiting, links to it still open. */}
      {more && (
        <div className="mt-2">
          <NavRow
            title={t("lab.row")}
            sub={t("lab.rowNote")}
            icon="lightbulb"
            pro={!can("labs")}
            onClick={() => (can("labs") ? go("settings", "labs") : go("pro", "labs"))}
          />
        </div>
      )}
      <Section title={t("settings.g.help")}>
        <div className="space-y-2">
          {communityOn() && <NavRow title={t("cmty.title")} sub={t("cmty.rowSub")} icon="chat" onClick={() => go("community")} />}
          <NavRow title={t("settings.feedback")} sub={t("settings.feedbackSub")} icon="mail" onClick={() => go("feedback")} />
          {/* User-initiated store listing (rateApp.ts); never the system prompt, and only when we have a URL. */}
          {canRateInSettings() && (
            <NavRow title={t("settings.rate")} sub={t("settings.rateSub")} icon="star" onClick={() => void openStoreListing()} />
          )}
          {/* Staff only (adminLink.ts): the admin panel in an in-app browser tab, which asks for its own sign-in. */}
          {staff && <NavRow title={t("settings.admin")} sub={t("settings.adminSub")} icon="server" onClick={() => void openAdmin()} />}
          {/* The version and What's new (WhatsNew.tsx, docs/decisions/whats-new.md). */}
          <VersionRow />
        </div>
      </Section>
      {/* The app logo; seven quick taps open the lifetime total in elephants (an easter egg, LogoEgg.tsx). */}
      <div className="mt-8 flex justify-center">
        <LogoEgg size={36} />
      </div>
      <StorageNote />
      <p className="mt-1 text-center text-xs">
        <a className="text-accent underline" href={`${SITE_URL}/terms/`} target="_blank" rel="noreferrer">
          {t("settings.terms")}
        </a>
      </p>
      <BuildLine />
    </>
  );
}

/**
 * Labs (Melvin, 2026-11-10): experimental features, each with its own switch (src/lib/labs.ts). Pro only:
 * the row on Settings opens Pro without it, and this page says so if reached another way.
 */
function LabsPage() {
  useSettingJump();
  const [, redraw] = useState(0);
  const pro = can("labs");
  const title = (f: LabFlag) => {
    const lab = LABS.find((l) => l.flag === f);
    return lab ? t(`lab.${lab.key}.title`) : "";
  };
  return (
    <div className="pb-24">
      <ScreenHeader back={{ label: t("settings.back"), onClick: () => go("settings") }} title={t("lab.title")} />
      <p className="mt-2 text-sm text-muted">{t("lab.intro")}</p>
      {!pro ? (
        <section className="card mt-4 p-4">
          <p className="text-sm">{t("lab.pro")}</p>
          <Button className="mt-3 w-full" icon="sparkle" onClick={() => go("pro", "labs")}>
            {t("pro.settings.see")}
          </Button>
        </section>
      ) : (
        LABS.filter((l) => (!l.needs || labOn(l.needs)) && (!l.native || isNative())).map((l) => (
          <SwitchRow
            key={l.flag}
            label={t(`lab.${l.key}.title`)}
            hint={
              <>
                {t(`lab.${l.key}.body`)}
                {l.needs && <span className="block">{t("lab.needs", { lab: title(l.needs) })}</span>}
              </>
            }
            on={labOn(l.flag)}
            onChange={(on) => {
              setLab(l.flag, on);
              redraw((n) => n + 1);
            }}
          />
        ))
      )}
    </div>
  );
}

/** One group's page: "‹ Settings", its title, and its settings. */
function GroupPage({ group }: { group: Group }) {
  useSettingJump();
  const body: Record<Group, ReactNode> = {
    training: <TrainingGroup />,
    workout: <WorkoutGroup />,
    reminders: <MessageSettings />,
    look: <LookGroup />,
    body: <BodyGroup />,
    data: <DataGroup />,
  };
  return (
    <div className="pb-2">
      <ScreenHeader back={{ label: t("settings.back"), onClick: () => go("settings") }} title={t(`settings.g.${group}`)} />
      {body[group]}
    </div>
  );
}

/** Training: what the plan is built for, when you train, injuries, and the rarer block options. */
function TrainingGroup() {
  const { profile, setProfile } = useApp();
  const desktop = useDesktop();
  // Adaptive workout options wait for a new lifter's eighth workout (unlocks.ts).
  const more = useUnlocked("more");
  return (
    <>
      {/* On desktop the sidebar has Programs (App.tsx), so the row is a phone thing. */}
      {!desktop && (
        <Section title={t("settings.program")}>
          <div className="space-y-3">
            <NavRow
              title={programName(profile.planSource?.kind === "program" ? profile.planSource.id : undefined) ?? t("settings.adaptive")}
              sub={t("settings.change")}
              icon="flag"
              onClick={() => go("programs")}
            />
            <NavRow title={t("opl.browse")} sub={t("opl.introShort")} icon="layers" onClick={() => go("plans")} />
          </div>
        </Section>
      )}
      {desktop && (
        <Section title={t("settings.program")}>
          <NavRow title={t("opl.browse")} sub={t("opl.introShort")} icon="layers" onClick={() => go("plans")} />
        </Section>
      )}
      <Row<Goal>
        label={t("settings.goal")}
        value={profile.goal}
        onPick={(goal) => setProfile({ goal })}
        options={[
          ["muscle", t("goal.muscle")],
          ["strength", t("goal.strength")],
          ["general", t("goal.general")],
        ]}
      />
      <Row<Experience>
        info="experience"
        label={t("settings.experience")}
        value={profile.experience}
        onPick={(experience) => setProfile({ experience })}
        options={[
          ["new", t("exp.new")],
          ["intermediate", t("exp.intermediate")],
          ["advanced", t("exp.advanced")],
        ]}
      />
      {more && <AdaptiveOptions />}
      <CalendarSettings />
      <div className="mt-6">
        <NavRow title={t("settings.injuries")} icon="heart" onClick={() => go("injuries")} />
      </div>
      <Section title={t("settings.more")}>
        <Row<number>
          info="deloadWeeks"
          label={t("settings.block")}
          value={profile.blockWeeks}
          onPick={(blockWeeks) => setProfile({ blockWeeks })}
          options={[3, 4, 5, 6].map((d) => [d, t("settings.weeks", { count: d })])}
        />
        <Section title={t("settings.trainingBlock")} info="blockWeek">
          <Button kind="ghost" className="w-full" onClick={() => setProfile({ blockStart: weekOf(Date.now()) })}>
            {t("settings.newBlock")}
          </Button>
        </Section>
      </Section>
      <Button kind="ghost" className="mt-6 w-full" onClick={() => go("setup")}>
        {t("settings.rerun")}
      </Button>
    </>
  );
}

/**
 * How the adaptive plan is built (Melvin, 2026-11-17: "options to tweak how adaptive workouts work"): automatic
 * supersets, keeping heavy lifts on their own, warm-up sets and exercise variety. Switches and chips only.
 * docs/decisions/adaptive-options.md.
 */
function AdaptiveOptions() {
  const { profile, setProfile } = useApp();
  const tp = profile.training ?? {};
  const put = (patch: Partial<NonNullable<typeof profile.training>>) => setProfile({ training: { ...profile.training, ...patch } });
  return (
    <Section title={t("train.adapt")}>
      <p className="mb-1 px-1 text-sm text-muted">{t("train.adaptNote")}</p>
      <SwitchRow
        info="superset"
        label={t("train.ss")}
        hint={t("train.ssHint")}
        on={!!tp.supersets}
        onChange={(v) => {
          put({ supersets: v || undefined });
          track("feature", { name: "autoSuperset", detail: v ? "on" : "off" });
        }}
      />
      {tp.supersets && (
        <SwitchRow
          label={t("train.bigAlone")}
          hint={t("train.bigAloneHint")}
          on={tp.bigAlone !== false}
          onChange={(v) => put({ bigAlone: v ? undefined : false })}
        />
      )}
      <SwitchRow
        label={t("train.warmups")}
        hint={t("train.warmupsHint")}
        on={tp.warmups !== false}
        onChange={(v) => put({ warmups: v ? undefined : false })}
      />
      <Row<Variability>
        info="variety"
        label={t("settings.variety")}
        value={profile.variability}
        onPick={(variability) => setProfile({ variability })}
        options={[
          ["consistent", t("variety.consistent")],
          ["balanced", t("variety.balanced")],
          ["variable", t("variety.variable")],
        ]}
      />
    </Section>
  );
}

/** Workout: what happens while you lift. One-handed controls first, then sounds, the rest timer and the extras between sets. */
function WorkoutGroup() {
  const { profile, setProfile } = useApp();
  const a = cleanA11y(profile.a11y);
  return (
    <>
      <div id="one-handed">
        <Row<Hand>
          label={t("a11y.hand")}
          value={a.hand}
          onPick={(hand) => setProfile({ a11y: { ...a, hand } })}
          options={[
            ["off", t("settings.off")],
            ["right", t("a11y.hand.right")],
            ["left", t("a11y.hand.left")],
          ]}
        />
        <p className="mt-2 px-1 text-xs text-faint">{t("a11y.hand.note")}</p>
      </div>
      <SwitchRow label={t("a11y.big")} hint={t("a11y.big.note")} on={a.big} onChange={(big) => setProfile({ a11y: { ...a, big } })} />
      <SwitchRow
        label={t("settings.sounds")}
        on={!!profile.restSounds}
        onChange={(v) => {
          feel.sound = v;
          setProfile({ restSounds: v });
        }}
      />
      <SwitchRow
        label={t("settings.vibration")}
        on={profile.haptics !== false}
        onChange={(v) => {
          feel.haptics = v;
          setProfile({ haptics: v });
        }}
      />
      <RestTimerSettings />
      <StretchSettings />
      <Section title={t("pol.hf.title")}>
        <HandsFree />
      </Section>
      <Section title={t("settings.duringRest")}>
        <DelightSettings part="workout" />
      </Section>
      <Section title={t("train.title")}>
        <NavRow title={t("settings.plan")} icon="list" onClick={() => go("training")} />
      </Section>
    </>
  );
}

/** Look and feel: appearance, earned themes and icons, the daily quote, language, and accessibility. */
function LookGroup() {
  const { profile, setProfile } = useApp();
  const workouts = useApp((s) => s.stats.sessions.length);
  const seasons = useUnlocked("seasons");
  // Show everything (unlocks.ts): only for a lifter who still has something waiting, or has it on.
  const reveal = profile.reveal;
  const showAll = !!reveal && (reveal.all || anyLocked(profile, workouts));
  return (
    <>
      <Row<"dark" | "light" | "system">
        label={t("settings.appearance")}
        value={profile.theme ?? "dark"}
        onPick={(theme) => crossFade(() => flushSync(() => setProfile({ theme })))}
        options={[
          ["dark", t("appearance.dark")],
          ["light", t("appearance.light")],
          ["system", t("appearance.system")],
        ]}
      />
      <DelightSettings part="look" />
      <SwitchRow label={t("settings.quote")} on={profile.quotes !== false} onChange={(v) => setProfile({ quotes: v })} />
      <SwitchRow
        label={t("settings.simple")}
        hint={t("settings.simple.note")}
        on={!!profile.delight?.simple}
        onChange={(simple) => setProfile({ delight: { ...profile.delight, simple } })}
      />
      {seasons && (
        <SwitchRow
          label={t("ssn.setting")}
          hint={profile.delight?.simple ? t("settings.simple.seasonsHint") : t("ssn.settingHint")}
          on={profile.delight?.seasons !== false}
          onChange={(v) => setProfile({ delight: { ...profile.delight, seasons: v } })}
        />
      )}
      {showAll && (
        <SwitchRow
          label={t("unl.all")}
          hint={t("unl.allHint")}
          on={!!reveal.all}
          onChange={(v) => setProfile({ reveal: { ...reveal, all: v } })}
        />
      )}
      <Section title={t("settings.language")}>
        <LanguageChoices label={t("settings.language")} />
      </Section>
      <AccessibilitySettings />
    </>
  );
}

/** The recovery bands and status colours as they look now, each with its name, so Colours and Contrast show what they change. */
function ColourSwatches() {
  const items: [string, string][] = [
    ...BANDS.map((b): [string, string] => [b.label, b.colour]),
    [t("dls.sw.good"), "var(--color-good)"],
    [t("dls.sw.warn"), "var(--color-warn)"],
    [t("dls.sw.bad"), "var(--color-bad)"],
  ];
  return (
    <ul aria-label={t("dls.sw.label")} className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 px-1" data-testid="colour-swatches">
      {items.map(([label, colour]) => (
        <li key={label} className="flex items-center gap-1.5 text-xs text-muted">
          <span aria-hidden className="h-3.5 w-3.5 rounded-full border border-line transition-colors" style={{ background: colour }} />
          {label}
        </li>
      ))}
    </ul>
  );
}

/** Look and feel › Accessibility: text size, colour-blind safe colours, contrast and Lean mode (a11y.ts). */
function AccessibilitySettings() {
  const { profile, setProfile } = useApp();
  const a = cleanA11y(profile.a11y);
  const set = (p: Partial<typeof a>) => setProfile({ a11y: { ...a, ...p } });
  return (
    <section id="accessibility" className="mt-6 scroll-mt-4">
      <h2 className={`mb-2 px-1 ${SECTION_LABEL}`}>{t("settings.accessibility")}</h2>
      <Row<TextSize>
        label={t("a11y.text")}
        value={a.text}
        onPick={(text) => set({ text })}
        options={TEXT_SIZES.map(([v]) => [v, t(`a11y.text.${v}`)])}
      />
      <p className="mt-2 px-1 text-xs text-faint">{t("a11y.text.note")}</p>
      <Row<Colours>
        label={t("a11y.colours")}
        value={a.colours}
        onPick={(colours) => set({ colours })}
        options={[
          ["standard", t("a11y.colours.standard")],
          ["cvd", t("a11y.colours.cvd")],
        ]}
      />
      <p className="mt-2 px-1 text-xs text-faint">{t("a11y.colours.note")}</p>
      <Row<Contrast>
        label={t("a11y.contrast")}
        value={a.contrast}
        onPick={(contrast) => set({ contrast })}
        options={[
          ["system", t("a11y.text.system")],
          ["standard", t("a11y.colours.standard")],
          ["more", t("a11y.contrast.more")],
        ]}
      />
      <p className="mt-2 px-1 text-xs text-faint">{t("a11y.contrast.note")}</p>
      <ColourSwatches />
      <SwitchRow label={t("settings.lean")} hint={t("settings.lean.note")} on={!!profile.lean} onChange={(lean) => setProfile({ lean })} />
      <SwitchRow
        label={t("settings.liteDemos")}
        hint={t("settings.liteDemos.note")}
        on={!!profile.liteDemos}
        onChange={(liteDemos) => setProfile({ liteDemos })}
      />
    </section>
  );
}

/**
 * Body and units: Your stats (sex, age, height: the one place every tool reads them from), units, the body
 * weight the plan uses (from the last weigh-in), and cycle-aware readiness.
 */
function BodyGroup() {
  const { events, profile, setProfile } = useApp();
  return (
    <>
      <BodyStats />
      <Section title={t("settings.units")}>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("settings.units")}>
          {(
            [
              ["kg", t("units.kg")],
              ["lb", t("units.lb")],
            ] as const
          ).map(([u, l]) => (
            <Chip key={u} active={profile.unit === u} onClick={() => setProfile({ unit: u })}>
              {l}
            </Chip>
          ))}
        </div>
        <p className="mt-2 text-xs text-faint">{t("settings.units.note")}</p>
      </Section>
      <Section title={t("settings.bodyweight.label")}>
        <NavRow
          title={fmtBodyweight(currentKg(events, profile), profile.unit)}
          sub={t("settings.bw.log")}
          icon="progress"
          onClick={() => go("stats", "bodyweight")}
        />
        <p className="mt-2 px-1 text-xs text-faint">{t("settings.bw.note")}</p>
      </Section>
      <CycleSettings />
      <PregnancySettings />
    </>
  );
}

/** Your data and privacy: saving and backup, the sets CSV, importing, usage stats, and erasing this device. */
function DataGroup() {
  const { profile, reset, events, setProfile } = useApp();
  const [confirm, setConfirm] = useState(false);
  const [stats, setStats] = useState(analyticsOn());
  return (
    <>
      <div id="saving" className="scroll-mt-4">
        <SavingSettings />
      </div>
      <Section title={t("settings.data")}>
        <Button
          kind="ghost"
          className="mb-3 w-full"
          onClick={() => void saveFile(`liftsmith-sets-${stamp()}.csv`, "text/csv", setsCsv(events, profile.unit))}
        >
          {t("settings.exportCsv")}
        </Button>
        <p className="mb-3 text-xs text-faint">{t("settings.data.note")}</p>
        <ImportWorkouts />
      </Section>
      <ScreenshotSetting />
      <Section title={t("settings.stats")}>
        <SwitchRow
          label={t("settings.stats.on")}
          on={stats}
          onChange={(v) => {
            setAnalytics(v);
            setStats(v);
          }}
          hint={
            <>
              {t("settings.stats.note")}{" "}
              <a className="underline" href={`${SITE_URL}/privacy/`} target="_blank" rel="noreferrer">
                {t("settings.privacy")}
              </a>
              {stats ? ` · ${t("settings.installId", { id: installId().slice(0, 8) })}` : ""}
            </>
          }
        />
      </Section>
      {!isTeen(profile) && (
        <Section title={t("settings.standards")}>
          <SwitchRow
            label={t("settings.standards.on")}
            on={profile.standards ?? !askFirstHere()}
            onChange={(v) => setProfile({ standards: v })}
            hint={
              <>
                {t("settings.standards.note")}{" "}
                <a className="underline" href={`${SITE_URL}/strength-standards/`} target="_blank" rel="noreferrer">
                  {t("settings.standards")}
                </a>
              </>
            }
          />
        </Section>
      )}
      {!isTeen(profile) && (
        <Section title={t("settings.gymStats")}>
          <SwitchRow
            label={t("settings.gymStats.on")}
            on={visitsOn(profile)}
            onChange={(v) => setProfile({ gymStats: v })}
            hint={t("settings.gymStats.note")}
          />
        </Section>
      )}
      <Section title={t("settings.erase")}>
        {confirm ? (
          <div className="space-y-2">
            <p className="text-sm text-muted">{t("settings.erase.warn")}</p>
            <Button
              kind="danger"
              className="w-full"
              onClick={() =>
                void deleteEmail().finally(() => {
                  void reset();
                })
              }
            >
              {t("settings.erase.confirm")}
            </Button>
            <Button kind="quiet" className="w-full" onClick={() => setConfirm(false)}>
              {t("settings.cancel")}
            </Button>
          </div>
        ) : (
          <Button kind="danger" className="w-full" onClick={() => setConfirm(true)}>
            {t("settings.erase")}
          </Button>
        )}
      </Section>
    </>
  );
}

/** The version and the commit this build was made from, so a release can be matched to its code (src/lib/build.ts). */
function BuildLine() {
  const [native, setNative] = useState<InstallInfo | null>(null);
  useEffect(() => {
    void installInfo().then(setNative);
  }, []);
  return (
    <p className="mt-1 text-center text-xs text-faint tabular-nums">
      {t("settings.build", { version: versionLabel(native), commit: COMMIT })}
    </p>
  );
}

/** Share cards on screenshots (StatsShare.tsx): only where the phone tells the app about screenshots. */
function ScreenshotSetting() {
  const { profile, setProfile } = useApp();
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    let live = true;
    void screenshotsSupported().then((s) => live && setSupported(s));
    return () => {
      live = false;
    };
  }, []);
  if (!supported) return null;
  return (
    <Section title={t("card.shot.settingTitle")}>
      <SwitchRow
        label={t("card.shot.setting")}
        hint={t("card.shot.settingNote")}
        on={profile.shotShare !== false}
        onChange={(v) => setProfile({ shotShare: v })}
      />
    </Section>
  );
}
