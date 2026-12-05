"use client";

// GIF messages and the GIF tray for coach chat and club chat (Melvin, 2026-12-04). Search goes through /api/gifs/
// (server proxies Giphy, rating pg). One tap sends. Powered by GIPHY attribution stays under the grid.
import { useEffect, useRef, useState } from "react";

import { searchGifs } from "@/lib/chatGifs";
import { GIF_LIMITS, type ChatGif, type GifPick } from "@/lib/gifs";
import { t } from "@/lib/i18n";
import { haptic, sound } from "@/lib/juice";

import { Icon } from "./icons";
import { Button, Skeleton } from "./ui";

/** A sent GIF in the thread: still first, then the animation; urls are always Giphy CDN (server-validated). */
export function GifBubble({ gif, size = 200 }: { gif: ChatGif; size?: number }) {
  const max = Math.min(size, 280);
  const scale = Math.min(max / gif.w, max / gif.h, 1);
  const w = Math.round(gif.w * scale);
  const h = Math.round(gif.h * scale);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Giphy CDN; static export has no image optimizer
    <img
      src={gif.url}
      alt={gif.title || t("chat.gif")}
      width={w}
      height={h}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className="block max-w-full rounded-2xl bg-raised"
      style={{ width: w, height: h }}
    />
  );
}

/** Search + trending grid. A tap sends; busy disables further taps. */
export function GifTray({ compact, busy, onPick }: { compact?: boolean; busy: boolean; onPick: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [gifs, setGifs] = useState<GifPick[] | null>(null);
  const [off, setOff] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const want = useRef("");

  const load = (query: string) => {
    want.current = query;
    setLoading(true);
    setErr(null);
    searchGifs(query)
      .then((r) => {
        if (want.current !== query) return;
        setGifs(r.gifs);
        setOff(!!r.off);
      })
      .catch(() => {
        if (want.current !== query) return;
        setGifs([]);
        setErr(t("chat.gifFailed"));
      })
      .finally(() => {
        if (want.current === query) setLoading(false);
      });
  };

  // First open: trending. Fetch in the effect body so setState only runs from the promise (react-hooks/set-state-in-effect).
  useEffect(() => {
    let alive = true;
    searchGifs("")
      .then((r) => {
        if (!alive) return;
        setGifs(r.gifs);
        setOff(!!r.off);
      })
      .catch(() => {
        if (!alive) return;
        setGifs([]);
        setErr(t("chat.gifFailed"));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onSearch = (v: string) => {
    const next = v.slice(0, GIF_LIMITS.query);
    setQ(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => load(next.trim()), 300);
  };

  return (
    <div className="flex flex-col gap-2 p-2" data-no-swipe>
      <label htmlFor="chat-gif-q" className="sr-only">
        {t("chat.gifSearch")}
      </label>
      <input
        id="chat-gif-q"
        value={q}
        onChange={(e) => onSearch(e.target.value)}
        placeholder={t("chat.gifSearch")}
        maxLength={GIF_LIMITS.query}
        className="card h-11 w-full px-3 text-sm"
        autoComplete="off"
        spellCheck={false}
      />
      {off ? (
        <p className="px-1 py-3 text-center text-sm text-muted">{t("chat.gifOff")}</p>
      ) : err ? (
        <p role="alert" className="px-1 py-3 text-center text-sm text-bad">
          {err}
        </p>
      ) : loading && !gifs ? (
        <div className={`grid grid-cols-3 gap-2 ${compact ? "max-h-36" : "max-h-52"}`}>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="aspect-square rounded-xl" />
          ))}
        </div>
      ) : gifs && gifs.length === 0 ? (
        <p className="px-1 py-3 text-center text-sm text-muted">{t("chat.gifNone")}</p>
      ) : (
        <div className={`grid grid-cols-3 gap-2 overflow-y-auto overscroll-contain ${compact ? "max-h-36" : "max-h-52"}`}>
          {(gifs ?? []).map((g) => (
            <button
              key={g.id}
              type="button"
              disabled={busy || loading}
              onClick={() => {
                sound.pop();
                haptic("tap");
                onPick(g.id);
              }}
              className="press relative aspect-square overflow-hidden rounded-xl bg-raised disabled:opacity-60"
              aria-label={t("chat.sendGif", { title: g.title || t("chat.gif") })}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- Giphy CDN preview; static export has no image optimizer */}
              <img src={g.preview} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <a
        href="https://giphy.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-muted hover:text-ink"
      >
        <Icon name="image" size={12} />
        {t("chat.poweredGiphy")}
      </a>
      {!off && q.trim() && (
        <Button kind="quiet" className="w-full" onClick={() => onSearch("")}>
          {t("chat.gifTrending")}
        </Button>
      )}
    </div>
  );
}
