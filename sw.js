/* FTGM Tools Service Worker
   Strategy:
   - js/config/tools.config.js  -> NETWORK FIRST, cache: no-store (always fresh from server)
   - HTML navigations           -> network first, cached page as offline fallback
   - All other same-origin assets (icons, css, js, sounds, manifest) -> CACHE FIRST (fast, offline-ready)
   Existing caches are kept — nothing is cleared automatically. */
const CACHE = "ftgm-tools-v10";
const ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/app.js",
  "./js/pwa.js",
  "./js/guard.js",
  "./js/firebase.js",
  "./icons/ftgm-logo.png",
  "./sounds/click.wav",
  "./manifest.json",
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  // Pre-cache core assets; tools.config.js is intentionally NOT pre-cached.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).catch(() => {}));
});

self.addEventListener("activate", (e) => {
  // Take control immediately, but DO NOT delete old caches.
  e.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  // HTML navigations: always network-first so page updates land immediately.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).catch(() => caches.match("./index.html"))
    );
    return;
  }

  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Tools configuration: ALWAYS hit the network (no-store) so newly added
  // or updated tools appear on every refresh without clearing site data.
  // The cached copy is only a fallback when the device is offline.
  if (url.pathname.indexOf("/js/config/tools.config.js") !== -1) {
    e.respondWith(
      fetch(new Request(req.url, { cache: "no-store" }))
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Everything else: cache-first from the active cache version.
  e.respondWith(
    caches.open(CACHE).then((c) =>
      c.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              c.put(req, copy).catch(() => {});
            }
            return res;
          })
      )
    )
  );
});
