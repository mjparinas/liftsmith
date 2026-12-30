"use client";

// Sonos (a lab, `labSonos`; docs/decisions/sonos.md). `SonosSettings` is the speaker, the volume sliders and Follow my
// workout, shown in Connected apps under Sonos and in the workout's Sonos sheet. `SonosBar` sits on the workout
// screen under the set or rest card: what's playing, previous, play or pause, next, and a speaker icon with a volume slider.
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { t } from "@/lib/i18n";
import { haptic, sound } from "@/lib/juice";
import {
  clampVol,
  followVolume,
  refreshSonos,
  setSonosPrefs,
  sonosMute,
  sonosSend,
  sonosVolumeDrag,
  useSonos,
  watchSonosVolume,
} from "@/lib/sonos";
import { useVisible } from "@/lib/visibility";

import { Icon, type IconName } from "./icons";
import { Chip, InlineSwitch, Sheet } from "./ui";

function SonosError() {
  const error = useSonos((s) => s.error);
  if (!error) return null;
  return (
    <p className="mt-2 text-sm text-warn" role="alert">
      {error === "unlinked" ? t("conn.sonos.unlinked") : error === "offline" ? t("conn.offline") : t("conn.sonos.failed")}
    </p>
  );
}

/**
 * How close to the knob a press must start (px). A tap on empty track — especially the far right near Log
 * set — is ignored so volume can't jump to 100% by accident (Melvin, 2026-12-18).
 */
const VOLUME_THUMB_HIT_PX = 24;

/**
 * A speaker icon, a 0 to 100 slider and the number: the set and rest volumes and the live volume on the workout card.
 * With `onMute` (the workout card) the icon is a button that mutes and unmutes, and shows which (Melvin, 2026-11-19).
 * Volume only moves when the finger starts on the knob (or with the keyboard); a tap on the track does nothing.
 */
function VolumeSlider({
  value,
  label,
  onChange,
  muted,
  onMute,
  onHold,
}: {
  value: number;
  label: string;
  onChange: (v: number) => void;
  muted?: boolean;
  onMute?: () => void;
  /** Workout card: ignore Sonos volume reads while the knob is held, so the slider doesn't jump. */
  onHold?: (on: boolean) => void;
}) {
  // null = no pointer gesture (keyboard / AT still change volume); false = tap on track, ignore; true = drag the knob.
  const allowDrag = useRef<boolean | null>(null);

  const endGesture = () => {
    allowDrag.current = null;
    onHold?.(false);
  };

  return (
    <div className={`mt-1 flex min-h-11 items-center gap-3 ${onMute ? "" : "px-1"}`}>
      {onMute ? (
        <button
          type="button"
          onClick={onMute}
          aria-label={muted ? t("conn.sonos.unmute") : t("conn.sonos.mute")}
          aria-pressed={!!muted}
          data-testid="sonos-mute"
          className={`press -my-1.5 grid h-11 w-11 shrink-0 place-items-center rounded-full ${muted ? "text-accent" : "text-muted"}`}
        >
          <Icon name={muted ? "volumeOff" : "volume"} size={20} />
        </button>
      ) : (
        <Icon name="volume" size={20} className="shrink-0 text-muted" />
      )}
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        aria-label={label}
        data-testid="sonos-volume"
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const thumbX = rect.left + (value / 100) * Math.max(rect.width, 1);
          allowDrag.current = Math.abs(e.clientX - thumbX) <= VOLUME_THUMB_HIT_PX;
          if (allowDrag.current) onHold?.(true);
        }}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
        onChange={(e) => {
          const next = clampVol(Number(e.target.value));
          // A press that started away from the knob is a track tap: snap back and send nothing.
          if (allowDrag.current === false) {
            e.currentTarget.value = String(value);
            return;
          }
          // A light tick every 5 steps, like the other sliders, not on every one.
          if (Math.floor(next / 5) !== Math.floor(value / 5)) {
            haptic("select");
            sound.tick();
          }
          onChange(next);
        }}
        className={`slider min-w-0 flex-1 ${muted ? "opacity-50" : ""}`}
        style={{ "--fill": `${value}%` } as CSSProperties}
      />
      <span className="num w-8 text-right text-sm font-semibold" aria-hidden>
        {value}
      </span>
    </div>
  );
}

export function SonosSettings() {
  const prefs = useSonos((s) => s.prefs);
  const state = useSonos((s) => s.state);
  const loading = useSonos((s) => s.loading);
  useEffect(() => {
    void refreshSonos();
  }, []);
  const groups = state?.groups ?? [];
  const favourites = (state?.favourites ?? []).filter((f) => {
    const g = groups.find((x) => x.id === prefs.group);
    return !g || f.household === g.household;
  });
  return (
    <div className="mt-3 space-y-3">
      <div>
        <p className="text-sm font-semibold">{t("conn.sonos.speaker")}</p>
        {groups.length ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {groups.map((g) => (
              <Chip
                key={g.id}
                active={g.id === prefs.group}
                onClick={() => {
                  setSonosPrefs({ group: g.id, groupName: g.name });
                  void refreshSonos();
                }}
              >
                {g.name}
              </Chip>
            ))}
          </div>
        ) : (
          !loading && state && <p className="mt-1 text-sm text-muted">{t("conn.sonos.noSpeakers")}</p>
        )}
      </div>
      <InlineSwitch
        label={t("conn.sonos.follow")}
        hint={t("conn.sonos.followHint")}
        on={prefs.follow}
        onChange={(v) => setSonosPrefs({ follow: v })}
      />
      {prefs.follow && (
        <>
          <div>
            <p className="text-sm font-semibold">{t("conn.sonos.setVolume")}</p>
            <VolumeSlider value={prefs.setVolume} label={t("conn.sonos.setVolume")} onChange={(v) => setSonosPrefs({ setVolume: v })} />
          </div>
          <div>
            <p className="text-sm font-semibold">{t("conn.sonos.restVolume")}</p>
            <VolumeSlider value={prefs.restVolume} label={t("conn.sonos.restVolume")} onChange={(v) => setSonosPrefs({ restVolume: v })} />
          </div>
          <div>
            <p className="text-sm font-semibold">{t("conn.sonos.start")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Chip active={!prefs.startFavourite} onClick={() => setSonosPrefs({ startFavourite: null })}>
                {t("conn.sonos.keep")}
              </Chip>
              {favourites.map((f) => (
                <Chip key={f.id} active={prefs.startFavourite === f.id} onClick={() => setSonosPrefs({ startFavourite: f.id })}>
                  {f.name}
                </Chip>
              ))}
            </div>
          </div>
          <InlineSwitch label={t("conn.sonos.pauseAtEnd")} on={prefs.pauseAtEnd} onChange={(v) => setSonosPrefs({ pauseAtEnd: v })} />
        </>
      )}
      <SonosError />
    </div>
  );
}

function Round({ icon, label, onClick, big }: { icon: IconName; label: string; onClick: () => void; big?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`press grid shrink-0 place-items-center rounded-full ${big ? "h-12 w-12 bg-accent/15 text-accent" : "h-11 w-11 text-ink"}`}
    >
      <Icon name={icon} size={big ? 24 : 20} />
    </button>
  );
}

/** How long the volume waits after the slider stops moving before it's sent, so a drag sends one change, not fifty. */
const VOLUME_WAIT_MS = 300;

export function SonosBar({ resting }: { resting: boolean }) {
  const state = useSonos((s) => s.state);
  const prefs = useSonos((s) => s.prefs);
  const visible = useVisible();
  const [open, setOpen] = useState(false);
  const [vol, setVol] = useState<number | null>(null);
  const wait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef(false);
  // Read again when the screen opens, comes back, and when rest starts or ends (a good moment for a new song name).
  useEffect(() => {
    if (visible) void refreshSonos();
  }, [visible, resting]);
  // Follow volume changed on the phone, in Control Center or in the Sonos app while this card is on screen.
  useEffect(() => watchSonosVolume(() => resting), [resting]);
  useEffect(
    () => () => {
      clearTimeout(wait.current);
      sonosVolumeDrag(false);
    },
    [],
  );
  const now = state?.now && state.now.group === prefs.group ? state.now : null;
  const group = state?.groups.find((g) => g.id === prefs.group);
  const shown = vol ?? now?.volume ?? null;
  // Line-in, the TV and AirPlay have no song name: say which source is playing rather than "Nothing playing".
  const title =
    now?.track ??
    (now?.source ? t(`conn.sonos.src.${now.source}`) : null) ??
    (now?.playing ? t("conn.sonos.playing") : t("conn.sonos.nothing"));

  const slide = (next: number) => {
    pending.current = true;
    sonosVolumeDrag(true);
    setVol(next);
    clearTimeout(wait.current);
    wait.current = setTimeout(() => {
      setVol(null);
      // Turning it up or down while muted means "I want to hear it": unmute first.
      if (useSonos.getState().state?.now?.muted) void sonosMute(false);
      void sonosSend({ do: "volume", level: next });
      // Follow my workout: the level chosen becomes this set's (or this rest's) volume, so the next set or rest keeps it.
      const keep = followVolume(useSonos.getState().prefs, resting, next);
      if (keep) setSonosPrefs(keep);
      pending.current = false;
      sonosVolumeDrag(false);
    }, VOLUME_WAIT_MS);
  };

  const mute = () => {
    const muted = !now?.muted;
    haptic("toggle");
    sound.toggle(!muted);
    void sonosMute(muted);
  };

  return (
    <section className="card mt-3 px-3 py-2.5" aria-label="Sonos" data-testid="sonos-bar">
      <div className="flex items-center gap-3">
        {now?.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- album art from the music service, any host
          <img src={now.image} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" referrerPolicy="no-referrer" />
        ) : (
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-raised text-muted" aria-hidden>
            <Icon name="speaker" size={20} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate text-xs text-muted">
            {[now?.artist, group ? t("conn.sonos.on", { speaker: group.name }) : null].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Round icon="settings" label={t("conn.sonos.settings")} onClick={() => setOpen(true)} />
      </div>
      <div className="mt-2 flex items-center justify-center gap-2">
        {/* Skips that can't do anything (line-in, the TV) aren't shown, so no button sits there dead. */}
        {now?.canSkipBack !== false && (
          <Round icon="skipPrev" label={t("conn.sonos.previous")} onClick={() => void sonosSend({ do: "previous" })} />
        )}
        <Round
          big
          icon={now?.playing ? "pause" : "play"}
          label={now?.playing ? t("conn.sonos.pause") : t("conn.sonos.play")}
          onClick={() => void sonosSend({ do: now?.playing ? "pause" : "play" })}
        />
        {now?.canSkip !== false && <Round icon="skipNext" label={t("conn.sonos.next")} onClick={() => void sonosSend({ do: "next" })} />}
      </div>
      {now &&
        (shown === null ? (
          <div className="mt-1 flex min-h-11 items-center gap-3 px-1">
            <Icon name="volume" size={20} className="shrink-0 text-muted" />
            <span className="text-sm text-muted">{t("conn.sonos.fixed")}</span>
          </div>
        ) : (
          <VolumeSlider
            value={shown}
            label={t("conn.sonos.volume")}
            onChange={slide}
            muted={now.muted}
            onMute={mute}
            onHold={(on) => {
              if (on) sonosVolumeDrag(true);
              else if (!pending.current) sonosVolumeDrag(false);
            }}
          />
        ))}
      <SonosError />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("conn.sonos.settings")}>
        <SonosSettings />
      </Sheet>
    </section>
  );
}
