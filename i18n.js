/* Язык: выбор, подстановка, формы слов, запись и чтение чисел. Сами тексты — в lang.js. */
const I18n = (() => {
  // Первый подходящий язык из настроек браузера, иначе английский. tl — старый код филиппинского, in — индонезийского.
  const ALIAS = { tl: 'fil', in: 'id' };
  const base = tag => { const b = tag.toLowerCase().split('-')[0]; return ALIAS[b] || b; };
  const detect = (langs, preferred) => (preferred || []).map(base).find(b => langs[b]) || 'en';

  const DIGITS = /[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F]/g; // арабские, персидские и деванагари

  function create(langs, code, preferred = []) {
    const L = langs[code];
    // Региональный вариант пользователя (es-MX, en-IN) задаёт привычную запись чисел
    const region = preferred.find(p => base(p) === code && p.includes('-') && !ALIAS[p.toLowerCase().split('-')[0]]);
    const locale = region || L.locale;
    const number = opts => new Intl.NumberFormat(locale, { numberingSystem: 'latn', ...opts });
    const formats = {};
    const fmt = (n, digits = 0) => (formats[digits] ||= number({ maximumFractionDigits: digits })).format(n);
    const unitFormats = {};
    const time = (n, unit) => (unitFormats[unit] ||= number({ style: 'unit', unit, unitDisplay: 'short', maximumFractionDigits: 2 })).format(n);

    const parts = number({}).formatToParts(1234567.8);
    const group = parts.find(p => p.type === 'group')?.value;

    // Целое: разделители тысяч любые, поэтому просто собираем цифры. Дробное: см. ниже.
    function parse(text, integer) {
      let s = text.replace(DIGITS, d => d.charCodeAt(0) - (d >= '\u0966' ? 0x966 : d >= '\u06F0' ? 0x6F0 : 0x660))
        .replace(/[\s'’٬%٪]/g, '').replace(/٫/g, '.');
      if (!/^[\d.,]*\d[\d.,]*$/.test(s)) return null;
      if (integer) return Number(s.replace(/[.,]/g, ''));
      const seps = s.match(/[.,]/g) || [];
      const last = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
      if (seps.length) {
        const same = new Set(seps).size === 1;
        // 1.000.000 — тысячи; 1.000 — тысячи, если в языке точка их и отделяет; иначе последний знак — дробь
        const thousands = same && (seps.length > 1 || (seps[0] === group && s.length - last === 4));
        s = thousands ? s.replace(/[.,]/g, '') : `${s.slice(0, last).replace(/[.,]/g, '')}.${s.slice(last + 1)}`;
      }
      return Number(s);
    }

    const rules = new Intl.PluralRules(locale);
    function unit(key, n) {
      const words = L.units[key].split('|');
      return words[L.forms.indexOf(rules.select(n))] || words[words.length - 1];
    }

    const t = (key, vars = {}) => key.split('.').reduce((o, k) => o[k], key.includes('.') ? L : L.ui).replace(/\{(\w+)\}/g, (_, v) => vars[v]);
    // Латиница с числами внутри арабского текста: изоляция сохраняет порядок «60 · Maple Logs»
    const ltr = s => L.rtl ? `\u2066${s}\u2069` : s;

    return { code, rtl: !!L.rtl, t, unit, fmt, time, parse, ltr };
  }

  return { detect, create };
})();

if (typeof module !== 'undefined') module.exports = I18n;
