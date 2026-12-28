// Uygulama dosyaları telefonda da durur: internet yokken açılır, fotoğraf çekilir. Bildirimler de buradan gösterilir.
const CACHE = 'damga-kabuk';
const SHELL = ['/', '/app.js', '/platform.js', '/outbox.js', '/map.js', '/viewer.js', '/story.js', '/countries.js', '/badges.js', '/legal.js', '/atlas.js', '/provinces.js', '/marks.js', '/recap.js', '/look.js', '/style.css', '/ink.png',
  '/figtree-latin.woff2', '/figtree-latin-ext.woff2', '/icon.svg', '/icon-192.png', '/app.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const page = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !(page || SHELL.includes(url.pathname))) return;
  const key = page ? '/' : url.pathname;
  // Önce ağ: yeni sürüm bekletilmez. Ağ yoksa ya da çok yavaşsa telefondaki kopya.
  e.respondWith((async () => {
    const net = fetch(e.request).then(async (r) => {
      if (r.ok && (!page || url.pathname === '/')) await (await caches.open(CACHE)).put(key, r.clone());
      return r;
    });
    const slow = new Promise((ok) => { setTimeout(ok, 5000); }).then(() => caches.match(key)).then((r) => r ?? net);
    try { return await Promise.race([net, slow]); } catch (err) { const kept = await caches.match(key); if (kept) return kept; throw err; }
  })());
});
self.addEventListener('push', (e) => {
  const { title, body, url } = e.data.json();
  e.waitUntil(self.registration.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: url, data: { url } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.location.origin).href;
  e.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (!open) return self.clients.openWindow(url);
    await open.focus();
    return open.navigate(url).catch(() => self.clients.openWindow(url));
  })());
});
