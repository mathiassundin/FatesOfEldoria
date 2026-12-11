/**
 * data/items.js – Vapen, sköldar/fokus, rustningar, ringar, halsband,
 * förbrukningsvaror, material, smidesrecept och uppgraderingsregler.
 *
 * Namn och beskrivningar översätts (locales/data.*.js → items.<id>).
 *
 * Vapen:  type, rank (E–S), mt (styrka), hit, crit, range [min, max], uses (hållbarhet), price
 *         Bågar: 2–4 rutor (natt/regn −1, men aldrig under 3), alltid effektiva
 *         mot flygande enheter (3x vapenskada). Longbow når 2–7.
 *         Fjärrbesvärjelser (farCast) når 1–5 rutor men är svagare och dyrare.
 *         Magi (anima/light/dark) använder MAG i stället för STR.
 *         Stavar: heal (HP), rangeMagHalf (räckvidd = MAG/2), effect.
 * Utrustning: bonus {stat: värde}, plus valfria specialeffekter.
 */
(function (FOE) {
  'use strict';

  const RANKS = Object.freeze(['E', 'D', 'C', 'B', 'A', 'S']);
  /** Vapen-EXP som krävs för varje rank. */
  const RANK_EXP = Object.freeze({ E: 0, D: 30, C: 70, B: 120, A: 180, S: 250 });

  const MELEE = ['sword', 'lance', 'axe'];
  const MAGIC = ['anima', 'light', 'dark'];
  const WEAPON_TYPES = Object.freeze([...MELEE, 'bow', ...MAGIC, 'staff']);

  /** Vapen- och magitriangeln: nyckeln slår värdet (designbeslut / GDD 5.4). */
  const TRIANGLE = Object.freeze({
    sword: 'axe', axe: 'lance', lance: 'sword',
    anima: 'light', light: 'dark', dark: 'anima',
  });
  const TRIANGLE_BONUS = Object.freeze({ hit: 20, avoid: 20, damagePct: 20 });

  const ELEMENTS = Object.freeze(['fire', 'water', 'wind', 'earth', 'light', 'dark']);

  /* ---------- Hjälpare för kompakt data ---------- */
  const W = (type, rank, mt, hit, crit, uses, price, extra = {}) => ({
    category: 'weapon', type, rank, mt, hit, crit, uses, price,
    range: type === 'bow' ? [2, 4] : MAGIC.includes(type) ? [1, 2] : [1, 1],
    ...(type === 'bow' ? { effective: ['flying'] } : {}),
    ...extra,
  });
  const ST = (rank, uses, price, extra) => ({ category: 'weapon', type: 'staff', rank, mt: 0, hit: 100, crit: 0, uses, price, range: [1, 1], ...extra });
  const GEAR = (category, price, bonus, extra = {}) => ({ category, price, bonus, ...extra });
  const USE = (price, extra) => ({ category: 'consumable', price, stack: 99, ...extra });
  const MAT = (price) => ({ category: 'material', price, stack: 999 });

  const ITEMS = {
    /* ----- Svärd ----- */
    rusty_sword:   W('sword', 'E', 4, 85, 0, 50, 200), // Aldrics startvapen: svagt men tåligt, ska räcka genom prologen
    iron_sword:    W('sword', 'E', 5, 90, 0, 46, 460),
    steel_sword:   W('sword', 'D', 8, 75, 0, 30, 600),
    killing_edge:  W('sword', 'C', 8, 80, 30, 20, 1300),
    flame_sword:   W('sword', 'C', 9, 85, 5, 30, 1100, { element: 'fire', craftOnly: true }),
    silver_sword:  W('sword', 'A', 12, 80, 0, 20, 1500),

    /* ----- Lansar ----- */
    iron_lance:    W('lance', 'E', 6, 80, 0, 45, 360),
    javelin:       W('lance', 'D', 6, 65, 0, 20, 400, { range: [1, 2] }),
    steel_lance:   W('lance', 'D', 9, 70, 0, 30, 480),
    frost_spear:   W('lance', 'C', 10, 80, 5, 30, 1100, { element: 'water', craftOnly: true }),
    silver_lance:  W('lance', 'A', 13, 75, 0, 20, 1200),

    /* ----- Yxor ----- */
    iron_axe:      W('axe', 'E', 7, 75, 0, 45, 270),
    hand_axe:      W('axe', 'D', 7, 60, 0, 20, 300, { range: [1, 2] }),
    steel_axe:     W('axe', 'D', 10, 65, 0, 30, 360),
    rune_axe:      W('axe', 'C', 11, 75, 5, 30, 1100, { element: 'fire', craftOnly: true }),
    silver_axe:    W('axe', 'A', 14, 70, 0, 20, 1000),

    /* ----- Pilbågar (2–4 rutor, natt/regn 2–3; 3x mot flygande) ----- */
    iron_bow:      W('bow', 'E', 6, 85, 0, 45, 540),
    yew_bow:       W('bow', 'E', 5, 90, 5, 40, 600),
    steel_bow:     W('bow', 'D', 9, 75, 0, 30, 720),
    wind_bow:      W('bow', 'C', 9, 85, 10, 30, 1200, { element: 'wind', craftOnly: true }),
    silver_bow:    W('bow', 'A', 13, 75, 0, 20, 1600),
    // Longbow: skjuter 2–7 rutor (6 på natt eller i regn). Svagare och mindre
    // träffsäker än vanliga bågar. För senare steg: ännu ingen säljer eller tappar den.
    longbow:       W('bow', 'B', 7, 65, 0, 20, 2000, { range: [2, 7] }),

    /* ----- Magiska böcker: Anima (eld/vind/åska) ----- */
    fire_tome:     W('anima', 'E', 5, 90, 0, 40, 560, { element: 'fire' }),
    wind_tome:     W('anima', 'E', 4, 100, 5, 40, 560, { element: 'wind' }),
    thunder_tome:  W('anima', 'D', 8, 80, 5, 35, 700, { element: 'wind' }),
    flame_storm:   W('anima', 'B', 11, 80, 0, 25, 1300, { element: 'fire' }),
    bolt_storm:    W('anima', 'A', 14, 75, 5, 20, 1800, { element: 'wind' }),
    // Fjärrbesvärjelser (farCast): når 1–5 rutor, men svaga, ovissa och dyra.
    // För senare steg: ännu ingen säljer eller tappar dem.
    starfall:      W('anima', 'B', 7, 65, 0, 8, 2400, { element: 'fire', range: [1, 5], farCast: true }),
    /* Monstervapen: bara fiender bär dem (säljs, smids och tappas aldrig) */
    dragon_breath: W('anima', 'A', 14, 85, 5, 99, 0, { element: 'fire', monsterOnly: true }),

    /* ----- Ljus ----- */
    glimmer:       W('light', 'E', 4, 95, 5, 40, 500, { element: 'light' }),
    radiance:      W('light', 'C', 9, 85, 0, 30, 1000, { element: 'light' }),
    holy_ray:      W('light', 'A', 13, 80, 5, 20, 1900, { element: 'light' }),
    sun_spear:     W('light', 'B', 6, 75, 0, 8, 2400, { element: 'light', range: [1, 5], farCast: true }),

    /* ----- Mörker ----- */
    shadow_tome:   W('dark', 'E', 7, 80, 0, 40, 600, { element: 'dark' }),
    umbra:         W('dark', 'C', 11, 70, 0, 30, 1100, { element: 'dark' }),
    abyss:         W('dark', 'A', 15, 70, 5, 20, 2000, { element: 'dark' }),
    shadow_reach:  W('dark', 'B', 8, 60, 0, 8, 2400, { element: 'dark', range: [1, 5], farCast: true }),

    /* ----- Trollstavar (helande & stöd) ----- */
    heal_staff:    ST('E', 30, 600, { heal: 10 }),
    mend_staff:    ST('C', 20, 1000, { heal: 20 }),
    physic_staff:  ST('B', 15, 1500, { heal: 10, rangeMagHalf: true }),
    restore_staff: ST('C', 15, 900, { effect: 'cure' }),
    rescue_staff:  ST('B', 5, 1500, { effect: 'rescue', rangeMagHalf: true }),
    warp_staff:    ST('A', 5, 2500, { effect: 'warp' }),

    /* ----- Sköldar (närstridsklasser) och fokus (magiker/helare) ----- */
    wooden_shield: GEAR('shield', 150, { def: 1 }),
    kite_shield:   GEAR('shield', 400, { def: 2 }),
    steel_shield:  GEAR('shield', 700, { def: 3, spd: -1 }),
    apprentice_focus: GEAR('focus', 200, { res: 1 }),
    crystal_focus: GEAR('focus', 600, { mag: 1, res: 1 }),
    star_focus:    GEAR('focus', 1200, { mag: 2, res: 1 }),

    /* ----- Rustningar ----- */
    leather_armor: GEAR('armor', 150, { def: 1 }),
    chainmail:     GEAR('armor', 450, { def: 2 }),
    worn_plate:    GEAR('armor', 300, { def: 3, spd: -1 }, { heavy: true }),
    plate_armor:   GEAR('armor', 1000, { def: 4, spd: -1 }, { heavy: true }),
    mage_robe:     GEAR('armor', 300, { res: 2 }),
    silk_mantle:   GEAR('armor', 800, { res: 2, spd: 1 }),

    /* ----- Ringar ----- */
    guard_ring:    GEAR('ring', 600, { def: 2 }),
    swift_ring:    GEAR('ring', 800, { spd: 2 }),
    ring_of_fate:  GEAR('ring', 1200, { lck: 4 }, { fateFocus: 5 }),
    ember_ring:    GEAR('ring', 700, {}, { resist: { fire: 50 } }),

    /* ----- Halsband ----- */
    amber_amulet:  GEAR('necklace', 900, {}, { xpBonus: 15 }),
    dice_pendant:  GEAR('necklace', 1500, {}, { fateCharges: 1 }),
    luck_charm:    GEAR('necklace', 500, { lck: 5 }),
    moonstone:     GEAR('necklace', 700, { res: 2 }),

    /* ----- Förbrukningsvaror ----- */
    potion:        USE(50, { heal: 10 }),
    hi_potion:     USE(150, { heal: 20 }),
    elixir:        USE(500, { heal: 'full' }),
    antidote:      USE(40, { effect: 'cure' }),
    door_key:      USE(80, { effect: 'unlock' }),
    lockpick:      USE(60, { effect: 'unlock', thiefOnly: true }),
    weapon_oil:    USE(120, { effect: 'weaponOil', mt: 2 }),
    master_seal:   USE(2500, { effect: 'promote' }),

    /* ----- Material (smedja & läger) ----- */
    iron_ore:      MAT(30),
    iron_ingot:    MAT(80),
    glowing_coal:  MAT(40),
    fire_stone:    MAT(200),
    mithril:       MAT(400),
    dragon_scale:  MAT(800),
    herbs:         MAT(15),
    rune_stone:    MAT(250),
    crystal_fire:  MAT(150),
    crystal_water: MAT(150),
    crystal_wind:  MAT(150),
    crystal_earth: MAT(150),
    crystal_light: MAT(150),
    crystal_dark:  MAT(150),
  };

  /** Vilken utrustningsplats en kategori hamnar i. */
  const SLOT_OF = Object.freeze({
    weapon: 'weapon', shield: 'shield', focus: 'shield', armor: 'armor', ring: 'ring', necklace: 'necklace',
  });
  const EQUIP_SLOTS = Object.freeze(['weapon', 'shield', 'armor', 'ring', 'necklace']);
  const CONSUMABLE_SLOTS = 3;
  const CONVOY_CAPACITY = 200;

  /* ---------- Smedjan: recept (konceptbild 16) ---------- */
  const RECIPES = {
    flame_sword:  { gold: 250, materials: { iron_ingot: 1, glowing_coal: 2, fire_stone: 1 } },
    frost_spear:  { gold: 250, materials: { iron_ingot: 1, crystal_water: 2 } },
    rune_axe:     { gold: 300, materials: { iron_ingot: 2, rune_stone: 1, glowing_coal: 1 } },
    wind_bow:     { gold: 280, materials: { iron_ingot: 1, crystal_wind: 2 } },
    iron_ingot:   { gold: 20, materials: { iron_ore: 2 } },
    guard_ring:   { gold: 300, materials: { mithril: 1, crystal_earth: 1 } },
    potion:       { gold: 10, materials: { herbs: 2 }, camp: true },
  };

  /**
   * Uppgradering +1 till +5: varje steg ger +1 Mt och +5 % Crit
   * (konceptbild 16). Kostnad i guld och malm; +4 och +5 kräver mithril.
   */
  const UPGRADE = Object.freeze({
    maxPlus: 5,
    perLevel: Object.freeze({ mt: 1, crit: 5 }),
    cost(nextPlus) {
      const materials = { iron_ore: nextPlus };
      if (nextPlus >= 4) materials.mithril = nextPlus - 3;
      return { gold: 100 * nextPlus, materials };
    },
  });

  // Kontroll vid uppstart: recept använder kända föremål.
  for (const [id, r] of Object.entries(RECIPES)) {
    if (!ITEMS[id]) throw new Error(`Recept för okänt föremål: ${id}`);
    for (const m of Object.keys(r.materials)) if (ITEMS[m]?.category !== 'material') throw new Error(`Recept ${id}: okänt material ${m}`);
  }

  FOE.data = FOE.data || {};
  Object.assign(FOE.data, {
    RANKS, RANK_EXP, WEAPON_TYPES, MELEE_TYPES: MELEE, MAGIC_TYPES: MAGIC, TRIANGLE, TRIANGLE_BONUS, ELEMENTS,
    ITEMS, SLOT_OF, EQUIP_SLOTS, CONSUMABLE_SLOTS, CONVOY_CAPACITY, RECIPES, UPGRADE,
  });
})(window.FOE = window.FOE || {});
