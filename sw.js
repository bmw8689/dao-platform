// 共投社 PWA Service Worker
// 策略：页面导航走网络优先（保证拿到新版本，离线回退缓存）；静态资源缓存优先（提速+离线）
const CACHE = 'gongtoushe-v2';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg', './assets/wechat-pay.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isNav = req.mode === 'navigate' || (req.destination === 'document');
  if (isNav) {
    e.respondWith(
      fetch(req).then(r => {
        const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp));
        return r;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(hit => {
      const refresh = fetch(req).then(r => {
        if (r.ok && new URL(req.url).origin === location.origin) {
          const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp));
        }
        return r;
      }).catch(() => hit);
      return hit || refresh;
    })
  );
});
