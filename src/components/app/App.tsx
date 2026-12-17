"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { setFigureColour, setFigureSkin } from "@/components/demo/colours";
import { applyA11y, readPhoneTextScale, savedA11y } from "@/lib/a11y";
import { startAnalytics, track } from "@/lib/analytics";
import { applyAppearance, savedAppearance, useLight } from "@/lib/appearance";
import { startAppLinks } from "@/lib/appLinks";
import { startAppUpdates } from "@/lib/appUpdate";
import { readAccount, useAccount } from "@/lib/auth";
import { startBackButton } from "@/lib/back";
import { startBilling, useBilling, useProMember } from "@/lib/billing";
import { BRAND } from "@/lib/brand";
import { refreshCheckins, useCheckins } from "@/lib/buddy";
import { pendingCoach, savePendingCoach, startCoachInvite } from "@/lib/coachInvite";
import { coachingNav } from "@/lib/coachMode";
import { startConnections } from "@/lib/connections";
import { redeemSaved, sendClaim, startCreator, useCreator } from "@/lib/creator";
import { installDiag } from "@/lib/diag";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { flushFeedback } from "@/lib/feedback";
import { COSMETICS } from "@/lib/game";
import { refreshOutOfOrder } from "@/lib/gymExtrasApi";
import { flushVisits } from "@/lib/gymVisits";
import { readBodyStats } from "@/lib/health";
import { startHealthRefresh } from "@/lib/healthRefresh";
import { languagePending, readPhoneLanguage, setLanguage, subscribeLang, t } from "@/lib/i18n";
import { useIconBadge } from "@/lib/iconBadge";
import { catchInviteInAddress, startInvite } from "@/lib/invite";
import { applyAccent, feel, haptic, isNative, sound, type TimerSound } from "@/lib/juice";
import { applyLayout, useDesktop } from "@/lib/layout";
import { setLiteDemos } from "@/lib/liteDemos";
import { startLiveStandards } from "@/lib/liveStandards";
import { lockNativeZoom } from "@/lib/nativeZoom";
import { watchNet } from "@/lib/net";
import { useOneLiftQueue } from "@/lib/oneLiftQueue";
import { onPushTap, onPushWhileOpen } from "@/lib/push";
import { onReminderTap, provideNextPlan, refreshReminders, startDefaultEmail } from "@/lib/reminders";
import { startFlags } from "@/lib/remoteFlags";
import { startSeasons } from "@/lib/remoteSeasons";
import { keepStorage } from "@/lib/saving";
import { onSessionAction } from "@/lib/sessionNotify";
import { setCardFrame } from "@/lib/shareImage";
import { linkAction, runShortcut, type ShortcutAction } from "@/lib/shortcuts";
import { activeSkin } from "@/lib/skins";
import { refreshSocial, socialOn } from "@/lib/social";
import { startLive } from "@/lib/socialLive";
import { useApp } from "@/lib/store";
import { swOpenHash } from "@/lib/swOpen";
import { startSync, useSync } from "@/lib/sync";
import { activeTheme, applyTheme, unlockFrom } from "@/lib/themes";
import { coachWaiting, forgetNotes, refreshCoachNotes, useCoachNotes } from "@/lib/trainer";
import { useLang } from "@/lib/useLang";
import { useNow } from "@/lib/useNow";
import { TAP_SETTLE_MS, watchWorkout } from "@/lib/workoutWatch";
import type { MessageKey } from "@/locales/en";

import { Account } from "./Account";
import { Achievements, useGame } from "./Achievements";
import { AssistantConsent } from "./AssistantConsent";
import { ChatDock } from "./ChatDock";
import { CheckinToasts } from "./CheckinToasts";
import { CoachAiBubble } from "./CoachAiBubble";
import { CoachProgramScreen } from "./CoachProgram";
import { Community } from "./Community";
import { Connections } from "./Connections";
import { DeskKeys, DeskSearchButton } from "./DeskKeys";
import { Done } from "./Done";
import { ExerciseLibrary } from "./ExerciseLibrary";
import { ExercisePage } from "./ExercisePage";
import { Feedback } from "./Feedback";
import { ForgedScreen } from "./Forged";
import { ClubScreen, Friends, InviteScreen, PersonScreen, useFriendsWaiting } from "./Friends";
import { Gym } from "./Gym";
import { GymAdd } from "./GymAdd";
import { GymChain } from "./GymChain";
import { GymClaim } from "./GymClaim";
import { GymEdit } from "./GymEdit";
import { GymPlace } from "./GymPlace";
import { GymStaffJoin } from "./GymStaff";
import { useHomeWidget } from "./HomeWidget";
import { Icon, type IconName } from "./icons";
import { Injuries } from "./Injuries";
import { Library } from "./Library";
import { LogoEgg } from "./LogoEgg";
import { LogPast } from "./LogPast";
import { OfficialPlans } from "./OfficialPlans";
import { Onboarding } from "./Onboarding";
import { Photos } from "./Photos";
import { Pro } from "./Pro";
import { Programs } from "./Programs";
import { ProWelcome } from "./ProWelcome";
import { Recap } from "./Recap";
import { Recovery } from "./Recovery";
import { Remix } from "./Remix";
import { go, goBack, historyDepth, isRoute, parse, useRoute, type Route } from "./router";
import { ScreenBoundary } from "./ScreenBoundary";
import { SeasonScreen } from "./Season";
import { Settings } from "./Settings";
import { SharedGym } from "./SharedGym";
import { SharedRoutine } from "./SharedRoutine";
import { Stats } from "./Stats";
import { ScreenshotShare } from "./StatsShare";
import { StretchScreen } from "./Stretch";
import { SyncSpinner } from "./SyncSpinner";
import TeamSession from "./TeamSession";
import { ThirtyDayScreen } from "./ThirtyDay";
import { Toaster } from "./Toaster";
import { Today } from "./Today";
import { Tools } from "./Tools";
import { Trainer } from "./Trainer";
import { TrainingSettings } from "./TrainingSettings";
import { CountDot, TodaySkeleton } from "./ui";
import { UpdateToast } from "./UpdateToast";
import { useUnlocked } from "./useUnlocked";
import { useWatchCarry, useWatchWorkouts } from "./WatchCarry";
import { WhatsNewNote } from "./WhatsNew";
import { Workout } from "./Workout";
import { runWatchTap } from "./workout/watchAdjust";

const TABS: { route: Route; label: MessageKey; icon: IconName }[] = [
  { route: "today", label: "tab.today", icon: "today" },
  { route: "recovery", label: "tab.recovery", icon: "recovery" },
  { route: "stats", label: "tab.progress", icon: "progress" },
  { route: "friends", label: "tab.friends", icon: "people" },
  { route: "achievements", label: "tab.awards", icon: "trophy" },
];
// Friends took Gyms' place in the bar (2026-11-12, docs/decisions/friends.md): gyms are set up once and switched
// from Today's gym chip, so Gyms lives in Settings now. With the social flag off the bar has four tabs.

// Screens with a desktop layout of their own (two columns or more, docs/decisions/desktop-layout.md stage 3): they get
// the full width on the desktop layout. Every other screen keeps a comfortable single column.
const WIDE: ReadonlySet<Route> = new Set<Route>(["today", "recovery", "stats", "friends", "achievements", "exercise", "trainer", "season"]);

// Screens that hide the tab bar.
// The team session (TeamSession.tsx) is full screen too: the tablet is handed round a team, so no tab bar to wander off on.
const FULL_SCREEN: ReadonlySet<Route> = new Set<Route>(["workout", "done", "setup", "feedback", "pro", "teamsession"]);

export function App() {
  const ready = useApp((s) => s.ready);
  const init = useApp((s) => s.init);
  const profile = useApp((s) => s.profile);
  const stats = useApp((s) => s.stats);
  const gyms = useApp((s) => s.gyms);
  // The first screen waits for the lifter's language to load (one at a time, i18n.ts), so it never flashes English.
  // Later switches (Settings › Language) keep the screen and change its words when the language arrives.
  const langWaiting = useSyncExternalStore(subscribeLang, languagePending, () => false);

  const { route, arg } = useRoute();
  // The number on the app icon follows what's waiting in Friends and coaching (iconBadge.ts).
  useIconBadge();
  const desktop = useDesktop();
  useEffect(() => applyLayout(desktop), [desktop]);
  useEffect(() => setLiteDemos(!!profile.liteDemos), [profile.liteDemos]);
  // Earned theme (themes.ts). A seasonal theme falls back to Midnight when its month ends.
  const now = useNow(3600_000);
  // The achievements come from the shared game result (useGame), not a second count of their own.
  const played = useGame();
  const achieved = played.achievements;
  const unlockCtx = useMemo(() => unlockFrom(achieved, stats, now, played.owned), [achieved, stats, now, played.owned]);
  const theme = activeTheme(profile.delight?.theme, unlockCtx);
  const themeId = theme.id;
  // Colours, in order: Appearance (dark, light or match system), then the earned theme (only its
  // accent on a light screen), then an equipped cosmetic accent (game.ts COSMETICS), which wins.
  const appearance = profile.theme ?? "dark";
  const light = useLight(appearance);
  useEffect(() => {
    applyAppearance(appearance);
    applyTheme(theme, light);
    const accent = COSMETICS.find((c) => c.id === profile.cosmetics?.accent)?.value;
    if (accent) applyAccent(accent, light);
  }, [themeId, profile.cosmetics, appearance, light]); // eslint-disable-line react-hooks/exhaustive-deps
  // The figure colour and share card frame picked in the Locker (lift mastery, mastery.ts), and the lifter skin
  // picked in Settings › Look and feel (skins.ts), while they're still owned/unlocked.
  const figure = profile.cosmetics?.figure;
  const frame = profile.cosmetics?.frame;
  const skin = activeSkin(profile.delight?.skin, unlockCtx).id;
  const owned = played.owned;
  useEffect(() => {
    const pick = (id: string | undefined) => (id && owned.has(id) ? COSMETICS.find((c) => c.id === id)?.value : undefined);
    setFigureColour(pick(figure));
    setFigureSkin(skin);
    setCardFrame(pick(frame));
  }, [figure, skin, frame, owned]);
  // Language (i18n.ts): the phone's language, read again on return in case it changed, or the
  // one picked in Settings. useLang re-renders the whole app when it changes.
  useLang();
  const language = profile.language;
  useEffect(() => {
    setLanguage(language);
    const reread = () => document.visibilityState === "visible" && void readPhoneLanguage();
    reread();
    document.addEventListener("visibilitychange", reread);
    return () => document.removeEventListener("visibilitychange", reread);
  }, [language]);
  // Today's plan words its notes and labels when it's built, so a new language rebuilds it.
  useEffect(() => subscribeLang(() => useApp.getState().replan()), []);
  // Accessibility (a11y.ts): text size, colour-blind safe colours, contrast. The phone's own text
  // size is read again when the app comes back, in case it was changed in the phone's settings.
  const a11y = profile.a11y;
  useEffect(() => {
    applyA11y(a11y);
    const reread = () => {
      if (document.visibilityState === "visible") void readPhoneTextScale().then(() => applyA11y(a11y));
    };
    reread();
    document.addEventListener("visibilitychange", reread);
    return () => document.removeEventListener("visibilitychange", reread);
  }, [a11y]);
  // The Android and iOS apps don't pinch or double-tap zoom; the website keeps zoom (nativeZoom.ts).
  useEffect(() => void lockNativeZoom(), []);
  useEffect(() => {
    // Android's back button: close a sheet, else the previous screen, and leave the app only from Today (back.ts).
    let stop = () => {};
    let gone = false;
    void startBackButton({ depth: historyDepth, atRoot: () => parse(location.hash).route === "today", back: goBack }).then((s) =>
      gone ? s() : (stop = s),
    );
    return () => {
      gone = true;
      stop();
    };
  }, []);
  useEffect(() => {
    // iOS WebKit only shows :active (the instant pressed state) when a touch listener exists.
    const noop = () => {};
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);
  // Whether the server can be reached, for Friends' offline note (net.ts).
  useEffect(() => watchNet(), []);
  // A newer version in Play or the App Store, asked in the background shortly after start (appUpdate.ts).
  useEffect(() => {
    return ready ? startAppUpdates() : undefined;
  }, [ready]);
  useEffect(() => {
    applyAppearance(savedAppearance());
    applyA11y(savedA11y());
    installDiag();
    startAnalytics();
    // Feature flags from the server (remoteFlags.ts); the last answer stays for offline use.
    startFlags();
    // Live medians for Forge Score (liveStandards.ts). The last snapshot stays for offline use.
    startLiveStandards();
    // The season schedule (remoteSeasons.ts). A change redraws the game parts, which are worked out per event list.
    startSeasons(() => useApp.setState((s) => ({ events: [...s.events] })));
    // Feedback written offline goes out as soon as there's a connection.
    void flushFeedback();
    // A creator code from a link or the Play install referrer (creator.ts); one saved offline is checked when online.
    void startCreator();
    // An invite that came through the Play install referrer, or in the address (?invite=, a link a friend shared),
    // waits for Friends (invite.ts).
    catchInviteInAddress();
    void startInvite();
    // A coach's invite (#/trainer/<code>, or the Play install referrer) waits for setup's coach path (coachInvite.ts).
    void startCoachInvite();
    const online = () => {
      void flushFeedback();
      if (useCreator.getState().claim?.status === "pending") void sendClaim();
    };
    window.addEventListener("online", online);
    void init();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") void navigator.serviceWorker.register("/sw.js");
    return () => window.removeEventListener("online", online);
  }, [init]);
  // Store billing (billing.ts): the Pro entitlement re-renders the app, and keeps the plan source in step
  // (free lifters follow the free classic 5x5; Pro brings their own plan back).
  const billing = useBilling();
  useEffect(() => {
    if (ready) void startBilling();
  }, [ready]);
  // In a browser, keep asking it not to clear this site's storage (saving.ts); an account backs it up too (sync.ts).
  useEffect(() => {
    if (ready && profile.onboarded) void keepStorage();
  }, [ready, profile.onboarded]);
  // Health Connect / Apple Health: read on open (store.ts) and again on return to the app, at most every 15
  // minutes (healthRefresh.ts), so an app left in memory overnight still sees last night's sleep and HRV.
  useEffect(() => {
    if (!ready) return;
    return startHealthRefresh(() => useApp.getState());
  }, [ready]);
  // Gym visits a workout left waiting for reception (gymVisits.ts): sent on open and when back online.
  useEffect(() => {
    if (!ready) return;
    void flushVisits();
    const online = () => void flushVisits();
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, [ready]);
  // Sync with the lifter's account, when signed in (sync.ts): on open, on return, when online, after changes.
  const signedIn = useAccount((s) => !!s.account);
  useEffect(() => {
    if (!ready || !signedIn) return;
    return startSync();
  }, [ready, signedIn]);
  // A lifetime code typed while signed out is redeemed once the lifter signs in (creator.ts).
  useEffect(() => {
    if (ready && signedIn) void redeemSaved();
  }, [ready, signedIn]);
  // Strava, Garmin Connect, Oura, WHOOP, Withings, Polar and Concept2 (Connected apps): status, readings in and workouts out, while signed in.
  useEffect(() => {
    if (!ready || !signedIn) return;
    return startConnections();
  }, [ready, signedIn]);
  const accountPro = useAccount((s) => !!s.account?.pro);
  useEffect(() => {
    if (ready && profile.onboarded) useApp.getState().applyAccess();
  }, [ready, profile.onboarded, billing.live, billing.ent, accountPro]);
  // A month with Pro is logged once (store.notePro), for the Pro achievement and its rewards, which stay earned.
  const member = useProMember();
  useEffect(() => {
    if (ready && profile.onboarded && member) useApp.getState().notePro();
  }, [ready, profile.onboarded, member]);
  // Sounds, haptics, Lean mode and equipped cosmetics (accent colour, rest timer sound) apply app-wide
  // (juice.ts reads `feel`).
  useEffect(() => {
    feel.sound = profile.restSounds;
    feel.haptics = profile.haptics !== false;
    feel.calm = !!profile.lean;
    document.documentElement.classList.toggle("calm", !!profile.lean);
    const pick = (id?: string) => COSMETICS.find((c) => c.id === id);
    sound.theme = (pick(profile.cosmetics?.sound)?.value ?? "classic") as TimerSound;
  }, [profile.restSounds, profile.haptics, profile.lean, profile.cosmetics]);
  // Which screens get used (the route name only, nothing on it).
  useEffect(() => {
    if (ready) track("screen_view", { screen: profile.onboarded ? route : "onboarding" });
  }, [ready, route, profile.onboarded]);
  // A workout left running ends itself a few hours after the last set: one timer for that moment (moved
  // each time the lifter does something), checked again on return. No minute-by-minute polling, so a
  // phone with a forgotten workout isn't woken every minute (docs/decisions/battery.md).
  useEffect(() => {
    if (!ready) return;
    // In the phone apps, taps kept on the lock screen or a watch arrive just after opening: they're logged before
    // a stale workout is ended (TAP_SETTLE_MS).
    return watchWorkout(
      useApp,
      () => {
        if (location.hash.startsWith("#/workout")) go("today");
      },
      isNative() ? TAP_SETTLE_MS : 0,
    );
  }, [ready]);
  // Gym by location: once on open and each time the app comes back to the foreground (never on a timer).
  useEffect(() => {
    if (!ready) return;
    const pick = () => {
      if (document.visibilityState === "visible") void useApp.getState().pickGymByLocation();
    };
    pick();
    document.addEventListener("visibilitychange", pick);
    return () => document.removeEventListener("visibilitychange", pick);
  }, [ready]);
  // Notification buttons, voice and system shortcuts (Siri, App Actions, Quick Settings tile, launcher
  // and web manifest shortcuts). Registered once the store is ready, so a cold start's action waits for it.
  useEffect(() => {
    if (!ready) return;
    const run = (a: ShortcutAction, at?: number) => {
      const to = runShortcut(a, at);
      if (to === "recovery") go("recovery", "muscles");
      else if (!isRoute(location.hash, to)) go(to);
    };
    const fromLink = linkAction(location.search);
    const fromHash = location.hash === "#/coach" || location.hash.startsWith("#/coach?");
    if (fromLink || fromHash) {
      // Keep Next.js's own history state, or its router puts the old URL back.
      history.replaceState(history.state, "", location.pathname + (fromHash ? "#/today" : location.hash));
      sessionStorage.setItem("ls.resumed", "1");
      run(fromLink ?? "coach");
    }
    return onSessionAction((a, at, data) => {
      // The watches' weight, reps and "How did it feel?" (workout/watchAdjust.ts); everything else is a shortcut.
      if (runWatchTap(a, at, data)) {
        // Start timer from a watch opens the workout too, so its clock counts and logs the hold when it runs out.
        if ((a === "log" || a === "timer") && !isRoute(location.hash, "workout")) go("workout");
        return;
      }
      if (a !== "adjust" && a !== "rate" && a !== "timer") run(a, at);
    });
  }, [ready]);
  // Android App Links (appLinks.ts): a tapped link to the app on our domain opens its screen here. Waits
  // for the store, like shortcuts, so a cold start's link lands after loading.
  useEffect(() => {
    if (!ready) return;
    let stop = () => {};
    let gone = false;
    void startAppLinks((hash) => {
      // Same as in-app nav: go() stamps history so Back matches (don't set location.hash alone).
      const { route, arg } = parse(hash);
      go(route, arg);
    }).then((s) => (gone ? s() : (stop = s)));
    return () => {
      gone = true;
      stop();
    };
  }, [ready]);
  // In a browser, a tap on the workout notification with the app already open: the service worker brings this window
  // to the front and names the screen (public/sw.js), which opens here like an App Link, without loading the page again.
  useEffect(() => {
    if (!ready || !("serviceWorker" in navigator)) return;
    const sw = navigator.serviceWorker;
    const on = (e: MessageEvent) => {
      const hash = swOpenHash(e.data, location.origin);
      if (!hash || location.hash === hash) return;
      const { route, arg } = parse(hash);
      go(route, arg);
    };
    sw.addEventListener("message", on);
    return () => sw.removeEventListener("message", on);
  }, [ready]);
  // Reminders: rescheduled from the latest data on open, on return to the foreground, and whenever
  // the workouts or the profile change (reminders.ts). A tap on one opens the screen it points to.
  useEffect(() => {
    if (!ready) return;
    // Today's plan, named in the app's language, for the welcome and first-workout emails (reminders.ts).
    provideNextPlan(() => {
      const p = useApp.getState().preview;
      return p
        ? {
            names: p.items.map((i) => EXERCISE_BY_ID.get(i.exerciseId)?.name ?? "").filter(Boolean),
            minutes: p.estMinutes,
            items: p.items.map((i) => ({ exerciseId: i.exerciseId, sets: i.sets })),
          }
        : null;
    });
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      // Email is on by default for signed-in adults once this device has synced (reminders.ts autoEmailPrefs).
      const { profile: now, setProfile } = useApp.getState();
      if (startDefaultEmail(now, !!useSync.lastSync(), (messages) => setProfile({ messages }))) return; // the change refreshes
      refreshReminders(
        () => useApp.getState(),
        (status, address) => {
          const { profile: p, setProfile } = useApp.getState();
          if (p.messages?.email) setProfile({ messages: { ...p.messages, email: { ...p.messages.email, status, address } } });
        },
      );
    };
    refresh();
    const unsub = useApp.subscribe((s, prev) => {
      if (s.events !== prev.events || s.profile !== prev.profile) refresh();
    });
    document.addEventListener("visibilitychange", refresh);
    const offTap = onReminderTap((r, oneLift) => {
      // Just 1 lift on the notification: Today starts it once the plan is ready (oneLiftQueue.ts).
      if (oneLift) useOneLiftQueue.getState().queue();
      const dest = parse(`#/${r}`);
      go(oneLift ? "today" : dest.route, oneLift ? undefined : dest.arg);
    });
    // Friends pushes carry the whole hash (#/friends, #/routine/<code>).
    const offPush = onPushTap((h) => {
      const r = parse(h);
      go(r.route, r.arg);
    });
    const offOpen = onPushWhileOpen(() => void refreshSocial());
    // Training now (Friends): the workout in progress, for mutual friends, while the lifter has it on.
    const offLive = startLive();
    return () => {
      offLive();
      unsub();
      offTap();
      offPush();
      offOpen();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [ready]);
  // TDEE tracking (tdee.ts): height (and on iOS sex and birth year) from health data on open (weigh-ins and body fat come
  // in through the store's importHealthBody), then
  // a snapshot whenever weight, age, height or training days change. Debounced, so typing a weight in
  // Settings records the final value, not every keystroke.
  useEffect(() => {
    if (!ready) return;
    void readBodyStats().then((r) => useApp.getState().applyHealthBody(r));
    let t: ReturnType<typeof setTimeout> | undefined;
    const unsub = useApp.subscribe((s, prev) => {
      if (s.events === prev.events && s.profile === prev.profile) return;
      clearTimeout(t);
      t = setTimeout(() => useApp.getState().refreshTdee(), 2000);
    });
    return () => {
      unsub();
      clearTimeout(t);
    };
  }, [ready]);
  useEffect(() => {
    if (ready && useApp.getState().active && route === "today" && sessionStorage.getItem("ls.resumed") !== "1") {
      sessionStorage.setItem("ls.resumed", "1");
      go("workout");
    }
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Notes from the lifter's coaches for Today (trainer.ts): on open and on return to the app, at most every 15 minutes;
  // signing out forgets them. A coach's invite still waiting once the app is set up (an account that was already set
  // up signed in on the welcome screen) opens Coaching with the code filled in.
  useEffect(() => {
    if (!ready || !profile.onboarded) return;
    // Signed out, the code keeps waiting (Coaching asks to sign in and keeps it), and comes back once signed in below:
    // a code used to be forgotten on the way through making an account (Melvin, 2026-11-13).
    const code = pendingCoach();
    if (code) {
      if (readAccount()) savePendingCoach("");
      if (!isRoute(location.hash, "trainer")) go("trainer", code);
    }
    const look = () => {
      if (document.visibilityState === "visible") {
        void refreshCoachNotes();
        void refreshCheckins();
      }
    };
    look();
    document.addEventListener("visibilitychange", look);
    const off = useAccount.subscribe((now, before) => {
      if (before.account && !now.account) {
        forgetNotes();
        useCheckins.setState({ checkins: [] });
      }
      if (now.account && !before.account) {
        void refreshCoachNotes(Date.now(), true);
        void refreshCheckins(Date.now(), true);
        // Signed in (or just made an account) with a coach's code waiting: back to Coaching with it filled in.
        const waiting = pendingCoach();
        if (waiting) {
          savePendingCoach("");
          go("trainer", waiting);
        }
      }
    });
    return () => {
      document.removeEventListener("visibilitychange", look);
      off();
    };
  }, [ready, profile.onboarded]);

  // Equipment reported out of order at the lifter's real gym (gymExtrasApi.ts): on open, on return to the app and when
  // the gym changes, at most every 30 minutes per gym; Today's plan is rebuilt when the list changed.
  const placeId = ready && profile.onboarded ? (gyms.find((g) => g.id === profile.activeGymId) ?? gyms[0])?.placeId : undefined;
  useEffect(() => {
    if (!placeId) return;
    const look = () => {
      if (document.visibilityState === "visible") void refreshOutOfOrder(placeId).then((changed) => changed && useApp.getState().replan());
    };
    look();
    document.addEventListener("visibilitychange", look);
    return () => document.removeEventListener("visibilitychange", look);
  }, [placeId]);

  if (!ready || langWaiting) return <TodaySkeleton />;
  // An AI assistant's sign-in lands here from the browser, often one that has never run the app: the lifter signs in
  // to their account on this screen, without setting up the app first (docs/decisions/ai-assistant.md).
  if (!profile.onboarded && route === "assistant")
    return (
      <main className="aurora safe-top mx-auto max-w-lg px-5 pb-10">
        <AssistantConsent id={arg} />
        <Toaster />
      </main>
    );
  if (!profile.onboarded) return <Onboarding />;

  const screen = renderScreen(route, arg);
  const showNav = !FULL_SCREEN.has(route);
  // Desktop layout (layout.ts): a sidebar instead of the tab bar and a wider page. Full-screen screens (the
  // workout among them) stay a focused, phone-width panel in the middle of the window, with no sidebar.
  const sidebar = desktop && showNav;
  // The thank-you after buying Pro sits over every screen, setup included (a purchase moves on at once).
  if (route === "setup")
    return (
      <>
        <BackgroundSync />
        <StatusScrim />
        {screen}
        <ProWelcome />
        <Toaster />
      </>
    );
  return (
    <>
      <BackgroundSync />
      <StatusScrim />
      {/* Background sync's small ring; never during a workout (docs/decisions/background-sync.md). */}
      <SyncSpinner hidden={route === "workout"} />
      <div className={sidebar ? "pl-60" : undefined}>
        <main
          key={route}
          className={`aurora safe-top animate-fade mx-auto px-5 ${sidebar ? `side-page ${WIDE.has(route) ? "max-w-6xl" : "max-w-3xl"} px-10 pt-8` : route === "teamsession" ? "max-w-3xl" : "max-w-lg"} ${showNav ? "clear-nav" : ""}`}
        >
          {/* Friends' check-ins stay at the top of every screen but the workout until closed (Check in, 2026-11-14).
              In the page rather than over it, so they never cover a screen's own header. */}
          <CheckinToasts hidden={route === "workout"} />
          {/* A newer version in the store (appUpdate.ts): same place, never during a workout. */}
          <UpdateToast hidden={route === "workout"} />
          {/* Once after an update, on Today only: what's new (WhatsNew.tsx, docs/decisions/whats-new.md). */}
          {route === "today" && <WhatsNewNote />}
          <ScreenBoundary>{screen}</ScreenBoundary>
        </main>
      </div>
      <ProWelcome />
      {/* Share cards when the lifter takes a screenshot (phones only; StatsShare.tsx, docs/decisions/sharing.md). */}
      <ScreenshotShare route={route} />
      {sidebar ? <Sidebar route={route} /> : showNav && <TabBar route={route} />}
      {/* Coach chat's dock, bottom right on the desktop layout (ChatDock.tsx); not over a workout or Coaching's own chat. */}
      {sidebar && <ChatDock hidden={route === "trainer" && (arg === "messages" || !!arg?.startsWith("m."))} />}
      {/* Liftsmith coach on phones and tablets: a kettlebell chip / Today header entry that opens the chat (CoachAiBubble.tsx); not on
          the stretch player, the Forged year story, or Coaching's own chat. On desktop it is a window in the dock above. */}
      {((!sidebar && showNav && route !== "stretch" && route !== "forged" && !(route === "trainer" && !!arg?.startsWith("m."))) ||
        route === "workout") && <CoachAiBubble route={route} />}
      {/* The desktop web app's keyboard: search, the shortcuts list and G then a letter (DeskKeys.tsx). */}
      <DeskKeys />
      <Toaster />
    </>
  );
}

// Background widget and watch-carry hooks live in their own null sibling so their store and timer
// subscriptions don't re-render the root App shell.
function BackgroundSync() {
  useHomeWidget();
  useWatchCarry();
  useWatchWorkouts();
  return null;
}

function renderScreen(route: Route, arg?: string): ReactNode {
  switch (route) {
    case "today":
      return <Today />;
    case "workout":
      return <Workout />;
    case "recovery":
      return <Recovery view={arg} />;
    case "stats":
      return <Stats />;
    case "gym":
      return <Gym />;
    case "settings":
      return <Settings />;
    case "done":
      return <Done />;
    case "setup":
      return <Onboarding rerun />;
    case "feedback":
      return <Feedback />;
    case "achievements":
      return <Achievements />;
    case "recap":
      return <Recap arg={arg} />;
    case "forged":
      return <ForgedScreen arg={arg} />;
    case "photos":
      return <Photos />;
    case "programs":
      return <Programs />;
    case "injuries":
      return <Injuries openRehab={arg === "rehab"} />;
    case "training":
      return <TrainingSettings />;
    case "tools":
      return <Tools arg={arg} />;
    case "remix":
      return <Remix code={arg} />;
    case "pro":
      return <Pro />;
    case "account":
      return <Account />;
    case "connections":
      return <Connections />;
    case "stretch":
      return <StretchScreen arg={arg} />;
    case "routine":
      return <SharedRoutine code={arg} />;
    case "friends":
      return <Friends key={arg ?? ""} tab={arg} />;
    case "person":
      return <PersonScreen key={arg ?? ""} handle={arg ?? ""} />;
    case "invite":
      return <InviteScreen key={arg ?? ""} code={arg ?? ""} />;
    case "club":
      return <ClubScreen key={arg ?? ""} code={arg ?? ""} />;
    case "trainer":
      return <Trainer arg={arg} />;
    case "exercise":
      return <ExercisePage key={arg ?? ""} id={arg} />;
    case "exercises":
      return <ExerciseLibrary />;
    case "gymlink":
      return <SharedGym key={arg ?? ""} code={arg} />;
    case "gymplace":
      return <GymPlace key={arg ?? ""} id={arg} />;
    case "gymchain":
      return <GymChain key={arg ?? ""} slug={arg} />;
    case "gymclaim":
      return <GymClaim key={arg ?? ""} id={arg} />;
    case "gymedit":
      return <GymEdit key={arg ?? ""} id={arg} />;
    case "gymstaff":
      return <GymStaffJoin key={arg ?? ""} code={arg} />;
    case "gymadd":
      return <GymAdd />;
    case "log":
      return <LogPast />;
    case "program":
      return <CoachProgramScreen key={arg ?? ""} arg={arg} />;
    case "community":
      return <Community key={arg ?? ""} arg={arg} />;
    case "season":
      return <SeasonScreen />;
    case "library":
      return <Library key={arg ?? ""} arg={arg} />;
    case "plans":
      return <OfficialPlans key={arg ?? ""} arg={arg} />;
    case "teamsession":
      return <TeamSession key={arg ?? ""} arg={arg} />;
    case "challenge":
      return <ThirtyDayScreen key={arg ?? ""} arg={arg} />;
    case "assistant":
      return <AssistantConsent key={arg ?? ""} id={arg} />;
  }
}

// The status bar sits over the page (Android 15+ draws edge to edge, iOS always does), so scrolled
// content would show through it. This strip, the height of the status bar, covers it on every screen.
// It's 0 high in a browser, where the safe area is 0.
function StatusScrim() {
  return <div aria-hidden className="status-scrim" />;
}

// The tab bar publishes its real height (it grows with the text size and the phone's gesture or
// button bar) as --nav-h, so screens pad their bottom by it (.clear-nav) and Today's Start button
// sits right above it, rather than guessing a fixed padding the bar can outgrow.
export function TabBar({ route }: { route: Route }) {
  const ref = useRef<HTMLElement>(null);
  // The tab the lifter tapped last, so its icon pops once (delight pass, 2026-12-05); a tab reached any other way stays still.
  const [popped, setPopped] = useState<Route | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const set = () => root.style.setProperty("--nav-h", `${el.offsetHeight}px`);
    set();
    if (typeof ResizeObserver === "undefined") return () => root.style.removeProperty("--nav-h");
    const ro = new ResizeObserver(set);
    ro.observe(el, { box: "border-box" });
    return () => {
      ro.disconnect();
      root.style.removeProperty("--nav-h");
    };
  }, []);
  const waiting = useFriendsWaiting();
  const tabs = useTabs();
  return (
    <nav
      ref={ref}
      className="tab-bar safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-bg/92 backdrop-blur-xl"
      aria-label={t("nav.main")}
    >
      <ul
        className={`mx-auto grid max-w-lg px-1 pt-1.5 ${tabs.length === 5 ? "grid-cols-5" : tabs.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}
      >
        {tabs.map((tab) => {
          const on = route === tab.route;
          // Friends carries a red count while follows, requests, likes or comments are waiting (the same number that's
          // on the app icon, iconBadge.ts), and says so to screen readers.
          const dot = tab.route === "friends" && waiting > 0;
          return (
            <li key={tab.route}>
              <button
                type="button"
                aria-current={on ? "page" : undefined}
                aria-label={dot ? t("friends.openWaiting", { count: waiting }) : undefined}
                onClick={() => {
                  if (!on) {
                    haptic("select");
                    setPopped(tab.route);
                  }
                  go(tab.route);
                }}
                className={`press flex w-full flex-col items-center gap-1 py-1.5 text-[0.6875rem] font-medium ${on ? "text-ink" : "text-faint"}`}
              >
                <span
                  className={`relative grid h-8 w-12 place-items-center rounded-full transition-colors duration-200 ${on ? "bg-accent/18 text-accent shadow-[0_0_18px_-4px_rgb(76_141_255/0.6)]" : ""}`}
                >
                  {/* The icon just tapped springs in (tab-pop): only what the lifter touched moves, and never on load. */}
                  <Icon
                    name={tab.icon}
                    size={22}
                    strokeWidth={on ? 2.4 : 2}
                    className={on && popped === tab.route ? "animate-tab-pop" : ""}
                  />
                  {dot && <CountDot n={waiting} className="absolute -top-1 right-0.5" />}
                </span>
                {t(tab.label)}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * The tabs on screen: Friends hides while the social flag is off, and Awards and Friends wait for a new lifter's
 * first and third workouts (unlocks.ts).
 */
function useTabs() {
  const awards = useUnlocked("awards");
  const friends = useUnlocked("friends");
  return TABS.filter((tab) => (tab.route === "friends" ? friends && socialOn() : tab.route !== "achievements" || awards));
}

// Screens reached from Settings: the sidebar's Settings item stays lit on them, as the tab bar keeps a tab lit.
const SETTINGS_SCREENS: ReadonlySet<Route> = new Set<Route>([
  "settings",
  "account",
  "connections",
  "training",
  "feedback",
  "community",
  "gym",
  "gymlink",
  "gymplace",
  "gymchain",
  "gymclaim",
  "gymedit",
  "gymstaff",
  "gymadd",
]);

// The desktop layout's navigation (layout.ts, docs/decisions/desktop-layout.md): the phone's tabs down the left
// side, then Programs and Tools, then the coaching item only for a personal trainer, sports coach or physio (named
// and icon'd for that role, Melvin 2026-11-24), and Settings at the foot (Melvin, 2026-11-13). On the phone these stay
// a tap away from Today, Progress and Settings; on desktop the sidebar is their one control, so the other links to them
// hide there (one control, one destination). It sets --nav-h to 0 (nothing covers the bottom of the page) and --side-w
// to its width, so bars pinned to the bottom of a screen and toasts start after it.
function Sidebar({ route }: { route: Route }) {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--nav-h", "0px");
    root.style.setProperty("--side-w", "15rem");
    return () => {
      root.style.removeProperty("--nav-h");
      root.style.removeProperty("--side-w");
    };
  }, []);
  const waiting = useFriendsWaiting();
  const tabs = useTabs();
  const navRole = coachingNav(useCoachNotes((s) => s.who.role ?? null));
  const coachUnread = useCoachNotes(coachWaiting);
  const coachLabel = navRole ? t(`trn.role.${navRole.role}`) : "";
  return (
    <nav
      className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col gap-6 overflow-y-auto border-r border-line/70 bg-bg/92 px-3 py-6 backdrop-blur-xl"
      aria-label={t("nav.main")}
    >
      <div className="flex items-center gap-2.5 px-3 text-lg font-extrabold tracking-tight text-ink">
        {/* The app icon, like the site header's (SiteChrome BrandMark); seven quick taps open an easter egg (LogoEgg.tsx). */}
        <LogoEgg size={32} />
        {BRAND.name}
      </div>
      <DeskSearchButton />
      <ul className="flex flex-col gap-1">
        {tabs.map((tab) => (
          <SideItem
            key={tab.route}
            route={tab.route}
            label={t(tab.label)}
            icon={tab.icon}
            on={route === tab.route}
            dot={tab.route === "friends" && waiting > 0 ? t("friends.openWaiting", { count: waiting }) : undefined}
            count={tab.route === "friends" ? waiting : 0}
          />
        ))}
        <SideItem route="programs" label={t("prog.title")} icon="layers" on={route === "programs"} />
        <SideItem route="tools" label={t("tools.title")} icon="bolt" on={route === "tools"} />
        {navRole && (
          <SideItem
            route="trainer"
            label={coachLabel}
            icon={navRole.icon}
            on={route === "trainer"}
            dot={coachUnread > 0 ? `${coachLabel}, ${t("trn.unread", { count: coachUnread })}` : undefined}
            count={coachUnread}
          />
        )}
      </ul>
      <ul className="mt-auto flex flex-col gap-1">
        <SideItem route="settings" label={t("settings.title")} icon="settings" on={SETTINGS_SCREENS.has(route)} />
      </ul>
    </nav>
  );
}

/** One sidebar link: lit while its screen (or one under it) is open, with a red count when something waits there. */
function SideItem({
  route,
  label,
  icon,
  on,
  dot,
  count = 0,
}: {
  route: Route;
  label: string;
  icon: IconName;
  on: boolean;
  dot?: string;
  count?: number;
}) {
  return (
    <li>
      <button
        type="button"
        aria-current={on ? "page" : undefined}
        aria-label={dot}
        onClick={() => {
          if (!on) haptic("select");
          go(route);
        }}
        className={`press flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-base font-semibold transition-colors duration-200 ${on ? "bg-accent/14 text-ink" : "text-muted hover:bg-raised hover:text-ink"}`}
      >
        <span className={`relative grid place-items-center ${on ? "text-accent" : ""}`}>
          <Icon name={icon} size={22} strokeWidth={on ? 2.4 : 2} />
          {dot && <CountDot n={count} className="absolute -right-2 -top-2" />}
        </span>
        {label}
      </button>
    </li>
  );
}
