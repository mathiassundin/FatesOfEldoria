/**
 * worldScreen.js – Världskartan (steg 4, konceptbild 3, 6 och 17).
 *
 * Den målade kartan (assets/scenes/worldmap_eldoria) visas med SceneStage.
 * Varje plats är en knapp ovanpå bilden. Första klicket väljer platsen och
 * visar den i panelen, ett klick till (eller "Res hit") reser dit etapp för
 * etapp. Varje etapp slår resetärningen (js/world.js) med tärningen över
 * kartan, och händelser och bakhåll visas i en dialog med DC-slag.
 *
 * Smala stående skärmar: kartan behåller sin höjd och går att panorera i sidled
 * i stället för att krympa till ett frimärke. Ledarens figur visar var truppen är.
 */
(function (FOE) {
  'use strict';

  const { t, tRaw } = FOE.i18n;
  const D = FOE.data;
  const { REGIONS, NODES, ROUTES } = D.WORLD;
  const W = FOE.world;
  const { audio } = FOE;
  const { animateD20 } = FOE.dice;

  const $ = (sel, root = document) => root.querySelector(sel);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  let ctx = null;
  let stage = null;
  let selected = null;
  let busy = false;
  let gmText = null;    // funktion → spelledarens replik (översätts om vid språkbyte)

  const game = () => ctx.getGame();
  const speed = () => ctx.settings().animationSpeed;
  const still = () => ctx.reducedMotion() || speed() === 'skip';
  const nodeName = (id) => NODES[id].name || t(`world.kinds.${NODES[id].kind}`);
  /** Platsen i en mening: egennamnet, annars obestämd form ("en lägereld"). */
  const placeName = (id) => NODES[id].name || t(`world.kindsIndef.${NODES[id].kind}`);
  const kindName = (id) => t(`world.kinds.${NODES[id].kind}`);
  const heroName = (id) => D.ROSTER_BY_ID[id]?.name || id;
  // regionerna som storyn har stängt går inte att resa genom (js/story.js, fråga 18)
  const allow = (id) => !FOE.story.lockOf(game(), id);
  const route = (id) => W.pathTo(game().location, id, allow);
  const itemName = (id) => t(`items.${id}.name`);

  /* ---------- Spelledaren ---------- */
  function say(producer, { speak = true } = {}) {
    gmText = producer;
    FOE.narrative.set($('#world-gm-text'), producer());
    if (speak && ctx.isOpen()) audio.speak(producer());
  }
  const sayKey = (key, params) => say(() => {
    const v = tRaw(key);
    return Array.isArray(v) ? t(`${key}.${Math.floor(Math.random() * v.length)}`, params) : t(key, params);
  });

  /* ---------- Kartan ---------- */
  function build() {
    if (stage) return;
    stage = new FOE.renderer.SceneStage($('#world-map'), { sceneId: 'worldmap_eldoria', fit: 'contain', aspect: D.WORLD.IMG_W / D.WORLD.IMG_H });
    for (const [a, b] of ROUTES) {
      stage.addRoute(`route:${a}|${b}`, [[NODES[a].x, NODES[a].y], [NODES[b].x, NODES[b].y]], { kind: 'world' });
    }
    for (const id of Object.keys(NODES)) {
      const btn = stage.addNode({ id, x: NODES[id].x, y: NODES[id].y, kind: NODES[id].kind, label: nodeName(id), onClick: () => onNode(id) });
      btn.dataset.node = id;
      // ikon för platser på omålad mark (icons i data/world.js), bakom ringen
      for (const [key, dx = 0, dy = 0, scale = 1] of NODES[id].icons || []) {
        const img = document.createElement('img');
        img.className = 'scene-node__icon';
        img.alt = '';
        img.draggable = false;
        img.dataset.asset = [].concat(key).join('|'); // reservkedja: den första bilden som finns
        img.style.cssText = `--dx:${dx};--dy:${dy};--s:${scale}`;
        btn.prepend(img);
      }
      if (NODES[id].label) btn.dataset.label = NODES[id].label;
      btn.addEventListener('keydown', onNodeKey);
      btn.addEventListener('focus', () => panTo(id, { smooth: true }));
    }
  }

  /** Ikonernas bilder (de laddas i bakgrunden; render körs igen när de är klara). */
  function paintIcons() {
    for (const img of document.querySelectorAll('#world-map .scene-node__icon')) {
      let src = null;
      for (const key of img.dataset.asset.split('|')) if ((src = FOE.assets?.get(key)?.src)) break;
      img.hidden = !src;
      if (src && img.src !== src) img.src = src;
    }
  }

  function routeEl(a, b) {
    return stage.routes.get(`route:${a}|${b}`) || stage.routes.get(`route:${b}|${a}`);
  }

  /** Ledarens figur (första hjälten i truppen) står vid platsen, lite nedanför ikonen. */
  const tokenPos = (id) => ({ x: NODES[id].x + 3.4, y: NODES[id].y + 3.6 });

  function placeParty() {
    const g = game();
    const leader = g.party.find((id) => g.roster[id]?.alive !== false) || Object.keys(g.roster)[0];
    const at = g.world.travel ? mid(g.world.travel.from, g.world.travel.to) : tokenPos(g.location);
    const existing = stage.items.get('party');
    if (!existing || existing.hero !== leader) {
      stage.addSprite({ id: 'party', hero: leader, x: at.x, y: at.y, height: 10, label: heroName(leader) });
      stage.items.get('party').node.classList.add('world-token');
    } else {
      stage.moveSprite('party', at.x, at.y, 0);
    }
  }

  function mid(a, b) {
    const pa = tokenPos(a);
    const pb = tokenPos(b);
    return { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
  }

  /** Flytta figuren. Tiden följer avståndet och animationsinställningen. */
  async function moveParty(pos) {
    const it = stage.items.get('party');
    const d = Math.hypot(pos.x - it.x, pos.y - it.y);
    const ms = still() ? 0 : Math.round((speed() === 'fast' ? 14 : 28) * d + 200);
    panToPoint(pos.x, pos.y, { smooth: !still() });
    await stage.moveSprite('party', pos.x, pos.y, ms);
  }

  /* ---------- Panorering på smala skärmar ---------- */
  function panToPoint(xPct, _yPct, { smooth = false } = {}) {
    const root = $('#world-map');
    if (root.dataset.pan !== 'true') return;
    const frame = root.querySelector('.scene-stage__frame');
    const left = (xPct / 100) * frame.offsetWidth - root.clientWidth / 2;
    root.scrollTo({ left: Math.max(0, left), behavior: smooth ? 'smooth' : 'auto' });
  }
  const panTo = (id, opts) => panToPoint(NODES[id].x, NODES[id].y, opts);

  /**
   * Kartans storlek: hela bilden ryms ("contain") när den blir minst 480 px bred.
   * Annars (smala stående skärmar) fyller den höjden och panoreras i sidled.
   * Etiketterna visas efter hur stor kartan blir: alla, bara städer och
   * dungeons, eller bara vald plats och truppens plats.
   */
  function layout() {
    if (!stage) return;
    const root = $('#world-map');
    const ar = D.WORLD.IMG_W / D.WORLD.IMG_H;
    const cw = root.clientWidth;
    const ch = root.clientHeight;
    const containW = Math.min(cw, ch * ar);
    const pan = containW < 480 && ch * ar > cw * 1.15;
    root.dataset.pan = String(pan);
    const frameW = pan ? ch * ar : containW;
    $('#world-root').dataset.labels = frameW >= 980 ? 'all' : frameW >= 620 ? 'major' : 'none';
    if (pan) panTo(selected || game().location);
    renderQuestArrow();
  }

  /* ---------- Visning ---------- */
  function render() {
    const g = game();
    if (!g || !stage) return;
    paintIcons();
    const here = g.location;
    const near = new Set(W.neighborsOf(here).filter(allow));
    const path = selected && selected !== here ? route(selected) || [] : [];
    const onPath = new Set(path);
    const storyAt = FOE.story.next(g) ? D.BATTLES[FOE.story.next(g)].at : null;
    const bountyAt = FOE.bounty?.target(g);
    // huvuduppdragets väg: guldprickar från truppen till målet, etapp för etapp
    const questPath = storyAt && storyAt !== here ? route(storyAt) || [] : [];

    for (const id of Object.keys(NODES)) {
      const btn = stage.items.get(id).node;
      const locked = !!FOE.story.lockOf(g, id);
      const state = id === here ? 'here' : near.has(id) ? 'near' : g.world.visited.includes(id) ? 'visited' : 'far';
      btn.dataset.state = state;
      btn.dataset.major = String(['town', 'village', 'dungeon'].includes(NODES[id].kind));
      btn.dataset.locked = String(locked);
      // en dungeon som storyn ännu inte öppnat: grå med lås, men går att resa till och läsa om
      const sealed = !locked && !!FOE.story.dungeonLock(g, id);
      btn.dataset.sealed = String(sealed);
      // huvuduppdraget och ett antaget sidouppdrag syns som märken på platsen
      btn.dataset.quest = id === storyAt ? 'story' : id === bountyAt ? 'bounty' : '';
      // på en liten karta står målets skylt bredvid platsen (inte under, där målrutan ligger)
      if (id === storyAt) btn.dataset.questSide = NODES[id].x > 70 ? 'left' : 'right';
      btn.classList.toggle('is-selected', id === selected);
      btn.classList.toggle('is-path', onPath.has(id));
      btn.querySelector('.scene-node__label').textContent = nodeName(id);
      const bits = [nodeName(id)];
      if (NODES[id].name) bits.push(kindName(id));
      bits.push(REGIONS[NODES[id].region].name);
      if (id === here) bits.push(t('world.here'));
      else if (locked) bits.push(t('world.lockedShort'));
      else if (sealed) bits.push(t('world.sealedShort'));
      else bits.push(t('world.stages', { n: route(id)?.length ?? 0 }));
      if (id === storyAt) bits.push(t('world.questStory'));
      if (id === bountyAt) bits.push(t('world.questBounty'));
      btn.setAttribute('aria-label', bits.join(', '));
      if (id === here) btn.setAttribute('aria-current', 'location');
      else btn.removeAttribute('aria-current');
      btn.setAttribute('aria-pressed', String(id === selected));
    }
    // vägarna: grannarna svagt, vägen till vald plats tydligt
    const pairsOf = (list) => {
      const out = new Set();
      [here, ...list].forEach((a, i, arr) => { if (arr[i + 1]) out.add([a, arr[i + 1]].sort().join('|')); });
      return out;
    };
    const pathPairs = pairsOf(path);
    const questPairs = pairsOf(questPath);
    for (const [a, b] of ROUTES) {
      const el = routeEl(a, b);
      const key = [a, b].sort().join('|');
      el.classList.toggle('is-path', pathPairs.has(key));
      el.classList.toggle('is-near', !pathPairs.has(key) && (a === here || b === here));
      el.classList.toggle('is-quest', questPairs.has(key));
    }
    stage.setTint(g.timeOfDay, g.currentWeather);
    renderBar();
    renderQuest();
    renderQuestArrow();
    renderPanel();
    renderParty();
    $('#world-root').dataset.busy = String(busy);
  }

  function renderBar() {
    const g = game();
    const at = g.world.travel ? g.world.travel.to : g.location;
    $('#world-region').textContent = REGIONS[NODES[at].region].name;
    $('#world-sky').dataset.time = g.timeOfDay;
    $('#world-clock').dataset.weather = g.currentWeather;
    // resproviantet från kajen i Alderford (steg 10) står efter klockan så länge det räcker
    const food = FOE.services?.provisions(g) || 0;
    $('#world-clock-text').textContent = t('world.clock', { day: g.day, time: t(`times.${g.timeOfDay}`), weather: t(`weather.${g.currentWeather}`) })
      + (food ? ` · ${t('world.provisionsLeft', { n: food })}` : '');
    $('#world-gold').textContent = t('party.gold', { gold: g.gold });
  }

  /**
   * Scenbilden för en plats i kortet (designbeslut 3.8). art = regionens suffix.
   * Bara bilder som finns i assets/scenes/ (CATALOG i js/assetLoader.js).
   * Städerna visar sitt torg (bg_<stad>, D.TOWN.SQUARES).
   */
  function placeScene(id, n) {
    if (n.scene) return n.scene;
    const art = REGIONS[n.region].art;
    switch (n.kind) {
      case 'town': return D.TOWN?.SQUARES[id]?.scene || `market_${art}`;
      case 'trade': return `tradepost_${art}`;
      case 'cross': return `crossroad_${art}`;
      case 'camp': return 'camp_scene';
      case 'dungeon': return 'dungeon_scene';
      case 'village': return 'village_scene';
      default: return null;
    }
  }

  /** Bilden överst i kortet, hel i 16:9 (ingen beskärning). Saknas bilden döljs rutan. */
  function renderPicture(id, n) {
    const pic = $('#wp-pic');
    let img = null;
    // en lista är en reservkedja (data/world.js): den första bilden som finns
    if (FOE.assets) for (const sceneId of [].concat(placeScene(id, n) || [])) if ((img = FOE.assets.scene(sceneId))) break;
    pic.hidden = !img;
    if (img && pic.src !== img.src) pic.src = img.src;
  }

  /**
   * Huvuduppdraget i kartans nedre vänstra hörn (konceptbild 3): kapitlet och målet.
   * Ett klick väljer platsen där storyn fortsätter.
   */
  function renderQuest() {
    const g = game();
    const box = $('#world-quest');
    const nextId = FOE.story.next(g);
    const p = FOE.story.progress(g);
    if (!nextId) {
      box.dataset.target = '';
      $('#world-quest-title').textContent = t('world.quest.doneTitle');
      $('#world-quest-goal').textContent = t('world.quest.doneGoal');
      box.setAttribute('aria-label', `${t('world.quest.doneTitle')}. ${t('world.quest.doneGoal')}`);
      return;
    }
    const at = D.BATTLES[nextId].at;
    box.dataset.target = at;
    const title = t('world.quest.title', { n: p.chapter, name: t(`story.chapters.${p.chapter}.name`) });
    const n = at === g.location ? 0 : route(at)?.length || 0;
    const goal = at === g.location ? t('world.quest.fightHere', { battle: t(`story.battles.${nextId}.name`) })
      : n ? t(n === 1 ? 'world.quest.goToStage' : 'world.quest.goToStages', { place: nodeName(at), n }) : t('world.quest.goTo', { place: nodeName(at) });
    $('#world-quest-title').textContent = title;
    $('#world-quest-goal').textContent = goal;
    box.setAttribute('aria-label', `${title}. ${goal}. ${t('world.quest.show')}`);
  }

  /**
   * Kantpilen: på en panorerad karta (smala skärmar) pekar en "!" mot målet när
   * det ligger utanför bild. Ett klick panorerar dit, som målrutan.
   */
  function renderQuestArrow() {
    const arrow = $('#world-quest-arrow');
    const root = $('#world-map');
    const at = $('#world-quest').dataset.target;
    let side = '';
    const frame = root.querySelector('.scene-stage__frame');
    if (at && frame && root.dataset.pan === 'true') {
      const x = (NODES[at].x / 100) * frame.offsetWidth - root.scrollLeft;
      const pad = 16;
      if (x < pad) side = 'left';
      else if (x > root.clientWidth - pad) side = 'right';
    }
    arrow.hidden = !side;
    arrow.dataset.side = side;
    if (side) arrow.setAttribute('aria-label', t('world.quest.arrow', { place: nodeName(at) }));
  }

  function onQuest() {
    const at = $('#world-quest').dataset.target;
    if (!at || busy) return;
    audio.play('click');
    selected = at;
    render();
    panTo(at, { smooth: !still() });
    stage.items.get(at)?.node.focus({ preventScroll: true });
    ctx.announce(`${nodeName(at)}. ${t('world.questStory')}`);
  }

  function renderPanel() {
    const g = game();
    const id = selected || g.location;
    const n = NODES[id];
    const here = id === g.location;
    const lock = FOE.story.lockOf(g, id);
    const storyId = FOE.story.battleAt(g, id);
    const bountyHere = FOE.bounty?.target(g) === id;
    $('#wp-kind').textContent = `${kindName(id)} · ${REGIONS[n.region].name}`;
    $('#wp-name').textContent = nodeName(id);
    const meta = $('#wp-meta');
    meta.textContent = '';
    const line = (text, cls = '') => {
      const li = document.createElement('li');
      li.textContent = text;
      if (cls) li.className = cls;
      meta.appendChild(li);
    };
    const sealed = !lock && FOE.story.dungeonLock(g, id);
    if (sealed) line(t('world.sealedLine'), 'is-warn');
    if (here) line(t('world.youAreHere'), 'is-here');
    else if (lock) line(t('world.lockedLine', { region: REGIONS[lock].name }), 'is-warn');
    else {
      const steps = route(id).length;
      line(t(steps === 1 ? 'world.oneStage' : 'world.stagesAway', { n: steps }));
    }
    if (storyId) line(t('world.storyLine', { battle: t(`story.battles.${storyId}.name`) }), 'is-quest');
    if (bountyHere) line(t('world.bountyLine', { name: FOE.bounty.title(g) }), 'is-quest');
    if (n.kind === 'town' && !n.home && FOE.story.townOpen(g, id)) line(t('world.townOpen'), 'is-here');
    if (n.levels) line(t('world.levels', { min: n.levels[0], max: n.levels[1] }));
    const dg = D.DUNGEONS?.[id];
    if (dg) {
      line(dg.raid ? t('world.raidBoss', { boss: D.ENEMIES[dg.boss.tpl].name }) : t('world.dungeonFloors', { n: dg.floors, boss: D.ENEMIES[dg.boss.tpl].name }));
      const clears = FOE.dungeon.record(g, id).clears;
      if (clears) line(t('world.dungeonCleared', { n: clears }), 'is-here');
    }
    const rec = W.regionLevel(n.region);
    if (!n.levels && W.partyLevel(g) < rec) line(t('world.dangerous', { level: rec }), 'is-warn');
    if (g.timeOfDay === 'night' && !here) line(t('world.nightRisk', { n: W.NIGHT_PENALTY }), 'is-warn');
    const desc = tRaw(`world.nodes.${id}`);
    // en stängd region: spelledaren berättar varför (fråga 18), aldrig "låst av storyn"
    $('#wp-text').textContent = lock ? t(`world.locks.${lock}`) : sealed ? t(`world.sealed.${id}`) : typeof desc === 'string' ? desc : t(`world.desc.${n.kind}`);
    renderPicture(id, n);

    const actions = $('#wp-actions');
    actions.textContent = '';
    const add = (label, fn, { primary = false, key = '' } = {}) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn btn--small${primary ? ' btn--primary' : ''}`;
      btn.textContent = label;
      if (key) btn.dataset.wact = key;
      if (busy) btn.setAttribute('aria-disabled', 'true');
      btn.addEventListener('click', () => { if (!busy) fn(); });
      actions.appendChild(btn);
      return btn;
    };
    if (!here) {
      if (!lock) add(t('world.travel'), () => travelTo(id), { primary: true, key: 'travel' });
    } else if (storyId || bountyHere) {
      // huvuduppdraget (och sidouppdraget) först, platsens vanliga knappar efter
      if (storyId) add(t('world.storyFight'), () => startStory(storyId), { primary: true, key: 'story' });
      if (bountyHere) add(t('world.bountyFight'), startBounty, { primary: !storyId, key: 'bounty' });
      if (n.kind === 'camp') add(t('world.makeCamp'), () => ctx.openCamp(), { key: 'camp' });
      else if (n.services) n.services.forEach((s) => add(t(`world.services.${id}.${s}.name`), () => openService(id, s), { key: `service-${s}` }));
      else if (n.kind !== 'cross' && n.kind !== 'trade') add(t(sealed ? 'world.enterSealed' : n.kind === 'dungeon' ? 'world.enterDungeon' : 'world.visit', { name: nodeName(id) }), () => visit(id), { key: 'visit' });
    } else if (n.kind === 'camp') {
      add(t('world.makeCamp'), () => ctx.openCamp(), { primary: true, key: 'camp' });
      add(t('world.rest'), restHere, { key: 'rest' });
    } else if (n.services) {
      n.services.forEach((s, i) => add(t(`world.services.${id}.${s}.name`), () => openService(id, s), { primary: i === 0, key: `service-${s}` }));
    } else if (n.kind !== 'cross') {
      add(t(sealed ? 'world.enterSealed' : n.kind === 'dungeon' ? 'world.enterDungeon' : 'world.visit', { name: nodeName(id) }), () => visit(id), { primary: !sealed, key: 'visit' });
    }
    add(t('world.openParty'), () => ctx.openParty(), { key: 'party' });
  }

  function renderParty() {
    const g = game();
    const list = $('#world-party');
    list.textContent = '';
    const heroes = W.activeHeroes(g);
    const hpOf = (u) => ({ hp: u.hp, max: FOE.game.getStats(u).hp });
    for (const u of heroes) {
      const c = document.createElement('canvas');
      c.className = 'world-party__face';
      c.width = 32;
      c.height = 32;
      c.setAttribute('aria-hidden', 'true');
      // HP-stapeln under ansiktet: skadorna följer med mellan striderna
      const { hp, max } = hpOf(u);
      const pct = Math.round((hp / max) * 100);
      const bar = document.createElement('span');
      bar.className = 'world-party__hp';
      bar.dataset.level = pct <= 25 ? 'low' : pct <= 60 ? 'mid' : 'ok';
      bar.style.setProperty('--pct', `${pct}%`);
      const hero = document.createElement('span');
      hero.className = 'world-party__hero';
      hero.setAttribute('aria-hidden', 'true');
      hero.title = `${heroName(u.id)}: ${t('battle.hpOf', { hp, max })}`;
      hero.append(c, bar);
      list.appendChild(hero);
      FOE.renderer.drawPortrait(c, D.ROSTER_BY_ID[u.id], { crop: 'face' });
    }
    const lv = document.createElement('span');
    lv.className = 'world-party__lv';
    lv.textContent = t('world.partyLevel', { level: W.partyLevel(g) });
    list.appendChild(lv);
    list.setAttribute('aria-label', `${t('world.openParty')}: ${heroes.map((u) => `${heroName(u.id)} (${t('battle.result.lv', { level: u.level })}, ${t('battle.hpOf', hpOf(u))})`).join(', ')}`);
  }

  /* ---------- Val av plats ---------- */
  function onNode(id) {
    if (busy) return;
    const g = game();
    const lock = FOE.story.lockOf(g, id);
    if (id === selected && id !== g.location && !lock) {
      travelTo(id);
      return;
    }
    selected = id;
    audio.play('click');
    render();
    if (lock) ctx.announce(`${nodeName(id)}. ${t('world.lockedLine', { region: REGIONS[lock].name })}`);
    else if (id !== g.location) {
      const steps = route(id).length;
      ctx.announce(`${nodeName(id)}. ${t(steps === 1 ? 'world.oneStage' : 'world.stagesAway', { n: steps })}. ${t('world.pressAgain')}`);
    } else ctx.announce(`${nodeName(id)}. ${t('world.youAreHere')}`);
  }

  /** Piltangenterna går till närmaste plats åt det hållet (inom ±60°). */
  function onNodeKey(e) {
    const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const dir = dirs[e.key];
    if (!dir) return;
    e.preventDefault();
    const from = NODES[e.currentTarget.dataset.node];
    let best = null;
    for (const [id, n] of Object.entries(NODES)) {
      const dx = n.x - from.x;
      const dy = (n.y - from.y) * (D.WORLD.IMG_H / D.WORLD.IMG_W);
      const d = Math.hypot(dx, dy);
      if (!d) continue;
      const cos = (dx * dir[0] + dy * dir[1]) / d;
      if (cos < 0.5) continue;
      const score = d * (2 - cos);
      if (!best || score < best.score) best = { id, score };
    }
    if (best) stage.items.get(best.id).node.focus();
  }

  /* ---------- Platser: städernas torg (när storyn öppnat dem), dungeons och tjänsterna i byarna ---------- */
  function visit(id) {
    const n = NODES[id];
    // Oakhaven och städerna som storyn har öppnat (Dravkhar, Irondeep, Sylvanor, Vael-Zar)
    if (n.kind === 'town' && FOE.story.townOpen(game(), id)) {
      ctx.openTown({ town: id });
      return;
    }
    // en dungeon som storyn ännu inte öppnat: spelledaren berättar varför (ingen strid, inget slag)
    if (D.DUNGEONS?.[id] && FOE.story.dungeonLock(game(), id) && !game().dungeon) {
      audio.play('cancel');
      sayKey(`world.sealed.${id}`, { name: nodeName(id) });
      ctx.announce(`${t('world.sealedLine')} ${gmText()}`);
      return;
    }
    // dungeonerna och raiden (steg 8): rumskartan (js/dungeonScreen.js)
    if (D.DUNGEONS?.[id] && !game().battle) {
      if (!game().dungeon) FOE.dungeon.enter(game(), id);
      ctx.persist();
      ctx.openDungeon();
      return;
    }
    audio.play('confirm');
    const key = n.kind === 'dungeon' ? (n.cleared ? 'world.gm.cleared' : 'world.gm.sealed') : n.kind === 'trade' ? 'world.gm.trade' : n.kind === 'village' ? 'world.gm.village' : 'world.gm.town';
    sayKey(key, { name: nodeName(id) });
    ctx.announce(gmText());
  }

  /**
   * En tjänst i en by (services i data/world.js): bilden hel, namn och beskrivning, och
   * under dem tjänstens panel (steg 10, js/serviceScreen.js). Garnisonen i Highwatch har
   * anslagstavlan (js/bountyBoard.js).
   */
  let service = null; // [nod, tjänst] i den öppna tjänstedialogen

  function openService(id, s) {
    service = [id, s];
    fillService(true);
    audio.play('confirm');
    sayKey(`world.services.${id}.${s}.greet`);
    const d = $('#service-dialog');
    if (!d.open) d.showModal();
    d.querySelector('.dialog__inner').scrollTop = 0;
    $('#service-close').focus({ preventScroll: true });
  }

  /** Tjänstedialogens bild och texter (igen vid språkbyte och när bilden laddats). */
  function fillService(fresh = false) {
    const [id, s] = service;
    const base = `world.services.${id}.${s}`;
    const img = FOE.assets?.scene(`${id}_${s}`);
    $('#service-pic').hidden = !img;
    if (img && $('#service-img').src !== img.src) $('#service-img').src = img.src;
    $('#service-kicker').textContent = nodeName(id);
    $('#service-title').textContent = t(`${base}.name`);
    $('#service-text').textContent = t(`${base}.text`);
    $('#service-panel').hidden = !FOE.serviceScreen.has(id, s);
    $('#service-dialog').classList.toggle('service--panel', FOE.serviceScreen.has(id, s));
    if (FOE.serviceScreen.has(id, s)) {
      FOE.serviceScreen.render($('#service-panel'), id, s, { getGame: game, persist: ctx.persist, announce: ctx.announce, onChange: render, startArena }, { fresh });
    } else $('#service-panel').textContent = '';
  }

  /** Arenan i Sunscorch (steg 10): avgiften betalas och striden börjar (högst tre hjältar). */
  function startArena(rank) {
    if (busy) return;
    const r = FOE.services.arenaBattle(game(), rank);
    if (!r.ok) return;
    $('#service-dialog').close();
    ctx.persist();
    ctx.startBattle('arena', r.def);
  }

  function restHere() {
    const g = game();
    audio.play('confirm');
    const r = W.rest(g);
    ctx.persist();
    render();
    const params = { day: g.day, time: t(`times.${g.timeOfDay}`).toLocaleLowerCase(), weather: t(`weather.${g.currentWeather}`).toLocaleLowerCase() };
    say(() => `${t(r.newDay ? 'world.gm.restNewDay' : 'world.gm.rest', params)}${restNote(r)}`);
    ctx.announce(`${t('world.clock', { day: g.day, time: t(`times.${g.timeOfDay}`), weather: t(`weather.${g.currentWeather}`) })}. ${gmText()}`);
  }

  /** Vad vilan gjorde med såren (läkning vid lägerelden, CAMP.RECOVERY). */
  function restNote(r) {
    if (r.healed?.length) return ` ${t('world.gm.restHealed', { cap: D.CAMP.RECOVERY.restCap })}`;
    return r.hurt ? ` ${t('world.gm.restCapped', { cap: D.CAMP.RECOVERY.restCap })}` : '';
  }

  /* ---------- Resan ---------- */
  async function travelTo(target) {
    const g = game();
    const path = route(target);
    if (!path || !path.length || busy) return;
    busy = true;
    audio.play('confirm');
    render();
    let goOn = true;
    for (const next of path) {
      if (!ctx.isOpen()) break;
      goOn = await hop(next);
      if (!goOn) break;
    }
    if (!ctx.isOpen()) { busy = false; return; }
    busy = false;
    if (goOn) selected = game().location;
    render();
    // fokus tillbaka på platsen där truppen står
    if (goOn && !document.querySelector('dialog[open]')) stage.items.get(game().location)?.node.focus({ preventScroll: true });
  }

  /** En etapp. Returnerar true om resan kan fortsätta. */
  async function hop(to) {
    const g = game();
    const from = g.location;
    const res = W.beginHop(g, to);
    ctx.persist();
    routeEl(from, to)?.classList.add('is-active');
    await showRoll(res.roll);
    // spelaren lämnade kartan medan tärningen rullade: etappen vänder tillbaka när kartan öppnas igen
    if (!ctx.isOpen()) return false;
    renderBar();
    stage.setTint(g.timeOfDay, g.currentWeather);
    const timeNote = res.time?.newDay ? t('world.newDay', { day: g.day }) : '';
    let goOn = true;
    switch (res.roll.outcome) {
      case 'calm': {
        await moveParty(tokenPos(to));
        const xp = W.calmXp(g);
        W.arrive(g);
        ctx.persist();
        sayKey('world.gm.calm');
        ctx.announce(`${nodeName(to)}. ${t('world.calmSay', { list: xpList(xp) })} ${levelUps(xp)} ${timeNote}`);
        break;
      }
      case 'lucky': {
        await moveParty(tokenPos(to));
        const loot = W.applyLucky(g, res.lucky, to);
        W.arrive(g);
        ctx.persist();
        render();
        await showFind(loot, to);
        break;
      }
      case 'event':
      case 'ambush': {
        await moveParty(mid(from, to));
        const eventId = res.roll.outcome === 'ambush' ? 'ambush' : W.pickEvent(g);
        const r = await runEvent(eventId);
        if (r.battle) {
          routeEl(from, to)?.classList.remove('is-active');
          startAmbush(r.battle);
          return false;
        }
        // en avstickare eller ett misslyckat vadande tar tid
        renderBar();
        await moveParty(tokenPos(to));
        W.arrive(g);
        ctx.persist();
        break;
      }
      default:
    }
    routeEl(from, to)?.classList.remove('is-active');
    render();
    if (timeNote && res.roll.outcome !== 'calm') ctx.announce(timeNote);
    return goOn;
  }

  /** Nya nivåer efter XP på vägen, som text för skärmläsaren och panelen. */
  /** "Aldric +40, Rowan +12": XP:n skalas efter nivån, så varje hjälte får sin egen summa. */
  function xpList(xp) {
    return xp.filter((e) => e.gained > 0).map((e) => `${heroName(e.id)} +${e.gained}`).join(', ');
  }

  function levelUps(xp) {
    return xp.filter((e) => e.levels.length).map((e) => t('world.levelUp', { name: heroName(e.id), level: e.levels[e.levels.length - 1] })).join(' ');
  }

  /** Resetärningen över kartan: animeras, visar summan och utfallet. */
  async function showRoll(r) {
    const box = $('#world-roll');
    const label = $('#world-roll-label');
    label.textContent = t('world.rolling');
    box.hidden = false;
    ctx.announce(t('dice.rolling'));
    const ms = still() ? 0 : speed() === 'fast' ? 450 : 900;
    await animateD20($('#world-die'), $('#world-die-value'), r.roll, { durationMs: ms, reducedMotion: still(), onTick: () => audio.play('diceTick') });
    audio.play('diceLand');
    const outcome = t(`dice.outcomes.${r.outcome}`);
    // natten (−2) och resproviantet från kajen i Alderford (+1, steg 10)
    const mods = [r.night ? t('world.modNight', { mod: `\u2212${Math.abs(r.night)}` }) : '', r.food ? t('world.modFood', { mod: `+${r.food}` }) : ''].filter(Boolean).join(' ');
    const sum = mods ? t('world.rollMods', { roll: r.roll, mods, total: r.total }) : t('world.rollPlain', { roll: r.roll });
    label.textContent = `${sum} ${outcome}`;
    setTimeout(() => audio.play(r.roll === 20 ? 'crit' : r.roll === 1 ? 'fumble' : r.outcome === 'lucky' ? 'levelUp' : 'click'), 150);
    const gmKey = r.roll === 20 ? 'crit' : r.roll === 1 ? 'fumble' : r.outcome;
    sayKey(`world.gm.roll.${gmKey}`);
    ctx.announce(`${sum} ${outcome} ${gmText()}`, { assertive: r.outcome === 'ambush' });
    await sleep(still() ? 900 : speed() === 'fast' ? 700 : 1300);
    box.hidden = true;
  }

  /* ---------- Händelser i dialogen ---------- */
  const dialog = () => $('#event-dialog');

  function openDialog({ kicker, title, text }) {
    const d = dialog();
    $('#event-kicker').textContent = kicker;
    $('#event-title').textContent = title;
    FOE.narrative.set($('#event-text'), text);
    $('#event-roll').hidden = true;
    $('#event-result').hidden = true;
    $('#event-rewards').hidden = true;
    $('#event-rewards').textContent = '';
    $('#event-choices').textContent = '';
    $('#event-choices').hidden = false;
    $('#event-footer').hidden = true;
    d.dataset.kind = kicker === t('world.ambushKicker') ? 'ambush' : 'event';
    if (!d.open) d.showModal();
    d.querySelector('.dialog__inner').scrollTop = 0;
  }

  /** Visa resultatet och vänta på knappen längst ned. */
  function finishDialog({ result, rewards = [], button }) {
    return new Promise((resolve) => {
      const res = $('#event-result');
      res.textContent = result;
      res.hidden = !result;
      const list = $('#event-rewards');
      list.textContent = '';
      for (const r of rewards) {
        const li = document.createElement('li');
        li.textContent = r;
        list.appendChild(li);
      }
      list.hidden = !rewards.length;
      $('#event-choices').hidden = true;
      $('#event-footer').hidden = false;
      const btn = $('#event-continue');
      btn.textContent = button;
      const done = () => {
        btn.removeEventListener('click', done);
        dialog().close();
        resolve();
      };
      btn.addEventListener('click', done);
      btn.focus({ preventScroll: true });
      ctx.announce(`${result} ${rewards.join('. ')}`);
    });
  }

  /** Texter för belöningar och kostnader. */
  function rewardLines(out) {
    const lines = [];
    if (out.gold > 0) lines.push(t('world.reward.gold', { gold: out.gold }));
    if (out.gold < 0) lines.push(t('world.reward.paid', { gold: -out.gold }));
    for (const id of out.items || []) lines.push(t('world.reward.item', { item: itemName(id) }));
    for (const [id, qty] of Object.entries(out.materials || {})) lines.push(t('world.reward.material', { item: itemName(id), qty }));
    if (out.xp?.some((e) => e.gained > 0)) lines.push(t('world.reward.xp', { list: xpList(out.xp) }));
    for (const e of out.xp || []) if (e.levels.length) lines.push(t('world.levelUp', { name: heroName(e.id), level: e.levels[e.levels.length - 1] }));
    if (out.time?.length) lines.push(t('world.reward.time', { time: t(`times.${game().timeOfDay}`).toLocaleLowerCase() }));
    if (out.recruit) lines.push(t('battle.result.recruit', { name: D.ROSTER_BY_ID[out.recruit].name, epithet: D.ROSTER_BY_ID[out.recruit].epithet }));
    return lines;
  }

  /**
   * En händelse eller ett bakhåll: valen som knappar, sedan DC-slaget och
   * resultatet. Löses med { battle } om det blir strid.
   */
  function runEvent(eventId) {
    const g = game();
    const ev = W.EVENTS[eventId];
    const isAmbush = !!ev.ambush;
    openDialog({
      kicker: t(isAmbush ? 'world.ambushKicker' : 'world.eventKicker'),
      title: t(`world.events.${eventId}.title`),
      text: t(`world.events.${eventId}.text`, { region: W.regionOf(g.world.travel.to).name }),
    });
    sayKey(`world.events.${eventId}.gm`);
    audio.speak(gmText());
    return new Promise((resolve) => {
      const list = $('#event-choices');
      let first = null;
      for (const c of ev.choices) {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn event__choice${c.id === 'fight' ? ' btn--danger' : ''}`;
        const label = document.createElement('span');
        label.className = 'event__choice-label';
        label.textContent = t(`world.events.${eventId}.choices.${c.id}`);
        btn.appendChild(label);
        const hint = choiceHint(g, c);
        if (hint) {
          const h = document.createElement('span');
          h.className = 'event__choice-hint';
          h.textContent = hint;
          btn.appendChild(h);
        }
        const blocked = W.choiceBlocked(g, c);
        if (blocked) btn.setAttribute('aria-disabled', 'true');
        btn.addEventListener('click', async () => {
          if (W.choiceBlocked(g, c)) {
            audio.play('cancel');
            ctx.announce(t(`world.blocked.${W.choiceBlocked(g, c)}`), { assertive: true });
            return;
          }
          list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-disabled', 'true'));
          audio.play('confirm');
          const out = W.resolveChoice(g, eventId, c.id);
          ctx.persist();
          if (out.check && !out.check.auto) await showCheck(out.check);
          if (out.check?.auto) {
            $('#event-roll').hidden = false;
            $('#event-die').hidden = true;
            $('#event-roll-text').textContent = t('world.autoSuccess', { name: heroName(out.check.hero) });
          }
          renderBar();
          const resultKey = `world.events.${eventId}.results.${c.id}.${out.outcome}`;
          const result = t(resultKey, { name: out.check?.hero ? heroName(out.check.hero) : '' });
          if (out.battle) {
            audio.play('fumble');
            await finishDialog({ result, rewards: rewardLines(out), button: t('world.toBattle') });
          } else {
            if (out.outcome === 'success') audio.play('levelUp');
            await finishDialog({ result, rewards: rewardLines(out), button: t('world.continueJourney') });
            // en hjälte som ansluter (Nyx i stjärnfallet) presenterar sig i en scen
            if (out.recruit) await FOE.battleScreen.playScene(`event_${out.recruit}`, null);
          }
          resolve(out);
        });
        li.appendChild(btn);
        list.appendChild(li);
        first = first || btn;
      }
      first?.focus({ preventScroll: true });
      dialog().querySelector('.dialog__inner').scrollTop = 0;
    });
  }

  /** "DC 15 · Pip +5" eller "60 G" under valet. */
  function choiceHint(g, c) {
    const bits = [];
    if (c.check) {
      const auto = c.check.auto && W.activeHeroes(g).find((u) => D.CLASSES[u.classId].weapons.includes(c.check.auto));
      if (auto) bits.push(t('world.hintAuto', { name: heroName(auto.id) }));
      else {
        const b = W.checkBonus(g, c.check);
        bits.push(t('world.hintCheck', { dc: c.check.dc, stat: t(`statsLong.${c.check.stat}`), name: heroName(b.hero), bonus: b.bonus }));
      }
    }
    if (c.cost) bits.push(t('world.hintCost', { gold: c.cost }));
    if (c.needs) bits.push(t('world.hintNeeds', { item: itemName(c.needs) }));
    return bits.join(' · ');
  }

  async function showCheck(ch) {
    $('#event-roll').hidden = false;
    $('#event-die').hidden = false;
    $('#event-roll-text').textContent = t('world.rolling');
    const ms = still() ? 0 : speed() === 'fast' ? 450 : 900;
    await animateD20($('#event-die'), $('#event-die-value'), ch.roll, { durationMs: ms, reducedMotion: still(), onTick: () => audio.play('diceTick') });
    audio.play('diceLand');
    const verdict = t(ch.success ? 'world.checkSuccess' : 'world.checkFail');
    const nat = ch.nat ? ` ${t(`world.nat.${ch.nat}`)}` : '';
    $('#event-roll-text').textContent = `${t('world.checkLine', { roll: ch.roll, bonus: ch.bonus, total: ch.total, dc: ch.dc, name: heroName(ch.hero) })} ${verdict}${nat}`;
    ctx.announce($('#event-roll-text').textContent);
    await sleep(still() ? 300 : 600);
  }

  /** Lyckokastet: kista, material eller genväg. */
  async function showFind(loot, to) {
    sayKey(`world.gm.lucky.${loot.kind}`);
    openDialog({ kicker: t('world.luckyKicker'), title: t(`world.lucky.${loot.kind}.title`), text: t(`world.lucky.${loot.kind}.text`, { place: placeName(to) }) });
    await finishDialog({ result: '', rewards: rewardLines(loot), button: t('world.continueJourney') });
  }

  /** Bakhållet blir en strid på en slumpad terrängkarta. */
  /** Storystriden på platsen (data/story.js): Battle Prep och sedan striden. */
  function startStory(id) {
    if (busy) return;
    audio.play('confirm');
    ctx.startBattle(id);
  }

  /** Det antagna sidouppdraget (js/bounty.js) utkämpas på platsen. */
  function startBounty() {
    if (busy) return;
    const def = FOE.bounty.battle(game());
    if (!def) return;
    audio.play('confirm');
    ctx.persist();
    ctx.startBattle('bounty', def);
  }

  function startAmbush(opts) {
    const def = W.makeAmbush(game(), opts);
    ctx.startBattle('ambush', def);
  }

  /* ---------- Öppna / stäng ---------- */
  /**
   * Visa kartan. reason: 'prologueDone' | 'ambushWon' | 'retreat' | 'continue' | 'town' | 'camp' | undefined.
   * En resa som avbröts mitt i en händelse (omladdning) vänder tillbaka utan kostnad.
   */
  function open({ reason } = {}) {
    const g = game();
    if (!g) return;
    build();
    if (g.world.travel && !g.battle) {
      const r = W.retreat(g, { penalty: reason === 'retreat' });
      ctx.persist();
      if (reason === 'retreat') say(() => t(r.lost ? 'world.gm.retreatLost' : 'world.gm.retreat', { gold: r.lost, place: placeName(r.to) }), { speak: false });
      else say(() => t('world.gm.interrupted', { place: placeName(g.location) }), { speak: false });
    } else if (reason === 'dungeonFled') {
      const r = FOE.dungeon.lastFled;
      say(() => t('world.gm.dungeonFled', { gold: r?.lost || 0, place: placeName(r?.id || g.location), town: placeName(g.location) }), { speak: false });
    } else if (reason === 'dungeonLeft') {
      say(() => t('world.gm.dungeonLeft', { place: placeName(g.location) }), { speak: false });
    } else if (reason === 'ambushWon') {
      say(() => t('world.gm.ambushWon', { place: placeName(g.location) }), { speak: false });
    } else if (reason === 'town') {
      say(() => t('world.gm.leftTown', { town: placeName(g.location) }), { speak: false });
    } else if (reason === 'camp') {
      say(() => t('world.gm.leftCamp'), { speak: false });
    } else if (reason === 'storyWon') {
      say(() => storyNews(FOE.story.last), { speak: false });
    } else if (reason === 'bountyWon') {
      say(() => t('world.gm.bountyWon', { place: placeName(g.location) }), { speak: false });
    } else if (['arenaWon', 'arenaChampion', 'arenaLost'].includes(reason)) {
      // arenan i Sunscorch (steg 10): spelledaren berättar hur det gick
      say(() => t(`world.gm.${reason}`), { speak: false });
    } else if (reason === 'storyRetreat') {
      say(() => t('world.gm.storyRetreat', { place: placeName(g.location) }), { speak: false });
    } else if (reason === 'prologueDone' || !g.world.seen.includes('intro')) {
      if (!g.world.seen.includes('intro')) g.world.seen.push('intro');
      ctx.persist();
      say(() => t('world.gm.intro'), { speak: false });
    } else {
      say(() => t('world.gm.welcome', { place: placeName(g.location) }), { speak: false });
    }
    busy = false;
    selected = g.location;
    placeParty();
    render();
    requestAnimationFrame(() => {
      layout();
      panTo(g.location);
    });
    // epilogen och eftertexterna en gång när storyn är klar (0.13), även för äldre sparfiler
    if (FOE.story.isDone(g) && !g.flags.epilogueSeen && !g.battle) {
      g.flags.epilogueSeen = true;
      ctx.persist();
      FOE.storyIntro.epilogue();
    }
  }

  /** Spelledaren efter en vunnen storystrid: vad som öppnade och vart storyn går. */
  function storyNews(r) {
    const g = game();
    if (!r) return t('world.gm.welcome', { place: placeName(g.location) });
    if (r.done) return t('world.gm.storyDone');
    const parts = [];
    if (r.chapterDone) parts.push(t('world.gm.chapterDone', { n: r.chapter, name: t(`story.chapters.${r.chapter}.name`) }));
    if (r.town) parts.push(t('world.gm.townOpened', { town: nodeName(r.town) }));
    for (const reg of r.regions) parts.push(t(`world.gm.regionOpened.${reg}`));
    if (r.next) parts.push(t('world.gm.nextGoal', { place: nodeName(D.BATTLES[r.next].at) }));
    return parts.join(' ');
  }

  function close() {
    $('#world-roll').hidden = true;
    if (dialog().open) dialog().close();
  }

  function init(c) {
    ctx = c;
    $('#world-party').addEventListener('click', () => ctx.openParty());
    $('#world-quest').addEventListener('click', onQuest);
    $('#world-quest-arrow').addEventListener('click', onQuest);
    let arrowFrame = 0;
    $('#world-map').addEventListener('scroll', () => {
      if (!arrowFrame) arrowFrame = requestAnimationFrame(() => { arrowFrame = 0; if (ctx.isOpen()) renderQuestArrow(); });
    }, { passive: true });
    // Esc mitt i en händelse: valet måste göras (bakhåll och händelser går inte att avbryta)
    dialog().addEventListener('cancel', (e) => e.preventDefault());
    $('#world-roll').addEventListener('click', () => { $('#world-roll').hidden = true; });
    $('#service-close').addEventListener('click', () => $('#service-dialog').close());
    window.addEventListener('resize', () => { if (ctx.isOpen()) layout(); });
  }

  /** Rita om (språkbyte, nya bilder): platser, panel och spelledarens replik. */
  function refresh() {
    if (!ctx?.isOpen() || !stage) return;
    render();
    layout();
    if (gmText) FOE.narrative.set($('#world-gm-text'), gmText());
    if (service && $('#service-dialog').open) fillService();
  }

  FOE.worldScreen = { init, open, close, render: refresh, layout, openService, placeScene };
})(window.FOE = window.FOE || {});
