// 共投社 PWA Service Worker：静态资源缓存优先，支持离线使用
const CACHE = 'gongtoushe-v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg', './assets/wechat-pay.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit =>
      hit || fetch(e.request).then(r => {
        if (r.ok && new URL(e.request.url).origin === location.origin) {
          const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp));
        }
        return r;
      }).catch(() => caches.match('./index.html'))
    )
  );
});
