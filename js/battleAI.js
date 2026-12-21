/**
 * battleAI.js – Datorstyrda enheter (GDD 5.6): fiender och NPC-allierade.
 *
 *   aggressive  söker upp och anfaller det mål som ger mest (gärna svaga/dödliga träffar)
 *   guard       står kvar tills truppen kommer inom räckhåll (förflyttning + vapen). Då
 *               går vakten till anfall, och vakterna runt den vaknar också (B.rouse,
 *               AI_RULES.SQUAD). Blir vakten anfallen vaknar den likaså. En vaken vakt
 *               (alert) eller en vakt vars wake-tur kommit är aggressiv
 *   boss        håller sin post (tronen, fortet) men går upp till AI_RULES.LEASH rutor
 *               för att anfalla och tillbaka turen efter
 *   leash       (fält) en vakt med koppel är en livvakt: vaken håller den sig som bossen
 *               inom så många rutor från sin post (t.ex. Varns livvakter i Prolog II)
 *   healer      helar skadade vänner, håller sig annars utanför fiendens räckvidd
 *   thief       springer mot skattkistor, tar bytet och flyr via kartans kant
 *
 * takeTurn utför draget i stridsmotorn och returnerar vägen och händelserna
 * så att stridsskärmen kan spela upp dem.
 */
(function (FOE) {
  'use strict';

  const B = FOE.battle;

  const foesOf = (b, bu) => B.units(b).filter((t) => B.isFoe(t, bu));
  const friendsOf = (b, bu) => B.units(b).filter((t) => t !== bu && !B.isFoe(t, bu));
  const sameSpot = (a, c) => a.x === c.x && a.y === c.y;

  function modeOf(b, bu) {
    if (bu.ai === 'guard' && (bu.alert || (bu.wake && b.turn >= bu.wake))) return bu.leash ? 'hold' : 'aggressive';
    return bu.ai || 'aggressive';
  }

  /** Hur många av bu:s fiender som kan hota varje ruta under sin nästa fas (Map idx → antal). */
  function threatFor(b, bu) {
    const counts = new Map();
    for (const f of foesOf(b, bu)) for (const i of B.threatOf(b, f)) counts.set(i, (counts.get(i) || 0) + 1);
    return counts;
  }

  /* ---------- Anfall ---------- */
  function scoreAttack(b, bu, target, pos) {
    const fc = B.forecast(b, bu, target, { pos });
    const a = fc.attacker;
    const d = fc.defender;
    const pHit = B.trueHitChance(a.hit);
    const lethal = a.dmg * a.count >= target.u.hp;
    let score = a.dmg * pHit * a.count * 2 + (lethal ? 40 * pHit : 0);
    if (d) score -= d.dmg * B.trueHitChance(d.hit) * d.count * 0.8;
    score += (1 - target.u.hp / B.maxHp(target)) * 8;
    if (target.side === 'ally') score += 4;
    if (a.dmg === 0) score -= 15;
    const tb = B.terrainBonus(b, bu, pos);
    score += tb.avoid * 0.05 + tb.def * 0.5;
    return score;
  }

  function bestAttack(b, bu, spots) {
    const r = B.attackRange(b, bu);
    if (!r) return null;
    let best = null;
    for (const s of spots) {
      const pos = B.at(bu, B.posOf(b, s));
      for (const t of foesOf(b, bu)) {
        if (!B.inRange(r, B.dist(pos, t))) continue;
        const score = scoreAttack(b, bu, t, pos);
        if (!best || score > best.score) best = { score, to: pos, target: t };
      }
    }
    return best;
  }

  /* ---------- Förflyttning mot mål ---------- */
  /**
   * Gå mot närmaste mål längs en väg över hela kartan och stanna så långt
   * enheten hinner den här turen. adjacent: målet räcker att stå bredvid.
   */
  function approach(b, bu, goals, { adjacent = true } = {}) {
    if (!goals.length) return null;
    const all = B.reachable(b, bu, { limit: 999 });
    let bestNode = -1;
    let bestCost = Infinity;
    for (const [i, n] of all.nodes) {
      const p = B.at(bu, B.posOf(b, i));
      if (goals.some((g) => (adjacent ? B.dist(p, g) <= 1 : sameSpot(p, g))) && n.cost < bestCost) {
        bestCost = n.cost;
        bestNode = i;
      }
    }
    const mov = B.movePoints(b, bu);
    const { stops } = B.reachable(b, bu);
    if (bestNode < 0) {
      // Inget mål går att nå: närma dig fågelvägen
      let best = null;
      for (const s of stops) {
        const p = B.at(bu, B.posOf(b, s));
        const d = Math.min(...goals.map((g) => B.dist(p, g)));
        if (!best || d < best.d) best = { d, p };
      }
      return best?.p || null;
    }
    let target = null;
    for (const p of B.pathTo(b, all.nodes, bestNode)) {
      const i = B.idxOf(b, p.x, p.y);
      if (all.nodes.get(i).cost > mov) break;
      if (stops.includes(i)) target = p;
    }
    return target;
  }

  /* ---------- Roller ---------- */
  /** Hur farlig en ruta är för en helare: antal hot, minus skyddet från terrängen. */
  function danger(b, bu, threat, s) {
    const pos = B.at(bu, B.posOf(b, s));
    const tb = B.terrainBonus(b, bu, pos);
    return (threat.get(s) || 0) * 10 - tb.def - tb.avoid / 10;
  }

  function planHealer(b, bu, stops) {
    const threat = threatFor(b, bu);
    // AI:n läker bara; Restore, Rescue och Warp styrs av spelaren
    const r = B.staffKind(B.weaponOf(bu)) === 'heal' ? B.staffRange(b, bu) : null;
    let best = null;
    if (r) {
      for (const s of stops) {
        const pos = B.at(bu, B.posOf(b, s));
        for (const t of friendsOf(b, bu)) {
          const missing = B.maxHp(t) - t.u.hp;
          if (missing <= 0 || !B.inRange(r, B.dist(pos, t))) continue;
          const score = missing * 2 + (t.side === 'player' ? 1 : 0) - danger(b, bu, threat, s) * 0.6 - (sameSpot(pos, bu) ? 0 : 0.5);
          if (!best || score > best.score) best = { score, to: pos, target: t };
        }
      }
    }
    if (best && best.score > 0) return { to: best.to, action: { type: 'heal', target: best.target.bid } };

    const atk = bestAttack(b, bu, stops.filter((s) => !threat.has(s)));
    if (atk && atk.score > 5) return { to: atk.to, action: { type: 'attack', target: atk.target.bid } };

    // Stå så säkert som möjligt; dras bara mot vänner som behöver läkning
    const wounded = friendsOf(b, bu).filter((f) => f.u.hp <= B.maxHp(f) - 5);
    let spot = null;
    for (const s of stops) {
      const pos = B.at(bu, B.posOf(b, s));
      const toWounded = wounded.length ? Math.min(...wounded.map((f) => B.dist(pos, f))) : 0;
      const score = -danger(b, bu, threat, s) - Math.max(0, toWounded - 2) * 0.8 - (sameSpot(pos, bu) ? 0 : 0.5);
      if (!spot || score > spot.score) spot = { score, pos };
    }
    return { to: spot?.pos || { x: bu.x, y: bu.y }, action: null };
  }

  function planThief(b, bu, stops) {
    const here = { x: bu.x, y: bu.y };
    if (bu.loot) {
      if (B.onEdge(b, bu)) return { to: here, action: { type: 'escape' } };
      const edges = [];
      for (let x = 0; x < b.w; x++) for (const y of [0, b.h - 1]) edges.push({ x, y });
      for (let y = 1; y < b.h - 1; y++) for (const x of [0, b.w - 1]) edges.push({ x, y });
      const to = approach(b, bu, edges, { adjacent: false }) || here;
      const edge = to.x === 0 || to.y === 0 || to.x === b.w - 1 || to.y === b.h - 1;
      return { to, action: edge ? { type: 'escape' } : null };
    }
    const chests = Object.entries(b.chests).filter(([, c]) => !c.opened).map(([k]) => {
      const [x, y] = k.split(',').map(Number);
      return { x, y };
    });
    if (!chests.length) return null;
    for (const c of chests) {
      if (stops.includes(B.idxOf(b, c.x, c.y))) return { to: c, action: { type: 'chest' } };
    }
    return { to: approach(b, bu, chests, { adjacent: false }) || here, action: null };
  }

  /**
   * Eskorten (sidouppdraget, js/bounty.js) går mot högerkanten, högst ESCORT_PACE rutor
   * per tur, och undviker hellre rutor som många fiender når. Den anfaller aldrig.
   */
  const ESCORT_PACE = 3;
  function planEscort(b, bu) {
    const here = { x: bu.x, y: bu.y };
    if (bu.x === b.w - 1) return { to: here, action: { type: 'escape' } };
    const { stops } = B.reachable(b, bu, { limit: ESCORT_PACE });
    const threat = threatFor(b, bu);
    let best = null;
    for (const s of [B.idxOf(b, bu.x, bu.y), ...stops]) {
      const p = B.posOf(b, s);
      const score = p.x * 10 - (threat.get(s) || 0) * 6;
      if (!best || score > best.score) best = { score, p };
    }
    const to = best?.p || here;
    return { to, action: to.x === b.w - 1 ? { type: 'escape' } : null };
  }

  /** Planera ett drag: { to: {x, y}, action: null | { type, target? } }. */
  function plan(b, bu) {
    const mode = modeOf(b, bu);
    const here = { x: bu.x, y: bu.y };
    if (mode === 'guard') {
      // en sovande vakt vaknar när någon i truppen kommer inom räckhåll (inte de allierade,
      // så att t.ex. Varns livvakter inte jagar Elowen i Prolog II), och väcker sina grannar.
      // En vakt med wake-tur följer sitt schema men vaknar om den eller gruppen anfalls
      const zone = B.threatOf(b, bu);
      const spotted = bu.side === 'enemy' && !bu.wake && foesOf(b, bu).some((f) => f.side === 'player' && zone.has(B.idxOf(b, f.x, f.y)));
      if (spotted) { B.rouse(b, bu); return plan(b, bu); }
      // annars som förut: stå kvar och slå det som redan står inom räckhåll
      const atk = bestAttack(b, bu, [B.idxOf(b, bu.x, bu.y)]);
      return { to: here, action: atk ? { type: 'attack', target: atk.target.bid } : null };
    }
    if (mode === 'boss' || mode === 'hold') {
      bu.post ||= { x: bu.x, y: bu.y };
      const atk = bestAttack(b, bu, B.bossStops(b, bu));
      if (atk && atk.score > -10) return { to: atk.to, action: { type: 'attack', target: atk.target.bid } };
      // inget att anfalla: tillbaka mot posten (tronens skydd)
      const back = sameSpot(here, bu.post) ? here : approach(b, bu, [bu.post], { adjacent: false }) || here;
      return { to: back, action: null };
    }
    if (mode === 'escort') return planEscort(b, bu);
    const { stops } = B.reachable(b, bu);
    if (mode === 'healer') return planHealer(b, bu, stops);
    if (mode === 'thief') {
      const p = planThief(b, bu, stops);
      if (p) return p;
    }
    const atk = bestAttack(b, bu, stops);
    if (atk && atk.score > -10) return { to: atk.to, action: { type: 'attack', target: atk.target.bid } };
    return { to: approach(b, bu, foesOf(b, bu)) || here, action: null };
  }

  /** Nästa enhet som ska agera i fasen: vakter först, sedan de som står närmast ett mål, helare sist. */
  function nextActor(b) {
    const ready = B.readyUnits(b);
    if (!ready.length) return null;
    const rank = (bu) => {
      const mode = modeOf(b, bu);
      if (mode === 'guard' || mode === 'boss' || mode === 'hold') return -100;
      if (mode === 'healer') return 100;
      const foes = foesOf(b, bu);
      return foes.length ? Math.min(...foes.map((f) => B.dist(f, bu))) : 0;
    };
    return ready.slice().sort((a, c) => rank(a) - rank(c))[0];
  }

  /** Utför ett helt drag. Returnerar { bid, from, path, action, events }. */
  function takeTurn(b, bu) {
    const p = plan(b, bu);
    const from = { x: bu.x, y: bu.y };
    let path = [from];
    if (!sameSpot(p.to, bu)) path = B.moveUnit(b, bu, p.to.x, p.to.y) || [from];
    bu.moved = true;
    let events = [];
    const target = p.action?.target ? B.byBid(b, p.action.target) : null;
    switch (p.action?.type) {
      case 'attack': events = B.resolveAttack(b, bu, target, { choice: 'standard' }); break;
      case 'heal': events = B.resolveHeal(b, bu, target); break;
      case 'chest': events = B.openChest(b, bu); break;
      case 'escape': events = B.escape(b, bu); break;
      default: break;
    }
    if (!bu.acted) B.wait(b, bu);
    return { bid: bu.bid, from, path, action: p.action, events };
  }

  FOE.battleAI = { plan, nextActor, takeTurn, modeOf };
})(window.FOE = window.FOE || {});
