/*
 * Офлайн-кэш. Приложение всегда запускается из кэша, а свежие файлы подтягиваются в фоне
 * и видны при следующем запуске, поэтому после правки data.js или lang.js менять здесь ничего не нужно.
 *
 * Если добавили файл или изменили несколько файлов так, что старые с новыми не работают,
 * впишите файл в ASSETS и увеличьте номер в CACHE: новая версия поставится целиком.
 */
const CACHE = 'coacalc-v4';
const ASSETS = [
  './', 'index.html', 'style.css', 'data.js', 'lang.js', 'i18n.js', 'calc.js', 'app.js', 'manifest.json',
  'icons/skills.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
];
const urls = ASSETS.map(a => new URL(a, self.registration.scope).href);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(urls.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Удаляем только свои старые кэши: на GitHub Pages домен общий с другими проектами
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('coacalc-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Обновляем всё или ничего, иначе в кэше смешаются файлы разных версий
async function refresh() {
  const cache = await caches.open(CACHE);
  const get = url => fetch(url, { cache: 'no-cache' });
  const sw = await (await get(self.location.href)).text();
  if (!sw.includes(`'${CACHE}'`)) return; // вышла новая версия: её поставит новый service worker
  const fresh = await Promise.all(urls.map(get));
  if (fresh.every(r => r.ok)) await Promise.all(fresh.map((r, i) => cache.put(urls[i], r)));
}

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !urls.includes(url)) return;
  if (e.request.mode === 'navigate') e.waitUntil(refresh().catch(() => { /* нет сети */ }));
  e.respondWith(caches.open(CACHE).then(c => c.match(url)).then(hit => hit || fetch(e.request)));
});
