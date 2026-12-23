/*
 * Офлайн-кэш. Файл сразу отдаётся из кэша, а свежая версия подтягивается в фоне
 * и видна при следующем запуске, поэтому после правки data.js менять здесь ничего не нужно.
 * Новый файл приложения нужно добавить в ASSETS.
 */
const CACHE = 'coacalc-v1';
const ASSETS = [
  './', 'index.html', 'style.css', 'data.js', 'calc.js', 'app.js', 'manifest.json',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
];
const urls = new Set(ASSETS.map(a => new URL(a, self.registration.scope).href));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Удаляем только свои старые кэши: на GitHub Pages домен общий с другими проектами
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('coacalc-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !urls.has(url)) return;
  const fresh = caches.open(CACHE).then(async cache => {
    const res = await fetch(url, { cache: 'no-cache' });
    if (res.ok) await cache.put(url, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(url)).then(hit => hit || fresh));
});
