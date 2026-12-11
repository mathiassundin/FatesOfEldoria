/**
 * data/battles.js – Handgjorda strider: prologen (designbeslut fråga 16).
 *
 * Kartor skrivs som strängar, en rad per y. Tecknen står i data/terrain.js:
 *   . gräs   , väg   T skog   ^ berg   r ruin   F fort   o vattenpöl
 *   = bro    ~ vatten   # mur   C skattkista
 *
 *   timeOfDay / weather   tid och väder under striden (dag/natt, väder: tillägget §7)
 *   objective   rout = besegra alla fiender, boss = besegra bossen
 *   protect     hjältar som inte får falla (då är striden förlorad)
 *   deploy      max antal hjältar, hjältar som måste vara med och blå startrutor [x, y]
 *   allies      NPC-allierade (gröna) som styrs av datorn i den allierade fasen
 *   enemies     fiender: mall (data/enemies.js), nivå, ruta, AI och ev. wake = turen då en
 *               vakt börjar anfalla. AI: aggressive | guard | boss | healer | thief
 *   chests      innehåll i skattkistorna (gold eller item)
 *   triggers    händelser i början av en fas: scen och ev. förstärkningar
 *   scenes      dialoger (locales/story.*.js → story.scenes.<id>)
 *   biome       basmarken som ritas: forest (standard) | desert | snow | dungeon
 *   structures  byggnader över flera rutor: [{ id, x, y }] (data/terrain.js → STRUCTURES)
 *   props       dekor som inte ändrar terrängen: [{ id, x, y, flip? }] (assets/props/<id>.png,
 *               t.ex. campfire, altar, brazier, torch_stand, crates_sacks, weapon_rack)
 *   rewards     guld, föremål och rekryter vid seger
 *   next        nästa strid i storyn
 */
(function (FOE) {
  'use strict';

  const BATTLES = {
    prologue_1: {
      chapter: 'prologue', step: 0,
      map: [
        'TT...^^...TT',
        'T....^..T..T',
        '..T......TT.',
        '..........,,',
        ',,,,,,,,,,,.',
        '..T..#F#..T.',
        '.TT..#r#....',
        'TT.........T',
      ],
      timeOfDay: 'day', weather: 'clear',
      objective: { type: 'rout' },
      protect: ['aldric'],
      deploy: { max: 1, required: ['aldric'], starts: [[1, 4]] },
      allies: [],
      enemies: [
        { tpl: 'bandit', level: 1, x: 7, y: 4, ai: 'aggressive' },
        { tpl: 'sellsword', level: 1, x: 9, y: 3, ai: 'aggressive' },
        { tpl: 'sellsword', level: 1, x: 6, y: 5, ai: 'guard', wake: 2 },
      ],
      chests: {},
      triggers: [
        { turn: 2, side: 'enemy', scene: 'p1_reinforce', spawn: [{ tpl: 'bandit', level: 1, x: 11, y: 7, ai: 'aggressive' }] },
      ],
      scenes: { intro: 'p1_intro', victory: 'p1_victory' },
      rewards: { gold: 100, recruit: ['rowan'] },
      next: 'prologue_2',
    },

    prologue_2: {
      chapter: 'prologue', step: 1,
      map: [
        'TT...TT..^^T',
        'T..rr#...T^.',
        '...Fr.T.....',
        '.T..#..TT..r',
        ',,,,,,,,,,rF',
        '....T..o..rr',
        '.TT...oo.T..',
        'T...TT...TT.',
        'TT..C.T...TT',
      ],
      timeOfDay: 'dusk', weather: 'clear',
      objective: { type: 'boss' },
      protect: ['aldric', 'elowen'],
      deploy: { max: 2, required: ['aldric'], starts: [[0, 4], [1, 4], [0, 5], [1, 5]] },
      allies: [{ ref: 'elowen', x: 3, y: 2, ai: 'healer' }],
      enemies: [
        { tpl: 'varn', level: 4, x: 11, y: 4, ai: 'boss' },
        { tpl: 'sellsword', level: 2, x: 10, y: 5, ai: 'guard', wake: 3 },
        { tpl: 'bandit', level: 1, x: 9, y: 2, ai: 'guard', wake: 2 },
        { tpl: 'bandit', level: 2, x: 10, y: 6, ai: 'guard', wake: 2 },
        { tpl: 'poacher', level: 1, x: 10, y: 1, ai: 'guard', wake: 3 },
        { tpl: 'cutpurse', level: 1, x: 11, y: 7, ai: 'thief' },
      ],
      chests: { '4,8': { item: 'iron_lance' } },
      triggers: [
        { turn: 2, side: 'enemy', scene: 'p2_charge' },
      ],
      scenes: { intro: 'p2_intro', victory: 'p2_victory' },
      rewards: { gold: 200, items: ['potion'], recruit: ['elowen'] },
      next: null,
    },
  };

  /** Storyns ordning. game.flags.prologueStep räknar avklarade strider. */
  const PROLOGUE = Object.freeze(['prologue_1', 'prologue_2']);

  /* ---------- Kontroll vid uppstart ---------- */
  (function validateBattles() {
    const { TERRAIN_CHARS, ENEMIES, ROSTER_BY_ID, ITEMS, STRUCTURES, BIOMES } = FOE.data;
    for (const [id, b] of Object.entries(BATTLES)) {
      const fail = (msg) => { throw new Error(`Strid ${id}: ${msg}`); };
      const w = b.map[0].length;
      b.map.forEach((row, y) => {
        if (row.length !== w) fail(`rad ${y} har fel längd`);
        for (const ch of row) if (!TERRAIN_CHARS[ch]) fail(`okänt terrängtecken "${ch}"`);
      });
      const inside = ([x, y]) => x >= 0 && y >= 0 && x < w && y < b.map.length;
      for (const p of b.deploy.starts) if (!inside(p)) fail('startruta utanför kartan');
      for (const e of b.enemies) {
        if (!ENEMIES[e.tpl]) fail(`okänd fiende ${e.tpl}`);
        const n = ENEMIES[e.tpl].size || 1;
        if (!inside([e.x, e.y]) || !inside([e.x + n - 1, e.y + n - 1])) fail(`fiende ${e.tpl} utanför kartan`);
      }
      for (const a of b.allies) if (!ROSTER_BY_ID[a.ref]) fail(`okänd allierad ${a.ref}`);
      for (const [key, c] of Object.entries(b.chests)) {
        const [x, y] = key.split(',').map(Number);
        if (b.map[y]?.[x] !== 'C') fail(`kista ${key} står inte på en kistruta`);
        if (c.item && !ITEMS[c.item]) fail(`okänt föremål ${c.item} i kista`);
      }
      for (const r of b.rewards.recruit || []) if (!ROSTER_BY_ID[r]) fail(`okänd rekryt ${r}`);
      if (b.biome && !BIOMES[b.biome]) fail(`okänd miljö ${b.biome}`);
      for (const st of b.structures || []) {
        const def = STRUCTURES[st.id];
        if (!def) fail(`okänd byggnad ${st.id}`);
        if (!inside([st.x, st.y]) || !inside([st.x + def.w - 1, st.y + def.h - 1])) fail(`byggnad ${st.id} hamnar utanför kartan`);
      }
      for (const pr of b.props || []) {
        if (typeof pr.id !== 'string' || !pr.id) fail('föremål utan id');
        if (!inside([pr.x, pr.y])) fail(`föremål ${pr.id} utanför kartan`);
      }
    }
  })();

  Object.assign(FOE.data, { BATTLES, PROLOGUE });
})(window.FOE = window.FOE || {});
