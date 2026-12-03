"use client";

// Settings for the delightful extras, in two places: Settings › Workout has the voice coach, ghost mode
// and plate memory (part "workout"); Settings › Look and feel has earned themes, lifter skins and app icons (part "look").
import { useEffect, useMemo, useState, type CSSProperties } from "react";

import { setFigureColour, setFigureSkin } from "@/components/demo/colours";
import { bodyFor, LiftDemo } from "@/components/demo/LiftDemo";
import { SECTION_LABEL } from "@/components/titles";
import { useLight } from "@/lib/appearance";
import { can } from "@/lib/entitlements";
import { inSentence, t } from "@/lib/i18n";
import { calm, haptic } from "@/lib/juice";
import { amyWarm } from "@/lib/piperAmy";
import { activeSkin, LIFTER_SKINS, skinUnlocked, type LifterSkin } from "@/lib/skins";
import { useApp } from "@/lib/store";
import { APP_ICONS, appIconSupported, setAppIcon, THEMES, themeShown, unlockContext, unlocked } from "@/lib/themes";
import type { DelightPrefs } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { listSystemVoices, say, setVoicePrefs, voiceSupported, type VoiceEngine } from "@/lib/voice";

import { Icon } from "./icons";
import { useMyShape } from "./myShape";
import { go } from "./router";
import { Chip, ProTag, Section, SwitchRow } from "./ui";

/** Dual-colour circle preview for a lifter skin (flesh/tint + glowing rim for hybrids, dark stage + rim for holograms). */
export function skinSwatchStyle(sk: LifterSkin): CSSProperties {
  const p = sk.preset;
  return p.family === "hybrid"
    ? { background: p.skin, borderColor: p.holo }
    : { background: `radial-gradient(circle at 35% 35%, ${p.ember}55 0%, #0b1a2a 72%)`, borderColor: p.holo };
}

/** Shared theme / skin picker grid: equal-width columns, tiles stretch to one height. */
const PICK_GRID = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] items-stretch gap-2";
/** Fixed min height so short unlock lines match the longest two-line titles and hows. */
const PICK_TILE =
  "press flex h-full min-h-[7.75rem] w-full items-center gap-3 rounded-2xl border p-3 text-left";

function Toggle({ label, on, set, hint }: { label: string; on: boolean; set: (v: boolean) => void; hint?: string }) {
  return <SwitchRow label={label} hint={hint} on={on} onChange={set} />;
}

export function DelightSettings({ part }: { part: "workout" | "look" }) {
  const { profile, setProfile, stats, events } = useApp();
  const light = useLight(profile.theme ?? "dark");
  const now = useNow(60_000);
  const d = profile.delight ?? {};
  const put = (p: Partial<DelightPrefs>) => setProfile({ delight: { ...d, ...p } });
  const ctx = useMemo(() => unlockContext(events, stats, profile, now), [events, stats, profile, now]);
  const curSkin = activeSkin(d.skin, ctx);
  const shape = useMyShape();
  const [iconNote, setIconNote] = useState<string | null>(null);
  const [sysVoices, setSysVoices] = useState<{ id: string; name: string; lang: string }[]>([]);
  const engine: VoiceEngine = d.voiceEngine === "amy" ? "amy" : "system";
  const amyPro = can("voiceAmy");

  useEffect(() => {
    if (!d.voice) return;
    setVoicePrefs({ enabled: true, engine, voiceId: d.voiceId ?? "" });
    if (engine === "amy" && amyPro) amyWarm();
    void listSystemVoices().then(setSysVoices);
  }, [d.voice, engine, d.voiceId, amyPro]);

  if (part === "workout")
    return (
      <>
        {voiceSupported() && (
          <>
            <Toggle
              label={t("delight.voice")}
              on={!!d.voice}
              set={(voice) => {
                put({ voice });
                if (voice) say(t("vc.on"), true);
              }}
              hint={t("delight.voiceHint")}
            />
            {!!d.voice && (
              <Section title={t("delight.voiceEngine")} info="voiceEngine">
                <div className="flex flex-wrap gap-2">
                  <Chip
                    active={engine === "system"}
                    onClick={() => {
                      haptic("select");
                      put({ voiceEngine: "system" });
                      setVoicePrefs({ engine: "system" });
                      say(t("vc.on"), true);
                    }}
                  >
                    {t("delight.voiceSystem")}
                  </Chip>
                  <Chip
                    active={engine === "amy"}
                    onClick={() => {
                      haptic("select");
                      if (!amyPro) return go("pro", "voiceAmy");
                      put({ voiceEngine: "amy" });
                      setVoicePrefs({ engine: "amy" });
                      amyWarm();
                      say(t("vc.on"), true);
                    }}
                  >
                    {t("delight.voiceAmy")}
                    {!amyPro && <ProTag className="ml-1" />}
                  </Chip>
                </div>
                <p className="mt-2 text-sm text-muted">{t(engine === "amy" ? "delight.voiceAmyHint" : "delight.voiceSystemHint")}</p>
                {engine === "system" && sysVoices.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Chip
                      active={!d.voiceId}
                      onClick={() => {
                        haptic("select");
                        put({ voiceId: "" });
                        setVoicePrefs({ voiceId: "" });
                      }}
                    >
                      {t("delight.voiceDefault")}
                    </Chip>
                    {sysVoices.slice(0, 12).map((v) => (
                      <Chip
                        key={v.id}
                        active={d.voiceId === v.id}
                        onClick={() => {
                          haptic("select");
                          put({ voiceId: v.id });
                          setVoicePrefs({ voiceId: v.id });
                          say(t("vc.on"), true);
                        }}
                      >
                        {v.name}
                      </Chip>
                    ))}
                  </div>
                )}
              </Section>
            )}
          </>
        )}
        <Toggle label={t("delight.ghost")} on={d.ghost !== false} set={(ghost) => put({ ghost })} hint={t("delight.ghostHint")} />
        <Toggle
          label={t("delight.plates")}
          on={d.plateMemory !== false}
          set={(plateMemory) => put({ plateMemory })}
          hint={t("delight.platesHint")}
        />
        <Toggle label={t("ff.setting")} on={d.formCheck !== false} set={(formCheck) => put({ formCheck })} hint={t("ff.settingHint")} />
      </>
    );
  return (
    <>
      <section id="themes" className="mt-6 scroll-mt-4">
        <h2 className={`mb-2 px-1 ${SECTION_LABEL}`}>{t("delight.themes")}</h2>
        {light && <p className="mb-2 px-1 text-sm text-muted">{t("delight.lightNote")}</p>}
        <ul className={PICK_GRID}>
          {THEMES.filter((th) => themeShown(th, ctx)).map((th) => {
            const open = unlocked(th, ctx);
            const on = (d.theme ?? "midnight") === th.id;
            return (
              <li key={th.id} className="min-h-0">
                <button
                  type="button"
                  disabled={!open}
                  aria-pressed={on}
                  onClick={() => {
                    haptic("tick");
                    put({ theme: th.id, seenThemes: [...new Set([...(d.seenThemes ?? []), th.id])] });
                  }}
                  className={`${PICK_TILE} ${on ? "border-accent" : "border-line"} ${open ? "" : "opacity-60"}`}
                  style={{ background: th.palette.surface }}
                >
                  <span
                    className="h-9 w-9 shrink-0 rounded-full border-4"
                    style={{ background: th.palette.bg, borderColor: th.palette.accent }}
                    aria-hidden
                  />
                  <span className="min-w-0">
                    <span className="block line-clamp-2 font-semibold" style={{ color: "#e8edf3" }}>
                      {!open && <Icon name="lock" size={14} className="mr-1 inline-block align-[-2px]" />}
                      {th.name}
                    </span>
                    <span className="block line-clamp-2 text-xs" style={{ color: "#a3afbf" }}>
                      {th.how}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <section id="skins" className="mt-6 scroll-mt-4">
        <h2 className={`mb-2 px-1 ${SECTION_LABEL}`}>{t("delight.skins")}</h2>
        <LiftDemo
          exerciseId="back-squat"
          body={bodyFor(profile.sex)}
          shape={shape}
          skin={curSkin.id}
          fps={30}
          still={calm()}
          className="mb-3 h-52"
        />
        <ul className={PICK_GRID}>
          {LIFTER_SKINS.map((sk) => {
            const open = skinUnlocked(sk, ctx);
            const on = curSkin.id === sk.id;
            return (
              <li key={sk.id} className="min-h-0">
                <button
                  type="button"
                  disabled={!open}
                  aria-pressed={on}
                  onClick={() => {
                    haptic("tick");
                    const resetFig = sk.id === "holo" && !!profile.cosmetics?.figure && profile.cosmetics.figure !== "fig-holo";
                    setFigureSkin(sk.id);
                    if (resetFig) setFigureColour(undefined);
                    setProfile({
                      delight: { ...d, skin: sk.id, seenSkins: [...new Set([...(d.seenSkins ?? []), sk.id])] },
                      ...(resetFig ? { cosmetics: { ...profile.cosmetics, figure: "fig-holo" } } : {}),
                    });
                  }}
                  className={`${PICK_TILE} bg-surface ${on ? "border-accent bg-accent/10" : "border-line"} ${open ? "" : "opacity-60"}`}
                >
                  <span className="h-9 w-9 shrink-0 rounded-full border-4" style={skinSwatchStyle(sk)} aria-hidden />
                  <span className="min-w-0">
                    <span className="block line-clamp-2 font-semibold text-ink">
                      {!open && <Icon name="lock" size={14} className="mr-1 inline-block align-[-2px]" />}
                      {sk.name}
                    </span>
                    <span className="block line-clamp-2 text-xs text-muted">{sk.how}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {appIconSupported() && (
        <Section title={t("delight.icon")}>
          <div className="flex flex-wrap gap-2">
            {APP_ICONS.filter(({ theme }) => themeShown(theme, ctx)).map(({ id, theme }) => {
              const open = unlocked(theme, ctx);
              return (
                <Chip
                  key={id}
                  active={(d.icon ?? "default") === id}
                  onClick={async () => {
                    if (!open) return setIconNote(t("delight.iconLocked", { name: theme.name, how: inSentence(theme.how) }));
                    const ok = await setAppIcon(id);
                    if (ok) put({ icon: id });
                    setIconNote(t(ok ? "delight.iconDone" : "delight.iconFailed"));
                  }}
                >
                  {!open && <Icon name="lock" size={14} className="mr-1 inline-block align-[-2px]" />}
                  {id === "default" ? t("delight.classic") : theme.name}
                </Chip>
              );
            })}
          </div>
          {iconNote && (
            <p className="mt-2 text-xs text-faint" role="status">
              {iconNote}
            </p>
          )}
        </Section>
      )}
    </>
  );
}
