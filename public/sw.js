// Offline play after the first visit. Network first so updates are never stuck behind the cache.
const CACHE = 'echo-isle-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// the first visit loads the page before this worker is in charge: the page then lists what it used
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.cache)) return;
  const mine = e.data.cache.filter((u) => new URL(u).origin === location.origin);
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(mine)).catch(() => {}));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreVary: true }).then((hit) => hit ?? Response.error())),
  );
});
