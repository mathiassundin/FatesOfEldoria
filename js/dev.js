/**
 * dev.js – Utvecklarverktyg i webbläsarens konsol (F12).
 *
 * Skriv foe.help() i konsolen. Allt ändrar det laddade äventyret direkt,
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

  const say = (msg) => { console.log(`%c[foe]%c ${msg}`, STYLE, ''); return undefined; };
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

  /** Hjältar: ett id, en lista, 'party' (aktiva truppen) eller 'all' (alla i rostern). */
  function heroes(who = 'party') {
    const g = game();
    if (who === 'party') return g.party.map((id) => g.roster[id]);
    if (who === 'all') return Object.values(g.roster);
    const ids = (Array.isArray(who) ? who : [who]).map((x) => resolve('hjälten', x, NAMES.heroes()));
    return ids.map((id) => g.roster[id] || (() => { throw new Error(`${D.ROSTER_BY_ID[id].name} är inte med i äventyret. foe.recruit('${id}') rekryterar.`); })());
  }

  /** Plats ur id eller namn (t.ex. 'oakhaven', 'Irondeep Caves', 'camp_frost'). */
  const placeId = (place) => resolve('platsen', place, NAMES.places());

  const itemName = (id) => t(`items.${id}.name`);

  /* ---------- Namn och id ----------
   * Alla kommandon tar både id och namn, på svenska eller engelska, utan hänsyn till
   * stora bokstäver, mellanslag och bindestreck: 'Irondeep Caves', 'irondeep_caves'
   * och 'irondeepcaves' är samma plats. Räcker början av namnet ('iron') och det
   * bara finns en träff tas den. foe.help('goto') visar alla giltiga värden.
   */
  /** Texten för en nyckel på alla språk som är laddade (sv och en). */
  function names(key) {
    const out = [];
    for (const dict of Object.values(FOE.locales || {})) {
      const v = key.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), dict);
      if (typeof v === 'string' && !out.includes(v)) out.push(v);
    }
    return out;
  }
  const show = (e) => (e[1][0] && norm(e[1][0]) !== norm(e[0]) ? `${e[0]} (${e[1][0]})` : e[0]);
  /**
   * Hitta id:t för input bland entries ([id, [namn …]]). Exakt träff på id eller namn,
   * annars början av ett namn, annars en del av det, om det bara finns en träff.
   */
  function resolve(kind, input, entries) {
    const n = norm(input ?? '');
    const keys = (e) => [e[0], ...e[1]].filter(Boolean).map(norm);
    if (n) {
      const exact = entries.find((e) => keys(e).includes(n));
      if (exact) return exact[0];
      const pre = entries.filter((e) => keys(e).some((k) => k.startsWith(n)));
      if (pre.length === 1) return pre[0][0];
      const sub = entries.filter((e) => keys(e).some((k) => k.includes(n)));
      if (sub.length === 1 && !pre.length) return sub[0][0];
      const many = pre.length > 1 ? pre : sub;
      if (many.length > 1) throw new Error(`"${input}" passar flera: ${many.slice(0, 10).map(show).join(', ')}${many.length > 10 ? ' …' : ''}. Skriv mer av namnet.`);
    }
    const near = entries
      .map((e) => ({ e, d: Math.min(...keys(e).map((k) => distance(n, k))) }))
      .filter((m) => m.d <= Math.max(2, Math.floor(n.length / 4)))
      .sort((p, q) => p.d - q.d)
      .slice(0, 8)
      .map((m) => show(m.e));
    throw new Error(`Hittar inte ${kind} "${input}".${near.length ? ` Menade du: ${near.join(', ')}?` : ''} Se foe.help() för giltiga värden.`);
  }

  // Listorna som namnen matchas mot (och som foe.help visar)
  const NAMES = {
    heroes: () => D.ROSTER.map((h) => [h.id, [h.name]]),
    places: () => Object.entries(D.WORLD.NODES).map(([id, n]) => [id, [n.name].filter(Boolean)]),
    regions: () => Object.entries(D.WORLD.REGIONS).map(([id, r]) => [id, [r.name]]),
    towns: () => Object.entries(D.WORLD.NODES).filter(([, n]) => n.kind === 'town').map(([id, n]) => [id, [n.name]]),
    dungeons: () => Object.keys(D.DUNGEONS).map((id) => [id, [D.WORLD.NODES[id]?.name]]),
    items: () => Object.keys(D.ITEMS).map((id) => [id, names(`items.${id}.name`)]),
    skills: () => Object.keys(D.SKILLS).map((id) => [id, names(`skills.${id}.name`)]),
    battles: () => Object.keys(D.BATTLES).map((id) => [id, names(`story.battles.${id}.name`)]),
    story: () => D.STORY.BATTLES.map((id) => [id, names(`story.battles.${id}.name`)]),
    tavern: () => D.TAVERN_GAMES.GAME_ORDER.map((id) => [id, [...names(`tavernGames.games.${id}.name`), D.TAVERN_GAMES.GAMES[id].opponent]]),
    services: () => {
      const out = new Map();
      for (const [node, n] of Object.entries(D.WORLD.NODES)) for (const sv of n.services || []) out.set(sv, [...(out.get(sv) || []), ...names(`world.services.${node}.${sv}.name`), n.name]);
      return [...out].map(([id, list]) => [id, [...new Set(list)]]);
    },
    bounties: () => D.BOUNTIES.KIND_ORDER.map((k) => [k, names(`bounty.kinds.${k}.name`)]),
    times: () => G.TIMES.map((x) => [x, names(`times.${x}`)]),
    weathers: () => G.WEATHERS.map((x) => [x, names(`weather.${x}`)]),
    modes: () => G.MODES.map((x) => [x, names(`modes.${x}`)]),
    combats: () => G.COMBATS.map((x) => [x, names(`combats.${x}`)]),
    camps: () => [['field', ['fält', 'här']], ['garrison', ['gillet', 'garnison']]],
  };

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
    id = resolve('striden', id, NAMES.battles());
    FOE.app.startBattle(id);
    return say(`Strid: ${id}`);
  }
  /**
   * Byt stridsläge i äventyret: foe.combat('table'), foe.combat('tactical'), eller
   * foe.combat() som växlar till det andra. Låst i vanligt spel; bara för test.
   * Pågår en strid börjar den om från början i det nya läget.
   */
  function combat(mode) {
    const g = game();
    const to = mode === undefined ? G.COMBATS.find((c) => c !== g.combat) : resolve('stridsläget', mode, NAMES.combats());
    if (to === g.combat) return say(`Stridsläget är redan ${to}.`);
    const b = FOE.app.state.screen === 'battle' ? g.battle : null;
    g.combat = to;
    if (b) {
      FOE.app.startBattle(b.id, b.def || null);
      return say(`Stridsläge: ${to}. Striden börjar om i det nya läget.`);
    }
    FOE.app.persist();
    return say(`Stridsläge: ${to}. Gäller från nästa strid.`);
  }
  /** Striden som pågår (eller ett fel): foe.kill och foe.fate kräver en strid. */
  function liveBattle() {
    const g = game();
    if (FOE.app.state.screen !== 'battle' || !g.battle) throw new Error('Ingen strid pågår.');
    return g.battle;
  }
  /** Enheter i striden: ett hjälte-id, en fiendetyp eller ett namn, 'enemies', 'heroes' eller 'party'. */
  function battleUnits(b, who) {
    const live = b.units.filter((u) => u.alive && u.x >= 0 && !u.escaped);
    if (who === 'enemies') return live.filter((u) => u.side === 'enemy');
    if (who === 'heroes' || who === 'party' || norm(who) === 'truppen') return live.filter((u) => u.side === 'player' && u.kind === 'hero');
    const ref = resolve('enheten', who, unitNames(live));
    return live.filter((u) => u.ref === ref);
  }
  /** Namnen på enheterna i striden: hjältarnas och fiendernas (typ och eget namn). */
  function unitNames(list) {
    const out = new Map();
    for (const u of list) {
      const n = [u.name, D.ENEMIES[u.ref]?.name, D.ROSTER_BY_ID[u.ref]?.name, ...names(`enemies.${u.ref}`)].filter(Boolean);
      out.set(u.ref, [...new Set([...(out.get(u.ref) || []), ...n])]);
    }
    return [...out, ['enemies', ['fiender', 'alla fiender']], ['heroes', ['hjältar', 'truppen', 'party']]];
  }

  /** Rita om stridsskärmen efter en ändring (eller visa resultatet om striden avgjordes). */
  const refreshBattle = () => view().devRefresh?.();

  /**
   * Fäll enheter i striden: foe.kill('rowan'), foe.kill('bandit') (alla av typen),
   * foe.kill('enemies'). Avgörs striden visas resultatet som vanligt.
   */
  function kill(who = 'enemies') {
    const b = liveBattle();
    const list = battleUnits(b, who);
    const events = [];
    for (const u of list) { u.u.hp = 0; FOE.battle.core.kill(b, u, null, events); }
    FOE.battle.checkEnd(b, events);
    FOE.app.persist();
    refreshBattle();
    return say(`Föll: ${list.map((u) => u.ref).join(', ')}${b.result ? ` – striden är avgjord (${b.result.type}).` : '.'}`);
  }
  /** Ödets Tärning: sätt laddningarna för hjältarna i striden. foe.fate(3), foe.fate(5, 'aldric'). */
  function fate(n = 3, who = 'party') {
    const b = liveBattle();
    const list = battleUnits(b, who).filter((u) => u.side === 'player');
    for (const u of list) u.fate = Math.max(0, Math.floor(n));
    FOE.app.persist();
    refreshBattle();
    return say(`Ödets Tärning: ${list.map((u) => `${u.ref} ${u.fate}`).join(', ')}. (Laddningarna sätts om i början av varje strid.)`);
  }
  /**
   * Bestäm nästa slag med d20: foe.roll(20), foe.roll(20, 1, 15) (i tur och ordning).
   * Gäller anfall och flykt vid bordet, Ödets Tärning, resan och händelserna.
   * foe.roll() visar kön, foe.roll(null) tömmer den.
   */
  function roll(...values) {
    const q = FOE.dice.forced;
    if (values.length === 1 && values[0] === null) { q.length = 0; return say('Kön är tom: tärningarna slår fritt igen.'); }
    for (const v of values) {
      const n = Math.floor(Number(v));
      if (!(n >= 1 && n <= 20)) throw new Error(`Ett slag är 1–20, inte ${v}.`);
      q.push(n);
    }
    return say(q.length ? `Nästa slag: ${q.join(', ')}.` : 'Ingen kö: tärningarna slår fritt.');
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
    if (g.flags.prologueStep < D.PROLOGUE.length) say('Obs: prologen är inte klar. Kör foe.skipPrologue() för att få kartan att fungera som vanligt.');
    FOE.app.persist();
    if (id === 'oakhaven') FOE.app.openTown();
    else FOE.app.openWorld();
    return say(`Truppen står i ${D.WORLD.NODES[id].name || id}.`);
  }
  const town = () => goto('oakhaven');
  /** Öppna lägret här ('field') eller i gillet ('garrison'). */
  function camp(mode = 'field') {
    game();
    FOE.app.openCamp(resolve('lägret', mode, NAMES.camps()));
    return say('Lägret öppnas.');
  }
  function places() {
    const { NODES } = D.WORLD;
    const g = FOE.app?.state.game;
    console.table(Object.fromEntries(Object.entries(NODES).map(([id, n]) => [id, {
      namn: n.name || t(`world.kinds.${n.kind}`), typ: n.kind, region: n.region,
      ...(g ? { resa: !FOE.story.lockOf(g, id), stad: n.kind === 'town' ? FOE.story.townOpen(g, id) : '' } : {}),
    }])));
  }

  /* ---------- Lås upp världen ---------- */
  /**
   * Öppna regioner och städer i förväg utan att röra storyn: foe.unlock() = allt,
   * foe.unlock('peaks') = en region, foe.unlock('dravkhar') = en stad (och dess region).
   * Storystriderna står kvar där de står. foe.lock() stänger igen.
   */
  function unlock(what = 'all') {
    const g = game();
    if (g.flags.prologueStep < D.PROLOGUE.length) say('Obs: prologen är inte klar. Kör foe.skipPrologue() för att få kartan.');
    if (what === 'all') {
      g.flags.devOpen = true;
      commit();
      return say('Alla regioner och städer är öppna (storyn är orörd). foe.lock() stänger igen.');
    }
    if (g.flags.devOpen === true) return say('Allt är redan öppet.');
    const open = { regions: [], towns: [], ...(g.flags.devOpen || {}) };
    const add = (list, id) => { if (!list.includes(id)) list.push(id); };
    // regionerna och städerna matchas tillsammans ('peaks', 'Ashen', 'Dravkhar')
    const hit = resolve('regionen eller staden', what, [...NAMES.regions(), ...NAMES.towns()]);
    let label;
    if (D.WORLD.REGIONS[hit]) { add(open.regions, hit); label = D.WORLD.REGIONS[hit].name; }
    else {
      const id = hit;
      add(open.towns, id);
      add(open.regions, D.WORLD.NODES[id].region);
      label = `${D.WORLD.NODES[id].name} (och ${D.WORLD.REGIONS[D.WORLD.NODES[id].region].name})`;
    }
    g.flags.devOpen = open;
    commit();
    return say(`Öppnat: ${label}.`);
  }
  /** Stäng det som foe.unlock öppnade (storyns egna öppningar står kvar). */
  function lock() {
    const g = game();
    delete g.flags.devOpen;
    commit();
    return say('Det som foe.unlock öppnade är stängt igen. Storyns egna öppningar gäller.');
  }

  /* ---------- Spelstil ---------- */
  /** Byt spelstil: foe.mode('classic'), foe.mode('casual'), eller foe.mode() som växlar. Låst i vanligt spel. */
  function mode(to) {
    const g = game();
    const next = to === undefined ? G.MODES.find((m) => m !== g.mode) : resolve('spelstilen', to, NAMES.modes());
    g.mode = next;
    commit();
    if (FOE.app.state.screen === 'battle') view().render?.();
    return say(`Spelstil: ${next}.${next === 'classic' ? ' Hjältar som faller i strid dör.' : ' Fallna hjältar återvänder efter striden.'}`);
  }

  /* ---------- Hjältar ---------- */
  /** Levla till nivå n: foe.level(10), foe.level(10, 'rowan'), foe.level(15, 'all'). */
  function level(n, who = 'party') {
    const target = Math.floor(Number(n));
    if (!(target >= 1)) throw new Error('Ange en nivå, t.ex. foe.level(10).');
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
  /**
   * Väck hjältar som dog i Classic: foe.revive() = alla, foe.revive('rowan').
   * De kommer tillbaka som när de rekryterades (nivå och utrustning från början).
   */
  function revive(who = 'all') {
    const g = game();
    const dead = [...new Set((g.fallen || []).map((f) => f.id))].filter((id) => !g.roster[id]);
    if (who !== 'all' && !dead.length) return say('Ingen har dött.');
    const ids = who === 'all' ? dead : [].concat(who).map((x) => resolve('den döda hjälten', x, NAMES.heroes().filter((e) => dead.includes(e[0]))));
    for (const id of ids) G.recruit(g, id);
    g.fallen = (g.fallen || []).filter((f) => !ids.includes(f.id));
    commit();
    return say(ids.length ? `Tillbaka: ${ids.join(', ')} (som nyrekryterade). foe.level() om de ska ikapp.` : 'Ingen har dött.');
  }
  /** Laga alla vapen (hjältarnas, förrådskistans och i striden): foe.repair(). */
  function repair() {
    const g = game();
    let n = 0;
    const fix = (item) => {
      const def = item && D.ITEMS[item.id];
      if (def?.category === 'weapon' && def.uses && item.uses !== def.uses) { item.uses = def.uses; n++; }
    };
    for (const u of Object.values(g.roster)) fix(u.equipment?.weapon);
    for (const item of g.convoy || []) fix(item);
    for (const u of g.battle?.units || []) if (u.kind === 'hero') fix(u.u?.equipment?.weapon);
    commit();
    if (FOE.app.state.screen === 'battle') refreshBattle();
    return say(n ? `${n} vapen lagade.` : 'Alla vapen var redan hela.');
  }

  /** Rekrytera: ett id, en lista eller 'all'. Hamnar i truppen om det finns plats, annars i reserven. */
  function recruit(who = 'all') {
    const g = game();
    const ids = who === 'all' ? D.ROSTER.map((h) => h.id) : [].concat(who).map((x) => resolve('hjälten', x, NAMES.heroes()));
    const fresh = ids.filter((id) => !g.roster[id]);
    for (const id of fresh) G.recruit(g, id);
    commit();
    const had = ids.filter((id) => !fresh.includes(id));
    return say([fresh.length && `Rekryterade: ${fresh.join(', ')}.`, had.length && `Fanns redan: ${who === 'all' ? 'alla andra' : had.join(', ')}.`].filter(Boolean).join(' '));
  }
  /** Lås upp en skill: foe.skill('cardsharp', 'aldric'). */
  function skill(id, who = 'party') {
    id = resolve('skillen', id, NAMES.skills());
    for (const u of heroes(who)) if (!u.unlockedSkills.includes(id)) u.unlockedSkills.push(id);
    commit();
    return say(`${id} upplåst.`);
  }
  /** Supportpoäng mellan två hjältar (köar samtal vid nya ranker): foe.support('aldric', 'rowan', 45). */
  function support(a, b, points = 10) {
    [a, b] = heroes([a, b]).map((u) => u.id);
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
  /** Lägg till ett föremål (förrådskistan) eller material: foe.item('steel_sword'), foe.item('heartberry', 10). */
  function item(id, qty = 1) {
    const g = game();
    id = resolve('föremålet', id, NAMES.items());
    const def = D.ITEMS[id];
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
  /** Lista föremål, gärna filtrerat: foe.items('sword'), foe.items('material'). */
  function items(filter = '') {
    const f = norm(filter);
    console.table(Object.fromEntries(Object.entries(D.ITEMS)
      .filter(([id, d]) => !f || norm(id).includes(f) || norm(d.category).includes(f) || norm(d.type || '').includes(f) || norm(itemName(id)).includes(f))
      .map(([id, d]) => [id, { namn: itemName(id), kategori: d.category, typ: d.type || '', pris: d.price }])));
  }

  /* ---------- Tid och väder ---------- */
  function time(tod = 'day') {
    const g = game();
    tod = resolve('tiden', tod, NAMES.times());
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
    w = resolve('vädret', w, NAMES.weathers());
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
    id = resolve('krogspelet', id, NAMES.tavern());
    if (reset) g.tavernGames = null;
    FOE.tavernGameScreen.open(id, { onClose: commit });
    return say(`${id} mot ${TG.GAMES[id].opponent}: ${FOE.tavernGames.roundsLeft(g, id)} rundor kvar i dag.`);
  }

  /* ---------- Dungeons (steg 8) ---------- */
  /** Gå in i en dungeon direkt: foe.dungeon('frostfall'). floor = börja på en senare våning. */
  function dungeon(place = 'irondeep_caves', { floor = 0 } = {}) {
    const g = game();
    const id = resolve('dungeonen', place, NAMES.dungeons());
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
  /** Gå direkt till bossen på den här våningen (stå i rummet bredvid): foe.boss(). */
  function boss() {
    const g = game();
    const st = g.dungeon;
    if (!st) throw new Error('Truppen är inte i en dungeon. Kör foe.dungeon() först.');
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
  /** Storyn klar (dungeonerna skalar efter truppen): foe.endgame() / foe.endgame(false). */
  function endgame(on = true) {
    game().flags.storyDone = !!on;
    commit();
    return say(on ? 'Storyn räknas som klar: dungeonerna skalar efter truppens nivå.' : 'Storyn räknas som pågående.');
  }
  /**
   * Hoppa i storyn (steg 9): foe.story(n) = n storystrider klara (0–15), foe.story('c3_2') = den
   * striden står på tur. Truppen flyttas till platsen för nästa strid. foe.story('done') = allt klart.
   */
  function story(to = 0) {
    const g = game();
    const ORDER = D.STORY.BATTLES;
    g.flags.prologueStep = D.PROLOGUE.length;
    const n = to === 'done' ? ORDER.length : typeof to === 'string' ? ORDER.indexOf(resolve('storystriden', to, NAMES.story())) : Number(to);
    if (!(n >= 0 && n <= ORDER.length)) throw new Error(`Okänt steg. Välj 0–${ORDER.length} eller ett id: ${ORDER.join(', ')}`);
    g.flags.storyStep = n;
    g.flags.storyDone = n >= ORDER.length;
    const next = ORDER[n];
    if (next) { g.location = D.BATTLES[next].at; g.world.travel = null; g.dungeon = null; }
    commit();
    if (FOE.app.state.screen === 'world') FOE.app.openWorld('continue');
    return say(next ? `Nästa storystrid: ${next} vid ${D.WORLD.NODES[D.BATTLES[next].at].name || D.BATTLES[next].at} (kapitel ${D.BATTLES[next].chapter}).` : 'Storyn är klar: hela världen är öppen.');
  }
  /** Ta ett sidouppdrag och ställ truppen på platsen: foe.bounty('escort'). */
  function bounty(kind = null, board = 'oakhaven') {
    const g = game();
    const B = FOE.bounty;
    if (kind) kind = resolve('uppdragssorten', kind, NAMES.bounties());
    board = placeId(board);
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
   * foe.service('arena', { rank: 4, reset: true }): rank = så många ranker klarade,
   * reset = dygnets träning, basarens köp och arenans försök nollställs.
   */
  function service(id = 'wharf', { rank = null, reset = false } = {}) {
    const g = game();
    id = resolve('tjänsten', id, NAMES.services());
    const node = Object.keys(D.WORLD.NODES).find((n) => (D.WORLD.NODES[n].services || []).includes(id));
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
  /** Paragon-nivåer: foe.paragon(3, who). Hjälten måste vara nivå 40 i en Tier 2-klass. */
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

  /*
   * Hjälpen. cmds = kommandona raden gäller (det första är det man skriver i foe.help('…')),
   * ex = exempel, args = vad argumenten betyder, values = de giltiga värdena med namn.
   */
  const units = () => unitNames(liveBattle().units.filter((u) => u.alive && u.x >= 0 && !u.escaped));
  const deadHeroes = () => {
    const g = game();
    const dead = new Set((g.fallen || []).map((f) => f.id));
    return NAMES.heroes().filter((e) => dead.has(e[0]) && !g.roster[e[0]]);
  };
  const HELP = [
    { cmds: ['win', 'lose'], use: 'foe.win() / foe.lose()', desc: 'Avgör striden direkt (segerskärmen visas som vanligt)' },
    { cmds: ['combat'], use: "foe.combat() / foe.combat('table')", desc: 'Byt stridsläge i äventyret (utan argument växlar det). Låst i vanligt spel. Pågår en strid börjar den om i det nya läget', ex: ["foe.combat('tactical')", "foe.combat('bord')"], values: () => NAMES.combats() },
    { cmds: ['kill'], use: "foe.kill('rowan') / foe.kill('bandit') / foe.kill('enemies')", desc: 'Fäll en hjälte, alla fiender av en typ eller alla fiender i striden', ex: ["foe.kill('Varn')", "foe.kill('heroes')"], values: units, note: 'Värdena är enheterna i striden som pågår.' },
    { cmds: ['fate'], use: 'foe.fate(3, who)', desc: 'Ödets Tärning: sätt laddningarna för hjältarna i striden', args: "who: 'party' (standard) eller en hjälte i striden", ex: ['foe.fate(5)', "foe.fate(0, 'aldric')"], values: units, note: 'Värdena är enheterna i striden som pågår.' },
    { cmds: ['roll'], use: 'foe.roll(20) / foe.roll(20, 1, 15) / foe.roll(null)', desc: 'Bestäm nästa d20-slag (anfall och flykt vid bordet, Ödets Tärning, resan, händelser). null tömmer kön', args: 'Talen 1–20, i tur och ordning. foe.roll() visar kön', ex: ['foe.roll(20)', 'foe.roll(1, 1, 1)', 'foe.roll(null)'] },
    { cmds: ['mode'], use: "foe.mode() / foe.mode('classic')", desc: 'Byt spelstil (utan argument växlar det). Låst i vanligt spel', values: () => NAMES.modes() },
    { cmds: ['battle'], use: "foe.battle('ambush')", desc: 'Starta ett bakhåll här, eller en strid ur BATTLES', ex: ["foe.battle('prologue_2')", "foe.battle('c3_2')"], values: () => [['ambush', ['bakhåll här']], ...NAMES.battles()] },
    { cmds: ['skipPrologue'], use: 'foe.skipPrologue()', desc: 'Prologen klar: Rowan och Elowen ansluter, kartan öppnas' },
    { cmds: ['goto', 'town'], use: "foe.goto('irondeep')", desc: 'Res direkt till en plats. foe.town() = Oakhaven', ex: ["foe.goto('Irondeep Caves')", "foe.goto('vaelzar')"], values: () => NAMES.places() },
    { cmds: ['camp'], use: "foe.camp() / foe.camp('garrison')", desc: 'Öppna lägret här eller i gillet', values: () => NAMES.camps() },
    { cmds: ['places'], use: 'foe.places()', desc: 'Alla platser på kartan, och om de går att resa till och om städerna är öppna' },
    { cmds: ['unlock'], use: "foe.unlock() / foe.unlock('peaks') / foe.unlock('dravkhar')", desc: 'Öppna alla regioner och städer, en region eller en stad, utan att röra storyn', ex: ["foe.unlock('Ashen')", 'foe.unlock()'], values: () => [['all', ['allt']], ...NAMES.regions(), ...NAMES.towns()] },
    { cmds: ['lock'], use: 'foe.lock()', desc: 'Stäng det som foe.unlock öppnade' },
    { cmds: ['level'], use: 'foe.level(10, who)', desc: 'Levla till en nivå', args: "who: 'party' (standard), 'all', en hjälte eller en lista ['aldric', 'Lyra']", ex: ['foe.level(20)', "foe.level(15, 'rowan')"], values: () => NAMES.heroes() },
    { cmds: ['xp'], use: 'foe.xp(250, who)', desc: 'Ge XP', args: "who: som i foe.level", values: () => NAMES.heroes() },
    { cmds: ['heal'], use: 'foe.heal(who)', desc: 'Full HP (och väcker fallna)', args: "who: som i foe.level", values: () => NAMES.heroes() },
    { cmds: ['revive'], use: "foe.revive() / foe.revive('rowan')", desc: 'Hjältar som dog i Classic kommer tillbaka (som nyrekryterade)', values: deadHeroes, note: 'Värdena är hjältarna som har dött i det här äventyret.' },
    { cmds: ['repair'], use: 'foe.repair()', desc: 'Laga alla vapen: hjältarnas, förrådskistans och i striden' },
    { cmds: ['recruit'], use: "foe.recruit('lyra') / foe.recruit()", desc: 'Rekrytera en hjälte, eller alla', values: () => NAMES.heroes() },
    { cmds: ['list', 'roster'], use: 'foe.list() / foe.roster()', desc: 'Hjältarna i äventyret / alla hjältar i spelet', args: "who: 'all' (standard), 'party' eller en hjälte" },
    { cmds: ['skill'], use: "foe.skill('cardsharp', who)", desc: 'Lås upp en skill', args: "who: som i foe.level", ex: ["foe.skill('Cardsharp', 'rowan')"], values: () => NAMES.skills() },
    { cmds: ['support'], use: "foe.support('aldric', 'rowan', 45)", desc: 'Supportpoäng (C 10, B 25, A 45) och samtal vid elden', values: () => NAMES.heroes() },
    { cmds: ['gold'], use: 'foe.gold(5000)', desc: 'Lägg till guld (negativt drar av)' },
    { cmds: ['item'], use: "foe.item('steel_sword', 2)", desc: 'Föremål till förrådskistan, eller material', ex: ["foe.item('Steel Sword')"], values: () => NAMES.items() },
    { cmds: ['mats', 'items'], use: "foe.mats(20) / foe.items('sword')", desc: 'Alla material / lista föremål (filtrerat på id eller namn)' },
    { cmds: ['time', 'pass', 'weather'], use: "foe.time('night') / foe.pass(4) / foe.weather('rain')", desc: 'Tid och väder', ex: ["foe.time('natt')", "foe.weather('regn')"], values: () => [...NAMES.times(), ...NAMES.weathers()] },
    { cmds: ['tavernGame'], use: "foe.tavernGame('liars')", desc: 'Krogspel här och nu. { reset: true } = nya rundor för dygnet', ex: ["foe.tavernGame('Marta')", "foe.tavernGame('cups', { reset: true })"], values: () => NAMES.tavern() },
    { cmds: ['dungeon'], use: "foe.dungeon('frostfall', { floor: 2 })", desc: 'Gå in i en dungeon direkt, ev. på en senare våning', values: () => NAMES.dungeons() },
    { cmds: ['boss'], use: 'foe.boss()', desc: 'Ned till sista våningen, bredvid bossens sal' },
    { cmds: ['story'], use: "foe.story(3) / foe.story('c3_2') / foe.story('done')", desc: 'Hoppa i huvudstoryn (antal klara strider eller nästa strid) och res dit', values: () => [...NAMES.story(), ['done', ['klar']]] },
    { cmds: ['bounty'], use: "foe.bounty('escort', board)", desc: 'Ta ett sidouppdrag och ställ truppen där', args: "board: staden vars anslagstavla används (standard 'oakhaven')", values: () => NAMES.bounties() },
    { cmds: ['service'], use: "foe.service('arena', { rank: 4, reset: true })", desc: 'Öppna en tjänst i en by. rank = klarade ranker i arenan', ex: ["foe.service('Wharf')"], values: () => NAMES.services() },
    { cmds: ['endgame'], use: 'foe.endgame() / foe.endgame(false)', desc: 'Storyn klar: dungeonerna skalar efter truppens nivå' },
    { cmds: ['paragon'], use: 'foe.paragon(1, who)', desc: 'Paragon-nivåer för hjältar på nivå 40 (Tier 2). Första ger Slot C', args: "who: som i foe.level", values: () => NAMES.heroes() },
    { cmds: ['save'], use: 'foe.save()', desc: 'Spara direkt' },
    { cmds: ['game'], use: 'foe.game()', desc: 'Spelstatus (objektet som sparas)' },
    { cmds: ['help'], use: "foe.help() / foe.help('goto')", desc: 'Den här listan, eller ett kommando med exempel och alla giltiga värden', values: () => HELP.map((h) => [h.cmds[0], h.cmds.slice(1)]) },
  ];
  /** foe.help() = alla kommandon. foe.help('goto') = ett kommando med exempel och giltiga värden. */
  function help(cmd) {
    if (cmd === undefined) {
      console.log('%cFates of Eldoria – utvecklarverktyg', `${STYLE};font-size:14px`);
      console.table(Object.fromEntries(HELP.map((h) => [h.use, { gör: h.desc }])));
      return say("foe.help('goto') visar ett kommando med exempel och alla giltiga värden. Namn går lika bra som id: foe.goto('Irondeep Caves'), foe.recruit('Lyra').");
    }
    const key = resolve('kommandot', String(cmd).replace(/^foe\./, '').replace(/\(.*$/, ''), HELP.map((h) => [h.cmds[0], h.cmds.slice(1)]));
    const h = HELP.find((x) => x.cmds[0] === key);
    console.log(`%c${h.use}%c\n${h.desc}.${h.args ? `\n${h.args}.` : ''}`, STYLE, '');
    if (h.ex) console.log(`Exempel:\n  ${h.ex.join('\n  ')}`);
    if (!h.values) return undefined;
    let vals;
    try { vals = h.values(); } catch (e) { return say(`${h.note || ''} ${e.message}`.trim()); }
    if (!vals.length) return say(`Inga giltiga värden just nu.${h.note ? ` ${h.note}` : ''}`);
    console.log(`Giltiga värden (id eller namn, stora/små bokstäver och mellanslag spelar ingen roll; början av namnet räcker om den är unik):${h.note ? `\n${h.note}` : ''}`);
    console.table(Object.fromEntries(vals.map(([id, list]) => [id, { namn: list.filter(Boolean).join(' / ') }])));
    return undefined;
  }

  // Fel visas som en kort rad i stället för en stackspårning
  const safe = (fn) => (...args) => {
    try { return fn(...args); } catch (e) { console.warn(`[foe] ${e.message}`); return undefined; }
  };
  const api = {
    help, win, lose, battle, combat, kill, fate, roll, mode, skipPrologue, goto, town, camp, places, unlock, lock,
    level, xp, heal, revive, repair, recruit, skill, support, list, roster,
    gold, item, mats, items, time, pass, weather, save, tavernGame, dungeon, boss, endgame, paragon, story, bounty, service,
    game: () => FOE.app?.state.game || null,
  };
  for (const k of Object.keys(api)) if (k !== 'game') api[k] = safe(api[k]);
  FOE.dev = window.foe = Object.freeze(api);
})(window.FOE = window.FOE || {});
