"use client";

// Client calls for chat GIFs (server: /api/gifs/, src/server/giphy.ts). Shared by coach chat and club chat so club
// chat doesn't pull in the whole trainer module.
import { api, readAccount } from "./auth";
import type { GifPick } from "./gifs";

const token = () => readAccount()?.token ?? "";

/** Search or trending GIFs for the chat tray (server proxies Giphy). */
export async function searchGifs(q = "", offset = 0) {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (offset) params.set("offset", String(offset));
  const qs = params.toString();
  return api<{ gifs: GifPick[]; off: boolean }>(`/api/gifs/${qs ? `?${qs}` : ""}`, { token: token() });
}
