// Offline: the app page and its build files are cached so workouts run with no signal.
//
// Two caches (docs/decisions/desktop-layout.md "The installed web app"):
//   SHELL  what the app needs offline: its page, the hashed build files, the rep-counting runtime and model, the
//          voice model and the icons. Never trimmed, and it keeps its old name so an update doesn't empty it.
//   PAGES  website pages and pictures seen along the way, newest PAGES_MAX only.
// A website page that isn't cached gets a small offline page in its own language, never the app's page.
const SHELL = "liftsmith-v1";
const PAGES = "liftsmith-pages-v1";
const PAGES_MAX = 60;

/** Hashed build files and the versioned rep-counting runtime and model never change: cache first. */
const fixed = (path) => path.startsWith("/_next/static/") || path.startsWith("/mediapipe/");
/** The app's page, its voice model and the files at the root (icons, the manifest): kept in SHELL. */
const shell = (path) => path === "/app" || path.startsWith("/app/") || path.startsWith("/piper/") || /^\/[^/]+\.[a-z0-9]+$/i.test(path);
/** Never kept: the API, and the admin panel, whose pages hold staff-only data. */
const skipped = (path) => path.startsWith("/api/") || path === "/admin" || path.startsWith("/admin/");

// The offline page's words in the website's ten languages (src/lib/siteLang.ts). The language is the page's own
// (/es/…, /ja/…), else the browser's, else English. swOffline.test.ts fails when a language is missing.
const OFFLINE = {
  en: ["You're offline", "This page needs a connection. The app still works: your workouts are saved on this device.", "Open the app", "Try again"],
  es: ["Estás sin conexión", "Esta página necesita conexión. La app sigue funcionando: tus entrenamientos están guardados en este dispositivo.", "Abrir la app", "Reintentar"],
  fr: ["Vous êtes hors ligne", "Cette page a besoin d'une connexion. L'appli fonctionne toujours : vos séances sont enregistrées sur cet appareil.", "Ouvrir l'appli", "Réessayer"],
  de: ["Du bist offline", "Diese Seite braucht eine Verbindung. Die App funktioniert weiter: Deine Workouts sind auf diesem Gerät gespeichert.", "App öffnen", "Erneut versuchen"],
  it: ["Sei offline", "Questa pagina ha bisogno di una connessione. L'app funziona comunque: i tuoi allenamenti sono salvati su questo dispositivo.", "Apri l'app", "Riprova"],
  ja: ["オフラインです", "このページの表示には接続が必要です。アプリはそのまま使えます。ワークアウトはこの端末に保存されています。", "アプリを開く", "再試行"],
  pt: ["Você está offline", "Esta página precisa de conexão. O app continua funcionando: seus treinos estão salvos neste dispositivo.", "Abrir o app", "Tentar de novo"],
  ko: ["오프라인 상태입니다", "이 페이지는 인터넷 연결이 필요합니다. 앱은 계속 사용할 수 있으며, 운동 기록은 이 기기에 저장되어 있습니다.", "앱 열기", "다시 시도"],
  pl: ["Jesteś offline", "Ta strona wymaga połączenia. Aplikacja działa dalej: Twoje treningi są zapisane na tym urządzeniu.", "Otwórz aplikację", "Spróbuj ponownie"],
  tr: ["Çevrimdışısın", "Bu sayfa için bağlantı gerekiyor. Uygulama çalışmaya devam ediyor: antrenmanların bu cihazda kayıtlı.", "Uygulamayı aç", "Tekrar dene"],
};

function offlineLang(path) {
  const first = path.split("/")[1];
  if (OFFLINE[first]) return first;
  for (const tag of self.navigator?.languages ?? []) {
    const code = String(tag).slice(0, 2).toLowerCase();
    if (OFFLINE[code]) return code;
  }
  return "en";
}

/** The offline page: plain HTML with its own styles, no scripts, and a policy that lets it load nothing but our icon. */
function offlinePage(path) {
  const lang = offlineLang(path);
  const [title, body, open, again] = OFFLINE[lang];
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>
:root{color-scheme:dark light;--bg:#080b10;--card:#18202b;--line:#232d3a;--ink:#eef2f7;--muted:#94a1b2;--btn:linear-gradient(135deg,#5b9cff,#9b86ff);--btn-ink:#06122a}
@media (prefers-color-scheme:light){:root{--bg:#f4f6f9;--card:#fff;--line:#d3dae3;--ink:#0e1621;--muted:#4b5868;--btn:linear-gradient(135deg,#1d4fc4,#4a3fc9);--btn-ink:#fff}}
*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:1.25rem;background:var(--bg);color:var(--ink);font:1rem/1.5 system-ui,-apple-system,Roboto,sans-serif}
main{width:100%;max-width:26rem;padding:2rem 1.5rem;border:1px solid var(--line);border-radius:1.25rem;background:var(--card);text-align:center}
img{width:4rem;height:4rem}h1{margin:1rem 0 .5rem;font-size:1.75rem;font-weight:800;letter-spacing:-.02em;line-height:1.2}p{margin:0 0 1.5rem;color:var(--muted)}
a{display:block;min-height:2.75rem;padding:.75rem 1rem;border-radius:.875rem;font-weight:700;text-decoration:none}a+a{margin-top:.75rem}
.go{background:var(--btn);color:var(--btn-ink)}.again{border:1px solid var(--line);color:var(--ink)}a:focus-visible{outline:3px solid #4c8dff;outline-offset:2px}
</style></head><body><main><img src="/icon.svg" alt=""><h1>${title}</h1><p>${body}</p><a class="go" href="/app/">${open}</a><a class="again" href="">${again}</a></main></body></html>`;
  return new Response(html, {
    status: 503,
    statusText: "Offline",
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'",
    },
  });
}

/** Keeps only the newest `max` entries (a cache lists its entries oldest first). */
async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((k) => cache.delete(k)));
}

/** Stores a good, whole answer; a 404, a redirect or part of a file is never kept. */
async function keep(name, request, res) {
  if (res.status !== 200 || res.type === "opaque") return;
  const cache = await caches.open(name);
  await cache.put(request, res);
  if (name === PAGES) await trim(PAGES, PAGES_MAX);
}

function fromNetwork(e, name) {
  return fetch(e.request).then((res) => {
    e.waitUntil(keep(name, e.request, res.clone()).catch(() => {}));
    return res;
  });
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(["/app/", "/icon.svg"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((k) => k !== SHELL && k !== PAGES).map((k) => caches.delete(k)));
      // Before there were two caches, website pages went into SHELL with no limit: let those go.
      const cache = await caches.open(SHELL);
      const old = (await cache.keys()).filter((r) => {
        const path = new URL(r.url).pathname;
        return !fixed(path) && !shell(path);
      });
      await Promise.all(old.map((r) => cache.delete(r)));
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || skipped(url.pathname)) return;
  if (fixed(url.pathname)) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fromNetwork(e, SHELL)));
    return;
  }
  const page = e.request.mode === "navigate";
  if (shell(url.pathname)) {
    // The app: network first, the kept copy when there's no signal (any app address opens the one app page).
    e.respondWith(
      fromNetwork(e, SHELL).catch(() =>
        caches.match(e.request).then((hit) => hit || (page && url.pathname.startsWith("/app") ? caches.match("/app/") : undefined) || Response.error()),
      ),
    );
    return;
  }
  // The website: network first, then the kept copy, then the offline page (for a page) or a plain failure.
  e.respondWith(
    fromNetwork(e, PAGES).catch(() => caches.match(e.request).then((hit) => hit || (page ? offlinePage(url.pathname) : Response.error()))),
  );
});

/** The app's own windows first, the one in front first of those. */
function pickWindow(list) {
  const app = list.filter((c) => new URL(c.url).pathname.startsWith("/app"));
  return app.find((c) => c.focused) || app.find((c) => c.visibilityState === "visible") || app[0] || null;
}

// A tap on the workout notification brings the app to the front on the screen the notification names. An open app
// is told to go there (App.tsx listens), so the page isn't loaded again in the middle of a workout.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const to = new URL(e.notification.data?.url || "/app/", location.origin).href;
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (list) => {
      const win = pickWindow(list);
      if (!win) return self.clients.openWindow(to);
      const front = await win.focus().catch(() => win);
      if (front.url !== to) front.postMessage({ type: "liftsmith:open", url: to });
      return front;
    }),
  );
});
