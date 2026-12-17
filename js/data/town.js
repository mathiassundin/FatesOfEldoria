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
   * Torgen i alla städer (designbeslut 3.6 och 3.8):
   *   scene      stadsbilden (bg_<stad>)
   *   buildings  byggnadernas klickytor i procent. Dravkhar, Irondeep, Sylvanor och
   *              Vael-Zar har samma upplägg i sina bilder, så de delar ytorna
   *              (uppmätta på bilderna).
   *   decor      bilden i varje byggnad, i regionens stil (art = REGIONS[].art i
   *              data/world.js). En lista = egen bild först, sedan reserven.
   * De andra städerna öppnar sina torg när storyn låser upp dem (js/story.js townOpen).
   */
  const rect = (x, y, w, h) => Object.freeze({ x, y, w, h });
  const SHARED_SQUARE = Object.freeze({
    guild: rect(8, 10, 36, 48), tavern: rect(60, 24, 29, 31), forge: rect(70, 55, 27, 37), market: rect(8, 62, 40, 36),
  });
  const decor = (art) => Object.freeze({ guild: `guild_${art}`, market: `market_${art}`, tavern: `tavern_${art}`, forge: `forge_${art}` });
  const SQUARES = Object.freeze({
    oakhaven: Object.freeze({
      scene: 'bg_oakhaven', art: 'oakhaven', buildings: BUILDINGS,
      decor: Object.freeze({
        guild: Object.freeze(['guild_oakhaven', 'bg_oakhaven']), market: Object.freeze(['market_oakhaven', 'bg_oakhaven']),
        tavern: 'tavern_oakhaven', forge: 'bg_forge',
      }),
    }),
    dravkhar: Object.freeze({ scene: 'bg_dravkhar', art: 'khazadvorn', buildings: SHARED_SQUARE, decor: decor('khazadvorn') }),
    irondeep: Object.freeze({ scene: 'bg_irondeep', art: 'khazadvorn', buildings: SHARED_SQUARE, decor: decor('khazadvorn') }),
    sylvanor: Object.freeze({ scene: 'bg_sylvanor', art: 'sylvanor', buildings: SHARED_SQUARE, decor: decor('sylvanor') }),
    vaelzar: Object.freeze({ scene: 'bg_vaelzar', art: 'vaelzar', buildings: SHARED_SQUARE, decor: decor('vaelzar') }),
  });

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
    consumables: Object.freeze(['potion', 'hi_potion', 'fate_draught', 'antidote', 'door_key', 'lockpick', 'weapon_oil']),
    materials: Object.freeze(['iron_ore', 'iron_ingot', 'glowing_coal', 'crystal_fire', 'crystal_water', 'crystal_wind', 'crystal_earth', 'venison', 'boar', 'fowl', 'trout', 'salmon', 'eel']),
  });
  const MARKET_TABS = Object.freeze(['weapons', 'gear', 'consumables', 'materials']);

  /**
   * Lokala varor (0.12): det varje stad säljer utöver den gemensamma marknaden.
   * Dvärgarnas städer smider tunga rustningar, alverna i Sylvanor ljusmagi och
   * läkestavar, och magikerna i Vael-Zar stormböcker och räddningsstavar.
   */
  const LOCAL = Object.freeze({
    dravkhar: Object.freeze({ gear: Object.freeze(['worn_plate', 'plate_armor']) }),
    irondeep: Object.freeze({ gear: Object.freeze(['worn_plate']), weapons: Object.freeze(['restore_staff']) }),
    sylvanor: Object.freeze({ weapons: Object.freeze(['radiance', 'physic_staff', 'restore_staff']) }),
    vaelzar: Object.freeze({ weapons: Object.freeze(['bolt_storm', 'rescue_staff']) }),
  });
  /** Marknadens varor i en flik för en stad: de gemensamma och sedan stadens egna. */
  const marketList = (town, tab) => [...MARKET[tab], ...(LOCAL[town]?.[tab] || []).filter((id) => !MARKET[tab].includes(id))];

  /**
   * Varor med begränsat lager: högst så många per stad och vecka (STOCK_DAYS dygn,
   * dygn 1–7, 8–14 …). Ödesdrycken går annars bara att brygga.
   */
  const LIMITED = Object.freeze({ fate_draught: 3 });
  const STOCK_DAYS = 7;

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
  // de fyra sista (0.11) leder till hjältarna med egna uppdrag utan att säga allt
  const RUMORS = Object.freeze(['irondeep', 'gems', 'berries', 'night', 'frostfall', 'smith', 'duskvault', 'traders', 'seals', 'brew', 'poster', 'champion', 'stars']);

  /**
   * Tavernan (konceptbild 10): hjältar som går att hyra. Fyra åt gången,
   * ett nytt urval varje dygn. De visas bara i panelens lista, inte i bilden.
   */
  const TAVERN = Object.freeze({
    lineup: 4,
  });

  /** Smedjan reparerar för halva värdet av den förbrukade hållbarheten. */
  const REPAIR_RATE = 0.5;

  /**
   * Övernattning i gillet (till gryningen). sleep: truppen vilar som vid en
   * lägereld (CAMP.RECOVERY, högst 75 % HP). care: sängar och fältskär, full HP
   * för alla hjältar, även reserven.
   */
  const INN = Object.freeze({ sleep: 25, care: 150 });

  // Kontroll vid uppstart
  for (const [town, tabs] of Object.entries(LOCAL)) {
    if (!SQUARES[town]) throw new Error(`Lokala varor i okänd stad: ${town}`);
    for (const tab of Object.keys(tabs)) if (!MARKET_TABS.includes(tab)) throw new Error(`Lokala varor i ${town}: okänd flik ${tab}`);
  }
  for (const list of [...Object.values(MARKET), APOTHECARY, ...Object.values(LOCAL).flatMap((l) => Object.values(l))]) {
    for (const id of list) {
      const def = D.ITEMS[id];
      if (!def) throw new Error(`Okänt föremål i butik: ${id}`);
      if (def.craftOnly || def.monsterOnly || def.noShop || def.unique) throw new Error(`${id} ska inte säljas`);
    }
  }
  for (const d of DRINKS) if (d.buff && !BUFFS[d.buff]) throw new Error(`Okänd buff: ${d.buff}`);
  for (const [key, b] of Object.entries(D.BREWS || {})) if (b.town && !SQUARES[b.town]) throw new Error(`Bryggd ${key}: okänd stad ${b.town}`);
  for (const [id] of Object.entries(LIMITED)) if (!D.ITEMS[id]) throw new Error(`Begränsat lager: okänt föremål ${id}`);
  for (const [town, sq] of Object.entries(SQUARES)) {
    if (D.WORLD && D.WORLD.NODES[town]?.kind !== 'town') throw new Error(`Torg för okänd stad: ${town}`);
    if (D.WORLD && D.WORLD.REGIONS[D.WORLD.NODES[town].region].art !== sq.art) throw new Error(`Torget i ${town}: fel region (${sq.art})`);
    for (const id of BUILDING_ORDER) {
      const b = sq.buildings[id];
      if (!b || b.x < 0 || b.y < 0 || b.x + b.w > 100 || b.y + b.h > 100) throw new Error(`Torget i ${town}: ${id} saknas eller ligger utanför bilden`);
      if (!sq.decor[id]) throw new Error(`Torget i ${town}: bild saknas för ${id}`);
    }
  }

  Object.assign(D, {
    TOWN: Object.freeze({ BUILDINGS, BUILDING_ORDER, SQUARES, MARKET, MARKET_TABS, LOCAL, marketList, LIMITED, STOCK_DAYS, APOTHECARY, DRINKS, RUMORS, TAVERN, REPAIR_RATE, INN }),
    BUFFS,
  });
})(window.FOE = window.FOE || {});
