"use client";

import { Fragment, useEffect, useId, useRef, useState } from "react";
import { create } from "zustand";

import { SECTION_LABEL } from "@/components/titles";
import {
  deskAction,
  GO_KEYS,
  GO_WINDOW_MS,
  lettersOn,
  matchScreens,
  modKey,
  setLetters,
  typing,
  useLetters,
  type GoKey,
} from "@/lib/deskKeys";
import { t } from "@/lib/i18n";
import { isNative } from "@/lib/juice";
import { useDesktop } from "@/lib/layout";
import { searchSettings } from "@/lib/settingsIndex";
import { jumpTo } from "@/lib/settingsJump";
import { useApp } from "@/lib/store";
import type { MessageKey } from "@/locales/en";

import { Icon, type IconName } from "./icons";
import { go, useRoute, type Route } from "./router";
import { allSettings, openPlace, PLACE_TITLE, settingWords } from "./settingsPlace";
import { Button, InlineSwitch, Sheet } from "./ui";

// The desktop web app's keyboard (docs/decisions/desktop-layout.md "Keyboard, search and the floating timer"):
// Ctrl or ⌘ with K opens search (screens and every setting in the Settings search index), ? lists the shortcuts, and
// G then a letter goes to a screen. The workout's own keys (L and the arrows) stay with workout/KeyboardLog.tsx; none
// of these use them. Desktop layout in a browser only: phones, tablets and the native apps have no keyboard to speak of.

type Open = "search" | "list" | null;

const useDeskSheet = create<{ open: Open }>(() => ({ open: null }));
const show = (open: Open) => useDeskSheet.setState({ open });

/** The screens search lists before any settings, in the sidebar's order. */
const SCREENS: { route: Route; label: MessageKey; icon: IconName }[] = [
  { route: "today", label: "tab.today", icon: "today" },
  { route: "recovery", label: "tab.recovery", icon: "recovery" },
  { route: "stats", label: "tab.progress", icon: "progress" },
  { route: "friends", label: "tab.friends", icon: "people" },
  { route: "achievements", label: "tab.awards", icon: "trophy" },
  { route: "programs", label: "prog.title", icon: "layers" },
  { route: "tools", label: "tools.title", icon: "bolt" },
  { route: "settings", label: "settings.title", icon: "settings" },
];

const GO_LABEL: Record<GoKey, MessageKey> = {
  t: "tab.today",
  b: "tab.recovery",
  p: "tab.progress",
  f: "tab.friends",
  a: "tab.awards",
  s: "settings.title",
};

const MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);

export function DeskKeys() {
  const desktop = useDesktop();
  const open = useDeskSheet((s) => s.open);
  const leadUntil = useRef(0);
  const on = desktop && !isNative();
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || MODIFIERS.has(e.key)) return;
      const lead = Date.now() < leadUntil.current;
      leadUntil.current = 0;
      const act = deskAction(e, lead, lettersOn());
      if (!act) return;
      const dialog = document.querySelector("[role=dialog]");
      if (act.do === "search") {
        // From anywhere, a box included; over another dialog it's left to the browser, so two never stack.
        if (dialog && useDeskSheet.getState().open !== "search") return;
        e.preventDefault();
        show(useDeskSheet.getState().open === "search" ? null : "search");
        return;
      }
      if (e.repeat || typing(e.target) || dialog) return;
      if (act.do === "lead") {
        leadUntil.current = Date.now() + GO_WINDOW_MS;
        return;
      }
      e.preventDefault();
      if (act.do === "list") show("list");
      else go(GO_KEYS[act.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on]);
  useEffect(() => {
    if (!on) show(null);
  }, [on]);
  if (!on) return null;
  return (
    <>
      <Sheet open={open === "search"} onClose={() => show(null)} title={t("keys.search")}>
        <DeskSearch />
      </Sheet>
      <Sheet open={open === "list"} onClose={() => show(null)} title={t("keys.title")}>
        <ShortcutList />
      </Sheet>
    </>
  );
}

/** The sidebar's search row (App.tsx), the one control on screen that opens search; it shows the shortcut too. */
export function DeskSearchButton() {
  return (
    <button
      type="button"
      onClick={() => show("search")}
      aria-keyshortcuts="Control+K Meta+K"
      className="press flex min-h-11 w-full items-center gap-3 rounded-xl border border-line/70 px-3 py-2 text-left text-base text-muted hover:border-accent/40 hover:text-ink"
    >
      <Icon name="search" size={20} />
      <span className="flex-1">{t("keys.search")}</span>
      <Keys k={[modKey(), "K"]} />
    </button>
  );
}

type Hit =
  | { kind: "screen"; route: Route; label: string; icon: IconName }
  | { kind: "setting"; ref: ReturnType<typeof allSettings>[number]; label: string };

function DeskSearch() {
  const id = useId();
  const box = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const { route } = useRoute();
  const working = useApp((s) => !!s.active);
  // The sheet takes focus itself when it opens; the box takes it right after.
  useEffect(() => {
    const timer = setTimeout(() => box.current?.focus(), 0);
    return () => clearTimeout(timer);
  }, []);
  const screens: Hit[] = [
    ...(working && route !== "workout"
      ? [{ kind: "screen" as const, route: "workout" as Route, label: t("keys.resume"), icon: "dumbbell" as IconName }]
      : []),
    ...SCREENS.map((s) => ({ kind: "screen" as const, route: s.route, label: t(s.label), icon: s.icon })),
  ];
  const shown = matchScreens(q, screens);
  const settings: Hit[] = searchSettings(q, allSettings(), settingWords)
    .slice(0, 8)
    .map((ref) => ({ kind: "setting", ref, label: t(ref.key) }));
  const all = [...shown, ...settings];
  const pick = (h: Hit) => {
    show(null);
    if (h.kind === "screen") return go(h.route);
    jumpTo(h.label);
    openPlace(h.ref.place);
  };
  const query = q.trim();
  return (
    <div>
      <label className="sr-only" htmlFor={`${id}-q`}>
        {t("keys.hint")}
      </label>
      <input
        ref={box}
        id={`${id}-q`}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && all[0]) {
            e.preventDefault();
            pick(all[0]);
          }
        }}
        placeholder={t("keys.hint")}
        autoComplete="off"
        enterKeyHint="go"
        className="w-full rounded-xl border border-line bg-raised px-3 py-3 text-base outline-none focus:border-accent"
      />
      {query && (
        <p className="sr-only" role="status">
          {all.length ? t("keys.found", { count: all.length }) : t("keys.none", { q: query })}
        </p>
      )}
      {shown.length > 0 && <HitList title={t("keys.screens")} hits={shown} onPick={pick} />}
      {settings.length > 0 && <HitList title={t("settings.title")} hits={settings} onPick={pick} />}
      {query && !all.length && (
        <p className="mt-4 px-1 text-sm text-muted" aria-hidden>
          {t("keys.none", { q: query })}
        </p>
      )}
      <Button kind="quiet" icon="list" className="mt-4 w-full" onClick={() => show("list")}>
        {t("keys.title")}
      </Button>
    </div>
  );
}

function HitList({ title, hits, onPick }: { title: string; hits: Hit[]; onPick: (h: Hit) => void }) {
  return (
    <section className="mt-4">
      <h3 className={`px-1 ${SECTION_LABEL}`}>{title}</h3>
      <ul className="mt-2 space-y-1">
        {hits.map((h) => (
          <li key={h.kind === "screen" ? `s:${h.route}:${h.label}` : `k:${h.ref.key}`}>
            <button
              type="button"
              onClick={() => onPick(h)}
              className="press flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-raised focus-visible:bg-raised"
            >
              <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-raised text-accent">
                <Icon name={h.kind === "screen" ? h.icon : "settings"} size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{h.label}</span>
                {h.kind === "setting" && <span className="block text-sm text-muted">{t(PLACE_TITLE[h.ref.place])}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Keys pressed together, as small key caps. */
function Keys({ k, then }: { k: string[]; then?: boolean }) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
      {k.map((key, i) => (
        <Fragment key={`${key}${i}`}>
          {then && i > 0 && <span aria-hidden>→</span>}
          <kbd className="min-w-6 rounded-md border border-line bg-raised px-1.5 py-0.5 text-center font-sans font-semibold text-ink">
            {key}
          </kbd>
        </Fragment>
      ))}
    </span>
  );
}

function Shortcut({ label, k, then }: { label: string; k: string[]; then?: boolean }) {
  return (
    <li className="flex min-h-10 items-center justify-between gap-4">
      <span>{label}</span>
      <Keys k={k} then={then} />
    </li>
  );
}

function ShortcutList() {
  const letters = useLetters();
  const mod = modKey();
  const shift = t("keys.shift");
  return (
    <div>
      <h3 className={`px-1 ${SECTION_LABEL}`}>{t("keys.anywhere")}</h3>
      <ul className="mt-1 px-1">
        <Shortcut label={t("keys.search")} k={[mod, "K"]} />
        {letters && <Shortcut label={t("keys.list")} k={["?"]} />}
        {letters &&
          (Object.keys(GO_KEYS) as GoKey[]).map((g) => (
            <Shortcut key={g} label={t("keys.go", { screen: t(GO_LABEL[g]) })} k={["G", g.toUpperCase()]} then />
          ))}
        <Shortcut label={t("keys.close")} k={["Esc"]} />
      </ul>
      <h3 className={`mt-4 px-1 ${SECTION_LABEL}`}>{t("keys.inWorkout")}</h3>
      <ul className="mt-1 px-1">
        {letters && <Shortcut label={t("workout.logSet")} k={["L"]} />}
        <Shortcut label={t("keys.reps")} k={["↑", "↓"]} />
        <Shortcut label={t("keys.weight")} k={[shift, "↑ ↓"]} />
      </ul>
      <InlineSwitch className="mt-4 px-1" label={t("keys.letters")} hint={t("keys.lettersNote")} on={letters} onChange={setLetters} />
    </div>
  );
}
