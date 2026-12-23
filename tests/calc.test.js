const test = require('node:test');
const assert = require('node:assert/strict');
const Calc = require('../calc.js');
const DATA = require('../data.js');

const lvl = Calc.xpForLevel;
const maple = DATA.lists.woodcutting.find(i => i.name === 'Maple Logs');

test('XP на уровне 99 и 120', () => {
  assert.equal(lvl(99), 246809111);
  assert.equal(lvl(120), 4536153492);
});

test('XP на остальных уровнях из таблицы plan.md', () => {
  const table = { 1: 0, 10: 768, 20: 4008, 30: 16982, 40: 68892, 50: 276536, 60: 1107128, 70: 4429503, 80: 17719014, 90: 70877064, 100: 283509271, 110: 1134038112 };
  for (const [level, xp] of Object.entries(table)) assert.equal(lvl(+level), xp, `уровень ${level}`);
});

test('уровень по XP: границы и потолок', () => {
  for (let L = 2; L <= 120; L++) {
    assert.equal(Calc.levelForXp(lvl(L)), L);
    assert.equal(Calc.levelForXp(lvl(L) - 1), L - 1);
  }
  assert.equal(Calc.levelForXp(0), 1);
  assert.equal(Calc.levelForXp(1e12), 120);
  assert.equal(Calc.levelForXp(1e12, 110), 110);
});

test('Woodcutting 60→70 на Maple без бонусов = 2769', () => {
  assert.equal(Calc.actions(lvl(60), lvl(70), maple.xp), 2769);
});

test('Maple с бонусами: полный элитный сет 2473, вместе с World Boost 1649', () => {
  assert.equal(Calc.actions(lvl(60), lvl(70), maple.xp, [12]), 2473);
  assert.equal(Calc.actions(lvl(60), lvl(70), maple.xp, [12, 50]), 1649);
});

test('бонусы перемножаются, а не складываются', () => {
  assert.ok(Math.abs(Calc.multiplier([50, 5]) - 1.575) < 1e-12);
  assert.equal(Calc.multiplier([]), 1);
});

test('округление: погрешность дробей не добавляет действие, реальный остаток добавляет', () => {
  assert.equal(Calc.actions(0, 1050, 10, [5]), 100);
  assert.equal(Calc.actions(0, 1051, 10, [5]), 101);
  for (const n of [7, 1234567, 400000001]) assert.equal(Calc.actions(0, n * 63, 40, [50, 5]), n);
  assert.equal(Calc.actions(0, 63 * 1e6 + 1, 40, [50, 5]), 1e6 + 1);
});

test('цель достигнута → 0, опыта нет → бесконечность', () => {
  assert.equal(Calc.actions(500, 500, 10), 0);
  assert.equal(Calc.actions(900, 500, 0), 0);
  assert.equal(Calc.actions(0, 500, 0), Infinity);
});

test('награда за задание прибавляется после бонусов', () => {
  // 100 × 1,5 + 50 = 200 за убийство
  assert.equal(Calc.actions(0, 2000, 100, [50], 50), 10);
});

test('материалы', () => {
  assert.deepEqual(Calc.materialsFor({ 'Iron Ore': 2, Coal: 1 }, 10), [{ name: 'Iron Ore', count: 20 }, { name: 'Coal', count: 10 }]);
});

test('добыча в час: в условиях замера равна замеру, хуже кирка или уровень — меньше', () => {
  const rate = (tool, level) => Calc.gatherRate(659, tool, level, DATA.gatherTest);
  assert.equal(rate(0.8, 95), 659);
  assert.equal(rate(0.8, 120), 659); // выше уровня замера данных нет
  assert.ok(Math.abs(rate(1.6, 95) - 659 / 2) < 1e-9);
  assert.ok(Math.abs(rate(0.8, 1) - 659 * 2 / 3) < 1e-9);
  assert.ok(rate(0.8, 60) > rate(0.8, 30));
});

test('оценка добычи не дальше чем в полтора раза от независимого замера ReddRewka', () => {
  // Varaxite Pickaxe (1 с), для неё нужен 70 уровень
  for (const [ore, seen] of [['Cobalt', 360], ['Varaxium', 314], ['Coal', 1376]]) {
    const est = Calc.gatherRate(DATA.lists.mining.find(i => i.name === ore).perHour, 1, 70, DATA.gatherTest);
    assert.ok(Math.max(est / seen, seen / est) < 1.5, `${ore}: ${Math.round(est)} и ${seen}`);
  }
});

test('питомец получает 1/5 и не выше 110 уровня', () => {
  assert.deepEqual(Calc.petResult(0, lvl(10) * 5, DATA.petShare, DATA.petMaxLevel), { gained: 768, level: 10 });
  assert.equal(Calc.petResult(0, 1e12, DATA.petShare, DATA.petMaxLevel).level, 110);
});

test('длительность', () => {
  assert.deepEqual([5, 60, 3600, 5400, 172800, 180000].map(Calc.duration), [
    [[5, 'second']], [[1, 'minute']], [[1, 'hour']], [[1, 'hour'], [30, 'minute']], [[2, 'day']], [[2, 'day'], [2, 'hour']],
  ]);
});

test('выбор предмета: минимальный уровень и следующий десяток', () => {
  const levels = (own, goal, item) => { const r = Calc.fitLevels(own, goal, item); return [Calc.levelForXp(r.cur), Calc.levelForXp(r.target)]; };
  assert.deepEqual(levels(0, 0, 1), [1, 10]);
  assert.deepEqual(levels(0, 0, 60), [60, 70]);
  assert.deepEqual(levels(0, 0, 75), [75, 80]);
  assert.deepEqual(levels(0, 0, 100), [100, 110]);
  assert.deepEqual(levels(lvl(45), 0, 60), [60, 70]); // введённого не хватает
  assert.deepEqual(levels(lvl(85), 0, 60), [85, 90]); // введённого хватает
  assert.deepEqual(levels(0, lvl(99), 60), [60, 99]); // своя цель остаётся
  assert.deepEqual(levels(0, lvl(50), 60), [60, 70]); // своя цель уже позади
  assert.equal(Calc.fitLevels(lvl(60) + 123, 0, 60).cur, lvl(60) + 123); // точный XP не теряется
  assert.equal(Calc.nextGoal(lvl(119)), lvl(120));
  assert.equal(Calc.nextGoal(lvl(120)), lvl(120));
});

test('процент внутри уровня', () => {
  assert.equal(Calc.levelPercent(lvl(60)), 0);
  assert.equal(Calc.xpForPercent(60, 0), lvl(60));
  assert.equal(Calc.xpForPercent(60, 50), lvl(60) + Math.round((lvl(61) - lvl(60)) / 2));
  // введённый процент показывается тем же, пока опыта на уровень хватает для сотых
  for (const level of [40, 60, 99, 119]) for (const pct of [0.1, 12.34, 45.3, 99.9, 99.99]) {
    const xp = Calc.xpForPercent(level, pct);
    assert.equal(Calc.levelForXp(xp), level);
    assert.equal(Calc.levelPercent(xp), pct);
  }
  // процент никогда не переводит на следующий уровень
  for (let level = 1; level < 120; level++) assert.equal(Calc.levelForXp(Calc.xpForPercent(level, 100)), level);
  for (let level = 2; level <= 120; level++) assert.ok(Calc.levelPercent(lvl(level) - 1) < 100);
  assert.equal(Calc.levelPercent(lvl(120)), 0);
  assert.equal(Calc.xpForPercent(120, 50), lvl(120));
});
