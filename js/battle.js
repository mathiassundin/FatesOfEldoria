/**
 * battle.js – Stridsmotorn (GDD 5, tillägget §6–7, designbeslut §1 och §3).
 *
 * Ren logik utan DOM: stridens tillstånd är vanliga JSON-data (sparas i
 * gameState.battle efter varje handling) och alla funktioner som ändrar något
 * returnerar en lista med händelser som stridsskärmen spelar upp.
 *
 * Hjältarna i striden är kopior av rosterns enheter. Vid seger skrivs de
 * tillbaka (XP, stats, vapen, föremål och HP: skadorna följer med); vid
 * förlust kastas striden.
 *
 * Slump: en egen seedad generator (b.rng) så att en sparad strid fortsätter
 * exakt där den var och inte kan "slås om" genom att ladda om sidan.
 *
 * Regler i korthet:
 *   Träff: 2RN (medel av två slag 0–99 < Hit).  Crit: 3x skada.
 *   Dubbelattack: SPD minst 6 högre (followUp-effekter sänker kravet).  Motattack: om angriparen är inom räckhåll.
 *   XP: för att fälla en fiende, läka och delta (den som står kvar vid segern). Betalas ut efter segern.
 *   Vapen-/magitriangeln: +20 Hit och +20 % skada vid övertag, lika mycket minus vid underläge.
 *   Attackval (konceptbild 8): Standardslag 1x, Sköldstöt 0,7x −15 Hit + bedövning,
 *   Elementhugg 1,4x + element-resonans, kostar 1 Ödets Tärning.
 *   Ödets Tärning (designbeslut fråga 12 + steg 3): 20 = träffar säkert, +50 % skada och
 *   garanterad dubbelattack. 2–19 = +värdet på Hit och Crit. 1 = fummel: vapnet tappas.
 *   Monstrens och bossarnas förmågor (steg 8, abilities i data/enemies.js): regeneration som
 *   bryts av eld/magi, svaghet för ett element, dubbla slag, runsköld som bryts av magi,
 *   frammaning, stänk och eldandedräkt. Gift (vapen och skills) skadar i början av fasen.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const G = FOE.game;
  const { TERRAIN, TERRAIN_CHARS, STRUCTURES, STRUCTURE_CHARS, TILE_FX, ITEMS, SKILLS, CLASSES, ENEMIES, BATTLES, ROSTER_BY_ID, TRIANGLE, TRIANGLE_BONUS, MAGIC_TYPES } = D;

  /* ---------- Konstanter ---------- */
  const ATTACKS = Object.freeze({
    standard: { mult: 1, hit: 0 },
    bash:     { mult: 0.7, hit: -15, stun: 1, needsShield: true, maxRange: 1 },
    element:  { mult: 1.4, hit: 0, fateCost: 1 },
  });
  const FOLLOW_UP_SPEED = 6;
  const FATE_CRIT = 20;
  const FATE_CRIT_DAMAGE = 1.5;
  /**
   * XP i XP-enheter (designbeslut 3.2). En enhet räknas om efter hjältens nivå
   * (game.xpReward), så att belöningen följer XP-kurvan i data/classes.js.
   *   kill  fälla en fiende: 30 ± 5 per nivåskillnad, 5–60 (+20 för en boss). Den som
   *         ligger långt över fienden får nästan inget, den som ligger under får mer.
   *   hit   träffa utan att fälla: 10 ± 2 per nivåskillnad, minst 1. En miss ger 1.
   *   heal  läka med stav (25), så att helare också går upp.
   *   join  delta: varje hjälte som står kvar vid segern får 15, plus 10 per nivå under
   *         snittet för hjältarna i striden (högst 60), så att de som ligger efter kommer ikapp.
   * XP:n sparas på enheten under striden (xpEarned) och betalas ut i
   * segersammanfattningen (applyVictory). Förlust ger ingen XP.
   */
  const XP = Object.freeze({
    killBase: 30, killPerLevel: 5, killMin: 5, killMax: 60, bossBonus: 20,
    hitBase: 10, hitPerLevel: 2, hitMin: 1, miss: 1,
    heal: 25, join: 15, joinPerLevel: 10, joinMax: 60,
  });
  const WEAPON_EXP = Object.freeze({ attack: 2, staff: 3 });
  const PHASES = Object.freeze(['player', 'ally', 'enemy']);
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  /* ---------- Slump (mulberry32 med sparat tillstånd) ---------- */
  function rand(b) {
    b.rng = (b.rng + 0x6d2b79f5) | 0;
    let t = b.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const roll100 = (b) => Math.floor(rand(b) * 100);
  const rollD20 = (b) => 1 + Math.floor(rand(b) * 20);
  /** True Hit: medelvärdet av två slag. */
  const trueHit = (b, chance) => (roll100(b) + roll100(b)) / 2 < chance;
  /** Sannolikheten att 2RN träffar (för AI och prognos). */
  function trueHitChance(chance) {
    if (chance <= 0) return 0;
    if (chance >= 100) return 1;
    let n = 0;
    for (let a = 0; a < 100; a++) for (let c = 0; c < 100; c++) if (a + c < 2 * chance) n++;
    return n / 10000;
  }

  /* ---------- Hjälpare ---------- */
  const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
  const idxOf = (b, x, y) => y * b.w + x;
  const posOf = (b, i) => ({ x: i % b.w, y: Math.floor(i / b.w) });
  const inBounds = (b, x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h;
  /**
   * Storlek i rutor: 1 för vanliga enheter, 2 för jättar (raid-bossar, GDD 5.x
   * "tar upp 2x2 rutor"). x, y är alltid den övre vänstra rutan.
   */
  const sizeOf = (u) => (u && u.size) || 1;
  /** Position med storlek (för en enhet som tänks stå på en annan ruta). */
  const at = (bu, p) => ({ x: p.x, y: p.y, size: sizeOf(bu) });
  /**
   * Avstånd mellan två rutor eller fotavtryck (Manhattan mellan närmaste rutorna).
   * Vid spelbordet (Table Mode, js/tableBattle.js) har enheterna en plats (seat:
   * rad och kolumn) i stället: grannar vid bordet står på avstånd 1. Det styr
   * supportbonusar, auror, grannläkning och stänk. På rutnätet finns ingen seat.
   */
  function dist(a, c) {
    if (a.seat && c.seat) return Math.abs(a.seat.col - c.seat.col) + Math.abs(a.seat.row - c.seat.row);
    const as = sizeOf(a);
    const cs = sizeOf(c);
    const dx = Math.max(0, a.x - (c.x + cs - 1), c.x - (a.x + as - 1));
    const dy = Math.max(0, a.y - (c.y + cs - 1), c.y - (a.y + as - 1));
    return dx + dy;
  }
  const covers = (u, x, y) => x >= u.x && y >= u.y && x < u.x + sizeOf(u) && y < u.y + sizeOf(u);
  const tileId = (b, x, y) => b.tiles[idxOf(b, x, y)];
  const terrainAt = (b, x, y) => TERRAIN[tileId(b, x, y)];
  const fxAt = (b, x, y) => b.fx[idxOf(b, x, y)] || null;
  const onMap = (u) => u.alive && !u.escaped && u.x >= 0;
  const units = (b) => b.units.filter(onMap);
  const unitAt = (b, x, y) => b.units.find((u) => onMap(u) && covers(u, x, y)) || null;
  /** Rutorna (index) en enhet täcker, på sin plats eller på p. */
  function cellsOf(b, bu, p = bu) {
    const n = sizeOf(bu);
    const out = [];
    for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) out.push((p.y + dy) * b.w + p.x + dx);
    return out;
  }
  const byBid = (b, bid) => b.units.find((u) => u.bid === bid) || null;
  /** Fiender till varandra? Fångar (side 'captive') är ingens fiende: de kan inte anfallas och anfaller inte. */
  const isFoe = (a, c) => a.side !== 'captive' && c.side !== 'captive' && (a.side === 'enemy') !== (c.side === 'enemy');
  const sideOf = (b, side) => units(b).filter((u) => u.side === side);
  // en drake som flyger (abilities.flies) rör sig som en flygande enhet men är ingen för bågarna
  const moveTypeOf = (bu) => (bu.ab?.flies ? 'flying' : CLASSES[bu.u.classId].moveType);
  const classMoveOf = (bu) => CLASSES[bu.u.classId].moveType;
  const abilityOf = (bu, key) => bu.ab?.[key] || null;
  const statsOf = (bu) => G.getStats(bu.u);
  const maxHp = (bu) => statsOf(bu).hp;
  const effectsOf = (bu) => G.activeSkills(bu.u).map((id) => SKILLS[id]?.effect).filter(Boolean);
  const hasEffect = (bu, key) => effectsOf(bu).some((e) => e[key]);
  const effectValue = (bu, key) => effectsOf(bu).reduce((s, e) => s + (typeof e[key] === 'number' ? e[key] : 0), 0);
  const itemEffect = (bu, key) => D.EQUIP_SLOTS.reduce((s, slot) => s + (ITEMS[bu.u.equipment[slot]?.id]?.[key] || 0), 0);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const keyOf = (x, y) => `${x},${y}`;

  /** Vapnet enheten slåss med. En hjälte utan vapen slåss med händerna (G.UNARMED), ett tappat vapen ger inget. */
  function weaponOf(bu) {
    if (bu.dropped) return null;
    const item = bu.u.equipment.weapon;
    if (item) return G.weaponStats(item);
    return bu.kind === 'hero' ? G.UNARMED : null;
  }

  /** Härledda värden i striden – med händerna när hjälten saknar vapen. */
  const derivedOf = (bu) => G.getDerived(bu.u, { unarmed: weaponOf(bu) === G.UNARMED });

  /** Blöt ruta: vattenpöl/vatten, resonans eller regn utomhus. */
  function isWet(b, x, y) {
    const t = terrainAt(b, x, y);
    return !!(t.wet || fxAt(b, x, y)?.type === 'wet' || (b.weather === 'rain' && t.outdoor));
  }

  /* ---------- Skapa en strid ---------- */
  function fateChargesFor(u) {
    const bu = { u };
    return 1 + effectValue(bu, 'fateCharges') + itemEffect(bu, 'fateCharges') + (u.tempBonus?.fate || 0);
  }

  /** Effekten för en förstärkning i striden (äldre sparade strider har bara id:n). */
  const buffOf = (x) => (typeof x === 'string' ? D.BUFFS?.[x] : D.buffDef?.(x)) || null;
  const buffId = (x) => (typeof x === 'string' ? x : x?.id);

  /**
   * Förstärkningar inför striden på en hjälte: tavernans dryck (data/town.js),
   * lägrets måltid och visa (data/camp.js). De läggs på kopian (bu.u.tempBonus)
   * och tas bort när resultatet skrivs tillbaka till rostern, så att de aldrig
   * blir permanenta. regen/regenPct läker i början av varje egen fas.
   */
  function applyPartyBuffs(b, bu) {
    const ids = b.partyBuffs || [];
    if (!ids.length) return;
    const tb = { stats: {}, derived: {}, fate: 0, regen: 0, regenPct: 0 };
    for (const x of ids) {
      const def = buffOf(x);
      if (!def) continue;
      for (const [k, v] of Object.entries(def.stats || {})) tb.stats[k] = (tb.stats[k] || 0) + v;
      for (const [k, v] of Object.entries(def.derived || {})) tb.derived[k] = (tb.derived[k] || 0) + v;
      tb.fate += def.fate || 0;
      tb.regen += def.regen || 0;
      tb.regenPct += def.regenPct || 0;
    }
    bu.u.tempBonus = tb;
    bu.u.hp = Math.min(maxHp(bu), bu.u.hp + (tb.stats.hp || 0));
    bu.fate = fateChargesFor(bu.u);
  }

  function makeEnemyUnit(tplId, level) {
    const tpl = ENEMIES[tplId];
    const lv = Math.max(1, level ?? tpl.level);
    const steps = lv - tpl.level;
    const stats = {};
    for (const k of D.STAT_KEYS) stats[k] = Math.max(0, tpl.base[k] + Math.round((tpl.growth[k] / 100) * steps));
    const equipment = Object.fromEntries(D.EQUIP_SLOTS.map((s) => [s, null]));
    for (const [slot, id] of Object.entries(tpl.equipment)) {
      const def = ITEMS[id];
      equipment[slot] = def.category === 'weapon' ? { uid: 0, id, uses: def.uses, plus: 0 } : { uid: 0, id };
    }
    const u = {
      id: `enemy_${tplId}`, classId: tpl.classId, level: lv, xp: 0, stats, hp: 0,
      weaponExp: {}, equipment, consumables: [null, null, null],
      skills: { slotA: null, slotB: null }, unlockedSkills: [], signature: tpl.signature || null, paragon: 0, alive: true,
    };
    u.hp = G.getStats(u).hp;
    return u;
  }

  function addUnit(b, props) {
    const bu = {
      bid: b.nextBid++, side: 'player', kind: 'hero', ref: null, u: null, x: -1, y: -1,
      ai: null, wake: 0, boss: false, element: null,
      moved: false, acted: false, didMove: false, movedTiles: 0,
      stun: 0, dropped: false, fate: 0, rerollUsed: false, lethalSaved: false,
      alive: true, escaped: false, buffs: { mt: 0 }, wear: 0, loot: null,
      ...props,
    };
    b.units.push(bu);
    return bu;
  }

  function addHero(b, u, side, x, y, extra = {}) {
    const bu = addUnit(b, { side, kind: 'hero', ref: u.id, u, x, y, element: ROSTER_BY_ID[u.id].element, fate: fateChargesFor(u), ...extra });
    if (side === 'player') applyPartyBuffs(b, bu);
    return bu;
  }

  /**
   * Bildvariant för en ny fiende (variants i mallen, js/assetLoader.js): fiender av
   * samma sort turas om, så original och variant står i samma strid när det finns
   * två eller fler. Vilken variant som kommer först beror på striden och sorten, så
   * en ensam fiende ser olika ut i olika strider. Slumpgeneratorn rörs inte.
   */
  function artVariant(b, ref, n) {
    let h = 0;
    for (const ch of `${b.id || ''}:${ref}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const k = b.units.filter((u) => u.kind === 'enemy' && u.ref === ref).length;
    return 1 + ((h + k) % n);
  }

  function addEnemy(b, e) {
    const tpl = ENEMIES[e.tpl];
    // storystrider: en starkare trupp möter starkare fiender (levelBoost i createBattle).
    // Framkallade fiender har redan bossens nivå som grund
    const level = (e.level ?? tpl.level) + (e.summoned ? 0 : b.levelBoost || 0);
    FOE.chronicle?.spotted(e.tpl); // bestiariet (js/chronicle.js)
    return addUnit(b, {
      side: 'enemy', kind: 'enemy', ref: e.tpl, u: makeEnemyUnit(e.tpl, level), x: e.x, y: e.y,
      ai: e.ai || 'aggressive', wake: e.wake || 0, ...(e.leash ? { leash: e.leash } : {}), boss: !!(tpl.boss || e.boss), ...(e.name ? { name: e.name } : {}), elite: !!(e.elite || tpl.elite), element: tpl.element, fate: 0,
      size: tpl.size || 1, ab: tpl.abilities ? clone(tpl.abilities) : null, ...(e.summoned ? { summoned: true } : {}),
      ...(tpl.variants > 1 ? { art: artVariant(b, e.tpl, tpl.variants) } : {}),
    });
  }

  /** Hjältar i aktiva truppen som kan delta (levande). */
  /**
   * Hjältar som kan ställas upp: aktiva truppen, och med reserve även reserven i
   * lägret (steg 6, designbeslut 3.7) utom de som är ute på ärenden.
   */
  const onErrand = (game, id) => (game.camp?.errands || []).some((e) => e.id === id);
  function deployable(game, { reserve = false } = {}) {
    const alive = (id) => game.roster[id]?.alive !== false;
    const ids = game.party.filter(alive);
    if (!reserve) return ids;
    return [...ids, ...Object.keys(game.roster).filter((id) => alive(id) && !ids.includes(id) && !onErrand(game, id))];
  }

  /**
   * Stridens definition: handgjorda strider står i BATTLES, genererade (bakhåll
   * på världskartan, js/world.js) bär sin egen definition i b.def så att de
   * kan sparas och laddas som allt annat.
   */
  const defOf = (b) => b.def || BATTLES[b.id];

  function createBattle(game, battleId, { seed, def: custom = null } = {}) {
    const def = custom || BATTLES[battleId];
    if (!def) throw new Error(`Okänd strid: ${battleId}`);
    const h = def.map.length;
    const w = def.map[0].length;
    const tiles = [];
    for (const row of def.map) for (const ch of row) tiles.push(TERRAIN_CHARS[ch]);
    // Byggnader över flera rutor: väggar blir hinder, öppningar ger skydd
    const structures = (def.structures || []).map((st) => ({ id: st.id, x: st.x, y: st.y }));
    for (const st of structures) {
      STRUCTURES[st.id].cells.forEach((row, dy) => {
        [...row].forEach((ch, dx) => {
          if (ch === '*') return;
          tiles[(st.y + dy) * w + st.x + dx] = STRUCTURE_CHARS[ch] || TERRAIN_CHARS[ch];
        });
      });
    }
    const b = {
      v: 1, id: battleId, ...(custom ? { def: clone(custom) } : {}), w, h, tiles, fx: {}, structures, biome: def.biome || 'forest',
      props: (def.props || []).map((p) => ({ id: p.id, x: p.x, y: p.y, flip: !!p.flip })),
      chests: Object.fromEntries(Object.entries(def.chests || {}).map(([k, c]) => [k, { ...c, opened: false }])),
      units: [], nextBid: 1, turn: 1, phase: 'prep',
      timeOfDay: def.timeOfDay || game.timeOfDay, weather: def.weather || game.currentWeather,
      rng: (seed ?? Math.floor(Math.random() * 4294967296)) | 0,
      triggered: [], rewards: { gold: 0, items: [] }, fallen: [], result: null,
      // förstärkningar inför striden: tavernans dryck, lägrets måltid och visa.
      // Ölet utökar Ödets Tärnings crit-intervall till 18–20 (designbeslut rad 7)
      partyBuffs: (game.buffs || []).filter((x) => buffOf(x)).map((x) => ({ ...x })),
      fateCritBonus: 0,
      // Support Lite (GDD 5.7): parens poäng när striden börjar och det som samlas under den
      supports: { ...(game.supports || {}) },
      supportGain: {},
    };
    b.fateCritBonus = b.partyBuffs.reduce((s, x) => s + (buffOf(x)?.fateCrit || 0), 0);
    // storystrider (data/story.js): är truppen starkare än striden är tänkt för höjs
    // fienderna, så att storyn aldrig blir en promenad. De blir aldrig svagare.
    if (def.kind === 'story' && def.level) {
      const heroes = deployable(game).map((id) => game.roster[id]).filter(Boolean);
      const avg = heroes.length ? Math.floor(heroes.reduce((s, u) => s + u.level, 0) / heroes.length) : 1;
      b.levelBoost = Math.max(0, avg - def.level - STORY_SLACK);
    }
    for (const a of def.allies || []) addHero(b, allyUnit(b, a), 'ally', a.x, a.y, { ai: a.ai || 'healer' });
    // fångar: står still tills en hjälte står bredvid när spelarfasen tar slut
    for (const c of def.captives || []) {
      const u = G.createUnit({ nextUid: 1 }, c.ref);
      addHero(b, u, 'captive', c.x, c.y, { ai: c.ai || 'healer' });
    }
    // sidouppdraget Eskort: handelsmannen (en allierad som inte slåss) ska ut över högerkanten
    if (def.escort) {
      const e = def.escort;
      const n = ENEMIES[e.tpl].variants || 1;
      addUnit(b, {
        side: 'ally', kind: 'npc', ref: e.tpl, u: makeEnemyUnit(e.tpl, e.level), x: e.x, y: e.y,
        ai: 'escort', escort: true, element: ENEMIES[e.tpl].element, fate: 0,
        // bildvariant: handelsmannen står ensam, så den väljs ur stridens frö (läses, förbrukas inte)
        ...(n > 1 ? { art: 1 + ((b.rng >>> 0) % n) } : {}),
      });
    }
    for (const e of def.enemies) addEnemy(b, e);
    autoDeploy(b, game);
    return b;
  }

  /** Så många nivåer över stridens nivå får truppen ligga innan fienderna höjs. */
  const STORY_SLACK = 2;

  /**
   * En allierad hjälte (NPC) i striden. level = hjälten kliver in på den nivån
   * (storyns allierade, data/story.js), annars på sin startnivå. Tier 1 stannar på 20.
   */
  function allyUnit(b, a) {
    const u = G.createUnit({ nextUid: 1 }, a.ref);
    for (let guard = 0; a.level && u.level < a.level && !G.isLevelCapped(u) && guard < 40; guard++) {
      u.level += 1;
      G.rollGrowth(u, () => rand(b));
    }
    u.hp = G.getStats(u).hp;
    return u;
  }

  /* ---------- Battle Prep: välj trupp och byt plats (GDD 5.1) ---------- */
  const startTiles = (b) => defOf(b).deploy.starts.map(([x, y]) => ({ x, y }));
  const isStart = (b, x, y) => startTiles(b).some((p) => p.x === x && p.y === y);
  const deployed = (b) => b.units.filter((u) => u.side === 'player' && u.kind === 'hero');

  function autoDeploy(b, game) {
    const def = defOf(b).deploy;
    const ids = [...new Set([...def.required.filter((id) => game.roster[id]), ...deployable(game)])].slice(0, def.max);
    const starts = startTiles(b);
    ids.forEach((id, i) => addHero(b, clone(game.roster[id]), 'player', starts[i].x, starts[i].y));
  }

  /** Ta med eller lämna en hjälte. Returnerar { ok, reason }. */
  function setDeployed(b, game, charId, on) {
    if (b.phase !== 'prep') return { ok: false, reason: 'notPrep' };
    const def = defOf(b).deploy;
    const current = deployed(b);
    const existing = current.find((u) => u.ref === charId);
    if (!on) {
      if (!existing) return { ok: true };
      if (def.required.includes(charId)) return { ok: false, reason: 'required' };
      b.units.splice(b.units.indexOf(existing), 1);
      return { ok: true };
    }
    if (existing) return { ok: true };
    if (current.length >= def.max) return { ok: false, reason: 'full' };
    if (!game.roster[charId] || game.roster[charId].alive === false) return { ok: false, reason: 'missing' };
    if (onErrand(game, charId)) return { ok: false, reason: 'onErrand' };
    const free = startTiles(b).find((p) => !unitAt(b, p.x, p.y));
    if (!free) return { ok: false, reason: 'full' };
    addHero(b, clone(game.roster[charId]), 'player', free.x, free.y);
    return { ok: true };
  }

  /** Flytta en utplacerad hjälte till en annan startruta (byter plats om den är upptagen). */
  function swapStart(b, bid, x, y) {
    const bu = byBid(b, bid);
    if (b.phase !== 'prep' || !bu || bu.side !== 'player' || !isStart(b, x, y)) return false;
    const other = unitAt(b, x, y);
    if (other && other.side !== 'player') return false;
    if (other) { other.x = bu.x; other.y = bu.y; }
    bu.x = x;
    bu.y = y;
    return true;
  }

  /** Synka utrustning från rostern efter att spelaren varit i förrådskistan under Battle Prep. */
  function refreshDeployed(b, game) {
    if (b.phase !== 'prep') return;
    for (const bu of deployed(b)) {
      if (!game.roster[bu.ref]) { b.units.splice(b.units.indexOf(bu), 1); continue; }
      bu.u = clone(game.roster[bu.ref]);
      bu.fate = fateChargesFor(bu.u);
      applyPartyBuffs(b, bu);
    }
  }

  function startBattle(b) {
    if (b.phase !== 'prep') return [];
    b.phase = 'player';
    b.turn = 1;
    FOE.chronicle?.see(b);
    return beginPhase(b);
  }

  /* ---------- Förflyttning ---------- */
  function moveCost(b, bu, x, y) {
    if (fxAt(b, x, y)?.type === 'stone') return Infinity;
    return terrainAt(b, x, y).cost[moveTypeOf(bu)];
  }

  function movePoints(b, bu) {
    let mov = statsOf(bu).mov;
    const here = tileId(b, bu.x, bu.y);
    for (const e of effectsOf(bu)) if (e.when === 'onTerrain' && e.move && e.terrain.includes(here)) mov += e.move;
    const mt = moveTypeOf(bu);
    if (b.weather === 'snow' && (mt === 'armored' || mt === 'cavalry')) mov -= 1;
    return Math.max(0, mov);
  }

  /**
   * Alla rutor enheten kan nå (Dijkstra). Den kan gå genom vänner men inte fiender
   * och kan bara stanna på lediga rutor. limit = Infinity ger avstånd över hela kartan (AI).
   * Returnerar { nodes: Map(idx → { cost, prev }), stops: idx[] }.
   */
  function reachable(b, bu, { limit, from } = {}) {
    const mov = limit ?? movePoints(b, bu);
    const start = from || bu;
    const n = sizeOf(bu);
    // stora enheter: hela fotavtrycket måste få plats (kostnaden räknas på den dyraste rutan)
    const stepCost = (x, y) => {
      if (n === 1) return moveCost(b, bu, x, y);
      let worst = 0;
      for (let dy = 0; dy < n; dy++) {
        for (let dx = 0; dx < n; dx++) {
          if (!inBounds(b, x + dx, y + dy)) return Infinity;
          worst = Math.max(worst, moveCost(b, bu, x + dx, y + dy));
          const occ = unitAt(b, x + dx, y + dy);
          if (occ && occ !== bu && isFoe(occ, bu)) return Infinity;
        }
      }
      return worst;
    };
    const freeFor = (x, y) => {
      for (let dy = 0; dy < n; dy++) {
        for (let dx = 0; dx < n; dx++) {
          const occ = unitAt(b, x + dx, y + dy);
          if (occ && occ !== bu) return false;
        }
      }
      return true;
    };
    const s = idxOf(b, start.x, start.y);
    const nodes = new Map([[s, { cost: 0, prev: -1 }]]);
    const open = [s];
    while (open.length) {
      open.sort((a, c) => nodes.get(a).cost - nodes.get(c).cost);
      const cur = open.shift();
      const { x, y } = posOf(b, cur);
      const base = nodes.get(cur).cost;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        if (!inBounds(b, nx, ny)) continue;
        const c = stepCost(nx, ny);
        if (!Number.isFinite(c)) continue;
        const occ = unitAt(b, nx, ny);
        if (occ && isFoe(occ, bu)) continue;
        const cost = base + c;
        if (cost > mov) continue;
        const ni = idxOf(b, nx, ny);
        const known = nodes.get(ni);
        if (known && known.cost <= cost) continue;
        nodes.set(ni, { cost, prev: cur });
        if (!open.includes(ni)) open.push(ni);
      }
    }
    const stops = [...nodes.keys()].filter((i) => {
      const p = posOf(b, i);
      return freeFor(p.x, p.y);
    });
    return { nodes, stops };
  }

  function pathTo(b, nodes, target) {
    const path = [];
    for (let i = target; i !== -1 && i !== undefined; i = nodes.get(i)?.prev) path.unshift(posOf(b, i));
    return path;
  }

  /** Flytta en enhet (validerat). Returnerar vägen som en lista med rutor. */
  function moveUnit(b, bu, x, y) {
    if (bu.moved || bu.acted || bu.stun || !onMap(bu)) return null;
    const { nodes, stops } = reachable(b, bu);
    const target = idxOf(b, x, y);
    if (!stops.includes(target)) return null;
    const path = pathTo(b, nodes, target);
    bu.x = x;
    bu.y = y;
    bu.moved = true;
    bu.didMove = path.length > 1;
    bu.movedTiles = path.length - 1;
    return path;
  }

  /** Ångra förflyttning (innan en handling valts). */
  function undoMove(b, bu, from) {
    if (bu.acted) return false;
    bu.x = from.x;
    bu.y = from.y;
    bu.moved = false;
    bu.didMove = false;
    bu.movedTiles = 0;
    return true;
  }

  /* ---------- Räckvidd ---------- */
  /** Bågar når alltid minst så här långt, hur mörkt eller blött det än är. */
  const BOW_MIN_REACH = 3;

  /**
   * Vapnets räckvidd. Bågar (2–4, longbow 2–7): natt −1 och regn −1, avdragen
   * staplas men maxräckvidden går aldrig under 3 (designbeslut rad 1 och 3).
   */
  function attackRange(b, bu) {
    const w = weaponOf(bu);
    if (!w || w.type === 'staff') return null;
    let [min, max] = derivedOf(bu).range;
    if (w.type === 'bow') {
      const penalty = (b.timeOfDay === 'night' ? 1 : 0) + (b.weather === 'rain' ? 1 : 0);
      max = Math.max(Math.min(BOW_MIN_REACH, max), max - penalty);
    }
    return [min, Math.max(min, max)];
  }

  function counterRange(b, bu) {
    const r = attackRange(b, bu);
    if (r && weaponOf(bu).type === 'bow' && hasEffect(bu, 'bowCounterAtRange1')) return [1, r[1]];
    return r;
  }

  /* ---------- Stavarna: läkning, Restore, Rescue och Warp ---------- */
  /** Stavens sort: heal (läker HP), cure (Restore), rescue (Rescue) eller warp (Warp). */
  function staffKind(w) {
    if (!w || w.type !== 'staff') return null;
    if (w.heal) return 'heal';
    return ['cure', 'rescue', 'warp'].includes(w.effect) ? w.effect : null;
  }

  function staffRange(b, bu) {
    if (!staffKind(weaponOf(bu))) return null;
    return G.getDerived(bu.u).range;
  }

  /** Kan enheten stå på rutan? (inom kartan, ledig och framkomlig för just den enheten) */
  const canStandOn = (b, bu, x, y) => inBounds(b, x, y) && !unitAt(b, x, y) && Number.isFinite(moveCost(b, bu, x, y));

  /** Rescue: den lediga rutan bredvid helaren som ligger närmast målet (sedan bäst terräng). */
  function rescueSpot(b, healer, target, pos = healer) {
    let best = null;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = pos.x + dx;
      const y = pos.y + dy;
      if (!canStandOn(b, target, x, y)) continue;
      const d = dist({ x, y }, target);
      const def = terrainAt(b, x, y).def || 0;
      if (!best || d < best.d || (d === best.d && def > best.def)) best = { x, y, d, def };
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  /** Warp: hur långt från helaren kamraten kan flyttas (2 + MAG/4 rutor). */
  const warpReach = (bu) => 2 + Math.floor(statsOf(bu).mag / 4);
  /** Warp: rutorna kamraten kan flyttas till. */
  function warpTiles(b, healer, target) {
    const out = [];
    const n = warpReach(healer);
    for (let y = 0; y < b.h; y++) {
      for (let x = 0; x < b.w; x++) if (dist({ x, y }, healer) <= n && canStandOn(b, target, x, y)) out.push({ x, y });
    }
    return out;
  }

  /** Rescue och Warp flyttar inte fångar, eskorten eller jättar. */
  const movable = (t) => t.side !== 'captive' && !t.escort && sizeOf(t) === 1;

  const inRange = (r, d) => !!r && d >= r[0] && d <= r[1];

  /** Rutor inom ett avståndsintervall från en position (size = fotavtryckets storlek). */
  function tilesInRange(b, x, y, r, size = 1) {
    const out = [];
    if (!r) return out;
    const from = { x, y, size };
    for (let ty = y - r[1]; ty <= y + size - 1 + r[1]; ty++) {
      for (let tx = x - r[1]; tx <= x + size - 1 + r[1]; tx++) {
        if (!inBounds(b, tx, ty)) continue;
        const d = dist(from, { x: tx, y: ty });
        if (d < r[0] || d > r[1]) continue;
        out.push(idxOf(b, tx, ty));
      }
    }
    return out;
  }

  /** Fiender som kan anfallas från en position. */
  function attackTargets(b, bu, pos = bu) {
    const r = attackRange(b, bu);
    if (!r) return [];
    return units(b).filter((t) => isFoe(t, bu) && inRange(r, dist(at(bu, pos), t)));
  }

  function healTargets(b, bu, pos = bu) {
    const r = staffRange(b, bu);
    if (!r) return [];
    const kind = staffKind(weaponOf(bu));
    const p = at(bu, pos);
    return units(b).filter((t) => {
      if (t === bu || isFoe(t, bu) || !inRange(r, dist(p, t))) return false;
      if (kind === 'heal') return t.u.hp < maxHp(t);
      if (kind === 'cure') return !!(t.poison || t.stun);
      if (kind === 'rescue') return movable(t) && dist(p, t) >= 2 && !!rescueSpot(b, bu, t, p);
      if (kind === 'warp') return movable(t) && t.side === 'player';
      return false;
    });
  }

  function tradePartners(b, bu) {
    if (bu.side !== 'player') return [];
    return units(b).filter((t) => t !== bu && t.side === 'player' && t.kind === 'hero' && dist(bu, t) === 1);
  }

  /** Attackval som enheten har (2–3, konceptbild 8). */
  function attackChoices(b, bu, target, pos = bu) {
    const out = [{ id: 'standard', ok: true }];
    const shield = bu.u.equipment.shield && ITEMS[bu.u.equipment.shield.id].category === 'shield';
    const w = weaponOf(bu);
    if (shield) out.push({ id: 'bash', ok: !target || dist(at(bu, pos), target) <= ATTACKS.bash.maxRange, reason: 'range' });
    if (w) out.push({ id: 'element', ok: fatePool(b, bu, pos) >= ATTACKS.element.fateCost, reason: 'fate', element: bu.element });
    return out;
  }

  /**
   * Fiendernas vaksamhet (1.0.0, efter speltest):
   *   SQUAD  blir en fiende anfallen, eller vaknar en vakt, vaknar alla vakter inom så
   *          många rutor – en grupp går till anfall tillsammans i stället för en och en.
   *          Vakter med en wake-tur följer manuset: de vaknar på sin tur eller när de själva
   *          blir anfallna, inte av gruppen
   *   LEASH  en boss lämnar sin ruta (tronen, fortet) högst så många rutor för att anfalla
   *          och går tillbaka turen efter
   */
  const AI_RULES = Object.freeze({ SQUAD: 4, LEASH: 2 });

  /** Var bossen hör hemma (rutan den började på). */
  const postOf = (bu) => bu.post || { x: bu.x, y: bu.y };

  /** Hur långt enheten får gå från sin post (0 = inget koppel): bossar LEASH, livvakter sitt eget leash. */
  const leashOf = (b, bu) => (bu.ai === 'boss' ? AI_RULES.LEASH : bu.leash || 0);

  /** Rutorna en enhet med koppel kan stå på den här turen: inom kopplet från sin post. */
  function bossStops(b, bu) {
    const all = reachable(b, bu).stops;
    const leash = leashOf(b, bu);
    if (!leash) return all;
    const post = postOf(bu);
    return all.filter((s) => dist(posOf(b, s), post) <= leash);
  }

  /** En fiende blir anfallen eller får syn på truppen: den och vakterna i närheten vaknar. */
  function rouse(b, bu) {
    if (!bu || bu.side !== 'enemy' || !onMap(bu)) return;
    for (const f of b.units) {
      if (f.side !== bu.side || f.ai !== 'guard' || f.alert || !onMap(f)) continue;
      if (f === bu || (!f.wake && dist(f, bu) <= AI_RULES.SQUAD)) f.alert = true;
    }
  }

  /** Rutor där en enhet kan hota (förflyttning + räckvidd) – Danger Zone. */
  function threatOf(b, bu) {
    const r = attackRange(b, bu);
    const set = new Set();
    if (!r) return set;
    // vakter reagerar när truppen kommer inom räckhåll, så hela räckvidden räknas;
    // bossen bara så långt kopplet räcker
    const spots = bossStops(b, bu);
    for (const s of spots) {
      const p = posOf(b, s);
      for (const t of tilesInRange(b, p.x, p.y, r, sizeOf(bu))) set.add(t);
    }
    return set;
  }

  /**
   * Hotkartan: för varje ruta vilka fiender som kan anfalla den nästa tur
   * (förflyttning plus räckvidd; bossar och väktare som står still bara från sin ruta).
   * Map<rutindex, bid[]>. Används av förhandsvisningen innan en handling bekräftas.
   */
  function threatMap(b, side = 'enemy') {
    const map = new Map();
    for (const bu of sideOf(b, side)) {
      for (const i of threatOf(b, bu)) {
        const list = map.get(i);
        if (list) list.push(bu.bid); else map.set(i, [bu.bid]);
      }
    }
    return map;
  }

  function dangerZone(b, side = 'enemy') {
    const set = new Set();
    for (const bu of sideOf(b, side)) for (const i of threatOf(b, bu)) set.add(i);
    return set;
  }

  /* ---------- Bonusar ---------- */
  function terrainBonus(b, bu, pos = bu) {
    const out = { def: 0, avoid: 0 };
    if (b.table) return out; // vid spelbordet finns ingen terräng
    const id = tileId(b, pos.x, pos.y);
    const t = TERRAIN[id];
    if (moveTypeOf(bu) !== 'flying') {
      let mult = 1;
      for (const e of effectsOf(bu)) if (e.when === 'onTerrain' && e.terrainBonusMultiplier && e.terrain.includes(id)) mult = Math.max(mult, e.terrainBonusMultiplier);
      out.def += t.def * mult;
      out.avoid += t.avoid * mult;
    }
    const fx = fxAt(b, pos.x, pos.y);
    if (fx && TILE_FX[fx.type].avoid) out.avoid += TILE_FX[fx.type].avoid;
    if (b.weather === 'fog' && id === 'forest') out.avoid += 10;
    return out;
  }

  /** Dag/natt (tillägget §7): ljus på dagen och mörker på natten +10 Hit/skada, tjuvar +15 Avoid på natten. */
  function timeMods(b, bu) {
    const out = { hit: 0, damagePct: 0, avoid: 0 };
    if ((b.timeOfDay === 'day' && bu.element === 'light') || (b.timeOfDay === 'night' && bu.element === 'dark')) {
      out.hit += 10;
      out.damagePct += 10;
    }
    if (b.timeOfDay === 'night' && ['thief', 'assassin'].includes(bu.u.classId)) out.avoid += 15;
    return out;
  }

  /** Väder (designbeslut §3): regn ger vind/åska och vatten +25 % skada, eld −25 %. */
  function weatherPct(b, element) {
    if (b.weather !== 'rain' || !element) return 0;
    if (element === 'wind' || element === 'water') return 25;
    if (element === 'fire') return -25;
    return 0;
  }

  /** Villkor som bygger på rutor: aldrig uppfyllda vid spelbordet (Table Mode). */
  const GRID_ONLY = new Set(['onTerrain', 'attackFromHighTerrain', 'targetOnWetTile', 'onResonantTile', 'movedAtLeast']);

  function conditionHolds(b, e, self, other, ctx) {
    if (b.table && GRID_ONLY.has(e.when)) return false;
    const pos = ctx.selfPos || self;
    switch (e.when) {
      case undefined: return true;
      case 'hpBelowPct': return self.u.hp * 100 < maxHp(self) * e.pct;
      case 'hpFull': return self.u.hp >= maxHp(self);
      case 'onTerrain': return e.terrain.includes(tileId(b, pos.x, pos.y));
      case 'targetArmored': return !!other && moveTypeOf(other) === 'armored';
      case 'magicAdvantage': return ctx.magic && ctx.triangle > 0;
      case 'targetIsolated': return !!other && !units(b).some((t) => t !== other && !isFoe(t, other) && dist(t, other) === 1);
      case 'attackFromHighTerrain': return ctx.role === 'attacker' && !!terrainAt(b, pos.x, pos.y).high;
      case 'targetOnWetTile': return !!other && isWet(b, other.x, other.y);
      case 'targetCannotCounter': return ctx.role === 'attacker' && !ctx.enemyCanCounter;
      case 'allyOnMap': return units(b).some((t) => t !== self && !isFoe(t, self) && t.ref === e.ally);
      case 'attackedAtRange': return ctx.role === 'defender' && ctx.dist >= 2;
      case 'movedAtLeast': return ctx.role === 'attacker' && self.movedTiles >= e.tiles;
      case 'didNotMove': return !self.didMove;
      case 'onResonantTile': return !!fxAt(b, pos.x, pos.y) || isWet(b, pos.x, pos.y);
      case 'attackedBy': return ctx.role === 'defender' && !!other && weaponOf(other)?.type === e.weaponType;
      case 'timeOfDay': return b.timeOfDay === e.time;
      case 'usingMagic': return !!ctx.magic;
      default: return false;
    }
  }

  /** Villkorade skill-bonusar och auror för en enhet i en strid mot other. */
  function skillBonus(b, self, other, ctx) {
    const out = { hit: 0, avoid: 0, crit: 0, damage: 0, def: 0, damagePct: 0 };
    const add = (bonus) => { for (const k of Object.keys(out)) out[k] += bonus?.[k] || 0; };
    for (const e of effectsOf(self)) {
      if (!e.when || e.when === 'turnStart') continue; // ovillkorade bonusar finns redan i getDerived
      if (!conditionHolds(b, e, self, other, ctx)) continue;
      add(e.bonus);
      out.damagePct += e.damagePct || 0;
    }
    const pos = ctx.selfPos || self;
    for (const t of units(b)) {
      if (t === self) continue;
      for (const e of effectsOf(t)) {
        if (!e.aura || dist(t, pos) > e.aura) continue;
        if (!isFoe(t, self) && e.allyBonus) add(e.allyBonus);
        if (isFoe(t, self) && e.enemyCrit) out.crit += e.enemyCrit;
      }
    }
    return out;
  }

  function triangleOf(type, otherType) {
    if (!type || !otherType) return 0;
    if (TRIANGLE[type] === otherType) return 1;
    if (TRIANGLE[otherType] === type) return -1;
    return 0;
  }

  /* ---------- Support Lite (GDD 5.7, designbeslut 3.7) ---------- */
  const isHero = (u) => u.side === 'player' && u.kind === 'hero';
  const RANK_ORDER = { C: 1, B: 2, A: 3 };
  const NO_SUPPORT = Object.freeze({ hit: 0, avoid: 0, damage: 0, def: 0, crit: 0, rank: null, partner: null });

  /** Hjältar i truppen inom 2 rutor som enheten har en rank med (från pos). */
  function supportPartners(b, bu, pos = bu) {
    if (!isHero(bu) || !D.CAMP) return [];
    const range = D.CAMP.SUPPORT.range;
    return units(b)
      .filter((t) => t !== bu && isHero(t) && t.ref !== bu.ref && dist(pos, t) <= range)
      .map((t) => ({ unit: t, rank: D.supportRank(b.supports?.[G.supportKey(bu.ref, t.ref)] || 0) }))
      .filter((p) => p.rank);
  }

  /** Bonusen från den bästa partnern i närheten. */
  function supportBonus(b, bu, pos = bu) {
    let best = null;
    for (const p of supportPartners(b, bu, pos)) if (!best || RANK_ORDER[p.rank] > RANK_ORDER[best.rank]) best = p;
    if (!best) return NO_SUPPORT;
    const bonus = D.CAMP.SUPPORT.bonus[best.rank];
    return { hit: bonus.hit || 0, avoid: bonus.avoid || 0, damage: bonus.damage || 0, def: bonus.def || 0, crit: bonus.crit || 0, rank: best.rank, partner: best.unit.ref };
  }

  /** +1 supportpoäng för ett par (högst perBattle per strid). Skrivs till spelet vid seger. */
  function gainSupport(b, x, y) {
    if (!x || !y || !isHero(x) || !isHero(y) || x.ref === y.ref || !D.CAMP) return;
    b.supportGain ||= {};
    const k = G.supportKey(x.ref, y.ref);
    if ((b.supportGain[k] || 0) < D.CAMP.SUPPORT.perBattle) b.supportGain[k] = (b.supportGain[k] || 0) + 1;
  }

  /** Spelarfasen slutar: hjältar som står bredvid varandra får en poäng. */
  function supportNeighbours(b) {
    const heroes = sideOf(b, 'player').filter(isHero);
    for (let i = 0; i < heroes.length; i++) {
      for (let j = i + 1; j < heroes.length; j++) if (dist(heroes[i], heroes[j]) === 1) gainSupport(b, heroes[i], heroes[j]);
    }
  }

  /** Partner på A-rank inom räckhåll som har Ödets Tärning kvar (delas, GDD 5.7). */
  function fateSharers(b, bu, pos = bu) {
    return supportPartners(b, bu, pos).filter((p) => p.rank === 'A' && D.CAMP.SUPPORT.bonus.A.shareFate && p.unit.fate > 0).map((p) => p.unit);
  }
  /** Laddningar som hjälten kan använda: egna och A-partnerns. */
  function fatePool(b, bu, pos = bu) {
    return (bu.fate || 0) + fateSharers(b, bu, pos).reduce((s, u) => s + u.fate, 0);
  }
  /** Dra laddningar: egna först, sedan från A-partnern. Returnerar lånen. */
  function spendFate(b, bu, n) {
    const own = Math.min(bu.fate, n);
    bu.fate -= own;
    let left = n - own;
    const borrowed = [];
    for (const p of fateSharers(b, bu)) {
      if (!left) break;
      const take = Math.min(p.fate, left);
      p.fate -= take;
      left -= take;
      borrowed.push({ bid: p.bid, amount: take });
    }
    return borrowed;
  }

  /** Efter seger: dryck och måltid förbrukas, en visa har en strid mindre kvar. */
  function consumeBuffs(list, used) {
    const usedIds = new Set(used.map(buffId));
    const out = [];
    for (const x of list) {
      const def = buffOf(x);
      if (!def || !usedIds.has(x.id)) { out.push(x); continue; }
      if (def.group === 'song') {
        const left = (x.battles ?? 1) - 1;
        if (left > 0) out.push({ ...x, battles: left });
      }
    }
    return out;
  }

  /* ---------- Stridsberäkning ---------- */
  /** Värden för en sida (A slår B). ctx: { role, dist, choice, enemyCanCounter, aPos, bPos }. */
  function strikeCalc(b, A, B, ctx) {
    const w = weaponOf(A);
    const aD = derivedOf(A);
    const bD = derivedOf(B);
    const aS = aD.stats;
    const bS = bD.stats;
    const magic = MAGIC_TYPES.includes(w.type);
    const tri = triangleOf(w.type, weaponOf(B)?.type);
    const effective = (w.effective || []).includes(classMoveOf(B));
    const choice = ATTACKS[ctx.choice] || ATTACKS.standard;
    const element = ctx.choice === 'element' ? A.element : (w.element || null);
    const aPos = ctx.aPos || A;
    const bPos = ctx.bPos || B;
    const aBon = skillBonus(b, A, B, { ...ctx, magic, triangle: tri, selfPos: aPos });
    const bBon = skillBonus(b, B, A, { ...ctx, role: ctx.role === 'attacker' ? 'defender' : 'attacker', magic, triangle: -tri, selfPos: bPos });
    const aTime = timeMods(b, A);
    const bTime = timeMods(b, B);
    const terrain = terrainBonus(b, B, bPos);
    const aSup = supportBonus(b, A, aPos);
    const bSup = supportBonus(b, B, bPos);

    let power = aD.attack + (A.buffs.mt || 0) + (A.buffs.power || 0) + aBon.damage + aSup.damage + (effective ? w.mt * 2 : 0);
    const pct = tri * TRIANGLE_BONUS.damagePct + aTime.damagePct + weatherPct(b, element) + aBon.damagePct;
    power = Math.floor((power * (100 + pct)) / 100);
    // runskölden (stenkolossen) står emot fysiska anfall tills magi bryter den
    const shield = !magic && abilityOf(B, 'runeShield') && !B.shieldOff ? B.ab.runeShield.def : 0;
    // dryckernas försvar (Järnbarksdryck): DEF mot vapen, RES mot magi
    const brew = (magic ? B.buffs.res : B.buffs.def) || 0;
    const defense = (magic ? bS.res : bS.def) + terrain.def + bBon.def + bSup.def + shield + brew;
    let dmg = Math.max(0, power - defense);
    dmg = Math.floor(dmg * choice.mult);
    const weak = !!element && (abilityOf(B, 'weak') || []).includes(element);
    if (weak) dmg = Math.floor(dmg * 1.5);
    dmg = Math.max(0, dmg + effectValue(B, 'damageTaken'));

    const fog = b.weather === 'fog' && ctx.dist >= 2 ? -15 : 0;
    // träff och undvikande var för sig (spelbordets d20: träffbonus mot AC), sedan skillnaden
    const atk = aD.hit + aBon.hit + aSup.hit + tri * TRIANGLE_BONUS.hit + aTime.hit + choice.hit + fog;
    const avo = bD.avoid + terrain.avoid + bBon.avoid + bSup.avoid + bTime.avoid + (B.buffs.avoid || 0) - (B.buffs.malus?.avoid || 0);
    const hit = atk - avo;
    const crit = aD.crit + aBon.crit + aSup.crit - bD.critAvoid;
    return {
      dmg, hit: clamp(hit), crit: clamp(crit), atk, avo, triangle: tri, effective, magic, element, weak, shield,
      weaponType: w.type, spd: aS.spd, support: aSup.rank ? { rank: aSup.rank, partner: aSup.partner } : null,
    };
  }

  /**
   * SPD-övertag som krävs för att slå två gånger. Grunden är FOLLOW_UP_SPEED;
   * skills och utrustning med effekten followUp: n sänker kravet med n
   * (progression: dubbelattacker låses upp med föremål och skills).
   */
  function followUpNeed(bu) {
    return Math.max(1, FOLLOW_UP_SPEED - effectValue(bu, 'followUp') - itemEffect(bu, 'followUp'));
  }

  function canCounterAt(b, B, A, d) {
    if (!onMap(B) || B.stun || B.dropped) return false;
    return inRange(counterRange(b, B), d) && !!A;
  }

  /**
   * Stridsprognos (GDD 5.3): skada, träff %, crit %, antal anfall och triangeln för båda sidor.
   * pos = rutan angriparen anfaller från (kan vara en annan än den står på).
   */
  function forecast(b, A, B, { pos, choice = 'standard' } = {}) {
    const aPos = at(A, pos || A);
    const d = dist(aPos, B);
    const savedX = A.x;
    const savedY = A.y;
    A.x = aPos.x; // villkor som "isolerad" och auror räknas från anfallsrutan
    A.y = aPos.y;
    try {
      const canCounter = canCounterAt(b, B, A, d);
      const attacker = strikeCalc(b, A, B, { role: 'attacker', dist: d, choice, enemyCanCounter: canCounter });
      const defender = canCounter ? strikeCalc(b, B, A, { role: 'defender', dist: d, choice: 'standard', enemyCanCounter: true }) : null;
      attacker.count = abilityOf(A, 'doubleStrike') || attacker.spd - (defender ? defender.spd : statsOf(B).spd) >= followUpNeed(A) ? 2 : 1;
      if (defender) {
        defender.count = abilityOf(B, 'doubleStrike') || defender.spd - attacker.spd >= followUpNeed(B) ? 2 : 1;
        defender.first = effectsOf(B).some((e) => e.counterFirst && conditionHolds(b, e, B, A, { role: 'defender', dist: d }));
      }
      return { attacker, defender, dist: d, choice, aHp: A.u.hp, aMax: maxHp(A), bHp: B.u.hp, bMax: maxHp(B) };
    } finally {
      A.x = savedX;
      A.y = savedY;
    }
  }

  function fateCritMin(b, bu) {
    const focus = effectValue(bu, 'fateFocus') + itemEffect(bu, 'fateFocus');
    return Math.max(2, FATE_CRIT - Math.floor(focus / 5) - (b.fateCritBonus || 0));
  }

  /* ---------- Erfarenhet ---------- */
  function killXp(bu, foe) {
    const base = clamp(XP.killBase + (foe.u.level - bu.u.level) * XP.killPerLevel, XP.killMin, XP.killMax);
    return Math.min(XP.killMax, base + (foe.boss ? XP.bossBonus : 0));
  }

  /** XP-enheter för att träffa en fiende som står kvar. */
  function hitXp(bu, foe) {
    return Math.max(XP.hitMin, XP.hitBase + (foe.u.level - bu.u.level) * XP.hitPerLevel);
  }

  /** XP-enheter för att delta: mer för den som ligger under snittet (avg) i striden. */
  function joinXp(u, avg) {
    return Math.min(XP.joinMax, XP.join + Math.max(0, Math.floor(avg - u.level)) * XP.joinPerLevel);
  }

  /**
   * Vapen-EXP direkt och XP till striden "kassa" (bu.xpEarned) för en hjälte i
   * spelarens trupp. units är XP-enheter (räknas om efter nivån). Nivåerna kommer
   * först i segersammanfattningen.
   */
  function grantXp(b, bu, units, weaponType, wexp, events) {
    if (bu.side !== 'player' || !onMap(bu)) return;
    const rank = weaponType && weaponType !== 'unarmed' ? G.addWeaponExp(bu.u, weaponType, wexp) : null;
    const gained = units > 0 && G.canGainXp(bu.u) ? G.xpReward(bu.u, units) : 0;
    if (gained > 0) bu.xpEarned = (bu.xpEarned || 0) + gained;
    if (gained > 0 || rank) events.push({ type: 'xp', bid: bu.bid, gained, total: bu.xpEarned || 0, rank, weaponType });
  }

  /* ---------- Slitage ---------- */
  function wearWeapon(bu, events) {
    if (bu.kind !== 'hero') return;
    const item = bu.u.equipment.weapon;
    if (!item) return;
    const mult = effectsOf(bu).reduce((m, e) => (e.durabilityLossMultiplier ? m * e.durabilityLossMultiplier : m), 1);
    bu.wear += mult;
    while (bu.wear >= 1 && item.uses > 0) {
      bu.wear -= 1;
      item.uses -= 1;
    }
    if (item.uses <= 0) {
      bu.u.equipment.weapon = null;
      events.push({ type: 'break', bid: bu.bid, item: item.id });
    }
  }

  /* ---------- Skada, död och resonans ---------- */
  function applyDamage(b, target, amount, events, { source, from = null, lethal = true } = {}) {
    const before = target.u.hp;
    target.u.hp = Math.max(lethal ? 0 : 1, before - amount);
    let saved = false;
    if (target.u.hp === 0 && hasEffect(target, 'surviveLethalOnce') && !target.lethalSaved) {
      target.u.hp = 1;
      target.lethalSaved = true;
      saved = true;
    }
    if (source) events.push({ type: 'damage', bid: target.bid, amount: before - target.u.hp, hp: target.u.hp, source, saved });
    if (target.u.hp === 0) kill(b, target, from, events);
    return saved;
  }

  /* ---------- Stridsstatistik (Stridens höjdpunkter efter segern) ----------
   * b.stats[hjälte-id] = { dmg, kills, heal, acts, moves: { drag: antal } }. Dragen:
   * w:<vapen> (vanligt anfall), a:bash / a:element (attackval), h:<stav> (läkning),
   * i:<föremål>. Bara truppens hjältar räknas. Sparas med striden.
   */
  function statOf(b, u) {
    b.stats ||= {};
    return (b.stats[u.ref] ||= { dmg: 0, kills: 0, heal: 0, acts: 0, moves: {} });
  }
  const statHero = (u) => !!u && u.side === 'player' && u.kind === 'hero';
  /** En handling är gjord: räkna draget och skadan och läkningen i dess händelser. */
  function recordStats(b, actor, move, events) {
    if (statHero(actor) && move) {
      const s = statOf(b, actor);
      s.acts += 1;
      s.moves[move] = (s.moves[move] || 0) + 1;
    }
    for (const e of events) {
      if (e.type === 'strike' && e.hit) teamwork(b, byBid(b, e.from), byBid(b, e.to));
      if (e.type === 'strike' && e.dmg > 0) {
        const X = byBid(b, e.from);
        if (statHero(X)) statOf(b, X).dmg += e.dmg;
      } else if (e.type === 'heal' && e.amount > 0 && (e.source === 'staff' || e.source === 'item')) {
        const H = byBid(b, e.from ?? e.bid);
        if (statHero(H)) statOf(b, H).heal += e.amount;
      }
    }
  }
  /**
   * Samarbete (Support Lite): två hjältar som träffar samma fiende under samma tur
   * (runda vid bordet) får +1 supportpoäng, inom taket perBattle per strid.
   */
  function teamwork(b, X, Y) {
    if (!statHero(X) || !Y || Y.side !== 'enemy') return;
    if (!b.teamHits || b.teamHits.turn !== b.turn) b.teamHits = { turn: b.turn, by: {} };
    const list = (b.teamHits.by[Y.bid] ||= []);
    for (const bid of list) if (bid !== X.bid) gainSupport(b, X, byBid(b, bid));
    if (!list.includes(X.bid)) list.push(X.bid);
  }
  /** Draget för ett anfall: vapnet vid vanligt slag, annars attackvalet. */
  const attackMove = (A, choice) => (choice === 'standard' ? `w:${A.u.equipment?.weapon?.id || 'none'}` : `a:${choice}`);

  function kill(b, target, killer, events) {
    target.alive = false;
    if (statHero(killer) && target.side === 'enemy') statOf(b, killer).kills += 1;
    // en allierad hjälte är en gäst som ännu inte gått med i truppen (Rowan i Prolog I, Aurelia,
    // Thrainor, Soren …): gästen dör aldrig utan drar sig tillbaka sårad och ansluter ändå efteråt,
    // även i Classic. Permadöden gäller först när hjälten är med i truppen.
    const withdraw = target.side === 'ally' && target.kind === 'hero';
    events.push({ type: 'death', bid: target.bid, side: target.side, ref: target.ref, boss: target.boss, ...(withdraw ? { withdraw: true } : {}) });
    if (target.side === 'player' && target.kind === 'hero') b.fallen.push(target.ref);
    if (target.loot && killer && killer.side !== 'enemy') {
      collectLoot(b, target.loot);
      events.push({ type: 'loot', bid: killer.bid, loot: target.loot });
      target.loot = null;
    }
    const steal = killer ? effectValue(killer, 'stealFateDieOnKill') : 0;
    if (steal) {
      killer.fate += steal;
      events.push({ type: 'fateGain', bid: killer.bid, amount: steal });
    }
  }

  function collectLoot(b, loot) {
    if (loot.gold) b.rewards.gold += loot.gold;
    if (loot.item) b.rewards.items.push(loot.item);
  }

  function setFx(b, i, type, side) {
    b.fx[i] = { type, turns: TILE_FX[type].turns, side };
  }

  /** Element-resonans när ett Elementhugg träffar (GDD 5.5). */
  function resonance(b, A, B, dmg, events) {
    const i = idxOf(b, B.x, B.y);
    const tiles = [];
    switch (A.element) {
      case 'fire': {
        const t = tileId(b, B.x, B.y);
        if (t === 'grass' || t === 'forest') { setFx(b, i, 'burning', A.side); tiles.push(i); }
        break;
      }
      case 'water': {
        for (const [dx, dy] of [[0, 0], ...DIRS]) {
          const x = B.x + dx;
          const y = B.y + dy;
          if (!inBounds(b, x, y) || tileId(b, x, y) === 'wall') continue;
          setFx(b, idxOf(b, x, y), 'wet', A.side);
          tiles.push(idxOf(b, x, y));
        }
        break;
      }
      case 'wind': {
        // Blixten sprids till fiender på sammanhängande blöta rutor (halv skada)
        if (!isWet(b, B.x, B.y)) break;
        const seen = new Set([i]);
        const queue = [i];
        while (queue.length) {
          const cur = posOf(b, queue.shift());
          for (const [dx, dy] of DIRS) {
            const x = cur.x + dx;
            const y = cur.y + dy;
            const ni = idxOf(b, x, y);
            if (!inBounds(b, x, y) || seen.has(ni) || !isWet(b, x, y) || dist({ x, y }, B) > 3) continue;
            seen.add(ni);
            queue.push(ni);
            tiles.push(ni);
          }
        }
        events.push({ type: 'resonance', element: 'wind', bid: A.bid, tiles: [i, ...tiles] });
        for (const ti of tiles) {
          const p = posOf(b, ti);
          const victim = unitAt(b, p.x, p.y);
          if (victim && isFoe(victim, A)) applyDamage(b, victim, Math.max(1, Math.floor(dmg / 2)), events, { source: 'chain', from: A });
        }
        return;
      }
      case 'earth': {
        const x = B.x + Math.sign(B.x - A.x);
        const y = B.y + Math.sign(B.y - A.y);
        if (inBounds(b, x, y) && !unitAt(b, x, y) && Number.isFinite(terrainAt(b, x, y).cost.infantry)) {
          setFx(b, idxOf(b, x, y), 'stone', A.side);
          tiles.push(idxOf(b, x, y));
        }
        break;
      }
      case 'light':
        setFx(b, idxOf(b, A.x, A.y), 'lit', A.side);
        tiles.push(idxOf(b, A.x, A.y));
        break;
      case 'dark':
        setFx(b, i, 'shadow', A.side);
        tiles.push(i);
        break;
    }
    events.push({ type: 'resonance', element: A.element, bid: A.bid, tiles });
  }

  /* ---------- Förmågor vid en träff (steg 8) ---------- */
  /**
   * Efter en träff: gift från vapnet eller en skill, regenerationen och runskölden bryts
   * av eld och magi, och anfallarens stänk och eldandedräkt träffar fler.
   */
  function onHit(b, X, Y, calc, done, events, specials) {
    if (Y.u.hp > 0) {
      const w = weaponOf(X);
      const venom = (w && ITEMS[X.u.equipment.weapon?.id]?.poison) || effectsOf(X).find((e) => e.poisonOnHit)?.poisonOnHit;
      if (venom && done > 0) {
        Y.poison = { damage: venom.damage, turns: Math.max(venom.turns, Y.poison?.turns || 0) };
        events.push({ type: 'poisoned', bid: Y.bid, damage: venom.damage, turns: venom.turns });
      }
      if (abilityOf(Y, 'regen') && !Y.regenOff && (calc.magic || calc.element === 'fire')) {
        Y.regenOff = true;
        events.push({ type: 'abilityOff', bid: Y.bid, ability: 'regen' });
      }
      if (abilityOf(Y, 'runeShield') && !Y.shieldOff && calc.magic) {
        Y.shieldOff = true;
        events.push({ type: 'abilityOff', bid: Y.bid, ability: 'runeShield' });
      }
    }
    if (done <= 0 || specials.has(X.bid)) return;
    const splash = abilityOf(X, 'splash');
    if (splash) {
      specials.add(X.bid);
      const touching = (i, j) => { const p = posOf(b, i); const q = posOf(b, j); return Math.abs(p.x - q.x) + Math.abs(p.y - q.y) === 1; };
      // vid spelbordet: Y:s grannar vid bordet
      const victims = b.table ? units(b).filter((t) => t !== Y && t !== X && isFoe(t, X) && dist(t, Y) === 1)
        : units(b).filter((t) => t !== Y && t !== X && isFoe(t, X) && cellsOf(b, Y).some((i) => cellsOf(b, t).some((j) => touching(i, j))));
      if (victims.length) events.push({ type: 'ability', bid: X.bid, ability: 'splash', tiles: victims.map((t) => idxOf(b, t.x, t.y)) });
      for (const t of victims) applyDamage(b, t, Math.max(1, Math.floor((done * splash.pct) / 100)), events, { source: 'splash', from: X });
    }
    const breath = abilityOf(X, 'breath');
    if (breath && b.table) {
      // vid spelbordet sveper elden över målets grannar vid bordet
      specials.add(X.bid);
      const hitUnits = units(b).filter((t) => t !== Y && t !== X && isFoe(t, X) && dist(t, Y) === 1);
      events.push({ type: 'ability', bid: X.bid, ability: 'breath', tiles: [] });
      for (const t of hitUnits) applyDamage(b, t, Math.max(1, Math.floor((done * breath.pct) / 100)), events, { source: 'breath', from: X });
    } else if (breath) {
      specials.add(X.bid);
      // linjen från drakens mitt genom målet och vidare (den dominerande riktningen)
      const s = sizeOf(X);
      const cx = X.x + (s - 1) / 2;
      const cy = X.y + (s - 1) / 2;
      const ddx = Y.x - cx;
      const ddy = Y.y - cy;
      const [dx, dy] = Math.abs(ddx) >= Math.abs(ddy) ? [Math.sign(ddx) || 1, 0] : [0, Math.sign(ddy) || 1];
      const tiles = [];
      const hitUnits = new Set();
      for (let k = 1; k <= breath.length; k++) {
        const x = Y.x + dx * k;
        const y = Y.y + dy * k;
        if (!inBounds(b, x, y) || tileId(b, x, y) === 'wall') break;
        const i = idxOf(b, x, y);
        tiles.push(i);
        const t = tileId(b, x, y);
        if (t === 'grass' || t === 'forest') setFx(b, i, 'burning', X.side);
        const victim = unitAt(b, x, y);
        if (victim && victim !== Y && isFoe(victim, X)) hitUnits.add(victim);
      }
      events.push({ type: 'ability', bid: X.bid, ability: 'breath', tiles });
      for (const t of hitUnits) applyDamage(b, t, Math.max(1, Math.floor((done * breath.pct) / 100)), events, { source: 'breath', from: X });
    }
  }

  /* ---------- Anfall ---------- */
  /**
   * Utför ett anfall. opts: { choice: 'standard'|'bash'|'element', fate: bool }.
   * Returnerar händelser: fate, strike, stun, resonance, damage, death, xp, break …
   */
  function resolveAttack(b, A, B, { choice = 'standard', fate = false } = {}) {
    const events = [];
    if (!onMap(A) || !onMap(B) || A.acted || !isFoe(A, B)) return events;
    if (!inRange(attackRange(b, A), dist(A, B))) return events;
    const choices = attackChoices(b, A, B);
    const pick = choices.find((c) => c.id === choice);
    if (!pick || !pick.ok) return events;
    const cost = (choice === 'element' ? ATTACKS.element.fateCost : 0) + (fate ? 1 : 0);
    if (cost > fatePool(b, A)) return events;

    rouse(b, B); // den anfallna fienden och vakterna runt den vaknar
    const fc = forecast(b, A, B, { choice });
    const move = attackMove(A, choice);
    const shared = spendFate(b, A, cost);
    for (const s of shared) events.push({ type: 'fateShared', bid: A.bid, from: s.bid, amount: s.amount });
    let fateRes = null;
    if (fate) {
      // utvecklarverktyget kan bestämma slaget (foe.roll)
      let roll = FOE.dice?.takeForced?.() ?? rollD20(b);
      let rerolled = false;
      if (roll === 1 && hasEffect(A, 'rerollFumble') && !A.rerollUsed) {
        A.rerollUsed = true;
        rerolled = true;
        roll = rollD20(b);
      }
      const critMin = fateCritMin(b, A);
      const result = roll >= critMin ? 'crit' : roll === 1 ? 'fumble' : 'boon';
      fateRes = { roll, result };
      events.push({ type: 'fate', bid: A.bid, roll, result, rerolled, critMin });
      if (result === 'fumble') {
        A.dropped = true;
        A.acted = true;
        A.moved = true;
        events.push({ type: 'fumble', bid: A.bid });
        checkEnd(b, events);
        return events;
      }
    }

    const fateCrit = fateRes?.result === 'crit';
    const aCount = fateCrit ? 2 : fc.attacker.count;
    const dCount = fc.defender ? fc.defender.count : 0;
    const seq = fc.defender?.first ? ['d', 'a'] : ['a', 'd'];
    if (aCount === 2) seq.push('a');
    if (dCount === 2) seq.push('d');

    const swung = new Set();
    let resonated = false;
    const specials = new Set(); // stänk och eldandedräkt en gång per anfall och sida

    for (const who of seq) {
      if (!onMap(A) || !onMap(B)) break;
      const isA = who === 'a';
      if (!isA && (!fc.defender || B.stun || B.dropped || !weaponOf(B))) continue;
      if (isA && !weaponOf(A)) continue;
      const X = isA ? A : B;
      const Y = isA ? B : A;
      const calc = isA ? fc.attacker : fc.defender;
      let hitChance = calc.hit;
      let critChance = calc.crit;
      let dmg = calc.dmg;
      if (isA && fateRes) {
        if (fateCrit) { hitChance = 100; dmg = Math.floor(dmg * FATE_CRIT_DAMAGE); }
        else { hitChance = clamp(hitChance + fateRes.roll); critChance = clamp(critChance + fateRes.roll); }
      }
      const hit = (isA && fateCrit) || trueHit(b, hitChance);
      let crit = false;
      let amount = 0;
      if (hit) {
        crit = roll100(b) < critChance;
        amount = crit ? dmg * 3 : dmg;
      }
      swung.add(X.bid);
      const before = Y.u.hp;
      Y.u.hp = Math.max(0, before - amount);
      let saved = false;
      if (Y.u.hp === 0 && hasEffect(Y, 'surviveLethalOnce') && !Y.lethalSaved) {
        Y.u.hp = 1;
        Y.lethalSaved = true;
        saved = true;
      }
      const done = before - Y.u.hp;
      events.push({
        type: 'strike', from: X.bid, to: Y.bid, hit, crit, dmg: done, hp: Y.u.hp, max: maxHp(Y),
        effective: hit && calc.effective, fate: isA && fateCrit, saved, choice: isA ? choice : 'standard',
      });
      wearWeapon(X, events);
      const drain = effectValue(X, 'drainPct');
      if (drain && done > 0 && onMap(X)) {
        const heal = Math.min(maxHp(X) - X.u.hp, Math.floor((done * drain) / 100));
        if (heal > 0) { X.u.hp += heal; events.push({ type: 'heal', bid: X.bid, amount: heal, hp: X.u.hp, source: 'drain' }); }
      }
      if (hit) onHit(b, X, Y, calc, done, events, specials);
      if (Y.u.hp === 0) { kill(b, Y, X, events); break; }
      if (isA && hit && choice === 'bash' && !Y.stun) {
        Y.stun = ATTACKS.bash.stun;
        events.push({ type: 'stun', bid: Y.bid });
      }
      if (isA && hit && choice === 'element' && !resonated) {
        resonated = true;
        resonance(b, A, Y, done, events);
        if (!onMap(B)) break;
      }
    }

    A.acted = true;
    A.moved = true;

    // XP och vapen-EXP (bara spelarens hjältar)
    for (const [me, foe] of [[A, B], [B, A]]) {
      if (me.side !== 'player' || !swung.has(me.bid)) continue;
      const hit = events.some((e) => e.type === 'strike' && e.from === me.bid && e.hit);
      const xp = !foe.alive ? killXp(me, foe) : hit ? hitXp(me, foe) : XP.miss;
      const type = me === A ? fc.attacker.weaponType : fc.defender?.weaponType;
      grantXp(b, me, xp, type, WEAPON_EXP.attack, events);
    }
    recordStats(b, A, move, events);
    checkEnd(b, events);
    return events;
  }

  /* ---------- Stav, föremål, byte, kistor ---------- */
  /**
   * Använd staven på målet. opts.dest = rutan Warp flyttar till (krävs för Warp).
   * Restore botar gift och bedövning, Rescue drar målet till en ruta bredvid
   * helaren och Warp flyttar det till en vald ruta inom warpReach.
   */
  function resolveHeal(b, healer, target, { dest = null } = {}) {
    const events = [];
    if (healer.acted || !healTargets(b, healer).includes(target)) return events;
    const kind = staffKind(weaponOf(healer));
    if (kind === 'heal') {
      const amount = Math.min(maxHp(target) - target.u.hp, G.getDerived(healer.u).heal);
      target.u.hp += amount;
      events.push({ type: 'heal', bid: target.bid, amount, hp: target.u.hp, source: 'staff', from: healer.bid });
    } else if (kind === 'cure') {
      const was = { poison: !!target.poison, stun: !!target.stun };
      delete target.poison;
      target.stun = 0;
      events.push({ type: 'cured', bid: target.bid, from: healer.bid, ...was });
    } else {
      const to = kind === 'rescue' ? rescueSpot(b, healer, target) : dest;
      if (!to || (kind === 'warp' && !warpTiles(b, healer, target).some((p) => p.x === to.x && p.y === to.y))) return [];
      const from = { x: target.x, y: target.y };
      target.x = to.x;
      target.y = to.y;
      events.push({ type: 'staffMove', bid: target.bid, kind, from, to: { x: to.x, y: to.y }, by: healer.bid });
    }
    recordStats(b, healer, `h:${healer.u.equipment?.weapon?.id || 'staff'}`, events);
    wearWeapon(healer, events);
    healer.acted = true;
    healer.moved = true;
    gainSupport(b, healer, target);
    grantXp(b, healer, XP.heal, 'staff', WEAPON_EXP.staff, events);
    return events;
  }

  /**
   * Förbrukningsvaror som kan användas i strid. Bryggda drycker (steg 5):
   * regen läker i början av de egna faserna, boost gäller resten av striden.
   */
  function usableItems(bu) {
    return bu.u.consumables.map((item, index) => {
      if (!item) return null;
      const def = ITEMS[item.id];
      const heal = def.heal != null;
      const oil = def.effect === 'weaponOil';
      const cure = def.effect === 'cure';
      const fate = !!def.fateRestore;
      const ok = (heal && bu.u.hp < maxHp(bu))
        || (fate && (bu.fate || 0) < fateChargesFor(bu.u))
        || (cure && !!bu.poison)
        || (oil && !!bu.u.equipment.weapon && !bu.buffs.mt)
        || (!!def.regen && !(bu.buffs.regen?.turns > 0))
        // en dryck går att dricka om den höjer något värde (Barkdryck +2 DEF → Järnbark +3 DEF går)
        || (!!def.boost && Object.entries(def.boost).some(([k, v]) => v > (bu.buffs[k] || 0)));
      return { index, item, def, ok: !!ok, usable: heal || oil || cure || fate || !!def.regen || !!def.boost };
    }).filter(Boolean);
  }

  /**
   * Aktiva bonusar från drycker och vapenolja på en enhet, för korten och
   * skärmläsaren: [{ key, n, turns? }]. key = power, avoid, def, res, mt, regen
   * och nackdelarna (avoidDown …).
   */
  function buffList(bu) {
    const f = bu.buffs || {};
    const out = [];
    for (const key of ['power', 'def', 'res', 'avoid', 'mt']) if (f[key] > 0) out.push({ key, n: f[key] });
    if (f.regen?.turns > 0) out.push({ key: 'regen', n: f.regen.amount, turns: f.regen.turns });
    for (const [k, n] of Object.entries(f.malus || {})) if (n > 0) out.push({ key: `${k}Down`, n });
    return out;
  }

  function useItem(b, bu, index) {
    const events = [];
    const entry = usableItems(bu).find((e) => e.index === index);
    if (!entry || !entry.ok || bu.acted) return events;
    const { item, def } = entry;
    const mult = effectsOf(bu).reduce((m, e) => (e.potionHealMultiplier ? m * e.potionHealMultiplier : m), 1);
    let healed = false;
    if (def.heal != null) {
      const want = def.heal === 'full' ? maxHp(bu) : Math.floor(def.heal * mult);
      const amount = Math.min(maxHp(bu) - bu.u.hp, want);
      if (amount > 0) {
        bu.u.hp += amount;
        healed = true;
        events.push({ type: 'heal', bid: bu.bid, amount, hp: bu.u.hp, source: 'item', item: item.id });
      }
    }
    let effect = false;
    if (def.effect === 'weaponOil') { bu.buffs.mt = def.mt; effect = true; }
    // motgift: giftet går ur kroppen (hydran i Mirewood Deep)
    if (def.effect === 'cure' && bu.poison) { delete bu.poison; effect = true; events.push({ type: 'cured', bid: bu.bid }); }
    // Mirellas Mirakelbrygd gäller alla läkedrycker, även läkning över tid (designbeslut 3.4)
    if (def.regen) { bu.buffs.regen = { amount: Math.floor(def.regen.amount * mult), turns: def.regen.turns }; effect = true; }
    if (def.boost) {
      for (const [k, v] of Object.entries(def.boost)) bu.buffs[k] = Math.max(bu.buffs[k] || 0, v);
      effect = true;
    }
    // nackdelar (Stenhud −10 Avoid) hålls för sig, så att en bonus inte tar bort dem
    if (def.malus) {
      bu.buffs.malus ||= {};
      for (const [k, v] of Object.entries(def.malus)) bu.buffs.malus[k] = Math.max(bu.buffs.malus[k] || 0, v);
    }
    // Ödesdryck: laddar Ödets Tärning igen, aldrig över laddningarna vid start
    if (def.fateRestore) {
      const gain = Math.min(def.fateRestore, fateChargesFor(bu.u) - (bu.fate || 0));
      if (gain > 0) { bu.fate = (bu.fate || 0) + gain; effect = true; events.push({ type: 'fateGain', bid: bu.bid, amount: gain, fate: bu.fate }); }
    }
    if (effect || !healed) events.push({ type: 'item', bid: bu.bid, item: item.id });
    item.qty = (item.qty || 1) - 1;
    if (item.qty <= 0) bu.u.consumables[index] = null;
    bu.acted = true;
    bu.moved = true;
    recordStats(b, bu, `i:${item.id}`, events);
    return events;
  }

  /** Ge en förbrukningsvara till en granne (Trade). Avslutar inte turen. */
  function tradeItem(b, from, to, index) {
    if (!tradePartners(b, from).includes(to)) return false;
    const item = from.u.consumables[index];
    if (!item) return false;
    const stack = ITEMS[item.id].stack ? to.u.consumables.find((c) => c && c.id === item.id) : null;
    if (stack) stack.qty = Math.min(ITEMS[item.id].stack, (stack.qty || 1) + (item.qty || 1));
    else {
      const free = to.u.consumables.indexOf(null);
      if (free < 0) return false;
      to.u.consumables[free] = item;
    }
    from.u.consumables[index] = null;
    from.traded = true;
    gainSupport(b, from, to);
    return true;
  }

  const chestAt = (b, x, y) => {
    const c = b.chests[keyOf(x, y)];
    return c && !c.opened ? c : null;
  };

  function openChest(b, bu) {
    const events = [];
    const c = chestAt(b, bu.x, bu.y);
    if (!c || bu.acted) return events;
    c.opened = true;
    const loot = { gold: c.gold || 0, item: c.item || null };
    if (bu.side === 'enemy') bu.loot = loot;
    else collectLoot(b, loot);
    events.push({ type: 'chest', bid: bu.bid, loot, side: bu.side });
    bu.acted = true;
    bu.moved = true;
    return events;
  }

  const onEdge = (b, bu) => bu.x === 0 || bu.y === 0 || bu.x === b.w - 1 || bu.y === b.h - 1;

  /** Eskorten (sidouppdrag) är framme när den står på kartans högerkant. */
  const atExit = (b, bu) => bu.x === b.w - 1;

  /** En tjuv med byte flyr från kartan via en kantruta, och eskorten går ut över högerkanten. */
  function escape(b, bu) {
    const events = [];
    if (bu.escort ? !atExit(b, bu) : (!onEdge(b, bu) || !bu.loot)) return events;
    bu.escaped = true;
    bu.acted = true;
    events.push({ type: 'escape', bid: bu.bid, loot: bu.loot, escort: !!bu.escort });
    checkEnd(b, events);
    return events;
  }

  function wait(b, bu) {
    bu.acted = true;
    bu.moved = true;
    return [];
  }

  /* ---------- Faser och turer ---------- */
  const NO_TILE = Object.freeze({});

  function beginPhase(b) {
    const events = [{ type: 'phase', phase: b.phase, turn: b.turn }];
    const side = b.phase;
    for (const bu of sideOf(b, side)) {
      bu.moved = false;
      bu.acted = false;
      bu.didMove = false;
      bu.movedTiles = 0;
      bu.traded = false;
      const max = maxHp(bu);
      // vid spelbordet finns inga rutor: ingen fortläkning, inga rutverkningar
      const t = b.table ? NO_TILE : terrainAt(b, bu.x, bu.y);
      const fx = b.table ? null : fxAt(b, bu.x, bu.y);
      let heal = 0;
      if (t.heal) heal += Math.max(1, Math.floor((max * t.heal) / 100));
      if (fx?.type === 'lit' && !isFoe({ side: fx.side }, bu)) heal += TILE_FX.lit.heal;
      if (!b.table && isWet(b, bu.x, bu.y)) heal += effectValue(bu, 'wetTileHeal');
      if (fx?.type === 'burning') {
        if (effectsOf(bu).some((e) => e.immuneTo === 'burning')) heal += effectValue(bu, 'healOnBurning');
        else applyDamage(b, bu, TILE_FX.burning.damage, events, { source: 'burning', lethal: false });
      }
      heal = Math.min(heal, max - bu.u.hp);
      if (heal > 0) {
        bu.u.hp += heal;
        events.push({ type: 'heal', bid: bu.bid, amount: heal, hp: bu.u.hp, source: t.heal ? 'fort' : 'tile' });
      }
      // bryggd dryck som läker över tid (Läkande dryck)
      if (bu.buffs.regen?.turns > 0) {
        bu.buffs.regen.turns -= 1;
        const regen = Math.min(bu.buffs.regen.amount, max - bu.u.hp);
        if (regen > 0) {
          bu.u.hp += regen;
          events.push({ type: 'heal', bid: bu.bid, amount: regen, hp: bu.u.hp, source: 'regen' });
        }
      }
      // lägrets måltid (tillbehöret daggbär) och Skogens vaggvisa
      const camp = bu.u.tempBonus;
      if (camp && (camp.regen || camp.regenPct)) {
        const amount = Math.min((camp.regen || 0) + Math.floor((maxHp(bu) * (camp.regenPct || 0)) / 100), maxHp(bu) - bu.u.hp);
        if (amount > 0) {
          bu.u.hp += amount;
          events.push({ type: 'heal', bid: bu.bid, amount, hp: bu.u.hp, source: 'camp' });
        }
      }
      // gift: skadar i början av den egna fasen (aldrig dödligt), tills det går ur kroppen
      if (bu.poison?.turns > 0) {
        applyDamage(b, bu, bu.poison.damage, events, { source: 'poison', lethal: false });
        bu.poison.turns -= 1;
        if (bu.poison.turns <= 0) delete bu.poison;
      }
      // regeneration (trollen) tills eld eller magi har träffat, och skillen Trollblod
      const regenPct = (abilityOf(bu, 'regen') && !bu.regenOff ? bu.ab.regen.pct : 0) + effectValue(bu, 'regenPct');
      if (regenPct && bu.u.hp < maxHp(bu)) {
        const amount = Math.min(maxHp(bu) - bu.u.hp, Math.max(1, Math.floor((maxHp(bu) * regenPct) / 100)));
        bu.u.hp += amount;
        events.push({ type: 'heal', bid: bu.bid, amount, hp: bu.u.hp, source: 'ability' });
      }
      if (bu.stun) {
        bu.stun = 0;
        bu.moved = true;
        bu.acted = true;
        events.push({ type: 'stunned', bid: bu.bid });
      } else if (bu.dropped) {
        bu.dropped = false;
        bu.moved = true;
        bu.acted = true;
        events.push({ type: 'pickup', bid: bu.bid });
      }
    }
    // Gentle Breeze m.fl.: helar grannar i början av fasen
    for (const bu of sideOf(b, side)) {
      for (const e of effectsOf(bu)) {
        if (!e.healAdjacent) continue;
        for (const t of units(b)) {
          if (t === bu || isFoe(t, bu) || dist(t, bu) !== 1) continue;
          const amount = Math.min(e.healAdjacent, maxHp(t) - t.u.hp);
          if (amount > 0) {
            t.u.hp += amount;
            events.push({ type: 'heal', bid: t.bid, amount, hp: t.u.hp, source: 'skill', from: bu.bid });
          }
        }
      }
    }
    // frammaning (lichen): var every:e tur kallar bossen fram hjälp intill sig
    for (const bu of sideOf(b, side)) {
      const sm = abilityOf(bu, 'summon');
      if (!sm || b.turn % sm.every !== 0) continue;
      const alive = b.units.filter((u) => u.summoned && onMap(u)).length;
      const n = Math.min(sm.count, SUMMON_MAX - alive);
      const spawned = [];
      for (let i = 0; i < n; i++) {
        const spot = freeSpotAround(b, bu);
        if (!spot) break;
        const s = addEnemy(b, { tpl: sm.tpl, level: Math.max(1, bu.u.level - sm.levelDrop), x: spot.x, y: spot.y, ai: 'aggressive', summoned: true });
        s.acted = true; // agerar först nästa fas
        s.moved = true;
        spawned.push(s.bid);
      }
      if (spawned.length) {
        events.push({ type: 'ability', bid: bu.bid, ability: 'summon', tiles: spawned.map((id) => { const s = byBid(b, id); return idxOf(b, s.x, s.y); }) });
        for (const id of spawned) events.push({ type: 'spawn', bid: id });
      }
    }
    // Storyhändelser och förstärkningar
    const def = defOf(b);
    (def.triggers || []).forEach((tr, i) => {
      if (b.triggered.includes(i) || tr.turn !== b.turn || tr.side !== side) return;
      b.triggered.push(i);
      if (tr.scene) events.push({ type: 'scene', id: tr.scene });
      for (const s of tr.spawn || []) {
        if (unitAt(b, s.x, s.y)) continue;
        const bu = addEnemy(b, s);
        events.push({ type: 'spawn', bid: bu.bid });
      }
      // allierade som ansluter mitt i striden (t.ex. Rowan i Prolog I)
      for (const a of tr.allies || []) {
        const spot = freeSpotNear(b, a.x, a.y);
        if (!spot) continue;
        const bu = addHero(b, allyUnit(b, a), 'ally', spot.x, spot.y, { ai: a.ai || 'aggressive' });
        events.push({ type: 'join', bid: bu.bid });
      }
    });
    checkEnd(b, events);
    return events;
  }

  /** Högst så många framkallade fiender på kartan samtidigt. */
  const SUMMON_MAX = 4;

  /** En ledig ruta runt en enhet (även en jätte), inom två steg. */
  function freeSpotAround(b, bu) {
    const s = sizeOf(bu);
    for (let r = 1; r <= 2; r++) {
      for (let y = bu.y - r; y < bu.y + s + r; y++) {
        for (let x = bu.x - r; x < bu.x + s + r; x++) {
          if (!inBounds(b, x, y) || unitAt(b, x, y) || chestAt(b, x, y)) continue;
          if (!Number.isFinite(terrainAt(b, x, y).cost.infantry)) continue;
          return { x, y };
        }
      }
    }
    return null;
  }

  /** Närmaste lediga ruta (själva rutan eller en granne) som går att stå på. */
  function freeSpotNear(b, x, y) {
    const cands = [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (const [dx, dy] of cands) {
      const nx = x + dx;
      const ny = y + dy;
      if (!inBounds(b, nx, ny) || unitAt(b, nx, ny)) continue;
      if (!Number.isFinite(terrainAt(b, nx, ny).cost.infantry)) continue;
      return { x: nx, y: ny };
    }
    return null;
  }

  /**
   * Befria fångar som har en hjälte bredvid sig när spelarfasen tar slut.
   * De blir allierade (gröna) och agerar redan i den allierade fasen.
   */
  function releaseCaptives(b) {
    const events = [];
    const def = defOf(b);
    for (const c of b.units.filter((u) => u.side === 'captive' && onMap(u))) {
      if (!sideOf(b, 'player').some((p) => p.kind === 'hero' && dist(p, c) === 1)) continue;
      c.side = 'ally';
      events.push({ type: 'freed', bid: c.bid });
      const scene = (def.captives || []).find((x) => x.ref === c.ref)?.scene;
      if (scene) events.push({ type: 'scene', id: scene });
    }
    return events;
  }

  /** Gå till nästa fas: spelare → allierade (om några) → fiender → ny tur. */
  function nextPhase(b) {
    if (b.result) return [];
    if (b.phase === 'player') supportNeighbours(b);
    const freed = b.phase === 'player' ? releaseCaptives(b) : [];
    let i = PHASES.indexOf(b.phase);
    for (let n = 0; n < PHASES.length; n++) {
      i = (i + 1) % PHASES.length;
      if (i === 0) {
        b.turn += 1;
        for (const [k, fx] of Object.entries(b.fx)) {
          fx.turns -= 1;
          if (fx.turns <= 0) delete b.fx[k];
        }
      }
      if (PHASES[i] === 'player' || sideOf(b, PHASES[i]).length) break;
    }
    b.phase = PHASES[i];
    return [...freed, ...beginPhase(b)];
  }

  /** Enheter i aktuell fas som ännu inte agerat. */
  const readyUnits = (b, side = b.phase) => sideOf(b, side).filter((u) => !u.acted);

  /* ---------- Seger och förlust ---------- */
  function checkEnd(b, events = []) {
    if (b.result) return b.result;
    const def = defOf(b);
    const fallenProtected = (def.protect || []).find((ref) => b.units.some((u) => u.kind === 'hero' && u.ref === ref && !u.alive));
    let result = null;
    const escort = b.units.find((u) => u.escort);
    if (fallenProtected) result = { type: 'defeat', reason: 'protect', ref: fallenProtected };
    else if (!sideOf(b, 'player').length && b.phase !== 'prep') result = { type: 'defeat', reason: 'wiped' };
    else if (escort && !escort.alive) result = { type: 'defeat', reason: 'escort' };
    else if (def.objective.type === 'boss' && b.units.some((u) => u.boss && !u.alive)) result = { type: 'victory', reason: 'boss' };
    else if (escort?.escaped) result = { type: 'victory', reason: 'escort' };
    // Överlev: när turen efter den sista börjar har truppen hållit ut
    else if (def.objective.type === 'survive' && b.phase === 'player' && b.turn > def.objective.turns) result = { type: 'victory', reason: 'survive' };
    else if (def.objective.type !== 'escort' && !sideOf(b, 'enemy').length) result = { type: 'victory', reason: 'rout' };
    if (result) {
      b.result = result;
      b.phase = result.type;
      events.push({ type: 'end', result });
    }
    return result;
  }

  /**
   * Skriv tillbaka resultatet till spelstatus efter seger: hjältarnas XP och
   * utrustning, fallna (Classic: borta för alltid), belöningar, rekryter och story.
   * Returnerar en sammanfattning för segerskärmen.
   */
  function applyVictory(game, b) {
    const def = defOf(b);
    const summary = { gold: 0, items: [], recruits: [], fallen: [], returned: [], xp: [] };
    const heroes = b.units.filter((u) => u.side === 'player' && u.kind === 'hero');
    const avgLevel = heroes.length ? heroes.reduce((s, bu) => s + bu.u.level, 0) / heroes.length : 1;
    for (const bu of heroes) {
      const u = bu.u;
      // arenan (steg 10) slåss tills någon ger upp: ingen dör där, inte ens i Classic
      if (!bu.alive && game.mode === 'classic' && !def.nonLethal) {
        delete game.roster[bu.ref];
        game.party = game.party.filter((id) => id !== bu.ref);
        game.fallen.push({ id: bu.ref, battle: b.id, day: game.day });
        summary.fallen.push(bu.ref);
        continue;
      }
      if (!bu.alive) summary.returned.push(bu.ref);
      // XP:n från striden betalas ut nu (bonusen är redan med i xpEarned), plus
      // XP för att delta till den som står kvar vid segern (med föremålens bonus),
      // mer för den som ligger under snittet i striden
      const before = { level: u.level, xp: u.xp, paragon: u.paragon || 0, paragonXp: u.paragonXp || 0, paragonOpen: G.paragonOpen(u) };
      const join = bu.alive && G.canGainXp(u) ? G.xpReward(u, joinXp(u, avgLevel)) : 0;
      const earned = (bu.xpEarned || 0) + join;
      const res = earned > 0 ? G.gainXp(u, earned, () => rand(b), { bonus: false }) : { gained: 0, levels: [], capped: G.isLevelCapped(u) };
      summary.xp.push({ id: bu.ref, before, gained: res.gained, join, levels: res.levels, after: { level: u.level, xp: u.xp, paragon: u.paragon || 0, paragonXp: u.paragonXp || 0 }, capped: res.capped, paragon: res.paragon || [] });
      delete u.tempBonus; // tavernans förstärkningar gällde bara striden
      // skadorna följer med (designbeslut 3.10). Prologen börjar varje strid med full HP,
      // och den som föll i Casual kommer tillbaka med en fjärdedel
      const full = G.getStats(u).hp;
      if (def.chapter === 'prologue') u.hp = full;
      else if (!bu.alive) u.hp = Math.max(1, Math.ceil((full * D.CAMP.RECOVERY.fallenPct) / 100));
      else u.hp = Math.max(1, Math.min(u.hp, full));
      u.alive = true;
      game.roster[bu.ref] = u;
    }
    // förstärkningarna: dryck och måltid är förbrukade, en visa räknar ned (3 strider)
    if (b.partyBuffs?.length) game.buffs = consumeBuffs(game.buffs || [], b.partyBuffs);
    const gold = (def.rewards?.gold || 0) + b.rewards.gold;
    summary.gold = gold;
    // i en dungeon hamnar bytet i dungeonens byte (det tappas om truppen flyr, js/dungeon.js)
    const bank = def.kind === 'dungeon' && game.dungeon ? game.dungeon.loot : null;
    if (bank) {
      bank.gold += gold;
      for (const id of [...(def.rewards?.items || []), ...b.rewards.items]) { bank.items.push(id); summary.items.push(id); }
      summary.banked = true;
    } else {
      game.gold = Math.min(9999999, game.gold + gold);
      for (const id of [...(def.rewards?.items || []), ...b.rewards.items]) {
        if (G.convoyAdd(game, G.makeItem(game, id))) summary.items.push(id);
      }
    }
    for (const id of def.rewards?.recruit || []) {
      if (!G.hasMet(game, id)) { G.recruit(game, id); summary.recruits.push(id); }
    }
    if (def.chapter === 'prologue' && (game.flags.prologueStep ?? 0) === def.step) game.flags.prologueStep = def.step + 1;
    // huvudstoryn (js/story.js) och sidouppdragen (js/bounty.js)
    if (def.kind === 'story') summary.story = FOE.story?.afterVictory(game, b.id) || null;
    if (def.kind === 'bounty') summary.bounty = FOE.bounty?.afterVictory(game, def) || null;
    // arenan i Sunscorch (steg 10, js/services.js)
    if (def.kind === 'arena') summary.arena = FOE.services?.afterArena(game, def) || null;
    // Support Lite och lägret: poängen från striden, reservens träning och ärenden (js/camp.js)
    summary.camp = FOE.camp ? FOE.camp.afterBattle(game, b, summary) : null;
    // bakhåll på världskartan: truppen tar sig fram till resmålet (js/world.js)
    if (def.kind === 'ambush') FOE.world?.arrive(game);
    // dungeonen: rummet är klarat, bossen ger sin belöning (js/dungeon.js)
    if (def.kind === 'dungeon') summary.dungeon = FOE.dungeon?.afterBattle(game, def, heroes.map((bu) => bu.ref).filter((id) => game.roster[id])) || null;
    game.stats.battles += 1;
    game.stats.victories += 1;
    // bestiariet: de fällda fienderna räknas (js/chronicle.js)
    FOE.chronicle?.afterBattle(b);
    G.advanceTime(game);
    game.battle = null;
    return summary;
  }

  /** Förlust: inget från striden sparas (hjältarna i striden var kopior). */
  function applyDefeat(game) {
    game.stats.battles += 1;
    game.battle = null;
  }

  FOE.battle = {
    ATTACKS, FOLLOW_UP_SPEED, FATE_CRIT, XP,
    defOf, createBattle, deployable, setDeployed, swapStart, refreshDeployed, startBattle, startTiles, isStart, deployed,
    rand, trueHitChance, idxOf, posOf, inBounds, dist, sizeOf, at, cellsOf, tileId, terrainAt, fxAt, isWet, units, unitAt, byBid, isFoe, sideOf,
    statsOf, maxHp, weaponOf, derivedOf, moveTypeOf, classMoveOf, abilityOf, effectsOf, movePoints, reachable, pathTo, moveUnit, undoMove,
    attackRange, staffRange, inRange, tilesInRange, attackTargets, healTargets, tradePartners, attackChoices,
    AI_RULES, postOf, leashOf, bossStops, rouse, threatOf, threatMap, dangerZone, terrainBonus, triangleOf, forecast, fateCritMin, fatePool, supportPartners, supportBonus,
    resolveAttack, resolveHeal, staffKind, rescueSpot, warpTiles, warpReach, usableItems, useItem, buffList, tradeItem, chestAt, openChest, onEdge, escape, wait,
    beginPhase, nextPhase, readyUnits, checkEnd, applyVictory, applyDefeat,
    /**
     * Motorns byggstenar för spelbordet (Table Mode, js/tableBattle.js): samma
     * skadeberäkning, XP, slitage, gift och förmågor som på rutnätet.
     */
    core: {
      recordStats, attackMove,
      strikeCalc, applyDamage, kill, grantXp, wearWeapon, killXp, hitXp, onHit, spendFate,
      followUpNeed, effectValue, hasEffect, itemEffect, gainSupport, supportNeighbours, collectLoot,
      rollD20, onMap, XP, WEAPON_EXP,
    },
  };
})(window.FOE = window.FOE || {});
