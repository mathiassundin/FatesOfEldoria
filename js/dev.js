/**
 * dev.js – Utvecklarverktyg i webbläsarens konsol (F12).
 *
 * Skriv dev.help() i konsolen. Allt ändrar det laddade äventyret direkt,
 * sparas med autosave och ritar om skärmen som visas. Verktyget är till för
 * att testa: hoppa över strider, resa direkt, levla, lägga till föremål osv.
 * Inget i spelet anropar det här, och det syns inte i gränssnittet.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const G = FOE.game;
  const { t } = FOE.i18n;
  const STYLE = 'color:#e8b84a;font-weight:bold';

  /* ---------- Hjälpare ---------- */
  function game() {
    const g = FOE.app?.state.game;
    if (!g) throw new Error('Inget äventyr är laddat. Starta eller ladda ett äventyr först.');
    return g;
  }

  /** Spara och rita om skärmen som visas. */
  function commit() {
    const app = FOE.app;
    app.persist();
    const screen = app.state.screen;
    const views = { party: FOE.partyScreen, world: FOE.worldScreen, town: FOE.townScreen, camp: FOE.campScreen, dungeon: FOE.dungeonScreen };
    if (screen === 'party') FOE.partyScreen.open();
    else views[screen]?.render?.();
    if (screen === 'battle') console.info('Striden använder kopior av hjältarna: ändringen syns i nästa strid.');
  }

  const say = (msg) => { console.log(`%c[dev]%c ${msg}`, STYLE, ''); return undefined; };
  const norm = (s) => String(s).toLowerCase().replace(/[\s'’_-]/g, '');

  /** Antal ändringar mellan två ord (för förslag vid stavfel). */
  function distance(a, b) {
    const row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const cur = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = cur;
      }
    }
    return row[b.length];
  }

  /** Föreslå id:n som liknar det som skrevs (delord eller högst ett par stavfel). */
  function unknown(kind, id, ids) {
    const n = norm(id);
    const near = ids
      .map((x) => ({ x, d: norm(x).includes(n) || n.includes(norm(x)) ? 0 : distance(n, norm(x)) }))
      .filter((m) => m.d <= Math.max(2, Math.floor(n.length / 4)))
      .sort((p, q) => p.d - q.d)
      .slice(0, 8)
      .map((m) => m.x);
    throw new Error(`Hittar inte ${kind} "${id}".${near.length ? ` Menade du: ${near.join(', ')}?` : ''}`);
  }

  /** Hjältar: ett id, en lista, 'party' (aktiva truppen) eller 'all' (alla i rostern). */
  function heroes(who = 'party') {
    const g = game();
    if (who === 'party') return g.party.map((id) => g.roster[id]);
    if (who === 'all') return Object.values(g.roster);
    const ids = Array.isArray(who) ? who : [who];
    return ids.map((id) => g.roster[id] || unknown('hjälten', id, Object.keys(g.roster)));
  }

  /** Plats ur id eller namn (t.ex. 'oakhaven', 'Irondeep Caves', 'camp_frost'). */
  function placeId(place) {
    const { NODES } = D.WORLD;
    if (NODES[place]) return place;
    const hit = Object.keys(NODES).find((id) => NODES[id].name && norm(NODES[id].name) === norm(place));
    return hit || unknown('platsen', place, Object.keys(NODES));
  }

  const itemName = (id) => t(`items.${id}.name`);

  /* ---------- Strid ---------- */
  // Striden visas av Tactical-skärmen eller bordet (Table Mode) beroende på äventyrets stridsläge
  const view = () => (game().combat === 'table' ? FOE.tableScreen : FOE.battleScreen);
  function win() {
    if (FOE.app.state.screen !== 'battle') return say('Ingen strid pågår.');
    return view().devFinish('victory') ? say('Seger! Segerskärmen visas.') : say('Striden är redan avgjord.');
  }
  function lose() {
    if (FOE.app.state.screen !== 'battle') return say('Ingen strid pågår.');
    return view().devFinish('defeat') ? say('Nederlag.') : say('Striden är redan avgjord.');
  }
  /** Starta en strid: ett id ur BATTLES (t.ex. 'prologue_2') eller 'ambush' (bakhåll här). */
  function battle(id = 'ambush') {
    const g = game();
    if (id === 'ambush') {
      FOE.app.startBattle('ambush', FOE.world.makeAmbush(g));
      return say('Bakhåll!');
    }
    if (!D.BATTLES[id]) unknown('striden', id, Object.keys(D.BATTLES));
    FOE.app.startBattle(id);
    return say(`Strid: ${id}`);
  }
  /** Byt stridsläge i äventyret ('tactical' eller 'table'). Låst i vanligt spel; bara för test. */
  function combat(mode) {
    const g = game();
    if (mode === undefined) return say(`Stridsläge: ${g.combat}`);
    if (!G.COMBATS.includes(mode)) unknown('stridsläget', mode, G.COMBATS);
    if (FOE.app.state.screen === 'battle') return say('Avsluta striden först.');
    g.combat = mode;
    FOE.app.persist();
    return say(`Stridsläge: ${mode}. Gäller från nästa strid.`);
  }
  /** Hoppa över prologen: Rowan och Elowen ansluter och världskartan öppnas. */
  function skipPrologue() {
    const g = game();
    g.battle = null;
    g.flags.prologueStep = D.PROLOGUE.length;
    for (const id of ['rowan', 'elowen']) G.recruit(g, id);
    FOE.app.persist();
    FOE.app.openWorld('prologueDone');
    return say('Prologen är klar. Världskartan öppnas.');
  }

  /* ---------- Resa ---------- */
  /** Res direkt till en plats. Städer (Oakhaven) öppnas, annars kartan. */
  function goto(place = 'oakhaven') {
    const g = game();
    const id = placeId(place);
    g.battle = null;
    g.world.travel = null;
    g.location = id;
    if (!g.world.visited.includes(id)) g.world.visited.push(id);
    if (g.flags.prologueStep < D.PROLOGUE.length) say('Obs: prologen är inte klar. Kör dev.skipPrologue() för att få kartan att fungera som vanligt.');
    FOE.app.persist();
    if (id === 'oakhaven') FOE.app.openTown();
    else FOE.app.openWorld();
    return say(`Truppen står i ${D.WORLD.NODES[id].name || id}.`);
  }
  const town = () => goto('oakhaven');
  /** Öppna lägret här ('field') eller i gillet ('garrison'). */
  function camp(mode = 'field') {
    game();
    FOE.app.openCamp(mode === 'garrison' ? 'garrison' : 'field');
    return say('Lägret öppnas.');
  }
  function places() {
    const { NODES } = D.WORLD;
    console.table(Object.fromEntries(Object.entries(NODES).map(([id, n]) => [id, { namn: n.name || t(`world.kinds.${n.kind}`), typ: n.kind, region: n.region }])));
  }

  /* ---------- Hjältar ---------- */
  /** Levla till nivå n: dev.level(10), dev.level(10, 'rowan'), dev.level(15, 'all'). */
  function level(n, who = 'party') {
    const target = Math.floor(Number(n));
    if (!(target >= 1)) throw new Error('Ange en nivå, t.ex. dev.level(10).');
    const out = [];
    for (const u of heroes(who)) {
      let guard = 0;
      while (u.level < target && !G.isLevelCapped(u) && guard++ < 200) G.gainXp(u, G.xpToNext(u.level) - u.xp, Math.random, { bonus: false });
      u.hp = G.getStats(u).hp;
      out.push(`${u.id} ${u.level}${u.level < target ? ` (taket för ${u.classId})` : ''}`);
    }
    commit();
    return say(`Nivåer: ${out.join(', ')}`);
  }
  function xp(amount, who = 'party') {
    const out = heroes(who).map((u) => { const r = G.gainXp(u, amount, Math.random, { bonus: false }); u.hp = G.getStats(u).hp; return `${u.id} +${r.gained} (nv ${u.level})`; });
    commit();
    return say(out.join(', '));
  }
  function heal(who = 'all') {
    for (const u of heroes(who)) { u.hp = G.getStats(u).hp; u.alive = true; }
    commit();
    return say('Alla är helade.');
  }
  /** Rekrytera: ett id, en lista eller 'all'. Hamnar i truppen om det finns plats, annars i reserven. */
  function recruit(who = 'all') {
    const g = game();
    const ids = who === 'all' ? D.ROSTER.map((h) => h.id) : [].concat(who);
    for (const id of ids) if (!D.ROSTER_BY_ID[id]) unknown('hjälten', id, D.ROSTER.map((h) => h.id));
    const fresh = ids.filter((id) => !g.roster[id]);
    for (const id of fresh) G.recruit(g, id);
    commit();
    return say(fresh.length ? `Rekryterade: ${fresh.join(', ')}` : 'Alla fanns redan.');
  }
  /** Lås upp en skill: dev.skill('cardsharp', 'aldric'). */
  function skill(id, who = 'party') {
    if (!D.SKILLS[id]) unknown('skillen', id, Object.keys(D.SKILLS));
    for (const u of heroes(who)) if (!u.unlockedSkills.includes(id)) u.unlockedSkills.push(id);
    commit();
    return say(`${id} upplåst.`);
  }
  /** Supportpoäng mellan två hjältar (köar samtal vid nya ranker): dev.support('aldric', 'rowan', 45). */
  function support(a, b, points = 10) {
    heroes([a, b]);
    const rank = FOE.camp.addSupport(game(), a, b, points);
    commit();
    return say(`${a} & ${b}: ${game().supports[G.supportKey(a, b)]} poäng${rank ? `, ny rank ${rank}` : ''}.`);
  }
  function list(who = 'all') {
    const g = game();
    console.table(Object.fromEntries(heroes(who).map((u) => [u.id, { nivå: u.level, klass: u.classId, hp: `${u.hp}/${G.getStats(u).hp}`, truppen: g.party.includes(u.id), levande: u.alive !== false }])));
  }
  /** Alla hjältar som finns i spelet (även de som inte rekryterats). */
  function roster() {
    const g = game();
    console.table(Object.fromEntries(D.ROSTER.map((h) => [h.id, { namn: h.name, klass: h.classId, rekryteras: h.recruit, rekryterad: !!g.roster[h.id] }])));
  }

  /* ---------- Guld och föremål ---------- */
  function gold(amount = 1000) {
    const g = game();
    g.gold = Math.max(0, Math.min(9999999, g.gold + Math.floor(amount)));
    commit();
    return say(`Guld: ${g.gold}`);
  }
  /** Lägg till ett föremål (förrådskistan) eller material: dev.item('steel_sword'), dev.item('heartberry', 10). */
  function item(id, qty = 1) {
    const g = game();
    const def = D.ITEMS[id] || unknown('föremålet', id, Object.keys(D.ITEMS));
    if (def.category === 'material') {
      G.addMaterial(g, id, qty);
      commit();
      return say(`${qty} × ${itemName(id)} (har ${g.materials[id]}).`);
    }
    let added = 0;
    for (let i = 0; i < qty; i++) if (G.convoyAdd(g, G.makeItem(g, id))) added++;
    commit();
    return say(added ? `${added} × ${itemName(id)} i förrådskistan.` : 'Förrådskistan är full.');
  }
  /** Alla material, n av varje. */
  function mats(n = 10) {
    const g = game();
    for (const [id, def] of Object.entries(D.ITEMS)) if (def.category === 'material') G.addMaterial(g, id, n);
    commit();
    return say(`${n} av varje material.`);
  }
  /** Lista föremål, gärna filtrerat: dev.items('sword'), dev.items('material'). */
  function items(filter = '') {
    const f = norm(filter);
    console.table(Object.fromEntries(Object.entries(D.ITEMS)
      .filter(([id, d]) => !f || norm(id).includes(f) || norm(d.category).includes(f) || norm(d.type || '').includes(f) || norm(itemName(id)).includes(f))
      .map(([id, d]) => [id, { namn: itemName(id), kategori: d.category, typ: d.type || '', pris: d.price }])));
  }

  /* ---------- Tid och väder ---------- */
  function time(tod = 'day') {
    const g = game();
    if (!G.TIMES.includes(tod)) unknown('tiden', tod, G.TIMES.slice());
    g.timeOfDay = tod;
    commit();
    return say(`Tid: ${tod}`);
  }
  /** Gå fram n tidssteg (fyra per dygn): visor, drycker och tavernans gäster följer med. */
  function pass(steps = 1) {
    const g = game();
    for (let i = 0; i < steps; i++) G.advanceTime(g);
    commit();
    return say(`Dag ${g.day}, ${g.timeOfDay}.`);
  }
  function weather(w = 'clear') {
    const g = game();
    if (!G.WEATHERS.includes(w)) unknown('vädret', w, G.WEATHERS.slice());
    g.currentWeather = w;
    commit();
    return say(`Väder: ${w}`);
  }

  /* ---------- Krogspelen (steg 7) ---------- */
  /**
   * Sätt truppen vid ett spelbord var som helst: 'hilo', 'liars', 'fey' eller 'cups'.
   * Spelen öppnar i sina städer när städerna låses upp. reset = nya rundor och
   * Ödets Tärning för dygnet.
   */
  function tavernGame(id = 'hilo', { reset = false } = {}) {
    const g = game();
    const TG = D.TAVERN_GAMES;
    if (!TG.GAMES[id]) unknown('krogspelet', id, TG.GAME_ORDER.slice());
    if (reset) g.tavernGames = null;
    FOE.tavernGameScreen.open(id, { onClose: commit });
    return say(`${id} mot ${TG.GAMES[id].opponent}: ${FOE.tavernGames.roundsLeft(g, id)} rundor kvar i dag.`);
  }

  /* ---------- Dungeons (steg 8) ---------- */
  /** Gå in i en dungeon direkt: dev.dungeon('frostfall'). floor = börja på en senare våning. */
  function dungeon(place = 'irondeep_caves', { floor = 0 } = {}) {
    const g = game();
    const id = placeId(place);
    if (!D.DUNGEONS[id]) unknown('dungeonen', id, Object.keys(D.DUNGEONS));
    g.battle = null;
    g.world.travel = null;
    g.dungeon = null;
    g.location = id;
    if (!g.world.visited.includes(id)) g.world.visited.push(id);
    FOE.dungeon.enter(g, id);
    for (let i = 0; i < floor; i++) if (!down(g)) break;
    FOE.app.persist();
    FOE.app.openDungeon('enter');
    return say(`${D.WORLD.NODES[id].name}: våning ${g.dungeon.floor + 1} av ${g.dungeon.floors}.`);
  }
  /** Ned en våning (truppen ställs vid trappan först). */
  function down(g) {
    const st = g.dungeon;
    const stairs = st.rooms.find((r) => r.type === 'stairs');
    if (!stairs || st.floor >= st.floors - 1) return false;
    st.at = stairs.id;
    stairs.done = true;
    return !!FOE.dungeon.descend(g);
  }
  /** Gå direkt till bossen på den här våningen (stå i rummet bredvid): dev.boss(). */
  function boss() {
    const g = game();
    const st = g.dungeon;
    if (!st) throw new Error('Truppen är inte i en dungeon. Kör dev.dungeon() först.');
    while (down(g));
    const room = st.rooms.find((r) => r.type === 'boss');
    if (!room) throw new Error('Ingen boss på den här våningen.');
    const next = st.rooms.find((r) => r.links.includes(room.id));
    for (const r of st.rooms) r.seen = true;
    next.done = true;
    st.at = next.id;
    FOE.app.persist();
    FOE.app.openDungeon('resume');
    return say(`Truppen står bredvid bossens sal (${D.ENEMIES[D.DUNGEONS[st.id].boss.tpl].name}).`);
  }
  /** Storyn klar (dungeonerna skalar efter truppen): dev.endgame() / dev.endgame(false). */
  function endgame(on = true) {
    game().flags.storyDone = !!on;
    commit();
    return say(on ? 'Storyn räknas som klar: dungeonerna skalar efter truppens nivå.' : 'Storyn räknas som pågående.');
  }
  /**
   * Hoppa i storyn (steg 9): dev.story(n) = n storystrider klara (0–15), dev.story('c3_2') = den
   * striden står på tur. Truppen flyttas till platsen för nästa strid. dev.story('done') = allt klart.
   */
  function story(to = 0) {
    const g = game();
    const ORDER = D.STORY.BATTLES;
    g.flags.prologueStep = D.PROLOGUE.length;
    const n = to === 'done' ? ORDER.length : typeof to === 'string' ? ORDER.indexOf(to) : Number(to);
    if (!(n >= 0 && n <= ORDER.length)) throw new Error(`Okänt steg. Välj 0–${ORDER.length} eller ett id: ${ORDER.join(', ')}`);
    g.flags.storyStep = n;
    g.flags.storyDone = n >= ORDER.length;
    const next = ORDER[n];
    if (next) { g.location = D.BATTLES[next].at; g.world.travel = null; g.dungeon = null; }
    commit();
    if (FOE.app.state.screen === 'world') FOE.app.openWorld('continue');
    return say(next ? `Nästa storystrid: ${next} vid ${D.WORLD.NODES[D.BATTLES[next].at].name || D.BATTLES[next].at} (kapitel ${D.BATTLES[next].chapter}).` : 'Storyn är klar: hela världen är öppen.');
  }
  /** Ta ett sidouppdrag och ställ truppen på platsen: dev.bounty('escort'). */
  function bounty(kind = null, board = 'oakhaven') {
    const g = game();
    const B = FOE.bounty;
    g.bounty = null;
    const list = B.offers(g, board);
    const offer = (kind && list.find((o) => o.kind === kind)) || list[0];
    if (!offer) throw new Error('Tavlan är tom.');
    if (kind && offer.kind !== kind) {
      // dygnets tavla saknar sorten: gör om det första uppdraget
      offer.kind = kind;
      if (kind === 'wanted') offer.outlaw = D.BOUNTIES.OUTLAWS[0];
    }
    B.state(g).active = offer;
    g.location = offer.at;
    g.world.travel = null;
    commit();
    if (FOE.app.state.screen === 'world') FOE.app.openWorld('continue');
    return say(`Uppdrag: ${offer.kind} vid ${offer.at}, nivå ${offer.level}. Tryck "Utför uppdraget" på kartan.`);
  }
  /**
   * Byarnas tjänster (steg 10): ställ truppen i byn och öppna tjänsten.
   * dev.service('arena', { rank: 4, reset: true }): rank = så många ranker klarade,
   * reset = dygnets träning, basarens köp och arenans försök nollställs.
   */
  function service(id = 'wharf', { rank = null, reset = false } = {}) {
    const g = game();
    const node = Object.keys(D.WORLD.NODES).find((n) => (D.WORLD.NODES[n].services || []).includes(id));
    if (!node) throw new Error(`Okänd tjänst. Välj: ${Object.values(D.WORLD.NODES).flatMap((n) => n.services || []).join(', ')}`);
    const st = FOE.services.state(g);
    if (reset) { st.trained = []; st.sold = []; st.arena.day = 0; }
    if (rank != null) st.arena.cleared = Math.max(0, Math.min(D.SERVICES.ARENA.ranks.length, Number(rank)));
    g.location = node;
    g.world.travel = null;
    g.dungeon = null;
    if (g.flags.prologueStep < D.PROLOGUE.length) g.flags.prologueStep = D.PROLOGUE.length;
    commit();
    FOE.app.openWorld('continue');
    FOE.worldScreen.openService(node, id);
    return say(`${D.WORLD.NODES[node].name}: ${id}.`);
  }
  /** Paragon-nivåer: dev.paragon(3, who). Hjälten måste vara nivå 40 i en Tier 2-klass. */
  function paragon(n = 1, who = 'party') {
    const out = [];
    for (const u of heroes(who)) {
      if (!G.paragonOpen(u)) { out.push(`${u.id}: inte nivå 40 Tier 2`); continue; }
      const r = G.gainXp(u, D.PARAGON.xp * n - (u.paragonXp || 0), Math.random, { bonus: false });
      u.hp = G.getStats(u).hp;
      out.push(`${u.id} P${u.paragon} (+${r.paragon.length})`);
    }
    commit();
    return say(out.join(', '));
  }

  /* ---------- Övrigt ---------- */
  function save() { FOE.app.persist(); return say('Sparat.'); }

  const HELP = [
    ['dev.win() / dev.lose()', 'Avgör striden direkt (segerskärmen visas som vanligt)'],
    ["dev.combat('table')", "Byt stridsläge i äventyret: 'tactical' eller 'table' (låst i vanligt spel)"],
    ["dev.battle('ambush')", "Starta ett bakhåll här, eller en strid ur BATTLES (t.ex. 'prologue_2')"],
    ['dev.skipPrologue()', 'Prologen klar: Rowan och Elowen ansluter, kartan öppnas'],
    ["dev.goto('irondeep')", 'Res direkt (id eller namn). dev.town() = Oakhaven'],
    ["dev.camp() / dev.camp('garrison')", 'Öppna lägret här eller i gillet'],
    ['dev.places()', 'Alla platser på kartan'],
    ["dev.level(10, who)", "Levla till nivå 10. who: 'party' (standard), 'all', ett id eller en lista"],
    ['dev.xp(250, who)', 'Ge XP'],
    ['dev.heal(who)', 'Full HP (och väcker fallna)'],
    ["dev.recruit('lyra') / dev.recruit()", 'Rekrytera en hjälte, eller alla'],
    ['dev.list() / dev.roster()', 'Hjältarna i äventyret / alla hjältar i spelet'],
    ["dev.skill('cardsharp', who)", 'Lås upp en skill'],
    ["dev.support('aldric', 'rowan', 45)", 'Supportpoäng (C 10, B 25, A 45) och samtal vid elden'],
    ['dev.gold(5000)', 'Lägg till guld (negativt drar av)'],
    ["dev.item('steel_sword', 2)", 'Föremål till förrådskistan, eller material'],
    ["dev.mats(20) / dev.items('sword')", 'Alla material / lista föremål'],
    ["dev.time('night') / dev.pass(4) / dev.weather('rain')", 'Tid och väder'],
    ["dev.tavernGame('liars')", "Krogspel här och nu: 'hilo', 'liars', 'fey', 'cups'. { reset: true } = nya rundor för dygnet"],
    ["dev.dungeon('frostfall', { floor: 2 })", 'Gå in i en dungeon direkt, ev. på en senare våning'],
    ['dev.boss()', 'Ned till sista våningen, bredvid bossens sal'],
    ["dev.story(3) / dev.story('c3_2') / dev.story('done')", 'Hoppa i huvudstoryn (antal klara strider eller nästa strid) och res dit'],
    ["dev.bounty('escort')", 'Ta ett sidouppdrag (camp, wanted, survive, escort) och ställ truppen där'],
    ["dev.service('arena', { rank: 4, reset: true })", 'Öppna en tjänst i en by (wharf, garrison, training, apothecary, bazaar, arena). rank = klarade ranker i arenan'],
    ['dev.endgame() / dev.endgame(false)', 'Storyn klar: dungeonerna skalar efter truppens nivå'],
    ['dev.paragon(1, who)', 'Paragon-nivåer för hjältar på nivå 40 (Tier 2). Första ger Slot C'],
    ['dev.game()', 'Spelstatus (objektet som sparas)'],
  ];
  function help() {
    console.log('%cFates of Eldoria – utvecklarverktyg', `${STYLE};font-size:14px`);
    console.table(Object.fromEntries(HELP.map(([cmd, desc]) => [cmd, { gör: desc }])));
  }

  // Fel visas som en kort rad i stället för en stackspårning
  const safe = (fn) => (...args) => {
    try { return fn(...args); } catch (e) { console.warn(`[dev] ${e.message}`); return undefined; }
  };
  const api = {
    help, win, lose, battle, combat, skipPrologue, goto, town, camp, places,
    level, xp, heal, recruit, skill, support, list, roster,
    gold, item, mats, items, time, pass, weather, save, tavernGame, dungeon, boss, endgame, paragon, story, bounty, service,
    game: () => FOE.app?.state.game || null,
  };
  for (const k of Object.keys(api)) if (k !== 'game') api[k] = safe(api[k]);
  FOE.dev = window.dev = Object.freeze(api);
})(window.FOE = window.FOE || {});
