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
 *   levels   rekommenderade nivåer (dungeons), [min, max]
 *   biome    markbild för bakhåll här (annars regionens)
 *   home     huvudbasen (Oakhaven)
 *   cleared  platsen är redan avklarad i storyn (Blackfang Hollow efter prologen)
 *   label    'left' = etiketten till vänster om platsen (när den annars krockar med en granne)
 *   scene    egen scenbild i assets/scenes/ (platskortet, designbeslut 3.8). Utan den
 *            väljs bilden efter sorten och regionen (placeScene i js/worldScreen.js)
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
    peaks: { name: 'The Wild Peaks', art: 'khazadvorn', level: 2, biome: 'forest', weather: { clear: 40, rain: 10, fog: 15, snow: 35 }, enemies: ['sellsword', 'bandit', 'bandit_rider', 'poacher'] },
    ashen: { name: 'The Ashen Wastes', art: 'vaelzar', level: 3, biome: 'desert', weather: { clear: 65, rain: 10, fog: 25 }, enemies: ['hedge_mage', 'bandit_rider', 'sellsword', 'bandit'] },
  });

  const N = (kind, region, [px, py], extra = {}) => Object.freeze({ kind, region, ...P(px, py), ...extra });

  const NODES = Object.freeze({
    // The Green Realm
    oakhaven:       N('town', 'green', [258, 352], { name: 'Oakhaven', home: true }),
    camp_greenwood: N('camp', 'green', [205, 205]),
    trade_oakroad:  N('trade', 'green', [355, 282]),
    cross_fields:   N('cross', 'green', [330, 440]),
    trade_southfold: N('trade', 'green', [390, 490]),
    blackfang:      N('dungeon', 'green', [250, 543], { name: 'Blackfang Hollow', levels: [1, 3], cleared: true, scene: 'dungeon_blackfang' }),
    alderford:      N('village', 'green', [525, 470], { name: 'Alderford' }),
    cross_midlands: N('cross', 'green', [672, 380]),
    // The Wild Peaks
    dravkhar:       N('town', 'peaks', [545, 298], { name: 'Dravkhar' }),
    trade_peakroad: N('trade', 'peaks', [740, 310]),
    irondeep_caves: N('dungeon', 'peaks', [688, 160], { name: 'Irondeep Caves', levels: [1, 4], biome: 'snow', label: 'left', scene: 'dungeon_irondeep_caves' }),
    irondeep:       N('town', 'peaks', [835, 150], { name: 'Irondeep', biome: 'snow' }),
    camp_frost:     N('camp', 'peaks', [968, 202], { biome: 'snow', scene: 'camp_khazadvorn' }),
    frostfall:      N('dungeon', 'peaks', [1010, 100], { name: 'Frostfall Ruins', levels: [10, 14], biome: 'snow', scene: 'dungeon_frostfall' }),
    // The Elderwoods
    trade_elder:    N('trade', 'elder', [745, 428]),
    trade_bluff:    N('trade', 'elder', [853, 507]),
    trade_coast:    N('trade', 'elder', [637, 573]),
    sylvanor:       N('town', 'elder', [772, 608], { name: 'Sylvanor' }),
    camp_marsh:     N('camp', 'elder', [935, 668], { scene: 'camp_sylvanor' }),
    // The Ashen Wastes
    cross_east:     N('cross', 'ashen', [975, 430]),
    trade_dunes:    N('trade', 'ashen', [1113, 280]),
    trade_ashroad:  N('trade', 'ashen', [1073, 452]),
    vaelzar:        N('town', 'ashen', [1170, 385], { name: 'Vael-Zar' }),
    camp_ash:       N('camp', 'ashen', [1268, 310], { scene: 'camp_vaelzar' }),
    duskvault:      N('dungeon', 'ashen', [1190, 565], { name: 'Duskvault', levels: [16, 20], scene: 'dungeon_duskvault' }),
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
  ]);

  /* ---------- Kontroll vid uppstart ---------- */
  (function validateWorld() {
    const { ENEMIES, BIOMES } = FOE.data;
    for (const [id, n] of Object.entries(NODES)) {
      if (!REGIONS[n.region]) throw new Error(`Nod ${id}: okänd region ${n.region}`);
      if (!['town', 'village', 'dungeon', 'camp', 'trade', 'cross'].includes(n.kind)) throw new Error(`Nod ${id}: okänd typ ${n.kind}`);
      if (n.biome && !BIOMES[n.biome]) throw new Error(`Nod ${id}: okänd miljö ${n.biome}`);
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
