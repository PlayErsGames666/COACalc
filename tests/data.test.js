const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Calc = require('../calc.js');
const DATA = require('../data.js');
const LANGS = require('../lang.js');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const find = (list, name) => DATA.lists[list].find(i => i.name === name);

test('у каждой записи корректные имя, уровень, опыт и материалы', () => {
  for (const [list, items] of Object.entries(DATA.lists)) {
    assert.equal(new Set(items.map(i => i.name)).size, items.length, `повтор имени в ${list}`);
    for (const it of items) {
      const where = `${list}/${it.name}`;
      assert.ok(it.level === null || (Number.isInteger(it.level) && it.level >= 1), where);
      assert.ok((it.xp ?? it.xpSmelt) > 0, where);
      for (const n of Object.values(it.materials || {})) assert.ok(n > 0, where);
    }
  }
});

test('каждый режим каждого навыка даёт непустой список, все списки используются', () => {
  const used = new Set();
  for (const s of DATA.skills) for (const m of s.modes) {
    m.groups.forEach(g => used.add(g.list));
    for (const g of Calc.modeGroups(DATA, m)) {
      assert.ok(g.items.length, `${s.id}/${m.id}`);
      for (const it of g.items) assert.ok(it.xp > 0 && LANGS.en.units[it.unit], it.key);
    }
  }
  assert.deepEqual([...used].sort(), Object.keys(DATA.lists).sort());
});

test('бонусы ссылаются на существующие навыки и режимы', () => {
  const ids = new Set(DATA.skills.flatMap(s => [s.id, ...s.modes.map(m => `${s.id}/${m.id}`)]));
  for (const b of DATA.bonuses) for (const f of b.for) assert.ok(ids.has(f), `${b.id}: ${f}`);
});

test('при расхождении с plan.md стоят значения сервера', () => {
  assert.equal(find('woodcutting', 'Stinkwood').level, 77);
  assert.equal(find('bars', 'Iron').materials['Iron Ore'], 3);
  assert.equal(find('bars', 'Magic').xpForge, 26000);
  assert.equal(find('relics', 'Cursed').xp, 4120);
  for (const fish of ['Anchovies', 'Mackerel', 'Squid']) assert.equal(find('cooking', fish).materials.Salt, 1);
});

test('«сбор + варка» = варка + опыт за травы (кроме Liquid Grace)', () => {
  const herbs = Object.fromEntries(DATA.lists.herbs.map(h => [h.name, h.xp]));
  for (const p of DATA.lists.potions) {
    if (!p.materials || p.name === 'Liquid Grace') continue;
    const gather = Object.entries(p.materials).reduce((sum, [m, n]) => sum + (herbs[m] || 0) * n, 0);
    assert.equal(p.xpWithHerbs, p.xp + gather, p.name);
  }
});

test('приложение не обращается к чужим серверам', () => {
  for (const f of ['index.html', 'style.css', 'app.js', 'calc.js', 'lang.js', 'i18n.js', 'sw.js', 'manifest.json']) assert.doesNotMatch(read(f), /https?:\/\/|onrender/, f);
});

test('офлайн-кэш содержит все файлы приложения, и они существуют', () => {
  const assets = [...read('sw.js').match(/ASSETS = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  for (const a of assets) assert.ok(a === './' || fs.existsSync(path.join(root, a)), a);
  const linked = [...read('index.html').matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]);
  const icons = JSON.parse(read('manifest.json')).icons.map(i => i.src);
  const styled = [...read('style.css').matchAll(/url\("([^"]+)"\)/g)].map(m => m[1]);
  for (const f of [...linked, ...icons, ...styled]) assert.ok(assets.includes(f), `${f} нет в sw.js`);
});

test('поля предмета доходят из данных до интерфейса', () => {
  const [group] = Calc.modeGroups(DATA, DATA.skills.find(s => s.id === 'mining').modes[0]);
  const cobalt = group.items.find(i => i.name === 'Cobalt');
  const { respawn, perHour, level, xp } = find('mining', 'Cobalt');
  assert.ok(perHour > 0);
  assert.deepEqual([cobalt.respawn, cobalt.perHour, cobalt.level, cobalt.xp], [respawn, perHour, level, xp]);
});
