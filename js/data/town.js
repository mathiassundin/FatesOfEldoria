/**
 * data/town.js – Oakhaven (steg 5): byggnaderna i stadsvyn, marknadens och
 * apotekets sortiment, tavernans drycker och förstärkningar (buffar), rykten
 * och var rekryterna står i tavernan.
 *
 * Koordinater är procent av bilden (som världskartan). Texterna står i
 * locales/*.js under town.*.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;

  /**
   * Stadsvyn (konceptbild 2, assets/scenes/bg_oakhaven): fyra klickbara
   * byggnader. x/y/w/h = ytan i procent av bilden, label = var etiketten står.
   */
  const BUILDINGS = Object.freeze({
    guild:  Object.freeze({ x: 11, y: 14, w: 31, h: 35, scene: 'bg_oakhaven' }),
    tavern: Object.freeze({ x: 59, y: 28, w: 22, h: 26, scene: 'tavern_oakhaven' }),
    forge:  Object.freeze({ x: 74, y: 53, w: 22, h: 31, scene: 'bg_forge' }),
    market: Object.freeze({ x: 3, y: 60, w: 50, h: 36, scene: 'bg_oakhaven' }),
  });
  const BUILDING_ORDER = Object.freeze(['guild', 'forge', 'market', 'tavern']);

  /**
   * Marknaden: vad som säljs, per flik. Sällsynta vapen, smidda föremål,
   * monstervapen och ädelstenar säljs inte (craftOnly, monsterOnly, noShop).
   */
  const MARKET = Object.freeze({
    weapons: Object.freeze(['iron_sword', 'steel_sword', 'iron_lance', 'javelin', 'steel_lance', 'iron_axe', 'hand_axe', 'steel_axe',
      'iron_bow', 'yew_bow', 'steel_bow', 'fire_tome', 'wind_tome', 'thunder_tome', 'glimmer', 'shadow_tome', 'heal_staff', 'mend_staff']),
    gear: Object.freeze(['wooden_shield', 'kite_shield', 'apprentice_focus', 'crystal_focus', 'leather_cap', 'rune_helm', 'iron_helm',
      'leather_armor', 'chainmail', 'mage_robe', 'travel_trousers', 'leather_pants', 'leather_gloves', 'archer_gloves',
      'soft_boots', 'leather_boots', 'guard_ring', 'luck_charm', 'moonstone']),
    consumables: Object.freeze(['potion', 'hi_potion', 'antidote', 'door_key', 'lockpick', 'weapon_oil']),
    materials: Object.freeze(['iron_ore', 'iron_ingot', 'glowing_coal', 'crystal_fire', 'crystal_water', 'crystal_wind', 'crystal_earth']),
  });
  const MARKET_TABS = Object.freeze(['weapons', 'gear', 'consumables', 'materials']);

  /** Apoteket i marknaden: ingredienser till bryggning och de enklaste dryckerna. */
  const APOTHECARY = Object.freeze(['herbs', 'heartberry', 'dewberry', 'bitterberry', 'emberberry', 'shadeberry', 'potion', 'antidote']);

  /**
   * Förstärkningar som gäller i NÄSTA strid (tillägget §5, designbeslut rad 7).
   * group: högst en per grupp (en tavernadryck och, i steg 6, en måltid).
   *   fateCrit  utökar Ödets Tärnings crit-intervall (2 = 18–20)
   *   stats     läggs på hjältarnas stats under striden
   *   derived   hit/avoid/crit under striden
   *   fate      extra laddningar av Ödets Tärning
   * Förstärkningen förbrukas när striden vinns (en förlust eller reträtt låter den vara kvar).
   */
  const BUFFS = Object.freeze({
    ale:    Object.freeze({ group: 'drink', fateCrit: 2 }),
    brewer: Object.freeze({ group: 'drink', stats: Object.freeze({ hp: 2, str: 1 }) }),
    mead:   Object.freeze({ group: 'drink', fate: 1, derived: Object.freeze({ avoid: -5 }) }),
  });

  /** Baren (konceptbild 13): tre drycker och rykten. */
  const DRINKS = Object.freeze([
    Object.freeze({ id: 'ale', price: 15, buff: 'ale' }),
    Object.freeze({ id: 'brewer', price: 30, buff: 'brewer' }),
    Object.freeze({ id: 'mead', price: 50, buff: 'mead' }),
    Object.freeze({ id: 'rumor', price: 10 }),
  ]);

  /**
   * Rykten (10 G): tips om världen. Dolda dungeons och sidouppdrag läggs till
   * här i steg 8–9. Texterna: town.rumors.<id>.
   */
  const RUMORS = Object.freeze(['irondeep', 'gems', 'berries', 'night', 'frostfall', 'smith', 'duskvault', 'traders', 'seals']);

  /**
   * Tavernan (konceptbild 10): hjältar som går att hyra. Fyra åt gången,
   * ett nytt urval varje dygn. spots = var figurerna står (fötterna) i
   * assets/scenes/tavern_oakhaven.
   */
  const TAVERN = Object.freeze({
    lineup: 4,
    spots: Object.freeze([[21, 88], [44, 74], [66, 72], [86, 86]]),
  });

  /** Smedjan reparerar för halva värdet av den förbrukade hållbarheten. */
  const REPAIR_RATE = 0.5;

  // Kontroll vid uppstart
  for (const list of [...Object.values(MARKET), APOTHECARY]) {
    for (const id of list) {
      const def = D.ITEMS[id];
      if (!def) throw new Error(`Okänt föremål i butik: ${id}`);
      if (def.craftOnly || def.monsterOnly || def.noShop || def.unique) throw new Error(`${id} ska inte säljas`);
    }
  }
  for (const d of DRINKS) if (d.buff && !BUFFS[d.buff]) throw new Error(`Okänd buff: ${d.buff}`);

  Object.assign(D, {
    TOWN: Object.freeze({ BUILDINGS, BUILDING_ORDER, MARKET, MARKET_TABS, APOTHECARY, DRINKS, RUMORS, TAVERN, REPAIR_RATE }),
    BUFFS,
  });
})(window.FOE = window.FOE || {});
