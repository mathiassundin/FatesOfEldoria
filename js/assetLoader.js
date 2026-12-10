/**
 * assetLoader.js – Laddar riktiga pixel-art-bilder (.png) ur assets/ och låter
 * all kod falla tillbaka på den kodritade grafiken när en bild saknas.
 *
 * Mappar och nycklar (nyckel = sökväg under assets/ utan .png):
 *   heroes/<id>_sprite        strids-sprite, vänd åt höger, transparent
 *   heroes/<id>_portrait      porträtt (dialoger, taverna, truppen, prognosen)
 *   enemies/<enemyId>_sprite  fiendens strids-sprite
 *   bosses/<bossId>_sprite    större sprite för bossar
 *   tiles/<terrainId>         basmark 64x64 (grass, road, water …)
 *   props/<propId>            natur och miljö, 64x64 eller 64x96, transparent
 *   structures/<structId>     byggnader/ruiner över flera rutor (64 px per ruta)
 *   scenes/<sceneId>          textfria bakgrundsscener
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
 */
(function (FOE) {
  'use strict';

  const BASE = 'assets/';

  /** Filer som inte hör till en hjälte eller fiende (enligt mappstrukturen). */
  const CATALOG = Object.freeze({
    tiles: ['grass', 'grass_flowers', 'road', 'sand', 'snow', 'water', 'dungeon_floor', 'dungeon_wall'],
    props: ['tree_oak', 'tree_pine', 'tree_dead', 'forest_cluster', 'bush_rock', 'pillar_broken', 'statue_moss'],
    structures: ['ruin_arch', 'ruin_fort', 'camp_tent'],
    scenes: ['worldmap_eldoria', 'bg_oakhaven', 'bg_tavern_wood', 'bg_tavern_stone', 'bg_tavern_desert', 'bg_forge', 'bg_camp', 'bg_minigame_table'],
  });

  /** Spritesens skala: bilderna är ritade för 64 px rutor. */
  const GRID = 64;

  const entries = new Map(); // key → { status: 'loading'|'ok'|'missing', img, promise }
  const listeners = new Set();
  let notifyQueued = false;
  let version = 0;

  function bundleSrc(key) {
    const bundle = window.ASSET_BUNDLE;
    if (!bundle || typeof bundle !== 'object') return null;
    for (const k of [key, `${key}.png`, `${BASE}${key}.png`]) {
      if (typeof bundle[k] === 'string' && bundle[k]) return bundle[k];
    }
    return null;
  }

  function url(key) { return `${BASE}${key}.png`; }

  function notify() {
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

  /** Börja ladda en nyckel (om det inte redan görs). Löftet blir aldrig avvisat. */
  function load(key) {
    let e = entries.get(key);
    if (e) return e.promise;
    e = { status: 'loading', img: null, promise: null };
    entries.set(key, e);
    e.promise = new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      const fromBundle = bundleSrc(key);
      let triedFile = !fromBundle;
      img.onload = () => {
        if (!img.naturalWidth || !img.naturalHeight) { img.onerror(); return; }
        e.status = 'ok';
        e.img = img;
        notify();
        resolve(img);
      };
      img.onerror = () => {
        // En trasig data-URI i paketet: prova filen innan vi ger upp
        if (!triedFile) { triedFile = true; img.src = url(key); return; }
        e.status = 'missing';
        e.img = null;
        resolve(null);
      };
      img.src = fromBundle || url(key);
    });
    return e.promise;
  }

  /** Färdig bild eller null (saknas eller laddas fortfarande). */
  function get(key) {
    if (!key) return null;
    const e = entries.get(key);
    if (!e) { load(key); return null; }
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

  /** Ladda flera nycklar; löftet blir klart när alla har laddats eller saknas. */
  function preload(keys) { return Promise.all([...new Set(keys)].map(load)); }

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
  const tileKey = (id) => `tiles/${id}`;
  const propKey = (id) => `props/${id}`;
  const structureKey = (id) => `structures/${id}`;
  const sceneKey = (id) => `scenes/${id}`;

  /** Strids-sprite för en enhet: kind = hero | enemy, ref = roster-id eller fiendemall. */
  function unitSprite(kind, ref) {
    if (kind === 'hero') return get(heroSpriteKey(ref));
    const tpl = FOE.data?.ENEMIES?.[ref];
    if (tpl?.boss) return first([bossSpriteKey(ref), enemySpriteKey(ref)]);
    return get(enemySpriteKey(ref));
  }

  /** Alla nycklar spelet känner till: katalogen plus hjältar, fiender och bossar. */
  function knownKeys() {
    const keys = [];
    for (const id of CATALOG.tiles) keys.push(tileKey(id));
    for (const id of CATALOG.props) keys.push(propKey(id));
    for (const id of CATALOG.structures) keys.push(structureKey(id));
    for (const id of CATALOG.scenes) keys.push(sceneKey(id));
    for (const h of FOE.data?.ROSTER || []) keys.push(heroSpriteKey(h.id), heroPortraitKey(h.id));
    for (const [id, e] of Object.entries(FOE.data?.ENEMIES || {})) {
      keys.push(e.boss ? bossSpriteKey(id) : enemySpriteKey(id));
    }
    return keys;
  }

  /** Ladda allt kända vid start. Blockerar aldrig spelet: löftet blir alltid klart. */
  function init() { return preload(knownKeys()); }

  /** Antal laddade och saknade bilder (felsökning i konsolen: FOE.assets.report()). */
  function report() {
    const out = { ok: [], missing: [], loading: [] };
    for (const [k, e] of entries) out[e.status].push(k);
    return out;
  }

  FOE.assets = {
    BASE, CATALOG, GRID,
    load, get, first, has, status, preload, onChange, init, report, url,
    get version() { return version; },
    keys: { heroSprite: heroSpriteKey, heroPortrait: heroPortraitKey, enemySprite: enemySpriteKey, bossSprite: bossSpriteKey, tile: tileKey, prop: propKey, structure: structureKey, scene: sceneKey },
    unitSprite,
    heroSprite: (id) => get(heroSpriteKey(id)),
    heroPortrait: (id) => get(heroPortraitKey(id)),
    tile: (id) => get(tileKey(id)),
    prop: (id) => get(propKey(id)),
    structure: (id) => get(structureKey(id)),
    scene: (id) => get(sceneKey(id)),
  };
})(window.FOE = window.FOE || {});
