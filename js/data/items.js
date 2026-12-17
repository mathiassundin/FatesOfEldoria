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
 * Utrustning: bonus {stat: värde}, derived {hit|avoid|crit: värde} (handskar och
 *         skor, steg 5), plus valfria specialeffekter. heavy = bara närstridsklasser.
 *
 * Bilder (designbeslut 3.4): en bild per grundtyp i assets/items/<icon>.png.
 * icon och tint räknas fram nedan (iconOf/tintOf) men kan anges per föremål.
 * tint är ett namn (iron, steel, silver, moonsilver, gold, bronze, leather,
 * elementen …) som renderer.js översätter till en färg.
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
  const MAT = (price, extra = {}) => ({ category: 'material', price, stack: 999, ...extra });

  const ITEMS = {
    /* ----- Svärd ----- */
    rusty_sword:   W('sword', 'E', 4, 85, 0, 50, 200, { tint: 'rust' }), // Aldrics startvapen: svagt men tåligt, ska räcka genom prologen
    iron_sword:    W('sword', 'E', 5, 90, 0, 46, 460),
    steel_sword:   W('sword', 'D', 8, 75, 0, 30, 600),
    killing_edge:  W('sword', 'C', 8, 80, 30, 20, 1300, { icon: 'longsword', tint: 'steel' }),
    flame_sword:   W('sword', 'C', 9, 85, 5, 30, 1100, { element: 'fire', craftOnly: true }),
    silver_sword:  W('sword', 'A', 12, 80, 0, 20, 1500, { icon: 'longsword' }),
    // Giftklinga (smids av hydrans gift, steg 8): förgiftar den som träffas (3 skada per tur i 3 turer)
    venom_edge:    W('sword', 'C', 8, 80, 15, 30, 1200, { craftOnly: true, icon: 'longsword', tint: 'bitter', poison: { damage: 3, turns: 3 } }),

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
    rune_axe:      W('axe', 'C', 11, 75, 5, 30, 1100, { element: 'fire', craftOnly: true, icon: 'double_axe' }),
    silver_axe:    W('axe', 'A', 14, 70, 0, 20, 1000, { icon: 'double_axe' }),

    /* ----- Pilbågar (2–4 rutor, natt/regn 2–3; 3x mot flygande) ----- */
    iron_bow:      W('bow', 'E', 6, 85, 0, 45, 540),
    yew_bow:       W('bow', 'E', 5, 90, 5, 40, 600, { tint: null }),
    steel_bow:     W('bow', 'D', 9, 75, 0, 30, 720),
    wind_bow:      W('bow', 'C', 9, 85, 10, 30, 1200, { element: 'wind', craftOnly: true }),
    silver_bow:    W('bow', 'A', 13, 75, 0, 20, 1600),
    // Longbow: skjuter 2–7 rutor (6 på natt eller i regn). Svagare och mindre
    // träffsäker än vanliga bågar. Ligger i kistan efter bossen i Duskvault (data/dungeons.js).
    longbow:       W('bow', 'B', 7, 65, 0, 20, 2000, { range: [2, 7], icon: 'longbow', tint: null }),

    /* ----- Magiska böcker: Anima (eld/vind/åska) ----- */
    fire_tome:     W('anima', 'E', 5, 90, 0, 40, 560, { element: 'fire' }),
    wind_tome:     W('anima', 'E', 4, 100, 5, 40, 560, { element: 'wind' }),
    thunder_tome:  W('anima', 'D', 8, 80, 5, 35, 700, { element: 'wind' }),
    flame_storm:   W('anima', 'B', 11, 80, 0, 25, 1300, { element: 'fire' }),
    bolt_storm:    W('anima', 'A', 14, 75, 5, 20, 1800, { element: 'wind' }),
    // Fjärrbesvärjelser (farCast): når 1–5 rutor, men svaga, ovissa och dyra.
    // Starfall ligger i kistan efter bossen i Obsidian Spire; Sun Spear och Shadow Reach
    // säljs på basaren i Sunscorch (steg 10, data/services.js).
    starfall:      W('anima', 'B', 7, 65, 0, 8, 2400, { element: 'fire', range: [1, 5], farCast: true }),
    /* Monstervapen: bara fiender bär dem (säljs, smids och tappas aldrig) */
    dragon_breath: W('anima', 'A', 14, 85, 5, 99, 0, { element: 'fire', monsterOnly: true }),
    // dungeonernas monster (steg 8): klor, klubbor, stenhänder, irrbloss och bossarnas förbannelser
    claws:         W('axe', 'D', 7, 80, 5, 99, 0, { monsterOnly: true }),
    troll_club:    W('axe', 'C', 11, 70, 0, 99, 0, { monsterOnly: true, icon: 'double_axe' }),
    stone_fists:   W('axe', 'C', 10, 70, 0, 99, 0, { monsterOnly: true }),
    venom_fangs:   W('axe', 'B', 11, 80, 5, 99, 0, { element: 'water', monsterOnly: true, poison: { damage: 3, turns: 3 } }),
    wisp_light:    W('anima', 'D', 6, 90, 5, 99, 0, { element: 'wind', monsterOnly: true }),
    grave_tome:    W('dark', 'A', 13, 80, 5, 99, 0, { element: 'dark', monsterOnly: true }),
    obsidian_hex:  W('dark', 'A', 12, 80, 5, 99, 0, { element: 'fire', monsterOnly: true, range: [1, 3] }),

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
    obsidian_tome: W('dark', 'B', 13, 75, 5, 25, 1600, { element: 'dark', craftOnly: true }),

    /* ----- Trollstavar (helande & stöd) ----- */
    heal_staff:    ST('E', 30, 600, { heal: 10 }),
    mend_staff:    ST('C', 20, 1000, { heal: 20 }),
    physic_staff:  ST('B', 15, 1500, { heal: 10, rangeMagHalf: true }),
    restore_staff: ST('C', 15, 900, { effect: 'cure' }),
    rescue_staff:  ST('B', 5, 1500, { effect: 'rescue', rangeMagHalf: true }),
    warp_staff:    ST('A', 5, 2500, { effect: 'warp' }),

    /* ----- Sköldar (närstridsklasser) och fokus (magiker/helare) ----- */
    wooden_shield: GEAR('shield', 150, { def: 1 }, { tint: 'leather' }),
    kite_shield:   GEAR('shield', 400, { def: 2 }),
    steel_shield:  GEAR('shield', 700, { def: 3, spd: -1 }),
    apprentice_focus: GEAR('focus', 200, { res: 1 }),
    crystal_focus: GEAR('focus', 600, { mag: 1, res: 1 }, { tint: 'water' }),
    star_focus:    GEAR('focus', 1200, { mag: 2, res: 1 }, { tint: 'gold' }),

    /* ----- Rustningar ----- */
    leather_armor: GEAR('armor', 150, { def: 1 }, { icon: 'light_armor' }),
    chainmail:     GEAR('armor', 450, { def: 2 }, { icon: 'heavy_armor', tint: 'iron' }),
    worn_plate:    GEAR('armor', 300, { def: 3, spd: -1 }, { heavy: true, icon: 'heavy_armor', tint: 'rust' }),
    plate_armor:   GEAR('armor', 1000, { def: 4, spd: -1 }, { heavy: true, icon: 'heavy_armor', tint: 'steel' }),
    dragonscale_mail: GEAR('armor', 2400, { def: 4, res: 3 }, { icon: 'heavy_armor', tint: 'fire', craftOnly: true }),
    mage_robe:     GEAR('armor', 300, { res: 2 }, { icon: 'robe', tint: 'violet' }),
    silk_mantle:   GEAR('armor', 800, { res: 2, spd: 1 }, { icon: 'robe', tint: 'water' }),

    /* ----- Hjälmar, byxor, handskar och skor (steg 5, designbeslut 3.4): små bonusar ----- */
    leather_cap:   GEAR('helmet', 150, { def: 1 }, { tint: 'leather' }),
    rune_helm:     GEAR('helmet', 200, { res: 1 }, { tint: 'water' }),
    iron_helm:     GEAR('helmet', 450, { def: 2 }, { heavy: true, tint: 'iron' }),
    silver_helm:   GEAR('helmet', 700, { res: 2 }, { tint: 'silver' }),
    travel_trousers: GEAR('pants', 120, { hp: 2 }, { tint: 'cloth' }),
    leather_pants: GEAR('pants', 180, { def: 1 }),
    plate_greaves: GEAR('pants', 500, { def: 1, hp: 3 }, { heavy: true, tint: 'iron' }),
    leather_gloves: GEAR('gloves', 150, {}, { derived: { hit: 5 } }),
    archer_gloves: GEAR('gloves', 350, { skl: 1 }, { tint: 'wind' }),
    steel_gauntlets: GEAR('gloves', 500, {}, { derived: { hit: 10 }, heavy: true, tint: 'steel' }),
    soft_boots:    GEAR('boots', 200, {}, { derived: { avoid: 5 }, tint: 'cloth' }),
    leather_boots: GEAR('boots', 350, { spd: 1 }),
    // Sällsynta skor med +1 förflyttning: högst ett par i spelet, säljs aldrig. Priset för att
    // besegra arenans mästare i Sunscorch (steg 10, data/services.js)
    winged_boots:  GEAR('boots', 3000, { mov: 1 }, { unique: true, tint: 'gold' }),

    /* ----- Ringar ----- */
    guard_ring:    GEAR('ring', 600, { def: 2 }),
    swift_ring:    GEAR('ring', 800, { spd: 2 }),
    ring_of_fate:  GEAR('ring', 1200, { lck: 4 }, { fateFocus: 5 }),
    ember_ring:    GEAR('ring', 700, {}, { resist: { fire: 50 }, tint: 'fire' }),
    // Elementsmycken med ädelstenar (designbeslut 3.4): rubin eld, safir vatten, smaragd jord
    tide_ring:     GEAR('ring', 700, {}, { resist: { water: 50 }, craftOnly: true, tint: 'water' }),
    grove_ring:    GEAR('ring', 700, {}, { resist: { earth: 50 }, craftOnly: true, tint: 'earth' }),

    /* ----- Halsband ----- */
    amber_amulet:  GEAR('necklace', 900, {}, { xpBonus: 15, tint: 'ember' }),
    dice_pendant:  GEAR('necklace', 1500, {}, { fateCharges: 1 }),
    luck_charm:    GEAR('necklace', 500, { lck: 5 }),
    moonstone:     GEAR('necklace', 700, { res: 2 }, { tint: 'moonsilver' }),
    diamond_pendant: GEAR('necklace', 1600, { res: 2, lck: 3 }, { craftOnly: true, tint: 'silver' }),

    /* ----- Förbrukningsvaror ----- */
    potion:        USE(50, { heal: 10, tint: 'heart' }),
    hi_potion:     USE(150, { heal: 20, tint: 'fire' }),
    elixir:        USE(500, { heal: 'full', tint: 'gold' }),
    antidote:      USE(40, { effect: 'cure', icon: 'antidote' }),
    door_key:      USE(80, { effect: 'unlock', icon: 'key', tint: 'gold' }),
    lockpick:      USE(60, { effect: 'unlock', thiefOnly: true, icon: 'lockpick' }),
    weapon_oil:    USE(120, { effect: 'weaponOil', mt: 2, icon: 'weapon_oil' }),
    master_seal:   USE(2500, { effect: 'promote', icon: 'master_seal' }),
    /* Bryggda drycker (apoteket, designbeslut 3.4). regen = HP i början av
       varje egen fas, boost = gäller resten av striden (power = STR/MAG). */
    regen_potion:  USE(100, { regen: { amount: 5, turns: 3 }, tint: 'water' }),
    cure_potion:   USE(80, { heal: 8, effect: 'cure', icon: 'antidote', tint: 'heart' }),
    ember_draught: USE(200, { boost: { power: 2 }, tint: 'ember' }),
    shade_draught: USE(200, { boost: { avoid: 10 }, tint: 'shade' }),
    hero_draught:  USE(600, { heal: 10, boost: { power: 2, avoid: 10 }, tint: 'gold' }),
    /* Järnbarksdryck: +3 DEF mot vapen och +2 RES mot magi resten av striden.
       Vid bordet minskar den skadan, inte träffchansen (AC räknas på undvikande). */
    ironbark_draught: USE(180, { boost: { def: 3, res: 2 }, tint: 'earth' }),
    /* Fler försvarsdrycker. Bonusar staplas inte: varje värde tar det högsta.
       malus = nackdel som dras av (staplas inte heller, och tas inte bort av en bonus). */
    bark_draught:  USE(100, { boost: { def: 2 }, tint: 'leather' }),
    rune_water:    USE(200, { boost: { res: 4 }, tint: 'moonsilver' }),
    stoneskin:     USE(220, { boost: { def: 5 }, malus: { avoid: 10 }, tint: 'steel' }),
    /* Ödesdryck: laddar 1 Ödets Tärning i striden, upp till hjältens laddningar vid start.
       Säljs inte: den måste bryggas (stadens apotek) och bäras av hjälten som ska dricka den. */
    fate_draught:  USE(250, { fateRestore: 1, tint: 'light' }),

    /* ----- Material (smedja & läger) ----- */
    iron_ore:      MAT(30),
    iron_ingot:    MAT(80),
    glowing_coal:  MAT(40),
    fire_stone:    MAT(200, { icon: 'stone', tint: 'fire' }),
    mithril:       MAT(400),
    dragon_scale:  MAT(800),
    // bossarnas material (steg 8): obsidian (Obsidian Spire) och hydragift (Mirewood Deep)
    obsidian:      MAT(300, { icon: 'stone', tint: 'dark' }),
    hydra_venom:   MAT(200, { icon: 'antidote', tint: 'bitter' }),
    herbs:         MAT(15),
    rune_stone:    MAT(250, { icon: 'stone' }),
    crystal_fire:  MAT(150),
    crystal_water: MAT(150),
    crystal_wind:  MAT(150),
    crystal_earth: MAT(150),
    crystal_light: MAT(150),
    crystal_dark:  MAT(150),
    /* Bär (designbeslut 3.4): ingredienser till drycker */
    heartberry:    MAT(20, { icon: 'berry', tint: 'heart' }),
    dewberry:      MAT(30, { icon: 'berry', tint: 'water' }),
    bitterberry:   MAT(20, { icon: 'berry', tint: 'bitter' }),
    emberberry:    MAT(60, { icon: 'berry', tint: 'ember' }),
    shadeberry:    MAT(60, { icon: 'berry', tint: 'shade' }),
    /* Kött och fisk (designbeslut 3.4, steg 6): huvudråvaran i lägrets måltider */
    venison:       MAT(40, { icon: 'meat' }),
    boar:          MAT(50, { icon: 'meat', tint: 'rust' }),
    fowl:          MAT(30, { icon: 'meat', tint: 'cloth' }),
    trout:         MAT(30, { icon: 'fish', tint: 'earth' }),
    salmon:        MAT(50, { icon: 'fish', tint: 'salmon' }),
    eel:           MAT(40, { icon: 'fish', tint: 'dark' }),
    /* Ädelstenar: säljs för fullt pris (sellFull) och används i smycken och vid +4/+5 */
    diamond:       MAT(500, { icon: 'gem', sellFull: true, noShop: true }),
    ruby:          MAT(250, { icon: 'gem', tint: 'fire', sellFull: true, noShop: true }),
    sapphire:      MAT(250, { icon: 'gem', tint: 'water', sellFull: true, noShop: true }),
    emerald:       MAT(250, { icon: 'gem', tint: 'wind', sellFull: true, noShop: true }),
  };

  /* ---------- Bild (grundtyp) och färg per föremål ---------- */
  const WEAPON_ICON = { sword: 'sword', lance: 'lance', axe: 'axe', bow: 'bow', anima: 'tome', light: 'tome', dark: 'tome', staff: 'staff' };
  const ICON_BY_CATEGORY = { shield: 'shield', focus: 'focus', helmet: 'helmet', armor: 'light_armor', pants: 'pants', gloves: 'gloves', boots: 'boots', ring: 'ring', necklace: 'necklace', consumable: 'potion' };
  const MATERIAL_ICON = { iron_ore: 'ore', iron_ingot: 'ingot', glowing_coal: 'coal', fire_stone: 'ore', mithril: 'moonsilver', dragon_scale: 'dragon_scale', herbs: 'herb' };
  function iconOf(id, def) {
    if (def.category === 'weapon') {
      if (id === 'javelin') return 'javelin';
      if (id === 'hand_axe') return 'hand_axe';
      return WEAPON_ICON[def.type];
    }
    if (def.category === 'material') return MATERIAL_ICON[id] || (id.startsWith('crystal_') ? 'crystal' : 'ore');
    return ICON_BY_CATEGORY[def.category];
  }
  function tintOf(id, def) {
    if (def.element && def.category === 'weapon' && def.type !== 'anima') return def.element;
    if (def.category === 'weapon' && def.type === 'anima') return def.element || 'fire';
    if (id.startsWith('crystal_')) return id.slice(8);
    const metal = /^(iron|steel|silver)_/.exec(id);
    if (metal) return metal[1];
    if (id === 'fire_stone') return 'fire';
    if (def.category === 'staff' || def.type === 'staff') return null;
    if (def.category === 'ring' || def.category === 'necklace') return def.price >= 1200 ? 'gold' : def.price >= 700 ? 'silver' : 'bronze';
    return null;
  }
  for (const [id, def] of Object.entries(ITEMS)) {
    if (!('icon' in def)) def.icon = iconOf(id, def);
    if (!('tint' in def)) def.tint = tintOf(id, def);
  }

  /** Vilken utrustningsplats en kategori hamnar i. */
  const SLOT_OF = Object.freeze({
    weapon: 'weapon', shield: 'shield', focus: 'shield', helmet: 'helmet', armor: 'armor',
    pants: 'pants', gloves: 'gloves', boots: 'boots', ring: 'ring', necklace: 'necklace',
  });
  /** Nio utrustningsplatser (designbeslut rad 4, steg 5). */
  const EQUIP_SLOTS = Object.freeze(['weapon', 'shield', 'helmet', 'armor', 'pants', 'gloves', 'boots', 'ring', 'necklace']);
  const CONSUMABLE_SLOTS = 3;
  const CONVOY_CAPACITY = 200;

  /* ---------- Smedjan: recept (konceptbild 16) ---------- */
  const RECIPES = {
    flame_sword:  { gold: 250, materials: { iron_ingot: 1, glowing_coal: 2, fire_stone: 1 } },
    frost_spear:  { gold: 250, materials: { iron_ingot: 1, crystal_water: 2 } },
    rune_axe:     { gold: 300, materials: { iron_ingot: 2, rune_stone: 1, glowing_coal: 1 } },
    wind_bow:     { gold: 280, materials: { iron_ingot: 1, crystal_wind: 2 } },
    iron_helm:    { gold: 120, materials: { iron_ingot: 2 } },
    plate_greaves: { gold: 150, materials: { iron_ingot: 2, glowing_coal: 1 } },
    steel_gauntlets: { gold: 150, materials: { iron_ingot: 2, glowing_coal: 1 } },
    guard_ring:   { gold: 300, materials: { mithril: 1, crystal_earth: 1 } },
    ember_ring:   { gold: 200, materials: { ruby: 1, iron_ingot: 1 } },
    tide_ring:    { gold: 200, materials: { sapphire: 1, iron_ingot: 1 } },
    grove_ring:   { gold: 200, materials: { emerald: 1, iron_ingot: 1 } },
    diamond_pendant: { gold: 400, materials: { diamond: 1, mithril: 1 } },
    iron_ingot:   { gold: 20, materials: { iron_ore: 2 } },
    // av dungeon-bossarnas material (steg 8, designbeslut 3.11)
    venom_edge:   { gold: 300, materials: { iron_ingot: 1, hydra_venom: 2 } },
    obsidian_tome: { gold: 400, materials: { obsidian: 2, crystal_dark: 1 } },
    dragonscale_mail: { gold: 800, materials: { dragon_scale: 2, mithril: 1 } },
  };

  /**
   * Uppgradering +1 till +5 (bara vapen): varje steg ger +1 Mt och +5 % Crit
   * (konceptbild 16). Kostnad i guld och malm; +4 och +5 kräver Månsilver
   * (mithril), eller en diamant per nivå i stället (designbeslut 3.4).
   */
  const UPGRADE = Object.freeze({
    maxPlus: 5,
    perLevel: Object.freeze({ mt: 1, crit: 5 }),
    cost(nextPlus, { diamond = false } = {}) {
      const materials = { iron_ore: nextPlus };
      if (nextPlus >= 4) {
        if (diamond) materials.diamond = 1;
        else materials.mithril = nextPlus - 3;
      }
      return { gold: 100 * nextPlus, materials };
    },
  });

  /**
   * Bryggning (designbeslut 3.4): 2–3 ingredienser (bär och örter) ger en
   * bestämd dryck. town = stadens specialitet: bryggs bara i den stadens
   * apotek. Utan town är det en standarddryck som alla städer kan brygga. Nyckeln är ingredienserna sorterade och hopfogade med '+'.
   * Två ingredienser = enkel dryck (även i Lägret, steg 6), tre = stark dryck
   * (bara apoteket i staden). fee = apotekets avgift i guld. Lägret brygger
   * utan avgift, så en dryck av två ingredienser får aldrig kosta mindre i
   * ingredienser än den säljs för (kontrolleras nedan).
   */
  const BREW_INGREDIENTS = Object.freeze(['herbs', 'heartberry', 'dewberry', 'bitterberry', 'emberberry', 'shadeberry']);
  const brewKey = (ids) => [...ids].sort().join('+');
  const BREWS = Object.freeze(Object.fromEntries([
    [['heartberry', 'heartberry'], 'potion', 10],
    [['herbs', 'herbs'], 'potion', 10],
    [['heartberry', 'dewberry'], 'regen_potion', 20],
    [['heartberry', 'bitterberry'], 'cure_potion', 20],
    [['bitterberry', 'bitterberry'], 'antidote', 10],
    [['bitterberry', 'dewberry'], 'bark_draught', 20],
    [['herbs', 'bitterberry'], 'antidote', 10],
    [['heartberry', 'heartberry', 'heartberry'], 'hi_potion', 40],
    [['bitterberry', 'bitterberry', 'herbs'], 'ironbark_draught', 40],
    // Stadens specialiteter: bryggs bara i apoteket i den staden (inte i lägret)
    [['emberberry', 'emberberry'], 'ember_draught', 20, 'dravkhar'],
    [['shadeberry', 'shadeberry'], 'shade_draught', 20, 'vaelzar'],
    [['heartberry', 'dewberry', 'emberberry'], 'elixir', 200, 'sylvanor'],
    [['heartberry', 'emberberry', 'shadeberry'], 'hero_draught', 200, 'irondeep'],
    [['dewberry', 'shadeberry', 'shadeberry'], 'fate_draught', 40, 'oakhaven'],
    [['dewberry', 'shadeberry', 'herbs'], 'rune_water', 40, 'sylvanor'],
    [['bitterberry', 'bitterberry', 'emberberry'], 'stoneskin', 40, 'irondeep'],
  ].map(([ids, result, fee, town = null]) => [brewKey(ids), Object.freeze({ ingredients: Object.freeze(ids.slice()), result, fee, town })])));

  /** Försäljningspris: halva priset (vapen efter hållbarhet), ädelstenar fullt pris. */
  function sellPrice(item) {
    const def = ITEMS[item.id];
    if (!def || def.monsterOnly || !def.price) return 0;
    if (def.sellFull) return def.price;
    let p = def.price / 2;
    if (def.category === 'weapon' && def.uses) p *= Math.max(0, item.uses ?? def.uses) / def.uses;
    return Math.floor(p);
  }

  // Kontroll vid uppstart: recept och bryggder använder kända föremål.
  for (const [id, r] of Object.entries(RECIPES)) {
    if (!ITEMS[id]) throw new Error(`Recept för okänt föremål: ${id}`);
    for (const m of Object.keys(r.materials)) if (ITEMS[m]?.category !== 'material') throw new Error(`Recept ${id}: okänt material ${m}`);
  }
  for (const [key, b] of Object.entries(BREWS)) {
    if (ITEMS[b.result]?.category !== 'consumable') throw new Error(`Bryggd ${key}: okänd dryck ${b.result}`);
    if (b.ingredients.some((m) => !BREW_INGREDIENTS.includes(m)) || b.ingredients.length < 2 || b.ingredients.length > 3) throw new Error(`Bryggd ${key}: ogiltiga ingredienser`);
    // en bryggd får inte gå med vinst att sälja (ingredienser + avgift ≥ försäljningspriset)
    const cost = b.ingredients.reduce((s, m) => s + ITEMS[m].price, b.ingredients.length === 2 ? 0 : b.fee);
    if (cost < sellPrice({ id: b.result })) throw new Error(`Bryggd ${key}: billigare än försäljningspriset`);
  }
  for (const [id, def] of Object.entries(ITEMS)) {
    if (!def.icon) throw new Error(`Föremål utan bild (grundtyp): ${id}`);
    if (def.category !== 'weapon' && def.category !== 'material' && def.category !== 'consumable' && !SLOT_OF[def.category]) throw new Error(`Okänd kategori för ${id}: ${def.category}`);
  }

  FOE.data = FOE.data || {};
  Object.assign(FOE.data, {
    RANKS, RANK_EXP, WEAPON_TYPES, MELEE_TYPES: MELEE, MAGIC_TYPES: MAGIC, TRIANGLE, TRIANGLE_BONUS, ELEMENTS,
    ITEMS, SLOT_OF, EQUIP_SLOTS, CONSUMABLE_SLOTS, CONVOY_CAPACITY, RECIPES, UPGRADE,
    BREWS, BREW_INGREDIENTS, brewKey, sellPrice,
  });
})(window.FOE = window.FOE || {});
