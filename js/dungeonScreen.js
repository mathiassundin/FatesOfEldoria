/**
 * dungeonScreen.js – Dungeonens rumskarta (steg 8, designbeslut 3.11).
 *
 * Samma upplägg som världskartan: dungeonens bild (hel, med suddig utfyllnad) med
 * våningens rum som knappar ovanpå, panelen med valt rum, spelledaren, bytet och
 * truppen. Första klicket väljer ett rum, ett klick till (eller "Gå in") går dit.
 * Strider startas på stridsskärmen och leder tillbaka hit. Låsta dörrar, fällor,
 * kistor och källor visas i händelsedialogen (#event-dialog, samma som på kartan).
 * Reglerna står i js/dungeon.js.
 */
(function (FOE) {
  'use strict';

  const { t, tRaw } = FOE.i18n;
  const D = FOE.data;
  const DG = FOE.dungeon;
  const W = FOE.world;
  const { audio } = FOE;
  const { animateD20 } = FOE.dice;

  const $ = (sel, root = document) => root.querySelector(sel);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  let ctx = null;
  let stage = null;
  let stageKey = null;
  let selected = null;
  let busy = false;
  let gmText = null;

  const game = () => ctx.getGame();
  const visit = () => game()?.dungeon || null;
  const speed = () => ctx.settings().animationSpeed;
  const still = () => ctx.reducedMotion() || speed() === 'skip';
  const heroName = (id) => D.ROSTER_BY_ID[id]?.name || id;
  const itemName = (id) => t(`items.${id}.name`);
  const placeName = (id) => D.WORLD.NODES[id].name;
  const dialog = () => $('#event-dialog');

  /* ---------- Spelledaren ---------- */
  function say(producer, { speak = true } = {}) {
    gmText = producer;
    FOE.narrative.set($('#dungeon-gm-text'), producer());
    if (speak && ctx.isOpen()) audio.speak(producer());
  }
  const sayKey = (key, params, opts) => say(() => {
    const v = tRaw(key);
    return Array.isArray(v) ? t(`${key}.${Math.floor(Math.random() * v.length)}`, params) : t(key, params);
  }, opts);

  /* ---------- Rummen på kartan ---------- */
  /** Rummets plats i procent av bilden (5 kolumner, 3 rader). */
  const posOf = (r) => ({ x: 10 + r.col * 20, y: 22 + r.row * 28 });

  /** Bild för ett rum (en reservkedja: den första som finns). */
  function iconKeys(st, r) {
    const d = DG.defOf(st.id);
    if (!r.seen) return [];
    switch (r.type) {
      case 'entrance': return ['structures/dungeon_entrance'];
      case 'battle': return [`enemies/${d.enemies[(r.col + r.row) % d.enemies.length]}_sprite`, 'props/weapon_rack'];
      case 'chest': return [r.done ? 'props/chest_open' : 'props/chest_closed'];
      case 'trap': return ['props/spike_trap'];
      case 'door': return [r.done ? 'structures/ruin_arch' : 'props/door_locked'];
      case 'shrine': return ['props/altar', 'props/rune_stone'];
      case 'stairs': return ['props/stairs_down'];
      case 'boss': { const tpl = D.ENEMIES[d.boss.tpl]; return [`bosses/${tpl.art || d.boss.tpl}_sprite`, 'props/throne']; }
      default: return [];
    }
  }

  const roomName = (r) => (r.seen ? t(`dungeon.rooms.${r.type}.name`) : t('dungeon.rooms.unknown.name'));

  function build() {
    const st = visit();
    const key = `${st.id}|${st.seed}|${st.floor}`;
    const scene = [].concat(D.WORLD.NODES[st.id].scene || 'dungeon_scene');
    if (!stage) stage = new FOE.renderer.SceneStage($('#dungeon-map'), { sceneId: scene, fit: 'contain', aspect: 16 / 9 });
    else if (String(stage.sceneId) !== String(scene)) stage.setScene(scene, { fit: 'contain', aspect: 16 / 9 });
    if (stageKey === key) return;
    stageKey = key;
    stage.clear();
    for (const r of st.rooms) {
      for (const id of r.links) {
        if (id < r.id) continue;
        const o = DG.roomOf(st, id);
        const a = posOf(r);
        const b = posOf(o);
        stage.addRoute(`c:${r.id}|${id}`, [[a.x, a.y], [b.x, b.y]], { kind: 'dungeon' });
      }
    }
    for (const r of st.rooms) {
      const p = posOf(r);
      const btn = stage.addNode({ id: r.id, x: p.x, y: p.y, kind: 'room', label: roomName(r), onClick: () => onRoom(r.id) });
      btn.dataset.room = r.id;
      const img = document.createElement('img');
      img.className = 'scene-node__icon dungeon-room__icon';
      img.alt = '';
      img.draggable = false;
      btn.prepend(img);
      const mark = document.createElement('span');
      mark.className = 'dungeon-room__unknown';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '?';
      btn.append(mark);
      btn.addEventListener('keydown', onRoomKey);
    }
    selected = st.at;
  }

  /** Truppens figur (ledaren) står nere till vänster om rummet. */
  function placeParty({ animate = false } = {}) {
    const g = game();
    const st = visit();
    const leader = g.party.find((id) => g.roster[id]?.alive !== false) || Object.keys(g.roster)[0];
    const p = posOf(DG.roomOf(st));
    const at = { x: p.x - 5.5, y: p.y + 9 };
    const existing = stage.items.get('party');
    if (!existing || existing.hero !== leader) {
      stage.addSprite({ id: 'party', hero: leader, x: at.x, y: at.y, height: 16, label: heroName(leader) });
      stage.items.get('party').node.classList.add('world-token');
      return Promise.resolve();
    }
    const d = Math.hypot(at.x - existing.x, at.y - existing.y);
    const ms = animate && !still() ? Math.round((speed() === 'fast' ? 8 : 16) * d + 150) : 0;
    return stage.moveSprite('party', at.x, at.y, ms);
  }

  function paintIcons() {
    const st = visit();
    for (const r of st.rooms) {
      const btn = stage.items.get(r.id)?.node;
      if (!btn) continue;
      const img = btn.querySelector('.dungeon-room__icon');
      let src = null;
      for (const key of iconKeys(st, r)) if ((src = FOE.assets?.get(key)?.src)) break;
      img.hidden = !src;
      if (src && img.src !== src) img.src = src;
    }
  }

  /* ---------- Visning ---------- */
  function render() {
    const g = game();
    const st = visit();
    if (!g || !st || !ctx.isOpen()) return;
    build();
    paintIcons();
    const here = DG.roomOf(st);
    for (const r of st.rooms) {
      const btn = stage.items.get(r.id).node;
      const state = r.id === st.at ? 'here' : DG.canMove(g, r.id) ? 'near' : r.done ? 'done' : r.seen ? 'seen' : 'hidden';
      btn.dataset.state = state;
      btn.dataset.type = r.seen ? r.type : 'unknown';
      btn.dataset.done = String(!!r.done);
      btn.classList.toggle('is-selected', r.id === selected);
      btn.querySelector('.scene-node__label').textContent = roomName(r);
      const bits = [roomName(r)];
      if (r.id === st.at) bits.push(t('dungeon.here'));
      else if (state === 'near') bits.push(t('dungeon.canGo'));
      if (r.done && r.type !== 'entrance') bits.push(t('dungeon.cleared'));
      btn.setAttribute('aria-label', bits.join(', '));
      btn.setAttribute('aria-pressed', String(r.id === selected));
      if (r.id === st.at) btn.setAttribute('aria-current', 'location');
      else btn.removeAttribute('aria-current');
    }
    for (const r of st.rooms) {
      for (const id of r.links) {
        if (id < r.id) continue;
        const el = stage.routes.get(`c:${r.id}|${id}`);
        const o = DG.roomOf(st, id);
        el.classList.toggle('is-known', r.seen && o.seen);
        el.classList.toggle('is-near', (r.id === st.at && DG.canMove(g, id)) || (id === st.at && DG.canMove(g, r.id)));
      }
    }
    stage.setTint(g.timeOfDay, 'clear');
    renderBar();
    renderPanel();
    renderLoot();
    renderParty();
    $('#dungeon-root').dataset.busy = String(busy);
    void here;
  }

  function renderBar() {
    const g = game();
    const st = visit();
    const d = DG.defOf(st.id);
    $('#dungeon-name').textContent = placeName(st.id);
    $('#dungeon-floor').textContent = d.raid ? t('dungeon.raid') : t('dungeon.floor', { n: st.floor + 1, max: st.floors });
    const mod = $('#dungeon-mod');
    mod.hidden = !st.modifier;
    mod.dataset.mod = st.modifier || '';
    if (st.modifier) {
      mod.textContent = t(`dungeon.mods.${st.modifier}.name`);
      mod.title = t(`dungeon.mods.${st.modifier}.text`);
    }
    $('#dungeon-sky').dataset.time = g.timeOfDay;
    $('#dungeon-clock-text').textContent = t('world.clock', { day: g.day, time: t(`times.${g.timeOfDay}`), weather: t(`weather.${g.currentWeather}`) });
    $('#dungeon-gold').textContent = t('party.gold', { gold: g.gold });
  }

  function renderPanel() {
    const g = game();
    const st = visit();
    const d = DG.defOf(st.id);
    const r = DG.roomOf(st, selected) || DG.roomOf(st);
    const here = r.id === st.at;
    $('#dp-kind').textContent = d.raid ? t('dungeon.raidKicker', { place: placeName(st.id) }) : t('dungeon.kicker', { place: placeName(st.id), n: st.floor + 1 });
    $('#dp-name').textContent = roomName(r);
    const meta = $('#dp-meta');
    meta.textContent = '';
    const line = (text, cls = '') => {
      const li = document.createElement('li');
      li.textContent = text;
      if (cls) li.className = cls;
      meta.appendChild(li);
    };
    if (here) line(t('dungeon.here'), 'is-here');
    else if (DG.canMove(g, r.id)) line(t('dungeon.canGo'));
    else if (!r.seen) line(t('dungeon.unseen'));
    else line(t('dungeon.notNear'));
    if (r.done && r.type !== 'entrance' && r.type !== 'stairs') line(t('dungeon.cleared'));
    if (r.seen && !r.done && (r.type === 'battle' || r.type === 'boss')) {
      const lv = r.type === 'boss' ? DG.bossLevel(g, st) : DG.floorLevel(g, st, () => 0.5);
      line(t('dungeon.enemyLevel', { level: lv }), W.partyLevel(g) + 2 < lv ? 'is-warn' : '');
    }
    if (r.seen && !r.done && (r.type === 'trap' || r.type === 'door')) line(t('dungeon.dc', { dc: r.dc }));
    if (st.done) line(t('dungeon.bossDown'), 'is-here');
    $('#dp-text').textContent = st.done && here ? t('dungeon.doneText') : t(`dungeon.rooms.${r.seen ? r.type : 'unknown'}.text`);
    renderActions(r);
  }

  function renderActions(r) {
    const g = game();
    const st = visit();
    const here = r.id === st.at;
    const actions = $('#dp-actions');
    actions.textContent = '';
    const add = (label, fn, { primary = false, key = '' } = {}) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn btn--small${primary ? ' btn--primary' : ''}`;
      btn.textContent = label;
      if (key) btn.dataset.dact = key;
      if (busy) btn.setAttribute('aria-disabled', 'true');
      btn.addEventListener('click', () => { if (!busy) fn(); });
      actions.appendChild(btn);
      return btn;
    };
    const cur = DG.roomOf(st);
    if (st.done) {
      add(t('dungeon.leaveWin'), leaveDungeon, { primary: true, key: 'leave' });
    } else if (!here && DG.canMove(g, r.id)) {
      add(t(r.type === 'boss' && r.seen ? 'dungeon.challenge' : 'dungeon.go'), () => goTo(r.id), { primary: true, key: 'go' });
    } else if (here && cur.type === 'stairs') {
      add(t('dungeon.descend', { n: st.floor + 2 }), descend, { primary: true, key: 'descend' });
      if (DG.canCamp(g)) add(t('dungeon.camp'), makeCamp, { key: 'camp' });
    }
    if (!st.done && DG.canLeave(g) && here) add(t('dungeon.leave'), leaveDungeon, { key: 'leave' });
    add(t('world.openParty'), () => ctx.openParty(), { key: 'party' });
  }

  function renderLoot() {
    const st = visit();
    const L = st.loot;
    const bits = [t('dungeon.lootGold', { gold: L.gold })];
    for (const id of L.items) bits.push(itemName(id));
    for (const [id, n] of Object.entries(L.materials)) bits.push(`${itemName(id)} ×${n}`);
    $('#dungeon-loot').textContent = bits.join(' · ');
  }

  function renderParty() {
    const g = game();
    const list = $('#dungeon-party');
    list.textContent = '';
    const heroes = W.activeHeroes(g);
    for (const u of heroes) {
      const c = document.createElement('canvas');
      c.className = 'world-party__face';
      c.width = 32;
      c.height = 32;
      c.setAttribute('aria-hidden', 'true');
      const max = FOE.game.getStats(u).hp;
      const pct = Math.round((u.hp / max) * 100);
      const bar = document.createElement('span');
      bar.className = 'world-party__hp';
      bar.dataset.level = pct <= 25 ? 'low' : pct <= 60 ? 'mid' : 'ok';
      bar.style.setProperty('--pct', `${pct}%`);
      const hero = document.createElement('span');
      hero.className = 'world-party__hero';
      hero.setAttribute('aria-hidden', 'true');
      hero.title = `${heroName(u.id)}: ${t('battle.hpOf', { hp: u.hp, max })}`;
      hero.append(c, bar);
      list.appendChild(hero);
      FOE.renderer.drawPortrait(c, D.ROSTER_BY_ID[u.id], { crop: 'face' });
    }
    const lv = document.createElement('span');
    lv.className = 'world-party__lv';
    lv.textContent = t('world.partyLevel', { level: W.partyLevel(g) });
    list.appendChild(lv);
    list.setAttribute('aria-label', `${t('world.openParty')}: ${heroes.map((u) => `${heroName(u.id)} (${t('battle.hpOf', { hp: u.hp, max: FOE.game.getStats(u).hp })})`).join(', ')}`);
  }

  /* ---------- Val av rum ---------- */
  function onRoom(id) {
    if (busy) return;
    const g = game();
    const st = visit();
    if (id === selected && id !== st.at && DG.canMove(g, id)) {
      goTo(id);
      return;
    }
    selected = id;
    audio.play('click');
    render();
    const r = DG.roomOf(st, id);
    ctx.announce(`${roomName(r)}. ${id === st.at ? t('dungeon.here') : DG.canMove(g, id) ? `${t('dungeon.canGo')}. ${t('dungeon.pressAgain')}` : r.seen ? t('dungeon.notNear') : t('dungeon.unseen')}`);
  }

  /** Piltangenterna går till närmaste rum åt det hållet. */
  function onRoomKey(e) {
    const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const dir = dirs[e.key];
    if (!dir) return;
    e.preventDefault();
    const st = visit();
    const from = posOf(DG.roomOf(st, e.currentTarget.dataset.room));
    let best = null;
    for (const r of st.rooms) {
      const p = posOf(r);
      const dx = p.x - from.x;
      const dy = (p.y - from.y) * (9 / 16);
      const d = Math.hypot(dx, dy);
      if (!d) continue;
      const cos = (dx * dir[0] + dy * dir[1]) / d;
      if (cos < 0.5) continue;
      const score = d * (2 - cos);
      if (!best || score < best.score) best = { id: r.id, score };
    }
    if (best) stage.items.get(best.id).node.focus();
  }

  /* ---------- Gå in i ett rum ---------- */
  async function goTo(id) {
    if (busy) return;
    const g = game();
    const st = visit();
    const target = DG.roomOf(st, id);
    if (target.type === 'door' && !target.done) { await doorDialog(id); return; }
    const res = DG.move(g, id);
    if (!res) return;
    busy = true;
    selected = id;
    audio.play('confirm');
    ctx.persist();
    render();
    await placeParty({ animate: true });
    busy = false;
    await handle(res);
  }

  /** Vad som händer i rummet (se dungeon.move). */
  async function handle(res) {
    const g = game();
    const st = visit();
    switch (res.kind) {
      case 'battle': {
        sayKey('dungeon.gm.battle', {}, { speak: false });
        ctx.startBattle('dungeon', DG.roomBattle(g, res.room.id));
        return;
      }
      case 'boss': {
        ctx.startBattle('dungeon_boss', DG.bossBattle(g));
        return;
      }
      case 'chest':
        audio.play('levelUp');
        sayKey('dungeon.gm.chest');
        openDialog({ kicker: t('dungeon.rooms.chest.name'), title: t('dungeon.chestTitle'), text: t('dungeon.chestText') });
        await finishDialog({ result: '', rewards: lootLines(res.loot), button: t('dungeon.onward') });
        break;
      case 'trap': {
        openDialog({ kicker: t('dungeon.rooms.trap.name'), title: t('dungeon.trapTitle'), text: t('dungeon.trapText', { dc: res.room.dc }) });
        await showCheck(res.check);
        const lines = res.hurt.map((h) => t('dungeon.trapHurt', { name: heroName(h.id), dmg: h.dmg, hp: h.hp }));
        sayKey(res.check.success ? 'dungeon.gm.trapAvoided' : 'dungeon.gm.trapHit');
        await finishDialog({ result: t(res.check.success ? 'dungeon.trapAvoided' : 'dungeon.trapHit'), rewards: lines, button: t('dungeon.onward') });
        break;
      }
      case 'shrine': {
        audio.play('confirm');
        sayKey('dungeon.gm.shrine');
        openDialog({ kicker: t('dungeon.rooms.shrine.name'), title: t('dungeon.shrineTitle'), text: t('dungeon.shrineText', { pct: D.DUNGEON_ROOMS.SHRINE.healPct }) });
        const lines = res.healed.length ? [t('dungeon.shrineHealed', { names: res.healed.map((h) => heroName(h.id || h)).join(', ') })] : [t('dungeon.shrineFull')];
        await finishDialog({ result: '', rewards: lines, button: t('dungeon.onward') });
        break;
      }
      case 'stairs':
        sayKey(DG.canCamp(g) ? 'dungeon.gm.stairs' : 'dungeon.gm.stairsCamped', { n: st.floor + 2 });
        ctx.announce(gmText());
        break;
      default:
        break;
    }
    ctx.persist();
    render();
    focusMain();
  }

  /** Den låsta dörren: dyrka upp, bryta upp eller vända. */
  function doorDialog(id) {
    return new Promise((resolve) => {
      const g = game();
      const st = visit();
      const r = DG.roomOf(st, id);
      const R = D.DUNGEON_ROOMS.DOOR;
      openDialog({ kicker: t('dungeon.rooms.door.name'), title: t('dungeon.doorTitle'), text: t('dungeon.doorText', { dc: r.dc }) });
      const list = $('#event-choices');
      const choice = (how, label, hint) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn event__choice';
        btn.append(Object.assign(document.createElement('span'), { textContent: label }));
        if (hint) btn.append(Object.assign(document.createElement('span'), { className: 'event__choice-hint', textContent: hint }));
        btn.addEventListener('click', async () => {
          if (list.hidden) return; // ett val per dörr (dubbelklick)
          if (how === 'back') { dialog().close(); audio.play('cancel'); resolve(); focusMain(); return; }
          list.hidden = true;
          const res = DG.tryDoor(g, id, how);
          if (!res) { dialog().close(); resolve(); render(); focusMain(); return; }
          ctx.persist();
          await showCheck(res.check);
          selected = id;
          render();
          await placeParty({ animate: true });
          if (res.opened) {
            audio.play('levelUp');
            sayKey('dungeon.gm.doorOpen');
            await finishDialog({ result: t('dungeon.doorOpened'), rewards: lootLines(res.loot), button: t('dungeon.onward') });
            ctx.persist();
            render();
            focusMain();
          } else {
            sayKey('dungeon.gm.doorAlarm', {}, { speak: false });
            await finishDialog({ result: t('dungeon.doorAlarm'), rewards: [], button: t('dungeon.toBattle') });
            ctx.startBattle('dungeon', DG.roomBattle(game(), id));
          }
          resolve();
        });
        li.append(btn);
        list.append(li);
        return btn;
      };
      const hint = (spec) => {
        const best = W.checkBonus(g, { stat: spec.stat, classes: spec.classes, classBonus: spec.classBonus });
        return t('dungeon.doorHint', { dc: r.dc, bonus: best.bonus, name: heroName(best.hero) });
      };
      const first = choice('pick', t('dungeon.doorPick'), hint(R.pick));
      choice('force', t('dungeon.doorForce'), hint(R.force));
      choice('back', t('dungeon.doorBack'), '');
      first.focus({ preventScroll: true });
      ctx.announce(`${t('dungeon.doorTitle')}. ${t('dungeon.doorText', { dc: r.dc })}`);
    });
  }

  /* ---------- Trappan, lägret och vägen ut ---------- */
  function descend() {
    const g = game();
    if (!DG.descend(g)) return;
    audio.play('confirm');
    ctx.persist();
    stageKey = null;
    selected = visit().at;
    render();
    placeParty();
    sayKey('dungeon.gm.newFloor', { n: visit().floor + 1, max: visit().floors });
    ctx.announce(`${t('dungeon.floor', { n: visit().floor + 1, max: visit().floors })}. ${gmText()}`);
    focusMain();
  }

  function makeCamp() {
    if (!DG.camp(game())) return;
    ctx.persist();
    ctx.openCamp();
  }

  async function leaveDungeon() {
    const g = game();
    const st = visit();
    const id = st.id;
    const out = DG.leave(g);
    if (!out) return;
    audio.play(out.done ? 'levelUp' : 'confirm');
    ctx.persist();
    openDialog({ kicker: placeName(id), title: t(out.done ? 'dungeon.leftWinTitle' : 'dungeon.leftTitle'), text: t(out.done ? 'dungeon.leftWinText' : 'dungeon.leftText') });
    await finishDialog({ result: '', rewards: lootLines(out).length ? lootLines(out) : [t('dungeon.noLoot')], button: t('dungeon.toMap') });
    ctx.leave('dungeonLeft');
  }

  /** Bossen föll: belöningen (en gång, när skärmen visas efter striden). */
  async function showVictory() {
    const st = visit();
    if (!st?.done || !st.rewards || st.rewards.shown) return;
    st.rewards.shown = true;
    ctx.persist();
    const R = st.rewards;
    const lines = lootLines(R);
    if (R.skill) {
      lines.push(t('dungeon.skillUnlocked', { skill: t(`skills.${R.skill}.name`) }));
      if (R.learned.length) lines.push(t('dungeon.skillLearned', { names: R.learned.map(heroName).join(', '), skill: t(`skills.${R.skill}.name`) }));
    }
    if (R.recruit && D.ROSTER_BY_ID[R.recruit]) {
      const c = D.ROSTER_BY_ID[R.recruit];
      lines.push(t('battle.result.recruit', { name: c.name, epithet: c.epithet }));
      await FOE.battleScreen.playScene(`d_${st.id}_recruit`, null);
    }
    const boss = D.ENEMIES[DG.defOf(st.id).boss.tpl].name;
    sayKey('dungeon.gm.bossDown', { boss });
    openDialog({ kicker: placeName(st.id), title: t(R.first ? 'dungeon.victoryTitle' : 'dungeon.victoryAgainTitle', { boss }), text: t(R.first ? 'dungeon.victoryText' : 'dungeon.victoryAgainText', { boss }) });
    await finishDialog({ result: '', rewards: lines, button: t('dungeon.onward') });
    render();
    focusMain();
  }

  function lootLines(out) {
    const lines = [];
    if (out.gold > 0) lines.push(t('world.reward.gold', { gold: out.gold }));
    for (const id of out.items || []) lines.push(t('world.reward.item', { item: itemName(id) }));
    for (const [id, qty] of Object.entries(out.materials || {})) lines.push(t('world.reward.material', { item: itemName(id), qty }));
    return lines;
  }

  /* ---------- Dialogen (samma som världskartans händelser) ---------- */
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
    d.dataset.kind = 'dungeon';
    if (!d.open) d.showModal();
    d.querySelector('.dialog__inner').scrollTop = 0;
  }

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

  async function showCheck(ch) {
    $('#event-roll').hidden = false;
    $('#event-roll-text').textContent = t('world.rolling');
    if (ch.auto) {
      $('#event-roll-text').textContent = t('dungeon.checkAuto', { name: heroName(ch.hero) });
      return;
    }
    const ms = still() ? 0 : speed() === 'fast' ? 450 : 900;
    await animateD20($('#event-die'), $('#event-die-value'), ch.roll, { durationMs: ms, reducedMotion: still(), onTick: () => audio.play('diceTick') });
    audio.play('diceLand');
    const verdict = t(ch.success ? 'world.checkSuccess' : 'world.checkFail');
    const nat = ch.nat ? ` ${t(`world.nat.${ch.nat}`)}` : '';
    $('#event-roll-text').textContent = `${t('world.checkLine', { roll: ch.roll, bonus: ch.bonus, total: ch.total, dc: ch.dc, name: heroName(ch.hero) })} ${verdict}${nat}`;
    ctx.announce($('#event-roll-text').textContent);
    await sleep(still() ? 300 : 600);
  }

  /** Fokus på det valda rummet (eller rubriken). */
  function focusMain() {
    const st = visit();
    if (!st || !ctx.isOpen() || dialog().open) return;
    const btn = stage?.items.get(selected || st.at)?.node;
    if (btn) btn.focus({ preventScroll: true });
  }

  /* ---------- Öppna / stäng ---------- */
  /**
   * Visa dungeonen. reason: 'enter' | 'won' | 'camp' | 'resume' | undefined.
   * Efter bossen visas belöningen.
   */
  function open({ reason } = {}) {
    const st = visit();
    if (!st) return;
    busy = false;
    if (reason !== 'resume') selected = st.at;
    stageKey = null;
    render();
    placeParty();
    const d = DG.defOf(st.id);
    if (reason === 'enter') {
      const mod = st.modifier;
      say(() => [t(d.raid ? 'dungeon.gm.raid' : 'dungeon.gm.enter', { place: placeName(st.id), floors: st.floors }), mod ? t(`dungeon.mods.${mod}.gm`) : ''].join(' ').trim(), { speak: false });
    } else if (reason === 'won') {
      sayKey(st.done ? 'dungeon.gm.bossDown' : 'dungeon.gm.won', { boss: D.ENEMIES[d.boss.tpl].name }, { speak: false });
    } else if (reason === 'camp') {
      sayKey('dungeon.gm.afterCamp', {}, { speak: false });
    } else if (gmText) {
      FOE.narrative.set($('#dungeon-gm-text'), gmText());
    } else {
      sayKey('dungeon.gm.back', { place: placeName(st.id) }, { speak: false });
    }
    requestAnimationFrame(() => {
      if (st.done && st.rewards && !st.rewards.shown) showVictory();
      else focusMain();
    });
  }

  function close() {
    if (dialog().open && dialog().dataset.kind === 'dungeon') dialog().close();
  }

  function init(c) {
    ctx = c;
    $('#dungeon-party').addEventListener('click', () => ctx.openParty());
  }

  /** Rita om (språkbyte, nya bilder). */
  function refresh() {
    if (!ctx?.isOpen() || !visit()) return;
    render();
    if (gmText) FOE.narrative.set($('#dungeon-gm-text'), gmText());
  }

  FOE.dungeonScreen = { init, open, close, render: refresh };
})(window.FOE = window.FOE || {});
