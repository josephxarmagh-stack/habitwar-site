// Only the static, account-free retry page is stored. Never cache a response
// to the player's request (including authentication callbacks or API reads).
const version = 'hw-offline-v1';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.add('/offline.html')));
});
self.addEventListener('fetch', event => {
  const r = event.request;
  if (r.method !== 'GET' || r.mode !== 'navigate') return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin || url.search || !['/', '/app', '/app/'].includes(url.pathname)) return;
  event.respondWith(fetch(r).catch(async () => {
    const page = await (await caches.open(version)).match('/offline.html');
    return page || Response.error();
  }));
});
