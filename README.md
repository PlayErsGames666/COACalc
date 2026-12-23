# Калькулятор Exp для Curse of Aros

Считает, сколько действий, материалов и времени нужно до следующего уровня. Работает офлайн и ставится на телефон как приложение.

Exp calculator for Curse of Aros: actions, materials and time to your next level. Works offline.

**Языки / Languages:** العربية, Deutsch, English, Español, Filipino, Français, हिन्दी, Indonesia, Polski, Português, Русский, Türkçe, Tiếng Việt. Нашли ошибку в переводе — поправьте `lang.js`.

**Открыть:** https://playersgames666.github.io/COACalc/

## Установка на телефон

- **Android (Chrome):** меню → «Установить приложение» или «Добавить на главный экран».
- **iPhone (Safari):** «Поделиться» → «На экран „Домой“».

## Файлы

| Файл | Что внутри |
| --- | --- |
| `data.js` | все игровые данные: после патча игры правьте только его |
| `calc.js` | формулы |
| `lang.js` | тексты на всех языках; как добавить язык, написано в начале файла |
| `i18n.js` | выбор языка, формы слов, запись чисел |
| `app.js`, `index.html`, `style.css` | интерфейс |
| `sw.js`, `manifest.json`, `icons/` | офлайн-режим и установка |
| `tests/` | тесты |

Сборки и зависимостей нет. Тесты (нужен Node.js): `node --test`

## Данные

Собраны 23.12.2026 из [CoA Calculator](https://coa-calculator-chen.vercel.app/) и [фанатской вики](https://curseofaros.wiki/). Расхождения между ними отмечены комментариями в `data.js`. Цифры могут отставать от патчей игры.

Это фанатский проект, с разработчиками Curse of Aros он не связан.
