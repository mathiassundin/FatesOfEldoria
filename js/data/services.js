/**
 * data/services.js – Byarnas tjänster (steg 10, designbeslut 3.13).
 *
 *   WHARF       Flodkajen i Alderford: kött, fisk och bär billigare än marknaden,
 *               dagens fångst till halva priset och resproviant (+1 på resetärningen)
 *   TRAINING    Övningsplatsen i Hammerfall: vapen-EXP mot guld, ett pass per hjälte och dygn
 *   APOTHECARY  Mirellas apotek i Whisperfen: färdiga brygder och de dyra bären
 *   MIRELLA     Mirellas stora brygd (0.11): från kapitel 4 ansluter hon när truppen
 *               lämnar ingredienserna (hydragiftet finns i Mirewood Deep)
 *   BAZAAR      Basaren i Sunscorch: sex varor per dygn ur en lista med smycken,
 *               krökta klingor, silvervapen och fjärrbesvärjelser
 *   ARENA       Arenan i Sunscorch: fem ranker i följd, högst tre hjältar mot gladiatorerna
 *
 * Gladiatorerna läggs till i FOE.data.ENEMIES (namnen står i locales/data.*.js → enemies.<id>).
 * Texterna står i locales/*.js under services.*.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const { S, SKIN, ITEMS } = D;
  const G = S;
  const f = Object.freeze;

  /* ---------- Flodkajen (Alderford) ---------- */
  const WHARF = f({
    goods: f(['trout', 'salmon', 'eel', 'venison', 'boar', 'fowl', 'heartberry', 'herbs']),
    discount: 0.8,        // kajens pris är 80 % av marknadens
    catchDiscount: 0.5,   // dagens fångst kostar hälften
    catchPool: f(['trout', 'salmon', 'eel', 'venison', 'boar', 'fowl']),
    // resproviant: +bonus på resetärningen de närmaste hops etapperna (en naturlig 1 står sig)
    provisions: f({ price: 60, hops: 5, bonus: 1 }),
  });

  /* ---------- Övningsplatsen (Hammerfall) ---------- */
  const TRAINING = f({
    gain: 20,             // vapen-EXP per pass (rank D kräver 30, C 70, B 120, A 180, S 250)
    price: f({ E: 100, D: 200, C: 400, B: 600, A: 900 }),
  });

  /* ---------- Mirellas apotek (Whisperfen) ---------- */
  const APOTHECARY = f(['regen_potion', 'cure_potion', 'ember_draught', 'shade_draught', 'hi_potion', 'elixir', 'hero_draught', 'ironbark_draught', 'dewberry', 'emberberry', 'shadeberry']);

  /* ---------- Basaren (Sunscorch) ---------- */
  const BAZAAR = f({
    daily: 6,
    pool: f([
      'swift_ring', 'ring_of_fate', 'ember_ring', 'amber_amulet', 'dice_pendant',
      'killing_edge', 'silver_sword', 'silver_lance', 'silver_axe', 'silver_bow',
      'sun_spear', 'shadow_reach', 'star_focus', 'silk_mantle', 'silver_helm', 'steel_gauntlets',
      'holy_ray', 'bolt_storm', 'plate_armor',
    ]),
  });

  /* ---------- Arenan (Sunscorch) ----------
   * Gladiatorerna: mallarna står på nivå 1 och växer med nivån (som dungeonernas monster).
   * Bilderna har mallens id: enemies/<id>_sprite och _portrait (portrait: true laddar porträttet), Kassims i bosses/.
   * variants: 2 ger en andra person: enemies/<id>_2_sprite och <id>_2_portrait (js/assetLoader.js). */
  const GLADIATORS = {
    gladiator: {
      classId: 'myrmidon', element: 'fire', level: 1, tags: ['proud'], portrait: true, variants: 2, // gladiator_2_sprite och _portrait
      base: S(18, 6, 0, 7, 8, 3, 3, 1), growth: G(70, 45, 0, 45, 55, 20, 20, 10),
      equipment: { weapon: 'steel_sword' },
      look: { face: 'strong', skin: SKIN.tan, hair: '#1a1010', hairStyle: 'short', headgear: 'helmet', outfit: '#8a3a2a', outfitStyle: 'leather', accent: '#d0a040', eyes: '#3a2a1a' },
      variantLooks: { 2: { face: 'soft', skin: SKIN.light, hair: '#141014', hairStyle: 'ponytail' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    pit_fighter: {
      classId: 'fighter', element: 'earth', level: 1, tags: ['fierce'], portrait: true, variants: 2, // pit_fighter_2_sprite och _portrait
      base: S(22, 8, 0, 4, 4, 1, 3, 0), growth: G(85, 55, 0, 30, 30, 10, 20, 5),
      equipment: { weapon: 'steel_axe' },
      look: { face: 'broad', skin: SKIN.ruddy, hair: '#2a1a12', hairStyle: 'short', beard: 'full', headgear: 'bandana', outfit: '#6a4a2a', outfitStyle: 'leather', accent: '#d0a040', eyes: '#3a2a1a' },
      variantLooks: { 2: { skin: SKIN.dark, hair: '#1a1410', hairStyle: 'bald' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    arena_lancer: {
      classId: 'soldier', element: 'wind', level: 1, tags: ['stoic'], portrait: true, variants: 2, // arena_lancer_2_sprite och _portrait
      base: S(20, 7, 0, 5, 4, 1, 5, 1), growth: G(75, 50, 0, 35, 30, 15, 35, 10),
      equipment: { weapon: 'steel_lance' },
      look: { face: 'strong', skin: SKIN.tan, hair: '#3a2a1a', hairStyle: 'short', headgear: 'helmet', outfit: '#a08050', outfitStyle: 'plate', accent: '#8a2a2a', eyes: '#3a2a1a' },
      variantLooks: { 2: { face: 'broad', skin: SKIN.brown, hair: '#4a4a4e', hairStyle: 'long' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    arena_archer: {
      classId: 'archer', element: 'wind', level: 1, tags: ['sarcastic'], portrait: true, variants: 2, // arena_archer_2_sprite och _portrait
      base: S(17, 5, 0, 6, 5, 2, 2, 1), growth: G(60, 45, 0, 45, 40, 20, 15, 10),
      equipment: { weapon: 'steel_bow' },
      look: { face: 'young', skin: SKIN.tan, hair: '#1a1010', hairStyle: 'long', headgear: 'hood', outfit: '#c0a070', outfitStyle: 'leather', accent: '#8a4a2a', eyes: '#3a2a1a' },
      variantLooks: { 2: { face: 'strong', skin: SKIN.brown, hair: '#141014', hairStyle: 'short', scar: true } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    arena_mage: {
      classId: 'fire_mage', element: 'fire', level: 1, tags: ['arrogant'], portrait: true, variants: 2, // arena_mage_2_sprite och _portrait
      base: S(16, 0, 6, 5, 4, 2, 1, 4), growth: G(55, 0, 55, 40, 35, 20, 10, 30),
      equipment: { weapon: 'flame_storm' },
      look: { face: 'soft', skin: SKIN.tan, hair: '#2a1a12', hairStyle: 'long', headgear: 'hood', outfit: '#8a2a2a', outfitStyle: 'robe', accent: '#d0a040', eyes: '#8a2a2a' },
      variantLooks: { 2: { skin: SKIN.brown, hair: '#141014', hairStyle: 'wild', eyes: '#8a4a1a' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    // arenans mästare: den som tog över efter Zara (designbeslut 3.13). Mallens nivå = rank 5
    kassim: {
      classId: 'swordmaster', element: 'fire', level: 25, tags: ['proud', 'fierce'], name: 'Kassim', boss: true,
      base: S(50, 19, 0, 20, 21, 10, 11, 8), growth: G(80, 50, 0, 45, 50, 20, 25, 15),
      equipment: { weapon: 'silver_sword' },
      look: { face: 'strong', skin: SKIN.tan, hair: '#1a1010', hairStyle: 'long', scar: true, headgear: 'bandana', outfit: '#d0a040', outfitStyle: 'leather', accent: '#8a2a2a', eyes: '#d0a040' },
    },
  };

  /**
   * Arenakartan: sand, en mur i mitten och fyra pelarrester (ruin, bra försvar).
   * Hjältarna börjar till vänster, gladiatorerna till höger.
   */
  const ARENA_MAP = f([
    '............',
    '..r......r..',
    '............',
    '.....##.....',
    '.....##.....',
    '............',
    '..r......r..',
    '............',
  ]);
  const ARENA_STARTS = f([[1, 3], [1, 4], [0, 2], [0, 5]].map(f));
  const FOE_SPOTS = f([[10, 3], [10, 4], [11, 2], [11, 5], [9, 1]].map(f));
  const ARENA_PROPS = f([
    f({ id: 'weapon_rack', x: 0, y: 0 }), f({ id: 'brazier', x: 11, y: 0 }),
    f({ id: 'brazier', x: 0, y: 7 }), f({ id: 'weapon_rack', x: 11, y: 7, flip: true }),
  ]);

  /**
   * Rankerna i ordning. Gladiatorernas nivå = max(min, de tre starkastes snitt) + plus.
   * first = belöningen första gången, därefter repeatShare av guldet och inget föremål.
   * foes = mallarna; en boss står först.
   */
  const ARENA = f({
    maxHeroes: 3,
    recruit: 'zara',      // ansluter när mästarrangen vinns första gången (0.11)
    repeatShare: 0.25,
    ranks: f([
      f({ id: 'sand', fee: 50, min: 17, plus: 0, foes: f(['gladiator', 'pit_fighter', 'arena_archer']), first: f({ gold: 600, item: 'hi_potion' }) }),
      f({ id: 'bronze', fee: 100, min: 19, plus: 1, foes: f(['gladiator', 'arena_lancer', 'arena_mage']), first: f({ gold: 900, item: 'swift_ring' }) }),
      f({ id: 'silver', fee: 150, min: 21, plus: 2, foes: f(['gladiator', 'pit_fighter', 'arena_lancer', 'arena_archer']), first: f({ gold: 1200, item: 'dice_pendant' }) }),
      f({ id: 'gold', fee: 200, min: 23, plus: 2, foes: f(['gladiator', 'gladiator', 'arena_mage', 'arena_lancer']), first: f({ gold: 1600, item: 'ring_of_fate' }) }),
      f({ id: 'champion', fee: 300, min: 25, plus: 2, boss: 'kassim', foes: f(['kassim', 'gladiator', 'arena_archer', 'arena_mage']), first: f({ gold: 2500, item: 'winged_boots' }) }),
    ]),
    map: ARENA_MAP, starts: ARENA_STARTS, spots: FOE_SPOTS, props: ARENA_PROPS,
  });

  /* ---------- Kontroll vid uppstart ---------- */
  for (const [id, e] of Object.entries(GLADIATORS)) {
    if (D.ENEMIES[id]) throw new Error(`Gladiator ${id} finns redan`);
    const cls = D.CLASSES[e.classId];
    if (!cls) throw new Error(`Gladiator ${id}: okänd klass`);
    if (!cls.weapons.includes(ITEMS[e.equipment.weapon]?.type)) throw new Error(`Gladiator ${id}: klassen kan inte bära ${e.equipment.weapon}`);
    if (e.variants != null && !(Number.isInteger(e.variants) && e.variants >= 1 && e.variants <= 9)) throw new Error(`Gladiator ${id}: variants måste vara 1–9`);
    D.checkVariantLooks(`Gladiator ${id}`, e);
    D.ENEMIES[id] = e;
  }
  const sold = (id, where) => {
    const def = ITEMS[id];
    if (!def) throw new Error(`${where}: okänt föremål ${id}`);
    if (def.craftOnly || def.monsterOnly || def.noShop || def.unique || !def.price) throw new Error(`${where}: ${id} ska inte säljas`);
  };
  WHARF.goods.forEach((id) => sold(id, 'Kajen'));
  for (const id of WHARF.catchPool) if (!WHARF.goods.includes(id)) throw new Error(`Kajen: fångsten ${id} säljs inte`);
  APOTHECARY.forEach((id) => sold(id, 'Apoteket'));
  BAZAAR.pool.forEach((id) => sold(id, 'Basaren'));
  if (BAZAAR.pool.length < BAZAAR.daily) throw new Error('Basaren: för få varor');
  for (const r of ARENA.ranks) {
    for (const tpl of r.foes) if (!D.ENEMIES[tpl]) throw new Error(`Arenan ${r.id}: okänd gladiator ${tpl}`);
    if (r.foes.length > FOE_SPOTS.length) throw new Error(`Arenan ${r.id}: för många gladiatorer`);
    if (!ITEMS[r.first.item]) throw new Error(`Arenan ${r.id}: okänt föremål ${r.first.item}`);
  }
  for (const k of Object.keys(TRAINING.price)) if (!D.RANKS.includes(k)) throw new Error(`Övningsplatsen: okänd rank ${k}`);

  /* ---------- Mirellas uppdrag (0.11) ---------- */
  const MIRELLA = f({ hero: 'mirella', chapter: 4, needs: f({ hydra_venom: 2, shadeberry: 3, herbs: 5 }) });
  for (const id of Object.keys(MIRELLA.needs)) if (ITEMS[id]?.category !== 'material') throw new Error(`Mirellas uppdrag: okänt material ${id}`);

  Object.assign(D, { SERVICES: f({ WHARF, TRAINING, APOTHECARY, BAZAAR, ARENA, MIRELLA }) });
})(window.FOE = window.FOE || {});
