/* Интерфейс: состояние, поля и вывод. Формулы — calc.js, цифры — data.js. */
(() => {
  const DATA = GAME_DATA;
  const STORE = 'coacalc-v1';
  const HUES = { mining: 215, woodcutting: 145, fishing: 195, cooking: 22, smithing: 4, crafting: 38, alchemy: 285, spellbinding: 255, combat: 345 };
  const $ = id => document.getElementById(id);
  const fmt = (n, digits = 0) => n.toLocaleString('ru-RU', { maximumFractionDigits: digits });
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  // ---------- Состояние ----------
  const MAX_XP = Calc.xpForLevel(DATA.maxLevel);
  const skillDefaults = () => ({ cur: 0, target: Calc.xpForLevel(10), mode: '', items: {}, options: {} });

  function load() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { /* нет доступа или повреждено — начинаем заново */ }
    const number = (v, def, max) => Number.isFinite(v) ? Calc.clamp(v, 0, max) : def;
    const skills = {};
    for (const { id } of DATA.skills) {
      const p = isObject(s.skills) && isObject(s.skills[id]) ? s.skills[id] : {}, d = skillDefaults();
      skills[id] = {
        cur: number(p.cur, d.cur, MAX_XP), target: number(p.target, d.target, MAX_XP), mode: p.mode || '',
        items: isObject(p.items) ? p.items : {}, options: isObject(p.options) ? p.options : {},
      };
    }
    return {
      skill: DATA.skills.some(x => x.id === s.skill) ? s.skill : 'mining',
      skills,
      bonuses: isObject(s.bonuses) ? s.bonuses : {},
      customBonus: number(s.customBonus, 0, 1000),
      tool: DATA.tools[s.tool] ? s.tool : 0,
      nodes: Math.max(1, number(s.nodes, 1, 99)),
      task: DATA.taskRewards.some(t => t.id === s.task) ? s.task : 'none',
      customXp: number(s.customXp, 0, 1e9),
      petXp: number(s.petXp, 0, Calc.xpForLevel(DATA.petMaxLevel)),
    };
  }
  const state = load();
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* приватный режим */ } };

  const skill = () => DATA.skills.find(s => s.id === state.skill);
  const saved = () => state.skills[state.skill];
  const mode = () => skill().modes.find(m => m.id === saved().mode) || skill().modes[0];
  const taskOn = () => state.task !== 'none';

  // ---------- Поля ----------
  const el = (tag, props = {}, ...children) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...children);
    return n;
  };
  const parse = text => {
    const t = text.replace(/\s/g, '').replace(',', '.');
    return /^\d*\.?\d+$|^\d+\.$/.test(t) ? Number(t) : null;
  };
  // Поле с фокусом не трогаем, чтобы не сбивать ввод
  const show = (input, text) => { if (document.activeElement !== input) input.value = text; };

  function bindNumber(id, min, max, set, integer = true) {
    const input = $(id);
    input.addEventListener('input', () => {
      const n = parse(input.value);
      if (n === null) return;
      set(Calc.clamp(integer ? Math.floor(n) : n, min, max));
      update();
    });
    input.addEventListener('focus', () => input.select());
    input.addEventListener('blur', syncFields);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
  }

  function syncFields() {
    const s = saved();
    show($('cur-level'), String(Calc.levelForXp(s.cur)));
    show($('cur-xp'), fmt(s.cur));
    show($('target-level'), String(Calc.levelForXp(s.target)));
    show($('target-xp'), fmt(s.target));
    show($('nodes'), String(state.nodes));
    show($('custom-bonus'), fmt(state.customBonus, 2));
    show($('custom-xp'), fmt(state.customXp, 2));
    show($('pet-level'), String(Calc.levelForXp(state.petXp, DATA.petMaxLevel)));
    show($('pet-xp'), fmt(state.petXp));
  }

  // ---------- Выбор предмета ----------
  const CUSTOM = 'custom';
  function currentItem(groups) {
    const all = groups.flatMap(g => g.items);
    const chosen = saved().items[mode().id];
    if (chosen === CUSTOM && skill().combat) return { key: CUSTOM, name: 'Свой монстр', xp: state.customXp, unit: 'kill' };
    const found = all.find(i => i.key === chosen);
    if (found) return found;
    // Пока предмет не выбран вручную — самый высокий из доступных на текущем уровне
    const level = Calc.levelForXp(saved().cur);
    const known = all.filter(i => i.level !== null);
    return known.filter(i => i.level <= level).reduce((a, b) => (!a || b.level > a.level ? b : a), null) || known[0];
  }

  function buildSkills() {
    $('skills').replaceChildren(...DATA.skills.map(s => {
      const b = el('button', { type: 'button' }, s.ru, el('small'));
      b.dataset.id = s.id;
      b.addEventListener('click', () => { state.skill = s.id; rebuild(); });
      return b;
    }));
  }

  function buildModes() {
    const { modes } = skill();
    $('modes').hidden = modes.length < 2;
    $('modes').replaceChildren(...modes.map(m => {
      const b = el('button', { type: 'button', textContent: m.label });
      b.setAttribute('aria-pressed', m === mode());
      b.addEventListener('click', () => {
        saved().mode = m.id;
        rebuild();
        $('modes').children[modes.indexOf(m)].focus();
      });
      return b;
    }));
  }

  function buildItems() {
    const option = i => el('option', { value: i.key, textContent: `${i.level === null ? '' : `${i.level} · `}${i.name} · ${fmt(i.xp, 2)} XP` });
    const groups = Calc.modeGroups(DATA, mode());
    const nodes = groups.flatMap(g => g.label ? [el('optgroup', { label: g.label }, ...g.items.map(option))] : g.items.map(option));
    if (skill().combat) nodes.unshift(el('option', { value: CUSTOM, textContent: 'Свой монстр: ввести XP' }));
    $('item').replaceChildren(...nodes);
  }

  function buildBonuses() {
    const list = DATA.bonuses.filter(b => Calc.bonusApplies(b, state.skill, mode().id));
    $('bonuses').replaceChildren(...list.map(b => {
      const store = b.perSkill ? saved().options : state.bonuses;
      if (b.options) {
        const select = el('select', {}, ...b.options.map((o, i) => el('option', { value: i, textContent: o.pct ? `${o.label} +${o.pct}%` : o.label })));
        select.value = b.options[store[b.id]] ? store[b.id] : 0;
        select.addEventListener('change', () => { store[b.id] = Number(select.value); update(); });
        return el('label', { className: 'field stack' }, el('span', { textContent: b.label }), select);
      }
      const box = el('input', { type: 'checkbox', checked: !!store[b.id] });
      box.addEventListener('change', () => { store[b.id] = box.checked; update(); });
      const name = el('span', {}, b.label);
      if (b.hint) name.append(el('small', { textContent: b.hint }));
      const row = el('label', { className: 'check' }, box, name, el('span', { textContent: `+${b.pct}%` }));
      if (b.taskOnly) row.dataset.task = '';
      return row;
    }));
  }

  function activePercents() {
    const list = DATA.bonuses.filter(b => Calc.bonusApplies(b, state.skill, mode().id) && (!b.taskOnly || taskOn()));
    const pcts = list.map(b => {
      const v = (b.perSkill ? saved().options : state.bonuses)[b.id];
      return b.options ? (b.options[v] || b.options[0]).pct : v ? b.pct : 0;
    });
    return [...pcts, state.customBonus].filter(Boolean);
  }

  // ---------- Вывод ----------
  function rebuild() {
    const s = skill();
    document.documentElement.style.setProperty('--hue', HUES[s.id]);
    $('gather').hidden = !s.gather;
    $('combat').hidden = !s.combat;
    const mining = s.id === 'mining';
    $('tool-label').textContent = mining ? 'Кирка' : 'Топор';
    $('nodes-label').textContent = mining ? 'Жил в обходе' : 'Деревьев в обходе';
    buildModes();
    buildItems();
    buildBonuses();
    update();
  }

  function update() {
    const s = skill(), m = mode(), my = saved();
    const item = currentItem(Calc.modeGroups(DATA, m));
    const level = Calc.levelForXp(my.cur);
    const pcts = activePercents(), mult = Calc.multiplier(pcts);
    const reward = s.combat ? item.xp * DATA.taskRewards.find(t => t.id === state.task).share : 0;
    const need = Math.max(0, my.target - my.cur);
    const count = Calc.actions(my.cur, my.target, item.xp, pcts, reward);

    for (const b of $('skills').children) {
      b.setAttribute('aria-pressed', b.dataset.id === s.id);
      b.querySelector('small').textContent = `${DATA.skills.find(x => x.id === b.dataset.id).name} ${Calc.levelForXp(state.skills[b.dataset.id].cur)}`;
    }
    for (const row of document.querySelectorAll('[data-task]')) {
      row.classList.toggle('off', !taskOn());
      row.querySelector('input').disabled = !taskOn();
    }
    $('item').value = item.key;
    $('custom-row').hidden = item.key !== CUSTOM;
    $('mult').textContent = `×${fmt(mult, 4)}`;

    const facts = [];
    if (item.key !== CUSTOM) {
      facts.push(`${fmt(item.xp, 2)} XP без бонусов`);
      if (s.gather) facts.push(item.respawn ? `респаун ${fmt(item.respawn)} с` : 'респаун неизвестен');
      if (item.seconds) facts.push(`варка ${fmt(item.seconds)} с`);
      if (item.gold) facts.push(`золото ${fmt(item.gold)}`);
      if (m.crafted && !item.materials) facts.push('рецепт неизвестен');
    }
    $('item-facts').textContent = facts.join(' · ');
    $('item-warn').textContent = !s.combat && item.level > level ? `Нужен уровень ${item.level}, сейчас ${level}.` : '';
    $('item-note').textContent = [m.hint, item.note].filter(Boolean).join(' ');

    // Результат
    const ok = Number.isFinite(count);
    const word = ok && count > 0 ? Calc.plural(count, DATA.units[item.unit]) : '';
    const headline = !ok ? 'Введите XP за убийство' : count ? fmt(count) : 'Цель уже достигнута';
    for (const [num, unit] of [['count', 'count-unit'], ['bar-count', 'bar-unit']]) {
      $(num).textContent = headline;
      $(num).classList.toggle('text', !word);
      $(unit).textContent = word ? `${word} · ${item.name}` : '';
    }

    const rows = [['Нужно опыта', `${fmt(need)} XP`]], notes = [];
    if (ok && count) {
      rows.push([reward ? 'За убийство с наградой' : 'За одно действие', `${fmt(item.xp * mult + reward, 2)} XP`]);
      if (s.gather && item.respawn) {
        rows.push(['Время, не меньше', Calc.duration(Calc.gatherSeconds(count, DATA.tools[state.tool].seconds, item.respawn, state.nodes))]);
        notes.push('Время — оценка снизу: один удар даёт один ресурс, дорога между точками не учтена.');
      }
      if (item.seconds) rows.push([m.id === 'both' ? 'Только варка' : 'Время варки', Calc.duration(count * item.seconds)]);
      if (item.gold) rows.push(['Золото', fmt(count * item.gold)]);
      if (s.combat) {
        const pet = Calc.petResult(state.petXp, count * item.xp * mult, DATA.petShare, DATA.petMaxLevel);
        rows.push(['Питомец получит', `${fmt(pet.gained)} XP`], ['Уровень питомца станет', String(pet.level)]);
        if (reward) notes.push('Награда за задание прибавлена без бонусов, питомцу она не засчитана. Расчёт верен, если все убийства идут по заданиям.');
      }
    }
    $('details').replaceChildren(...rows.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
    const mats = ok && count ? Calc.materialsFor(item.materials, count) : [];
    $('materials').replaceChildren(...(mats.length ? [
      el('h3', { textContent: 'Материалы' }),
      el('ul', {}, ...mats.map(x => el('li', {}, x.name, el('b', { textContent: fmt(x.count) })))),
    ] : []));
    $('result-note').textContent = notes.join(' ');

    syncFields();
    save();
  }

  // ---------- Запуск ----------
  $('tool').append(...DATA.tools.map((t, i) => el('option', { value: i, textContent: `${t.level} ур. — ${fmt(t.seconds, 2)} с` })));
  $('tool').value = state.tool;
  $('tool').addEventListener('change', e => { state.tool = Number(e.target.value); update(); });
  $('task').append(...DATA.taskRewards.map(t => el('option', { value: t.id, textContent: t.label })));
  $('task').value = state.task;
  $('task').addEventListener('change', e => { state.task = e.target.value; update(); });
  $('item').addEventListener('change', e => { saved().items[mode().id] = e.target.value; update(); });

  bindNumber('cur-level', 1, DATA.maxLevel, n => { saved().cur = Calc.xpForLevel(n); });
  bindNumber('cur-xp', 0, MAX_XP, n => { saved().cur = n; });
  bindNumber('target-level', 1, DATA.maxLevel, n => { saved().target = Calc.xpForLevel(n); });
  bindNumber('target-xp', 0, MAX_XP, n => { saved().target = n; });
  bindNumber('nodes', 1, 99, n => { state.nodes = n; });
  bindNumber('custom-bonus', 0, 1000, n => { state.customBonus = n; }, false);
  bindNumber('custom-xp', 0, 1e9, n => { state.customXp = n; }, false);
  bindNumber('pet-level', 1, DATA.petMaxLevel, n => { state.petXp = Calc.xpForLevel(n); });
  bindNumber('pet-xp', 0, Calc.xpForLevel(DATA.petMaxLevel), n => { state.petXp = n; });

  buildSkills();
  rebuild();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(err => console.warn('Офлайн-режим недоступен:', err));
})();
