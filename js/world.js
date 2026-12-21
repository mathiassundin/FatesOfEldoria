/**
 * world.js – Världskartans regler (steg 4): resor, resetärning, dag/natt,
 * väder, händelser med DC-slag, fynd och slumpade bakhåll.
 * Ingen DOM här; skärmen står i js/worldScreen.js.
 *
 * En resa går etapp för etapp längs ROUTES (data/world.js). Varje etapp:
 *   1. game.world.travel = { from, to } (sparas, så att ett bakhåll kan laddas)
 *   2. resetärningen slås (GDD 4.2): 1–4 bakhåll, 5–10 händelse, 11–16 lugn
 *      resa, 17–20 lyckokast. På natten −2 (tillägget §7: natten är farligare).
 *   3. tiden går ett steg och vädret slås för målets region, utom när
 *      lyckokastet är en genväg
 *   4. utfallet spelas upp, och truppen kommer fram (arrive) eller vänder (retreat)
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const G = FOE.game;
  const { rollDie, travelOutcome } = FOE.dice;
  const { REGIONS, NODES, ROUTES } = D.WORLD;

  const NIGHT_PENALTY = 2;
  const CALM_XP = 5;
  const RETREAT_LOSS = { pct: 10, max: 200 }; // guld som tappas när truppen flyr från ett bakhåll

  /* ---------- Grafen ---------- */
  const LINKS = new Map(Object.keys(NODES).map((id) => [id, []]));
  for (const [a, b] of ROUTES) {
    LINKS.get(a).push(b);
    LINKS.get(b).push(a);
  }
  const neighborsOf = (id) => LINKS.get(id) || [];
  const isNeighbor = (a, b) => neighborsOf(a).includes(b);
  const regionOf = (id) => REGIONS[NODES[id].region];
  const biomeOf = (id) => NODES[id].biome || regionOf(id).biome;

  /**
   * Kortaste vägen (antal etapper) från → till, utan startnoden. null om ingen finns.
   * allow(id) = platser vägen får gå genom (regionerna som storyn har öppnat, js/story.js).
   */
  function pathTo(from, to, allow = null) {
    if (from === to) return [];
    const prev = new Map([[from, null]]);
    const queue = [from];
    while (queue.length) {
      const cur = queue.shift();
      for (const n of neighborsOf(cur)) {
        if (prev.has(n) || (allow && !allow(n))) continue;
        prev.set(n, cur);
        if (n === to) {
          const path = [];
          for (let p = to; p !== from; p = prev.get(p)) path.unshift(p);
          return path;
        }
        queue.push(n);
      }
    }
    return null;
  }

  /* ---------- Truppen ---------- */
  const activeHeroes = (game) => game.party.map((id) => game.roster[id]).filter((u) => u && u.alive !== false);

  function partyLevel(game) {
    const heroes = activeHeroes(game);
    if (!heroes.length) return 1;
    return Math.max(1, Math.round(heroes.reduce((s, u) => s + u.level, 0) / heroes.length));
  }

  /** Rekommenderad nivå för vägarna i en region (truppens snitt jämförs med den). */
  const regionLevel = (regionId) => 1 + REGIONS[regionId].level * 2;

  /**
   * Bonusen på ett DC-slag: den hjälte i aktiva truppen som har bäst värde.
   * Bonus = stat / 3 (högst +5) plus klassbonus (t.ex. tjuvar +3 på att smyga,
   * konceptbild 17: "Tjuv Pip får +3").
   */
  function checkBonus(game, check) {
    let best = { bonus: 0, hero: null, classBonus: 0 };
    for (const u of activeHeroes(game)) {
      const stat = G.getStats(u)[check.stat] || 0;
      const classBonus = check.classes?.includes(u.classId) ? check.classBonus || 0 : 0;
      const bonus = Math.min(5, Math.floor(stat / 3)) + classBonus;
      if (!best.hero || bonus > best.bonus) best = { bonus, hero: u.id, classBonus };
    }
    return best;
  }

  /** Hjälte som klarar kontrollen utan slag (t.ex. en helare med stav vid en skadad äventyrare). */
  function autoHero(game, check) {
    if (!check.auto) return null;
    return activeHeroes(game).find((u) => D.CLASSES[u.classId].weapons.includes(check.auto))?.id || null;
  }

  /** DC-slag: D20 + bonus mot svårighetsgraden. Naturlig 20 lyckas alltid, naturlig 1 misslyckas. */
  function rollCheck(game, check, roll = rollDie(20)) {
    const auto = autoHero(game, check);
    if (auto) return { auto: true, hero: auto, success: true, dc: check.dc };
    const { bonus, hero, classBonus } = checkBonus(game, check);
    const total = roll + bonus;
    const success = roll === 20 || (roll !== 1 && total >= check.dc);
    return { roll, bonus, classBonus, total, dc: check.dc, hero, success, nat: roll === 20 ? 'crit' : roll === 1 ? 'fumble' : null };
  }

  /* ---------- Tid och väder ---------- */
  function pickWeighted(weights, rng) {
    const entries = Object.entries(weights).filter(([, w]) => w > 0);
    let r = rng() * entries.reduce((s, [, w]) => s + w, 0);
    for (const [k, w] of entries) {
      r -= w;
      if (r < 0) return k;
    }
    return entries[entries.length - 1][0];
  }

  /** Vädret där truppen kommer fram. Snöstorm bara på snöiga platser i bergen. */
  function rollWeather(game, nodeId, rng = Math.random) {
    const weights = { ...regionOf(nodeId).weather };
    if (biomeOf(nodeId) !== 'snow') delete weights.snow;
    game.currentWeather = pickWeighted(weights, rng);
    return game.currentWeather;
  }

  /** Ett tidssteg (resa, vila) och nytt väder. Returnerar { newDay }. */
  function passTime(game, nodeId, rng = Math.random) {
    const day = game.day;
    G.advanceTime(game);
    rollWeather(game, nodeId, rng);
    return { newDay: game.day !== day, time: game.timeOfDay, weather: game.currentWeather };
  }

  /* ---------- Resetärningen ---------- */
  function travelRoll(game, roll = rollDie(20)) {
    const night = game.timeOfDay === 'night' ? -NIGHT_PENALTY : 0;
    // resproviant från kajen i Alderford (steg 10, js/services.js): +1 de närmaste etapperna
    const food = FOE.services?.provisionBonus(game) || 0;
    const mod = night + food;
    // en naturlig 20 eller 1 står sig alltid
    const total = roll === 20 || roll === 1 ? roll : Math.max(1, Math.min(20, roll + mod));
    return { roll, mod, night, food, total, outcome: travelOutcome(total) };
  }

  /* ---------- Etapper ---------- */
  /**
   * Starta en etapp till en granne: slå tärningen och låt tiden gå.
   * Returnerar { from, to, roll, lucky, time } – utfallet spelas upp av skärmen.
   */
  function beginHop(game, to, { roll, rng = Math.random } = {}) {
    const from = game.location;
    if (!isNeighbor(from, to)) throw new Error(`Ingen väg ${from} → ${to}`);
    game.world.travel = { from, to };
    const r = travelRoll(game, roll);
    FOE.services?.useProvisions(game);
    const lucky = r.outcome === 'lucky' ? (r.roll === 20 ? 'jackpot' : ['chest', 'materials', 'shortcut'][Math.floor(rng() * 3)]) : null;
    const shortcut = lucky === 'shortcut' || lucky === 'jackpot';
    const time = shortcut ? null : passTime(game, to, rng);
    return { from, to, roll: r, lucky, time };
  }

  /** Truppen är framme (efter en lugn resa, en händelse eller ett vunnet bakhåll). */
  function arrive(game) {
    const tr = game.world?.travel;
    if (!tr) return null;
    game.location = tr.to;
    if (!game.world.visited.includes(tr.to)) game.world.visited.push(tr.to);
    game.world.travel = null;
    return tr.to;
  }

  /**
   * Truppen vänder tillbaka. Efter ett förlorat bakhåll tappas lite guld i flykten
   * (penalty). En avbruten etapp (t.ex. omladdning mitt i en händelse) kostar inget.
   */
  function retreat(game, { penalty = false } = {}) {
    const tr = game.world?.travel;
    if (!tr) return { lost: 0 };
    game.location = tr.from;
    game.world.travel = null;
    const lost = penalty ? Math.min(RETREAT_LOSS.max, Math.floor((game.gold * RETREAT_LOSS.pct) / 100)) : 0;
    game.gold -= lost;
    return { lost, to: tr.from };
  }

  /** Vila vid lägerelden: ett tidssteg, och truppen läker lite (CAMP.RECOVERY). */
  function rest(game) {
    const time = passTime(game, game.location);
    return { ...time, healed: G.restHeal(game), hurt: G.hurtHeroes(game).length };
  }

  /* ---------- Belöningar ---------- */
  function grantXp(game, amount) {
    return activeHeroes(game).map((u) => {
      const res = G.gainXp(u, amount, Math.random, { scale: true }); // amount i XP-enheter (battle.js)
      return { id: u.id, gained: res.gained, levels: res.levels.map((l) => l.level) };
    });
  }

  function grantItems(game, ids) {
    const got = [];
    for (const id of ids) if (G.convoyAdd(game, G.makeItem(game, id))) got.push(id);
    return got;
  }

  const between = (rng, [lo, hi]) => lo + Math.floor(rng() * (hi - lo + 1));

  /** Material som hittas längs vägen i varje region: örter, bär, kött och fisk (steg 6), malm och kol. */
  const FIND_MATERIALS = Object.freeze({
    green: { herbs: 3, heartberry: 2, fowl: 1 },
    elder: { herbs: 4, dewberry: 2, trout: 1 },
    peaks: { iron_ore: 2, venison: 1 },
    ashen: { glowing_coal: 2, emberberry: 1 },
  });

  const LUCKY_GEM = Object.freeze({ chance: 0.5, gems: Object.freeze(['ruby', 'sapphire', 'emerald']) });

  /** Lyckokastet: kista, material eller en genväg (som redan sparat tiden i beginHop). */
  function applyLucky(game, kind, nodeId, rng = Math.random) {
    const out = { kind, gold: 0, items: [], materials: {} };
    if (kind === 'chest' || kind === 'jackpot') {
      out.gold = between(rng, kind === 'jackpot' ? [100, 200] : [50, 120]);
      game.gold = Math.min(9999999, game.gold + out.gold);
      if (kind === 'jackpot' || rng() < 0.4) out.items = grantItems(game, [kind === 'jackpot' ? 'hi_potion' : 'potion']);
      // en naturlig 20 kan gömma en ädelsten (0.12): rubin, safir eller smaragd
      if (kind === 'jackpot' && rng() < LUCKY_GEM.chance) {
        const gem = LUCKY_GEM.gems[Math.floor(rng() * LUCKY_GEM.gems.length)];
        G.addMaterial(game, gem, 1);
        out.materials[gem] = 1;
      }
    }
    if (kind === 'materials') {
      for (const [id, qty] of Object.entries(FIND_MATERIALS[NODES[nodeId].region])) {
        G.addMaterial(game, id, qty);
        out.materials[id] = qty;
      }
    }
    return out;
  }

  function calmXp(game) {
    return grantXp(game, CALM_XP);
  }

  /* ---------- Händelser (5–10) och bakhåll (1–4) ----------
   * Varje val kan ha:
   *   check    DC-slag { dc, stat, classes?, classBonus?, auto? } (auto = vapentyp som klarar det direkt)
   *   cost     guld som betalas (knappen är spärrad om guldet inte räcker)
   *   needs    föremål som ges bort (måste finnas i förrådet)
   *   success / fail   { gold: [min, max], items: [...], xp, time, battle: { loot?, surprise? }, recruit? }
   *   (utan check gäller success)
   * Texterna står i locales → world.events.<id>.
   */
  const EVENTS = Object.freeze({
    wagon: {
      choices: [
        { id: 'help', check: { dc: 12, stat: 'str' }, success: { gold: [40, 80], xp: 10 }, fail: { time: 1 } },
        { id: 'leave' },
      ],
    },
    merchant: {
      choices: [
        { id: 'buy', cost: 60, success: { items: ['potion'] } },
        { id: 'haggle', cost: 20, check: { dc: 13, stat: 'lck' }, success: { items: ['potion'] }, fail: { refund: true } },
        { id: 'leave' },
      ],
    },
    wounded: {
      choices: [
        { id: 'heal', check: { dc: 12, stat: 'mag', auto: 'staff' }, success: { gold: [30, 60], xp: 15 }, fail: {} },
        { id: 'potion', needs: 'potion', success: { gold: [60, 100], xp: 10 } },
        { id: 'leave' },
      ],
    },
    shrine: {
      choices: [
        { id: 'pray', check: { dc: 10, stat: 'res' }, success: { xp: 20 }, fail: {} },
        { id: 'offer', cost: 30, success: { xp: 25 } },
        { id: 'leave' },
      ],
    },
    flood: {
      choices: [
        { id: 'wade', check: { dc: 11, stat: 'spd' }, success: {}, fail: { time: 1 } },
        { id: 'detour', success: { time: 1 } },
      ],
    },
    night_trader: {
      night: true,
      choices: [
        { id: 'buy', cost: 120, success: { items: ['hi_potion'] } },
        { id: 'leave' },
      ],
    },
    // Stjärnfall (0.11): en hemlig händelse på natten när storyn är klar – Nyx ansluter
    starfall: {
      night: true,
      choices: [
        { id: 'follow', success: { recruit: 'nyx' } },
        { id: 'leave' },
      ],
    },
    // Bakhållet (konceptbild 17): slåss för extra byte, förhandla (DC 12) eller smyg förbi (DC 15, tjuvar +3)
    ambush: {
      ambush: true,
      choices: [
        { id: 'fight', success: { battle: { loot: true } } },
        { id: 'talk', check: { dc: 12, stat: 'lck' }, success: {}, fail: { battle: { surprise: true } } },
        { id: 'sneak', check: { dc: 15, stat: 'spd', classes: ['thief', 'assassin'], classBonus: 3 }, success: {}, fail: { battle: { surprise: true } } },
      ],
    },
  });

  /** Slumpa en händelse för en etapp (natt-handlaren bara på natten, översvämning oftare i regn). */
  function pickEvent(game, rng = Math.random) {
    const night = game.timeOfDay === 'night';
    const starfall = night && FOE.story?.isDone(game) && !G.hasMet(game, EVENTS.starfall.choices[0].success.recruit);
    const weights = { wagon: 3, merchant: 3, wounded: 3, shrine: 2, flood: game.currentWeather === 'rain' ? 4 : 1, night_trader: night ? 4 : 0, starfall: starfall ? 4 : 0 };
    return pickWeighted(weights, rng);
  }

  /** Kan valet göras nu? Returnerar null eller skälet ('gold' | 'item'). */
  function choiceBlocked(game, choice) {
    if (choice.cost && game.gold < choice.cost) return 'gold';
    if (choice.needs && !game.convoy.some((c) => c.id === choice.needs)) return 'item';
    return null;
  }

  function takeItem(game, id) {
    const stack = game.convoy.find((c) => c.id === id);
    if (!stack) return false;
    if (D.ITEMS[id].stack && stack.qty > 1) stack.qty -= 1;
    else G.convoyTake(game, stack.uid);
    return true;
  }

  /**
   * Gör ett val i en händelse. Returnerar vad som hände:
   *   { success, check?, gold (+/−), items, xp, time: [passTime-resultat], battle? }
   * Ett bakhåll (battle) startas av skärmen med makeAmbush.
   */
  function resolveChoice(game, eventId, choiceId, { roll, rng = Math.random } = {}) {
    const choice = EVENTS[eventId].choices.find((c) => c.id === choiceId);
    if (!choice) throw new Error(`Okänt val ${eventId}.${choiceId}`);
    const blocked = choiceBlocked(game, choice);
    if (blocked) return { blocked };
    const out = { success: true, gold: 0, items: [], xp: [], time: [], battle: null, check: null };
    if (choice.cost) {
      game.gold -= choice.cost;
      out.gold -= choice.cost;
    }
    if (choice.needs) takeItem(game, choice.needs);
    if (choice.check) {
      out.check = rollCheck(game, choice.check, roll);
      out.success = out.check.success;
    }
    const fx = (out.success ? choice.success : choice.fail) || {};
    if (fx.refund && choice.cost) {
      game.gold += choice.cost;
      out.gold += choice.cost;
    }
    if (fx.gold) {
      const g = between(rng, fx.gold);
      game.gold = Math.min(9999999, game.gold + g);
      out.gold += g;
    }
    if (fx.items) out.items = grantItems(game, fx.items);
    if (fx.xp) out.xp = grantXp(game, fx.xp);
    for (let i = 0; i < (fx.time || 0); i++) out.time.push(passTime(game, game.world.travel?.to || game.location, rng));
    if (fx.battle) out.battle = { ...fx.battle };
    if (fx.recruit && !G.hasMet(game, fx.recruit)) { G.recruit(game, fx.recruit); out.recruit = fx.recruit; }
    out.outcome = choice.check ? (out.success ? 'success' : 'fail') : 'done';
    return out;
  }

  /* ---------- Bakhåll: en slumpad terrängkarta (GDD 4.2) ---------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Bygg en bakhållsstrid för etappen. Kartan är 12 × 8 rutor: en väg från
   * vänster till höger, skogsdungar, lite berg vid kanterna och ruiner. Truppen
   * står vid vägen till vänster, fienderna till höger.
   *   loot      spelaren valde att slåss: en kista mitt på kartan och mer guld
   *   surprise  ett misslyckat slag: fienderna står närmare och är en fler
   * Fienderna följer truppens snittnivå plus regionens påslag.
   */
  function makeAmbush(game, { loot = false, surprise = false, seed = rollDie(2147483646) } = {}) {
    const tr = game.world.travel;
    const nodeId = tr ? tr.to : game.location;
    const regionId = NODES[nodeId].region;
    const region = REGIONS[regionId];
    const rng = mulberry32(seed);
    const W = 12;
    const H = 8;
    const grid = Array.from({ length: H }, () => Array(W).fill('.'));
    const set = (x, y, ch) => { if (x >= 0 && y >= 0 && x < W && y < H) grid[y][x] = ch; };
    const pick = (list) => list[Math.floor(rng() * list.length)];

    // vägen slingrar sig fram mellan rad 2 och 5
    let ry = 3 + Math.floor(rng() * 2);
    const roadRows = [];
    for (let x = 0; x < W; x++) {
      set(x, ry, ',');
      roadRows.push(ry);
      if (x > 1 && x < W - 2 && rng() < 0.3) {
        const ny = Math.max(2, Math.min(H - 3, ry + (rng() < 0.5 ? -1 : 1)));
        if (ny !== ry) { set(x, ny, ','); ry = ny; }
      }
    }
    const startRow = roadRows[0];
    // skogsdungar
    const groves = 4 + Math.floor(rng() * 3);
    for (let i = 0; i < groves; i++) {
      const cx = 2 + Math.floor(rng() * (W - 3));
      const cy = Math.floor(rng() * H);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (grid[cy + dy]?.[cx + dx] === '.' && rng() < (dx || dy ? 0.45 : 0.9)) set(cx + dx, cy + dy, 'T');
      }
    }
    // berg längs över- eller underkanten (aldrig mitt i, så att ryttare alltid kommer fram)
    for (let i = 0; i < 3; i++) {
      const x = 3 + Math.floor(rng() * (W - 5));
      const y = rng() < 0.5 ? 0 : H - 1;
      if (grid[y][x] === '.' || grid[y][x] === 'T') set(x, y, '^');
    }
    // ruiner och, i regn, vattenpölar
    for (let i = 0; i < 1 + Math.floor(rng() * 2); i++) {
      const x = 4 + Math.floor(rng() * 5);
      const y = Math.floor(rng() * H);
      if (grid[y][x] === '.') set(x, y, 'r');
    }
    if (game.currentWeather === 'rain') {
      for (let i = 0; i < 3; i++) {
        const x = 2 + Math.floor(rng() * (W - 4));
        const y = Math.floor(rng() * H);
        if (grid[y][x] === '.') set(x, y, 'o');
      }
    }

    // truppens startrutor: två kolumner vid vägen till vänster
    const starts = [];
    for (const dy of [0, -1, 1, -2, 2]) {
      for (const x of [0, 1]) {
        const y = startRow + dy;
        if (y < 0 || y >= H || starts.length >= 6) continue;
        if (grid[y][x] !== ',') set(x, y, '.');
        starts.push([x, y]);
      }
    }

    // kistan (spelaren valde att slåss)
    const chests = {};
    if (loot) {
      const spots = [];
      for (let y = 0; y < H; y++) for (let x = 5; x <= 8; x++) if (grid[y][x] === '.') spots.push([x, y]);
      if (spots.length) {
        const [x, y] = pick(spots);
        set(x, y, 'C');
        chests[`${x},${y}`] = rng() < 0.5 ? { gold: between(rng, [60, 120]) } : { item: rng() < 0.7 ? 'potion' : 'antidote' };
      }
    }

    // fienderna
    const heroes = activeHeroes(game);
    const hasAldric = heroes.some((u) => u.id === 'aldric');
    const count = Math.max(2, Math.min(7, heroes.length + 1 + (surprise ? 1 : 0)));
    const base = partyLevel(game) + region.level;
    const [x0, x1] = surprise ? [5, 8] : [W - 3, W - 1];
    const cells = [];
    for (let y = 0; y < H; y++) for (let x = x0; x <= x1; x++) if ('.,Tr'.includes(grid[y][x])) cells.push([x, y]);
    const enemies = [];
    for (let i = 0; i < count && cells.length; i++) {
      const [x, y] = cells.splice(Math.floor(rng() * cells.length), 1)[0];
      let tpl = i === 0 ? region.enemies[0] : pick(region.enemies);
      if (tpl === 'cutpurse' && !Object.keys(chests).length) tpl = 'bandit';
      const level = Math.max(D.ENEMIES[tpl].level, base - (rng() < 0.5 ? 1 : 0));
      const guard = !surprise && i > 0 && rng() < 0.25;
      enemies.push({ tpl, level, x, y, ai: tpl === 'cutpurse' ? 'thief' : guard ? 'guard' : 'aggressive', ...(guard ? { wake: 2 } : {}) });
    }

    const gold = 30 + 12 * base + (loot ? 40 : 0);
    const def = {
      kind: 'ambush',
      seed,
      nameParams: { region: region.name },
      map: grid.map((row) => row.join('')),
      timeOfDay: game.timeOfDay,
      weather: game.currentWeather,
      biome: biomeOf(nodeId),
      objective: { type: 'rout' },
      protect: hasAldric ? ['aldric'] : [],
      deploy: { max: Math.min(6, Math.max(1, heroes.length)), required: hasAldric ? ['aldric'] : [], starts },
      allies: [],
      enemies,
      chests,
      triggers: [],
      scenes: {},
      rewards: { gold, items: loot && rng() < 0.5 ? ['potion'] : [] },
      next: null,
    };
    D.checkBattle('ambush', def);
    return def;
  }

  FOE.world = {
    NIGHT_PENALTY, CALM_XP, RETREAT_LOSS, EVENTS,
    neighborsOf, isNeighbor, pathTo, regionOf, biomeOf, regionLevel, partyLevel, activeHeroes,
    checkBonus, rollCheck, rollWeather, passTime, travelRoll,
    beginHop, arrive, retreat, rest, calmXp, applyLucky, pickEvent, choiceBlocked, resolveChoice, makeAmbush,
  };
})(window.FOE = window.FOE || {});
