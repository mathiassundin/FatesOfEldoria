/**
 * tableBattle.js – Stridsreglerna vid spelbordet (Table Mode, designbeslut 3.14).
 *
 * Ren logik utan DOM, som js/battle.js. Striden skapas med samma
 * createBattle (enheter, eskort, fångar, förstärkningar, belöningar) och
 * avslutas med samma applyVictory/applyDefeat, så XP, byte, story, Casual och
 * Classic fungerar likadant i båda lägena. Det som skiljer:
 *
 *   - Inga rutor. Varje enhet har en plats vid bordet (seat: rad 0 = truppen,
 *     rad 1 = fienderna). Grannar vid bordet står på avstånd 1 (dist i battle.js),
 *     vilket styr support, auror, grannläkning och stänk.
 *   - Rundor: i början av varje runda gäller allt som rutnätets fasstart gör
 *     (gift, läkning, bedövning, frammaning, storyhändelser), sedan slår alla
 *     d20 + SPD om turordningen. Var och en agerar en gång per runda.
 *   - Anfall: d20 + träffbonus mot AC (data/table.js). Inga motanfall och inga
 *     räckvidder; dubbelattack finns kvar (ett slag till).
 *   - Handlingar: anfall (standard, sköldstöt, elementhugg), stav, föremål,
 *     försvar, skydda en kamrat, befria en fånge och fly.
 *   - Skydda ersätter att ställa sig emellan på rutnätet: anfall mot den som
 *     skyddas träffar beskyddaren. En befriad fånge gömmer sig först en stund.
 *
 * Alla funktioner som ändrar något returnerar händelser som bordet spelar upp.
 * Tillståndet ligger i b.table och sparas med striden (gameState.battle).
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const G = FOE.game;
  const B = FOE.battle;
  const C = B.core;
  const T = D.TABLE;
  const { ITEMS } = D;

  const PLAYER_ROW = 0;
  const ENEMY_ROW = 1;
  const SIDES = ['player', 'ally', 'enemy'];

  const onMap = C.onMap;
  const inTable = (b) => !!b?.table;
  const isPlayerSide = (u) => u.side !== 'enemy';
  /** Spelaren styr sina egna hjältar; allierade, eskorten och fienderna sköts av bordet. */
  const playerControlled = (u) => u.side === 'player' && u.kind === 'hero';
  const rowOf = (u) => (u.side === 'enemy' ? ENEMY_ROW : PLAYER_ROW);
  const roll = (b) => C.rollD20(b);
  /** Ett synligt slag (anfall, flykt): utvecklarverktyget kan bestämma det (foe.roll). */
  const visibleRoll = (b) => FOE.dice?.takeForced?.() ?? roll(b);

  /* ---------- Platser vid bordet ---------- */
  /**
   * Ge alla enheter en plats. Nya enheter (förstärkningar, frammanade, allierade
   * som ansluter) får nästa lediga plats i sin rad. Döda behåller sin plats.
   */
  function seatAll(b) {
    for (const row of [PLAYER_ROW, ENEMY_ROW]) {
      let next = Math.max(-1, ...b.units.filter((u) => u.seat?.row === row).map((u) => u.seat.col)) + 1;
      for (const u of b.units) {
        if (u.seat || rowOf(u) !== row) continue;
        u.seat = { row, col: next++ };
      }
    }
  }

  /** Truppens rad i ordning: hjältarna först (i vald ordning), sedan allierade, eskort och fångar. */
  function layoutPlayerRow(b) {
    const row = b.units.filter((u) => u.side !== 'enemy');
    const rank = (u) => (playerControlled(u) ? 0 : 1);
    row.sort((a, c) => rank(a) - rank(c) || (a.seat?.col ?? 999) - (c.seat?.col ?? 999) || a.bid - c.bid);
    row.forEach((u, i) => { u.seat = { row: PLAYER_ROW, col: i }; });
  }

  /** Fiendernas rad: i den ordning de står på kartan, bossen i mitten. */
  function layoutEnemyRow(b) {
    const foes = b.units.filter((u) => u.side === 'enemy');
    const bosses = foes.filter((u) => u.boss);
    const rest = foes.filter((u) => !u.boss).sort((a, c) => a.y - c.y || a.x - c.x);
    const mid = Math.floor(rest.length / 2);
    const row = [...rest.slice(0, mid), ...bosses, ...rest.slice(mid)];
    row.forEach((u, i) => { u.seat = { row: ENEMY_ROW, col: i }; });
  }

  /** Byt plats på två av spelarens hjältar under förberedelserna. */
  function swapSeats(b, bidA, bidB) {
    const a = B.byBid(b, bidA);
    const c = B.byBid(b, bidB);
    if (b.phase !== 'prep' || !a || !c || !playerControlled(a) || !playerControlled(c)) return false;
    [a.seat, c.seat] = [c.seat, a.seat];
    return true;
  }

  /** Ta med eller lämna en hjälte under förberedelserna (samma regler som rutnätet). */
  function setDeployed(b, game, charId, on) {
    const r = B.setDeployed(b, game, charId, on);
    if (r.ok) { seatAll(b); layoutPlayerRow(b); }
    return r;
  }

  /** Synka utrustning efter förrådskistan under förberedelserna och behåll platserna. */
  function refreshDeployed(b, game) {
    const seats = new Map(b.units.map((u) => [u.bid, u.seat]));
    B.refreshDeployed(b, game);
    for (const u of b.units) if (seats.get(u.bid)) u.seat = seats.get(u.bid);
    seatAll(b);
    layoutPlayerRow(b);
  }

  /* ---------- Skapa och starta ---------- */
  /** Rundor som handelsmannen ska överleva: efter vägen till kartans högerkant. */
  function escortRounds(b) {
    const e = b.units.find((u) => u.escort);
    if (!e) return 0;
    const tiles = Math.max(0, b.w - 1 - e.x);
    return Math.max(T.escort.min, Math.min(T.escort.max, Math.ceil(tiles / T.escort.tilesPerRound)));
  }

  /** Gör en nyskapad strid (B.createBattle) till en strid vid bordet. */
  function setup(b) {
    b.table = { v: 1, round: 0, order: [], idx: 0, init: {}, escort: { need: escortRounds(b), done: 0 } };
    seatAll(b);
    layoutPlayerRow(b);
    layoutEnemyRow(b);
    return b;
  }

  /** Förberedelserna är klara: första rundan börjar. */
  function start(b) {
    if (b.phase !== 'prep') return [];
    b.phase = 'player';
    b.turn = 1;
    FOE.chronicle?.see(b); // bestiariet (js/chronicle.js)
    const events = newRound(b);
    // den som ska skyddas men som bordet styr (Elowen i prologen) gömmer sig de
    // första T.hide rundorna, så att truppen hinner ställa sig framför
    if (T.hide > 0) {
      for (const u of B.units(b)) {
        if (u.side === 'player' || u.side === 'enemy' || !(B.defOf(b).protect || []).includes(u.ref)) continue;
        u.thideUntil = T.hide;
        events.push({ type: 'hidden', bid: u.bid, until: u.thideUntil });
      }
    }
    return events;
  }

  /**
   * En ny runda: fasstarten för alla tre sidor (gift, läkning, bedövning,
   * frammaning, storyhändelser och förstärkningar), sedan turordningen.
   */
  function newRound(b) {
    const events = [];
    b.table.round = b.turn;
    for (const u of b.units) {
      if (u.thideUntil != null && b.turn > u.thideUntil) { delete u.thideUntil; if (onMap(u)) events.push({ type: 'unhide', bid: u.bid }); }
    }
    for (const side of SIDES) {
      b.phase = side;
      // fasrubriken behövs inte vid bordet: rundan visas i stället
      events.push(...B.beginPhase(b).filter((e) => e.type !== 'phase'));
      if (b.result) break;
    }
    if (b.result) { b.phase = b.result.type; return events; }
    b.phase = 'player';
    seatAll(b);
    rollInitiative(b);
    events.unshift({ type: 'round', round: b.turn, order: b.table.order.slice() });
    return events;
  }

  /** Alla som kan agera slår d20 + SPD. Lika: högre SPD, sedan truppen före fienderna. */
  function rollInitiative(b) {
    const init = {};
    const actors = B.units(b).filter((u) => u.side !== 'captive');
    for (const u of actors) {
      const die = roll(b);
      init[u.bid] = { die, spd: B.statsOf(u).spd, total: die + B.statsOf(u).spd };
    }
    actors.sort((a, c) => init[c.bid].total - init[a.bid].total || init[c.bid].spd - init[a.bid].spd
      || (isPlayerSide(c) ? 1 : 0) - (isPlayerSide(a) ? 1 : 0) || a.bid - c.bid);
    b.table.init = init;
    b.table.order = actors.map((u) => u.bid);
    b.table.idx = 0;
  }

  /** Kan enheten agera nu? (lever, är kvar och är inte bedövad eller har redan agerat) */
  const canAct = (b, u) => !!u && onMap(u) && u.side !== 'captive' && !u.acted;

  /** Den som står på tur (null när striden är avgjord). */
  function current(b) {
    if (!inTable(b) || b.result || b.phase === 'prep') return null;
    const bid = b.table.order[b.table.idx];
    return bid != null ? B.byBid(b, bid) : null;
  }

  /** Turordningens platsnummer (1, 2, …) för en enhet i den här rundan, annars null. */
  function orderNo(b, bu) {
    const i = b.table?.order.indexOf(bu.bid) ?? -1;
    return i >= 0 ? i + 1 : null;
  }

  /**
   * Gå vidare till nästa i turordningen. Hoppar över fallna, flydda och
   * bedövade. När alla har agerat slutar rundan och en ny börjar.
   * Returnerar händelser (rundans slut och början).
   */
  function advance(b) {
    const events = [];
    if (b.result) return events;
    for (let guard = 0; guard < 400; guard++) {
      b.table.idx += 1;
      if (b.table.idx >= b.table.order.length) {
        events.push(...endRound(b));
        if (b.result) return events;
        events.push(...newRound(b));
        if (b.result) return events;
        b.table.idx = -1;
        continue;
      }
      const u = current(b);
      if (canAct(b, u)) {
        // Försvar gäller till enhetens nästa tur
        if (u.tdefend) { delete u.tdefend; events.push({ type: 'defendEnd', bid: u.bid }); }
        // Skydda likaså: beskyddaren kan välja om
        if (u.tguarding != null) { events.push({ type: 'guardEnd', bid: u.bid, target: u.tguarding }); delete u.tguarding; }
        events.push({ type: 'turn', bid: u.bid });
        return events;
      }
    }
    return events;
  }

  /** Den första i turordningen när en runda just har börjat (hoppar över bedövade). */
  function firstTurn(b) {
    b.table.idx = -1;
    return advance(b);
  }

  /** Rundan slutar: grannar vid bordet får supportpoäng, eskorten tar sig en bit närmare. */
  function endRound(b) {
    const events = [];
    C.supportNeighbours(b);
    const escort = b.units.find((u) => u.escort);
    if (escort && onMap(escort)) {
      b.table.escort.done += 1;
      events.push({ type: 'escortStep', bid: escort.bid, done: b.table.escort.done, need: b.table.escort.need });
      if (b.table.escort.done >= b.table.escort.need) {
        escort.escaped = true;
        events.push({ type: 'escape', bid: escort.bid, escort: true });
      }
    }
    B.checkEnd(b, events);
    if (!b.result) b.turn += 1;
    return events;
  }

  /* ---------- Tärningen ---------- */
  const floorDiv = (n, d) => Math.floor(n / d);
  /** Träffbonus, AC och crit-intervall för ett anfall (calc från strikeCalc). */
  function odds(calc, target) {
    const bonus = floorDiv(calc.atk, T.hit.div) + T.hit.base;
    const ac = T.ac.base + floorDiv(calc.avo, T.ac.div) + (target.tdefend ? T.defend : 0) + (target.tguarding != null ? T.guard.ac : 0);
    const critMin = 20 - Math.min(T.crit.max, floorDiv(Math.max(0, calc.crit), T.crit.per));
    // lägsta slag som träffar (2–20): en 1:a missar alltid, crit-intervallet träffar alltid
    const need = Math.max(2, Math.min(critMin, ac - bonus));
    return { bonus, ac, critMin, need, chance: (21 - need) / 20 };
  }

  /** Utfallet av ett slag: miss, snuddträff, träff, stark träff eller kritisk. */
  function tierOf(die, total, o) {
    if (die === 1) return 'fumble';
    if (die >= o.critMin) return 'crit';
    if (total < o.ac) return 'miss';
    const margin = total - o.ac;
    if (margin <= T.glancing.upTo) return 'glancing';
    if (margin >= T.strong.from) return 'strong';
    return 'hit';
  }
  const TIER_MULT = { fumble: 0, miss: 0, glancing: T.glancing.mult, hit: 1, strong: T.strong.mult, crit: T.critMult };

  /** Skadan för en nivå av träff (minst 1 vid träff om grundskadan är över 0). */
  function tierDamage(dmg, tier) {
    const mult = TIER_MULT[tier];
    if (!mult) return 0;
    return dmg > 0 ? Math.max(1, Math.floor(dmg * mult)) : 0;
  }

  /* ---------- Anfall ---------- */
  /** Vapnets kortaste räckvidd: bågar räknas som avståndsanfall (dimma, skills mot avstånd). */
  function reachOf(b, A) {
    const r = B.attackRange(b, A);
    return r ? r[0] : 1;
  }

  /** Kan enheten anfalla (har ett vapen som inte är en stav)? */
  const canAttack = (b, A) => !!B.attackRange(b, A);
  /** Gömd (en befriad fånge första rundan): går inte att anfalla. */
  const hidden = (b, u) => u.thideUntil != null && b.turn <= u.thideUntil;
  /** Mål enheten kan anfalla: alla fiender vid bordet utom de som är gömda. */
  const attackTargets = (b, A) => (canAttack(b, A) ? B.units(b).filter((t) => B.isFoe(t, A) && !hidden(b, t)) : []);
  /** Den som skyddar enheten just nu (lever och är kvar), annars null. */
  const guardOf = (b, u) => B.units(b).find((g) => g !== u && g.tguarding === u.bid && onMap(g)) || null;
  /** Vem ett anfall mot target träffar: beskyddaren om någon skyddar target. */
  function struckBy(b, A, target) {
    const g = guardOf(b, target);
    return g && B.isFoe(A, g) ? g : target;
  }

  /** Attackvalen vid bordet: standard, sköldstöt (med sköld) och elementhugg (Ödets Tärning). */
  function attackChoices(b, A) {
    const out = [{ id: 'standard', ok: true }];
    const shield = A.u.equipment.shield && ITEMS[A.u.equipment.shield.id]?.category === 'shield';
    if (shield) out.push({ id: 'bash', ok: true });
    if (B.weaponOf(A) && A.element) out.push({ id: 'element', ok: B.fatePool(b, A) >= B.ATTACKS.element.fateCost, reason: 'fate', element: A.element });
    return out;
  }

  /** Prognos för bordet: skadan, slaget som krävs och crit-intervallet. */
  function forecast(b, A, target, { choice = 'standard' } = {}) {
    const calc = C.strikeCalc(b, A, target, { role: 'attacker', dist: reachOf(b, A), choice, enemyCanCounter: false });
    const o = odds(calc, target);
    const count = A.ab?.doubleStrike || calc.spd - B.statsOf(target).spd >= C.followUpNeed(A) ? 2 : 1;
    return {
      ...o, calc, count, dmg: calc.dmg,
      glancing: tierDamage(calc.dmg, 'glancing'), strong: tierDamage(calc.dmg, 'strong'), crit: tierDamage(calc.dmg, 'crit'),
      hp: target.u.hp, max: B.maxHp(target),
    };
  }

  /**
   * Ett anfall vid bordet. opts: { choice, fate } (fate = Ödets Tärning: två
   * d20, det bästa slaget gäller). Händelser: strike med tärningen (die, bonus,
   * total, ac, tier), damage, death, xp, break …
   */
  function attack(b, A, target, { choice = 'standard', fate = false } = {}) {
    const events = [];
    if (!canAct(b, A) || !onMap(target) || !B.isFoe(A, target) || !canAttack(b, A) || hidden(b, target)) return events;
    const pick = attackChoices(b, A).find((c) => c.id === choice);
    if (!pick || !pick.ok) return events;
    const cost = (choice === 'element' ? B.ATTACKS.element.fateCost : 0) + (fate ? 1 : 0);
    if (cost > B.fatePool(b, A)) return events;
    const move = C.attackMove(A, choice);
    for (const s of C.spendFate(b, A, cost)) events.push({ type: 'fateShared', bid: A.bid, from: s.bid, amount: s.amount });
    if (fate) events.push({ type: 'fate', bid: A.bid, table: true });
    // Skydda: beskyddaren kliver emellan och tar anfallet
    const guardian = struckBy(b, A, target);
    if (guardian !== target) {
      events.push({ type: 'intercept', bid: guardian.bid, target: target.bid, from: A.bid });
      C.gainSupport(b, guardian, target); // Skydda stärker bandet (bara mellan hjältar)
      target = guardian;
    }

    // en väntande boss vaknar när någon anfaller den, träff eller inte
    if (target.side === 'enemy' && A.side !== 'enemy') target.troused = true;

    const fc = forecast(b, A, target, { choice });
    const specials = new Set();
    let swung = false;
    for (let n = 0; n < fc.count; n++) {
      if (!onMap(A) || !onMap(target) || !B.weaponOf(A)) break;
      // målet kan ha blivit bedövat eller fått Försvar emellan: räkna om AC för varje slag
      const o = odds(fc.calc, target);
      let die = visibleRoll(b);
      let die2 = null;
      if (fate) { die2 = visibleRoll(b); die = Math.max(die, die2); }
      let rerolled = false;
      if (die === 1 && C.hasEffect(A, 'rerollFumble') && !A.rerollUsed) { A.rerollUsed = true; rerolled = true; die = roll(b); }
      const total = die + o.bonus;
      const tier = tierOf(die, total, o);
      const hit = TIER_MULT[tier] > 0;
      let amount = tierDamage(fc.calc.dmg, tier);
      // prologen är spelets introduktion: där tar spelledaren i lite lättare
      if (A.side === 'enemy' && B.defOf(b).chapter === 'prologue' && amount > 0) amount = Math.max(1, Math.floor(amount * T.prologueDamage));
      swung = true;
      const before = target.u.hp;
      target.u.hp = Math.max(0, before - amount);
      let saved = false;
      if (target.u.hp === 0 && C.hasEffect(target, 'surviveLethalOnce') && !target.lethalSaved) {
        target.u.hp = 1;
        target.lethalSaved = true;
        saved = true;
      }
      const done = before - target.u.hp;
      events.push({
        type: 'strike', from: A.bid, to: target.bid, hit, crit: tier === 'crit', dmg: done, hp: target.u.hp, max: B.maxHp(target),
        effective: hit && fc.calc.effective, saved, choice, table: { die, die2, rerolled, bonus: o.bonus, total, ac: o.ac, tier, critMin: o.critMin, n },
      });
      C.wearWeapon(A, events);
      const drain = C.effectValue(A, 'drainPct');
      if (drain && done > 0 && onMap(A)) {
        const heal = Math.min(B.maxHp(A) - A.u.hp, Math.floor((done * drain) / 100));
        if (heal > 0) { A.u.hp += heal; events.push({ type: 'heal', bid: A.bid, amount: heal, hp: A.u.hp, source: 'drain' }); }
      }
      if (hit) C.onHit(b, A, target, fc.calc, done, events, specials);
      if (target.u.hp === 0) { C.kill(b, target, A, events); break; }
      if (hit && choice === 'bash' && !target.stun) {
        events.push({ type: 'stun', bid: target.bid });
        // bedövad: förlorar sin nästa tur. Har den inte agerat i rundan är det den här,
        // annars nästa runda (rundans start sköter det, som rutnätets fasstart)
        if (!target.acted) { target.acted = true; target.moved = true; events.push({ type: 'stunned', bid: target.bid }); }
        else target.stun = B.ATTACKS.bash.stun;
      }
    }
    A.acted = true;
    A.moved = true;
    if (A.side === 'player' && swung) {
      const hit = events.some((e) => e.type === 'strike' && e.from === A.bid && e.hit);
      const xp = !target.alive ? C.killXp(A, target) : hit ? C.hitXp(A, target) : C.XP.miss;
      C.grantXp(b, A, xp, fc.calc.weaponType, C.WEAPON_EXP.attack, events);
    }
    C.recordStats(b, A, move, events);
    B.checkEnd(b, events);
    return events;
  }

  /* ---------- Stav, föremål, försvar, fånge, flykt ---------- */
  /** Stav: vilka som kan läkas (vid bordet når staven alla i den egna raden). */
  /**
   * Stavens mål vid bordet. Läkning: sårade. Restore: förgiftade eller bedövade.
   * Rescue (inga rutor vid bordet): drar en kamrat i skydd bakom helaren, gömd
   * resten av rundan. Warp: en kamrat som inte agerat ännu får agera direkt efter.
   */
  function healTargets(b, healer) {
    const kind = B.staffKind(B.weaponOf(healer));
    if (!kind) return [];
    const friends = B.units(b).filter((t) => t !== healer && t.side !== 'captive' && !B.isFoe(t, healer));
    if (kind === 'heal') return friends.filter((t) => t.u.hp < B.maxHp(t));
    if (kind === 'cure') return friends.filter((t) => t.poison || t.stun);
    if (kind === 'rescue') return friends.filter((t) => !t.escort && !hidden(b, t));
    if (kind === 'warp') {
      const later = b.table.order.slice(b.table.idx + 1);
      return friends.filter((t) => t.side === 'player' && !t.acted && later.includes(t.bid));
    }
    return [];
  }

  function heal(b, healer, target) {
    const events = [];
    if (!canAct(b, healer) || !healTargets(b, healer).includes(target)) return events;
    const kind = B.staffKind(B.weaponOf(healer));
    if (kind === 'heal') {
      const amount = Math.min(B.maxHp(target) - target.u.hp, G.getDerived(healer.u).heal);
      target.u.hp += amount;
      events.push({ type: 'heal', bid: target.bid, amount, hp: target.u.hp, source: 'staff', from: healer.bid });
    } else if (kind === 'cure') {
      const was = { poison: !!target.poison, stun: !!target.stun };
      delete target.poison;
      target.stun = 0;
      events.push({ type: 'cured', bid: target.bid, from: healer.bid, ...was });
    } else if (kind === 'rescue') {
      target.thideUntil = b.turn;
      events.push({ type: 'staffMove', kind, bid: target.bid, by: healer.bid });
    } else if (kind === 'warp') {
      // kamraten flyttas fram i turordningen och agerar direkt efter helaren
      const order = b.table.order;
      order.splice(order.indexOf(target.bid), 1);
      order.splice(b.table.idx + 1, 0, target.bid);
      events.push({ type: 'staffMove', kind, bid: target.bid, by: healer.bid });
    }
    C.recordStats(b, healer, `h:${healer.u.equipment?.weapon?.id || 'staff'}`, events);
    C.wearWeapon(healer, events);
    healer.acted = true;
    healer.moved = true;
    C.gainSupport(b, healer, target);
    C.grantXp(b, healer, C.XP.heal, 'staff', C.WEAPON_EXP.staff, events);
    return events;
  }

  const usableItems = (bu) => B.usableItems(bu);
  function useItem(b, bu, index) {
    if (!canAct(b, bu)) return [];
    return B.useItem(b, bu, index);
  }

  /** Försvar: +T.defend AC till enhetens nästa tur. */
  function defend(b, bu) {
    if (!canAct(b, bu)) return [];
    bu.tdefend = true;
    bu.acted = true;
    bu.moved = true;
    return [{ type: 'defend', bid: bu.bid, ac: T.defend }];
  }

  /** Kamrater hjälten kan skydda: levande på truppens sida, inte sig själv och inte fångar. */
  function guardTargets(b, bu) {
    if (!bu || !playerControlled(bu)) return [];
    return B.units(b).filter((t) => t !== bu && t.side !== 'captive' && t.side !== 'enemy' && !t.escaped && !B.isFoe(t, bu));
  }

  /** Skydda: hjälten ställer sig framför target till sin nästa tur (+T.guard.ac AC). */
  function guard(b, bu, target) {
    if (!canAct(b, bu) || !guardTargets(b, bu).includes(target)) return [];
    bu.tguarding = target.bid;
    bu.acted = true;
    bu.moved = true;
    return [{ type: 'guard', bid: bu.bid, target: target.bid, ac: T.guard.ac }];
  }

  /** Fångar som går att befria (vid rutnätet: stå bredvid; vid bordet: en handling). */
  const captives = (b) => b.units.filter((u) => u.side === 'captive' && onMap(u));

  function free(b, bu, captive) {
    const events = [];
    if (!canAct(b, bu) || !playerControlled(bu) || captive?.side !== 'captive' || !onMap(captive)) return events;
    captive.side = 'ally';
    events.push({ type: 'freed', bid: captive.bid });
    const scene = (B.defOf(b).captives || []).find((x) => x.ref === captive.ref)?.scene;
    if (scene) events.push({ type: 'scene', id: scene });
    bu.acted = true;
    bu.moved = true;
    // den befriade ansluter i nästa runda och kryper undan så länge: ingen kan anfalla
    // den resten av rundan och T.hide rundor till (då hinner truppen skydda den)
    captive.acted = true;
    captive.thideUntil = b.turn + T.hide;
    events.push({ type: 'hidden', bid: captive.bid, until: captive.thideUntil });
    return events;
  }

  /**
   * Får truppen fly? Inte i prologen och inte från storyns bossar. I arenan
   * heter det "ge upp" (arenaGiveUp). Annars som rutnätets förlust: bakhållet
   * lämnas, dungeonen flys och storyn försöks igen senare.
   */
  function canFlee(b) {
    const def = B.defOf(b);
    if (def.chapter === 'prologue') return false;
    if (def.kind === 'story' && def.objective?.type === 'boss') return false;
    return true;
  }

  function flee(b, bu) {
    const events = [];
    if (!canAct(b, bu) || !playerControlled(bu) || !canFlee(b)) return events;
    const arena = B.defOf(b).kind === 'arena';
    // i arenan ger man upp utan tärning
    const die = arena ? null : visibleRoll(b);
    const ok = arena || die >= T.flee.need;
    events.push({ type: 'flee', bid: bu.bid, die, need: T.flee.need, ok, arena });
    bu.acted = true;
    bu.moved = true;
    if (ok) {
      b.result = { type: 'defeat', reason: 'fled' };
      b.phase = 'defeat';
      events.push({ type: 'end', result: b.result });
    }
    return events;
  }

  /**
   * Efter en lyckad flykt: i Classic dör de som redan har fallit (annars vore
   * flykten ett sätt att slippa permadeath, designbeslut 3.14). Sedan som en
   * förlust: inget annat från striden sparas. Returnerar { fallen }.
   */
  function applyFlee(game, b) {
    const def = B.defOf(b);
    const fallen = [];
    if (game.mode === 'classic' && !def.nonLethal) {
      for (const ref of new Set(b.fallen || [])) {
        if (!game.roster[ref]) continue;
        delete game.roster[ref];
        game.party = game.party.filter((id) => id !== ref);
        game.fallen.push({ id: ref, battle: b.id, day: game.day });
        fallen.push(ref);
      }
    }
    B.applyDefeat(game);
    return { fallen };
  }

  /** Före segern: kistor som ingen öppnade följer med bytet (vid bordet finns inga rutor att gå till). */
  function collectChests(b) {
    const out = [];
    for (const c of Object.values(b.chests || {})) {
      if (c.opened) continue;
      c.opened = true;
      C.collectLoot(b, { gold: c.gold || 0, item: c.item || null });
      out.push({ gold: c.gold || 0, item: c.item || null });
    }
    return out;
  }

  /* ---------- Bordets AI (fiender, allierade) ---------- */
  /**
   * Väntar fienden fortfarande? En väktare vaknar i rundan wake (högst T.guardWake).
   * En boss som står still på rutnätet låter sina hantlangare sköta striden: den
   * väntar tills någon i truppen anfallit den, även om den blir ensam kvar.
   */
  function sleeping(b, u) {
    if (u.side !== 'enemy') return false;
    if (u.ai === 'guard') return b.turn < Math.min(T.guardWake, u.wake || T.guardWake);
    if (u.ai === 'boss') return !u.troused;
    return false;
  }

  /**
   * Välj och gör en handling för en enhet som bordet styr. Helare läker den
   * som är mest skadad (under 75 %). Annars anfaller den målet med bäst
   * värde: förväntad skada, mest för den som kan fällas, lite slump.
   */
  function aiTurn(b, bu) {
    if (!canAct(b, bu)) return [];
    if (bu.escort) { bu.acted = true; return [{ type: 'hide', bid: bu.bid }]; }
    if (sleeping(b, bu)) { bu.acted = true; return [{ type: 'hold', bid: bu.bid }]; }
    const hurt = healTargets(b, bu).map((t) => ({ t, pct: t.u.hp / B.maxHp(t) })).filter((x) => x.pct < 0.75).sort((a, c) => a.pct - c.pct);
    if (hurt.length) return heal(b, bu, hurt[0].t);
    const targets = attackTargets(b, bu);
    if (!targets.length) { bu.acted = true; return [{ type: 'hold', bid: bu.bid }]; }
    let best = null;
    for (const t0 of targets) {
      // anfall mot den som skyddas träffar beskyddaren: värdera det verkliga målet
      const t = struckBy(b, bu, t0);
      const fc = forecast(b, bu, t);
      const dmg = fc.dmg * fc.count;
      const kills = fc.dmg > 0 && fc.dmg * fc.count >= t.u.hp;
      let score = fc.chance * Math.min(dmg, t.u.hp) + (kills ? 40 * fc.chance : 0) + (1 - t.u.hp / B.maxHp(t)) * 6;
      if (t.escort) score += 8; // fienderna går gärna på handelsmannen
      if (sleeping(b, t0)) score -= 30; // truppens AI väcker inte en väktare i onödan
      score += B.rand(b) * 4;
      if (!best || score > best.score) best = { t: t0, score };
    }
    return attack(b, bu, best.t);
  }

  /** Simulering och utvecklarverktyg: låt bordets AI spela även spelarens hjältar. */
  function autoTurn(b, bu) {
    if (playerControlled(bu)) {
      // skydda en kamrat som måste överleva (Elowen i prologen) om ingen annan gör det
      const ward = guardTargets(b, bu).find((t) => t.side !== 'player' && (B.defOf(b).protect || []).includes(t.ref) && !guardOf(b, t));
      const heroes = B.units(b).filter((u) => playerControlled(u));
      const sturdiest = heroes.slice().sort((a, c) => c.u.hp - a.u.hp)[0];
      if (ward && heroes.length > 1 && bu === sturdiest && bu.u.hp >= B.maxHp(bu) * 0.5) return guard(b, bu, ward);
      const hurt = healTargets(b, bu).filter((t) => t.u.hp / B.maxHp(t) < 0.6);
      if (hurt.length) return heal(b, bu, hurt.sort((a, c) => a.u.hp / B.maxHp(a) - c.u.hp / B.maxHp(c))[0]);
      if (!attackTargets(b, bu).length) {
        const potion = usableItems(bu).find((e) => e.ok && e.def.heal != null && bu.u.hp < B.maxHp(bu) * 0.5);
        return potion ? useItem(b, bu, potion.index) : defend(b, bu);
      }
    }
    return aiTurn(b, bu);
  }

  FOE.tableBattle = {
    PLAYER_ROW, ENEMY_ROW,
    setup, start, newRound, advance, firstTurn, current, orderNo, canAct, playerControlled,
    seatAll, layoutPlayerRow, swapSeats, setDeployed, refreshDeployed,
    odds, tierOf, forecast, attackChoices, attackTargets, canAttack, attack,
    healTargets, heal, usableItems, useItem, defend, guardTargets, guard, guardOf, hidden, sleeping, captives, free, canFlee, flee, applyFlee, collectChests,
    aiTurn, autoTurn, sleeping, escortRounds,
  };
})(window.FOE = window.FOE || {});
