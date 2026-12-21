/**
 * tableScreen.js – Spelbordet (Table Mode, designbeslut 3.14).
 *
 * Gränssnittet för striderna vid bordet: platsens scenbild i bakgrunden,
 * fienderna i scenen, spelledaren bakom bordet (npc/game_master_seated) och
 * truppens kort längs bordets framkant. Varje handling slås med en synlig d20.
 * Reglerna står i js/tableBattle.js och data/table.js; dialogscenerna och
 * resultatdialogen är desamma som rutnätets (js/battleScreen.js).
 *
 * Tillgänglighet: fienderna och truppens kort är knappar. Handlingsraden har
 * kortkommandon 1–5, F slår med Ödets Tärning, Enter slår tärningen och Esc
 * ångrar eller öppnar menyn. Allt som händer läses upp via aria-live.
 */
(function (FOE) {
  'use strict';

  const { t, tRaw } = FOE.i18n;
  const B = FOE.battle;
  const TB = FOE.tableBattle;
  const D = FOE.data;
  const R = FOE.renderer;
  const { audio } = FOE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  let ctx = null;   // { getGame, persist, announce, settings, reducedMotion, startBattle, exit, openConvoy, openSettings, confirm, fleeDungeon }
  let b = null;
  let busy = false;
  let session = 0;  // ökas när skärmen stängs: avbryter pågående fiendeturer

  const ui = {
    mode: 'idle',     // prep | choose | target | forecast | heal | skills | items | free | busy | over
    target: null,     // valt mål (bid)
    choice: 'standard',
    fate: false,
    prepPick: null,   // hjälte vald för platsbyte under förberedelserna
  };

  /* ---------- Hjälpare ---------- */
  const speedFactor = () => ({ normal: 1, fast: 0.5, skip: 0.15 }[ctx.settings().animationSpeed] ?? 1);
  const ms = (n) => (ctx.reducedMotion() ? Math.round(n * 0.5) : Math.round(n * speedFactor()));
  const sleep = (n) => new Promise((r) => setTimeout(r, n));
  const game = () => ctx.getGame();
  const def = () => B.defOf(b);
  const itemName = (id) => t(`items.${id}.name`);
  const pct = (n) => t('battle.pct', { value: n });

  function unitName(bu) {
    if (bu.kind === 'hero') return D.ROSTER_BY_ID[bu.ref].name;
    return bu.name || D.ENEMIES[bu.ref].name || t(`enemies.${bu.ref}`);
  }

  function save() {
    const g = game();
    if (!g) return;
    g.battle = b.result ? g.battle : b;
    ctx.persist();
  }

  const announce = (msg, opts) => { if (msg) ctx.announce(msg, opts); };

  /** Spelledarens pratbubbla (en lista i texterna = slumpa en rad). */
  function gmSay(key, params) {
    const list = tRaw(key);
    const raw = Array.isArray(list) ? list[Math.floor(Math.random() * list.length)] : t(key, params);
    const text = String(raw).replace(/\{(\w+)\}/g, (m, k) => (params && k in params ? params[k] : m));
    FOE.narrative.set($('#table-gm-text'), text);
    return text;
  }

  /* ---------- Scenen ---------- */
  /**
   * Platsens scenbild (data/table.js → scenes): arenan, prologens väg, platsen
   * striden utspelar sig på (som platskortet på världskartan), regionen och sist
   * stridens miljö. Den första bilden som finns används.
   */
  function sceneImage() {
    const S = D.TABLE.scenes;
    const g = game();
    const d = def();
    const NODES = D.WORLD.NODES;
    const list = [];
    if (d.kind === 'arena') list.push(S.arena);
    if (d.chapter === 'prologue') list.push(S.prologue);
    const at = d.at || (d.kind !== 'ambush' ? g.location : null);
    if (at && NODES[at]) list.push(...[].concat(FOE.worldScreen?.placeScene?.(at, NODES[at]) || []));
    const region = NODES[d.at || g.location]?.region;
    if (region && S.regions[region]) list.push(S.regions[region]);
    list.push(S.biomes[b.biome] || S.biomes.forest);
    for (const id of list) {
      const img = FOE.assets?.scene(id);
      if (img) return img;
    }
    return null;
  }

  function renderScene() {
    const img = sceneImage();
    const scene = $('#table-scene');
    // tid och väder färgar scenbilden (css/table.css): bilderna är målade i dagsljus
    $('#table-stage').dataset.time = b.timeOfDay || 'day';
    $('#table-stage').dataset.weather = b.weather || 'clear';
    scene.hidden = !img;
    if (img && scene.src !== img.src) scene.src = img.src;
    // bordet och spelledaren: bilderna om de finns, annars ett kodritat bord och porträttet
    const board = FOE.assets?.prop('game_table');
    $('#table-board').hidden = !board;
    if (board && $('#table-board').src !== board.src) $('#table-board').src = board.src;
    $('#table-board-css').hidden = !!board;
    const gm = FOE.assets?.get('npc/game_master_seated');
    $('#table-gm-img').hidden = !gm;
    if (gm && $('#table-gm-img').src !== gm.src) $('#table-gm-img').src = gm.src;
    $('#table-gm-face').hidden = !!gm;
    if (!gm) R.drawGameMaster($('#table-gm-face'), 'idle', { crop: 'bust' });
  }

  /* ---------- Layout ---------- */
  /**
   * Scenen visas hel i 16:9 så stor som möjligt. Breda och höga ytor: truppens
   * kort ligger över bordets framkant (overlay). Annars står korten under scenen.
   */
  /**
   * Panelen under scenen är olika hög i olika lägen (handlingsraden syns bara när
   * någon ska välja). Den får aldrig krympa medan fönstret har samma storlek, annars
   * växer scenen vid varje tärningsslag och krymper igen: bilden "fladdrar".
   */
  const panelHold = { key: '', min: 0 };
  function holdPanel() {
    const panel = $('#table-panel');
    const key = `${innerWidth}x${innerHeight}|${b?.phase === 'prep' ? 'prep' : 'play'}`;
    if (panelHold.key !== key) { panelHold.key = key; panelHold.min = 0; }
    panel.style.minHeight = '';
    panelHold.min = Math.max(panelHold.min, panel.offsetHeight);
    panel.style.minHeight = `${panelHold.min}px`;
  }

  function layout() {
    const area = $('#table-area');
    if (!area || $('#screen-table').hidden) return;
    holdPanel();
    const seats = $('#table-seats');
    const cs = getComputedStyle(area);
    const px = (v) => parseFloat(v) || 0;
    const W = area.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight);
    const H = area.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom);
    area.classList.remove('is-overlay');
    const seatsH = seats.offsetHeight + px(cs.rowGap);
    let w = Math.min(W, (H * 16) / 9);
    const overlay = w >= 560 && (w * 9) / 16 >= 300;
    if (!overlay) w = Math.max(160, Math.min(W, ((H - seatsH) * 16) / 9));
    const h = (w * 9) / 16;
    area.classList.toggle('is-overlay', overlay);
    area.style.setProperty('--stage-w', `${Math.floor(w)}px`);
    area.style.setProperty('--stage-h', `${Math.floor(h)}px`);
  }

  /* ---------- Rendering ---------- */
  const { portraitDef } = FOE.battleRenderer;

  function renderHeader() {
    const d = def();
    $('#table-title').textContent = t(`story.battles.${b.id}.name`) !== `story.battles.${b.id}.name` ? t(`story.battles.${b.id}.name`) : t('table.title');
    $('#table-goal').textContent = goalText(d);
    const parts = [];
    if (b.phase === 'prep') parts.push(t('table.prepShort'));
    else parts.push(t('table.round', { n: b.turn }));
    parts.push(t(`times.${b.timeOfDay}`), t(`weather.${b.weather}`));
    if (d.objective?.type === 'survive') parts.push(t('table.surviveLeft', { n: Math.max(0, d.objective.turns - b.turn + 1) }));
    if (b.table.escort.need) parts.push(t('table.escortLeft', { done: b.table.escort.done, need: b.table.escort.need }));
    $('#table-round').textContent = parts.join(' · ');
  }

  function goalText(d) {
    const key = `story.battles.${b.id}.goal`;
    if (tRaw(key)) return t(key);
    const o = d.objective || { type: 'rout' };
    if (d.escort) return t('table.goal.escort', { n: b.table.escort.need });
    if (o.type === 'boss') {
      const boss = b.units.find((u) => u.boss);
      return t('table.goal.boss', { name: boss ? unitName(boss) : '' });
    }
    if (o.type === 'survive') return t('table.goal.survive', { n: o.turns });
    return t('table.goal.rout');
  }

  function hpBar(bu) {
    const bar = el('span', 'tbar');
    const fill = el('span', 'tbar__fill');
    const max = B.maxHp(bu);
    const p = Math.max(0, Math.min(100, Math.round((bu.u.hp / max) * 100)));
    fill.style.width = `${p}%`;
    bar.dataset.level = p <= 25 ? 'low' : p <= 50 ? 'mid' : 'ok';
    bar.appendChild(fill);
    return bar;
  }

  function badge(bu) {
    const n = TB.orderNo(b, bu);
    const span = el('span', 'tbadge', n == null ? '' : String(n));
    span.hidden = n == null || b.phase === 'prep';
    span.setAttribute('aria-hidden', 'true');
    return span;
  }

  /** Status som små märken: försvar, bedövad, gift, Ödets Tärning. */
  function statusTags(bu) {
    const out = [];
    if (bu.tdefend) out.push(['defend', t('table.tag.defend')]);
    if (bu.tguarding != null && bu.alive) { const w = B.byBid(b, bu.tguarding); if (w) out.push(['guard', t('table.tag.guarding', { name: unitName(w) })]); }
    if (b.phase !== 'prep' && TB.guardOf(b, bu)) out.push(['guarded', t('table.tag.guarded')]);
    if (TB.hidden(b, bu)) out.push(['hidden', t('table.tag.hidden')]);
    if (b.phase !== 'prep' && TB.sleeping(b, bu)) out.push(['wait', t('table.tag.waiting')]);
    if (bu.stun) out.push(['stun', t('table.tag.stun')]);
    if (bu.poison) out.push(['poison', t('table.tag.poison')]);
    // dryckernas bonusar (Glöd-, Skugg-, Hjälte- och Järnbarksdryck, olja och läkande dryck)
    for (const x of B.buffList(bu)) out.push(['buff', t(`battle.buff.${x.key}`, { n: x.n, turns: x.turns ?? '' })]);
    // Ödets Tärning per hjälte: ◆ kvar, ◇ använd i den här striden
    if (bu.side === 'player' && bu.kind === 'hero' && bu.alive) out.push(bu.fate > 0 ? ['fate', bu.fate > 1 ? `◆${bu.fate}` : '◆'] : ['fateUsed', '◇']);
    return out;
  }

  const cur = () => TB.current(b);
  const isTurn = (bu) => !b.result && b.phase !== 'prep' && cur() === bu;

  function unitLabel(bu) {
    const parts = [unitName(bu), t('table.levelShort', { n: bu.u.level }), t('table.hp', { hp: bu.u.hp, max: B.maxHp(bu) })];
    const n = TB.orderNo(b, bu);
    if (n != null && b.phase !== 'prep') parts.push(t('table.orderNo', { n }));
    if (!bu.alive) parts.push(t('table.fallen'));
    if (bu.boss) parts.push(t('table.boss'));
    if (bu.side === 'player' && bu.kind === 'hero' && bu.alive) parts.push(bu.fate > 0 ? t('battle.fateReady', { count: bu.fate }) : t('battle.fateUsed'));
    for (const [, text] of statusTags(bu)) parts.push(text);
    return parts.join(', ');
  }

  function renderFoes() {
    const list = $('#table-foes');
    list.textContent = '';
    const foes = b.units.filter((u) => u.side === 'enemy' && (u.alive || u.fadeLeft)).sort((a, c) => a.seat.col - c.seat.col);
    const targets = new Set((ui.mode === 'target' || ui.mode === 'forecast') && cur() ? TB.attackTargets(b, cur()).map((u) => u.bid) : []);
    // två grupper på marken, vänster och höger om spelledaren (procent av scenens bredd)
    const nLeft = Math.ceil(foes.length / 2);
    const wide = (bu) => bu.boss || (bu.u && B.sizeOf(bu) > 1);
    const place = new Map();
    for (const [group, centre] of [[foes.slice(0, nLeft), 21], [foes.slice(nLeft), 79]]) {
      const widths = group.map((bu) => (wide(bu) ? 15 : 11));
      const total = widths.reduce((s, w) => s + w, 0) + Math.max(0, group.length - 1);
      const k = Math.min(1, 36 / (total || 1));
      let x = centre - (total * k) / 2;
      group.forEach((bu, j) => { place.set(bu.bid, { x: x + (widths[j] * k) / 2, w: widths[j] * k }); x += (widths[j] + 1) * k; });
    }
    foes.forEach((bu, i) => {
      const li = el('li', 'tfoe');
      li.dataset.bid = String(bu.bid);
      if (bu.boss) li.dataset.boss = 'true';
      if (bu.u && B.sizeOf(bu) > 1) li.dataset.size = '2';
      if (!bu.alive) li.dataset.state = 'fallen';
      else if (isTurn(bu)) li.dataset.state = 'turn';
      if (ui.target === bu.bid && (ui.mode === 'forecast')) li.dataset.target = 'true';
      // vänster halva tittar åt höger, höger halva åt vänster: alla vänder sig mot bordet
      li.dataset.flip = String(i >= nLeft);
      const p = place.get(bu.bid);
      li.style.setProperty('--x', `${p.x.toFixed(2)}%`);
      li.style.setProperty('--w', `${p.w.toFixed(2)}%`);
      const btn = el('button', 'tfoe__btn');
      btn.type = 'button';
      btn.dataset.bid = String(bu.bid);
      btn.setAttribute('aria-label', unitLabel(bu));
      const canTarget = targets.has(bu.bid);
      btn.disabled = !canTarget && !(ui.mode === 'choose' || ui.mode === 'idle');
      if (canTarget) li.dataset.targetable = 'true';
      const top = el('span', 'tfoe__top');
      top.append(badge(bu), hpBar(bu));
      const fig = el('canvas', 'tfoe__fig');
      fig.setAttribute('aria-hidden', 'true');
      R.drawFigure(fig, portraitDef(bu), null);
      const name = el('span', 'tfoe__name', unitName(bu));
      const tags = el('span', 'ttags');
      for (const [k, text] of statusTags(bu)) { const s = el('span', `ttag ttag--${k}`, text); tags.appendChild(s); }
      btn.append(top, name, tags, fig);
      li.appendChild(btn);
      applyHit(li, bu);
      list.appendChild(li);
    });
  }

  function renderSeats() {
    const list = $('#table-seats');
    list.textContent = '';
    const row = b.units.filter((u) => u.side !== 'enemy' && u.seat && (u.alive || u.kind === 'hero') && !u.escaped).sort((a, c) => a.seat.col - c.seat.col);
    const actor = cur();
    const healable = new Set(ui.mode === 'heal' && actor ? TB.healTargets(b, actor).map((u) => u.bid) : []);
    const freeable = new Set(ui.mode === 'free' ? TB.captives(b).map((u) => u.bid) : []);
    const guardable = new Set(ui.mode === 'guard' && actor ? TB.guardTargets(b, actor).map((u) => u.bid) : []);
    for (const bu of row) {
      const li = el('li', 'tseat');
      li.dataset.bid = String(bu.bid);
      li.dataset.side = bu.escort ? 'escort' : bu.side;
      if (!bu.alive) li.dataset.state = 'fallen';
      else if (isTurn(bu)) li.dataset.state = 'turn';
      else if (b.phase !== 'prep' && bu.acted) li.dataset.state = 'done';
      if (ui.prepPick === bu.bid) li.dataset.pick = 'true';
      if (healable.has(bu.bid) || freeable.has(bu.bid) || guardable.has(bu.bid)) li.dataset.targetable = 'true';
      if (TB.hidden(b, bu)) li.dataset.hidden = 'true';
      const btn = el('button', 'tseat__btn');
      btn.type = 'button';
      btn.dataset.bid = String(bu.bid);
      btn.setAttribute('aria-label', unitLabel(bu) + (bu.side === 'captive' ? `, ${t('table.captive')}` : bu.escort ? `, ${t('table.escort')}` : bu.side === 'ally' ? `, ${t('table.ally')}` : ''));
      if (ui.mode === 'heal' || ui.mode === 'free' || ui.mode === 'guard') btn.disabled = !(healable.has(bu.bid) || freeable.has(bu.bid) || guardable.has(bu.bid));
      const face = el('canvas', 'tseat__face');
      face.setAttribute('aria-hidden', 'true');
      R.drawPortrait(face, portraitDef(bu), { crop: 'face' });
      const head = el('span', 'tseat__head');
      head.append(badge(bu), face);
      const body = el('span', 'tseat__body');
      body.append(el('span', 'tseat__name', unitName(bu)));
      const role = bu.side === 'captive' ? t('table.captive') : bu.escort ? t('table.escort') : bu.side === 'ally' ? t('table.ally') : t('table.levelShort', { n: bu.u.level });
      body.append(el('span', 'tseat__lv', role));
      body.append(hpBar(bu));
      body.append(el('span', 'tseat__hp', `${bu.u.hp}/${B.maxHp(bu)}`));
      const tags = el('span', 'ttags');
      for (const [k, text] of statusTags(bu)) tags.appendChild(el('span', `ttag ttag--${k}`, text));
      body.append(tags);
      btn.append(head, body);
      li.appendChild(btn);
      applyHit(li, bu);
      list.appendChild(li);
    }
  }

  /* ---------- Handlingsraden ---------- */
  const ACTIONS = ['attack', 'skills', 'items', 'defend', 'guard', 'flee'];

  /** Ikonen för en handling: hjältens vapen, stav eller bok, dryck, sköld och stövlar. */
  function actionIcon(id, bu) {
    if (id === 'attack') return bu?.u.equipment.weapon?.id || 'iron_sword';
    if (id === 'skills') { const w = bu?.u.equipment.weapon; return w && D.ITEMS[w.id]?.type === 'staff' ? w.id : 'fire_tome'; }
    return { items: 'potion', defend: 'kite_shield', guard: 'steel_shield', flee: 'leather_boots' }[id];
  }

  /** Vilka färdigheter hjälten har vid bordet (stav, sköldstöt, elementhugg, befria). */
  function skillList(bu) {
    const out = [];
    const w = B.weaponOf(bu);
    const sk = B.staffKind(w);
    if (sk) out.push({ id: 'heal', ok: TB.healTargets(b, bu).length > 0, reason: sk === 'heal' ? 'noneHurt' : `staff.${sk}` });
    if (TB.canAttack(b, bu)) {
      for (const c of TB.attackChoices(b, bu)) if (c.id !== 'standard') out.push({ id: c.id, ok: c.ok, reason: c.reason });
    }
    if (TB.captives(b).length) out.push({ id: 'free', ok: true });
    return out;
  }

  function actionState(id, bu) {
    if (!bu) return { ok: false };
    switch (id) {
      case 'attack': return TB.canAttack(b, bu) ? { ok: TB.attackTargets(b, bu).length > 0 } : { ok: false, reason: 'noWeapon' };
      case 'skills': { const list = skillList(bu); return { ok: list.some((s) => s.ok), reason: list.length ? 'none' : 'noSkills' }; }
      case 'items': return { ok: TB.usableItems(bu).some((e) => e.ok), reason: 'noItems' };
      case 'defend': return { ok: true };
      case 'guard': return TB.guardTargets(b, bu).length ? { ok: true } : { ok: false, reason: 'noGuard' };
      case 'flee': return TB.canFlee(b) ? { ok: true } : { ok: false, reason: 'noFlee' };
      default: return { ok: false };
    }
  }

  function actionButton(label, onClick, { kbd, primary, disabled, icon, key, danger } = {}) {
    const btn = el('button', `btn tact${primary ? ' btn--primary' : ''}${danger ? ' btn--danger' : ''}`);
    btn.type = 'button';
    if (key) btn.dataset.key = key;
    if (icon) {
      const c = el('canvas', 'tact__icon');
      c.setAttribute('aria-hidden', 'true');
      R.drawItemIcon(c, icon);
      btn.appendChild(c);
    }
    btn.appendChild(el('span', 'tact__label', label));
    if (kbd) { const k = el('kbd', 'kbd-hint', kbd); btn.appendChild(k); }
    if (disabled) btn.setAttribute('aria-disabled', 'true');
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-disabled') === 'true') { audio.play('cancel'); if (disabled?.reason) { setPrompt(disabled.reason); announce(disabled.reason); } return; }
      onClick();
    });
    return btn;
  }

  function setPrompt(text) { $('#table-prompt').textContent = text; }

  function renderPanel() {
    const actions = $('#table-actions');
    const sub = $('#table-sub');
    actions.textContent = '';
    sub.textContent = '';
    const actor = cur();
    $('#table-root').dataset.mode = ui.mode;
    if (ui.mode === 'prep') { renderPrep(actions, sub); return; }
    if (ui.mode === 'over') { setPrompt(''); return; }
    if (busy || !actor || !TB.playerControlled(actor)) {
      const acting = actor && !b.result ? t('table.prompt.acting', { name: unitName(actor) }) : '';
      setPrompt(acting);
      // Handlingsraden står kvar, gråad, medan andra agerar: panelen behåller sin
      // höjd så att scenen inte växer och krymper vid varje slag
      if (!b.result) renderActionBar(actions, null, acting || t('table.reason.none'));
      return;
    }
    if (ui.mode === 'choose' || ui.mode === 'idle') {
      setPrompt(t('table.prompt.choose', { name: unitName(actor) }));
      renderActionBar(actions, actor);
      return;
    }
    renderModePanel(actions, sub, actor);
  }

  /** De fem handlingarna. Utan actor (någon annan agerar) är alla gråade med waitReason. */
  function renderActionBar(actions, actor, waitReason) {
    const hero = actor || b.units.find((u) => TB.playerControlled(u) && u.alive) || null;
    ACTIONS.forEach((id, i) => {
      const st = actor ? actionState(id, actor) : { ok: false };
      const reason = st.ok ? null : { reason: actor ? t(`table.reason.${st.reason || 'none'}`) : waitReason };
      actions.appendChild(actionButton(t(`table.actions.${id}${id === 'flee' && def().kind === 'arena' ? 'Arena' : ''}`), () => chooseAction(id), { kbd: String(i + 1), icon: actionIcon(id, hero), key: id, disabled: reason, primary: id === 'attack' && !!actor }));
    });
  }

  /** Underlägena efter ett val: mål, prognos, läkning, befria, färdigheter och föremål. */
  function renderModePanel(actions, sub, actor) {
    const back = actionButton(t('common.back'), cancel, { kbd: 'Esc', key: 'back' });
    if (ui.mode === 'target') {
      setPrompt(t('table.prompt.target', { name: unitName(actor) }));
      actions.appendChild(back);
      return;
    }
    if (ui.mode === 'forecast') { renderForecast(sub, actions, actor); actions.appendChild(back); return; }
    if (ui.mode === 'heal') { const sk = B.staffKind(B.weaponOf(actor)); setPrompt(t(sk && sk !== 'heal' ? `table.prompt.staff.${sk}` : 'table.prompt.heal', { name: unitName(actor) })); actions.appendChild(back); return; }
    if (ui.mode === 'free') { setPrompt(t('table.prompt.free')); actions.appendChild(back); return; }
    if (ui.mode === 'guard') { setPrompt(t('table.prompt.guard', { name: unitName(actor) })); actions.appendChild(back); return; }
    if (ui.mode === 'skills') {
      setPrompt(t('table.prompt.skills', { name: unitName(actor) }));
      const list = el('div', 'tlist');
      for (const s of skillList(actor)) {
        const sk = s.id === 'heal' ? B.staffKind(B.weaponOf(actor)) : null;
        const label = s.id === 'heal' ? (sk === 'heal' ? t('table.skills.heal', { amount: FOE.game.getDerived(actor.u).heal }) : t(`table.skills.staff.${sk}`))
          : s.id === 'free' ? t('table.skills.free') : choiceName(actor, s.id);
        const desc = s.id === 'free' || (s.id === 'heal' && sk === 'heal') ? '' : s.id === 'heal' ? t(`table.skills.staff.${sk}Desc`) : t(`table.skills.${s.id}Desc`);
        const btn = actionButton(desc ? `${label} – ${desc}` : label, () => chooseSkill(s.id), { key: `skill-${s.id}`, disabled: s.ok ? null : { reason: t(`table.reason.${s.reason || 'none'}`) } });
        list.appendChild(btn);
      }
      sub.appendChild(list);
      actions.appendChild(back);
      return;
    }
    if (ui.mode === 'items') {
      setPrompt(t('table.prompt.items', { name: unitName(actor) }));
      const list = el('div', 'tlist');
      for (const e of TB.usableItems(actor)) {
        const label = `${itemName(e.item.id)}${e.item.qty > 1 ? ` ×${e.item.qty}` : ''}`;
        list.appendChild(actionButton(label, () => act(() => TB.useItem(b, actor, e.index)), { icon: e.item.id, key: `item-${e.index}`, disabled: e.ok ? null : { reason: t('table.reason.itemNotNow') } }));
      }
      if (!list.children.length) list.appendChild(el('p', 'tnote', t('table.reason.noItems')));
      sub.appendChild(list);
      actions.appendChild(back);
    }
  }

  /** Prognosen: vad tärningen måste visa, skadan för varje utfall, attackval och Ödets Tärning. */
  function renderForecast(sub, actions, actor) {
    const target = B.byBid(b, ui.target);
    if (!target) { ui.mode = 'target'; renderPanel(); return; }
    const fc = TB.forecast(b, actor, target, { choice: ui.choice });
    setPrompt(t('table.prompt.forecast', { a: unitName(actor), b: unitName(target) }));
    const box = el('div', 'tfc');
    box.id = 'table-forecast';
    const need = el('p', 'tfc__need');
    need.innerHTML = '';
    need.append(el('strong', null, t('table.fc.need', { n: fc.need })), ` ${t('table.fc.chance', { pct: Math.round(fc.chance * 100) })}`);
    box.appendChild(need);
    box.appendChild(el('p', 'tfc__math', t('table.fc.math', { bonus: signed(fc.bonus), ac: fc.ac })));
    const dmg = el('ul', 'tfc__dmg');
    dmg.setAttribute('role', 'list');
    const row = (k, v) => { const li = el('li', `tfc__tier tfc__tier--${k}`); li.append(el('span', null, t(`table.tier.${k}`)), el('b', null, String(v))); dmg.appendChild(li); };
    row('glancing', fc.glancing);
    row('hit', fc.dmg);
    row('strong', fc.strong);
    row('crit', fc.crit);
    box.appendChild(dmg);
    const extra = [];
    extra.push(t('table.fc.critRange', { min: fc.critMin }));
    if (fc.count > 1) extra.push(t('table.fc.twice'));
    if (fc.calc.triangle) extra.push(t(fc.calc.triangle > 0 ? 'table.fc.triangleUp' : 'table.fc.triangleDown'));
    if (fc.calc.effective) extra.push(t('table.fc.effective'));
    if (target.tdefend) extra.push(t('table.fc.defending', { n: D.TABLE.defend }));
    extra.push(t('table.fc.targetHp', { hp: fc.hp, max: fc.max }));
    box.appendChild(el('p', 'tfc__extra', extra.join(' · ')));
    // attackval och Ödets Tärning
    const choices = TB.attackChoices(b, actor);
    if (choices.length > 1) {
      const group = el('div', 'tfc__choices');
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', t('table.fc.choices'));
      for (const c of choices) {
        const r = el('button', 'btn btn--small tfc__choice', choiceName(actor, c.id));
        r.type = 'button';
        r.setAttribute('role', 'radio');
        r.setAttribute('aria-checked', String(ui.choice === c.id));
        r.dataset.choice = c.id;
        if (!c.ok) r.setAttribute('aria-disabled', 'true');
        r.addEventListener('click', () => {
          if (!c.ok) { audio.play('cancel'); announce(t(`table.reason.${c.reason || 'none'}`)); return; }
          ui.choice = c.id; audio.play('click'); renderPanel();
        });
        group.appendChild(r);
      }
      box.appendChild(group);
    }
    const pool = B.fatePool(b, actor) - (ui.choice === 'element' ? B.ATTACKS.element.fateCost : 0);
    const fate = el('button', 'btn btn--small tfc__fate', t('table.fc.fate', { n: B.fatePool(b, actor) }));
    fate.type = 'button';
    fate.id = 'table-fate';
    fate.setAttribute('aria-pressed', String(ui.fate));
    if (pool < 1) fate.setAttribute('aria-disabled', 'true');
    fate.addEventListener('click', toggleFate);
    box.appendChild(fate);
    sub.appendChild(box);
    actions.appendChild(actionButton(t('table.roll'), confirmAttack, { kbd: 'Enter', primary: true, key: 'roll', icon: actionIcon('attack', actor) }));
  }

  /** Attackvalens namn: som rutnätets prognos (elementhugget heter efter hjältens element). */
  const choiceName = (bu, id) => (id === 'element' ? t(`battle.strike.${bu.element}`) : t(`battle.choice.${id}`));
  const signed = (n) => (n >= 0 ? `+${n}` : String(n));

  function renderPrep(actions, sub) {
    const g = game();
    const d = def();
    setPrompt(t('table.prompt.prep', { max: d.deploy.max }));
    const list = el('div', 'tlist tlist--prep');
    const deployed = new Set(B.deployed(b).map((u) => u.ref));
    for (const id of B.deployable(g, { reserve: true })) {
      const u = g.roster[id];
      const on = deployed.has(id);
      const btn = el('button', 'btn btn--small tprep');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(on));
      btn.dataset.key = `prep-${id}`;
      const face = el('canvas', 'tprep__face');
      face.setAttribute('aria-hidden', 'true');
      R.drawPortrait(face, D.ROSTER_BY_ID[id], { crop: 'face' });
      btn.append(face, el('span', null, `${D.ROSTER_BY_ID[id].name} · ${t('table.levelShort', { n: u.level })}`));
      if (d.deploy.required.includes(id)) btn.dataset.required = 'true';
      btn.addEventListener('click', () => togglePrep(id, !on));
      list.appendChild(btn);
    }
    sub.appendChild(list);
    sub.appendChild(el('p', 'tnote', t('table.prepSwap')));
    actions.appendChild(actionButton(t('battle.prep.convoy'), () => { audio.play('confirm'); ctx.openConvoy(); }, { key: 'convoy' }));
    actions.appendChild(actionButton(t('battle.prep.start'), startFromPrep, { primary: true, key: 'start', kbd: 'Enter' }));
  }

  function render() {
    if (!b || $('#screen-table').hidden) return;
    $('#table-root').dataset.phase = b.phase;
    renderHeader();
    renderScene();
    renderFoes();
    renderSeats();
    renderPanel();
    layout();
  }

  /* ---------- Val ---------- */
  function chooseAction(id) {
    const actor = cur();
    if (busy || !actor) return;
    audio.play('click');
    switch (id) {
      case 'attack': ui.mode = 'target'; ui.choice = 'standard'; ui.fate = false; break;
      case 'skills': ui.mode = 'skills'; break;
      case 'items': ui.mode = 'items'; break;
      case 'defend': act(() => TB.defend(b, actor)); return;
      case 'guard': ui.mode = 'guard'; break;
      case 'flee': confirmFlee(); return;
      default:
    }
    render();
    focusFirst();
  }

  function chooseSkill(id) {
    audio.play('click');
    if (id === 'heal') ui.mode = 'heal';
    else if (id === 'free') ui.mode = 'free';
    else { ui.mode = 'target'; ui.choice = id; ui.fate = false; }
    render();
    focusFirst();
  }

  function chooseTarget(bid) {
    const actor = cur();
    if (!actor) return;
    const target = B.byBid(b, bid);
    if (!target || !TB.attackTargets(b, actor).includes(target)) { audio.play('cancel'); return; }
    audio.play('click');
    ui.target = bid;
    ui.mode = 'forecast';
    render();
    const fc = TB.forecast(b, actor, target, { choice: ui.choice });
    announce(`${unitName(target)}. ${t('table.fc.need', { n: fc.need })} ${t('table.fc.chance', { pct: Math.round(fc.chance * 100) })} ${t('table.fc.dmgSay', { dmg: fc.dmg, crit: fc.crit })}`);
    $('#table-actions [data-key="roll"]')?.focus();
  }

  function toggleFate() {
    const actor = cur();
    if (!actor || ui.mode !== 'forecast') return;
    const pool = B.fatePool(b, actor) - (ui.choice === 'element' ? B.ATTACKS.element.fateCost : 0);
    if (!ui.fate && pool < 1) { audio.play('cancel'); announce(t('table.reason.fate')); return; }
    ui.fate = !ui.fate;
    audio.play('toggle');
    renderPanel();
    announce(t(ui.fate ? 'table.fc.fateOn' : 'table.fc.fateOff'));
    $('#table-fate')?.focus();
  }

  function cancel() {
    if (busy) return;
    if (ui.mode === 'forecast') { ui.mode = 'target'; ui.target = null; }
    else if (ui.mode === 'target' && ui.choice !== 'standard') { ui.mode = 'skills'; ui.choice = 'standard'; }
    else if (['target', 'skills', 'items', 'heal', 'free', 'guard'].includes(ui.mode)) ui.mode = 'choose';
    else return;
    audio.play('cancel');
    render();
    focusFirst();
  }

  function focusFirst() {
    const target = $('#table-foes li[data-targetable="true"] button') || $('#table-seats li[data-targetable="true"] button');
    if ((ui.mode === 'target' || ui.mode === 'heal' || ui.mode === 'free' || ui.mode === 'guard') && target) { target.focus({ preventScroll: true }); return; }
    ($('#table-sub button:not([aria-disabled="true"])') || $('#table-actions button:not([aria-disabled="true"])'))?.focus({ preventScroll: true });
  }

  async function confirmAttack() {
    const actor = cur();
    const target = B.byBid(b, ui.target);
    if (!actor || !target) return;
    const opts = { choice: ui.choice, fate: ui.fate };
    await act(() => TB.attack(b, actor, target, opts));
  }

  async function confirmFlee() {
    const actor = cur();
    const arena = def().kind === 'arena';
    if (!(await ctx.confirm(t(arena ? 'table.fleeConfirmArena' : game().mode === 'classic' && b.fallen.length ? 'table.fleeConfirmClassic' : 'table.fleeConfirm', { n: D.TABLE.flee.need })))) return;
    await act(() => TB.flee(b, actor));
  }

  /* ---------- Turer ---------- */
  /** Gör en handling för hjälten på tur, spela upp den och gå vidare i turordningen. */
  async function act(fn) {
    if (busy) return;
    busy = true;
    ui.mode = 'busy';
    renderPanel();
    const events = fn();
    if (!events.length) { busy = false; ui.mode = 'choose'; render(); audio.play('cancel'); return; }
    ui.target = null;
    ui.fate = false;
    ui.choice = 'standard';
    save();
    const my = session;
    await playEvents(events);
    if (my !== session) return;
    busy = false;
    await next();
  }

  /** Nästa i turordningen; bordet spelar fienderna och de allierade tills en hjälte står på tur. */
  async function next() {
    const my = session;
    busy = true;
    for (let guard = 0; guard < 500 && b && !b.result && my === session; guard++) {
      let actor = cur();
      if (!actor || !TB.canAct(b, actor)) {
        const ev = TB.advance(b);
        save();
        await playEvents(ev);
        if (my !== session) return;
        continue;
      }
      if (TB.playerControlled(actor)) {
        busy = false;
        ui.mode = 'choose';
        render();
        gmSay('table.gm.yourTurn', { name: unitName(actor) });
        announce(t('table.say.turn', { name: unitName(actor), n: TB.orderNo(b, actor) }));
        focusFirst();
        return;
      }
      render();
      await sleep(ms(380));
      if (my !== session) return;
      const ev = TB.aiTurn(b, actor);
      if (!actor.acted) actor.acted = true;
      save();
      await playEvents(ev);
      if (my !== session) return;
      if (b.result) break;
      const ev2 = TB.advance(b);
      save();
      await playEvents(ev2);
      if (my !== session) return;
      actor = null;
    }
    busy = false;
    if (b?.result && my === session) finish();
  }

  async function startFromPrep() {
    if (busy || b.phase !== 'prep') return;
    if (!B.deployed(b).length) { audio.play('cancel'); announce(t('table.reason.noHeroes')); return; }
    audio.play('confirm');
    ui.mode = 'busy';
    ui.prepPick = null;
    const ev = TB.start(b);
    save();
    gmSay('table.gm.start');
    await playEvents(ev);
    if (b.result) { finish(); return; }
    const ev2 = TB.firstTurn(b);
    save();
    await playEvents(ev2);
    await next();
  }

  function togglePrep(id, on) {
    const r = TB.setDeployed(b, game(), id, on);
    if (!r.ok) { audio.play('cancel'); announce(t(`battle.prep.errors.${r.reason}`, { max: def().deploy.max })); return; }
    audio.play('click');
    save();
    render();
    $(`#table-sub [data-key="prep-${id}"]`)?.focus();
  }

  /* ---------- Uppspelning ---------- */
  /*
   * Flytande tal och träffblink ligger utanför korten: render() bygger om korten
   * mitt i en animation. Talen ligger i ett eget lager i bordsytan och blinket
   * fortsätter där det var (negativ animation-delay) på det nya kortet.
   */
  const hostOf = (bu) => document.querySelector(`.tfoe[data-bid="${bu.bid}"], .tseat[data-bid="${bu.bid}"]`);

  /** Ett flytande tal eller ord över en enhet på bordet (skada, läkning, miss). */
  function floater(bu, text, kind = 'damage') {
    const host = hostOf(bu);
    const area = $('#table-area');
    if (!host || !area) return;
    const a = area.getBoundingClientRect();
    const r = host.getBoundingClientRect();
    const stacked = area.querySelectorAll(`.tfloat[data-bid="${bu.bid}"]`).length;
    const f = el('span', `tfloat tfloat--${kind}`, text);
    f.setAttribute('aria-hidden', 'true');
    f.dataset.bid = String(bu.bid);
    f.style.left = `${Math.round(r.left - a.left + r.width / 2)}px`;
    f.style.top = `${Math.round(r.top - a.top + r.height * 0.35)}px`;
    f.style.setProperty('--n', String(stacked));
    f.style.animationDuration = `${Math.max(400, ms(1100))}ms`;
    area.appendChild(f);
    setTimeout(() => f.remove(), Math.max(400, ms(1100)));
  }

  const hits = new Map(); // bid -> { t0, dur }
  function flash(bu) {
    if (ctx.reducedMotion()) return;
    hits.set(bu.bid, { t0: performance.now(), dur: Math.max(200, ms(450)) });
    const host = hostOf(bu);
    if (host) { host.classList.remove('is-hit'); void host.offsetWidth; applyHit(host, bu); }
  }
  function applyHit(li, bu) {
    const h = hits.get(bu.bid);
    if (!h) return;
    const gone = performance.now() - h.t0;
    if (gone >= h.dur) { hits.delete(bu.bid); return; }
    li.style.animationDuration = `${h.dur}ms`;
    li.style.animationDelay = `${-Math.round(gone)}ms`;
    li.classList.add('is-hit');
  }

  /** Visa d20-slaget mitt på bordet: tärningen (två med Ödets Tärning) och uträkningen. */
  async function showRoll(r, text, { state } = {}) {
    const dice = $('#table-dice');
    const die = $('#table-die');
    const die2 = $('#table-die-2');
    dice.hidden = false;
    dice.dataset.result = '';
    $('#table-roll').textContent = '';
    die2.hidden = r.die2 == null;
    const value = (d) => d.querySelector('.d20__value');
    const spin = [FOE.dice.animateD20(die, value(die), r.shown ?? r.die, { durationMs: ms(700), reducedMotion: ctx.reducedMotion(), onTick: () => audio.play('diceTick') })];
    if (r.die2 != null) spin.push(FOE.dice.animateD20(die2, value(die2), r.die2, { durationMs: ms(700), reducedMotion: ctx.reducedMotion() }));
    await Promise.all(spin);
    audio.play('diceLand');
    if (state) die.dataset.state = state;
    dice.dataset.result = state || '';
    $('#table-roll').textContent = text;
    await sleep(ms(900));
  }

  function hideRoll() { $('#table-dice').hidden = true; }

  async function playEvents(events) {
    const say = [];
    const flush = () => { if (say.length) { announce(say.join(' ')); say.length = 0; } };
    for (const ev of events) {
      const bu = ev.bid != null ? B.byBid(b, ev.bid) : null;
      switch (ev.type) {
        case 'round':
          hideRoll();
          render();
          audio.play('toggle');
          gmSay('table.gm.round', { n: ev.round });
          say.push(t('table.say.round', { n: ev.round, order: ev.order.map((bid) => unitName(B.byBid(b, bid))).join(', ') }));
          await sleep(ms(500));
          break;
        case 'turn': hideRoll(); render(); break;
        case 'fate':
          if (ev.table) { say.push(t('table.say.fate', { name: unitName(bu) })); gmSay('table.gm.fate'); }
          break;
        case 'fateShared': say.push(t('battle.say.fateShared', { name: unitName(bu), from: unitName(B.byBid(b, ev.from)), count: ev.amount })); break;
        case 'strike': {
          const X = B.byBid(b, ev.from);
          const Y = B.byBid(b, ev.to);
          const r = ev.table;
          const tier = r ? r.tier : ev.crit ? 'crit' : ev.hit ? 'hit' : 'miss';
          const math = r ? t('table.rollMath', { die: r.die, bonus: signed(r.bonus), total: r.total, ac: r.ac }) : '';
          const outcome = t(`table.outcome.${tier}`, { dmg: ev.dmg });
          if (r) await showRoll(r, `${math} – ${outcome}`, { state: tier === 'crit' ? 'crit' : tier === 'fumble' ? 'fumble' : ev.hit ? 'landed' : 'miss' });
          if (ev.hit) {
            flash(Y);
            audio.play(ev.crit ? 'crit' : 'hit');
            floater(Y, ev.crit ? `${ev.dmg}!` : String(ev.dmg), ev.crit ? 'crit' : 'damage');
          } else {
            audio.play(tier === 'fumble' ? 'fumble' : 'cancel');
            floater(Y, t(tier === 'fumble' ? 'table.float.fumble' : 'battle.float.miss'), 'miss');
          }
          if (ev.saved) floater(Y, t('battle.float.saved'), 'info');
          say.push(t('table.say.strike', { a: unitName(X), b: unitName(Y), math, outcome, hp: ev.hp, max: ev.max }));
          if (tier === 'crit') gmSay(X.side === 'enemy' ? 'table.gm.critFoe' : 'battle.gm.crit');
          else if (tier === 'fumble') gmSay('table.gm.fumble', { name: unitName(X) });
          else if (tier === 'glancing') gmSay('table.gm.glancing');
          render();
          await sleep(ms(300));
          break;
        }
        case 'stun': floater(bu, t('battle.float.stun'), 'info'); say.push(t('battle.say.stun', { name: unitName(bu) })); break;
        case 'stunned': say.push(t('battle.say.stunned', { name: unitName(bu) })); break;
        case 'damage':
          flash(bu);
          floater(bu, String(ev.amount), 'damage');
          say.push(t(`battle.say.damage.${ev.source}`, { name: unitName(bu), amount: ev.amount, hp: ev.hp }));
          render();
          await sleep(ms(300));
          break;
        case 'heal':
          floater(bu, `+${ev.amount}`, 'heal');
          audio.play('confirm');
          say.push(t(`battle.say.heal.${ev.source}`, { name: unitName(bu), amount: ev.amount, hp: ev.hp, from: ev.from ? unitName(B.byBid(b, ev.from)) : '', item: ev.item ? itemName(ev.item) : '' }));
          render();
          await sleep(ms(300));
          break;
        case 'item': say.push(t('battle.say.item', { name: unitName(bu), item: itemName(ev.item) })); render(); break;
        case 'death':
          say.push(t(ev.withdraw ? 'battle.say.withdrew' : bu.side === 'enemy' ? 'battle.say.defeated' : 'battle.say.fallen', { name: unitName(bu) }));
          if (ev.withdraw) gmSay('battle.gm.guestWithdrew', { name: unitName(bu) });
          else if (bu.side === 'player') gmSay(def().nonLethal ? 'battle.gm.heroYields' : game().mode === 'classic' ? 'battle.gm.heroFallenClassic' : 'battle.gm.heroFallen', { name: unitName(bu) });
          else if (bu.boss) gmSay('battle.gm.bossDown', { name: unitName(bu) });
          render();
          await sleep(ms(400));
          break;
        case 'xp':
          if (ev.gained) say.push(t('battle.say.xp', { name: unitName(bu), xp: ev.gained }));
          if (ev.rank) say.push(t('battle.say.rank', { name: unitName(bu), type: t(`weaponTypes.${ev.weaponType}`), rank: ev.rank }));
          break;
        case 'break': floater(bu, t('battle.float.broken'), 'miss'); say.push(t('battle.say.broken', { name: unitName(bu), item: itemName(ev.item) })); break;
        case 'loot': say.push(t('battle.say.loot', { name: unitName(bu), loot: ev.loot.item ? itemName(ev.loot.item) : t('battle.gold', { gold: ev.loot.gold }) })); break;
        case 'escape':
          say.push(t(ev.escort ? 'battle.say.escortOut' : 'battle.say.escape', { name: unitName(bu) }));
          gmSay(ev.escort ? 'battle.gm.escortSafe' : 'battle.gm.thiefEscaped');
          render();
          break;
        case 'escortStep': say.push(t('table.say.escortStep', { name: unitName(bu), done: ev.done, need: ev.need })); break;
        case 'fateGain': floater(bu, '+1 D20', 'info'); say.push(t('battle.say.fateGain', { name: unitName(bu) })); break;
        case 'join': render(); floater(bu, t('battle.float.join'), 'heal'); say.push(t('table.say.join', { name: unitName(bu) })); break;
        case 'freed': audio.play('levelUp'); render(); floater(bu, t('battle.float.freed'), 'heal'); say.push(t('battle.say.freed', { name: unitName(bu) })); break;
        case 'poisoned': floater(bu, t('battle.float.poisoned'), 'miss'); say.push(t('battle.say.poisoned', { name: unitName(bu), dmg: ev.damage, turns: ev.turns })); break;
        case 'cured': floater(bu, t('battle.float.cured'), 'heal'); say.push(ev.from != null ? t('battle.say.restored', { name: unitName(bu), from: unitName(B.byBid(b, ev.from)) }) : t('battle.say.cured', { name: unitName(bu) })); break;
        case 'staffMove': audio.play('confirm'); render(); floater(bu, t(`battle.float.${ev.kind}`), 'heal'); say.push(t(`table.say.${ev.kind}`, { name: unitName(bu), from: unitName(B.byBid(b, ev.by)) })); break;
        case 'fateGain': audio.play('confirm'); floater(bu, t('battle.float.fateGain', { n: ev.amount }), 'heal'); say.push(t('battle.say.fateGain', { name: unitName(bu), n: ev.fate })); break;
        case 'abilityOff':
          audio.play('crit');
          floater(bu, t(`battle.float.${ev.ability}Off`), 'info');
          say.push(t(`battle.say.${ev.ability}Off`, { name: unitName(bu) }));
          gmSay(`battle.gm.${ev.ability}Off`, { name: unitName(bu) });
          await sleep(ms(450));
          break;
        case 'ability': say.push(t(`battle.say.ability.${ev.ability}`, { name: unitName(bu) })); render(); await sleep(ms(350)); break;
        case 'spawn': render(); floater(bu, t('table.float.spawn'), 'miss'); say.push(t('table.say.spawn', { name: unitName(bu) })); break;
        case 'defend': floater(bu, t('table.tag.defend'), 'info'); say.push(t('table.say.defend', { name: unitName(bu), n: ev.ac })); render(); break;
        case 'hold': say.push(t('table.say.hold', { name: unitName(bu) })); break;
        case 'guard': {
          const w = B.byBid(b, ev.target);
          audio.play('confirm');
          floater(bu, t('table.float.guard'), 'info');
          say.push(t('table.say.guard', { name: unitName(bu), target: unitName(w), n: ev.ac }));
          render();
          break;
        }
        case 'guardEnd': render(); break;
        case 'intercept': {
          const w = B.byBid(b, ev.target);
          floater(bu, t('table.float.intercept'), 'info');
          say.push(t('table.say.intercept', { name: unitName(bu), target: unitName(w) }));
          gmSay('table.gm.intercept', { name: unitName(bu), target: unitName(w) });
          await sleep(ms(350));
          break;
        }
        case 'hidden': floater(bu, t('table.tag.hidden'), 'info'); say.push(t(ev.until > b.turn ? 'table.say.hiddenNext' : 'table.say.hidden', { name: unitName(bu) })); render(); break;
        case 'unhide': say.push(t('table.say.unhide', { name: unitName(bu) })); render(); break;
        case 'hide': say.push(t('table.say.hide', { name: unitName(bu) })); break;
        case 'flee': {
          if (ev.arena) { say.push(t('table.say.giveUp')); break; }
          await showRoll({ die: ev.die }, t(ev.ok ? 'table.fleeOk' : 'table.fleeFail', { die: ev.die, need: ev.need }), { state: ev.ok ? 'landed' : 'miss' });
          say.push(t(ev.ok ? 'table.fleeOk' : 'table.fleeFail', { die: ev.die, need: ev.need }));
          gmSay(ev.ok ? 'table.gm.fled' : 'table.gm.fleeFail');
          break;
        }
        case 'scene':
          flush();
          await FOE.battleScreen.playScene(ev.id, b);
          break;
        default:
      }
    }
    flush();
    if (events.length) render();
  }

  /* ---------- Slut på striden ---------- */
  async function finish() {
    if (ui.mode === 'over' && $('#result-dialog').open) return;
    busy = true;
    ui.mode = 'over';
    render();
    const g = game();
    const d = def();
    const res = b.result;
    await sleep(ms(500));
    let summary = null;
    if (res.type === 'victory') {
      if (!FOE.app.battleJingle?.(res)) audio.play('levelUp');
      announce(t('battle.say.victory'), { assertive: true });
      gmSay('table.gm.victory');
      if (d.scenes?.victory) await FOE.battleScreen.playScene(d.scenes.victory, b);
      TB.collectChests(b);
      summary = B.applyVictory(g, b);
    } else if (res.reason === 'fled') {
      FOE.app.battleJingle?.(res);
      audio.play('cancel');
      announce(t(d.kind === 'arena' ? 'table.say.giveUp' : 'table.say.fled'), { assertive: true });
      summary = TB.applyFlee(g, b);
    } else {
      if (!FOE.app.battleJingle?.(res)) audio.play('fumble');
      announce(t('battle.say.defeat'), { assertive: true });
      B.applyDefeat(g);
    }
    ctx.persist();
    busy = false;
    hideRoll();
    FOE.battleScreen.showResult(res, summary, d, b);
  }

  /* ---------- Meny ---------- */
  function openMenu() {
    const dialog = $('#table-menu');
    $('[data-tmenu="restart"]').parentElement.hidden = game().mode === 'classic' && !b.result;
    dialog.showModal();
    $('[data-tmenu="resume"]').focus();
    audio.play('confirm');
  }

  function bindMenu() {
    const dialog = $('#table-menu');
    dialog.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-tmenu]');
      if (!btn) return;
      dialog.close();
      switch (btn.dataset.tmenu) {
        case 'resume': audio.play('click'); focusFirst(); break;
        case 'rules': FOE.codex.open('dice'); break;
        case 'guide': FOE.codex.open(); break;
        case 'settings': ctx.openSettings(); break;
        case 'restart':
          if (await ctx.confirm(t('battle.menu.restartConfirm'))) {
            game().battle = null;
            ctx.startBattle(b.id, b.def);
          }
          break;
        case 'title': ctx.exit('title'); break;
        default:
      }
    });
  }

  /* ---------- Inmatning ---------- */
  function onSeatOrFoe(e) {
    const btn = e.target.closest('button[data-bid]');
    if (!btn || busy) return;
    const bid = Number(btn.dataset.bid);
    const bu = B.byBid(b, bid);
    if (!bu) return;
    if (ui.mode === 'prep') {
      if (!TB.playerControlled(bu)) return;
      if (ui.prepPick == null) { ui.prepPick = bid; audio.play('click'); announce(t('table.say.prepPick', { name: unitName(bu) })); }
      else if (ui.prepPick === bid) { ui.prepPick = null; audio.play('cancel'); }
      else { TB.swapSeats(b, ui.prepPick, bid); ui.prepPick = null; audio.play('confirm'); save(); announce(t('table.say.prepSwapped')); }
      render();
      $(`#table-seats button[data-bid="${bid}"]`)?.focus();
      return;
    }
    const actor = cur();
    if (ui.mode === 'target' || ui.mode === 'forecast' || ui.mode === 'choose' || ui.mode === 'idle') {
      if (bu.side === 'enemy' && actor && TB.playerControlled(actor) && TB.attackTargets(b, actor).includes(bu)) {
        if (ui.mode === 'choose' || ui.mode === 'idle') ui.choice = 'standard';
        chooseTarget(bid);
        return;
      }
      announce(unitLabel(bu));
      return;
    }
    if (ui.mode === 'heal' && actor) { if (TB.healTargets(b, actor).includes(bu)) act(() => TB.heal(b, actor, bu)); else audio.play('cancel'); return; }
    if (ui.mode === 'free' && actor) { if (bu.side === 'captive') act(() => TB.free(b, actor, bu)); else audio.play('cancel'); return; }
    if (ui.mode === 'guard' && actor) { if (TB.guardTargets(b, actor).includes(bu)) act(() => TB.guard(b, actor, bu)); else audio.play('cancel'); }
  }

  function onKey(e) {
    if (document.querySelector('dialog[open]') || $('#screen-table').hidden || !b) return;
    if (e.target.matches('input, textarea, select')) return;
    const key = e.key.toLowerCase();
    if (key === 'escape') {
      e.preventDefault();
      if (busy) return;
      if (['target', 'forecast', 'skills', 'items', 'heal', 'free'].includes(ui.mode)) cancel();
      else openMenu();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || busy) return;
    if (ui.mode === 'choose') {
      const n = Number(key);
      if (n >= 1 && n <= ACTIONS.length) { e.preventDefault(); $(`#table-actions [data-key="${ACTIONS[n - 1]}"]`)?.click(); }
      return;
    }
    if (ui.mode === 'forecast') {
      if (key === 'f') { e.preventDefault(); toggleFate(); return; }
      if (key === 'enter' && !e.target.matches('button')) { e.preventDefault(); confirmAttack(); }
    }
    if (ui.mode === 'prep' && key === 'enter' && !e.target.matches('button')) { e.preventDefault(); startFromPrep(); }
  }

  function bind() {
    $('#table-foes').addEventListener('click', onSeatOrFoe);
    $('#table-seats').addEventListener('click', onSeatOrFoe);
    $('#table-menu-btn').addEventListener('click', openMenu);
    document.addEventListener('keydown', onKey);
    let timer = 0;
    const relayout = () => { clearTimeout(timer); timer = setTimeout(layout, 60); };
    window.addEventListener('resize', relayout);
    new ResizeObserver(relayout).observe($('#table-area'));
    new ResizeObserver(relayout).observe($('#table-seats'));
    bindMenu();
  }

  /* ---------- Publikt ---------- */
  function init(options) {
    ctx = options;
    bind();
  }

  /** Visa striden vid bordet (gameState.battle). Spelar introt första gången. */
  async function open() {
    const g = game();
    b = g?.battle;
    if (!b) return;
    if (!b.table) TB.setup(b);
    panelHold.key = ''; // ny strid: panelen mäts om
    session += 1;
    const my = session;
    busy = false;
    ui.target = null;
    ui.prepPick = null;
    ui.choice = 'standard';
    ui.fate = false;
    ui.mode = b.phase === 'prep' ? 'prep' : b.result ? 'over' : 'busy';
    hideRoll();
    gmSay(tRaw(`story.battles.${b.id}.gm`) ? `story.battles.${b.id}.gm` : 'table.gm.open');
    render();
    $('#table-title').focus({ preventScroll: true });
    const d = def();
    if (!b.introPlayed) {
      b.introPlayed = true;
      save();
      if (d.scenes?.intro) await FOE.battleScreen.playScene(d.scenes.intro, b);
      if (my !== session) return;
    }
    if (b.phase === 'prep') {
      // ingen förberedelse om bara en hjälte kan vara med
      if (d.deploy.max <= 1 || B.deployable(g, { reserve: true }).length <= 1) { await startFromPrep(); return; }
      announce(t('table.prompt.prep', { max: d.deploy.max }));
      render();
      focusFirst();
      return;
    }
    if (b.result) { finish(); return; }
    await next();
  }

  function close() {
    session += 1;
    busy = false;
    hideRoll();
  }

  /** Efter förrådskistan under förberedelserna: ny utrustning, samma platser. */
  function refreshFromRoster() {
    if (b && b.phase === 'prep') { TB.refreshDeployed(b, game()); save(); }
  }

  /** Utvecklarverktyget (js/dev.js): avgör striden direkt. */
  function devFinish(type) {
    if (!b || b.result || $('#screen-table').hidden) return false;
    if (type === 'victory') {
      for (const u of b.units) if (u.side === 'enemy' && u.alive) { u.alive = false; u.u.hp = 0; }
      if (!B.checkEnd(b)) b.result = { type: 'victory', reason: 'rout' };
    } else {
      b.result = { type: 'defeat', reason: 'wiped' };
    }
    b.phase = b.result.type;
    session += 1;
    busy = false;
    finish();
    return true;
  }

  /** Utvecklarverktyget har ändrat striden (foe.kill, foe.fate): rita om, avsluta eller gå vidare. */
  function devRefresh() {
    if (!b || $('#screen-table').hidden) return false;
    if (busy) return true; // bordet spelar fiendernas turer: ändringen tas med där
    if (b.result) { b.phase = b.result.type; session += 1; finish(); return true; }
    render();
    const actor = cur();
    if (!actor || !TB.canAct(b, actor)) next();
    return true;
  }

  FOE.tableScreen = { init, open, close, render, layout, refreshFromRoster, devFinish, devRefresh };
})(window.FOE = window.FOE || {});
