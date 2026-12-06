import { APP_PATH } from "./site";

// A tap on a web notification while the app is already open (public/sw.js "notificationclick"): the service worker
// brings the window to the front and posts { type: "liftsmith:open", url }, and App.tsx moves to that screen by its
// hash, like an App Link, so a workout in progress isn't loaded again.

export const SW_OPEN = "liftsmith:open";

/** The app screen (a `#/…` hash) a service worker message names, or null when it isn't one for this app. */
export function swOpenHash(data: unknown, origin: string): string | null {
  if (!data || typeof data !== "object") return null;
  const { type, url } = data as { type?: unknown; url?: unknown };
  if (type !== SW_OPEN || typeof url !== "string") return null;
  let u: URL;
  try {
    u = new URL(url, origin);
  } catch {
    return null;
  }
  if (u.origin !== origin) return null;
  const path = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
  if (!path.startsWith(APP_PATH)) return null;
  return u.hash.startsWith("#/") ? u.hash : "#/today";
}
