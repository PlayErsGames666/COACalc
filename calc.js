/* Расчёты калькулятора. Без DOM и без игровых цифр: данные приходят из data.js. */
const Calc = (() => {
  const MAX_LEVEL = 120;

  // XP[L - 1] — всего опыта на уровне L
  const XP = [0];
  for (let L = 1; L < MAX_LEVEL; L++) XP[L] = XP[L - 1] + Math.floor(35 * 2 ** ((L + 1) / 5));

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const xpForLevel = level => XP[clamp(level, 1, MAX_LEVEL) - 1];

  function levelForXp(xp, maxLevel = MAX_LEVEL) {
    let level = 1;
    while (level < maxLevel && XP[level] <= xp) level++;
    return level;
  }

  // Процент внутри уровня, как в игре: 0 — уровень только что взят. На последнем уровне всегда 0.
  function levelPercent(xp) {
    const level = levelForXp(xp);
    if (level === MAX_LEVEL) return 0;
    // Округляем до сотых, но до 100 не дотягиваем: это уже следующий уровень
    return Math.min(99.99, Math.round((xp - XP[level - 1]) / (XP[level] - XP[level - 1]) * 1e4) / 100);
  }
  function xpForPercent(level, pct) {
    const from = xpForLevel(level), size = xpForLevel(level + 1) - from;
    return from + clamp(Math.round(size * pct / 100), 0, Math.max(0, size - 1));
  }

  // Цель по умолчанию — следующий десяток уровней: 60 → 70, 75 → 80
  const nextGoal = xp => xpForLevel(Math.floor(levelForXp(xp) / 10) * 10 + 10);

  /*
   * Уровень и цель после выбора предмета. own — XP, введённый вручную (0 = не вводили).
   * Введённое сохраняется, если его хватает; иначе берётся минимальный уровень предмета и следующий десяток.
   */
  function fitLevels(ownCur, ownTarget, itemLevel) {
    const cur = Math.max(ownCur, xpForLevel(itemLevel));
    return { cur, target: ownTarget > cur ? ownTarget : nextGoal(cur) };
  }

  // Бонусы перемножаются: [50, 5] → 1,5 × 1,05 = 1,575
  const multiplier = pcts => pcts.reduce((m, pct) => m * (1 + pct / 100), 1);

  // Округление вверх, при котором погрешность дробей не добавляет лишнее действие
  function ceilSafe(q) {
    const r = Math.round(q);
    return Math.abs(q - r) <= q * Number.EPSILON * 8 ? r : Math.ceil(q);
  }

  // extraXp — прибавка за действие, на которую бонусы не действуют (награда за задание)
  function actions(curXp, targetXp, baseXp, pcts = [], extraXp = 0) {
    const need = Math.max(0, targetXp - curXp);
    if (need === 0) return 0;
    const per = baseXp * multiplier(pcts) + extraXp;
    return per > 0 ? ceilSafe(need / per) : Infinity;
  }

  // Предметы режима с уже посчитанным опытом; предметы без опыта в этом режиме пропускаются
  function modeGroups(data, mode) {
    return mode.groups.map(g => ({
      label: g.label || '',
      items: data.lists[g.list].flatMap((it, i) => {
        const parts = (g.xp || ['xp']).map(key => it[key]);
        if (parts.some(x => !x)) return [];
        return [{
          key: `${g.list}:${it.name}`, name: it.name, level: it.level, gold: it.gold, note: it.note,
          xp: parts.reduce((a, b) => a + b, 0),
          unit: g.unit || mode.unit,
          respawn: it.respawn, perHour: it.perHour, seconds: it.seconds,
          materials: g.uses === 'bar' ? { [`${it.name} Bar`]: 1 } : it.materials,
        }];
      }),
    }));
  }

  const bonusApplies = (bonus, skillId, modeId) => bonus.for.includes(skillId) || bonus.for.includes(`${skillId}/${modeId}`);

  const materialsFor = (materials, count) => Object.entries(materials || {}).map(([name, n]) => ({ name, count: n * count }));

  /*
   * Ожидаемая добыча в час по чужому замеру: быстрее кирка — чаще удары, выше уровень — чаще удар удачный.
   * Между 1 уровнем и уровнем замера шанс растёт равномерно, дальше не меняем: данных нет.
   */
  function gatherRate(perHour, toolSeconds, level, test) {
    const progress = clamp((level - 1) / (test.level - 1), 0, 1);
    return perHour * (test.toolSeconds / toolSeconds) * (test.lowLevelShare + (1 - test.lowLevelShare) * progress);
  }

  function petResult(petXp, playerCombatXp, share, maxLevel) {
    const gained = Math.floor(playerCombatXp * share);
    return { gained, level: levelForXp(petXp + gained, maxLevel) };
  }

  // Длительность частями: 5400 → [[1, 'hour'], [30, 'minute']]
  function duration(seconds) {
    if (seconds < 60) return [[Math.ceil(seconds), 'second']];
    const min = Math.ceil(seconds / 60), h = Math.floor(min / 60);
    const parts = min < 60 ? [[min, 'minute']]
      : h < 48 ? [[h, 'hour'], [min % 60, 'minute']]
      : [[Math.floor(h / 24), 'day'], [h % 24, 'hour']];
    return parts.filter(([n]) => n);
  }

  return { MAX_LEVEL, XP, clamp, xpForLevel, levelForXp, levelPercent, xpForPercent, nextGoal, fitLevels, multiplier, actions, modeGroups, bonusApplies, materialsFor, gatherRate, petResult, duration };
})();

if (typeof module !== 'undefined') module.exports = Calc;
