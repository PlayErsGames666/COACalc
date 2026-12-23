/*
 * Офлайн-кэш. Приложение всегда запускается из кэша, а свежие файлы подтягиваются в фоне
 * и видны при следующем запуске, поэтому после правки data.js или lang.js менять здесь ничего не нужно.
 *
 * Если добавили файл или изменили несколько файлов так, что старые с новыми не работают,
 * впишите файл в ASSETS и увеличьте номер в CACHE: новая версия поставится целиком.
 */
const CACHE = 'coacalc-v5';
const ASSETS = [
  './', 'index.html', 'style.css', 'data.js', 'lang.js', 'i18n.js', 'calc.js', 'app.js', 'manifest.json',
  'icons/skills.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
];
const urls = ASSETS.map(a => new URL(a, self.registration.scope).href);

/*
 * Скачивает все файлы и кладёт их в кэш: всё или ничего, иначе смешаются файлы разных версий.
 * После публикации GitHub Pages несколько минут отдаёт вперемешку старые и новые копии. Last-Modified там —
 * время публикации, общее для всех файлов (разброс 1–2 с), по нему и видно смесь. Тогда бросаем ошибку:
 * остаётся прежняя рабочая версия, а при следующем запуске будет новая попытка.
 */
async function load(cache) {
  const all = await Promise.all([self.location.href, ...urls].map(u => fetch(u, { cache })));
  if (!all.every(r => r.ok)) throw new Error('Не все файлы скачались');
  if (self.location.hostname.endsWith('.github.io')) {
    const times = all.map(r => Date.parse(r.headers.get('last-modified')));
    if (Math.max(...times) - Math.min(...times) > 20000) throw new Error('Файлы из разных публикаций');
  }
  const [sw, ...files] = all;
  if (!(await sw.text()).includes(`'${CACHE}'`)) throw new Error('Вышла другая версия, её поставит её service worker');
  const c = await caches.open(CACHE);
  await Promise.all(files.map((r, n) => c.put(urls[n], r)));
}

self.addEventListener('install', e => {
  e.waitUntil(load('reload').then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Удаляем только свои старые кэши: на GitHub Pages домен общий с другими проектами
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('coacalc-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !urls.includes(url)) return;
  if (e.request.mode === 'navigate') e.waitUntil(load('no-cache').catch(() => { /* нет сети или публикация ещё не разошлась */ }));
  e.respondWith(caches.open(CACHE).then(c => c.match(url)).then(hit => hit || fetch(e.request)));
});
