// Giphy for chat GIFs (Melvin, 2026-12-04). The API key stays on the server (the repo is public); the app calls
// /api/gifs/ for search and trending, and send paths look the id up again so stored urls are always ours to trust.
// Rating is capped at pg (g and pg only). Docs: trainer-mode.md "Chat GIFs", friends.md.
import { GIF_LIMITS, GIF_RATINGS, isGifId, isGifUrl, type ChatGif, type GifPick } from "@/lib/gifs";

const API = "https://api.giphy.com/v1/gifs";
/** Maximum rating on every request: Giphy returns that rating and below (g + pg). */
const RATING = "pg";
const BUNDLE = "messaging_non_clips";

export type GiphyError = "off" | "bad" | "gone" | "rated";

const key = () => (process.env.GIPHY_API_KEY ?? "").trim();

/** True when chat GIF search and send can reach Giphy. */
export const giphyOn = (): boolean => !!key();

interface GiphyImage {
  url?: string;
  width?: string;
  height?: string;
  webp?: string;
}

interface GiphyItem {
  id?: string;
  title?: string;
  rating?: string;
  images?: {
    fixed_width?: GiphyImage;
    fixed_width_still?: GiphyImage;
    downsized?: GiphyImage;
    original_still?: GiphyImage;
    preview_webp?: GiphyImage;
  };
}

interface GiphyList {
  data?: GiphyItem[];
}

interface GiphyOne {
  data?: GiphyItem;
}

function pickUrl(img: GiphyImage | undefined): string {
  if (!img) return "";
  const webp = typeof img.webp === "string" ? img.webp : "";
  const url = typeof img.url === "string" ? img.url : "";
  // Prefer webp when Giphy hosts it on an allowed path; else the gif url.
  if (isGifUrl(webp)) return webp;
  if (isGifUrl(url)) return url;
  return "";
}

/** Turns one Giphy object into a ChatGif, or null when rating, id or urls fail. */
export function fromGiphy(item: GiphyItem | undefined | null): ChatGif | null {
  if (!item || !isGifId(item.id)) return null;
  const rating = String(item.rating ?? "").toLowerCase();
  if (!GIF_RATINGS.has(rating)) return null;
  const images = item.images;
  const animated = pickUrl(images?.fixed_width) || pickUrl(images?.downsized);
  const still =
    pickUrl(images?.fixed_width_still) || pickUrl(images?.original_still) || pickUrl(images?.preview_webp) || animated;
  if (!animated || !still) return null;
  const src = images?.fixed_width ?? images?.downsized;
  const w = Math.max(1, Math.min(2000, Number(src?.width) || 200));
  const h = Math.max(1, Math.min(2000, Number(src?.height) || 200));
  const title = String(item.title ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  return { id: item.id, url: animated, preview: still, w, h, title };
}

async function giphyGet(path: string, params: Record<string, string>): Promise<unknown> {
  const k = key();
  if (!k) return null;
  const q = new URLSearchParams({ api_key: k, rating: RATING, bundle: BUNDLE, ...params });
  const res = await fetch(`${API}${path}?${q}`, { signal: AbortSignal.timeout(8_000) });
  if (!res.ok) return null;
  return res.json();
}

/** Trending or search for the tray. Empty when the key is off or Giphy fails. */
export async function listGifs(query: string, offset = 0): Promise<{ gifs: GifPick[]; off: boolean }> {
  if (!giphyOn()) return { gifs: [], off: true };
  const q = query.trim().slice(0, GIF_LIMITS.query);
  const params: Record<string, string> = {
    limit: String(GIF_LIMITS.page),
    offset: String(Math.max(0, Math.min(499, Math.floor(offset) || 0))),
  };
  const raw = q
    ? ((await giphyGet("/search", { ...params, q })) as GiphyList | null)
    : ((await giphyGet("/trending", params)) as GiphyList | null);
  if (!raw) return { gifs: [], off: false };
  const gifs: GifPick[] = [];
  for (const item of raw.data ?? []) {
    const g = fromGiphy(item);
    if (g) gifs.push(g);
  }
  return { gifs, off: false };
}

/**
 * Resolves a Giphy id to a ChatGif for send. Refuses unknown ids, bad ratings, and missing CDN urls.
 * `off` when the key isn't set; `gone` when Giphy has no such gif; `rated` when it's above pg.
 */
export async function resolveGif(id: unknown): Promise<ChatGif | { error: GiphyError }> {
  if (!isGifId(id)) return { error: "bad" };
  if (!giphyOn()) return { error: "off" };
  const raw = (await giphyGet(`/${id}`, {})) as GiphyOne | null;
  if (!raw?.data) return { error: "gone" };
  const rating = String(raw.data.rating ?? "").toLowerCase();
  if (rating && !GIF_RATINGS.has(rating)) return { error: "rated" };
  const g = fromGiphy(raw.data);
  return g ?? { error: rating && !GIF_RATINGS.has(rating) ? "rated" : "gone" };
}
