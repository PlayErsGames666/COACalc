const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const LANGS = require('../lang.js');
const I18n = require('../i18n.js');
const DATA = require('../data.js');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const flat = (o, prefix = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? flat(v, `${prefix}${k}.`) : [[prefix + k, v]]);
const texts = L => Object.fromEntries(['ui', 'skills', 'modes', 'groups', 'hints', 'tasks', 'notes', 'units'].flatMap(s => flat(L[s], `${s}.`)));
const en = texts(LANGS.en);
const vars = s => (s.match(/\{\w+\}/g) || []).sort().join();

test('есть все нужные языки', () => {
  assert.deepEqual(Object.keys(LANGS).sort(), ['ar', 'de', 'en', 'es', 'fil', 'fr', 'hi', 'id', 'pl', 'pt', 'ru', 'tr', 'vi']);
});

for (const [code, L] of Object.entries(LANGS)) {
  test(`${code}: переведено всё, подстановки и формы слов на месте`, () => {
    const own = texts(L);
    assert.deepEqual(Object.keys(own).sort(), Object.keys(en).sort());
    for (const [k, v] of Object.entries(own)) {
      assert.ok(v.trim(), k);
      assert.equal(vars(v), vars(en[k]), k);
      if (k.startsWith('units.')) assert.equal(v.split('|').length, L.forms.length, k);
      if (code !== 'ru') assert.doesNotMatch(v, /[А-Яа-яЁё]/, k);
      if (code !== 'ar') assert.doesNotMatch(v, /[\u0600-\u06FF]/, k);
      if (code !== 'hi') assert.doesNotMatch(v, /[\u0900-\u097F]/, k);
    }
  });

  test(`${code}: число, записанное приложением, читается обратно без изменений`, () => {
    const T = I18n.create(LANGS, code);
    for (const n of [0, 7, 999, 1000, 1107128, 4536153492]) assert.equal(T.parse(T.fmt(n), true), n);
    for (const n of [0, 2.5, 12.25, 999.5, 1000, 1234.5, 1234567.25]) assert.equal(T.parse(T.fmt(n, 2), false), n, T.fmt(n, 2));
    assert.match(T.fmt(1234567), /^[\d\s.,]+$/);
  });
}

test('ключи из data.js, index.html и app.js есть в переводах', () => {
  const has = k => assert.ok(k in en, k);
  for (const s of DATA.skills) {
    has(`skills.${s.id}`);
    for (const m of s.modes) {
      if (s.modes.length > 1) has(`modes.${m.id}`);
      if (m.hint) has(`hints.${m.hint}`);
      has(`units.${m.unit}`);
      for (const g of m.groups) { if (g.label) has(`groups.${g.label}`); if (g.unit) has(`units.${g.unit}`); }
    }
  }
  for (const b of DATA.bonuses) for (const x of [b, ...(b.options || [])]) if (x.text) has(`ui.${x.text}`); else assert.ok(x.name || x.prefix);
  for (const r of DATA.taskRewards) has(`tasks.${r.id}`);
  for (const it of Object.values(DATA.lists).flat()) if (it.note) has(`notes.${it.note}`);
  for (const [, keys] of read('index.html').matchAll(/data-(?:t|aria)="([^"]+)"/g)) keys.split(' ').filter(k => k !== '%').forEach(k => has(`ui.${k}`));
  for (const [, k] of read('app.js').matchAll(/\bt\('(\w+)'/g)) has(`ui.${k}`);
});

test('формы слов', () => {
  const forms = (code, unit, ns) => { const T = I18n.create(LANGS, code); return ns.map(n => T.unit(unit, n)); };
  assert.deepEqual(forms('ru', 'log', [1, 2, 5, 11, 21, 2769]), ['бревно', 'бревна', 'брёвен', 'брёвен', 'бревно', 'брёвен']);
  assert.deepEqual(forms('pl', 'fish', [1, 2, 5, 12, 22, 21]), ['ryba', 'ryby', 'ryb', 'ryb', 'ryby', 'ryb']);
  assert.deepEqual(forms('ar', 'dish', [1, 2, 5, 11, 100]), ['طبق', 'طبقان', 'أطباق', 'طبقًا', 'طبق']);
  assert.deepEqual(forms('es', 'log', [1, 2, 1000000]), ['tronco', 'troncos', 'troncos']);
  assert.deepEqual(forms('en', 'log', [1, 2769]), ['log', 'logs']);
});

test('ввод: разные разделители и цифры', () => {
  const p = (code, s, integer = false, prefs) => I18n.create(LANGS, code, prefs).parse(s, integer);
  assert.equal(p('de', '1.107.128', true), 1107128);
  assert.equal(p('en', '1,107,128', true), 1107128);
  assert.equal(p('de', '2.5'), 2.5);
  assert.equal(p('de', '2,5'), 2.5);
  assert.equal(p('de', '1.000'), 1000);
  assert.equal(p('ru', '2.5'), 2.5);
  assert.equal(p('en', '1,234.5'), 1234.5);
  assert.equal(p('ar', '١٢٣٤', true), 1234);
  assert.equal(p('ar', '٢٫٥'), 2.5);
  assert.equal(p('ar', '۷۰', true), 70);
  assert.equal(p('hi', '६०', true), 60);
  assert.equal(p('ru', '45,3%'), 45.3);
  assert.equal(p('en', '45.3 %'), 45.3);
  for (const bad of ['', 'abc', '.', '-5']) assert.equal(p('en', bad), null, bad);
});

test('выбор языка по настройкам браузера', () => {
  assert.equal(I18n.detect(LANGS, ['pt-BR', 'en']), 'pt');
  assert.equal(I18n.detect(LANGS, ['uk-UA', 'ru-RU', 'en']), 'ru');
  assert.equal(I18n.detect(LANGS, ['tl-PH']), 'fil');
  assert.equal(I18n.detect(LANGS, ['ja-JP']), 'en');
  assert.equal(I18n.detect(LANGS, undefined), 'en');
  assert.equal(I18n.create(LANGS, 'es', ['es-MX']).fmt(1107128), '1,107,128');
});
