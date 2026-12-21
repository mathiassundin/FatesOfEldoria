/**
 * dungeon.js – Dungeonernas regler (steg 8, GDD 7, tillägget §2, designbeslut 3.11).
 * Ingen DOM här; skärmen står i js/dungeonScreen.js och datan i js/data/dungeons.js.
 *
 * Ett besök sparas i game.dungeon:
 *   { id, seed, floor, floors, modifier, rooms, at, loot, camped, done, rewards }
 *   floor     våningen (0 = den översta)
 *   rooms     våningens rum: [{ id, col, row, type, links, seen, done, loot?, room? }]
 *   at        rummet truppen står i
 *   loot      bytet hittills { gold, items, materials }. Det följer med hem när truppen
 *             lämnar dungeonen, men tappas om truppen flyr ur en strid
 *   camped    våningen där truppen senast slog läger (ett läger per trappa)
 *   done      bossen är fälld; rewards = det som delades ut
 *
 * Rummen: entrance (ingång), battle, chest, trap, door (låst dörr), shrine (källa),
 * stairs (trappa ned) och boss. Ett rum löses när truppen går in i det.
 * Truppen kan gå fritt mellan rum den redan klarat.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const G = FOE.game;
  const W = FOE.world;
  const { DUNGEONS, DUNGEON_ROOMS: ROOMS, DUNGEON_RULES: RULES } = D;
  const { NODES } = D.WORLD;

  /* ---------- Slump ---------- */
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
  const between = (rng, [lo, hi]) => lo + Math.floor(rng() * (hi - lo + 1));
  const pick = (rng, list) => list[Math.floor(rng() * list.length)];
  /** Drycken i dungeonens kistor följer bossens nivå (RULES.CHEST.potions). */
  const potionFor = (d) => RULES.CHEST.potions.find((p) => d.boss.level <= p.upTo).id;
  function pickWeighted(rng, weights) {
    const entries = Object.entries(weights).filter(([, w]) => w > 0);
    let r = rng() * entries.reduce((s, [, w]) => s + w, 0);
    for (const [k, w] of entries) {
      r -= w;
      if (r < 0) return k;
    }
    return entries[entries.length - 1][0];
  }
  /** Ny slump för ett tillfälle (våning, rum, strid) som ändå blir samma vid omladdning. */
  const rngFor = (st, ...parts) => mulberry32(parts.reduce((h, p) => (Math.imul(h ^ (typeof p === 'number' ? p : hashStr(String(p))), 2654435761) >>> 0), st.seed >>> 0));
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  /* ---------- Läget ---------- */
  const defOf = (id) => DUNGEONS[id];
  const isRaid = (id) => !!DUNGEONS[id]?.raid;
  const isEndgame = (game) => !!game.flags?.storyDone;
  const record = (game, id) => game.flags?.dungeons?.[id] || { clears: 0 };
  const clearedBefore = (game, id) => record(game, id).clears > 0;
  const current = (game) => game.dungeon || null;
  const roomOf = (st, id = st.at) => st.rooms.find((r) => r.id === id) || null;

  /** Fiendernas nivå på en våning: dungeonens spann i storyn, truppens snitt ± 1 efter den. */
  function floorLevel(game, st, rng = Math.random) {
    const d = defOf(st.id);
    const elite = st.modifier === 'elite' ? 1 : 0;
    if (isEndgame(game)) return Math.max(1, W.partyLevel(game) + Math.floor(rng() * 3) - 1 + elite);
    const [lo, hi] = NODES[st.id].levels;
    const span = Math.max(1, d.floors - 1);
    return Math.round(lo + ((hi - lo) * Math.min(st.floor, span)) / span) + elite;
  }

  function bossLevel(game, st) {
    const d = defOf(st.id);
    if (isEndgame(game)) return Math.max(d.boss.level, W.partyLevel(game) + 2) + (st.modifier === 'elite' ? 1 : 0);
    return d.boss.level + (st.modifier === 'elite' ? 1 : 0);
  }

  /* ---------- Våningar ---------- */
  /**
   * Bygg en våning: ingången i första kolumnen, trappan (eller bossen) i den sista och
   * 1–3 rum i varje kolumn däremellan. Varje rum har minst en väg in och en väg vidare.
   */
  function makeFloor(st) {
    const d = defOf(st.id);
    const rng = rngFor(st, 'floor', st.floor);
    const last = d.raid || st.floor === st.floors - 1;
    const rooms = [];
    const add = (col, row, type) => {
      const r = { id: `r${rooms.length}`, col, row, type, links: [], seen: false, done: false };
      rooms.push(r);
      return r;
    };
    const link = (a, b) => {
      if (!a.links.includes(b.id)) a.links.push(b.id);
      if (!b.links.includes(a.id)) b.links.push(a.id);
    };
    const entrance = add(0, 1, 'entrance');
    if (d.raid) {
      link(entrance, add(ROOMS.COLS - 1, 1, 'boss'));
      return finishFloor(st, rooms, rng);
    }
    let prev = [entrance];
    for (let col = 1; col < ROOMS.COLS - 1; col++) {
      const n = pickWeighted(rng, { 1: 2, 2: 5, 3: 3 });
      const rows = [0, 1, 2].sort(() => rng() - 0.5).slice(0, Number(n)).sort();
      const cur = rows.map((row) => add(col, row, null));
      // varje rum får en väg in från närmaste rum i kolumnen före, och varje rum där får en väg vidare
      for (const r of cur) link(r, prev.reduce((best, p) => (Math.abs(p.row - r.row) < Math.abs(best.row - r.row) ? p : best)));
      for (const p of prev) if (!p.links.some((id) => cur.some((c) => c.id === id))) link(p, cur.reduce((best, c) => (Math.abs(c.row - p.row) < Math.abs(best.row - p.row) ? c : best)));
      // ibland en extra korsväg
      if (cur.length > 1 && prev.length > 1 && rng() < 0.35) link(pick(rng, prev), pick(rng, cur));
      prev = cur;
    }
    const end = add(ROOMS.COLS - 1, between(rng, [0, 2]), last ? 'boss' : 'stairs');
    for (const p of prev) link(p, end);
    // rummens innehåll
    const middle = rooms.filter((r) => r.type === null);
    const weights = { ...ROOMS.WEIGHTS, ...(st.modifier === 'calm' ? { trap: 0 } : {}) };
    let shrines = 0;
    for (const r of middle) {
      let type = pickWeighted(rng, weights);
      if (type === 'shrine' && shrines >= 1) type = 'battle';
      if (type === 'shrine') shrines += 1;
      r.type = type;
    }
    // minst MIN_BATTLES strider per våning (byt ut kistor och fällor först)
    const order = ['chest', 'trap', 'shrine', 'door'];
    for (const type of order) {
      for (const r of middle) {
        if (middle.filter((m) => m.type === 'battle').length >= Math.min(ROOMS.MIN_BATTLES, middle.length)) break;
        if (r.type === type) r.type = 'battle';
      }
    }
    return finishFloor(st, rooms, rng);
  }

  /** Innehållet i kistor, dörrar och strider slumpas när våningen byggs (samma vid omladdning). */
  function finishFloor(st, rooms, rng) {
    const d = defOf(st.id);
    const mult = st.modifier === 'rich' ? 1.5 : 1;
    for (const r of rooms) {
      if (r.type === 'chest' || r.type === 'door') {
        const [lo, hi] = ROOMS.CHEST_GOLD;
        const gold = Math.round(between(rng, [lo, hi]) * (st.floor + 1) * mult * (r.type === 'door' ? 1.6 : 1));
        const materials = {};
        for (const [id, range] of Object.entries(d.finds)) {
          const n = between(rng, range);
          if (n > 0 && rng() < (r.type === 'door' ? 0.9 : 0.6)) materials[id] = n;
        }
        const items = [];
        if (rng() < (r.type === 'door' ? 0.6 : 0.3)) items.push(rng() < 0.7 ? potionFor(d) : rng() < 0.5 ? 'antidote' : 'hi_potion');
        // ädelstenar och sällsynt utrustning (0.12); låsta dörrar gömmer mer, djupare våningar oftare utrustning
        const C = RULES.CHEST;
        const { gems, gear } = d.treasure;
        if (gems.length && rng() < C.gem[r.type]) { const gem = pick(rng, gems); materials[gem] = (materials[gem] || 0) + 1; }
        if (gear.length && rng() < C.gear[r.type] + C.gear.perFloor * st.floor) items.push(pick(rng, gear));
        r.loot = { gold, items, materials };
      }
      if (r.type === 'trap') r.dc = ROOMS.TRAP.dc + ROOMS.TRAP.perFloor * st.floor;
      if (r.type === 'door') r.dc = ROOMS.DOOR.dc + ROOMS.DOOR.perFloor * st.floor;
    }
    return rooms;
  }

  /** Rummen intill de klarade syns (vilken sorts rum de är). */
  function reveal(st) {
    const here = roomOf(st);
    here.seen = true;
    for (const r of st.rooms) {
      if (r.done || r === here) {
        r.seen = true;
        for (const id of r.links) roomOf(st, id).seen = true;
      }
    }
  }

  /* ---------- In och ut ---------- */
  /** Gå in i dungeonen (truppen står på dess plats på kartan). Returnerar besöket. */
  function enter(game, id, { seed = Math.floor(Math.random() * 2147483646) + 1, modifier } = {}) {
    const d = defOf(id);
    if (!d) throw new Error(`Okänd dungeon: ${id}`);
    if (game.location !== id) throw new Error(`Truppen står inte vid ${id}`);
    const rng = mulberry32(seed ^ 0x5bd1e995);
    const mod = modifier !== undefined ? modifier : (!d.raid && rng() < RULES.MODIFIER_CHANCE ? pick(rng, RULES.MODIFIERS) : null);
    const st = {
      id, seed, floor: 0, floors: d.raid ? 1 : d.floors, modifier: mod,
      rooms: [], at: 'r0', loot: { gold: 0, items: [], materials: {} }, camped: -1, done: false, rewards: null,
    };
    st.rooms = makeFloor(st);
    roomOf(st, 'r0').done = true;
    reveal(st);
    game.dungeon = st;
    return st;
  }

  /** Kan truppen gå till rummet? Bara till grannar, och bara från ett klarat rum. */
  function canMove(game, roomId) {
    const st = current(game);
    if (!st || st.done || game.battle) return false;
    const here = roomOf(st);
    const to = roomOf(st, roomId);
    if (!to || to === here) return false;
    return here.done && here.links.includes(roomId);
  }

  /**
   * Gå in i ett rum. Returnerar vad som händer:
   *   { kind: 'walk' }                       ett rum som redan är klarat
   *   { kind: 'battle' | 'boss' }            en strid väntar (skärmen startar den)
   *   { kind: 'door' }                       låst dörr: spelaren väljer dyrka/bryta/vända
   *   { kind: 'chest', loot }                kistan öppnas
   *   { kind: 'trap', check, hurt }          fällan: DC-slag, skadan om det misslyckades
   *   { kind: 'shrine', healed }             källan läker
   *   { kind: 'stairs' }                     trappan ned (läger, vidare eller ut)
   */
  function move(game, roomId, { roll } = {}) {
    if (!canMove(game, roomId)) return null;
    const st = current(game);
    const room = roomOf(st, roomId);
    if (room.type === 'door' && !room.done) return { kind: 'door', room };
    st.at = roomId;
    reveal(st);
    if (room.done) return { kind: 'walk', room };
    switch (room.type) {
      case 'battle': return { kind: 'battle', room };
      case 'boss': return { kind: 'boss', room };
      case 'chest': {
        const loot = bank(st, room.loot);
        room.done = true;
        reveal(st);
        return { kind: 'chest', room, loot };
      }
      case 'trap': {
        const T = ROOMS.TRAP;
        const check = W.rollCheck(game, { dc: room.dc, stat: T.stat, classes: T.classes, classBonus: T.classBonus }, roll);
        const hurt = check.success ? [] : hurtParty(game, T.damagePct);
        room.done = true;
        reveal(st);
        return { kind: 'trap', room, check, hurt };
      }
      case 'shrine': {
        const healed = W.activeHeroes(game).map((u) => G.healUnit(u, ROOMS.SHRINE.healPct, 100)).filter(Boolean);
        room.done = true;
        reveal(st);
        return { kind: 'shrine', room, healed };
      }
      case 'stairs':
        room.done = true;
        reveal(st);
        return { kind: 'stairs', room };
      default:
        room.done = true;
        return { kind: 'walk', room };
    }
  }

  /** Fällan: varje hjälte i aktiva truppen tar pct % av sin max-HP, men aldrig under 1 HP. */
  function hurtParty(game, pct) {
    const out = [];
    for (const u of W.activeHeroes(game)) {
      const max = G.getStats(u).hp;
      const dmg = Math.min(u.hp - 1, Math.max(1, Math.round((max * pct) / 100)));
      if (dmg <= 0) continue;
      u.hp -= dmg;
      out.push({ id: u.id, dmg, hp: u.hp });
    }
    return out;
  }

  /**
   * Den låsta dörren: 'pick' (dyrka upp, SKL) eller 'force' (bryta upp, STR).
   * Lyckas det går truppen in och tar kistan bakom dörren. Misslyckas det hör vakterna
   * oljudet: en strid där fienderna står nära (surprise). Efter segern är dörren öppen.
   */
  function tryDoor(game, roomId, how, { roll } = {}) {
    const st = current(game);
    const room = roomOf(st, roomId);
    if (!room || room.type !== 'door' || room.done || !canMove(game, roomId)) return null;
    const how2 = how === 'force' ? ROOMS.DOOR.force : ROOMS.DOOR.pick;
    const check = W.rollCheck(game, { dc: room.dc, ...how2 }, roll);
    st.at = roomId;
    reveal(st);
    if (check.success) {
      const loot = bank(st, room.loot);
      room.done = true;
      reveal(st);
      return { kind: 'door', room, check, opened: true, loot };
    }
    room.alarm = true; // vakterna står närmare (surprise) i striden
    return { kind: 'door', room, check, opened: false };
  }

  /** Lägg till i bytet. Returnerar det som lades till. */
  function bank(st, loot) {
    if (!loot) return { gold: 0, items: [], materials: {} };
    st.loot.gold += loot.gold || 0;
    st.loot.items.push(...(loot.items || []));
    for (const [id, n] of Object.entries(loot.materials || {})) st.loot.materials[id] = (st.loot.materials[id] || 0) + n;
    return loot;
  }

  /** Trappan ned: nästa våning byggs och truppen står vid dess ingång. */
  function descend(game) {
    const st = current(game);
    if (!st || roomOf(st).type !== 'stairs' || st.floor >= st.floors - 1) return null;
    st.floor += 1;
    st.rooms = makeFloor(st);
    st.at = 'r0';
    roomOf(st, 'r0').done = true;
    reveal(st);
    return st;
  }

  /** Slå läger vid trappan (en gång per trappa). */
  const canCamp = (game) => {
    const st = current(game);
    return !!st && !st.done && roomOf(st).type === 'stairs' && st.camped !== st.floor;
  };
  function camp(game) {
    if (!canCamp(game)) return false;
    current(game).camped = current(game).floor;
    return true;
  }

  /** Truppen kan gå ut med bytet från ingången, trappan och när bossen är fälld. */
  const canLeave = (game) => {
    const st = current(game);
    return !!st && !game.battle && (st.done || ['entrance', 'stairs'].includes(roomOf(st).type));
  };

  /** Gå ut ur dungeonen och ta med bytet hem. Returnerar bytet. */
  function leave(game) {
    const st = current(game);
    if (!st || !canLeave(game)) return null;
    const loot = st.loot;
    game.gold = Math.min(9999999, game.gold + loot.gold);
    const items = [];
    for (const id of loot.items) if (G.convoyAdd(game, G.makeItem(game, id))) items.push(id);
    for (const [id, n] of Object.entries(loot.materials)) G.addMaterial(game, id, n);
    game.dungeon = null;
    return { gold: loot.gold, items, materials: { ...loot.materials }, done: st.done, id: st.id };
  }

  /**
   * Fly ur en strid (stridsmenyn eller efter en förlust, GDD 7): striden avbryts,
   * bytet i dungeonen tappas och lite guld, och truppen står vid närmaste stad.
   */
  function flee(game) {
    const st = current(game);
    if (!st) return null;
    const lost = Math.min(RULES.RETREAT.max, Math.floor((game.gold * RULES.RETREAT.pct) / 100));
    game.gold -= lost;
    const to = nearestTown(st.id);
    game.battle = null;
    game.dungeon = null;
    game.location = to;
    if (!game.world.visited.includes(to)) game.world.visited.push(to);
    game.world.travel = null;
    G.advanceTime(game);
    lastFled = { lost, lostLoot: st.loot, to, id: st.id };
    return lastFled;
  }
  let lastFled = null; // senaste flykten (spelledarens replik på kartan)

  /** Närmaste stad längs vägarna. */
  function nearestTown(from) {
    let best = null;
    for (const [id, n] of Object.entries(NODES)) {
      if (n.kind !== 'town') continue;
      const len = W.pathTo(from, id)?.length;
      if (len != null && (!best || len < best.len)) best = { id, len };
    }
    return best ? best.id : 'oakhaven';
  }

  /* ---------- Strider ---------- */
  /**
   * Kartan för en rumsstrid (12 × 8, bossens sal 13 × 9). En slingrande gång går från
   * vänster till höger och hålls alltid fri, så att båda sidor alltid når varandra.
   * terrain styr resten: grottor och valv har murar och pelare, träsket vatten och
   * döda träd, ruinerna murrester och snötallar.
   */
  function makeMap(rng, terrain, W2, H) {
    const grid = Array.from({ length: H }, () => Array(W2).fill('.'));
    const keep = new Set();
    const set = (x, y, ch) => {
      if (x < 0 || y < 0 || x >= W2 || y >= H || keep.has(`${x},${y}`) || x < 2) return;
      grid[y][x] = ch;
    };
    // gången
    let ry = Math.floor(H / 2) - 1 + Math.floor(rng() * 2);
    const startRow = ry;
    for (let x = 0; x < W2; x++) {
      keep.add(`${x},${ry}`);
      if (x > 1 && x < W2 - 2 && rng() < 0.3) {
        const ny = Math.max(1, Math.min(H - 2, ry + (rng() < 0.5 ? -1 : 1)));
        keep.add(`${x},${ny}`);
        ry = ny;
      }
    }
    const blob = (ch, size, chance) => {
      const cx = 2 + Math.floor(rng() * (W2 - 3));
      const cy = Math.floor(rng() * H);
      for (let dy = -size; dy <= size; dy++) for (let dx = -size; dx <= size; dx++) {
        if (rng() < (dx || dy ? chance : 0.95)) set(cx + dx, cy + dy, ch);
      }
    };
    const scatter = (ch, n, rows = null) => {
      for (let i = 0; i < n; i++) {
        const x = 2 + Math.floor(rng() * (W2 - 2));
        const y = rows ? pick(rng, rows) : Math.floor(rng() * H);
        if (grid[y][x] === '.') set(x, y, ch);
      }
    };
    switch (terrain) {
      case 'cave':
        for (let x = 2; x < W2; x++) { if (rng() < 0.7) set(x, 0, '#'); if (rng() < 0.7) set(x, H - 1, '#'); }
        for (let i = 0; i < 3; i++) blob('#', 0, 0);
        scatter('#', 3);
        scatter('r', 3);
        scatter('^', 2);
        break;
      case 'vault':
        for (let x = 2; x < W2; x++) { set(x, 0, '#'); set(x, H - 1, '#'); }
        for (let x = 3; x < W2 - 1; x += 3) { set(x, 2, '#'); set(x, H - 3, '#'); }
        scatter('r', 3);
        break;
      case 'ash':
        for (let x = 2; x < W2; x++) if (rng() < 0.5) set(x, rng() < 0.5 ? 0 : H - 1, '#');
        scatter('^', 4);
        scatter('r', 3);
        scatter('#', 2);
        break;
      case 'swamp':
        for (let i = 0; i < 2; i++) blob('~', 1, 0.5);
        scatter('o', 4);
        for (let i = 0; i < 4; i++) blob('T', 1, 0.35);
        break;
      case 'ruins':
        for (let i = 0; i < 3; i++) {
          const x = 3 + Math.floor(rng() * (W2 - 5));
          const y = Math.floor(rng() * H);
          const len = 2 + Math.floor(rng() * 2);
          for (let k = 0; k < len; k++) set(x + (rng() < 0.5 ? k : 0), y + (rng() < 0.5 ? 0 : k), '#');
        }
        scatter('r', 4);
        for (let i = 0; i < 3; i++) blob('T', 1, 0.3);
        scatter('^', 2, [0, H - 1]);
        break;
      default:
    }
    return { grid, startRow };
  }

  /** Rutor som en tung enhet (armored) når från truppens start: där kan fienderna stå. */
  function reachableCells(grid, sx, sy) {
    const H = grid.length;
    const W2 = grid[0].length;
    const ok = (ch) => '.,TrCo'.includes(ch);
    const seen = new Set([`${sx},${sy}`]);
    const queue = [[sx, sy]];
    while (queue.length) {
      const [x, y] = queue.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        const k = `${nx},${ny}`;
        if (nx < 0 || ny < 0 || nx >= W2 || ny >= H || seen.has(k) || !ok(grid[ny][nx])) continue;
        seen.add(k);
        queue.push([nx, ny]);
      }
    }
    return seen;
  }

  /** Truppens startrutor: två kolumner vid gången till vänster. */
  function startTiles(grid, startRow, n = 6) {
    const H = grid.length;
    const starts = [];
    for (const dy of [0, -1, 1, -2, 2, -3, 3]) {
      for (const x of [0, 1]) {
        const y = startRow + dy;
        if (y < 0 || y >= H || starts.length >= n) continue;
        grid[y][x] = '.';
        starts.push([x, y]);
      }
    }
    return starts;
  }

  const placeName = (id) => NODES[id].name;
  const deployFor = (game, starts) => {
    const heroes = W.activeHeroes(game);
    const hasAldric = heroes.some((u) => u.id === 'aldric');
    return {
      protect: hasAldric ? ['aldric'] : [],
      deploy: { max: Math.min(6, Math.max(1, heroes.length)), required: hasAldric ? ['aldric'] : [], starts },
    };
  };
  const battleTime = (game, st) => (st.modifier === 'dark' ? 'night' : game.timeOfDay);
  const battleWeather = (game, d) => (d.indoor ? 'clear' : game.currentWeather === 'snow' && d.biome !== 'snow' ? 'clear' : game.currentWeather);

  /** Strid i ett rum (en vanlig strid eller vakterna bakom en dörr som larmats). */
  function roomBattle(game, roomId = current(game)?.at, { seed } = {}) {
    const st = current(game);
    const room = roomOf(st, roomId);
    const d = defOf(st.id);
    const rng = rngFor(st, 'battle', st.floor, room.id, seed ?? 0);
    const W2 = 12;
    const H = 8;
    const { grid, startRow } = makeMap(rng, d.terrain, W2, H);
    const starts = startTiles(grid, startRow);
    const reach = reachableCells(grid, 0, startRow);
    const surprise = !!room.alarm;
    const heroes = W.activeHeroes(game);
    const deep = st.floor >= Math.floor(st.floors / 2) ? RULES.ENEMY_COUNT.deepBonus : 0;
    const count = Math.max(RULES.ENEMY_COUNT.min, Math.min(RULES.ENEMY_COUNT.max, heroes.length + RULES.ENEMY_COUNT.offset + deep + (surprise ? 1 : 0)));
    const [x0, x1] = surprise ? [5, 8] : [W2 - 4, W2 - 1];
    const cells = [];
    for (let y = 0; y < H; y++) for (let x = x0; x <= x1; x++) if (reach.has(`${x},${y}`) && grid[y][x] !== 'C') cells.push([x, y]);
    // en kista i hälften av rummen (en tjuv försöker sno den)
    const chests = {};
    if (!surprise && rng() < 0.4) {
      const spots = [];
      for (let y = 0; y < H; y++) for (let x = 4; x <= 7; x++) if (grid[y][x] === '.' && reach.has(`${x},${y}`)) spots.push([x, y]);
      if (spots.length) {
        const [x, y] = pick(rng, spots);
        grid[y][x] = 'C';
        chests[`${x},${y}`] = rng() < 0.6 ? { gold: Math.round(between(rng, ROOMS.CHEST_GOLD) * (st.floor + 1) * (st.modifier === 'rich' ? 1.5 : 1)) } : { item: rng() < 0.7 ? potionFor(d) : 'antidote' };
      }
    }
    const level = floorLevel(game, st, rng);
    // de första mallarna är vanligast
    const weights = Object.fromEntries(d.enemies.map((id, i) => [id, d.enemies.length - i + 1]));
    const enemies = [];
    for (let i = 0; i < count && cells.length; i++) {
      const [x, y] = cells.splice(Math.floor(rng() * cells.length), 1)[0];
      let tpl = pickWeighted(rng, weights);
      const tplDef = D.ENEMIES[tpl];
      const lv = Math.max(1, level - (rng() < 0.4 ? 1 : 0));
      let ai = 'aggressive';
      if (tplDef.equipment.weapon && D.ITEMS[tplDef.equipment.weapon].type === 'staff') ai = 'healer';
      else if ((tpl === 'cave_goblin' || tpl === 'cutpurse') && Object.keys(chests).length && !enemies.some((e) => e.ai === 'thief')) ai = 'thief';
      else if (!surprise && i > 0 && rng() < 0.3) ai = 'guard';
      if (ai === 'healer' && !enemies.some((e) => e.ai !== 'healer')) { tpl = d.enemies[0]; ai = 'aggressive'; }
      enemies.push({ tpl, level: lv, x, y, ai, ...(ai === 'guard' ? { wake: 2 } : {}) });
    }
    const rich = st.modifier === 'rich' ? 1.5 : 1;
    const gold = Math.round((RULES.ROOM_GOLD.base + RULES.ROOM_GOLD.perLevel * level) * rich);
    const def = {
      kind: 'dungeon',
      dungeon: { id: st.id, floor: st.floor, room: room.id, boss: false },
      nameParams: { place: placeName(st.id), floor: st.floor + 1 },
      map: grid.map((row) => row.join('')),
      timeOfDay: battleTime(game, st),
      weather: battleWeather(game, d),
      biome: d.biome,
      objective: { type: 'rout' },
      ...deployFor(game, starts),
      allies: [],
      enemies,
      chests,
      triggers: [],
      scenes: {},
      props: decor(rng, grid, d.terrain),
      rewards: { gold, items: [] },
      next: null,
    };
    D.checkBattle('dungeon', def);
    return def;
  }

  /** Bossens sal: en större karta med bossen och livvakterna till höger. */
  function bossBattle(game, { seed } = {}) {
    const st = current(game);
    const d = defOf(st.id);
    const rng = rngFor(st, 'boss', seed ?? 0);
    const W2 = d.raid ? 14 : 13;
    const H = d.raid ? 10 : 9;
    const { grid, startRow } = makeMap(rng, d.terrain, W2, H);
    const tpl = D.ENEMIES[d.boss.tpl];
    const size = tpl.size || 1;
    // bossens plats: till höger på mitten, med fri mark runt sig
    const bx = W2 - 2 - size;
    const by = Math.max(1, Math.min(H - 1 - size, Math.floor(H / 2) - Math.floor(size / 2)));
    for (let y = by - 1; y <= by + size; y++) for (let x = bx - 2; x <= Math.min(W2 - 1, bx + size); x++) if (grid[y]?.[x] !== undefined) grid[y][x] = '.';
    // en fri väg från gången till bossen
    for (let x = 2; x < bx; x++) grid[by][x] = grid[by][x] === '#' || grid[by][x] === '~' || grid[by][x] === '^' ? '.' : grid[by][x];
    const starts = startTiles(grid, startRow);
    const level = bossLevel(game, st);
    const enemies = [{ tpl: d.boss.tpl, level, x: bx, y: by, ai: d.boss.ai, ...(d.boss.wake ? { wake: d.boss.wake } : {}) }];
    const reach = reachableCells(grid, 0, startRow);
    const near = [];
    for (let y = 0; y < H; y++) for (let x = bx - 3; x < W2; x++) {
      if (!reach.has(`${x},${y}`) || grid[y][x] === 'C') continue;
      if (x >= bx && x < bx + size && y >= by && y < by + size) continue;
      near.push([x, y]);
    }
    const guardLevel = Math.max(1, level - RULES.BOSS_GUARDS.levelDrop);
    const extra = Math.max(0, W.activeHeroes(game).length - RULES.BOSS_GUARDS.freeAt);
    const guards = [...d.boss.guards, ...Array.from({ length: extra }, (_, i) => d.boss.guards[i % d.boss.guards.length])];
    for (const g of guards) {
      if (!near.length) break;
      const [x, y] = near.splice(Math.floor(rng() * near.length), 1)[0];
      const gt = D.ENEMIES[g];
      const healer = D.ITEMS[gt.equipment.weapon].type === 'staff';
      enemies.push({ tpl: g, level: guardLevel, x, y, ai: healer ? 'healer' : 'guard', ...(healer ? {} : { wake: 2 }) });
    }
    const first = !clearedBefore(game, st.id);
    const def = {
      kind: 'dungeon',
      dungeon: { id: st.id, floor: st.floor, room: st.at, boss: true },
      nameParams: { place: placeName(st.id), boss: tpl.name || '' },
      map: grid.map((row) => row.join('')),
      timeOfDay: battleTime(game, st),
      weather: battleWeather(game, d),
      biome: d.biome,
      objective: { type: 'boss' },
      ...deployFor(game, starts),
      allies: [],
      enemies,
      chests: {},
      triggers: [],
      scenes: first ? { ...d.boss.scenes } : {},
      props: decor(rng, grid, d.terrain),
      rewards: { gold: 0, items: [] },
      next: null,
    };
    D.checkBattle('dungeon_boss', def);
    return def;
  }

  /** Dekor som inte ändrar terrängen: facklor i grottor och valv, vass i träsket. */
  function decor(rng, grid, terrain) {
    const out = [];
    const H = grid.length;
    const W2 = grid[0].length;
    const id = { cave: 'torch_stand', vault: 'brazier', ash: 'brazier', swamp: 'reeds', ruins: 'pillar_broken' }[terrain];
    if (!id) return out;
    for (let i = 0; i < 12 && out.length < 3; i++) {
      const x = 3 + Math.floor(rng() * (W2 - 4));
      const y = Math.floor(rng() * H);
      if (grid[y][x] === '.' && !out.some((p) => Math.abs(p.x - x) < 3)) out.push({ id, x, y });
    }
    return out;
  }

  /**
   * Efter en vunnen strid i dungeonen (battle.applyVictory): rummet är klarat och bytet
   * från striden ligger redan i dungeonens byte. Bossen ger belöningen (complete).
   */
  function afterBattle(game, def, deployed = []) {
    const st = current(game);
    if (!st || def.dungeon?.id !== st.id) return null;
    const room = roomOf(st, def.dungeon.room);
    if (room) {
      room.done = true;
      room.alarm = false;
      if (room.type === 'door') bank(st, room.loot);
      st.at = room.id;
      reveal(st);
    }
    return def.dungeon.boss ? complete(game, deployed) : { room: room?.id };
  }

  /**
   * Bossen är fälld. Första gången: guld, den garanterade kistan, material och bossens
   * skill (de som var med i striden lär sig den direkt, övriga kan träna den i lägret).
   * Senare gånger: en del av guldet och materialen. Belöningen läggs i bytet.
   */
  function complete(game, deployed = []) {
    const st = current(game);
    const d = defOf(st.id);
    const first = !clearedBefore(game, st.id);
    const share = first ? 1 : RULES.REPEAT_REWARD;
    const materials = {};
    for (const [id, n] of Object.entries(d.reward.materials)) {
      const q = Math.max(1, Math.round(n * share));
      materials[id] = q;
    }
    const reward = { gold: Math.round(d.reward.gold * share), items: first ? [d.reward.chest] : [], materials, skill: null, learned: [], first };
    bank(st, reward);
    game.flags.dungeons = game.flags.dungeons || {};
    const rec = game.flags.dungeons[st.id] || { clears: 0 };
    rec.clears += 1;
    rec.day = game.day;
    game.flags.dungeons[st.id] = rec;
    game.flags.bossSkills = game.flags.bossSkills || [];
    const skill = d.reward.skill;
    if (!game.flags.bossSkills.includes(skill)) game.flags.bossSkills.push(skill);
    reward.skill = skill;
    for (const id of deployed) {
      const u = game.roster[id];
      if (u && !u.unlockedSkills.includes(skill)) { u.unlockedSkills.push(skill); reward.learned.push(id); }
    }
    // en hjälte som ansluter när bossen faller (Malakor i Duskvault, 0.11); scenen d_<id>_recruit
    const hero = d.reward.recruit;
    if (hero && !G.hasMet(game, hero)) { G.recruit(game, hero); reward.recruit = hero; }
    st.done = true;
    st.rewards = reward;
    return { boss: true, reward };
  }

  /** Skills från fällda bossar (lägrets träning lär ut dem efter lägerskillsen). */
  const bossSkills = (game) => (game?.flags?.bossSkills || []).filter((id) => D.SKILLS[id]);

  /* ---------- Kontroll av sparad data (game.validateGame) ---------- */
  function validate(st, err) {
    const isInt = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
    if (!st || typeof st !== 'object') { err('dungeon: bad'); return; }
    const d = defOf(st.id);
    if (!d) { err('dungeon: unknown id'); return; }
    if (!isInt(st.seed, 0, 4294967295)) err('dungeon: bad seed');
    if (!isInt(st.floors, 1, 5) || !isInt(st.floor, 0, st.floors - 1)) err('dungeon: bad floor');
    if (st.modifier !== null && !RULES.MODIFIERS.includes(st.modifier)) err('dungeon: bad modifier');
    if (!Array.isArray(st.rooms) || !st.rooms.length) { err('dungeon: rooms missing'); return; }
    const types = ['entrance', 'battle', 'chest', 'trap', 'door', 'shrine', 'stairs', 'boss'];
    const ids = new Set(st.rooms.map((r) => r.id));
    for (const r of st.rooms) {
      if (typeof r.id !== 'string' || !types.includes(r.type) || !Array.isArray(r.links) || r.links.some((l) => !ids.has(l))) err(`dungeon: bad room ${r.id}`);
    }
    if (!ids.has(st.at)) err('dungeon: bad position');
    const L = st.loot;
    if (!L || !isInt(L.gold, 0, 9999999) || !Array.isArray(L.items) || L.items.some((i) => !D.ITEMS[i]) || typeof L.materials !== 'object'
      || Object.entries(L.materials).some(([id, n]) => D.ITEMS[id]?.category !== 'material' || !isInt(n, 0, 99999))) err('dungeon: bad loot');
  }

  FOE.dungeon = {
    get lastFled() { return lastFled; },
    defOf, isRaid, isEndgame, record, clearedBefore, current, roomOf, floorLevel, bossLevel,
    enter, canMove, move, tryDoor, descend, canCamp, camp, canLeave, leave, flee, nearestTown,
    roomBattle, bossBattle, afterBattle, complete, bossSkills, validate,
  };
})(window.FOE = window.FOE || {});
