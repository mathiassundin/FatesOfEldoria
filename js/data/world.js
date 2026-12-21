/**
 * data/world.js – Världskartan Eldoria (steg 4, GDD 3 och 4.1, tillägget §2 och §7).
 *
 * Noderna står på de målade platserna i assets/scenes/worldmap_eldoria.png
 * (1344 × 756 px). Koordinaterna skrivs i bildens pixlar och räknas om till
 * procent, så att de hamnar rätt oavsett skärmstorlek (SceneStage i js/renderer.js).
 *
 * Nod:
 *   kind     town | village | dungeon | camp | trade | cross
 *   region   green | peaks | elder | ashen (REGIONS nedan)
 *   name     egennamn (översätts aldrig, designbeslut fråga 10). Saknas det används
 *            den allmänna etiketten ur locales (world.kinds.<kind>: "Lägereld", "Handelsplats" …)
 *   levels   rekommenderade nivåer (dungeons), [min, max]. Dungeonernas våningar, fiender och
 *            bossar står i data/dungeons.js (steg 8)
 *   raid     en raid: en enda strid mot en jätte (Ignis vid vulkanen)
 *   biome    markbild för bakhåll här (annars regionens)
 *   home     huvudbasen (Oakhaven)
 *   cleared  platsen är redan avklarad i storyn och har ingen dungeon (används inte just nu;
 *            Blackfang Hollow blev en egen dungeon i 1.0.0)
 *   label    var etiketten står när den annars krockar med en granne: 'left' = till vänster,
 *            'right' = till höger, 'below-right' = under men förskjuten åt höger (standard: centrerad under)
 *   icons    ikoner på kartan för platser på omålad mark: [bildnyckel, dx, dy, skala]
 *            (bildnyckeln kan vara en lista: den första bilden som finns används)
 *            (dx/dy i nodens bredd, ritas i ordning, den första längst bak)
 *   scene    egen scenbild i assets/scenes/ (platskortet, designbeslut 3.8). Utan den
 *            väljs bilden efter sorten och regionen (placeScene i js/worldScreen.js).
 *            En lista = reservkedja: den första bilden som finns används
 *   services byns tjänster: id:n, bilden är scenes/<nod>_<tjänst> och texterna
 *            world.services.<nod>.<tjänst> i locales (tjänstedialogen i js/worldScreen.js,
 *            panelen i js/serviceScreen.js och reglerna i js/services.js, steg 10)
 *
 * ROUTES binder ihop noderna längs de målade, streckade vägarna. Varje etapp
 * tar ett tidssteg och slår resetärningen (GDD 4.2).
 */
(function (FOE) {
  'use strict';

  const IMG_W = 1344;
  const IMG_H = 756;
  const P = (x, y) => ({ x: Math.round((x / IMG_W) * 1000) / 10, y: Math.round((y / IMG_H) * 1000) / 10 });

  /**
   * Regioner:
   *   level    läggs på truppens snittnivå för fienderna i bakhåll
   *   weather  vikter för vädret när truppen anländer (tillägget §7: snöstorm bara i bergen)
   *   biome    markbild i bakhållsstrider
   *   enemies  fiendemallar (data/enemies.js) som rör sig på vägarna här
   *   art      suffix på regionens scenbilder i assets/scenes/ (designbeslut 3.8):
   *            tavern_<art>, guild_<art>, market_<art> och tradepost_<art>
   */
  const REGIONS = Object.freeze({
    green: { name: 'The Green Realm', art: 'oakhaven', level: 0, biome: 'forest', weather: { clear: 60, rain: 30, fog: 10 }, enemies: ['bandit', 'poacher', 'sellsword', 'cutpurse'] },
    elder: { name: 'The Elderwoods', art: 'sylvanor', level: 1, biome: 'forest', weather: { clear: 35, rain: 25, fog: 40 }, enemies: ['poacher', 'hedge_mage', 'bandit', 'cutpurse'] },
    peaks: { name: 'The Wild Peaks', art: 'khazadvorn', level: 2, biome: 'forest', weather: { clear: 40, rain: 10, fog: 15, snow: 35 }, enemies: ['sellsword', 'bandit', 'bandit_rider', 'poacher', 'deserter_knight'] },
    ashen: { name: 'The Ashen Wastes', art: 'vaelzar', level: 3, biome: 'desert', weather: { clear: 65, rain: 10, fog: 25 }, enemies: ['hedge_mage', 'bandit_rider', 'sand_raider', 'sellsword', 'bandit'] },
  });

  const N = (kind, region, [px, py], extra = {}) => Object.freeze({ kind, region, ...P(px, py), ...extra });

  const NODES = Object.freeze({
    // The Green Realm
    oakhaven:       N('town', 'green', [258, 352], { name: 'Oakhaven', home: true, label: 'left' }),
    camp_greenwood: N('camp', 'green', [205, 205]),
    trade_oakroad:  N('trade', 'green', [355, 282], { label: 'below-right' }),
    cross_fields:   N('cross', 'green', [330, 440], { label: 'left' }),
    trade_southfold: N('trade', 'green', [390, 490]),
    blackfang:      N('dungeon', 'green', [250, 543], { name: 'Blackfang Hollow', levels: [2, 4], scene: 'dungeon_blackfang' }),
    alderford:      N('village', 'green', [525, 470], { name: 'Alderford', scene: 'village_alderford', services: ['wharf'] }),
    cross_midlands: N('cross', 'green', [672, 380]),
    // grunddokumentets mindre platser (Highwatch, Hammerfall, Whisperfen, Sunscorch) står på
    // omålad mark och får en ikon ur assets/structures/ och props/ (designbeslut 3.5)
    highwatch:      N('village', 'green', [430, 180], { name: 'Highwatch', scene: 'village_highwatch', services: ['garrison'], icons: [[['map/highwatch', 'structures/castle'], 0, 0.1, 1.2]] }),
    // The Wild Peaks
    dravkhar:       N('town', 'peaks', [545, 298], { name: 'Dravkhar' }),
    trade_peakroad: N('trade', 'peaks', [740, 310]),
    irondeep_caves: N('dungeon', 'peaks', [688, 160], { name: 'Irondeep Caves', levels: [1, 4], biome: 'snow', label: 'left', scene: 'dungeon_irondeep_caves' }),
    irondeep:       N('town', 'peaks', [835, 150], { name: 'Irondeep', biome: 'snow' }),
    hammerfall:     N('village', 'peaks', [740, 247], { name: 'Hammerfall', biome: 'snow', label: 'left', scene: 'village_hammerfall', services: ['training'], icons: [[['map/hammerfall', 'structures/bandit_hideout'], 0, 0, 1.2]] }),
    camp_frost:     N('camp', 'peaks', [968, 202], { biome: 'snow', scene: 'camp_khazadvorn' }),
    frostfall:      N('dungeon', 'peaks', [1010, 100], { name: 'Frostfall Ruins', levels: [10, 14], biome: 'snow', scene: 'dungeon_frostfall' }),
    // The Elderwoods
    trade_elder:    N('trade', 'elder', [745, 428]),
    trade_bluff:    N('trade', 'elder', [853, 507]),
    trade_coast:    N('trade', 'elder', [637, 573]),
    sylvanor:       N('town', 'elder', [772, 608], { name: 'Sylvanor' }),
    camp_marsh:     N('camp', 'elder', [935, 668], { scene: 'camp_sylvanor' }),
    // träsket sydost om Sylvanor (steg 8): omålad mark, får en ikon
    mirewood_deep:  N('dungeon', 'elder', [1002, 610], { name: 'Mirewood Deep', levels: [6, 9], label: 'right', biome: 'swamp', scene: ['dungeon_mirewood', 'dungeon_scene'], icons: [[['map/mirewood_deep', 'structures/dungeon_entrance'], 0, 0.05, 1]] }),
    whisperfen:     N('village', 'elder', [845, 705], { name: 'Whisperfen', scene: 'village_whisperfen', services: ['apothecary'], icons: [[['map/whisperfen', 'structures/village_house'], 0, 0, 1.2]] }),
    // The Ashen Wastes
    cross_east:     N('cross', 'ashen', [975, 430]),
    trade_dunes:    N('trade', 'ashen', [1113, 280]),
    trade_ashroad:  N('trade', 'ashen', [1073, 452]),
    vaelzar:        N('town', 'ashen', [1170, 385], { name: 'Vael-Zar' }),
    camp_ash:       N('camp', 'ashen', [1268, 310], { scene: 'camp_vaelzar' }),
    sunscorch:      N('village', 'ashen', [1212, 215], { name: 'Sunscorch', scene: 'village_sunscorch', services: ['bazaar', 'arena'], icons: [[['map/sunscorch', 'structures/camp_tent'], 0, 0.3, 1.2]] }),
    duskvault:      N('dungeon', 'ashen', [1190, 565], { name: 'Duskvault', levels: [16, 20], label: 'left', scene: 'dungeon_duskvault' }),
    // obsidiantornet i kratern och raiden vid den målade vulkanen (steg 8)
    obsidian_spire: N('dungeon', 'ashen', [1262, 650], { name: 'Obsidian Spire', levels: [22, 26], scene: ['dungeon_obsidian_spire', 'dungeon_scene'], icons: [[['map/obsidian_spire', 'props/obsidian_spire'], 0, -0.05, 1.1]] }),
    ignis_lair:     N('dungeon', 'ashen', [1276, 522], { name: 'Ignis', levels: [28, 30], raid: true, label: 'below-right', scene: ['raid_ignis', 'ashen_wastes_scene'] }),
  });

  /** Vägarna mellan noderna (de streckade linjerna i bilden). */
  const ROUTES = Object.freeze([
    ['oakhaven', 'camp_greenwood'],
    ['camp_greenwood', 'trade_oakroad'],
    ['oakhaven', 'trade_oakroad'],
    ['oakhaven', 'cross_fields'],
    ['cross_fields', 'blackfang'],
    ['cross_fields', 'trade_southfold'],
    ['trade_southfold', 'alderford'],
    ['trade_oakroad', 'dravkhar'],
    ['dravkhar', 'cross_midlands'],
    ['alderford', 'cross_midlands'],
    ['alderford', 'trade_coast'],
    ['cross_midlands', 'trade_peakroad'],
    ['cross_midlands', 'trade_elder'],
    ['trade_peakroad', 'irondeep'],
    ['irondeep_caves', 'irondeep'],
    ['irondeep', 'camp_frost'],
    ['camp_frost', 'frostfall'],
    ['camp_frost', 'trade_dunes'],
    ['trade_dunes', 'vaelzar'],
    ['vaelzar', 'camp_ash'],
    ['trade_elder', 'cross_east'],
    ['trade_elder', 'trade_bluff'],
    ['cross_east', 'trade_ashroad'],
    ['trade_ashroad', 'vaelzar'],
    ['trade_ashroad', 'duskvault'],
    ['trade_bluff', 'sylvanor'],
    ['trade_coast', 'sylvanor'],
    ['sylvanor', 'camp_marsh'],
    // grunddokumentets mindre platser
    ['camp_greenwood', 'highwatch'],
    ['highwatch', 'trade_oakroad'],
    ['trade_peakroad', 'hammerfall'],
    ['hammerfall', 'irondeep_caves'],
    ['sylvanor', 'whisperfen'],
    ['whisperfen', 'camp_marsh'],
    ['trade_dunes', 'sunscorch'],
    ['sunscorch', 'camp_ash'],
    // dungeonerna i steg 8
    ['camp_marsh', 'mirewood_deep'],
    ['duskvault', 'obsidian_spire'],
    ['duskvault', 'ignis_lair'],
  ]);

  /* ---------- Kontroll vid uppstart ---------- */
  (function validateWorld() {
    const { ENEMIES, BIOMES } = FOE.data;
    for (const [id, n] of Object.entries(NODES)) {
      if (!REGIONS[n.region]) throw new Error(`Nod ${id}: okänd region ${n.region}`);
      if (!['town', 'village', 'dungeon', 'camp', 'trade', 'cross'].includes(n.kind)) throw new Error(`Nod ${id}: okänd typ ${n.kind}`);
      if (n.biome && !BIOMES[n.biome]) throw new Error(`Nod ${id}: okänd miljö ${n.biome}`);
      if (n.services && n.kind !== 'village') throw new Error(`Nod ${id}: bara byar har tjänster`);
      // att bilderna (scene och <nod>_<tjänst>) finns i CATALOG.scenes kontrolleras i js/assetLoader.js
    }
    for (const [id, r] of Object.entries(REGIONS)) {
      if (!BIOMES[r.biome]) throw new Error(`Region ${id}: okänd miljö`);
      for (const e of r.enemies) if (!ENEMIES[e]) throw new Error(`Region ${id}: okänd fiende ${e}`);
    }
    const seen = new Set();
    for (const [a, b] of ROUTES) {
      if (!NODES[a] || !NODES[b]) throw new Error(`Rutt ${a}–${b}: okänd nod`);
      const key = [a, b].sort().join('|');
      if (seen.has(key)) throw new Error(`Rutt ${a}–${b} finns två gånger`);
      seen.add(key);
    }
    // alla platser måste gå att nå från Oakhaven
    const reached = new Set(['oakhaven']);
    for (let grew = true; grew;) {
      grew = false;
      for (const [a, b] of ROUTES) {
        if (reached.has(a) !== reached.has(b)) { reached.add(a); reached.add(b); grew = true; }
      }
    }
    const lost = Object.keys(NODES).filter((id) => !reached.has(id));
    if (lost.length) throw new Error(`Världskartan: ${lost.join(', ')} går inte att nå`);
  })();

  FOE.data.WORLD = Object.freeze({ IMG_W, IMG_H, REGIONS, NODES, ROUTES });
})(window.FOE = window.FOE || {});
