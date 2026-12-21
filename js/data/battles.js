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
 *   captives    fångar: [{ ref, x, y, ai, scene }] står still och kan inte anfallas. När en
 *               hjälte står bredvid när spelarfasen tar slut blir fången allierad och
 *               scenen spelas (Elowen i Prolog III)
 *   enemies     fiender: mall (data/enemies.js), nivå, ruta, AI och ev. wake = turen då en
 *               vakt börjar anfalla. AI: aggressive | guard | boss | healer | thief
 *   chests      innehåll i skattkistorna (gold eller item)
 *   triggers    händelser i början av en fas: scen, fiendeförstärkningar (spawn) och
 *               allierade som ansluter mitt i striden (allies: [{ ref, x, y, ai }])
 *   scenes      dialoger (locales/story.*.js → story.scenes.<id>)
 *   biome       basmarken som ritas: forest (standard) | desert | snow | dungeon | swamp | ash | volcano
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
        { turn: 2, side: 'player', scene: 'p1_rowan', allies: [{ ref: 'rowan', x: 2, y: 2, ai: 'aggressive' }] },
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
        { tpl: 'sellsword', level: 1, x: 10, y: 5, ai: 'guard', leash: 2 }, // livvakt hos Varn: håller sig nära honom
        { tpl: 'bandit', level: 1, x: 9, y: 2, ai: 'guard', wake: 3 },
        { tpl: 'poacher', level: 1, x: 10, y: 1, ai: 'guard', leash: 1 }, // vaktar Varn och jagar inte Elowen (kort koppel: bågen når långt)
        { tpl: 'cutpurse', level: 1, x: 11, y: 7, ai: 'thief' },
      ],
      chests: { '4,8': { item: 'iron_lance' } },
      triggers: [
        { turn: 2, side: 'enemy', scene: 'p2_charge' },
      ],
      scenes: { intro: 'p2_intro', victory: 'p2_victory' },
      // Elowen ansluter inte här: hon kidnappas i segerscenen och räddas i Prolog III
      rewards: { gold: 150, items: ['potion'] },
      next: 'prologue_3',
    },

    prologue_3: {
      chapter: 'prologue', step: 2,
      map: [
        'TTT..^^...TTTT',
        'TT...^..T...TT',
        'T.T..........T',
        '.....T.......T',
        ',,,,,,,,,,,,..',
        '..T...........',
        'TT............',
        'T.C...........',
        'TT..TT.......T',
        'TTT.TTT..TTTTT',
      ],
      timeOfDay: 'night', weather: 'clear',
      objective: { type: 'boss' },
      protect: ['aldric', 'elowen'],
      deploy: { max: 2, required: ['aldric', 'rowan'], starts: [[0, 4], [1, 4], [0, 5], [1, 5]] },
      allies: [],
      captives: [{ ref: 'elowen', x: 12, y: 6, ai: 'healer', scene: 'p3_rescue' }],
      structures: [{ id: 'bandit_hideout', x: 10, y: 1 }, { id: 'camp_tent', x: 11, y: 7 }],
      props: [
        { id: 'campfire', x: 7, y: 5 }, { id: 'torch_stand', x: 9, y: 1 }, { id: 'torch_stand', x: 12, y: 2 },
        { id: 'crates_sacks', x: 13, y: 5 }, { id: 'weapon_rack', x: 9, y: 2, flip: true },
      ],
      enemies: [
        { tpl: 'varn', level: 4, x: 10, y: 3, ai: 'boss' },
        { tpl: 'bandit_rider', level: 1, x: 11, y: 5, ai: 'guard', wake: 4 },
        { tpl: 'sellsword', level: 2, x: 9, y: 5, ai: 'guard', wake: 3 },
        { tpl: 'poacher', level: 2, x: 8, y: 2, ai: 'guard', wake: 2 },
      ],
      chests: { '2,7': { gold: 150 } },
      triggers: [
        { turn: 2, side: 'enemy', scene: 'p3_taunt' },
      ],
      scenes: { intro: 'p3_intro', victory: 'p3_victory' },
      rewards: { gold: 250, items: ['potion'], recruit: ['elowen'] },
      next: null,
    },
  };

  /** Storyns ordning. game.flags.prologueStep räknar avklarade strider. */
  const PROLOGUE = Object.freeze(['prologue_1', 'prologue_2', 'prologue_3']);

  /* ---------- Kontroll av en strid ----------
   * Körs för de handgjorda striderna vid uppstart och för genererade strider
   * (bakhåll, js/world.js) när de skapas och när en sparfil laddas.
   * Kastar ett fel med en teknisk beskrivning om något inte stämmer.
   */
  function checkBattle(id, b) {
    const { TERRAIN_CHARS, ENEMIES, ROSTER_BY_ID, ITEMS, STRUCTURES, BIOMES } = FOE.data;
    {
      const fail = (msg) => { throw new Error(`Strid ${id}: ${msg}`); };
      if (!Array.isArray(b.map) || !b.map.length || b.map.some((row) => typeof row !== 'string')) fail('kartan saknas');
      if (!b.deploy || !Array.isArray(b.deploy.starts) || !Array.isArray(b.deploy.required) || !Array.isArray(b.enemies)) fail('deploy eller fiender saknas');
      if (!b.objective || !['rout', 'boss', 'survive', 'escort'].includes(b.objective.type)) fail('okänt mål');
      if (b.objective.type === 'survive' && !(Number.isInteger(b.objective.turns) && b.objective.turns > 0)) fail('överlev: antal turer saknas');
      if (b.objective.type === 'escort' && (!b.escort || !ENEMIES[b.escort.tpl])) fail('eskort: vem som ska eskorteras saknas');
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
      for (const a of b.allies || []) if (!ROSTER_BY_ID[a.ref]) fail(`okänd allierad ${a.ref}`);
      for (const c of b.captives || []) {
        if (!ROSTER_BY_ID[c.ref]) fail(`okänd fånge ${c.ref}`);
        if (!inside([c.x, c.y])) fail(`fånge ${c.ref} utanför kartan`);
      }
      for (const tr of b.triggers || []) {
        for (const a of tr.allies || []) if (!ROSTER_BY_ID[a.ref]) fail(`okänd allierad ${a.ref} i händelse`);
        for (const e of tr.spawn || []) if (!ENEMIES[e.tpl]) fail(`okänd fiende ${e.tpl} i händelse`);
      }
      for (const [key, c] of Object.entries(b.chests || {})) {
        const [x, y] = key.split(',').map(Number);
        if (b.map[y]?.[x] !== 'C') fail(`kista ${key} står inte på en kistruta`);
        if (c.item && !ITEMS[c.item]) fail(`okänt föremål ${c.item} i kista`);
      }
      for (const r of b.rewards?.recruit || []) if (!ROSTER_BY_ID[r]) fail(`okänd rekryt ${r}`);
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
  }
  for (const [id, b] of Object.entries(BATTLES)) checkBattle(id, b);

  Object.assign(FOE.data, { BATTLES, PROLOGUE, checkBattle });
})(window.FOE = window.FOE || {});
