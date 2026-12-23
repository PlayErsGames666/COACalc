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
          respawn: it.respawn, seconds: it.seconds,
          materials: g.uses === 'bar' ? { [`${it.name} Bar`]: 1 } : it.materials,
        }];
      }),
    }));
  }

  const bonusApplies = (bonus, skillId, modeId) => bonus.for.includes(skillId) || bonus.for.includes(`${skillId}/${modeId}`);

  const materialsFor = (materials, count) => Object.entries(materials || {}).map(([name, n]) => ({ name, count: n * count }));

  /*
   * Оценка времени сбора: одна жила или дерево даёт один ресурс за один цикл инструмента, потом восстанавливается.
   * При обходе nodes точек действие занимает (инструмент + респаун) / nodes, но не меньше цикла инструмента.
   */
  const gatherSeconds = (count, toolSeconds, respawn, nodes) =>
    count * Math.max(toolSeconds, (toolSeconds + respawn) / Math.max(1, nodes));

  function petResult(petXp, playerCombatXp, share, maxLevel) {
    const gained = Math.floor(playerCombatXp * share);
    return { gained, level: levelForXp(petXp + gained, maxLevel) };
  }

  // 1 бревно, 2 бревна, 5 брёвен
  function plural(n, [one, few, many]) {
    const d = n % 10, h = n % 100;
    if (d === 1 && h !== 11) return one;
    return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
  }

  function duration(seconds) {
    if (seconds < 60) return `${Math.ceil(seconds)} с`;
    const min = Math.ceil(seconds / 60);
    if (min < 60) return `${min} мин`;
    const h = Math.floor(min / 60);
    if (h < 48) return min % 60 ? `${h} ч ${min % 60} мин` : `${h} ч`;
    const d = Math.floor(h / 24);
    return h % 24 ? `${d} д ${h % 24} ч` : `${d} д`;
  }

  return { MAX_LEVEL, XP, clamp, xpForLevel, levelForXp, multiplier, actions, modeGroups, bonusApplies, materialsFor, gatherSeconds, petResult, plural, duration };
})();

if (typeof module !== 'undefined') module.exports = Calc;
