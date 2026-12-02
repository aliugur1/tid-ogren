// Offline shell: static assets cache-first, pages network-first with cache fallback.
// Videos are never cached (large, and served with Range requests).
const CACHE = "tid-ogren-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add("/")).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

const store = async (req, res) => {
  if (res.ok) (await caches.open(CACHE)).put(req, res.clone());
  return res;
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || req.headers.has("range")) return;
  if (/\.(mp4|webm|mov)$/.test(url.pathname)) return;

  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => store(req, r)).catch(async () => (await caches.match(req)) ?? (await caches.match("/")) ?? Response.error()));
  } else {
    e.respondWith(caches.match(req).then((hit) => hit ?? fetch(req).then((r) => store(req, r))));
  }
});
