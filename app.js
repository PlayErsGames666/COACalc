/* Интерфейс: состояние, поля и вывод. Формулы — calc.js, цифры — data.js, тексты — lang.js и i18n.js. */
(() => {
  const DATA = GAME_DATA;
  const STORE = 'coacalc-v1';
  const HUES = { mining: 215, woodcutting: 145, fishing: 195, cooking: 22, smithing: 4, crafting: 38, alchemy: 285, spellbinding: 255, combat: 345 };
  const $ = id => document.getElementById(id);
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  // ---------- Состояние ----------
  const MAX_XP = Calc.xpForLevel(DATA.maxLevel);
  // ownCur и ownTarget — то, что ввели вручную (0 = не вводили): выбор предмета это не затирает
  const skillDefaults = () => ({ cur: 0, target: Calc.nextGoal(0), ownCur: 0, ownTarget: 0, mode: '', items: {}, options: {}, rates: {} });

  function load() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { /* нет доступа или повреждено — начинаем заново */ }
    const number = (v, def, max) => Number.isFinite(v) ? Calc.clamp(v, 0, max) : def;
    const skills = {};
    for (const { id } of DATA.skills) {
      const p = isObject(s.skills) && isObject(s.skills[id]) ? s.skills[id] : {}, d = skillDefaults();
      skills[id] = {
        cur: number(p.cur, d.cur, MAX_XP), target: number(p.target, d.target, MAX_XP),
        ownCur: number(p.ownCur, 0, MAX_XP), ownTarget: number(p.ownTarget, 0, MAX_XP), mode: p.mode || '',
        items: isObject(p.items) ? p.items : {}, options: isObject(p.options) ? p.options : {},
        rates: isObject(p.rates) ? p.rates : {}, // своя добыча в час по предметам
      };
    }
    return {
      lang: LANGS[s.lang] ? s.lang : '', // пусто — язык браузера
      skill: DATA.skills.some(x => x.id === s.skill) ? s.skill : 'mining',
      skills,
      bonuses: isObject(s.bonuses) ? s.bonuses : {},
      customBonus: number(s.customBonus, 0, 1000),
      tool: DATA.tools[s.tool] ? s.tool : 0,
      task: DATA.taskRewards.some(t => t.id === s.task) ? s.task : 'none',
      customXp: number(s.customXp, 0, 1e9),
      petXp: number(s.petXp, 0, Calc.xpForLevel(DATA.petMaxLevel)),
    };
  }
  const state = load();
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* приватный режим */ } };

  // ---------- Язык ----------
  let T, t, fmt;
  function setLanguage() {
    const wanted = navigator.languages || [navigator.language];
    T = I18n.create(LANGS, state.lang || I18n.detect(LANGS, wanted), wanted);
    ({ t, fmt } = T);
    document.documentElement.lang = T.code;
    document.documentElement.dir = T.rtl ? 'rtl' : 'ltr';
    document.title = `${t('title')} — Curse of Aros`;
    for (const n of document.querySelectorAll('[data-t]')) n.textContent = t(n.dataset.t);
    for (const n of document.querySelectorAll('[data-aria]')) n.setAttribute('aria-label', n.dataset.aria.split(' ').map(k => k === '%' ? k : t(k)).join(': '));
    $('lang').value = T.code;
  }
  const xpText = (n, digits = 0) => T.ltr(`${fmt(n, digits)} XP`);
  const pctText = pct => T.ltr(`+${fmt(pct, 2)}%`);
  const durationText = seconds => Calc.duration(seconds).map(([n, unit]) => T.time(n, unit)).join(' ');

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
  // Поле с фокусом не трогаем, чтобы не сбивать ввод
  const show = (input, text) => { if (document.activeElement !== input) input.value = text; };

  // clear — что делать, когда поле очистили; без него пустое поле ничего не меняет
  function bindNumber(id, min, max, set, { integer = true, clear } = {}) {
    const input = $(id);
    input.addEventListener('input', () => {
      const n = T.parse(input.value, integer);
      if (n !== null) set(Calc.clamp(n, min, max));
      else if (clear && !input.value.trim()) clear();
      else return;
      update();
    });
    input.addEventListener('focus', () => input.select());
    input.addEventListener('blur', syncFields);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
  }

  let shownItem = {};
  function syncFields() {
    const s = saved();
    show($('cur-level'), String(Calc.levelForXp(s.cur)));
    const pct = Calc.levelPercent(s.cur);
    show($('cur-pct'), fmt(pct, 2));
    $('cur-pct').disabled = Calc.levelForXp(s.cur) === DATA.maxLevel;
    $('xp-fill').style.width = `${pct}%`;
    show($('cur-xp'), fmt(s.cur));
    show($('target-level'), String(Calc.levelForXp(s.target)));
    show($('target-xp'), fmt(s.target));
    const rate = saved().rates[shownItem.key];
    show($('rate'), rate ? fmt(rate) : '');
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
    if (chosen === CUSTOM && skill().combat) return { key: CUSTOM, name: t('customMonster').split(/ ?:/)[0], xp: state.customXp, unit: 'kill' };
    const found = all.find(i => i.key === chosen);
    if (found) return found;
    // Пока предмет не выбран вручную — самый высокий из доступных на текущем уровне, в бою — самый выгодный по опыту
    const rank = skill().combat ? 'xp' : 'level';
    const level = Calc.levelForXp(saved().cur);
    const known = all.filter(i => i.level !== null);
    return known.filter(i => i.level <= level).reduce((a, b) => (!a || b[rank] > a[rank] ? b : a), null) || known[0];
  }

  function buildSkills() {
    $('skills').replaceChildren(...DATA.skills.map((s, n) => {
      const icon = el('i');
      icon.style.setProperty('--n', n);
      const b = el('button', { type: 'button' }, icon, t(`skills.${s.id}`), el('small'));
      b.dataset.id = s.id;
      b.addEventListener('click', () => { state.skill = s.id; rebuild(); });
      return b;
    }));
  }

  function buildModes() {
    const { modes } = skill();
    $('modes').hidden = modes.length < 2;
    $('modes').replaceChildren(...modes.map(m => {
      const b = el('button', { type: 'button', textContent: modes.length > 1 ? t(`modes.${m.id}`) : '' });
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
    const option = i => el('option', { value: i.key, textContent: T.ltr(`${i.level === null ? '' : `${i.level} · `}${i.name} · ${fmt(i.xp, 2)} XP`) });
    const groups = Calc.modeGroups(DATA, mode());
    const nodes = groups.flatMap(g => g.label ? [el('optgroup', { label: t(`groups.${g.label}`) }, ...g.items.map(option))] : g.items.map(option));
    if (skill().combat) nodes.unshift(el('option', { value: CUSTOM, textContent: t('customMonster') }));
    $('item').replaceChildren(...nodes);
  }

  const optionText = o => {
    const name = [o.prefix || t(o.text), o.parts && `${o.parts}/5`].filter(Boolean).join(' · ');
    return o.pct ? `${name} ${pctText(o.pct)}` : name;
  };
  const bonusHint = b => [
    b.charges && t('charges', { n: fmt(b.charges) }), b.minutes && T.time(b.minutes, 'minute'), b.taskOnly && t('taskTargets'),
  ].filter(Boolean).join(' · ');

  function buildBonuses() {
    const list = DATA.bonuses.filter(b => Calc.bonusApplies(b, state.skill, mode().id));
    $('bonuses').replaceChildren(...list.map(b => {
      const store = b.perSkill ? saved().options : state.bonuses;
      if (b.options) {
        const select = el('select', {}, ...b.options.map((o, i) => el('option', { value: i, textContent: optionText(o) })));
        select.value = b.options[store[b.id]] ? store[b.id] : 0;
        select.addEventListener('change', () => { store[b.id] = Number(select.value); update(); });
        return el('label', { className: 'field stack' }, el('span', { textContent: t(b.text) }), select);
      }
      const box = el('input', { type: 'checkbox', checked: !!store[b.id] });
      box.addEventListener('change', () => { store[b.id] = box.checked; update(); });
      const name = el('span', {}, b.name), hint = bonusHint(b);
      if (hint) name.append(el('small', { textContent: hint }));
      const row = el('label', { className: 'check' }, box, name, el('span', { textContent: pctText(b.pct) }));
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

  // Списки, которые зависят только от языка
  function buildStatic() {
    buildSkills();
    $('tool').replaceChildren(...DATA.tools.map((x, i) => el('option', { value: i, textContent: `${t('lvl')} ${x.level} — ${T.time(x.seconds, 'second')}` })));
    $('tool').value = state.tool;
    $('task').replaceChildren(...DATA.taskRewards.map(x => el('option', { value: x.id, textContent: t(`tasks.${x.id}`) })));
    $('task').value = state.task;
  }

  // ---------- Вывод ----------
  function rebuild() {
    const s = skill();
    document.documentElement.style.setProperty('--hue', HUES[s.id]);
    $('gather').hidden = !s.gather;
    $('combat').hidden = !s.combat;
    $('tool-row').hidden = s.id !== 'mining'; // замеры есть только для руды
    buildModes();
    buildItems();
    buildBonuses();
    update();
  }

  function update() {
    const s = skill(), m = mode(), my = saved();
    const item = currentItem(Calc.modeGroups(DATA, m));
    shownItem = item;
    const level = Calc.levelForXp(my.cur);
    const pcts = activePercents(), mult = Calc.multiplier(pcts);
    const reward = s.combat ? item.xp * DATA.taskRewards.find(t => t.id === state.task).share : 0;
    const need = Math.max(0, my.target - my.cur);
    const count = Calc.actions(my.cur, my.target, item.xp, pcts, reward);

    for (const b of $('skills').children) {
      b.setAttribute('aria-pressed', b.dataset.id === s.id);
      const { name } = DATA.skills.find(x => x.id === b.dataset.id);
      const lv = Calc.levelForXp(state.skills[b.dataset.id].cur);
      // Рядом с переводом — название из игры; если они совпадают, только уровень
      b.querySelector('small').textContent = name === t(`skills.${b.dataset.id}`) ? `${t('lvl')} ${lv}` : T.ltr(`${name} ${lv}`);
    }
    for (const row of document.querySelectorAll('[data-task]')) {
      row.classList.toggle('off', !taskOn());
      row.querySelector('input').disabled = !taskOn();
    }
    $('item').value = item.key;
    $('custom-row').hidden = item.key !== CUSTOM;
    $('mult').textContent = T.ltr(`×${fmt(mult, 4)}`);

    const facts = [];
    if (item.key !== CUSTOM) {
      facts.push(t('baseXp', { n: fmt(item.xp, 2) }));
      if (item.respawn !== undefined) facts.push(`${t('respawn')}: ${item.respawn ? T.time(item.respawn, 'second') : '?'}`);
      if (item.seconds) facts.push(`${t('brewTime')}: ${T.time(item.seconds, 'second')}`);
      if (item.gold) facts.push(`${t('gold')}: ${fmt(item.gold)}`);
      if (m.crafted && !item.materials) facts.push(t('recipeUnknown'));
    }
    $('item-facts').textContent = facts.join(' · ');
    $('item-warn').textContent = !s.combat && item.level > level ? t('needLevel', { need: item.level, have: level }) : '';
    $('item-note').textContent = [m.hint && t(`hints.${m.hint}`), item.note && t(`notes.${item.note}`)].filter(Boolean).join(' ');

    // Добыча в час: своя, иначе оценка по замеру
    const ownRate = s.gather ? my.rates[item.key] : 0;
    const estimate = s.gather && item.perHour ? Calc.gatherRate(item.perHour, DATA.tools[state.tool].seconds, level, DATA.gatherTest) : 0;
    const rate = ownRate || estimate;
    $('rate').placeholder = estimate ? `≈ ${fmt(estimate)}` : '';
    $('rate-note').textContent = [!rate && t('noRate'), t('rateHint')].filter(Boolean).join(' ');

    // Результат
    const ok = Number.isFinite(count);
    const word = ok && count > 0 ? T.unit(item.unit, count) : '';
    const headline = !ok ? t('enterXp') : count ? fmt(count) : t('reached');
    for (const [num, unit] of [['count', 'count-unit'], ['bar-count', 'bar-unit']]) {
      $(num).textContent = headline;
      $(num).classList.toggle('text', !word);
      $(unit).textContent = word ? `${word} · ${T.ltr(item.name)}` : '';
    }

    $('bar-xp').textContent = need ? xpText(need) : '';

    const rows = [[t('xpNeeded'), xpText(need)]], notes = [];
    if (ok && count) {
      rows.push([t(reward ? 'perKillTask' : 'perAction'), xpText(item.xp * mult + reward, 2)]);
      if (rate) rows.push([t('time'), `${ownRate ? '' : '≈ '}${durationText(count / rate * 3600)}`]);
      if (rate && !ownRate) notes.push(t('estimateNote'));
      if (item.seconds) rows.push([t('brewTime'), durationText(count * item.seconds)]);
      if (item.gold) rows.push([t('gold'), fmt(count * item.gold)]);
      if (s.combat) {
        const pet = Calc.petResult(state.petXp, count * item.xp * mult, DATA.petShare, DATA.petMaxLevel);
        rows.push([t('petGains'), xpText(pet.gained)], [t('petBecomes'), String(pet.level)]);
        if (reward) notes.push(t('taskNote'));
      }
    }
    $('details').replaceChildren(...rows.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
    const mats = ok && count ? Calc.materialsFor(item.materials, count) : [];
    $('materials').replaceChildren(...(mats.length ? [
      el('h3', { textContent: t('materials') }),
      el('ul', {}, ...mats.map(x => el('li', {}, x.name, el('b', { textContent: fmt(x.count) })))),
    ] : []));
    $('result-note').textContent = notes.join(' ');

    syncFields();
    save();
  }

  // ---------- Запуск ----------
  $('tool').addEventListener('change', e => { state.tool = Number(e.target.value); update(); });
  $('task').addEventListener('change', e => { state.task = e.target.value; update(); });
  $('item').addEventListener('change', e => { saved().items[mode().id] = e.target.value; fitToItem(); update(); });

  // Минимальный уровень выбранного предмета. Уровень монстра — не требование, поэтому в бою ничего не меняем.
  function fitToItem() {
    const { level } = currentItem(Calc.modeGroups(DATA, mode())), s = saved();
    if (!skill().combat && level) Object.assign(s, Calc.fitLevels(s.ownCur, s.ownTarget, level));
  }
  function setCurrent(xp) {
    const s = saved();
    s.cur = s.ownCur = xp;
    if (s.target <= xp) s.target = Calc.nextGoal(xp);
  }
  function setTarget(xp) { saved().target = saved().ownTarget = xp; }
  // Очищенное поле снимает ручной ввод: снова действует уровень предмета или следующий десяток
  function clearCurrent() {
    setCurrent(0);
    fitToItem();
  }
  function clearTarget() {
    saved().ownTarget = 0;
    saved().target = Calc.nextGoal(saved().cur);
  }

  bindNumber('cur-level', 1, DATA.maxLevel, n => setCurrent(Calc.xpForLevel(n)), { clear: clearCurrent });
  const setPercent = pct => setCurrent(Calc.xpForPercent(Calc.levelForXp(saved().cur), pct));
  bindNumber('cur-pct', 0, 99.99, setPercent, { integer: false, clear: () => setPercent(0) });
  bindNumber('cur-xp', 0, MAX_XP, setCurrent, { clear: clearCurrent });
  bindNumber('target-level', 1, DATA.maxLevel, n => setTarget(Calc.xpForLevel(n)), { clear: clearTarget });
  bindNumber('target-xp', 0, MAX_XP, setTarget, { clear: clearTarget });
  bindNumber('rate', 0, 1e6, n => { saved().rates[shownItem.key] = n; }, { clear: () => { delete saved().rates[shownItem.key]; } });
  bindNumber('custom-bonus', 0, 1000, n => { state.customBonus = n; }, { integer: false });
  bindNumber('custom-xp', 0, 1e9, n => { state.customXp = n; }, { integer: false });
  bindNumber('pet-level', 1, DATA.petMaxLevel, n => { state.petXp = Calc.xpForLevel(n); });
  bindNumber('pet-xp', 0, Calc.xpForLevel(DATA.petMaxLevel), n => { state.petXp = n; });

  $('lang').append(...Object.entries(LANGS).map(([code, l]) => el('option', { value: code, textContent: l.name, lang: code })));
  $('lang').addEventListener('change', e => { state.lang = e.target.value; setLanguage(); buildStatic(); rebuild(); });

  setLanguage();
  buildStatic();
  rebuild();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js')
      .then(reg => reg.update()) // сразу проверяем новую версию, а не когда решит браузер
      .catch(err => console.warn('Service worker:', err));
  }
})();
