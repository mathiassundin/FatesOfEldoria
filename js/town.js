/**
 * town.js – Oakhavens regler (steg 5): marknaden (köp och sälj), apoteket
 * (bryggning och receptbok), smedjan (smide, uppgradering +1–+5 och
 * reparation), tavernan (drycker, rykten och rekrytering) och gillet.
 *
 * Bara regler och spelstatus, inget DOM: gränssnittet finns i js/townScreen.js.
 * Alla funktioner returnerar { ok, reason } där reason är en i18n-nyckel under
 * town.reasons, så att samma fel kan visas och läsas upp.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const G = FOE.game;
  const { ITEMS, RECIPES, UPGRADE, BREWS, BUFFS, TOWN, ROSTER, ROSTER_BY_ID, RECRUIT_PRICE, CONVOY_CAPACITY, brewKey, sellPrice } = D;

  const MAX_GOLD = 9999999;
  const fail = (reason, extra = {}) => ({ ok: false, reason, ...extra });
  const matCount = (game, id) => game.materials[id] || 0;
  const isMaterial = (id) => ITEMS[id]?.category === 'material';

  function takeMaterials(game, materials) {
    for (const [id, n] of Object.entries(materials)) {
      game.materials[id] = matCount(game, id) - n;
      if (game.materials[id] <= 0) delete game.materials[id];
    }
  }

  /** Ryms ett nytt föremål i förrådskistan? (staplar fylls på först) */
  function convoyFits(game, id, qty = 1) {
    const def = ITEMS[id];
    if (def.category === 'material') return matCount(game, id) + qty <= def.stack;
    if (def.stack) {
      const stack = game.convoy.find((c) => c.id === id);
      if (stack) return stack.qty + qty <= def.stack;
    }
    return game.convoy.length < CONVOY_CAPACITY;
  }

  function giveItem(game, id, qty = 1) {
    if (isMaterial(id)) G.addMaterial(game, id, qty);
    else if (ITEMS[id].stack) G.convoyAdd(game, G.makeItem(game, id, qty));
    else for (let i = 0; i < qty; i++) G.convoyAdd(game, G.makeItem(game, id));
  }

  /* ---------- Marknaden ---------- */
  /* ---------- Begränsat lager (TOWN.LIMITED): per stad och vecka ---------- */
  const weekOf = (game) => Math.floor((Math.max(1, game.day || 1) - 1) / TOWN.STOCK_DAYS);
  /** Dygn tills nytt lager kommer (1–7). */
  const restockIn = (game) => TOWN.STOCK_DAYS - ((Math.max(1, game.day || 1) - 1) % TOWN.STOCK_DAYS);
  /** Hur många som finns kvar i staden den här veckan (Infinity för vanliga varor). */
  function stockLeft(game, town, id) {
    const max = TOWN.LIMITED[id];
    if (max == null) return Infinity;
    const s = game.town.stock?.[town];
    const sold = s && s.week === weekOf(game) ? (s.sold[id] || 0) : 0;
    return Math.max(0, max - sold);
  }

  function buy(game, id, qty = 1, { town = null } = {}) {
    const def = ITEMS[id];
    if (!def) return fail('unknown');
    qty = Math.max(1, Math.floor(qty));
    const limited = TOWN.LIMITED[id] != null;
    if (limited && (!town || !TOWN.SQUARES[town])) return fail('unknown');
    if (limited && stockLeft(game, town, id) < qty) return fail('soldOut', { days: restockIn(game) });
    const cost = def.price * qty;
    if (game.gold < cost) return fail('gold', { need: cost - game.gold });
    if (!def.stack && qty > 1 && game.convoy.length + qty > CONVOY_CAPACITY) return fail('convoyFull');
    if (!convoyFits(game, id, qty)) return fail(isMaterial(id) || def.stack ? 'stackFull' : 'convoyFull');
    game.gold -= cost;
    giveItem(game, id, qty);
    if (limited) {
      const stock = (game.town.stock ||= {});
      if (!stock[town] || stock[town].week !== weekOf(game)) stock[town] = { week: weekOf(game), sold: {} };
      stock[town].sold[id] = (stock[town].sold[id] || 0) + qty;
    }
    return { ok: true, cost };
  }

  /** Vad som går att sälja: allt i förrådskistan och alla material. */
  function sellables(game) {
    const items = game.convoy.map((item) => ({ kind: 'item', item, price: sellPrice(item) })).filter((e) => e.price > 0);
    const mats = Object.entries(game.materials).filter(([, q]) => q > 0)
      .map(([id, qty]) => ({ kind: 'material', id, qty, price: sellPrice({ id }) })).filter((e) => e.price > 0);
    return [...items, ...mats];
  }

  /** Sälj ett föremål (uid) ur kistan, eller qty av ett material. Staplar säljs en i taget. */
  function sell(game, { uid = null, material = null, qty = 1 } = {}) {
    if (material) {
      const have = matCount(game, material);
      qty = Math.min(have, Math.max(1, Math.floor(qty)));
      if (!have) return fail('missing');
      const gold = sellPrice({ id: material }) * qty;
      takeMaterials(game, { [material]: qty });
      game.gold = Math.min(MAX_GOLD, game.gold + gold);
      return { ok: true, gold, qty };
    }
    const item = game.convoy.find((c) => c.uid === uid);
    if (!item) return fail('missing');
    const gold = sellPrice(item);
    if (!gold) return fail('noSale');
    if (item.qty > 1) item.qty -= 1;
    else G.convoyTake(game, uid);
    game.gold = Math.min(MAX_GOLD, game.gold + gold);
    return { ok: true, gold, qty: 1 };
  }

  /* ---------- Smedjan: smide ---------- */
  /** Vad ett recept kräver och vad som saknas: { ok, missing: {id: antal}, gold }. */
  function craftStatus(game, id) {
    const r = RECIPES[id];
    if (!r) return fail('unknown');
    const missing = {};
    for (const [m, n] of Object.entries(r.materials)) if (matCount(game, m) < n) missing[m] = n - matCount(game, m);
    const goldShort = Math.max(0, r.gold - game.gold);
    const fits = convoyFits(game, id, 1);
    const ok = !Object.keys(missing).length && !goldShort && fits;
    const reason = Object.keys(missing).length ? 'materials' : goldShort ? 'gold' : !fits ? 'convoyFull' : null;
    return { ok, reason, missing, goldShort, recipe: r };
  }

  function craft(game, id) {
    const st = craftStatus(game, id);
    if (!st.ok) return st;
    game.gold -= st.recipe.gold;
    takeMaterials(game, st.recipe.materials);
    giveItem(game, id, 1);
    return { ok: true };
  }

  /* ---------- Smedjan: uppgradering och reparation (bara vapen) ---------- */
  /** Alla vapen truppen äger: i kistan och hos hjältarna. owner = hjältens id eller null. */
  function weapons(game) {
    const out = [];
    for (const id of Object.keys(game.roster)) {
      const item = game.roster[id].equipment.weapon;
      if (item && !ITEMS[item.id].monsterOnly) out.push({ item, owner: id });
    }
    for (const item of game.convoy) if (ITEMS[item.id].category === 'weapon') out.push({ item, owner: null });
    return out;
  }

  function findWeapon(game, uid) {
    return weapons(game).find((w) => w.item.uid === uid) || null;
  }

  /**
   * Nästa uppgradering: kostnad och om den går. +4 och +5 kräver Månsilver;
   * saknas det men en diamant finns tas diamanten i stället (designbeslut 3.4).
   */
  function upgradeStatus(game, uid) {
    const w = findWeapon(game, uid);
    if (!w) return fail('missing');
    const plus = w.item.plus || 0;
    if (plus >= UPGRADE.maxPlus) return fail('maxed', { plus });
    const next = plus + 1;
    let cost = UPGRADE.cost(next);
    let diamond = false;
    const short = (c) => Object.entries(c.materials).some(([m, n]) => matCount(game, m) < n);
    if (next >= 4 && short(cost)) {
      const alt = UPGRADE.cost(next, { diamond: true });
      if (!short(alt)) { cost = alt; diamond = true; }
    }
    const missing = {};
    for (const [m, n] of Object.entries(cost.materials)) if (matCount(game, m) < n) missing[m] = n - matCount(game, m);
    const goldShort = Math.max(0, cost.gold - game.gold);
    const reason = Object.keys(missing).length ? 'materials' : goldShort ? 'gold' : null;
    return { ok: !reason, reason, next, cost, diamond, missing, goldShort, weapon: w };
  }

  function upgrade(game, uid) {
    const st = upgradeStatus(game, uid);
    if (!st.ok) return st;
    game.gold -= st.cost.gold;
    takeMaterials(game, st.cost.materials);
    st.weapon.item.plus = st.next;
    return { ok: true, plus: st.next, diamond: st.diamond };
  }

  function repairCost(item) {
    const def = ITEMS[item.id];
    if (def.category !== 'weapon' || !def.uses || def.monsterOnly) return 0;
    const lost = def.uses - (item.uses ?? def.uses);
    if (lost <= 0) return 0;
    return Math.max(1, Math.ceil((lost * def.price * TOWN.REPAIR_RATE) / def.uses));
  }

  function repair(game, uid) {
    const w = findWeapon(game, uid);
    if (!w) return fail('missing');
    const cost = repairCost(w.item);
    if (!cost) return fail('notWorn');
    if (game.gold < cost) return fail('gold', { need: cost - game.gold });
    game.gold -= cost;
    w.item.uses = ITEMS[w.item.id].uses;
    return { ok: true, cost };
  }

  /* ---------- Apoteket: bryggning och receptbok ---------- */
  /**
   * Blanda 2–3 ingredienser. En känd blandning ger sin dryck och skrivs in i
   * receptboken. En blandning utan recept förbrukar ingenting.
   * simple = bara två ingredienser och ingen avgift (Lägret, steg 6).
   */
  /** opts.simple = lägret (två ingredienser, ingen avgift, inga specialiteter); opts.town = stadens apotek. */
  function brewStatus(game, ingredients, { simple = false, town = null } = {}) {
    if (ingredients.length < 2 || ingredients.length > (simple ? 2 : 3)) return fail('brewCount');
    const need = {};
    for (const id of ingredients) need[id] = (need[id] || 0) + 1;
    const missing = {};
    for (const [m, n] of Object.entries(need)) if (matCount(game, m) < n) missing[m] = n - matCount(game, m);
    if (Object.keys(missing).length) return fail('materials', { missing });
    const key = brewKey(ingredients);
    const brew = BREWS[key];
    if (!brew) return fail('noRecipe', { key });
    // stadens specialitet: bara i den stadens apotek
    if (brew.town && (simple || brew.town !== town)) return fail('brewTown', { key, brew, town: brew.town });
    const fee = simple ? 0 : brew.fee;
    if (game.gold < fee) return fail('gold', { need: fee - game.gold, key, brew });
    if (!convoyFits(game, brew.result, 1)) return fail('convoyFull', { key, brew });
    return { ok: true, key, brew, need, fee };
  }

  function brew(game, ingredients, opts) {
    const st = brewStatus(game, ingredients, opts);
    if (!st.ok) return st;
    game.gold -= st.fee;
    takeMaterials(game, st.need);
    giveItem(game, st.brew.result, 1);
    const isNew = !game.town.recipes.includes(st.key);
    if (isNew) game.town.recipes.push(st.key);
    return { ok: true, result: st.brew.result, key: st.key, isNew };
  }

  /* ---------- Tavernan: drycker och rykten ---------- */
  const activeBuff = (game, group) => (game.buffs || []).find((b) => BUFFS[b.id]?.group === group) || null;

  /** Köp en dryck: förstärkningen gäller nästa strid och ersätter en annan dryck. */
  function order(game, drinkId) {
    const drink = TOWN.DRINKS.find((d) => d.id === drinkId);
    if (!drink || !drink.buff) return fail('unknown');
    const current = activeBuff(game, BUFFS[drink.buff].group);
    if (current?.id === drink.buff) return fail('alreadyActive');
    if (game.gold < drink.price) return fail('gold', { need: drink.price - game.gold });
    game.gold -= drink.price;
    if (current) game.buffs = game.buffs.filter((b) => b !== current);
    game.buffs.push({ id: drink.buff });
    return { ok: true, replaced: current?.id || null };
  }

  /** Ett rykte (10 G): nästa man inte hört. När alla är hörda kostar det inget. */
  function rumor(game) {
    const drink = TOWN.DRINKS.find((d) => d.id === 'rumor');
    const next = TOWN.RUMORS.find((r) => !game.town.rumors.includes(r));
    if (!next) return fail('noRumors');
    if (game.gold < drink.price) return fail('gold', { need: drink.price - game.gold });
    game.gold -= drink.price;
    game.town.rumors.push(next);
    return { ok: true, id: next };
  }

  /* ---------- Tavernan: rekrytering ---------- */
  /** Liten deterministisk slumpgenerator (samma urval hela dygnet). */
  function seeded(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const fallenIds = (game) => new Set((game.fallen || []).map((f) => f.id));

  /**
   * Dygnets urval i tavernan: fyra hjältar som kan hyras. Urvalet byts varje
   * dygn; den som hyrs lämnar platsen tom resten av dygnet.
   */
  function lineup(game) {
    const fallen = fallenIds(game);
    const pool = ROSTER.filter((c) => c.recruit === 'tavern' && !fallen.has(c.id)).map((c) => c.id);
    const rand = seeded(game.day * 7919 + 17);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    // hyrda hjältar räknas med i urvalet så att de andra står kvar på sina platser
    return pool.slice(0, TOWN.TAVERN.lineup).map((id) => ({ id, hired: !!game.roster[id] }));
  }

  const recruitPrice = (id) => RECRUIT_PRICE[ROSTER_BY_ID[id]?.rarity] || 0;

  function hire(game, id) {
    const def = ROSTER_BY_ID[id];
    if (!def || def.recruit !== 'tavern') return fail('unknown');
    if (game.roster[id]) return fail('hired');
    if (!lineup(game).some((e) => e.id === id)) return fail('notHere');
    const price = recruitPrice(id);
    if (game.gold < price) return fail('gold', { need: price - game.gold });
    game.gold -= price;
    G.recruit(game, id);
    return { ok: true, price, inParty: game.party.includes(id) };
  }

  /* ---------- Gillet ---------- */
  /**
   * Övernatta i gillet: tiden går fram till nästa gryning (nytt dygn, nytt
   * urval i tavernan och nytt väder) och alla hjältar vilar upp sig.
   */
  /**
   * Övernatta i gillet till gryningen (TOWN.INN). care = false: en natt i säng ger
   * upp till 75 % HP (lägerelden når samma tak, men 25 % per vila). care = true:
   * full HP för alla hjältar. Returnerar { ok, day, weather, price, healed } eller { ok: false, reason, need }.
   */
  function stayNight(game, { care = false } = {}) {
    const price = care ? TOWN.INN.care : TOWN.INN.sleep;
    if (game.gold < price) return { ok: false, reason: 'gold', need: price - game.gold };
    game.gold -= price;
    const before = new Map(Object.values(game.roster).map((u) => [u.id, u.hp]));
    let steps = 0;
    do {
      G.advanceTime(game);
      steps++;
    } while (game.timeOfDay !== 'dawn' && steps < 4);
    if (care) G.healAll(game);
    else G.restHeal(game, { pct: 100 });
    FOE.world?.rollWeather(game, game.location);
    const healed = Object.values(game.roster).filter((u) => u.hp > (before.get(u.id) ?? u.hp)).length;
    return { ok: true, day: game.day, weather: game.currentWeather, price, healed, hurt: G.hurtHeroes(game).length };
  }

  FOE.town = {
    stayNight,
    convoyFits, takeMaterials, buy, stockLeft, restockIn, sellables, sell,
    craftStatus, craft, weapons, upgradeStatus, upgrade, repairCost, repair,
    brewStatus, brew, activeBuff, order, rumor,
    lineup, recruitPrice, hire,
  };
})(window.FOE = window.FOE || {});
