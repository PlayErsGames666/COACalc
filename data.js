/*
 * Все игровые данные калькулятора. После патча игры правьте только этот файл.
 *
 * Источники (оба сняты 23.12.2026):
 *   сервер  — CoA Calculator, https://coa-calculator-backend.onrender.com
 *             (/monsters, /gathering, /artisan). Снимок; приложение туда не обращается.
 *   plan.md — таблицы с фанатской вики.
 * Если источники расходятся, стоит значение сервера, а строка помечена «РАСХОЖДЕНИЕ».
 * «только в plan.md» / «только на сервере» — у второго источника такой строки нет.
 *
 * Поля предмета:
 *   level     — требуемый уровень (у монстров — уровень монстра), null = неизвестен
 *   xp        — опыт за одно действие без бонусов
 *   materials — расход на одно действие; {} = ничего не нужно, нет поля = рецепт неизвестен
 *   respawn   — секунд до восстановления жилы или дерева, null = неизвестно
 *   seconds   — секунд на варку
 *   note      — пояснение, которое видно в приложении
 */
const LISTS = {
  // ===== Mining =====
  // Уровень и XP — сервер, респаун — plan.md
  mining: [
    { name: 'Tin', level: 1, xp: 10, respawn: 3 },
    { name: 'Copper', level: 1, xp: 10, respawn: 3 },
    { name: 'Iron', level: 10, xp: 50, respawn: 5 },
    { name: 'Salt', level: 15, xp: 80, respawn: 8 },
    { name: 'Coal', level: 20, xp: 115, respawn: 10 },
    { name: 'Silver', level: 25, xp: 135, respawn: 20 },
    { name: 'Crimsteel', level: 30, xp: 350, respawn: 15 },
    { name: 'Gold', level: 40, xp: 400, respawn: 20 },
    { name: 'Pink Salt', level: 45, xp: 500, respawn: 30 },
    { name: 'Mythan', level: 50, xp: 650, respawn: 35 },
    { name: 'Sandstone', level: 55, xp: 1100, respawn: 60 },
    { name: 'Cobalt', level: 60, xp: 1200, respawn: 50 },
    { name: 'Varaxium', level: 70, xp: 1800, respawn: 80 },
    { name: 'Black Salt', level: 75, xp: 2500, respawn: 180 },
    { name: 'Magic', level: 80, xp: 3200, respawn: 50 },
    { name: 'Naturite', level: 85, xp: 7500, respawn: 300 },
    { name: 'Obsidian', level: 90, xp: 9000, respawn: null }, // нет в таблице Mining plan.md (только в «Чего не было выше»), респаун неизвестен
  ],

  // ===== Woodcutting =====
  // Уровень и XP — сервер, респаун — plan.md
  woodcutting: [
    { name: 'Pine Logs', level: 1, xp: 10, respawn: 10 },
    { name: 'Dead Logs', level: 5, xp: 20, respawn: 10 },
    { name: 'Birch Logs', level: 10, xp: 50, respawn: 10 },
    { name: 'Applewood', level: 20, xp: 115, respawn: 15 },
    { name: 'Willow Logs', level: 30, xp: 350, respawn: 20 },
    { name: 'Oak Logs', level: 40, xp: 475, respawn: 30 },
    { name: 'Chestnut Logs', level: 50, xp: 650, respawn: 40 },
    { name: 'Maple Logs', level: 60, xp: 1200, respawn: 75 },
    { name: 'Olive Logs', level: 70, xp: 1800, respawn: 100 },
    { name: 'Stinkwood', level: 77, xp: 3500, respawn: 200 }, // РАСХОЖДЕНИЕ: уровень в plan.md 75, на сервере 77
    { name: 'Magic Logs', level: 80, xp: 5000, respawn: 180 },
    { name: 'Palm Wood', level: 85, xp: 7250, respawn: 200 },
    { name: 'Ironbark', level: 87, xp: 8250, respawn: null }, // нет в таблице Woodcutting plan.md (только в «Чего не было выше»), респаун неизвестен
    { name: 'Pearwood', level: 90, xp: 9000, respawn: 60 },
    { name: 'Lime Wood', level: 95, xp: 14500, respawn: 60 },
  ],

  // ===== Fishing =====
  fishing: [
    { name: 'Anchovies', level: 1, xp: 10, materials: { Earthworm: 1 } },
    { name: 'Goldfish', level: 5, xp: 20, materials: { Earthworm: 1 } },
    { name: 'Mackerel', level: 10, xp: 50, materials: { Iceworm: 1 } },
    { name: 'Squid', level: 20, xp: 115, materials: { Iceworm: 1 } },
    { name: 'Sardine', level: 30, xp: 375, materials: { Corpseworm: 1 } },
    { name: 'Eel', level: 40, xp: 500, materials: { 'Toxic Worm': 1 } },
    { name: 'Anglerfish', level: 45, xp: 625, materials: { Sandworm: 1 } },
    { name: 'Trout', level: 50, xp: 750, materials: { Beetle: 1 } },
    { name: 'Jellyfish', level: 55, xp: 900, materials: { Beetle: 1 } },
    { name: 'Bass', level: 60, xp: 1350, materials: { Grasshopper: 1 } },
    { name: 'Herringbone', level: 65, xp: 1700, materials: { Grasshopper: 1 } },
    { name: 'Tuna', level: 70, xp: 2000, materials: { Wasp: 1 } },
    { name: 'Lobster', level: 75, xp: 3500, materials: { Scallop: 1 } },
    { name: 'Sea Turtle', level: 80, xp: 6500, materials: { Scallop: 1 } },
    { name: 'Manta Ray', level: 85, xp: 9500, materials: { Crab: 1 } },
    { name: 'Shark', level: 90, xp: 14500, materials: { Bass: 1 } },
    { name: 'Orca', level: 95, xp: 29500, materials: { Bass: 1 } },
    { name: 'Giant Squid', level: 100, xp: 55000, materials: { Bass: 1 } },
  ],
  // Средний XP на одну наживку: среднее по всем рыбам, которых на неё ловят. Только на сервере.
  fishingBaits: [
    { name: 'Earthworm', level: 1, xp: 15 },
    { name: 'Iceworm', level: 10, xp: 82.5 },
    { name: 'Corpseworm', level: 30, xp: 375 },
    { name: 'Toxic Worm', level: 40, xp: 500 },
    { name: 'Sandworm', level: 45, xp: 625 },
    { name: 'Beetle', level: 50, xp: 825 },
    { name: 'Grasshopper', level: 60, xp: 1525 },
    { name: 'Wasp', level: 70, xp: 2000 },
    { name: 'Scallop', level: 75, xp: 5000 },
    { name: 'Crab', level: 85, xp: 9500 },
    { name: 'Bass bait', level: 90, xp: 33000 },
  ],

  // ===== Cooking =====
  cooking: [
    { name: 'Anchovies', level: 1, xp: 10, materials: { Anchovies: 1, Salt: 1 } }, // РАСХОЖДЕНИЕ: в plan.md без соли, на сервере 1 Salt
    { name: 'Mackerel', level: 10, xp: 50, materials: { Mackerel: 1, Salt: 1 } }, // РАСХОЖДЕНИЕ: в plan.md без соли, на сервере 1 Salt
    { name: 'Squid', level: 20, xp: 115, materials: { Squid: 1, Salt: 1 } }, // РАСХОЖДЕНИЕ: в plan.md без соли, на сервере 1 Salt
    { name: 'Sardine', level: 30, xp: 375, materials: { Sardine: 1, Salt: 1 } },
    { name: 'Eel', level: 40, xp: 500, materials: { Eel: 1, Salt: 1 } },
    { name: 'Anglerfish', level: 45, xp: 625, materials: { Anglerfish: 1, Salt: 1 } },
    { name: 'Trout', level: 50, xp: 750, materials: { Trout: 1, Salt: 1 } },
    { name: 'Bear', level: 55, xp: 1050, materials: { 'Bear Meat': 1, Salt: 1 } }, // нет в таблице готовки plan.md (только в «Чего не было выше»)
    { name: 'Bass', level: 60, xp: 1350, materials: { Bass: 1, 'Pink Salt': 1 } },
    { name: 'Polar Bear', level: 65, xp: 1500, materials: { 'Polar Bear Meat': 1, 'Pink Salt': 1 } }, // нет в таблице готовки plan.md (только в «Чего не было выше»)
    { name: 'Tuna', level: 70, xp: 2000, materials: { Tuna: 1, 'Pink Salt': 1 } },
    { name: 'Lobster', level: 75, xp: 3500, materials: { Lobster: 1, 'Pink Salt': 1 } },
    { name: 'Sea Turtle', level: 80, xp: 6500, materials: { 'Sea Turtle': 1, 'Pink Salt': 1 } },
    { name: 'Manta Ray', level: 85, xp: 9500, materials: { 'Manta Ray': 1, 'Pink Salt': 1 } },
    { name: 'Shark', level: 90, xp: 13500, materials: { Shark: 1, 'Black Salt': 1 } },
    { name: 'Orca', level: 95, xp: 22500, materials: { Orca: 1, 'Black Salt': 1 } },
    { name: 'Giant Squid', level: 100, xp: 41500, materials: { 'Giant Squid': 1, 'Black Salt': 1 } },
  ],
  // Средний XP готовки улова с одной наживки. Только на сервере.
  cookingBaits: [
    { name: 'Earthworm', level: 1, xp: 5, materials: { Salt: 1 } },
    { name: 'Iceworm', level: 10, xp: 82.5, materials: { Salt: 1 } },
    { name: 'Corpseworm', level: 30, xp: 375, materials: { Salt: 1 } },
    { name: 'Toxic Worm', level: 40, xp: 500, materials: { Salt: 1 } },
    { name: 'Sandworm', level: 45, xp: 625, materials: { Salt: 1 } },
    { name: 'Beetle', level: 50, xp: 375, materials: { Salt: 1 } },
    { name: 'Grasshopper', level: 60, xp: 675, materials: { 'Pink Salt': 1 } },
    { name: 'Wasp', level: 70, xp: 2000, materials: { 'Pink Salt': 1 } },
    { name: 'Scallop', level: 75, xp: 5000, materials: { 'Pink Salt': 1 } },
    { name: 'Crab', level: 85, xp: 9500, materials: { 'Pink Salt': 1 } },
    { name: 'Bass bait', level: 90, xp: 25833.33, materials: { 'Black Salt': 1 } },
  ],

  // ===== Smithing =====
  // xpSmelt — за выплавку слитка, xpForge — за каждый слиток, ушедший в ковку (0 = не куётся или неизвестно)
  bars: [
    { name: 'Bronze', level: 1, xpSmelt: 3, xpForge: 5, materials: { Copper: 1, 'Tin Ore': 1 } },
    { name: 'Iron', level: 10, xpSmelt: 8, xpForge: 14, materials: { 'Iron Ore': 3 } }, // РАСХОЖДЕНИЕ: рецепт в plan.md 2 Iron ore, на сервере 3 Iron Ore
    { name: 'Steel', level: 20, xpSmelt: 14, xpForge: 20, materials: { 'Iron Ore': 2, Coal: 1 } },
    { name: 'Crimsteel', level: 30, xpSmelt: 25, xpForge: 130, materials: { 'Crimsteel Ore': 2, Coal: 2 } },
    { name: 'Silver', level: 35, xpSmelt: 50, xpForge: 0, materials: { 'Silver Ore': 4 } }, // только в plan.md; куётся только в особые предметы
    { name: 'Gold', level: 40, xpSmelt: 60, xpForge: 20000, materials: { 'Gold Ore': 320 }, note: 'Опыт за 20 самородков (по 60 XP) сюда не входит: их можно посчитать отдельно в режиме «Плавка».' }, // РАСХОЖДЕНИЕ в записи: в plan.md 20 Gold nuggets, на сервере 320 Gold Ore (20 × 16, количество руды одно и то же)
    { name: 'Mythan', level: 50, xpSmelt: 100, xpForge: 5000, materials: { 'Mythan Ore': 10, Coal: 5 } },
    { name: 'Cobalt', level: 60, xpSmelt: 200, xpForge: 15000, materials: { 'Cobalt Ore': 8, Coal: 5 } },
    { name: 'Varaxite', level: 70, xpSmelt: 350, xpForge: 20000, materials: { Varaxium: 6, 'Cobalt Ore': 3 } },
    { name: 'Magic', level: 80, xpSmelt: 400, xpForge: 26000, materials: { 'Magic Ore': 9 } }, // РАСХОЖДЕНИЕ: XP ковки в plan.md 25000, на сервере 26000
    { name: 'Naturite', level: 85, xpSmelt: 5000, xpForge: 0, materials: { Naturite: 1 } }, // только на сервере; XP ковки 0 = неизвестен
  ],
  // Только в plan.md
  nuggets: [
    { name: 'Gold Nugget', level: 40, xp: 60, materials: { 'Gold Ore': 16 }, note: 'На слиток Gold нужно 20 самородков. Сервер считает слиток сразу из 320 руды и опыт за самородки не прибавляет.' },
  ],
  // Только в plan.md. XP за готовый предмет; уровни и рецепты там указаны не для всех.
  forgedItems: [
    { name: 'Iron Spade', level: null, xp: 50 },
    { name: 'Crimsteel Spade', level: null, xp: 650 },
    { name: 'Mythan Spade', level: null, xp: 45000 },
    { name: 'Snake Charm', level: null, xp: 2000 },
    { name: 'Sapphire Necklace', level: null, xp: 4080 },
    { name: 'Ruby Necklace', level: null, xp: 4080 },
    { name: 'Arosite Necklace', level: null, xp: 4080 },
    { name: 'Emerald Necklace', level: null, xp: 4080 },
    { name: 'Magnetite Necklace', level: null, xp: 4080 },
    { name: 'Battle Necklace', level: null, xp: 45000 },
    { name: 'Golemite, предмет', level: 65, xp: 40000 },
    { name: 'Golemite Gauntlets', level: 65, xp: 20000 },
    { name: 'Umbral, предмет', level: 70, xp: 40000 },
    { name: 'Ancient Scimitar / Shield', level: 85, xp: 65000 },
    { name: 'Ancient Pickaxe / Axe / Platelegs, Soulgazer S1', level: 85, xp: 60000 },
    { name: 'Ancient Gauntlets / Boots', level: 85, xp: 55000 },
  ],

  // ===== Crafting =====
  relics: [
    { name: 'Accuracy', level: 1, xp: 3, materials: { 'Pine Logs': 1 } },
    { name: 'Guarding', level: 5, xp: 8, materials: { 'Dead Logs': 1 } },
    { name: 'Healing', level: 10, xp: 18, materials: { 'Birch Logs': 1 } },
    { name: 'Wealth', level: 20, xp: 40, materials: { Applewood: 1 } },
    { name: 'Power', level: 30, xp: 105, materials: { 'Willow Logs': 1 } },
    { name: 'Nature', level: 40, xp: 200, materials: { 'Oak Logs': 1 } },
    { name: 'Fire', level: 50, xp: 425, materials: { 'Chestnut Logs': 1 } },
    { name: 'Damage', level: 60, xp: 900, materials: { 'Maple Logs': 1 } },
    { name: 'Leeching', level: 70, xp: 1400, materials: { 'Olive Logs': 1 } },
    { name: 'Experience', level: 75, xp: 1850, materials: { 'Maple Logs': 1, 'Olive Logs': 1 } },
    { name: 'Wisdom', level: 77, xp: 3600, materials: { Stinkwood: 1, 'Magic Logs': 1 } },
    { name: 'Ice', level: 80, xp: 2750, materials: { 'Magic Logs': 2 } },
    { name: 'Cursed', level: 81, xp: 4120, materials: { 'Palm Wood': 1 } }, // РАСХОЖДЕНИЕ: XP в plan.md 3125, на сервере 4120
    { name: 'Efficiency', level: 85, xp: 4250, materials: { 'Pear Wood': 1 } },
    { name: 'Unbroken', level: 87, xp: 5000, materials: { Ironbark: 1 } }, // нет в таблице Crafting plan.md (только в «Чего не было выше»)
    { name: 'Affliction', level: 90, xp: 6000, materials: { 'Lime Wood': 1, 'Ancient Tablet': 1 } },
  ],
  // Только в plan.md
  rods: [
    { name: 'Удочка 1 ур.', level: 1, xp: 5 },
    { name: 'Удочка 10 ур.', level: 10, xp: 20 },
    { name: 'Удочка 20 ур.', level: 20, xp: 50 },
    { name: 'Удочка 30 ур.', level: 30, xp: 125 },
    { name: 'Удочка 50 ур.', level: 50, xp: 500 },
    { name: 'Удочка 60 ур.', level: 60, xp: 1000 },
    { name: 'Удочка 70 ур.', level: 70, xp: 1500 },
    { name: 'Удочка 80 ур.', level: 80, xp: 2000 },
    { name: 'Удочка 85 ур.', level: 85, xp: 2250 },
    { name: 'Удочка 90 ур.', level: 90, xp: 30000, note: 'Подозрительно большой опыт: проверьте в игре.' },
  ],
  // Только в plan.md
  weaving: [
    { name: 'Portal Charge', level: 30, xp: 250 },
    { name: 'Scorpion Gloves', level: 45, xp: 500 },
    { name: 'Soulgazer S2', level: 45, xp: 5000 },
    { name: 'Raptor Gloves', level: 55, xp: 750 },
    { name: 'Desert Raptor', level: 60, xp: 1000 },
    { name: 'Ice Raptor', level: 70, xp: 1500 },
    { name: 'Soulgazer S3', level: 70, xp: 10000 },
    { name: 'Soulgazer S4', level: 80, xp: 15000 },
  ],

  // ===== Alchemy =====
  // xp — только варка (/artisan), xpWithHerbs — варка + сбор нужных трав (/gathering), время варки — plan.md
  potions: [
    { name: 'Potion', level: 1, xp: 1, xpWithHerbs: 2, seconds: 5, materials: { Brightrose: 1, 'Bat Eye': 1 } },
    { name: 'Mining Potion', level: 3, xp: 2, xpWithHerbs: 3, seconds: 5, materials: { Brightrose: 1, 'Pink Gelatin': 1 } },
    { name: 'Woodcutting Potion', level: 7, xp: 5, xpWithHerbs: 6, seconds: 5, materials: { Brightrose: 1, 'Fishing Spider Eye': 1 } },
    { name: 'Fishing Potion', level: 11, xp: 7, xpWithHerbs: 14, seconds: 5, materials: { Snowdrops: 1, 'Brown Mushroom': 1 } },
    { name: 'Smithing Potion', level: 16, xp: 8, xpWithHerbs: 15, seconds: 5, materials: { Snowdrops: 1, 'Forest Spider Eye': 1 } },
    { name: 'Crafting Potion', level: 19, xp: 7, xpWithHerbs: 14, seconds: 5, materials: { Snowdrops: 1, 'Cow Skull': 1 } },
    { name: 'Cooking Potion', level: 22, xp: 9, xpWithHerbs: 52, seconds: 5, materials: { Dewberries: 1, 'Forest Bat Eye': 1 } },
    { name: 'Spellbinding Potion', level: 25, xp: 25, xpWithHerbs: 68, seconds: 5, materials: { Dewberries: 1, 'Frozen Gelatin': 1 } },
    { name: "Taskmaster's Brew", level: 29, xp: 32, xpWithHerbs: 119, seconds: 5, materials: { Duskbell: 1, 'Snow Core': 1 } },
    { name: "Prospector's Brew", level: 32, xp: 18, xpWithHerbs: 105, seconds: 5, materials: { Duskbell: 1, 'Sapling Leaf': 1 } },
    { name: "Lumberjack's Ale", level: 34, xp: 39, xpWithHerbs: 126, seconds: 5, materials: { Duskbell: 1, 'Ice Spider Eye': 1 } },
    { name: "Blacksmith's Stout", level: 36, xp: 54, xpWithHerbs: 174, seconds: 5, materials: { Dunethorn: 1, 'Cave Spider Eye': 1 } },
    { name: "Artisan's Syrup", level: 37, xp: 60, xpWithHerbs: 180, seconds: 5, materials: { Dunethorn: 1, 'Skeletal Bat Eye': 1 } },
    { name: "Angler's Elixir", level: 39, xp: 62, xpWithHerbs: 182, seconds: 5, materials: { Dunethorn: 1, 'Sapphire Scarab Leg': 1 } },
    { name: "Chef's Kiss", level: 41, xp: 175, xpWithHerbs: 295, seconds: 10, materials: { Dunethorn: 1, 'Cave Bat Eye': 1 } },
    { name: "Imbuer's Wine", level: 43, xp: 218, xpWithHerbs: 384, seconds: 10, materials: { Grimwood: 1, 'Envenomed Blood': 1 } },
    { name: 'Spellpower Potion', level: 45, xp: 281, xpWithHerbs: 447, seconds: 10, materials: { Grimwood: 1, 'Raptor Claw': 1 } },
    { name: 'Concentrated Elixir', level: 47, xp: 468, xpWithHerbs: 634, seconds: 15, materials: { Grimwood: 1, 'Ruby Scarab Leg': 1 } },
    { name: 'Divine Clarity', level: 50, xp: 506, xpWithHerbs: 726, seconds: 15, materials: { "Dragon's Whisker": 1, 'Forest Fiend Eye': 1 } },
    { name: "Titan's Strength", level: 52, xp: 1156, xpWithHerbs: 1376, seconds: 20, materials: { "Dragon's Whisker": 1, 'Desert Raptor Claw': 1 } },
    { name: "Duelist's Draft", level: 53, xp: 1562, xpWithHerbs: 1782, seconds: 25, materials: { "Dragon's Whisker": 1, 'Rock Fiend Eye': 1 } },
    { name: 'Stonebound Salve', level: 55, xp: 1640, xpWithHerbs: 1860, seconds: 25, materials: { "Dragon's Whisker": 1, 'Hornet Antenna': 1 } },
    { name: 'Backlash Balm', level: 57, xp: 1718, xpWithHerbs: 2031, seconds: 25, materials: { Grotwort: 1, 'Luminant Gelatin': 1 } },
    { name: 'Berserker Potion', level: 58, xp: 1796, xpWithHerbs: 2109, seconds: 25, materials: { Grotwort: 1, 'Juvenile Eye': 1 } },
    { name: "Arcanist's Wrath", level: 59, xp: 1875, xpWithHerbs: 2188, seconds: 25, materials: { Grotwort: 1, 'Ancient Bat Eye': 1 } },
    { name: 'Forsworn Focus', level: 61, xp: 2578, xpWithHerbs: 3204, seconds: 30, materials: { Grotwort: 2, 'Ice Raptor Claw': 1 } },
    { name: 'Antidote', level: 63, xp: 2531, xpWithHerbs: 3439, seconds: 30, materials: { Sunspore: 2, 'Spectral Flintstone': 1 } },
    { name: 'Frostskin Potion', level: 65, xp: 2671, xpWithHerbs: 3579, seconds: 30, materials: { Sunspore: 2, 'Arosite Scarab Leg': 1 } },
    { name: 'Arctic Potion', level: 66, xp: 2625, xpWithHerbs: 3533, seconds: 30, materials: { Sunspore: 2, 'Shadow Flintstone': 1 } },
    { name: "Scavenger's Balm", level: 68, xp: 2718, xpWithHerbs: 3872, seconds: 30, materials: { Moonshade: 2, 'Phantom Flintstone': 1 } },
    { name: 'Vampirism Potion', level: 69, xp: 3390, xpWithHerbs: 4544, seconds: 35, materials: { Moonshade: 2, 'Spectral Fiend Eye': 1 } },
    { name: "Assassin's Tonic", level: 72, xp: 4500, xpWithHerbs: 5654, seconds: 40, materials: { Moonshade: 2, 'Phantom Fiend Eye': 2 } },
    { name: 'Auric Bloom', level: 73, xp: 5976, xpWithHerbs: 7516, seconds: 45, materials: { Witchweave: 2, 'Magnetite Scarab Leg': 2 } },
    { name: 'Mirrorback Brew', level: 75, xp: 5835, xpWithHerbs: 7375, seconds: 45, materials: { Witchweave: 2, 'Corrupted Eye': 2 } },
    { name: "Golem's Power", level: 76, xp: 6187, xpWithHerbs: 7727, seconds: 45, materials: { Witchweave: 2, 'Golemite Bat Eye': 2 } },
    { name: "Guardian's Bulwark", level: 77, xp: 9057, xpWithHerbs: 13047, seconds: 55, materials: { Voidberries: 3, 'Golemite Fiend Eye': 2 } },
    { name: 'Quietus', level: 78, xp: 19000, xpWithHerbs: 22990, seconds: 80, materials: { Voidberries: 3, 'Tormented Eye': 3 } },
    { name: 'Midas Brew', level: 79, xp: 72656, xpWithHerbs: 76646, seconds: 155, materials: { Voidberries: 3, 'Disdained Eye': 5 } },
    { name: 'Featherwalk Potion', level: 80, xp: 72656, xpWithHerbs: 76646, seconds: 155, materials: { Voidberries: 3, 'Disdained Eye': 5 } },
    { name: 'Sanguine Oath', level: 81, xp: 72656, xpWithHerbs: 80162, seconds: 155, materials: { Drakewing: 3, 'Disdained Eye': 5 } },
    { name: 'Dance of the Undead', level: 83, xp: 72656, xpWithHerbs: 80162, seconds: 155, materials: { Drakewing: 3, 'Disdained Eye': 5 } },
    { name: 'Gilded Transmutation', level: 84, xp: 10781, xpWithHerbs: 18287, seconds: 60, materials: { Drakewing: 3, 'Baby Dragon Spine': 2 } },
    { name: 'Life Elixir', level: 85, xp: 2500, seconds: 100 }, // только в plan.md, рецепт неизвестен
    { name: 'Cloudwalk Potion', level: 87, xp: 29687, xpWithHerbs: 41759, seconds: 100, materials: { Dustwind: 3, 'Rageful Eye': 3 } },
    { name: 'Distilled Extract', level: 90, xp: 72656, xpWithHerbs: 84728, seconds: 155, materials: { Dustwind: 3, 'Disdained Eye': 5 } },
    { name: 'Provocation Potion', level: 93, xp: 72656, xpWithHerbs: 89456, seconds: 155, materials: { Stonesage: 3, 'Disdained Eye': 5 } },
    { name: "Strigoi's Covenant", level: 97, xp: 72656, xpWithHerbs: 101792, seconds: 155, materials: { Dawnblossom: 3, 'Disdained Eye': 5 } },
    { name: "Death's Rally", level: 99, xp: 72656, xpWithHerbs: 101792, seconds: 155, materials: { Dawnblossom: 3, 'Disdained Eye': 5 } },
    { name: 'Liquid Grace', level: 100, xp: 80000, xpWithHerbs: 80000, seconds: 180, materials: { Frostweed: 3, 'Severed Ear': 5 }, note: 'В режиме «Сбор + варка» сервер даёт те же 80 000 XP, что и за одну варку. Похоже, опыт за 3 Frostweed (36 825) не учтён.' }, // сервер не прибавил сбор трав: ожидалось 116825, отдаёт 80000
  ],
  herbs: [
    { name: 'Brightrose', level: 1, xp: 1 },
    { name: 'Snowdrops', level: 10, xp: 7 },
    { name: 'Dewberries', level: 20, xp: 43 },
    { name: 'Duskbell', level: 27, xp: 87 },
    { name: 'Dunethorn', level: 35, xp: 120 },
    { name: 'Grimwood', level: 42, xp: 166 },
    { name: "Dragon's Whisker", level: 50, xp: 220 },
    { name: 'Grotwort', level: 56, xp: 313 },
    { name: 'Sunspore', level: 62, xp: 454 },
    { name: 'Moonshade', level: 68, xp: 577 },
    { name: 'Witchweave', level: 73, xp: 770 },
    { name: 'Voidberries', level: 77, xp: 1330 },
    { name: 'Drakewing', level: 81, xp: 2502 },
    { name: 'Dustwind', level: 85, xp: 4024 },
    { name: 'Stonesage', level: 91, xp: 5600 },
    { name: 'Dawnblossom', level: 96, xp: 9712 },
    { name: 'Frostweed', level: 100, xp: 12275 },
  ],

  // ===== Spellbinding =====
  tomes: [
    { name: 'Paper', level: 1, xp: 1, materials: { 'Pine Logs': 1 } },
    { name: 'Book', level: 3, xp: 5, materials: { Paper: 5, Leather: 1 } },
    { name: 'Ember Tome', level: 5, xp: 12, materials: { Book: 1, 'Relic of Fire': 1, 'Magic Essence': 1 } },
    { name: 'Leech Tome', level: 9, xp: 20, materials: { Book: 1, 'Relic of Nature': 1, 'Magic Essence': 1 } },
    { name: 'Icicle Tome', level: 15, xp: 28, materials: { Book: 1, 'Ice Relic': 1, 'Magic Essence': 1 } },
    { name: 'Haunt Tome', level: 20, xp: 40, materials: { Book: 1, 'Cursed Relic': 1, 'Magic Essence': 1 } },
    { name: 'Ignite Tome', level: 29, xp: 100, materials: { Book: 1, 'Relic of Fire': 1, 'Magic Essence': 5 } },
    { name: 'Drain Tome', level: 33, xp: 115, materials: { Book: 1, 'Relic of Nature': 1, 'Magic Essence': 3 } },
    { name: 'Freeze Tome', level: 40, xp: 200, materials: { Book: 1, 'Ice Relic': 1, 'Magic Essence': 3 } },
    { name: 'Curse Tome', level: 60, xp: 900, materials: { Book: 1, 'Cursed Relic': 1, 'Magic Essence': 3 } },
    { name: 'Inferno Tome', level: 68, xp: 1380, materials: { Book: 1, 'Relic of Fire': 1, 'Magic Essence': 10 } },
    { name: 'Consume Tome', level: 76, xp: 2110, materials: { Book: 1, 'Relic of Nature': 1, 'Magic Essence': 6 } },
    { name: 'Blizzard Tome', level: 80, xp: 2750, materials: { Book: 1, 'Ice Relic': 1, 'Magic Essence': 6 } },
    { name: 'Torture Tome', level: 92, xp: 4300, materials: { Book: 1, 'Cursed Relic': 1, 'Magic Essence': 6 } },
  ],
  // Только в plan.md, рецептов нет
  spellGear: [
    { name: 'Nightspun, часть сета', level: 60, xp: 5000, note: 'Требуемый уровень зависит от части: 60–65.' },
    { name: 'Golemite Staff', level: 75, xp: 900 },
    { name: 'Turmoil of Nydarax', level: 77, xp: 30000 },
    { name: 'Slivers of Corruption / Torment / Rage / Disdain', level: null, xp: 10000, note: 'Требуемый уровень неизвестен.' },
    { name: 'Corruption, часть сета', level: 80, xp: 50000 },
    { name: 'Torment, часть сета', level: 81, xp: 55000 },
    { name: 'Rage, часть сета', level: 82, xp: 60000 },
    { name: 'Disdain, часть сета', level: 83, xp: 65000 },
    { name: 'Turmoil, часть сета', level: 90, xp: 250000 },
  ],

  // ===== Бой =====
  monsters: [
    { name: 'Bat', level: 1, xp: 8, gold: 1 },
    { name: 'Chicken', level: 1, xp: 10, gold: 10 },
    { name: 'Slime', level: 4, xp: 16, gold: 3 },
    { name: 'Fishing Spider', level: 8, xp: 38, gold: 6 },
    { name: 'Mushroom', level: 10, xp: 46, gold: 7 },
    { name: 'Baby Seedling', level: 10, xp: 40, gold: 10 },
    { name: 'Forest Spider', level: 12, xp: 55, gold: 8 },
    { name: 'Cow', level: 14, xp: 50, gold: 8 },
    { name: 'Forest Bat', level: 15, xp: 60, gold: 10 },
    { name: 'Snow Bat', level: 18, xp: 125, gold: 35 },
    { name: 'Ice Slime', level: 21, xp: 165, gold: 45 },
    { name: 'Snowman', level: 25, xp: 210, gold: 59 },
    { name: 'Ice Spider', level: 28, xp: 250, gold: 80 },
    { name: 'Skeletal Snake', level: 30, xp: 300, gold: 110 },
    { name: 'Cave Spider', level: 34, xp: 350, gold: 145 },
    { name: 'Skeletal Bat', level: 35, xp: 385, gold: 170 },
    { name: 'Sapphire Scarab', level: 40, xp: 400, gold: 150 },
    { name: 'Cave Bat', level: 43, xp: 560, gold: 220 },
    { name: 'Bearlet', level: 45, xp: 800, gold: 94 },
    { name: 'Scorpion', level: 45, xp: 700, gold: 100 },
    { name: 'Ice Fiend', level: 47, xp: 850, gold: 280 },
    { name: 'Raptor', level: 49, xp: 900, gold: 315 },
    { name: 'Ruby Scarab', level: 50, xp: 1000, gold: 315 },
    { name: 'Shadow Fiend', level: 50, xp: 1500, gold: 225 },
    { name: 'Forest Fiend', level: 53, xp: 1080, gold: 325 },
    { name: 'Desert Raptor', level: 57, xp: 1850, gold: 415 },
    { name: 'Giant Crow', level: 60, xp: 225, gold: 26 },
    { name: 'Rock Fiend', level: 60, xp: 2000, gold: 390 },
    { name: 'Giant Hornet', level: 62, xp: 2100, gold: 400 },
    { name: 'Luminant Slime', level: 65, xp: 2200, gold: 420 },
    { name: 'Juvenile Venomling', level: 65, xp: 2300, gold: 430 },
    { name: 'Ancient Bat', level: 70, xp: 2400, gold: 434 },
    { name: 'Ice Raptor', level: 73, xp: 2750, gold: 450 },
    { name: 'Armoured Bear', level: 75, xp: 3000, gold: 600 },
    { name: 'Arosite Scarab', level: 75, xp: 2850, gold: 600 },
    { name: 'Spectral Flame', level: 75, xp: 2700, gold: 484 },
    { name: 'Shadow Flame', level: 78, xp: 2800, gold: 490 },
    { name: 'Cactus Soldier', level: 80, xp: 2800, gold: 490 },
    { name: 'Phantom Flame', level: 80, xp: 2900, gold: 500 },
    { name: 'Spectral Fiend', level: 85, xp: 3100, gold: 520 },
    { name: 'Phantom Fiend', level: 88, xp: 3600, gold: 580 },
    { name: 'Ancient Cyclops', level: 90, xp: 4000, gold: 650 },
    { name: 'Anubis', level: 90, xp: 4000, gold: 285 },
    { name: 'Magnetite Scarab', level: 90, xp: 4250, gold: 600 },
    { name: 'Corrupted Venomling', level: 92, xp: 4150, gold: 500 },
    { name: 'Golemite Bat', level: 95, xp: 4400, gold: 675 },
    { name: 'Golemite Fiend', level: 100, xp: 5270, gold: 700 },
    { name: 'Poltergeist', level: 100, xp: 250, gold: 100 },
    { name: 'Tormented Venomling', level: 100, xp: 7600, gold: 650 },
    { name: 'Defiled Scarab', level: 105, xp: 8000, gold: 650 },
    { name: 'Anubis Elite', level: 110, xp: 7500, gold: 750 },
    { name: 'Baby Dragon', level: 110, xp: 5750, gold: 800 },
    { name: 'Rageful Venomling', level: 110, xp: 9500, gold: 700 },
    { name: 'Brown Snake', level: 120, xp: 1000, gold: 300 },
    { name: 'Disdained Venomling', level: 125, xp: 15000, gold: 850 },
    { name: 'Purple Snake', level: 135, xp: 900, gold: 400 },
    { name: 'Desert Wolf', level: 140, xp: 13500, gold: 164 },
    { name: 'Sandstone Golem', level: 150, xp: 11500, gold: 650 },
    { name: 'Armoured Bear Elite', level: 175, xp: 15500, gold: 1050 },
  ],
};

const UNITS = {
  ore: ['руда', 'руды', 'руд'],
  log: ['бревно', 'бревна', 'брёвен'],
  fish: ['рыба', 'рыбы', 'рыб'],
  bait: ['наживка', 'наживки', 'наживок'],
  dish: ['блюдо', 'блюда', 'блюд'],
  bar: ['слиток', 'слитка', 'слитков'],
  item: ['предмет', 'предмета', 'предметов'],
  potion: ['зелье', 'зелья', 'зелий'],
  herb: ['трава', 'травы', 'трав'],
  kill: ['убийство', 'убийства', 'убийств'],
};

/*
 * Навыки и режимы. Группа режима: list — ключ из LISTS; xp — какие поля складывать (по умолчанию xp);
 * uses: 'bar' — на действие уходит сам слиток, а не его руда.
 * crafted — у предметов режима должен быть рецепт; если его нет в данных, приложение скажет об этом.
 */
const SKILLS = [
  { id: 'mining', name: 'Mining', ru: 'Горное дело', gather: true, modes: [
    { id: 'main', label: 'Добыча', unit: 'ore', groups: [{ list: 'mining' }] },
  ] },
  { id: 'woodcutting', name: 'Woodcutting', ru: 'Рубка леса', gather: true, modes: [
    { id: 'main', label: 'Рубка', unit: 'log', groups: [{ list: 'woodcutting' }] },
  ] },
  { id: 'fishing', name: 'Fishing', ru: 'Рыбалка', modes: [
    { id: 'main', label: 'По рыбе', unit: 'fish', groups: [{ list: 'fishing' }] },
    { id: 'baits', label: 'По наживке', unit: 'bait', hint: 'Средний опыт по всем рыбам, которых ловят на эту наживку.', groups: [{ list: 'fishingBaits' }] },
  ] },
  { id: 'cooking', name: 'Cooking', ru: 'Готовка', modes: [
    { id: 'main', label: 'По блюду', unit: 'dish', crafted: true, groups: [{ list: 'cooking' }] },
    { id: 'baits', label: 'По наживке', unit: 'bait', hint: 'Средний опыт за готовку улова с одной наживки.', groups: [{ list: 'cookingBaits' }] },
  ] },
  { id: 'smithing', name: 'Smithing', ru: 'Кузница', modes: [
    { id: 'smelt', label: 'Плавка', unit: 'bar', crafted: true, groups: [{ label: 'Слитки', list: 'bars', xp: ['xpSmelt'] }, { label: 'Самородки', list: 'nuggets', unit: 'item' }] },
    { id: 'forge', label: 'Ковка', unit: 'bar', crafted: true, hint: 'Опыт предмета = число слитков × опыт за слиток. У особых предметов опыт указан сразу за предмет.', groups: [{ label: 'За слиток', list: 'bars', xp: ['xpForge'], uses: 'bar' }, { label: 'Особые предметы', list: 'forgedItems', unit: 'item' }] },
    { id: 'both', label: 'Плавка + ковка', unit: 'bar', crafted: true, hint: 'Каждый слиток выплавляете и куёте сами.', groups: [{ list: 'bars', xp: ['xpSmelt', 'xpForge'] }] },
  ] },
  { id: 'crafting', name: 'Crafting', ru: 'Ремесло', modes: [
    { id: 'main', label: 'Создание', unit: 'item', crafted: true, groups: [{ label: 'Реликвии', list: 'relics' }, { label: 'Удочки', list: 'rods' }, { label: 'Ткачество', list: 'weaving' }] },
  ] },
  { id: 'alchemy', name: 'Alchemy', ru: 'Алхимия', modes: [
    { id: 'brew', label: 'Варка', unit: 'potion', crafted: true, groups: [{ list: 'potions' }] },
    { id: 'both', label: 'Сбор + варка', unit: 'potion', crafted: true, hint: 'Опыт за зелье вместе со сбором трав для него.', groups: [{ list: 'potions', xp: ['xpWithHerbs'] }] },
    { id: 'herbs', label: 'Сбор трав', unit: 'herb', groups: [{ list: 'herbs' }] },
  ] },
  { id: 'spellbinding', name: 'Spellbinding', ru: 'Чары', modes: [
    { id: 'main', label: 'Создание', unit: 'item', crafted: true, groups: [{ label: 'Книги', list: 'tomes' }, { label: 'Снаряжение', list: 'spellGear' }] },
  ] },
  { id: 'combat', name: 'Combat', ru: 'Бой', combat: true, modes: [
    { id: 'main', label: 'Монстры', unit: 'kill', groups: [{ list: 'monsters' }] },
  ] },
];

const NON_COMBAT = SKILLS.filter(s => !s.combat).map(s => s.id);

/*
 * Бонусы перемножаются. pct — проценты; for — 'навык' или 'навык/режим';
 * perSkill — выбор хранится отдельно для каждого навыка; taskOnly — только при выполнении задания.
 */
const BONUSES = [
  // 5 частей: по plan.md +1% (элитный +2%) за часть, полный сет +6% (+12%); число частей — вики
  { id: 'set', label: 'Сет навыка', for: NON_COMBAT, perSkill: true, options: [
    { label: 'Нет', pct: 0 },
    { label: 'I–III, 1 часть', pct: 1 }, { label: 'I–III, 2 части', pct: 2 }, { label: 'I–III, 3 части', pct: 3 }, { label: 'I–III, 4 части', pct: 4 }, { label: 'I–III, полный', pct: 6 },
    { label: 'Элитный, 1 часть', pct: 2 }, { label: 'Элитный, 2 части', pct: 4 }, { label: 'Элитный, 3 части', pct: 6 }, { label: 'Элитный, 4 части', pct: 8 }, { label: 'Элитный, полный', pct: 12 },
  ] },
  { id: 'worldBoost', label: 'World Boost', pct: 50, for: [...NON_COMBAT, 'combat'] },
  { id: 'wisdom', label: 'Relic of Wisdom', pct: 5, for: NON_COMBAT },
  { id: 'prospector', label: "Prospector's Necklace", pct: 5, for: ['mining'] }, // РАСХОЖДЕНИЕ внутри plan.md: OxiniX +4%, CoA Calculator +5%; на сервере бонусов нет, взято значение CoA Calculator
  { id: 'infernalRing', label: 'Infernal Ring', hint: '150 зарядов', pct: 4, for: ['smithing'] },
  { id: 'infernalHammer', label: 'Infernal Hammer', hint: '2000 зарядов', pct: 4, for: ['smithing'] },
  { id: 'forsworn', label: 'Forsworn Focus', hint: '5 минут', pct: 5, for: ['mining', 'woodcutting', 'fishing', 'alchemy/herbs'] },
  { id: 'relicExp', label: 'Relic of Experience', pct: 5, for: ['combat'] },
  { id: 'taskmaster', label: "Taskmaster's Brew", hint: '10 минут, только цели заданий', pct: 15, for: ['combat'], taskOnly: true },
  { id: 'expPotion', label: 'Зелье опыта', for: ['combat'], options: [
    { label: 'Нет', pct: 0 }, { label: 'Малое или среднее', pct: 5 }, { label: 'Большое', pct: 10 },
  ] },
];

// Скорость кирки и топора: уровень инструмента → секунды (plan.md)
const TOOLS = [
  { level: 1, seconds: 1.75 }, { level: 10, seconds: 1.65 }, { level: 20, seconds: 1.5 }, { level: 30, seconds: 1.4 }, { level: 50, seconds: 1.2 },
  { level: 60, seconds: 1.1 }, { level: 70, seconds: 1 }, { level: 80, seconds: 0.9 }, { level: 90, seconds: 0.8 }, { level: 95, seconds: 0.75 },
];

// Награда Taskboard как доля базового XP монстра за каждое назначенное убийство (plan.md)
const TASK_REWARDS = [
  { id: 'none', label: 'Без задания', share: 0 },
  { id: 'half', label: 'Обычное: половина XP монстра', share: 0.5 },
  { id: 'full', label: 'Полный XP монстра', share: 1 },
];

const GAME_DATA = {
  maxLevel: 120,
  petMaxLevel: 110,
  petShare: 1 / 5, // питомец получает 1/5 боевого опыта
  lists: LISTS, units: UNITS, skills: SKILLS, bonuses: BONUSES, tools: TOOLS, taskRewards: TASK_REWARDS,
};

if (typeof module !== 'undefined') module.exports = GAME_DATA;
