/* 데일리 플래너 service worker — offline shell + Web Push */
const CACHE = 'daily-planner-v11';
const SHELL = [
  './', './index.html', './styles.css?v=11', './app.js?v=11', './push-config.js',
  './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => { })).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // pages: stale-while-revalidate — open instantly from cache, refresh in background
  if (req.mode === 'navigate') {
    const network = fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        return caches.open(CACHE)
          .then(c => c.put('./index.html', copy))
          .catch(() => { })
          .then(() => res);
      }
      return res;
    });
    event.respondWith(
      caches.match('./index.html').then(cached => cached || network).catch(() => caches.match('./'))
    );
    event.waitUntil(network.catch(() => { }));
    return;
  }
  // static assets: stale-while-revalidate
  event.respondWith(
    caches.match(req).then(cached => {
      const fetched = fetch(req).then(res => {
        if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res.clone())).catch(() => { });
        return res;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});

/* ───────────── Web Push ───────────── */
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (e) { data = { body: event.data ? event.data.text() : '' }; }

  const title = data.title || '데일리 플래너';
  const body = data.body || data.text || '알림 시간이에요!';
  const options = {
    body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: data.tag || ('dp-' + Date.now()),
    renotify: true,
    silent: false,
    data: { url: data.url || './', todoId: data.todoId || null },
    vibrate: [80, 40, 80]
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ('focus' in c) { c.focus(); if (target && 'navigate' in c) c.navigate(target).catch(() => { }); return; }
      }
      if (clients.openWindow) return clients.openWindow(target);
    })
  );
});

/* 브라우저가 구독을 갱신하면 앱이 다음 실행 때 다시 저장하도록 알림 */
self.addEventListener('pushsubscriptionchange', event => {
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(list => {
      list.forEach(c => c.postMessage({ type: 'push-subscription-change' }));
    })
  );
});
