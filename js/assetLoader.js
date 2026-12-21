/**
 * assetLoader.js – Laddar riktiga pixel-art-bilder (.png) ur assets/ och låter
 * all kod falla tillbaka på den kodritade grafiken när en bild saknas.
 *
 * Storlek: små bilder (högst 160 px) räknas som ritade för 64 px rutor. Större
 * bilder (t.ex. 1024x1024 med luft runt motivet) passas in efter motivet (FIT),
 * skalas ned med utjämning och cachas i exakt skärmstorlek. Stora markbilder
 * blir sömlösa texturer som täcker flera rutor.
 *
 * Mappar och nycklar (nyckel = sökväg under assets/ utan .png):
 *   heroes/<id>_sprite        strids-sprite, vänd åt höger, transparent
 *   heroes/<id>_portrait      porträtt (dialoger, taverna, truppen, prognosen)
 *   enemies/<enemyId>_sprite  fiendens strids-sprite
 *   enemies/<enemyId>_<n>_sprite  bildvariant n (2, 3 …) av samma fiende (variants i mallen)
 *   enemies/<enemyId>_<n>_portrait  porträtt till variant n (bara fiender med portrait: true)
 *   bosses/<bossId>_sprite    större sprite för bossar
 *   bosses/<bossId>_portrait  bossens porträtt (annars enemies/<id>_portrait, annars kod)
 *   tiles/<terrainId>         basmark 64x64 (grass, road, water …)
 *   props/<propId>            natur och miljö, 64x64 eller 64x96, transparent
 *   structures/<structId>     byggnader/ruiner över flera rutor (FIT.structures)
 *   scenes/<sceneId>          textfria bakgrundsscener
 *   map/<nodeId>              kartikon för en plats på omålad mark (1024x1024, transparent)
 *   npc/<id>                  bifigurer, t.ex. npc/game_master_portrait (spelledaren)
 *
 * Regler:
 *   - Allt laddas med vanliga <img> (inte fetch), så det fungerar direkt via
 *     file://. Saknas en fil blir den bara "missing" – inget fel kastas och
 *     ingen trasig bild visas. Bildernas pixlar läses aldrig (getImageData),
 *     så file:// ger heller inga CORS-fel.
 *   - Finns window.ASSET_BUNDLE (js/data/assetsBundle.js) med en data-URI för
 *     en nyckel används den i första hand.
 *   - get(key) svarar direkt: en färdig bild eller null. Okända nycklar börjar
 *     laddas i bakgrunden, och onChange() meddelar när nya bilder blivit klara
 *     så att vyerna kan rita om.
 *   - Laddningen går i en kö med några bilder åt gången. Bilder som en vy ber om
 *     med get() går först (brådskande); resten av init() laddas i bakgrunden.
 *   - En bild packas upp (img.decode()) innan den räknas som klar, så första
 *     ritningen inte fryser skärmen. settle() väntar tills de brådskande bilderna
 *     är klara (js/main.js döljer vyn så länge, så kodgrafiken inte byts mitt i).
 */
(function (FOE) {
  'use strict';

  const BASE = 'assets/';

  /** Filer som inte hör till en hjälte eller fiende (enligt mappstrukturen). */
  const CATALOG = Object.freeze({
    tiles: ['grass', 'grass_flowers', 'road', 'sand', 'snow', 'swamp', 'ash', 'water', 'dungeon_floor', 'dungeon_wall'],
    // game_table: spelbordet i Table Mode (js/tableScreen.js)
    props: ['game_table', 'tree_oak', 'tree_pine', 'tree_dead', 'forest_cluster', 'bush_rock', 'pillar_broken', 'statue_moss',
      'mountain_rock', 'chest_closed', 'chest_open', 'campfire', 'altar', 'brazier', 'cactus', 'crates_sacks',
      'crystal_cluster', 'ice_rock', 'obsidian_spire', 'palm_tree', 'reeds', 'rune_stone', 'snowy_pine',
      'spike_trap', 'stairs_down', 'throne', 'torch_stand', 'weapon_rack', 'door_locked'],
    structures: ['ruin_arch', 'ruin_fort', 'ruin_wall', 'camp_tent', 'bridge_stone', 'bandit_hideout', 'blacksmith',
      'castle', 'church', 'dungeon_entrance', 'village_house', 'village_tavern', 'watchtower'],
    scenes: ['worldmap_eldoria', 'bg_oakhaven', 'bg_dravkhar', 'bg_irondeep', 'bg_sylvanor', 'bg_vaelzar', 'bg_forge', 'forge_khazadvorn', 'forge_sylvanor', 'forge_vaelzar', 'bg_minigame_table', 'camp_scene',
      'tavern_oakhaven', 'tavern_khazadvorn', 'tavern_sylvanor', 'tavern_vaelzar',
      'camp_khazadvorn', 'camp_sylvanor', 'camp_vaelzar',
      // gille, marknad och handelsplats per region (suffixet är REGIONS[].art i data/world.js, designbeslut 3.8)
      'guild_oakhaven', 'guild_khazadvorn', 'guild_sylvanor', 'guild_vaelzar',
      'market_oakhaven', 'market_khazadvorn', 'market_sylvanor', 'market_vaelzar',
      'tradepost_oakhaven', 'tradepost_khazadvorn', 'tradepost_sylvanor', 'tradepost_vaelzar',
      'crossroad_oakhaven', 'crossroad_khazadvorn', 'crossroad_sylvanor', 'crossroad_vaelzar',
      'village_scene', 'village_alderford', 'village_highwatch', 'village_hammerfall', 'village_whisperfen', 'village_sunscorch',
      // byarnas tjänster: <nod>_<tjänst> (services i data/world.js)
      'alderford_wharf', 'highwatch_garrison', 'hammerfall_training', 'whisperfen_apothecary', 'sunscorch_bazaar', 'sunscorch_arena',
      'dungeon_scene', 'dungeon_blackfang', 'dungeon_irondeep_caves', 'dungeon_frostfall', 'dungeon_duskvault', 'elderwoods_scene',
      // steg 8: grottorna och raiden (reservkedjan i data/world.js faller tillbaka på dungeon_scene)
      'dungeon_mirewood', 'dungeon_obsidian_spire', 'raid_ignis', 'mountain_pass_scene', 'ashen_wastes_scene',
      'title_menu'],
    // kartikoner för platser som står på omålad mark (icons i data/world.js)
    map: ['highwatch', 'hammerfall', 'whisperfen', 'sunscorch', 'mirewood_deep', 'obsidian_spire'],
    // spelledaren: porträttet och (Table Mode) sittande bakom spelbordet
    npc: ['game_master_portrait', 'game_master_seated'],
    // föremålsbilder per grundtyp (steg 5, designbeslut 3.4): färg och +N läggs på i kod
    items: ['sword', 'longsword', 'axe', 'double_axe', 'hand_axe', 'lance', 'javelin', 'bow', 'longbow', 'tome', 'staff',
      'shield', 'focus', 'helmet', 'light_armor', 'heavy_armor', 'robe', 'pants', 'gloves', 'boots', 'ring', 'necklace',
      'potion', 'antidote', 'key', 'lockpick', 'weapon_oil', 'master_seal', 'meal',
      'ore', 'ingot', 'coal', 'stone', 'crystal', 'moonsilver', 'dragon_scale', 'herb', 'berry', 'meat', 'fish', 'gem'],
  });

  /* Kontroll vid uppstart: scenbilderna som världskartans platser pekar på (egen bild och
     byarnas tjänster, data/world.js) måste stå i katalogen, annars laddas de aldrig. */
  (function validateWorldScenes() {
    for (const [id, n] of Object.entries(FOE.data?.WORLD?.NODES || {})) {
      for (const scene of [...[].concat(n.scene || []), ...(n.services || []).map((s) => `${id}_${s}`)]) {
        if (scene && !CATALOG.scenes.includes(scene)) throw new Error(`Plats ${id}: scenbilden ${scene} saknas i CATALOG.scenes`);
      }
    }
  })();

  /** Små bilder (högst SMALL px) räknas som ritade för 64 px rutor och skalas skarpt. */
  const GRID = 64;
  const SMALL = 160;

  /**
   * Hur stora bilder (t.ex. 1024x1024 med luft runt motivet) passas in. Bildens
   * pixlar kan inte läsas via file://, så motivets läge anges som andelar av
   * bildens höjd: top = motivets överkant, foot = fotlinjen, size = motivets
   * höjd i rutor på slagfältet. Uppmätt på bilderna i assets/; justera här om
   * nya bilder har motivet på ett annat ställe.
   */
  const FIT = Object.freeze({
    sprite: { top: 0.115, foot: 0.905, size: 1.3 },
    boss: { top: 0.115, foot: 0.905, size: 1.75 },
    props: {
      tree_pine: { top: 0.043, foot: 0.955, size: 1.8 },
      tree_oak: { top: 0.061, foot: 0.941, size: 1.6 },
      tree_dead: { top: 0.113, foot: 0.902, size: 1.45 },
      forest_cluster: { top: 0.061, foot: 0.941, size: 1.7 },
      bush_rock: { top: 0.305, foot: 0.701, size: 0.5 },
      pillar_broken: { top: 0.211, foot: 0.947, size: 0.95 },
      statue_moss: { top: 0.34, foot: 0.916, size: 1.15 },
      mountain_rock: { top: 0.313, foot: 0.912, size: 1.3 },
      door_locked: { top: 0.102, foot: 0.93, size: 1.05 },
      chest_closed: { top: 0.262, foot: 0.809, size: 0.55 },
      chest_open: { top: 0.156, foot: 0.861, size: 0.7 },
      campfire: { top: 0.229, foot: 0.783, size: 0.6 },
      altar: { top: 0.195, foot: 0.891, size: 0.8 },
      brazier: { top: 0.105, foot: 0.928, size: 1 },
      cactus: { top: 0.109, foot: 0.889, size: 1 },
      crates_sacks: { top: 0.258, foot: 0.805, size: 0.65 },
      crystal_cluster: { top: 0.223, foot: 0.811, size: 0.75 },
      ice_rock: { top: 0.145, foot: 0.896, size: 0.9 },
      obsidian_spire: { top: 0.063, foot: 0.947, size: 1.6 },
      palm_tree: { top: 0.109, foot: 0.91, size: 1.6 },
      reeds: { top: 0.121, foot: 0.904, size: 0.7 },
      rune_stone: { top: 0.234, foot: 0.795, size: 0.8 },
      snowy_pine: { top: 0.094, foot: 0.904, size: 1.7 },
      spike_trap: { top: 0.477, foot: 0.912, size: 0.35 },
      stairs_down: { top: 0.383, foot: 0.846, size: 0.6 },
      throne: { top: 0.137, foot: 0.918, size: 1.1 },
      torch_stand: { top: 0.066, foot: 0.949, size: 1.1 },
      weapon_rack: { top: 0.141, foot: 0.857, size: 0.9 },
    },
    /**
     * Fotlinje per figur när den skiljer sig från standarden (djur, svävande
     * varelser, bossar). Skalan är densamma som för andra figurer.
     */
    feet: {
      'heroes/orin_sprite': 0.928,
      'enemies/ash_imp_sprite': 0.857,
      'enemies/bandit_rider_sprite': 0.928,
      'enemies/cave_goblin_sprite': 0.854,
      'enemies/corrupted_treant_sprite': 0.957,
      'enemies/cultist_sprite': 0.857,
      'enemies/dire_wolf_sprite': 0.842,
      'enemies/frost_wolf_sprite': 0.793,
      'enemies/troll_sprite': 0.963,
      'enemies/will_o_wisp_sprite': 0.83,
      'enemies/skeleton_archer_sprite': 0.928,
      'enemies/skeleton_warrior_2_sprite': 0.93, // varianten står längre ned i bilden än originalet
      'enemies/stone_golem_sprite': 0.918,
      'enemies/fen_lurker_sprite': 0.916,
      'enemies/dark_mage_sprite': 0.916,
      'enemies/deserter_knight_sprite': 0.916,
      'enemies/varn_sprite': 0.914,
      'bosses/varn_sprite': 0.914,
      'bosses/boss_bog_hydra_sprite': 0.973,
      'bosses/boss_duskvault_lich_sprite': 0.955,
      'bosses/boss_obsidian_sorcerer_sprite': 0.967,
      'bosses/boss_stone_colossus_sprite': 0.971,
      'bosses/boss_troll_chieftain_sprite': 0.918,
      'bosses/boss_ignis_dragon_sprite': 0.98,
      'bosses/hessa_sprite': 0.92,
      'bosses/gorran_sprite': 0.943,
      'bosses/merrick_sprite': 0.932,
      'bosses/sabra_sprite': 0.869,
      'bosses/osric_sprite': 0.912,
      'bosses/kassim_sprite': 0.92,
      'enemies/merchant_sprite': 0.914,
      'enemies/gladiator_sprite': 0.926,
      'enemies/pit_fighter_sprite': 0.949,
      'enemies/arena_lancer_sprite': 0.928,
      'enemies/arena_archer_sprite': 0.928,
      'enemies/arena_mage_sprite': 0.916,
      // bildvarianter som står annorlunda i bilden än originalet (uppmätta)
      'enemies/cave_goblin_2_sprite': 0.921,
      'enemies/troll_2_sprite': 0.964,
      'enemies/dire_wolf_2_sprite': 0.804,
      'enemies/corrupted_treant_2_sprite': 0.964,
      'enemies/ash_imp_2_sprite': 0.917,
    },
    /**
     * Figurens höjd i rutor när den skiljer sig från standarden (sprite/boss).
     * 2x2-enheter ritas i dubbel skala, så 1.15 blir 2,3 rutor på kartan.
     */
    sizes: {
      'bosses/boss_ignis_dragon_sprite': 1.15,
      // bildvarianter där motivet fyller mer eller mindre av bilden: samma storlek på kartan som originalet
      'enemies/cave_goblin_2_sprite': 1.1,
      'enemies/fen_lurker_2_sprite': 1.24,
      'enemies/will_o_wisp_2_sprite': 1.36,
      'enemies/stone_golem_2_sprite': 1.24,
      'enemies/ash_imp_2_sprite': 1.12,
    },
    /**
     * Byggnader (data/terrain.js → STRUCTURES): motivets vänster- och högerkant
     * och fotlinje som andelar av bilden. Motivets bredd fyller byggnadens
     * rutor och fotlinjen hamnar i underkanten av den nedersta raden; det som
     * är högre än rutorna sticker upp över rutorna bakom (som träden).
     * Saknas en rad här fylls rutorna av hela bilden.
     */
    structures: {
      ruin_arch: { left: 0.099, right: 0.901, foot: 0.925 },
      ruin_fort: { left: 0.068, right: 0.93, foot: 0.879 },
      ruin_wall: { left: 0, right: 1, foot: 0.88 },
      camp_tent: { left: 0.092, right: 0.906, foot: 0.658 },
      bridge_stone: { left: 0, right: 1, foot: 1 },
      bandit_hideout: { left: 0.074, right: 0.934, foot: 0.869 },
      blacksmith: { left: 0.066, right: 0.957, foot: 0.828 },
      castle: { left: 0.076, right: 0.922, foot: 0.934 },
      church: { left: 0.18, right: 0.838, foot: 0.861 },
      dungeon_entrance: { left: 0.057, right: 0.943, foot: 0.924 },
      village_house: { left: 0.137, right: 0.861, foot: 0.916 },
      village_tavern: { left: 0.068, right: 0.922, foot: 0.84 },
      watchtower: { left: 0.264, right: 0.699, foot: 0.922 },
      door_locked: { left: 0.098, right: 0.881, foot: 0.93 },
    },
    /**
     * Urklipp ur större bilder för enskilda rutor i kartsträngen (när ingen
     * egen bild finns): box = [x, y, bredd, höjd] som andelar av bilden,
     * foot = fotlinjen i urklippet (stående delar som murar).
     *   wall_a / wall_b   mur ('#'): vänster och höger tredjedel av ruin_wall, omväxlande
     *   fort_tower        ensam fortruta ('F'): tornkrönet ur ruin_fort, enheten står i ringen
     *   fort_floor        fortrutor bredvid varandra: gårdens stenläggning ur ruin_fort
     */
    crops: {
      wall_a: { key: 'structures/ruin_wall', box: [0, 0, 1 / 3, 1], foot: 0.88 },
      wall_b: { key: 'structures/ruin_wall', box: [2 / 3, 0, 1 / 3, 1], foot: 0.88 },
      fort_tower: { key: 'structures/ruin_fort', box: [0.07, 0.35, 0.16, 0.16] },
      fort_floor: { key: 'structures/ruin_fort', box: [0.43, 0.49, 0.11, 0.11] },
    },
    prop: { top: 0.1, foot: 0.9, size: 1 },
    /** Markbilder större än SMALL är sömlösa texturer: så här många pixlar per ruta. */
    texturePxPerTile: 512,
    /**
     * Porträtt ur strids-spriten för fiender utan porträttfil: spriten zoomas
     * in på huvudet, så porträttet alltid stämmer med figuren på kartan.
     * x, y, storlek som andelar av spriten. spriteFace är standarden (huvudet
     * på en stående figur); spriteFaces har egna urklipp för djur, monster
     * och ryttare. En riktig porträttfil (bosses/ eller enemies/<id>_portrait)
     * går alltid före.
     */
    spriteFace: [0.31, 0.09, 0.32],
    spriteFaces: {
      'bosses/boss_ignis_dragon_sprite': [0.64, 0.1, 0.32],
      'enemies/ash_imp_sprite': [0.39, 0.21, 0.28],
      'enemies/bandit_rider_sprite': [0.36, 0.06, 0.22],
      'enemies/cave_goblin_sprite': [0.35, 0.2, 0.3],
      'enemies/corrupted_treant_sprite': [0.38, 0.17, 0.3],
      'enemies/cultist_sprite': [0.38, 0.17, 0.22],
      'enemies/deserter_knight_sprite': [0.38, 0.14, 0.25],
      'enemies/dire_wolf_sprite': [0.58, 0.28, 0.32],
      'enemies/fen_lurker_sprite': [0.34, 0.12, 0.3],
      'enemies/frost_wolf_sprite': [0.6, 0.32, 0.3],
      'enemies/skeleton_archer_sprite': [0.39, 0.13, 0.24],
      'enemies/stone_golem_sprite': [0.38, 0.12, 0.3],
      'enemies/troll_sprite': [0.44, 0.2, 0.3],
      'enemies/will_o_wisp_sprite': [0.3, 0.27, 0.4],
      'enemies/wyvern_raider_sprite': [0.4, 0.12, 0.22],
      // bildvarianter där huvudet sitter på ett annat ställe än i originalet
      'enemies/cave_goblin_2_sprite': [0.42, 0.15, 0.36],
      'enemies/troll_2_sprite': [0.48, 0.2, 0.32],
      'enemies/dire_wolf_2_sprite': [0.66, 0.29, 0.32],
      'enemies/fen_lurker_2_sprite': [0.37, 0.13, 0.32],
      'enemies/will_o_wisp_2_sprite': [0.3, 0.33, 0.4],
      'enemies/corrupted_treant_2_sprite': [0.44, 0.2, 0.32],
      'enemies/frost_wolf_2_sprite': [0.68, 0.3, 0.3],
      'enemies/stone_golem_2_sprite': [0.35, 0.09, 0.3],
      'enemies/ash_imp_2_sprite': [0.47, 0.21, 0.3],
    },
    /** Porträttens ansiktsutsnitt (x, y, storlek som andel av bilden). */
    face: [0.25, 0.08, 0.54],
    /** Egna ansiktsutsnitt för porträtt där huvudet inte sitter i övre mitten (uppmätta). */
    faces: {
      'bosses/boss_ignis_dragon_portrait': [0.345, 0.12, 0.58], // drakhuvudet till höger, nosen mot kanten
      'bosses/boss_troll_chieftain_portrait': [0.29, 0.08, 0.54], // ansiktet lite till höger
      'bosses/boss_bog_hydra_portrait': [0.33, 0.17, 0.55], // det främre, mittersta huvudet
    },
    /**
     * Spelledarens porträtt (npc/game_master_portrait): face för de små
     * rutorna (truppen, striden), bust för titelskärmens panel. Dialogerna och
     * inledningen visar hela bilden. Uppmätt på bilden; ansiktet sitter till höger om mitten.
     */
    gm: { face: [0.33, 0.14, 0.5], bust: [0.18, 0.12, 0.72] },
  });

  const isSmall = (img) => Math.max(img.naturalWidth, img.naturalHeight) <= SMALL;

  /** Hur många rutor en markbild täcker (1 för små rutbilder). */
  function textureTiles(img) {
    if (isSmall(img)) return 1;
    return Math.max(1, Math.min(8, Math.round(img.naturalWidth / FIT.texturePxPerTile)));
  }

  /**
   * Ritmått för en figur eller ett föremål i logiska pixlar på slagfältet
   * (tile = rutans storlek): bredd, höjd och fotlinjen som andel av höjden.
   */
  function fitBox(img, fit, tile) {
    const ar = img.naturalWidth / img.naturalHeight;
    if (isSmall(img)) {
      const h = img.naturalHeight * (tile / GRID);
      return { w: h * ar, h, foot: 1 };
    }
    const h = (fit.size * tile) / Math.max(0.05, fit.foot - fit.top);
    return { w: h * ar, h, foot: fit.foot };
  }

  /**
   * Ritmått för en byggnad (FIT.structures) i förhållande till dess övre vänstra
   * ruta: x, y, bredd och höjd i logiska pixlar. cols × rows = rutorna bilden
   * ska fylla (för en vriden byggnad: rutorna före vridningen).
   */
  function structureBox(img, id, cols, rows, tile) {
    const f = (!isSmall(img) && FIT.structures[id]) || { left: 0, right: 1, foot: 1 };
    const w = (cols * tile) / Math.max(0.05, f.right - f.left);
    const h = w * (img.naturalHeight / img.naturalWidth);
    return { x: -f.left * w, y: rows * tile - f.foot * h, w, h };
  }

  /**
   * Nedskalad kopia (canvas) i exakt storlek, gjord i halveringssteg med
   * utjämning så att stora bilder inte blir brusiga. Uppskalning görs inte här
   * (då ritas bilden direkt och skarpt). Cachas per bild och storlek.
   */
  const scaledCache = new WeakMap();
  function scaled(img, w, h) {
    w = Math.max(1, Math.round(w));
    h = Math.max(1, Math.round(h));
    if (w >= img.naturalWidth || h >= img.naturalHeight) return img;
    let sizes = scaledCache.get(img);
    if (!sizes) { sizes = new Map(); scaledCache.set(img, sizes); }
    const key = `${w}x${h}`;
    if (sizes.has(key)) return sizes.get(key);
    let src = img;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    while (sw / 2 >= w && sh / 2 >= h) {
      const c = document.createElement('canvas');
      c.width = Math.ceil(sw / 2);
      c.height = Math.ceil(sh / 2);
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(src, 0, 0, c.width, c.height);
      src = c;
      sw = c.width;
      sh = c.height;
    }
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const g = out.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, 0, 0, w, h);
    if (sizes.size > 24) sizes.delete(sizes.keys().next().value);
    sizes.set(key, out);
    return out;
  }

  // key → { status: 'loading'|'ok'|'missing', img, promise, resolve, started }
  const entries = new Map();
  const listeners = new Set();
  let notifyQueued = false;
  let version = 0;

  /*
   * Kö: brådskande nycklar (en vy väntar på dem) före bakgrundsladdningen.
   * Uppackningen är det dyra, så bakgrunden tar bara några bilder åt gången och
   * pausar helt medan en vy väntar – annars tränger den undan vyns bilder.
   */
  const PARALLEL = 6;
  const PARALLEL_BG = 2;
  const queueHi = [];
  const queueLo = [];
  let running = 0;
  let runningBg = 0;
  const urgent = new Set(); // nycklar en vy har bett om och som inte är klara än
  const settleWaiters = new Set();

  function bundleSrc(key) {
    const bundle = window.ASSET_BUNDLE;
    if (!bundle || typeof bundle !== 'object') return null;
    for (const k of [key, `${key}.png`, `${BASE}${key}.png`]) {
      if (typeof bundle[k] === 'string' && bundle[k]) return bundle[k];
    }
    return null;
  }

  function url(key) { return `${BASE}${key}.png`; }

  /* hold(true): vyn är dold bakom laddningsridån – samla omritningarna till en när den släpps. */
  let held = false;
  let heldDirty = false;
  function hold(on) {
    held = !!on;
    if (!held && heldDirty) { heldDirty = false; notify(); }
  }

  function notify() {
    if (held) { heldDirty = true; return; }
    if (notifyQueued) return;
    notifyQueued = true;
    // Samla ihop många bilder som blir klara samtidigt till ett anrop
    setTimeout(() => {
      notifyQueued = false;
      version++;
      for (const fn of [...listeners]) {
        try { fn(version); } catch (err) { console.warn('[assets] lyssnare', err); }
      }
    }, 30);
  }

  /** Väntande settle() blir klara när inga brådskande bilder återstår. */
  function checkSettled() {
    if (urgent.size) return;
    for (const done of [...settleWaiters]) done();
  }

  /** Ladda en bild ur kön: paketets data-URI först, annars filen. Packas upp innan den räknas som klar. */
  function start(key, e, bg) {
    running++;
    if (bg) runningBg++;
    const img = new Image();
    img.decoding = 'async';
    const fromBundle = bundleSrc(key);
    let triedFile = !fromBundle;
    const finish = (ok) => {
      e.status = ok ? 'ok' : 'missing';
      e.img = ok ? img : null;
      running--;
      if (bg) runningBg--;
      urgent.delete(key);
      if (ok) notify();
      e.resolve(e.img);
      pump();
      checkSettled();
    };
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) { img.onerror(); return; }
      // Packa upp i förväg (utanför huvudtråden), annars görs det vid första ritningen
      if (typeof img.decode === 'function') img.decode().then(() => finish(true), () => finish(true));
      else finish(true);
    };
    img.onerror = () => {
      // En trasig data-URI i paketet: prova filen innan vi ger upp
      if (!triedFile) { triedFile = true; img.src = url(key); return; }
      finish(false);
    };
    img.src = fromBundle || url(key);
  }

  function pump() {
    while (running < PARALLEL) {
      const bg = !queueHi.length;
      if (bg && (urgent.size || runningBg >= PARALLEL_BG)) return; // bakgrunden väntar på vyns bilder
      const key = bg ? queueLo.shift() : queueHi.shift();
      if (key === undefined) return;
      const e = entries.get(key);
      if (!e || e.started) continue; // redan startad (t.ex. flyttad till den brådskande kön)
      e.started = true;
      start(key, e, bg);
    }
  }

  /**
   * Börja ladda en nyckel (om det inte redan görs). Löftet blir aldrig avvisat.
   * urgent: en vy behöver bilden nu – den går före bakgrundsladdningen och settle() väntar på den.
   */
  function load(key, { urgent: hurry = false } = {}) {
    let e = entries.get(key);
    if (!e) {
      e = { status: 'loading', img: null, promise: null, resolve: null, started: false };
      e.promise = new Promise((resolve) => { e.resolve = resolve; });
      entries.set(key, e);
      (hurry ? queueHi : queueLo).push(key);
    } else if (hurry && e.status === 'loading' && !e.started) {
      queueHi.push(key);
    }
    if (hurry && e.status === 'loading') urgent.add(key);
    pump();
    return e.promise;
  }

  /** Färdig bild eller null (saknas eller laddas fortfarande – då går den först i kön). */
  function get(key) {
    if (!key) return null;
    const e = entries.get(key);
    if (!e || e.status === 'loading') { load(key, { urgent: true }); return null; }
    return e.status === 'ok' ? e.img : null;
  }

  /** Första nyckeln i listan som har en färdig bild. */
  function first(keys) {
    for (const k of keys) {
      const img = get(k);
      if (img) return img;
    }
    return null;
  }

  function status(key) { return entries.get(key)?.status || 'unknown'; }
  function has(key) { return status(key) === 'ok'; }

  /** Antal bilder som en vy har bett om och som inte är klara än. */
  function pending() { return urgent.size; }

  /**
   * Klar när de brådskande bilderna har laddats eller saknas, eller när tiden (ms) gått ut.
   * Löftet blir aldrig avvisat; värdet är true om allt hann bli klart.
   */
  function settle(timeout = 4000) {
    if (!urgent.size) return Promise.resolve(true);
    return new Promise((resolve) => {
      let timer = null;
      const done = (ok) => { clearTimeout(timer); settleWaiters.delete(onSettled); resolve(ok); };
      const onSettled = () => done(true);
      settleWaiters.add(onSettled);
      timer = setTimeout(() => done(false), timeout);
    });
  }

  /** Ladda flera nycklar; löftet blir klart när alla har laddats eller saknas. */
  function preload(keys, opts) { return Promise.all([...new Set(keys)].map((k) => load(k, opts))); }

  /** Anropas när nya bilder har laddats. Returnerar en funktion som tar bort lyssnaren. */
  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  /* ---------- Nycklar per sak ---------- */
  const heroSpriteKey = (id) => `heroes/${id}_sprite`;
  const heroPortraitKey = (id) => `heroes/${id}_portrait`;
  const enemySpriteKey = (id) => `enemies/${id}_sprite`;
  const bossSpriteKey = (id) => `bosses/${id}_sprite`;
  const enemyPortraitKey = (id) => `enemies/${id}_portrait`;
  const bossPortraitKey = (id) => `bosses/${id}_portrait`;
  const tileKey = (id) => `tiles/${id}`;
  const propKey = (id) => `props/${id}`;
  const structureKey = (id) => `structures/${id}`;
  const sceneKey = (id) => `scenes/${id}`;
  const npcKey = (id) => `npc/${id}`;
  const mapKey = (id) => `map/${id}`;
  const itemKey = (icon) => `items/${icon}`;

  /**
   * Bildnamnen att prova för en fiende: en egen bild med mallens id först, sedan den
   * lånade bilden (art), t.ex. storybossarna och gladiatorerna som lånar ökenfiendernas
   * bilder tills egna finns. Dungeonbossarnas art är deras egen bild (boss_<namn>).
   */
  function artNames(ref) {
    const tpl = FOE.data?.ENEMIES?.[ref];
    const own = tpl?.art?.startsWith('boss_'); // dungeonbossens egen bild: inget att prova före
    return { tpl, names: own ? [tpl.art] : [...new Set([ref, tpl?.art].filter(Boolean))] };
  }

  /**
   * Bildvariant för en fiende i striden: 1 = huvudbilden, 2 … variants = enemies/<id>_<n>_sprite.
   * Striden sätter varianten när fienden skapas (bu.art, js/battle.js) och sparar den,
   * så samma fiende ser likadan ut hela striden och efter en omladdning. Utan bu.art
   * (strider sparade före varianterna) följer valet enhetens nummer (bid).
   */
  function variantOf(ref, seed, art) {
    const n = FOE.data?.ENEMIES?.[ref]?.variants || 1;
    if (n <= 1) return 1;
    if (Number.isInteger(art)) return Math.min(Math.max(art, 1), n);
    return Number.isFinite(seed) ? 1 + (Math.abs(Math.trunc(seed)) % n) : 1;
  }

  /** Huvudbildens nyckel för en variantnyckel (enemies/bandit_2_sprite → enemies/bandit_sprite, även _portrait). */
  const baseKey = (key) => (typeof key === 'string' ? key.replace(/_\d+_(sprite|portrait)$/, '_$1') : key);

  /** Inpassning för en bild: egen post först, annars huvudbildens (tabell = FIT.sizes, FIT.feet …). */
  const fitOf = (table, key) => (key && (table[key] ?? table[baseKey(key)])) || undefined;

  /**
   * Möjliga nycklar för en enhets strids-sprite (bossar: bosses/ före enemies/).
   * variant > 1 provar bildvarianten först och faller tillbaka på huvudbilden.
   */
  function unitSpriteKeys(kind, ref, variant = 1) {
    if (kind === 'hero') return [heroSpriteKey(ref)];
    const { tpl, names } = artNames(ref);
    const main = names.flatMap((n) => (tpl?.boss ? [bossSpriteKey(n), enemySpriteKey(n)] : [enemySpriteKey(n)]));
    return variant > 1 && !tpl?.boss ? [enemySpriteKey(`${ref}_${variant}`), ...main] : main;
  }

  /** Strids-sprite för en enhet: kind = hero | enemy, ref = roster-id eller fiendemall. */
  function unitSprite(kind, ref, variant = 1) { return first(unitSpriteKeys(kind, ref, variant)); }

  /** Nyckeln till den bild unitSprite() använder (null om ingen finns). */
  function unitSpriteKey(kind, ref, variant = 1) { return unitSpriteKeys(kind, ref, variant).find(has) || null; }

  /**
   * Möjliga nycklar för en enhets porträtt (bossar: bosses/ före enemies/).
   * variant > 1 provar variantens porträtt först (enemies/<id>_<n>_portrait), som för spriten.
   */
  function unitPortraitKeys(kind, ref, variant = 1) {
    if (kind === 'hero') return [heroPortraitKey(ref)];
    const { tpl, names } = artNames(ref);
    const main = names.flatMap((n) => (tpl?.boss ? [bossPortraitKey(n), enemyPortraitKey(n)] : [enemyPortraitKey(n)]));
    return variant > 1 && !tpl?.boss ? [enemyPortraitKey(`${ref}_${variant}`), ...main] : main;
  }

  /** Porträtt för en enhet (null om ingen bild finns – då ritas kodporträttet). */
  function unitPortrait(kind, ref, variant = 1) { return first(unitPortraitKeys(kind, ref, variant)); }

  /** Fotlinjen för en bild (FIT.feet eller standarden för sorten). */
  function footOf(key, fallback) { return fitOf(FIT.feet, key) || fallback; }

  /** Alla nycklar spelet känner till: katalogen plus hjältar, fiender och bossar. */
  function knownKeys() {
    const keys = [];
    for (const id of CATALOG.tiles) keys.push(tileKey(id));
    for (const id of CATALOG.props) keys.push(propKey(id));
    for (const id of CATALOG.structures) keys.push(structureKey(id));
    for (const id of CATALOG.scenes) keys.push(sceneKey(id));
    for (const id of CATALOG.npc) keys.push(npcKey(id));
    for (const id of CATALOG.map) keys.push(mapKey(id));
    for (const id of CATALOG.items) keys.push(itemKey(id));
    for (const h of FOE.data?.ROSTER || []) keys.push(heroSpriteKey(h.id), heroPortraitKey(h.id));
    for (const [id, e] of Object.entries(FOE.data?.ENEMIES || {})) {
      keys.push(...unitSpriteKeys('enemy', id));
      for (let v = 2; v <= (e.variants || 1); v++) { // bildvarianter (och porträtt när mallen har egna)
        keys.push(enemySpriteKey(`${id}_${v}`));
        if (e.portrait) keys.push(enemyPortraitKey(`${id}_${v}`));
      }
      if (e.boss) keys.push(...artNames(id).names.map(bossPortraitKey));
      else if (e.portrait) keys.push(...artNames(id).names.map(enemyPortraitKey)); // egen porträttfil (portrait: true i mallen)
    }
    return keys;
  }

  /** Ladda allt kända vid start. Blockerar aldrig spelet: löftet blir alltid klart. */
  function init() { return preload(knownKeys()); }

  /** Antal laddade och saknade bilder (felsökning i konsolen: FOE.assets.report()). */
  function report() {
    const out = { ok: [], missing: [], loading: [] };
    for (const [k, e] of entries) out[e.status].push(k);
    out.urgent = [...urgent]; // bilder en vy väntar på
    return out;
  }

  FOE.assets = {
    BASE, CATALOG, GRID, SMALL, FIT,
    isSmall, textureTiles, fitBox, structureBox, scaled,
    load, get, first, has, status, preload, onChange, init, report, url, pending, settle, hold,
    get version() { return version; },
    keys: { heroSprite: heroSpriteKey, heroPortrait: heroPortraitKey, enemySprite: enemySpriteKey, bossSprite: bossSpriteKey, enemyPortrait: enemyPortraitKey, bossPortrait: bossPortraitKey, tile: tileKey, prop: propKey, structure: structureKey, scene: sceneKey, npc: npcKey, map: mapKey, item: itemKey },
    unitSprite, unitSpriteKey, unitPortrait, footOf, variantOf, baseKey, fitOf,
    heroSprite: (id) => get(heroSpriteKey(id)),
    heroPortrait: (id) => get(heroPortraitKey(id)),
    tile: (id) => get(tileKey(id)),
    prop: (id) => get(propKey(id)),
    structure: (id) => get(structureKey(id)),
    scene: (id) => get(sceneKey(id)),
    npc: (id) => get(npcKey(id)),
    item: (icon) => get(itemKey(icon)),
    gmPortrait: () => get(npcKey('game_master_portrait')),
  };
})(window.FOE = window.FOE || {});
