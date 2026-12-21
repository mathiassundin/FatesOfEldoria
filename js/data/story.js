/**
 * data/story.js – Huvudstoryn "De fem sigillen" efter prologen (steg 9, tillägget §2,
 * designbeslut fråga 18 och avsnitt 3.12).
 *
 * Fem kapitel, ett sigill per kapitel, tre handgjorda strider i varje. Striderna
 * står på platser på världskartan: när truppen står där kan storystriden startas
 * från platskortet. game.flags.storyStep räknar avklarade storystrider (som
 * prologueStep för prologen), och när alla är klara sätts flags.storyDone, vilket
 * öppnar hela världen och endgame-skalningen i dungeonerna (steg 8).
 *
 * STORY: striderna i ordning. Varje strid har samma format som prologen
 * (data/battles.js) plus:
 *   chapter   kapitlet (1–5)
 *   at        platsen på världskartan (data/world.js) där striden utkämpas
 *   level     rekommenderad nivå. Är truppen starkare höjs fienderna (scale i
 *             js/battle.js), så att storyn aldrig blir en promenad
 *   opens     staden som öppnar sina portar efter segern (stadsvyn, js/townScreen.js)
 *   seal      kapitlets sista strid: sigillet räddas
 *   allies    kan ha level: den allierade kliver in på den nivån
 *
 * GATES: regionerna som är stängda tills storyn når dem (fråga 18). Spärren har
 * en orsak i världen, och spelledaren berättar den (world.locks.<region>).
 * The Green Realm och The Elderwoods är öppna efter prologen.
 *
 * Storyns egna fiender (kapitlens bossar och handelsmannen i sidouppdragen) läggs
 * till i ENEMIES här. Bilderna har mallens id: bosses/<id>_sprite och _portrait för
 * bossarna, enemies/merchant_sprite och _portrait (portrait: true) för handelsmannen. look är kodporträttet om en bild saknas.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const { S, SKIN } = D;
  const G = S;

  /* ---------- Storyns fiender ---------- */
  const STORY_ENEMIES = {
    // Kapitel 1: kultens predikant i träsket
    hessa: {
      classId: 'shaman', element: 'dark', level: 7, tags: ['arrogant'], name: 'Hessa', boss: true,
      base: S(30, 0, 10, 7, 6, 3, 4, 8), growth: G(70, 0, 50, 40, 35, 15, 20, 40),
      equipment: { weapon: 'shadow_tome' },
      look: { face: 'soft', skin: SKIN.pale, hair: '#c8c0d0', hairStyle: 'long', headgear: 'hood', outfit: '#3a1a2a', outfitStyle: 'robe', accent: '#a03a6a', eyes: '#c040a0' },
    },
    // Kapitel 2: desertörernas krigsherre i bergen
    gorran: {
      classId: 'armor_knight', element: 'earth', level: 12, tags: ['stoic', 'fierce'], name: 'Gorran', boss: true,
      base: S(44, 14, 0, 8, 4, 3, 15, 3), growth: G(90, 50, 0, 30, 15, 10, 50, 10),
      equipment: { weapon: 'steel_lance' },
      look: { face: 'broad', skin: SKIN.ruddy, hair: '#4a3a2a', hairStyle: 'short', beard: 'full', scar: true, headgear: 'helmet', outfit: '#5a5a62', outfitStyle: 'plate', accent: '#8a2a2a', eyes: '#3a2a1a' },
    },
    // Kapitel 3: förrädaren från Highwatch
    merrick: {
      classId: 'paladin', element: 'light', level: 16, tags: ['proud', 'noble'], name: 'Merrick', boss: true,
      base: S(46, 16, 4, 12, 11, 6, 13, 8), growth: G(80, 50, 10, 40, 35, 20, 35, 20),
      equipment: { weapon: 'silver_lance' },
      look: { face: 'strong', skin: SKIN.light, hair: '#b0a080', hairStyle: 'short', headgear: 'helmet', outfit: '#3a4a6a', outfitStyle: 'plate', accent: '#d0b060', eyes: '#4a6a8a' },
    },
    // Kapitel 4: wyvernryttarnas drottning vid oasen
    sabra: {
      classId: 'wyvern_rider', element: 'wind', level: 22, tags: ['fierce', 'proud'], name: 'Sabra', boss: true,
      base: S(52, 20, 0, 14, 14, 6, 15, 6), growth: G(85, 55, 0, 40, 40, 15, 40, 10),
      equipment: { weapon: 'silver_lance' },
      look: { face: 'soft', skin: SKIN.tan, hair: '#1a1010', hairStyle: 'long', headgear: 'helmet', outfit: '#6a3a1a', outfitStyle: 'plate', accent: '#d08030', eyes: '#d0a040' },
    },
    // Kapitel 5: the Master, gillets försvunne gillesmästare
    osric: {
      classId: 'lich', element: 'dark', level: 29, tags: ['arrogant', 'smart'], name: 'Osric Vane', boss: true,
      base: S(60, 0, 22, 15, 12, 7, 11, 17), growth: G(85, 0, 55, 40, 35, 15, 30, 45),
      equipment: { weapon: 'abyss' },
      abilities: { summon: { every: 3, tpl: 'cultist', count: 2, levelDrop: 3 } },
      look: { face: 'strong', skin: SKIN.light, hair: '#d0d0d8', hairStyle: 'long', beard: 'full', headgear: 'hood', outfit: '#1a1028', outfitStyle: 'robe', accent: '#b080ff', eyes: '#c090ff' },
    },
    // Sidouppdragen: handelsmannen som ska eskorteras (en allierad som inte slåss)
    // HP-basen 36 och tillväxten 200 %: handelsmannen når kanten 70-100 % av gångerna även när hjältarna bara anfaller
    merchant: {
      classId: 'thief', element: 'earth', level: 1, tags: ['greedy'], npc: true, portrait: true, variants: 2, // merchant_2_sprite och _portrait
      base: S(36, 2, 0, 2, 3, 5, 3, 2), growth: G(200, 10, 0, 20, 20, 30, 25, 20),
      equipment: { weapon: 'rusty_sword' },
      look: { face: 'broad', skin: SKIN.tan, hair: '#5a3a2a', hairStyle: 'short', beard: 'full', headgear: 'cap', outfit: '#6a4a8a', outfitStyle: 'leather', accent: '#d0a040', eyes: '#3a2a1a' },
      variantLooks: { 2: { skin: SKIN.light, hair: '#b0b0b4', beard: 'stubble' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
  };
  for (const [id, e] of Object.entries(STORY_ENEMIES)) {
    if (D.ENEMIES[id]) throw new Error(`Storyfiende ${id} finns redan`);
    const cls = D.CLASSES[e.classId];
    if (!cls) throw new Error(`Storyfiende ${id}: okänd klass`);
    if (!cls.weapons.includes(D.ITEMS[e.equipment.weapon]?.type)) throw new Error(`Storyfiende ${id}: klassen kan inte bära ${e.equipment.weapon}`);
    for (const k of Object.keys(e.abilities || {})) if (!D.ABILITY_KEYS.includes(k)) throw new Error(`Storyfiende ${id}: okänd förmåga ${k}`);
    if (e.variants != null && !(Number.isInteger(e.variants) && e.variants >= 1 && e.variants <= 9)) throw new Error(`Storyfiende ${id}: variants måste vara 1–9`);
    if (e.variants > 1 && e.boss) throw new Error(`Storyfiende ${id}: bossar har inga bildvarianter`);
    D.checkVariantLooks(`Storyfiende ${id}`, e);
    D.ENEMIES[id] = e;
  }

  /* ---------- Striderna ---------- */
  const E = (tpl, level, x, y, ai = 'aggressive', extra = {}) => ({ tpl, level, x, y, ai, ...extra });
  const LEFT = (rows) => rows.flatMap((y) => [[0, y], [1, y]]);

  const STORY_BATTLES = {
    /* ===== Kapitel 1: Sigillet under träsket (The Elderwoods) ===== */
    c1_1: {
      chapter: 1, at: 'trade_coast', level: 4,
      map: [
        'TTT..TT...TTT.',
        'T.....T..r..TT',
        '..TT.......T..',
        '..T....r......',
        ',,,,,,,,,,,,,,',
        '.....C...T....',
        '..o.......oo..',
        '~~..~~~...~~~~',
        '~~~~~~~~~~~~~~',
      ],
      timeOfDay: 'dusk', weather: 'clear',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 4, required: ['aldric'], starts: LEFT([3, 4, 5]) },
      allies: [{ ref: 'lyra', x: 4, y: 1, ai: 'aggressive', level: 4 }],
      enemies: [
        E('bandit', 4, 11, 4), E('bandit', 3, 10, 3), E('cultist', 3, 12, 2, 'healer'),
        E('hedge_mage', 3, 12, 5), E('poacher', 4, 13, 1, 'guard', { wake: 2 }), E('cutpurse', 3, 9, 6, 'thief'),
      ],
      chests: { '5,5': { gold: 120 } },
      triggers: [
        { turn: 3, side: 'enemy', scene: 'c1_1_more', spawn: [E('bandit', 4, 13, 3), E('cultist', 3, 13, 5, 'healer')] },
      ],
      scenes: { intro: 'c1_1_intro', victory: 'c1_1_victory' },
      rewards: { gold: 300, items: ['potion'], recruit: ['lyra'] },
    },

    c1_2: {
      chapter: 1, at: 'sylvanor', level: 5, opens: 'sylvanor',
      map: [
        'TTTT.TT...TTTT',
        'TF#.....T....T',
        'T.#..T.....r..',
        '..,,,,,,,,,,,,',
        '..,...T.......',
        'TF#.......T...',
        'TT#..TT.....TT',
        'TTTT..TTT..TTT',
      ],
      timeOfDay: 'night', weather: 'fog',
      objective: { type: 'survive', turns: 5 },
      protect: ['aldric'],
      deploy: { max: 4, required: ['aldric'], starts: [[0, 2], [1, 2], [0, 3], [1, 3], [0, 4], [1, 4]] },
      allies: [],
      enemies: [
        E('cultist', 4, 11, 1, 'healer'), E('bandit', 5, 10, 3), E('hedge_mage', 4, 12, 4),
        E('poacher', 4, 11, 6), E('sellsword', 5, 9, 2),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'enemy', spawn: [E('bandit', 5, 13, 3), E('poacher', 4, 13, 1)] },
        { turn: 3, side: 'enemy', scene: 'c1_2_wave', spawn: [E('dark_mage', 4, 13, 4), E('sellsword', 5, 13, 5), E('bandit', 5, 12, 2)] },
      ],
      scenes: { intro: 'c1_2_intro', victory: 'c1_2_victory' },
      rewards: { gold: 350, items: ['hi_potion'] },
    },

    c1_3: {
      chapter: 1, at: 'whisperfen', level: 6, seal: true, biome: 'swamp',
      map: [
        '~~..TT..oo..~~',
        '~..o....T...r~',
        '..T..~~...r...',
        '.....~~..o....',
        ',,,,,...,,,,r.',
        '..o...T..~~...',
        '~..TT....~~.o~',
        '~~....oo....~~',
      ],
      timeOfDay: 'day', weather: 'fog',
      objective: { type: 'boss' },
      protect: ['aldric'],
      deploy: { max: 4, required: ['aldric'], starts: LEFT([3, 4, 5]) },
      allies: [],
      props: [{ id: 'altar', x: 13, y: 4 }, { id: 'reeds', x: 4, y: 7 }, { id: 'statue_moss', x: 10, y: 1 }],
      enemies: [
        E('hessa', 6, 12, 4, 'boss'),
        E('cultist', 5, 11, 2, 'healer'), E('dark_mage', 5, 11, 5, 'guard', { wake: 2 }),
        E('fen_lurker', 5, 8, 3), E('will_o_wisp', 5, 9, 1), E('fen_lurker', 5, 7, 6),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'enemy', scene: 'c1_3_taunt' },
      ],
      scenes: { intro: 'c1_3_intro', victory: 'c1_3_victory' },
      rewards: { gold: 450, items: ['hi_potion', 'antidote'] },
    },

    /* ===== Kapitel 2: Sigillet i berget (The Wild Peaks) ===== */
    c2_1: {
      chapter: 2, at: 'dravkhar', level: 8, opens: 'dravkhar', biome: 'snow',
      map: [
        '^^^..^^^..^^^^',
        '^F#.....^....^',
        '.F#..r.....^..',
        '..,,,,,,,,,,,,',
        '..,....r......',
        '.F#.......^...',
        '^^#..^^.....^^',
        '^^^^.^^^..^^^^',
      ],
      timeOfDay: 'day', weather: 'snow',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 5, required: ['aldric'], starts: [[0, 2], [0, 3], [1, 3], [0, 4], [1, 4], [0, 5]] },
      allies: [{ ref: 'brynja', x: 2, y: 4, ai: 'aggressive', level: 8 }],
      enemies: [
        E('deserter_knight', 8, 9, 3), E('bandit_rider', 8, 10, 2), E('bandit_rider', 7, 11, 5),
        E('sellsword', 8, 8, 4), E('poacher', 7, 12, 1, 'guard', { wake: 2 }), E('hedge_mage', 7, 12, 4),
      ],
      chests: {},
      triggers: [
        { turn: 3, side: 'enemy', scene: 'c2_1_more', spawn: [E('bandit_rider', 8, 13, 3), E('deserter_knight', 8, 13, 4)] },
      ],
      scenes: { intro: 'c2_1_intro', victory: 'c2_1_victory' },
      rewards: { gold: 500, items: ['hi_potion'], recruit: ['brynja'] },
    },

    c2_2: {
      chapter: 2, at: 'irondeep', level: 9, opens: 'irondeep', biome: 'snow',
      map: [
        '^^^^^...^^^^^^',
        '^^^^......^^^^',
        '^^..T.....T.^^',
        '..,,,,,,,,,,..',
        '..,.r....r....',
        '..T.......C...',
        '^^......T...^^',
        '^^^^^..^^^^^^^',
      ],
      timeOfDay: 'night', weather: 'clear',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 5, required: ['aldric'], starts: [[0, 3], [1, 3], [0, 4], [1, 4], [0, 5], [1, 5]] },
      allies: [],
      structures: [{ id: 'dungeon_entrance', x: 6, y: 0 }],
      enemies: [
        E('cave_goblin', 8, 7, 2), E('cave_goblin', 8, 9, 3, 'thief'), E('troll', 9, 6, 3),
        E('dire_wolf', 8, 10, 4), E('cave_goblin', 8, 12, 5), E('troll', 9, 11, 2, 'guard', { wake: 2 }),
      ],
      chests: { '10,5': { item: 'hi_potion' } },
      triggers: [
        { turn: 2, side: 'enemy', scene: 'c2_2_mine', spawn: [E('cave_goblin', 8, 8, 2), E('dire_wolf', 8, 9, 1)] },
        { turn: 4, side: 'enemy', spawn: [E('troll', 9, 8, 2), E('cave_goblin', 8, 9, 2)] },
      ],
      scenes: { intro: 'c2_2_intro', victory: 'c2_2_victory' },
      rewards: { gold: 550, items: ['iron_ingot', 'iron_ingot'] },
    },

    c2_3: {
      chapter: 2, at: 'hammerfall', level: 11, seal: true, biome: 'snow',
      map: [
        '^^^..^^^..^^^^',
        '^...T...^....^',
        '..T...r.....#.',
        ',,,,,,,,,,,,r.',
        '.....T....r.#.',
        '..^......T...^',
        '^^^..^^.....^^',
        '^^^^^^^..^^^^^',
      ],
      timeOfDay: 'dawn', weather: 'snow',
      objective: { type: 'boss' },
      protect: ['aldric'],
      deploy: { max: 5, required: ['aldric'], starts: [[0, 2], [1, 2], [0, 3], [1, 3], [0, 4], [1, 4]] },
      allies: [],
      props: [{ id: 'rune_stone', x: 13, y: 3 }, { id: 'snowy_pine', x: 4, y: 1 }],
      enemies: [
        E('gorran', 12, 12, 3, 'boss'),
        E('deserter_knight', 10, 11, 2, 'guard'), E('deserter_knight', 10, 11, 4, 'guard'),
        E('bandit_rider', 10, 9, 1), E('sellsword', 10, 8, 3), E('poacher', 10, 12, 5, 'guard', { wake: 2 }),
        E('hedge_mage', 10, 10, 5), E('frost_wolf', 10, 7, 5),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'enemy', scene: 'c2_3_taunt' },
      ],
      scenes: { intro: 'c2_3_intro', victory: 'c2_3_victory' },
      rewards: { gold: 700, items: ['hi_potion', 'master_seal'] },
    },

    /* ===== Kapitel 3: Sigillet under gillet (The Green Realm) ===== */
    c3_1: {
      chapter: 3, at: 'alderford', level: 12,
      map: [
        'TT..T..~~..TTT',
        'T......~~....T',
        '..r...C~~.r...',
        ',,,,,,,==,,,,,',
        '.....T.~~.....',
        '..T....~~..C..',
        'TT...r.~~...TT',
        'TTT....~~..TTT',
      ],
      timeOfDay: 'day', weather: 'rain',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: LEFT([2, 3, 4]) },
      allies: [],
      enemies: [
        E('poacher', 12, 10, 1), E('poacher', 12, 10, 6, 'guard', { wake: 2 }), E('cutpurse', 12, 9, 4, 'thief'),
        E('sellsword', 12, 9, 3), E('bandit', 12, 11, 3), E('hedge_mage', 12, 12, 2), E('cutpurse', 12, 5, 6, 'thief'),
      ],
      chests: { '6,2': { gold: 300 }, '11,5': { item: 'hi_potion' } },
      triggers: [
        { turn: 3, side: 'enemy', scene: 'c3_1_boats', spawn: [E('bandit', 12, 9, 0), E('poacher', 12, 9, 7)] },
      ],
      scenes: { intro: 'c3_1_intro', victory: 'c3_1_victory' },
      rewards: { gold: 700, items: ['hi_potion'] },
    },

    c3_2: {
      chapter: 3, at: 'highwatch', level: 13,
      map: [
        '##############',
        '#...r....r...#',
        '#.F........F.#',
        ',,,,,,,,,,,,,#',
        '#......r.....#',
        '#.F........F.#',
        '#...r....r...#',
        '##############',
      ],
      timeOfDay: 'night', weather: 'clear',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: [[0, 3], [1, 3], [1, 2], [1, 4], [2, 3], [1, 1]] },
      allies: [{ ref: 'isolde', x: 3, y: 5, ai: 'aggressive', level: 13 }],
      enemies: [
        E('deserter_knight', 13, 7, 3), E('deserter_knight', 13, 11, 2, 'guard'), E('bandit_rider', 13, 10, 4),
        E('dark_mage', 12, 12, 1), E('dark_mage', 12, 12, 6, 'guard', { wake: 2 }), E('sellsword', 13, 9, 5), E('poacher', 12, 11, 5, 'guard'),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'enemy', scene: 'c3_2_alarm', spawn: [E('sellsword', 13, 12, 3), E('bandit_rider', 13, 12, 4)] },
      ],
      scenes: { intro: 'c3_2_intro', victory: 'c3_2_victory' },
      rewards: { gold: 800, items: ['elixir'], recruit: ['isolde'] },
    },

    c3_3: {
      chapter: 3, at: 'oakhaven', level: 15, seal: true,
      map: [
        'TT..T....TT..T',
        'T.....r.......',
        '.#F#.......T..',
        '.#.#,,,,,,,,,,',
        '.#F#....r.....',
        '..........T...',
        'T..TT.......TT',
        'TT.....TT..TTT',
      ],
      timeOfDay: 'dusk', weather: 'clear',
      objective: { type: 'boss' },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: [[2, 3], [0, 2], [0, 3], [0, 4], [2, 5], [4, 4]] },
      allies: [],
      structures: [{ id: 'church', x: 5, y: 5 }],
      enemies: [
        E('merrick', 16, 12, 3, 'boss'),
        E('deserter_knight', 15, 11, 2, 'guard'), E('deserter_knight', 15, 11, 4, 'guard'),
        E('bandit_rider', 13, 9, 1), E('bandit_rider', 13, 9, 6), E('dark_mage', 14, 10, 3, 'guard', { wake: 3 }),
        E('poacher', 14, 12, 1, 'guard', { wake: 2 }),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'enemy', scene: 'c3_3_wave', spawn: [E('sellsword', 14, 6, 0), E('bandit', 14, 7, 7)] },
      ],
      scenes: { intro: 'c3_3_intro', victory: 'c3_3_victory' },
      rewards: { gold: 1000, items: ['master_seal', 'elixir'] },
    },

    /* ===== Kapitel 4: Sigillet i oasen (The Ashen Wastes) ===== */
    c4_1: {
      chapter: 4, at: 'trade_ashroad', level: 17, biome: 'desert',
      map: [
        '^^....^^....^^',
        '^..r.......r.^',
        '......^.......',
        ',,,,,,,,,,,,,,',
        '....r.....^...',
        '..^.......r...',
        '^.....^^.....^',
        '^^^.......^^^^',
      ],
      timeOfDay: 'day', weather: 'clear',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: LEFT([2, 3, 4]) },
      allies: [{ ref: 'vespera', x: 3, y: 6, ai: 'aggressive', level: 17 }],
      enemies: [
        E('wyvern_raider', 17, 10, 1), E('wyvern_raider', 17, 12, 5), E('sand_raider', 17, 9, 3),
        E('sand_raider', 16, 11, 4), E('hedge_mage', 16, 12, 2), E('poacher', 16, 13, 3, 'guard', { wake: 2 }),
      ],
      chests: {},
      triggers: [
        { turn: 3, side: 'enemy', scene: 'c4_1_wings', spawn: [E('wyvern_raider', 17, 13, 0), E('wyvern_raider', 17, 13, 7)] },
      ],
      scenes: { intro: 'c4_1_intro', victory: 'c4_1_victory' },
      rewards: { gold: 1100, items: ['elixir'], recruit: ['vespera'] },
    },

    c4_2: {
      chapter: 4, at: 'vaelzar', level: 19, opens: 'vaelzar', biome: 'desert',
      map: [
        '^^^^#####^^^^^',
        '^...#.F.#....^',
        '....#...#.r...',
        ',,,,,,,,,,,,,,',
        '....#...#.....',
        '..r.#.F.#..r..',
        '^...........^^',
        '^^^^.....^^^^^',
      ],
      timeOfDay: 'night', weather: 'clear',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: LEFT([2, 3, 4]) },
      allies: [],
      enemies: [
        E('dark_mage', 18, 6, 1, 'guard'), E('dark_mage', 18, 6, 5, 'guard'), E('ash_imp', 17, 10, 2),
        E('ash_imp', 17, 11, 5), E('cultist', 18, 12, 3, 'healer'), E('sand_raider', 19, 9, 3),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'player', scene: 'c4_2_aurelia', allies: [{ ref: 'aurelia', x: 2, y: 6, ai: 'aggressive' }] },
        { turn: 3, side: 'enemy', scene: 'c4_2_gate', spawn: [E('ash_imp', 18, 13, 2), E('sand_raider', 19, 13, 4)] },
      ],
      scenes: { intro: 'c4_2_intro', victory: 'c4_2_victory' },
      rewards: { gold: 1200, items: ['elixir'], recruit: ['aurelia'] },
    },

    c4_3: {
      chapter: 4, at: 'sunscorch', level: 21, seal: true, biome: 'desert',
      map: [
        '^^....r....^^^',
        '^...........^^',
        '.....~~~......',
        ',,,,~~~~~,,,,,',
        '.....~~~...r..',
        '..r.........^.',
        '^^.....r....^^',
        '^^^^.....^^^^^',
      ],
      timeOfDay: 'day', weather: 'clear',
      objective: { type: 'boss' },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: LEFT([2, 3, 4]) },
      allies: [],
      props: [{ id: 'palm_tree', x: 4, y: 2 }, { id: 'palm_tree', x: 9, y: 4 }, { id: 'altar', x: 6, y: 0 }],
      enemies: [
        E('sabra', 22, 12, 3, 'boss'),
        E('wyvern_raider', 20, 11, 1, 'guard'), E('wyvern_raider', 20, 11, 5, 'guard'),
        E('sand_raider', 20, 9, 2), E('sand_raider', 20, 9, 5), E('hedge_mage', 20, 10, 4),
        E('cultist', 20, 13, 2, 'healer'), E('wyvern_raider', 21, 7, 6, 'guard', { wake: 3 }),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'player', scene: 'c4_3_thrainor', allies: [{ ref: 'thrainor', x: 3, y: 6, ai: 'aggressive' }] },
        { turn: 2, side: 'enemy', scene: 'c4_3_taunt' },
      ],
      scenes: { intro: 'c4_3_intro', victory: 'c4_3_victory' },
      rewards: { gold: 1500, items: ['elixir', 'master_seal'], recruit: ['thrainor'] },
    },

    /* ===== Kapitel 5: Det sista sigillet (vulkanen) ===== */
    c5_1: {
      chapter: 5, at: 'camp_ash', level: 24, biome: 'desert',
      map: [
        '^^^...^^^...^^',
        '^.....r......^',
        '..^.......^...',
        ',,,,,,,,,,,,,,',
        '....^....r....',
        '..r.....^.....',
        '^.....^......^',
        '^^^^.....^^^^^',
      ],
      timeOfDay: 'dusk', weather: 'clear',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: LEFT([2, 3, 4]) },
      allies: [{ ref: 'morwen', x: 3, y: 1, ai: 'aggressive', level: 24 }],
      enemies: [
        E('ash_imp', 23, 9, 1), E('ash_imp', 23, 10, 5), E('dark_mage', 24, 11, 2), E('dark_mage', 24, 12, 4, 'guard', { wake: 2 }),
        E('wyvern_raider', 24, 12, 6), E('sand_raider', 24, 9, 3), E('cultist', 23, 13, 3, 'healer'),
      ],
      chests: {},
      triggers: [
        { turn: 3, side: 'enemy', scene: 'c5_1_more', spawn: [E('ash_imp', 23, 13, 1), E('wyvern_raider', 24, 13, 5)] },
      ],
      scenes: { intro: 'c5_1_intro', victory: 'c5_1_victory' },
      rewards: { gold: 1600, items: ['elixir'], recruit: ['morwen'] },
    },

    c5_2: {
      chapter: 5, at: 'trade_dunes', level: 25, biome: 'desert',
      map: [
        '^^..r....r..^^',
        '^............^',
        '..r..^..^..r..',
        ',,,,,,,,,,,,,,',
        '.....r..r.....',
        '..^........^..',
        '^.....^^.....^',
        '^^^........^^^',
      ],
      timeOfDay: 'night', weather: 'clear',
      objective: { type: 'survive', turns: 6 },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: [[5, 3], [6, 3], [7, 3], [8, 3], [6, 4], [7, 4]] },
      allies: [],
      enemies: [
        E('sand_raider', 24, 0, 2), E('sand_raider', 24, 13, 4), E('wyvern_raider', 25, 13, 1),
        E('dark_mage', 24, 0, 5), E('ash_imp', 24, 12, 6),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'enemy', spawn: [E('sand_raider', 24, 0, 3), E('ash_imp', 24, 13, 3)] },
        { turn: 3, side: 'enemy', scene: 'c5_2_storm', spawn: [E('wyvern_raider', 25, 0, 1), E('dark_mage', 24, 13, 6), E('sand_raider', 24, 6, 0)] },
        { turn: 5, side: 'enemy', spawn: [E('wyvern_raider', 25, 13, 2), E('sand_raider', 24, 0, 4), E('ash_imp', 24, 7, 7)] },
      ],
      scenes: { intro: 'c5_2_intro', victory: 'c5_2_victory' },
      rewards: { gold: 1800, items: ['elixir', 'hi_potion'] },
    },

    c5_3: {
      chapter: 5, at: 'ignis_lair', level: 28, seal: true, biome: 'volcano',
      map: [
        '^^^^^^..^^^^^^',
        '^^....r....^^^',
        '^..r.......r.^',
        ',,,,,,,,,,,..^',
        '.....^...r...^',
        '^..r.......r.^',
        '^^......^...^^',
        '^^^^^....^^^^^',
      ],
      timeOfDay: 'night', weather: 'clear',
      objective: { type: 'boss' },
      protect: ['aldric'],
      deploy: { max: 6, required: ['aldric'], starts: [[1, 2], [2, 2], [0, 3], [1, 3], [0, 4], [1, 4]] },
      allies: [],
      props: [{ id: 'altar', x: 12, y: 3 }, { id: 'brazier', x: 11, y: 1 }, { id: 'brazier', x: 11, y: 6 }],
      enemies: [
        E('osric', 29, 12, 4, 'boss'),
        E('dark_mage', 27, 11, 2, 'guard'), E('dark_mage', 27, 11, 5, 'guard'),
        E('wyvern_raider', 27, 8, 1), E('wyvern_raider', 27, 8, 6), E('sand_raider', 26, 7, 3),
        E('ash_imp', 26, 9, 4), E('cultist', 26, 12, 1, 'healer'),
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'enemy', scene: 'c5_3_taunt' },
        { turn: 4, side: 'enemy', spawn: [E('wyvern_raider', 27, 6, 0), E('ash_imp', 26, 6, 7)] },
      ],
      scenes: { intro: 'c5_3_intro', victory: 'c5_3_victory' },
      rewards: { gold: 3000, items: ['elixir', 'elixir'] },
    },
  };

  /** Storyns ordning. game.flags.storyStep räknar avklarade strider. */
  const STORY = Object.freeze(Object.keys(STORY_BATTLES));
  const CHAPTERS = 5;

  /** Regionerna som öppnar när storyn når den här striden (fråga 18). */
  const GATES = Object.freeze({ peaks: 'c2_1', ashen: 'c4_1' });

  /* ---------- Kontroll vid uppstart ---------- */
  const NODES = D.WORLD.NODES;
  STORY.forEach((id, i) => {
    const b = STORY_BATTLES[id];
    b.kind = 'story';
    b.step = i;
    b.next = null;
    if (!NODES[b.at]) throw new Error(`Storystrid ${id}: okänd plats ${b.at}`);
    if (!Number.isInteger(b.chapter) || b.chapter < 1 || b.chapter > CHAPTERS) throw new Error(`Storystrid ${id}: fel kapitel`);
    if (b.opens && NODES[b.opens]?.kind !== 'town') throw new Error(`Storystrid ${id}: ${b.opens} är ingen stad`);
    if (b.objective.type === 'survive' && !(b.objective.turns > 0)) throw new Error(`Storystrid ${id}: antal turer saknas`);
    if (D.BATTLES[id]) throw new Error(`Strid ${id} finns redan`);
    D.checkBattle(id, b);
    D.BATTLES[id] = b;
  });
  for (let c = 1; c <= CHAPTERS; c++) {
    const ids = STORY.filter((id) => STORY_BATTLES[id].chapter === c);
    if (!ids.length || !STORY_BATTLES[ids[ids.length - 1]].seal) throw new Error(`Kapitel ${c}: sista striden ska rädda sigillet`);
  }
  for (const [region, id] of Object.entries(GATES)) {
    if (!D.WORLD.REGIONS[region] || !STORY.includes(id)) throw new Error(`Spärr för ${region}: okänd`);
    // striden som öppnar regionen ligger i den
    if (NODES[STORY_BATTLES[id].at].region !== region) throw new Error(`Spärr för ${region}: ${id} ligger inte i regionen`);
  }
  // en strid får inte ligga i en region som fortfarande är stängd när den är på tur
  STORY.forEach((id, i) => {
    const region = NODES[STORY_BATTLES[id].at].region;
    if (GATES[region] && STORY.indexOf(GATES[region]) > i) throw new Error(`Storystrid ${id}: regionen ${region} är stängd`);
  });

  // dungeoner som öppnar efter en storystrid (opens i data/dungeons.js, laddas före den här filen)
  for (const [id, d] of Object.entries(D.DUNGEONS || {})) {
    if (d.opens && !STORY.includes(d.opens)) throw new Error(`Dungeon ${id}: opens ${d.opens} är ingen storystrid`);
  }

  D.STORY = Object.freeze({ BATTLES: STORY, CHAPTERS, GATES });
})(window.FOE = window.FOE || {});
