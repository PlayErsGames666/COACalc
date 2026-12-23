const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
const NEW = 'Wed, 23 Dec 2026 17:01:34 GMT', OLD = 'Wed, 23 Dec 2026 16:50:06 GMT';

// Запускает событие sw.js с подставными сетью и кэшем. reply(имя файла) меняет ответ сервера.
async function run(event, reply = () => ({}), host = 'user.github.io') {
  const scope = `https://${host}/app/`, on = {}, saved = [];
  vm.runInNewContext(source, {
    URL, Request, Promise, Date, Math, Error,
    self: { location: new URL(scope + 'sw.js'), registration: { scope }, skipWaiting() {}, addEventListener: (n, f) => { on[n] = f; } },
    caches: { open: async () => ({ put: async url => saved.push(url), match: async () => 'из кэша' }) },
    fetch: async url => {
      const { status = 200, time = NEW, body = source } = reply(url.slice(scope.length));
      return new Response(body, { status, headers: time ? { 'last-modified': time } : {} });
    },
  });
  let work, answer;
  on[event]({ request: { url: scope, method: 'GET', mode: 'navigate' }, waitUntil: p => { work = p; }, respondWith: p => { answer = p; } });
  const error = await work.then(() => null, e => e.message);
  return { saved: saved.length, error, answer: await answer };
}

test('sw: файлы одной публикации кэшируются все', async () => {
  const { saved, error } = await run('install', f => (f === 'app.js' ? { time: 'Wed, 23 Dec 2026 17:01:32 GMT' } : {}));
  assert.equal(error, null);
  assert.ok(saved >= 10);
});

test('sw: смесь старых и новых файлов не попадает в кэш', async () => {
  for (const f of ['app.js', 'calc.js', 'sw.js', 'icons/skills.png']) {
    const mixed = name => (name === f ? { time: OLD } : {});
    const install = await run('install', mixed);
    assert.equal(install.saved, 0, f);
    assert.match(install.error, /разных публикаций/);
    assert.deepEqual(await run('fetch', mixed), { saved: 0, error: null, answer: 'из кэша' });
  }
});

test('sw: недоступный файл или чужой номер версии отменяют обновление', async () => {
  assert.equal((await run('install', f => (f === 'data.js' ? { status: 404 } : {}))).saved, 0);
  assert.equal((await run('fetch', f => (f === 'sw.js' ? { body: "const CACHE = 'coacalc-v999';" } : {}))).saved, 0);
});

test('sw: на другом хостинге время файлов не проверяется', async () => {
  assert.ok((await run('install', f => ({ time: f === 'app.js' ? OLD : f === 'calc.js' ? null : NEW }), 'example.org')).saved >= 10);
});
