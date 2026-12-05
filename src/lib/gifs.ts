// Chat GIFs from Giphy (Melvin, 2026-12-04: coach chat and club chat; rating g/pg only; anyone in the thread).
// A message carries a structured gif (id + CDN urls), never a free-form link in the body — club chat's filter
// refuses links in text. The server looks the id up again on send (src/server/giphy.ts) so the client can't inject
// an arbitrary host. Docs: trainer-mode.md "Chat GIFs", friends.md "Club chat".

/** A GIF attached to a chat message (coach or club). Stored as JSON on the message row. */
export interface ChatGif {
  /** Giphy id. */
  id: string;
  /** Animated image (webp or gif) on a Giphy CDN host. */
  url: string;
  /** Still preview for the picker and while the animation loads. */
  preview: string;
  w: number;
  h: number;
  /** Giphy title, for alt text and push previews. */
  title: string;
}

/** One result in the GIF tray (search or trending). */
export type GifPick = ChatGif;

/** Ratings we allow: Giphy's `rating=pg` returns g and pg; we still refuse anything else on send. */
export const GIF_RATINGS = new Set(["g", "pg"]);

/** Giphy media hosts we accept for stored and rendered urls. */
const GIF_HOST = /^https:\/\/(?:media\d*\.|i\.)giphy\.com\/media\/[A-Za-z0-9/_.=%-]+$/i;

/** Giphy ids are letters, digits, and a few punctuation marks. */
const GIF_ID = /^[A-Za-z0-9_-]{1,64}$/;

export const isGifId = (x: unknown): x is string => typeof x === "string" && GIF_ID.test(x);

export const isGifUrl = (x: unknown): x is string => typeof x === "string" && GIF_HOST.test(x);

/** True when every field is present and the urls sit on Giphy's CDN. */
export function isChatGif(x: unknown): x is ChatGif {
  if (!x || typeof x !== "object") return false;
  const g = x as Record<string, unknown>;
  return (
    isGifId(g.id) &&
    isGifUrl(g.url) &&
    isGifUrl(g.preview) &&
    typeof g.w === "number" &&
    g.w > 0 &&
    g.w <= 2000 &&
    typeof g.h === "number" &&
    g.h > 0 &&
    g.h <= 2000 &&
    typeof g.title === "string" &&
    g.title.length <= 200
  );
}

/** Reads a stored JSON column, or null when missing or bad. */
export function parseGif(raw: unknown): ChatGif | null {
  if (raw == null || raw === "") return null;
  try {
    const v = typeof raw === "string" ? JSON.parse(raw) : raw;
    return isChatGif(v) ? v : null;
  } catch {
    return null;
  }
}

/** Push / preview line when the message is a GIF. */
export const gifPushText = (g: ChatGif): string => {
  const title = g.title.trim();
  return title ? `GIF: ${title}` : "GIF";
};

/** Caps for the tray search box and page size. */
export const GIF_LIMITS = { query: 50, page: 24, searchPerHour: 60 } as const;
