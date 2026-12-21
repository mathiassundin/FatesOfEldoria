/**
 * services.js – Byarnas tjänster (steg 10, data/services.js, designbeslut 3.13).
 *
 * Bara regler och spelstatus, inget DOM: gränssnittet finns i js/serviceScreen.js.
 * Alla handlingar returnerar { ok, reason } där reason är en i18n-nyckel under
 * town.reasons eller services.reasons.
 *
 * Tillståndet i game.services:
 *   day         dygnet som listorna nedan gäller
 *   trained     hjältar som har tränat i Hammerfall i dag
 *   sold        basarens varor som är sålda i dag (varje vara finns en gång per dygn)
 *   provisions  etapper kvar med resproviant (+1 på resetärningen, js/world.js travelRoll)
 *   arena       { cleared: avklarade ranker (0–5), wins: segrar, day: dygnet för senaste striden }
 *
 * Dygnets fångst på kajen och basarens urval räknas fram ur dygnet och sparfilens
 * frö (som anslagstavlan, js/bounty.js), så de sparas inte.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const G = FOE.game;
  const { ITEMS, SERVICES, RANK_EXP } = D;
  const { WHARF, TRAINING, APOTHECARY, BAZAAR, ARENA, MIRELLA } = SERVICES;

  const MAX_GOLD = 9999999;
  const fail = (reason, extra = {}) => ({ ok: false, reason, ...extra });

  /* ---------- Slump med frö (samma som js/bounty.js) ---------- */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function prng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const daySeed = (game, what) => prng(hash(`${game.createdAt}|${what}|${game.day}`));

  /* ---------- Tillstånd ---------- */
  function fresh(game) {
    return { day: game.day, trained: [], sold: [], provisions: 0, arena: { cleared: 0, wins: 0, day: 0 } };
  }
  function state(game) {
    if (!game.services || typeof game.services !== 'object') game.services = fresh(game);
    const s = game.services;
    if (s.day !== game.day) {
      s.day = game.day;
      s.trained = [];
      s.sold = [];
    }
    return s;
  }

  /* ---------- Köp (kajen, apoteket och basaren) ---------- */
  /** Dygnets fångst på kajen: en vara till halva priset. */
  function catchOfDay(game) {
    const rng = daySeed(game, 'wharf');
    return WHARF.catchPool[Math.floor(rng() * WHARF.catchPool.length)];
  }

  /** Basarens sex varor i dag (de som redan är sålda står kvar som slutsålda). */
  function bazaarStock(game) {
    const rng = daySeed(game, 'bazaar');
    const pool = BAZAAR.pool.slice();
    const out = [];
    while (out.length < BAZAAR.daily && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    return out;
  }

  /** Vad en vara kostar i tjänsten, eller null om den inte säljs där i dag. */
  function priceOf(game, service, id) {
    const def = ITEMS[id];
    if (!def) return null;
    if (service === 'wharf') {
      if (!WHARF.goods.includes(id)) return null;
      return Math.max(1, Math.round(def.price * (id === catchOfDay(game) ? WHARF.catchDiscount : WHARF.discount)));
    }
    if (service === 'apothecary') return APOTHECARY.includes(id) ? def.price : null;
    if (service === 'bazaar') return bazaarStock(game).includes(id) ? def.price : null;
    return null;
  }

  const isSoldOut = (game, service, id) => service === 'bazaar' && state(game).sold.includes(id);

  function buy(game, service, id) {
    const price = priceOf(game, service, id);
    if (price == null) return fail('unknown');
    if (isSoldOut(game, service, id)) return fail('soldOut');
    if (game.gold < price) return fail('gold', { need: price - game.gold });
    if (!FOE.town.convoyFits(game, id, 1)) return fail(ITEMS[id].category === 'material' || ITEMS[id].stack ? 'stackFull' : 'convoyFull');
    game.gold -= price;
    if (ITEMS[id].category === 'material') G.addMaterial(game, id, 1);
    else G.convoyAdd(game, G.makeItem(game, id));
    if (service === 'bazaar') state(game).sold.push(id);
    return { ok: true, cost: price };
  }

  /* ---------- Resproviant ---------- */
  const provisions = (game) => game.services?.provisions || 0;

  function buyProvisions(game) {
    const p = WHARF.provisions;
    if (provisions(game) >= p.hops) return fail('provisionsFull');
    if (game.gold < p.price) return fail('gold', { need: p.price - game.gold });
    game.gold -= p.price;
    state(game).provisions = p.hops;
    return { ok: true, cost: p.price, hops: p.hops };
  }

  /** Bonusen på nästa resetärning (js/world.js travelRoll). */
  const provisionBonus = (game) => (provisions(game) > 0 ? WHARF.provisions.bonus : 0);

  /** En etapp är slagen: proviantet räcker en etapp kortare. */
  function useProvisions(game) {
    if (provisions(game) > 0) game.services.provisions -= 1;
  }

  /* ---------- Övningsplatsen ---------- */
  /** Kan hjälten träna vapentypen i dag? { ok, reason, price, rank } */
  function trainStatus(game, heroId, type) {
    const u = game.roster[heroId];
    if (!u) return fail('unknown');
    if (!(type in (u.weaponExp || {}))) return fail('cannotTrain');
    const rank = G.rankOf(u.weaponExp[type]);
    if (u.weaponExp[type] >= RANK_EXP.S) return fail('maxRank', { rank });
    const price = TRAINING.price[rank];
    if (state(game).trained.includes(heroId)) return fail('trainedToday', { rank, price });
    if (game.gold < price) return fail('gold', { need: price - game.gold, rank, price });
    return { ok: true, rank, price };
  }

  function train(game, heroId, type) {
    const st = trainStatus(game, heroId, type);
    if (!st.ok) return st;
    const u = game.roster[heroId];
    game.gold -= st.price;
    const before = u.weaponExp[type];
    const rankUp = G.addWeaponExp(u, type, TRAINING.gain);
    state(game).trained.push(heroId);
    return { ok: true, cost: st.price, gained: u.weaponExp[type] - before, rankUp };
  }

  /* ---------- Arenan ---------- */
  const arena = (game) => state(game).arena;

  /** Snittnivån för de tre starkaste i aktiva truppen (arenan tar högst tre). */
  function arenaLevel(game) {
    const levels = (game.party || []).map((id) => game.roster[id]?.level || 1).sort((a, b) => b - a).slice(0, ARENA.maxHeroes);
    return levels.length ? Math.round(levels.reduce((s, l) => s + l, 0) / levels.length) : 1;
  }

  /** Rankens gladiatornivå och om den är klarad. */
  function rankInfo(game, i) {
    const r = ARENA.ranks[i];
    const a = arena(game);
    const first = i >= a.cleared;
    return {
      id: r.id, index: i, fee: r.fee,
      level: Math.max(r.min, arenaLevel(game)) + r.plus,
      open: i <= a.cleared,
      cleared: i < a.cleared,
      reward: first ? { gold: r.first.gold, item: r.first.item } : { gold: Math.round(r.first.gold * ARENA.repeatShare), item: null },
      first,
      boss: r.boss || null,
    };
  }

  /** Kan truppen gå in på ranken nu? */
  function arenaStatus(game, i) {
    const r = ARENA.ranks[i];
    if (!r) return fail('unknown');
    const info = rankInfo(game, i);
    if (!info.open) return fail('rankLocked', info);
    if (arena(game).day === game.day) return fail('foughtToday', info);
    if (!(game.party || []).length) return fail('noParty', info);
    if (game.gold < r.fee) return fail('gold', { need: r.fee - game.gold, ...info });
    return { ok: true, ...info };
  }

  /**
   * Betala avgiften och bygg striden (def för FOE.battle.createBattle). Dygnets
   * försök är förbrukat när striden börjar, oavsett hur den slutar.
   */
  function arenaBattle(game, i) {
    const st = arenaStatus(game, i);
    if (!st.ok) return st;
    const r = ARENA.ranks[i];
    game.gold -= r.fee;
    arena(game).day = game.day;
    // Zara, Sunscorchs förra mästare, ansluter när truppen slår Kassim första gången (0.11)
    const zara = st.first && r.id === 'champion' && !G.hasMet(game, ARENA.recruit);
    const def = {
      kind: 'arena', arena: { rank: i, first: st.first },
      map: ARENA.map.slice(), biome: 'desert', timeOfDay: 'day', weather: 'clear',
      objective: r.boss ? { type: 'boss' } : { type: 'rout' },
      nonLethal: true,
      deploy: { max: ARENA.maxHeroes, required: [], starts: ARENA.starts.slice(0, ARENA.maxHeroes).map((p) => p.slice()) },
      allies: [],
      enemies: r.foes.map((tpl, k) => {
        const [x, y] = ARENA.spots[k];
        const boss = tpl === r.boss;
        // mästaren står inte still som en vanlig boss: hela arenan anfaller
        return { tpl, level: boss ? st.level + 1 : st.level, x, y, ai: 'aggressive', ...(boss ? { boss: true } : {}) };
      }),
      chests: {},
      props: ARENA.props.map((p) => ({ ...p })),
      triggers: [],
      nameParams: { rank: FOE.i18n.t(`services.arena.ranks.${r.id}`) },
      rewards: { gold: st.reward.gold, items: st.reward.item ? [st.reward.item] : [], ...(zara ? { recruit: [ARENA.recruit] } : {}) },
      ...(zara ? { scenes: { intro: 'arena_zara_intro', victory: 'arena_zara' } } : {}),
    };
    D.checkBattle('arena', def);
    return { ok: true, def, fee: r.fee };
  }

  /** Efter en vunnen arenastrid (js/battle.js applyVictory). */
  function afterArena(game, def) {
    const a = arena(game);
    const i = def.arena?.rank ?? 0;
    const first = i >= a.cleared;
    if (first) a.cleared = Math.min(ARENA.ranks.length, i + 1);
    a.wins += 1;
    return { rank: ARENA.ranks[i].id, first, champion: first && i === ARENA.ranks.length - 1 };
  }

  /* ---------- Mirellas stora brygd (0.11) ---------- */
  /** { ok } eller { reason: 'joined' | 'mirellaLater' | 'materials', missing: [[id, saknas]] }. */
  function mirellaStatus(game) {
    if (G.hasMet(game, MIRELLA.hero)) return fail('joined');
    if ((FOE.story?.chapter(game) ?? 0) < MIRELLA.chapter) return fail('mirellaLater');
    const missing = Object.entries(MIRELLA.needs).map(([id, n]) => [id, n - (game.materials[id] || 0)]).filter(([, n]) => n > 0);
    return missing.length ? fail('materials', { missing }) : { ok: true };
  }

  function mirellaJoin(game) {
    const st = mirellaStatus(game);
    if (!st.ok) return st;
    for (const [id, n] of Object.entries(MIRELLA.needs)) {
      game.materials[id] -= n;
      if (!game.materials[id]) delete game.materials[id];
    }
    G.recruit(game, MIRELLA.hero);
    return { ok: true, hero: MIRELLA.hero };
  }

  /* ---------- Sparfilen ---------- */
  function validate(g, err) {
    const s = g.services;
    if (s == null) return;
    const isInt = (n, min = 0, max = Infinity) => Number.isInteger(n) && n >= min && n <= max;
    if (typeof s !== 'object' || !isInt(s.day, 1) || !Array.isArray(s.trained) || !Array.isArray(s.sold)) { err('invalid services'); return; }
    if (!isInt(s.provisions, 0, WHARF.provisions.hops)) err('invalid provisions');
    if (s.sold.some((id) => !BAZAAR.pool.includes(id))) err('invalid bazaar sales');
    const a = s.arena;
    if (!a || typeof a !== 'object' || !isInt(a.cleared, 0, ARENA.ranks.length) || !isInt(a.wins) || !isInt(a.day)) err('invalid arena');
  }

  function migrate(g) {
    if (g.services != null && typeof g.services !== 'object') g.services = null;
    if (g.services && (!g.services.arena || typeof g.services.arena !== 'object')) g.services.arena = { cleared: 0, wins: 0, day: 0 };
    // äldre sparfiler där mästaren redan är slagen får Zara i efterhand
    if (g.services?.arena?.cleared >= ARENA.ranks.length && g.roster && !G.hasMet(g, ARENA.recruit) && Array.isArray(g.party)) G.recruit(g, ARENA.recruit);
  }

  FOE.services = {
    state, catchOfDay, bazaarStock, priceOf, isSoldOut, buy,
    provisions, buyProvisions, provisionBonus, useProvisions,
    trainStatus, train,
    arenaLevel, rankInfo, arenaStatus, arenaBattle, afterArena,
    mirellaStatus, mirellaJoin,
    validate, migrate,
  };
})(window.FOE = window.FOE || {});
