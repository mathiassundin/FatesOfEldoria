/**
 * camp.js – Lägrets regler (steg 6, tillägget §5, GDD 5.7, designbeslut 3.7).
 *
 *   Truppen      byt hjältar mellan aktiva truppen (max 6) och reserven
 *   Reserven     vila (supportpoäng), träning (XP och lägerskills) eller ärenden
 *   Visor        en musiker spelar en visa: förstärkning i 3 strider eller 3 dygn
 *   Matlagning   kött eller fisk och ett tillbehör: förstärkning i nästa strid
 *   Bryggning    enkla drycker av två ingredienser, utan avgift (receptboken delas)
 *   Support Lite poäng per par, ranker C/B/A och lägerelds-samtal
 *
 * Funktionerna ändrar spelstatus och returnerar { ok, reason } som stadens regler.
 * afterBattle() anropas av battle.applyVictory efter varje vunnen strid.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const G = FOE.game;
  const T = FOE.town;
  const { CAMP, SKILLS, ROSTER_BY_ID, MAX_ACTIVE_PARTY } = D;

  const fail = (reason, extra = {}) => ({ ok: false, reason, ...extra });
  const between = (rng, [lo, hi]) => lo + Math.floor(rng() * (hi - lo + 1));
  const LOG_MAX = 8;

  /* ---------- Truppen och reserven ---------- */
  const errandOf = (game, id) => game.camp.errands.find((e) => e.id === id) || null;
  const isAlive = (game, id) => !!game.roster[id] && game.roster[id].alive !== false;

  /** Hjältar i reserven (inte i truppen, inte på ärende) med vad de gör. */
  function reserve(game) {
    return Object.keys(game.roster)
      .filter((id) => isAlive(game, id) && !game.party.includes(id) && !errandOf(game, id))
      .map((id) => ({ id, activity: game.camp.training[id] ? 'train' : 'rest' }));
  }

  function toParty(game, id) {
    if (!isAlive(game, id)) return fail('missing');
    if (game.party.includes(id)) return fail('inParty');
    if (errandOf(game, id)) return fail('onErrand');
    if (game.party.length >= MAX_ACTIVE_PARTY) return fail('partyFull', { max: MAX_ACTIVE_PARTY });
    game.party.push(id);
    delete game.camp.training[id];
    return { ok: true };
  }

  function toReserve(game, id) {
    if (!game.party.includes(id)) return fail('notInParty');
    if (game.party.length <= 1) return fail('lastHero');
    game.party = game.party.filter((x) => x !== id);
    return { ok: true };
  }

  /** Träna eller vila (bara hjältar i reserven). */
  function setTraining(game, id, on) {
    if (!reserve(game).some((r) => r.id === id)) return fail('notReserve');
    if (on) game.camp.training[id] = true;
    else delete game.camp.training[id];
    return { ok: true };
  }

  /** Nästa lägerskill som träningen låser upp (null när alla är klara). */
  /** Nästa skill som träningen lär ut: lägerskillsen, sedan de fällda bossarnas (steg 8). */
  function nextCampSkill(unit, game = null) {
    const pool = [...CAMP.CAMP_SKILLS, ...(FOE.dungeon && game ? FOE.dungeon.bossSkills(game) : [])];
    return pool.find((id) => !G.skillStatus(unit, id).unlocked) || null;
  }

  /* ---------- Ärenden ---------- */
  function errandStatus(game, id, kind) {
    if (!CAMP.ERRANDS[kind]) return fail('unknown');
    if (!reserve(game).some((r) => r.id === id)) return fail('notReserve');
    if (game.camp.errands.length >= CAMP.MAX_ERRANDS) return fail('errandsFull', { max: CAMP.MAX_ERRANDS });
    return { ok: true };
  }

  function sendErrand(game, id, kind) {
    const st = errandStatus(game, id, kind);
    if (!st.ok) return st;
    delete game.camp.training[id];
    game.camp.errands.push({ id, kind, left: CAMP.ERRANDS[kind].battles });
    return { ok: true };
  }

  /** Kalla hem en hjälte i förtid: inga fynd. */
  function recall(game, id) {
    if (!errandOf(game, id)) return fail('notOnErrand');
    game.camp.errands = game.camp.errands.filter((e) => e.id !== id);
    return { ok: true };
  }

  function pick(rng, pool) {
    const total = pool.reduce((s, [, w]) => s + w, 0);
    let r = rng() * total;
    for (const [id, w] of pool) { r -= w; if (r < 0) return id; }
    return pool[pool.length - 1][0];
  }

  /** Fynden från ett ärende: { gold, materials }. */
  function rollErrand(kind, heroId, rng = Math.random) {
    const e = CAMP.ERRANDS[kind];
    const materials = {};
    const forager = e.forage && CAMP.FORAGERS.includes(heroId);
    for (const [what, lo, hi] of e.loot || []) {
      let n = between(rng, [lo, hi]);
      if (forager) n = Math.ceil(n * 1.5);
      for (let i = 0; i < n; i++) {
        const id = CAMP.POOLS[what] ? pick(rng, CAMP.POOLS[what]) : what;
        materials[id] = (materials[id] || 0) + 1;
      }
    }
    let gold = e.gold ? between(rng, e.gold) : 0;
    // Talias signatur (+20 % guld) gäller även hennes ärenden
    const sig = ROSTER_BY_ID[heroId]?.signature;
    const pct = (sig && SKILLS[sig]?.effect?.goldBonusPct) || 0;
    if (gold && pct) gold = Math.floor((gold * (100 + pct)) / 100);
    return { gold, materials };
  }

  /* ---------- Support Lite ---------- */
  /**
   * Lägg till supportpoäng för ett par. Når paret en ny rank köas ett
   * lägerelds-samtal. Returnerar den nya ranken eller null.
   */
  function addSupport(game, a, b, n) {
    if (!a || !b || a === b || !n) return null;
    const key = G.supportKey(a, b);
    const before = game.supports[key] || 0;
    const after = Math.min(CAMP.SUPPORT.max, before + n);
    if (after === before) return null;
    game.supports[key] = after;
    const r0 = D.supportRank(before);
    const r1 = D.supportRank(after);
    if (r1 && r1 !== r0) {
      const [x, y] = key.split('_');
      game.camp.talks.push({ a: x, b: y, rank: r1, seen: false });
      return r1;
    }
    return null;
  }

  /** Alla par med poäng (för lägrets översikt), högst först. */
  function supportList(game) {
    return Object.entries(game.supports || {})
      .filter(([, p]) => p > 0)
      .map(([key, points]) => {
        const [a, b] = key.split('_');
        const rank = D.supportRank(points);
        const next = CAMP.SUPPORT.ranks.find(([, min]) => min > points) || null;
        return { key, a, b, points, rank, next: next ? { rank: next[0], need: next[1] } : null };
      })
      .filter((p) => ROSTER_BY_ID[p.a] && ROSTER_BY_ID[p.b])
      .sort((x, y) => y.points - x.points || x.key.localeCompare(y.key));
  }

  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  /**
   * Vilket samtal ett par får vid en rank: { id, first, second }. Partnerpar har
   * egna samtal. Annars väljs en mall efter taggar (den med taggen talar först)
   * eller gemensamt element, och bara om ingen passar en allmän.
   */
  function talkFor(a, b, rank) {
    const key = G.supportKey(a, b);
    if (CAMP.PARTNER_TALKS.includes(key)) {
      const [x, y] = key.split('_');
      return { id: `${key}_${rank}`, first: x, second: y };
    }
    const A = ROSTER_BY_ID[a];
    const B = ROSTER_BY_ID[b];
    const matches = [];
    for (const tpl of CAMP.TALKS) {
      if (tpl.rank !== rank) continue;
      if (tpl.tag) {
        if (A.tags.includes(tpl.tag)) matches.push({ id: tpl.id, first: a, second: b });
        else if (B.tags.includes(tpl.tag)) matches.push({ id: tpl.id, first: b, second: a });
      } else if (tpl.sameElement && A.element === B.element) {
        matches.push({ id: tpl.id, first: a, second: b });
      }
    }
    if (!matches.length) {
      const any = CAMP.TALKS.find((x) => x.rank === rank && !x.tag && !x.sameElement);
      return { id: any.id, first: a, second: b };
    }
    return matches[hash(`${key}:${rank}`) % matches.length];
  }

  function markTalkSeen(game, index) {
    const talk = game.camp.talks[index];
    if (!talk) return fail('missing');
    talk.seen = true;
    return { ok: true };
  }

  /* ---------- Visor ---------- */
  /** Musiker som kan spela (levande, inte på ärende), högst nivå först. */
  function musicians(game) {
    return Object.values(game.roster)
      .filter((u) => u.alive !== false && ROSTER_BY_ID[u.id]?.musician && !errandOf(game, u.id))
      .sort((x, y) => y.level - x.level);
  }

  const activeOf = (game, group) => (game.buffs || []).find((x) => D.buffDef(x)?.group === group) || null;

  function songStatus(game, songId) {
    const song = CAMP.SONGS[songId];
    if (!song) return fail('unknown');
    const player = musicians(game).find((u) => u.level >= song.level) || null;
    if (!musicians(game).length) return fail('noMusician');
    if (!player) return fail('songLevel', { level: song.level });
    if (activeOf(game, 'song')?.id === song.buff) return fail('alreadyActive', { player: player.id });
    if (game.camp.songDay === game.day) return fail('sangToday', { player: player.id });
    return { ok: true, player: player.id };
  }

  /**
   * Spela en visa: förstärkningen ersätter en tidigare visa. Lägerreaktion
   * (konceptbild 18): en hjälte i truppen får +10 support med musikern.
   */
  function sing(game, songId, rng = Math.random) {
    const st = songStatus(game, songId);
    if (!st.ok) return st;
    const song = CAMP.SONGS[songId];
    const replaced = activeOf(game, 'song');
    game.buffs = game.buffs.filter((x) => x !== replaced);
    game.buffs.push({ id: song.buff, battles: CAMP.SONG_DURATION.battles, until: G.timeIndex(game) + CAMP.SONG_DURATION.steps, by: st.player });
    game.camp.songDay = game.day;
    const listeners = game.party.filter((id) => id !== st.player && isAlive(game, id));
    const listener = listeners.length ? listeners[Math.floor(rng() * listeners.length)] : null;
    const rankUp = listener ? addSupport(game, st.player, listener, CAMP.SONG_SUPPORT) : null;
    return { ok: true, player: st.player, listener, rankUp, replaced: replaced ? D.buffDef(replaced).song : null };
  }

  /** Visan som gäller nu: { song, battles, days, player } eller null (player: musikern, om den är känd). */
  function activeSong(game) {
    const x = activeOf(game, 'song');
    if (!x) return null;
    const stepsLeft = Math.max(0, (x.until ?? 0) - G.timeIndex(game));
    return { song: D.buffDef(x).song, battles: x.battles ?? 1, days: Math.ceil(stepsLeft / G.TIMES.length), player: typeof x.by === 'string' ? x.by : null };
  }

  /* ---------- Matlagning ---------- */
  function cookStatus(game, main, side = null) {
    if (!main) return fail('pickMain');
    if (!CAMP.MEAL_MAINS[main] || (side && !CAMP.MEAL_SIDES[side])) return fail('unknown');
    const missing = {};
    if ((game.materials[main] || 0) < 1) missing[main] = 1;
    if (side && (game.materials[side] || 0) < 1) missing[side] = 1;
    if (Object.keys(missing).length) return fail('materials', { missing });
    if (game.camp.cookedAt === G.timeIndex(game)) return fail('alreadyAte');
    return { ok: true };
  }

  /** Laga en måltid: ersätter en tidigare måltid och gäller nästa strid. */
  function cook(game, main, side = null) {
    const st = cookStatus(game, main, side);
    if (!st.ok) return st;
    const need = { [main]: 1 };
    if (side) need[side] = 1;
    T.takeMaterials(game, need);
    const replaced = activeOf(game, 'meal');
    game.buffs = game.buffs.filter((x) => x !== replaced);
    game.buffs.push(side ? { id: 'meal', main, side } : { id: 'meal', main });
    game.camp.cookedAt = G.timeIndex(game);
    return { ok: true, replaced: !!replaced };
  }

  const activeMeal = (game) => {
    const x = activeOf(game, 'meal');
    return x ? { main: x.main, side: x.side || null } : null;
  };

  /* ---------- Bryggning (två ingredienser, utan avgift) ---------- */
  const brewStatus = (game, ingredients) => T.brewStatus(game, ingredients, { simple: true });
  const brew = (game, ingredients) => T.brew(game, ingredients, { simple: true });

  /* ---------- Efter en vunnen strid ---------- */
  function pushLog(game, entry) {
    game.camp.log.unshift({ day: game.day, ...entry });
    if (game.camp.log.length > LOG_MAX) game.camp.log.length = LOG_MAX;
  }

  /**
   * Efter seger (battle.applyVictory):
   *   1. Supportpoängen från striden skrivs in (ranker och samtal).
   *   2. Hjältar i reserven som tränar får 25 % av stridens snitt-XP och
   *      träningsmätaren +20 %. Full mätare låser upp nästa lägerskill.
   *   3. Hjältar som vilar i reserven får +1 support med varandra.
   *   4. Ärendena räknar ned. Den som är klar kommer hem med fynden.
   * Returnerar nyheterna för segerskärmen.
   */
  function afterBattle(game, b, summary, rng = Math.random) {
    const out = { ranks: [], xp: [], skills: [], returns: [], healed: [] };
    const c = game.camp;
    // städa bort hjältar som inte längre finns (Classic)
    for (const id of Object.keys(c.training)) if (!game.roster[id]) delete c.training[id];
    for (const id of Object.keys(c.meter)) if (!game.roster[id]) delete c.meter[id];
    c.errands = c.errands.filter((e) => game.roster[e.id]);

    // 1. Support från striden
    for (const [key, n] of Object.entries(b.supportGain || {})) {
      const [x, y] = key.split('_');
      if (!game.roster[x] || !game.roster[y]) continue;
      const rank = addSupport(game, x, y, n);
      if (rank) out.ranks.push({ a: x, b: y, rank });
    }

    const deployed = new Set(b.units.filter((u) => u.side === 'player' && u.kind === 'hero').map((u) => u.ref));
    const benched = reserve(game).filter((r) => !deployed.has(r.id));

    // 2. Träning
    // andelen räknas som del av en nivå (XP:n skalas med nivån), så den passar hjältar på alla nivåer
    const parts = (summary.xp || []).map((e) => (e.gained || 0) / G.xpToNext(e.before?.level || 1));
    const avg = parts.length ? parts.reduce((s, n) => s + n, 0) / parts.length : 0;
    for (const r of benched.filter((x) => x.activity === 'train')) {
      const u = game.roster[r.id];
      const share = Math.round(avg * CAMP.TRAINING.xpShare * G.xpToNext(u.level));
      const res = share > 0 ? G.gainXp(u, share, rng) : { gained: 0, levels: [] };
      const entry = { id: r.id, gained: res.gained, levels: res.levels.map((l) => l.level), skill: null };
      const next = nextCampSkill(u, game);
      if (next) {
        c.meter[r.id] = (c.meter[r.id] || 0) + CAMP.TRAINING.step;
        if (c.meter[r.id] >= 100) {
          c.meter[r.id] = 0;
          if (!u.unlockedSkills.includes(next)) u.unlockedSkills.push(next);
          entry.skill = next;
          out.skills.push({ id: r.id, skill: next });
          pushLog(game, { type: 'skill', id: r.id, skill: next });
        }
      }
      out.xp.push(entry);
    }

    // 3. Läkning i reserven: den som vilar läker upp till full HP, den som tränar högst till 75 %
    const R = D.CAMP.RECOVERY;
    out.healed = benched.map((r) => G.healUnit(game.roster[r.id], R.reservePct, r.activity === 'rest' ? 100 : R.restCap)).filter(Boolean);

    // Vila: +1 support per par i reserven
    const resting = benched.filter((x) => x.activity === 'rest').map((x) => x.id);
    for (let i = 0; i < resting.length; i++) {
      for (let j = i + 1; j < resting.length; j++) {
        const rank = addSupport(game, resting[i], resting[j], 1);
        if (rank) out.ranks.push({ a: resting[i], b: resting[j], rank });
      }
    }

    // 4. Ärenden
    const still = [];
    for (const e of c.errands) {
      e.left -= 1;
      if (e.left > 0) { still.push(e); continue; }
      const loot = rollErrand(e.kind, e.id, rng);
      for (const [id, n] of Object.entries(loot.materials)) G.addMaterial(game, id, n);
      game.gold = Math.min(9999999, game.gold + loot.gold);
      out.returns.push({ id: e.id, kind: e.kind, ...loot });
      pushLog(game, { type: 'errand', id: e.id, kind: e.kind, gold: loot.gold, materials: loot.materials });
    }
    c.errands = still;
    for (const r of out.ranks) pushLog(game, { type: 'rank', id: r.a, other: r.b, rank: r.rank });
    return out;
  }

  FOE.camp = {
    reserve, errandOf, toParty, toReserve, setTraining, nextCampSkill,
    errandStatus, sendErrand, recall, rollErrand,
    addSupport, supportList, talkFor, markTalkSeen,
    musicians, songStatus, sing, activeSong,
    cookStatus, cook, activeMeal,
    brewStatus, brew,
    afterBattle,
  };
})(window.FOE = window.FOE || {});
