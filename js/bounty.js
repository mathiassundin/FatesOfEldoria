/**
 * bounty.js – Sidouppdragen på anslagstavlorna (steg 9, data/bounties.js, GDD 7).
 *
 * Tillståndet i game.bounty:
 *   active  det antagna uppdraget eller null:
 *           { key, board, kind, at, level, seed, gold, item, outlaw?, special? }
 *   taken   nycklar för dygnets uppdrag som redan är antagna eller klara (de syns inte igen)
 *   day     dygnet som taken gäller
 *   done    antal klarade uppdrag
 *
 * Tavlans uppdrag räknas fram ur dygnet, tavlan och sparfilens frö, så att de är
 * desamma hela dygnet utan att sparas. Bara ett uppdrag i taget: att ta ett nytt
 * överger det gamla (utan straff).
 *
 * Striden byggs som ett bakhåll (js/world.js makeAmbush) på uppdragets plats och
 * anpassas efter sorten: fler fiender i lägret, en efterlyst ledare, vågor att
 * överleva eller en handelsman att eskortera.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const W = FOE.world;
  const BT = D.BOUNTIES;
  const NODES = D.WORLD.NODES;

  /* ---------- Slump med frö ---------- */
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

  /* ---------- Tillstånd ---------- */
  function state(game) {
    if (!game.bounty || typeof game.bounty !== 'object') game.bounty = { active: null, taken: [], day: game.day, done: 0 };
    if (game.bounty.day !== game.day) {
      game.bounty.day = game.day;
      game.bounty.taken = [];
    }
    return game.bounty;
  }

  const active = (game) => game.bounty?.active || null;
  /** Platsen där det antagna uppdraget väntar, eller null. */
  const target = (game) => active(game)?.at || null;

  /* ---------- Tavlan ---------- */
  /** Platser inom tavlans räckvidd där ett uppdrag kan utkämpas (inte städer eller dungeons). */
  function spotsNear(game, board) {
    const range = BT.BOARDS[board].range;
    const allow = (id) => !FOE.story?.lockOf(game, id);
    const storyAt = FOE.story?.next(game) ? D.BATTLES[FOE.story.next(game)].at : null;
    const dist = new Map([[board, 0]]);
    const queue = [board];
    while (queue.length) {
      const cur = queue.shift();
      if (dist.get(cur) >= range) continue;
      for (const n of W.neighborsOf(cur)) {
        if (dist.has(n) || !allow(n)) continue;
        dist.set(n, dist.get(cur) + 1);
        queue.push(n);
      }
    }
    return [...dist.keys()].filter((id) => id !== board && id !== storyAt && ['trade', 'cross', 'camp', 'village'].includes(NODES[id].kind));
  }

  /** Belöningen för ett uppdrag på en viss nivå. */
  function rewardFor(kind, level) {
    const gold = Math.round((BT.GOLD.base + BT.GOLD.perLevel * level) * BT.KINDS[kind].pay);
    const item = BT.ITEMS.find((it) => level <= it.upTo).id;
    return { gold, item };
  }

  /**
   * Dygnets uppdrag på tavlan: [{ key, board, kind, at, level, seed, gold, item, outlaw? }].
   * Uppdrag som redan är antagna eller klara i dag är borta.
   */
  function offers(game, board) {
    if (!BT.BOARDS[board]) return [];
    const st = state(game);
    const spots = spotsNear(game, board);
    if (!spots.length) return [];
    const rng = prng(hash(`${game.createdAt}|${board}|${game.day}`));
    const pick = (list) => list[Math.floor(rng() * list.length)];
    const avg = W.partyLevel(game);
    const out = [];
    const kinds = [...BT.KIND_ORDER].sort(() => rng() - 0.5);
    for (let i = 0; i < BT.OFFERS; i++) {
      const kind = kinds[i % kinds.length];
      // GDD 7: AvgPartyLevel ± 1
      const level = Math.max(1, avg + Math.floor(rng() * 3) - 1);
      const offer = {
        key: `${game.day}:${board}:${i}`, board, kind, at: pick(spots), level,
        seed: Math.floor(rng() * 2147483646) + 1, ...rewardFor(kind, level),
      };
      if (kind === 'wanted') offer.outlaw = pick(BT.OUTLAWS);
      if (!st.taken.includes(offer.key)) out.push(offer);
    }
    // särskilda efterlysningar (Soren, 0.11) sitter överst tills hjälten har anslutit
    for (const [id, sp] of Object.entries(BT.SPECIAL)) {
      if (sp.board !== board || FOE.game.hasMet(game, sp.hero) || (FOE.story?.chapter(game) ?? 0) < sp.chapter) continue;
      const r = prng(hash(`${game.createdAt}|${id}|${game.day}`));
      const level = avg + sp.levelPlus;
      const offer = {
        key: `${game.day}:${board}:${id}`, board, kind: 'wanted', at: spots[Math.floor(r() * spots.length)], level,
        seed: Math.floor(r() * 2147483646) + 1, ...rewardFor('wanted', level), outlaw: sp.outlaw, special: id,
      };
      if (!st.taken.includes(offer.key)) out.unshift(offer);
    }
    return out;
  }

  /** Ta ett uppdrag från tavlan. Ett tidigare uppdrag överges. Returnerar { ok, reason, dropped }. */
  function accept(game, board, key) {
    const offer = offers(game, board).find((o) => o.key === key);
    if (!offer) return { ok: false, reason: 'gone' };
    const st = state(game);
    const dropped = st.active;
    st.active = offer;
    st.taken.push(key);
    return { ok: true, offer, dropped };
  }

  /** Överge det antagna uppdraget. */
  function abandon(game) {
    const st = state(game);
    const was = st.active;
    st.active = null;
    return { ok: !!was, offer: was };
  }

  /** Uppdragets rubrik (texterna står i locales: bounty.kinds.<sort>.title). */
  function title(game, offer = active(game)) {
    if (!offer) return '';
    const place = NODES[offer.at].name || FOE.i18n.t(`world.kindsIndef.${NODES[offer.at].kind}`);
    return FOE.i18n.t(`bounty.kinds.${offer.kind}.title`, { place, name: offer.outlaw || '' });
  }

  /* ---------- Striden ---------- */
  /**
   * Bygg striden för det antagna uppdraget (truppen står på platsen). Samma frö ger
   * samma strid, så ett nytt försök möter samma karta.
   */
  function battle(game) {
    const offer = active(game);
    if (!offer || game.location !== offer.at) return null;
    const kind = BT.KINDS[offer.kind];
    const def = W.makeAmbush(game, { seed: offer.seed });
    const rng = prng(offer.seed ^ 0x5bd1e995);
    const region = W.regionOf(offer.at);
    const H = def.map.length;
    const Wd = def.map[0].length;
    const free = (x0, x1) => {
      const cells = [];
      for (let y = 0; y < H; y++) for (let x = x0; x <= x1; x++) {
        if ('.,Tr'.includes(def.map[y][x]) && !def.enemies.some((e) => e.x === x && e.y === y) && !def.deploy.starts.some(([sx, sy]) => sx === x && sy === y)) cells.push([x, y]);
      }
      return cells;
    };
    const take = (cells) => cells.splice(Math.floor(rng() * cells.length), 1)[0];
    const pick = (list) => list[Math.floor(rng() * list.length)];
    const enemyAt = ([x, y], extra = {}) => {
      const tpl = pick(region.enemies.filter((e) => e !== 'cutpurse'));
      return { tpl, level: Math.max(D.ENEMIES[tpl].level, offer.level - (rng() < 0.5 ? 1 : 0)), x, y, ai: 'aggressive', ...extra };
    };
    // fienderna följer uppdragets nivå (truppens snitt ± 1), inte regionens påslag
    def.enemies = def.enemies.filter((e) => e.tpl !== 'cutpurse').map((e) => ({ ...e, level: Math.max(D.ENEMIES[e.tpl].level, offer.level - (rng() < 0.5 ? 1 : 0)) }));
    if (kind.extra > 0) {
      const cells = free(Wd - 4, Wd - 1);
      for (let i = 0; i < kind.extra && cells.length; i++) def.enemies.push(enemyAt(take(cells)));
    } else if (kind.extra < 0) def.enemies.splice(def.enemies.length + kind.extra, -kind.extra);

    switch (offer.kind) {
      case 'camp': {
        // tält och lägereld bland fienderna
        const cells = free(Wd - 5, Wd - 2);
        if (cells.length) { const [x, y] = take(cells); def.props = [...(def.props || []), { id: 'campfire', x, y }]; }
        if (cells.length) { const [x, y] = take(cells); def.props.push({ id: 'crates_sacks', x, y }); }
        break;
      }
      case 'wanted': {
        // ledaren står längst bort med livvakter omkring sig
        const lead = def.enemies[0];
        const tpl = region.enemies.includes('bandit_rider') ? 'bandit_rider' : region.enemies[0];
        Object.assign(lead, { tpl, level: offer.level + kind.bossLevel, ai: 'boss', boss: true, elite: true, name: offer.outlaw });
        def.objective = { type: 'boss' };
        break;
      }
      case 'survive': {
        def.objective = { type: 'survive', turns: kind.turns };
        const edge = free(Wd - 1, Wd - 1);
        def.triggers = [2, 3, 4].map((turn) => ({
          turn, side: 'enemy', spawn: [0, 1].map(() => edge.length && enemyAt(edge[Math.floor(rng() * edge.length)])).filter(Boolean),
        }));
        break;
      }
      case 'escort': {
        // handelsmannen står vid vägen till vänster och ska ut över högerkanten
        const [x, y] = def.deploy.starts.shift();
        def.escort = { tpl: 'merchant', x, y, level: offer.level };
        def.objective = { type: 'escort' };
        def.deploy.max = Math.min(def.deploy.max, def.deploy.starts.length);
        // ett par fiender dyker upp från sidorna längs vägen
        const top = free(4, 8).filter(([, cy]) => cy === 0);
        const bottom = free(4, 8).filter(([, cy]) => cy === H - 1);
        def.triggers = [{ turn: 2, side: 'enemy', spawn: [top, bottom].filter((c) => c.length).map((c) => enemyAt(pick(c))) }];
        break;
      }
      default:
    }
    def.kind = 'bounty';
    def.bounty = offer.kind;
    def.nameParams = { name: title(game, offer) };
    def.rewards = { gold: offer.gold, items: [offer.item] };
    // särskild efterlysning: hjälten dyker upp ur skuggorna mitt på kartan och ansluter efteråt
    const sp = offer.special && BT.SPECIAL[offer.special];
    if (sp && !FOE.game.hasMet(game, sp.hero)) {
      const lead = def.enemies.find((e) => e.boss) || def.enemies[0];
      def.triggers = [...(def.triggers || []), {
        turn: 2, side: 'player', scene: `bounty_${offer.special}`,
        allies: [{ ref: sp.hero, x: Math.max(0, Math.floor(Wd / 2) - 1), y: lead ? lead.y : Math.floor(H / 2), ai: 'aggressive' }],
      }];
      def.rewards.recruit = [sp.hero];
      def.scenes = { intro: `bounty_${offer.special}_intro`, victory: `bounty_${offer.special}_victory` };
    }
    D.checkBattle('bounty', def);
    return def;
  }

  /** Efter en vunnen uppdragsstrid (js/battle.js applyVictory): uppdraget är klart. */
  function afterVictory(game, def) {
    const st = state(game);
    const offer = st.active;
    if (!offer) return null;
    st.active = null;
    st.done += 1;
    return { name: title(game, offer), kind: def.bounty, done: st.done };
  }

  /* ---------- Sparfilen ---------- */
  function validate(g, err) {
    const b = g.bounty;
    if (b == null) return;
    const isInt = (n, min = 0) => Number.isInteger(n) && n >= min;
    if (typeof b !== 'object' || !Array.isArray(b.taken) || !isInt(b.day, 1) || !isInt(b.done)) { err('invalid bounty'); return; }
    const a = b.active;
    if (a != null && (typeof a !== 'object' || !BT.KINDS[a.kind] || !NODES[a.at] || !BT.BOARDS[a.board]
      || !isInt(a.level, 1) || !isInt(a.seed, 1) || !isInt(a.gold) || !D.ITEMS[a.item]
      || (a.special != null && !BT.SPECIAL[a.special]))) err('invalid bounty offer');
  }

  function migrate(g) {
    if (g.bounty != null && typeof g.bounty !== 'object') g.bounty = null;
  }

  FOE.bounty = { state, active, target, offers, accept, abandon, title, battle, afterVictory, validate, migrate };
})(window.FOE = window.FOE || {});
