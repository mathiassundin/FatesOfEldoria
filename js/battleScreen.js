/**
 * battleScreen.js – Stridsskärmen (konceptbild 5, 8 och 14).
 *
 * Kopplar ihop stridsmotorn (js/battle.js), AI:n (js/battleAI.js) och kartan
 * (js/battleRenderer.js) med gränssnittet: fasrubrik, terrängpanel, turordning,
 * enhetskort, kommandon, stridsprognos med attackval och Ödets Tärning, Danger
 * Zone, dialogscener och resultat.
 *
 * Tillgänglighet: kartan har ett rutnät av DOM-celler (role="grid") ovanpå
 * canvasen. Piltangenter/WASD flyttar markören, Enter väljer och Esc ångrar.
 * Varje cell har en etikett med terräng, enhet och om den går att nå eller
 * anfalla. Händelser i striden läses upp via aria-live.
 *
 * Tillståndet sparas i gameState.battle efter varje handling.
 */
(function (FOE) {
  'use strict';

  const { t, tRaw } = FOE.i18n;
  const B = FOE.battle;
  const AI = FOE.battleAI;
  const D = FOE.data;
  const R = FOE.renderer;
  const { BattleView, portraitDef, TILE, MARGIN_TOP } = FOE.battleRenderer;
  const { audio } = FOE;

  const $ = (sel, root = document) => root.querySelector(sel);
  const COLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const ELEMENT_FLASH = { fire: 'rgb(255 120 40 / 0.6)', water: 'rgb(80 150 255 / 0.6)', wind: 'rgb(200 255 220 / 0.7)', earth: 'rgb(170 130 80 / 0.6)', light: 'rgb(255 240 160 / 0.7)', dark: 'rgb(150 80 220 / 0.6)' };

  let ctx = null;   // { getGame, persist, announce, settings, reducedMotion, startBattle, exit, openConvoy, openSettings, confirm }
  let view = null;
  let b = null;
  let cells = [];
  let busy = false;
  let session = 0;   // ökas när skärmen stängs: avbryter pågående fiendefaser
  let lastAnnounced = '';

  const ui = {
    mode: 'idle',       // prep | idle | move | command | target | heal | items | trade | busy | over
    sel: null,          // vald enhet (bid)
    from: null,         // ruta före förflyttning (ångra)
    reach: null,        // cache: { nodes, stops } för vald enhet
    target: null,       // mål i target/heal (bid)
    choice: 'standard',
    fate: false,
    danger: false,
    inspect: null,      // fiende/allierad vars räckvidd visas
    cursor: { x: 0, y: 0 },
    prepPick: null,
    tradeWith: null,
  };

  /* ---------- Hjälpare ---------- */
  const speedFactor = () => ({ normal: 1, fast: 0.5, skip: 0.15 }[ctx.settings().animationSpeed] ?? 1);
  const ms = (n) => (ctx.reducedMotion() ? Math.round(n * 0.5) : Math.round(n * speedFactor()));
  const sleep = (n) => new Promise((r) => setTimeout(r, n));
  const sel = () => (ui.sel ? B.byBid(b, ui.sel) : null);
  const coord = (x, y) => `${COLS[x]}${y + 1}`;
  const pct = (n) => t('battle.pct', { value: n });

  function unitName(bu) {
    if (bu.kind === 'hero') return D.ROSTER_BY_ID[bu.ref].name;
    return D.ENEMIES[bu.ref].name || t(`enemies.${bu.ref}`);
  }
  const className = (bu) => t(`classes.${bu.u.classId}`);
  const itemName = (id) => t(`items.${id}.name`);

  function save() {
    const game = ctx.getGame();
    if (!game) return;
    game.battle = b.result ? game.battle : b;
    ctx.persist();
  }

  function announce(msg, opts) {
    if (!msg) return;
    lastAnnounced = msg;
    ctx.announce(msg, opts);
  }

  function gmSay(key, params) {
    const list = tRaw(key);
    const text = Array.isArray(list) ? list[Math.floor(Math.random() * list.length)] : t(key, params);
    $('#battle-gm-text').textContent = text.replace(/\{(\w+)\}/g, (m, k) => (params && k in params ? params[k] : m));
    return $('#battle-gm-text').textContent;
  }

  /* ---------- Rutnätet (tillgänglighet) ---------- */
  function buildGrid() {
    const grid = $('#battle-grid');
    grid.textContent = '';
    cells = [];
    const H = view.logicalHeight;
    grid.style.top = `${(MARGIN_TOP / H) * 100}%`;
    grid.style.height = `${((b.h * TILE) / H) * 100}%`;
    grid.style.gridTemplateColumns = `repeat(${b.w}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${b.h}, 1fr)`;
    for (let y = 0; y < b.h; y++) {
      const row = document.createElement('div');
      row.setAttribute('role', 'row');
      row.className = 'battle__row';
      for (let x = 0; x < b.w; x++) {
        const cell = document.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.className = 'battle__cell';
        cell.tabIndex = -1;
        cell.dataset.x = x;
        cell.dataset.y = y;
        row.appendChild(cell);
        cells.push(cell);
      }
      grid.appendChild(row);
    }
    $('#battle-board').style.setProperty('--aspect', `${view.logicalWidth} / ${view.logicalHeight}`);
    $('#battle-board').style.setProperty('--aspect-num', String(view.logicalWidth / view.logicalHeight));
  }

  const cellAt = (x, y) => cells[y * b.w + x];

  function terrainLine(x, y) {
    const id = B.tileId(b, x, y);
    const ter = D.TERRAIN[id];
    const parts = [t(`terrain.${id}`)];
    if (ter.def) parts.push(t('battle.terrainDef', { value: ter.def }));
    if (ter.avoid) parts.push(t('battle.terrainAvoid', { value: ter.avoid }));
    if (ter.heal) parts.push(t('battle.terrainHeal', { value: ter.heal }));
    if (!Number.isFinite(ter.cost.infantry)) parts.push(t('battle.impassable'));
    const fx = B.fxAt(b, x, y);
    if (fx) parts.push(t(`tileFx.${fx.type}`));
    else if (B.isWet(b, x, y) && id !== 'water') parts.push(t('tileFx.wet'));
    if (B.chestAt(b, x, y)) parts.push(t('battle.chest'));
    return parts.join(', ');
  }

  function unitLine(bu) {
    const parts = [`${unitName(bu)} (${t(`battle.sides.${bu.side}`)}, ${className(bu)} ${t('battle.lv', { level: bu.u.level })})`, t('battle.hpOf', { hp: bu.u.hp, max: B.maxHp(bu) })];
    if (bu.boss) parts.push(t('battle.boss'));
    if (bu.stun) parts.push(t('battle.status.stunned'));
    if (bu.dropped) parts.push(t('battle.status.dropped'));
    if (bu.loot) parts.push(t('battle.status.loot'));
    if (bu.side === b.phase && bu.acted && bu.side === 'player') parts.push(t('battle.status.done'));
    return parts.join(', ');
  }

  function updateCells(over) {
    const focusIdx = ui.cursor.y * b.w + ui.cursor.x;
    cells.forEach((cell, i) => {
      const x = i % b.w;
      const y = Math.floor(i / b.w);
      const bu = B.unitAt(b, x, y);
      const parts = [coord(x, y)];
      if (bu) parts.push(unitLine(bu));
      parts.push(terrainLine(x, y));
      if (over.starts?.has(i)) parts.push(t('battle.cell.start'));
      if (over.move?.has(i)) parts.push(t('battle.cell.move'));
      if (over.targets?.has(i)) parts.push(t('battle.cell.target'));
      else if (over.attack?.has(i)) parts.push(t('battle.cell.attack'));
      if (over.heal?.has(i)) parts.push(t('battle.cell.heal'));
      if (over.danger?.has(i)) parts.push(t('battle.cell.danger'));
      cell.setAttribute('aria-label', parts.join('. '));
      cell.tabIndex = i === focusIdx ? 0 : -1;
      cell.setAttribute('aria-selected', String(!!bu && bu.bid === ui.sel));
    });
  }

  function focusCursor() {
    const cell = cellAt(ui.cursor.x, ui.cursor.y);
    if (cell && document.activeElement !== cell) cell.focus({ preventScroll: true });
  }

  /* ---------- Markeringar på kartan ---------- */
  function idxSet(list) { return new Set(list); }

  function fringe(bu, stops) {
    const out = new Set();
    const r = B.attackRange(b, bu) || B.staffRange(b, bu);
    if (!r) return out;
    const stopSet = new Set(stops);
    for (const s of stops) {
      const p = B.posOf(b, s);
      for (const i of B.tilesInRange(b, p.x, p.y, r)) if (!stopSet.has(i)) out.add(i);
    }
    return out;
  }

  function overlays() {
    const o = { cursor: ui.mode === 'busy' || ui.mode === 'over' ? null : ui.cursor, selected: ui.sel };
    if (ui.danger) o.danger = B.dangerZone(b);
    if (b.phase === 'prep') o.starts = idxSet(B.startTiles(b).map((p) => B.idxOf(b, p.x, p.y)));
    const s = sel();
    if (ui.mode === 'move' && s) {
      const reach = ui.reach || (ui.reach = B.reachable(b, s));
      o.move = idxSet(reach.stops);
      const fr = fringe(s, reach.stops);
      if (B.staffRange(b, s) && !B.attackRange(b, s)) o.heal = fr;
      else o.attack = fr;
      const ci = B.idxOf(b, ui.cursor.x, ui.cursor.y);
      if (o.move.has(ci) && ci !== B.idxOf(b, s.x, s.y)) o.path = B.pathTo(b, reach.nodes, ci);
    }
    if (ui.inspect && ui.mode === 'idle') {
      const e = B.byBid(b, ui.inspect);
      if (e && e.alive) {
        const stays = e.ai === 'boss' || (e.ai === 'guard' && (!e.wake || b.turn < e.wake));
        const stops = stays ? [B.idxOf(b, e.x, e.y)] : B.reachable(b, e).stops;
        o.move = idxSet(stops);
        o.attack = fringe(e, stops);
      }
    }
    if ((ui.mode === 'target' || ui.mode === 'heal') && s) {
      const r = ui.mode === 'heal' ? B.staffRange(b, s) : B.attackRange(b, s);
      const tiles = idxSet(B.tilesInRange(b, s.x, s.y, r));
      if (ui.mode === 'heal') o.heal = tiles; else o.attack = tiles;
      const list = ui.mode === 'heal' ? B.healTargets(b, s) : B.attackTargets(b, s);
      o.targets = idxSet(list.map((u) => B.idxOf(b, u.x, u.y)));
    }
    if (ui.prepPick) o.selected = ui.prepPick;
    return o;
  }

  /* ---------- Rendering av panelerna ---------- */
  function render() {
    if (!b) return;
    const o = overlays();
    view.setOverlay(o);
    renderHeader();
    renderTerrain();
    renderUnitCard();
    renderTurnOrder();
    renderActions();
    renderForecast();
    updateCells(o);
    $('#btn-danger').setAttribute('aria-pressed', String(ui.danger));
    const playerTurn = b.phase === 'player' && !busy && ui.mode !== 'over';
    for (const id of ['#btn-end-turn', '#btn-next-unit']) {
      if (playerTurn) $(id).removeAttribute('aria-disabled');
      else $(id).setAttribute('aria-disabled', 'true');
    }
  }

  function renderHeader() {
    const def = D.BATTLES[b.id];
    $('#battle-root').dataset.phase = b.phase;
    $('#battle-phase').textContent = t(`battle.phases.${b.phase}`);
    $('#battle-turn').textContent = b.phase === 'prep' ? '' : t('battle.turn', { turn: b.turn });
    $('#battle-name').textContent = t(`story.battles.${b.id}.name`);
    $('#battle-objective').textContent = t(`battle.objective.${def.objective.type}`, { boss: unitName(b.units.find((u) => u.boss) || { kind: 'enemy', ref: 'varn' }) })
      + ((def.protect || []).filter((r) => r !== 'aldric').length ? ` ${t('battle.objective.protect', { names: def.protect.filter((r) => r !== 'aldric').map((r) => D.ROSTER_BY_ID[r].name).join(', ') })}` : '');
    $('#battle-clock').textContent = `${t(`times.${b.timeOfDay}`)} · ${t(`weather.${b.weather}`)}`;
  }

  function renderTerrain() {
    const { x, y } = ui.cursor;
    view.drawTileThumb($('#terrain-thumb'), x, y);
    const id = B.tileId(b, x, y);
    const ter = D.TERRAIN[id];
    $('#terrain-name').textContent = `${t(`terrain.${id}`)} · ${coord(x, y)}`;
    const lines = [];
    if (ter.def || ter.avoid) lines.push(`${t('stats.def')} +${ter.def} · ${t('stats.avoid')} +${ter.avoid} %`);
    if (ter.heal) lines.push(t('battle.terrainHeal', { value: ter.heal }));
    if (!Number.isFinite(ter.cost.infantry)) lines.push(t('battle.impassable'));
    const fx = B.fxAt(b, x, y);
    if (fx) lines.push(`${t(`tileFx.${fx.type}`)} (${t('battle.turnsLeft', { turns: fx.turns })})`);
    if (B.chestAt(b, x, y)) lines.push(t('battle.chest'));
    if (!lines.length) lines.push(t('battle.noBonus'));
    $('#terrain-stats').textContent = lines.join(' · ');
  }

  function drawFace(canvas, bu) {
    R.drawPortrait(canvas, portraitDef(bu), { crop: 'face' });
  }

  function renderUnitCard() {
    const card = $('#battle-unit');
    const bu = B.unitAt(b, ui.cursor.x, ui.cursor.y) || sel();
    card.hidden = !bu;
    if (!bu) return;
    card.dataset.side = bu.side;
    drawFace($('#bu-face'), bu);
    $('#bu-name').textContent = unitName(bu);
    $('#bu-class').textContent = `${className(bu)} · ${t('battle.lv', { level: bu.u.level })} · ${t(`elements.${bu.element}`)}`;
    const max = B.maxHp(bu);
    $('#bu-hp-label').textContent = t('battle.hpOf', { hp: bu.u.hp, max });
    $('#bu-hp-fill').style.width = `${Math.round((bu.u.hp / max) * 100)}%`;
    const meter = $('#bu-hp');
    meter.setAttribute('aria-valuemax', String(max));
    meter.setAttribute('aria-valuenow', String(bu.u.hp));
    const d = FOE.game.getDerived(bu.u);
    const tb = B.terrainBonus(b, bu);
    const stats = [
      [t('stats.atk'), d.attack ?? '–'],
      [t('stats.hit'), d.hit ?? '–'],
      [t('stats.crit'), d.crit ?? '–'],
      [t('stats.avoid'), d.avoid + tb.avoid],
      [t('stats.def'), d.stats.def + tb.def],
      [t('stats.mov'), B.movePoints(b, bu)],
    ];
    const list = $('#bu-stats');
    list.textContent = '';
    for (const [k, v] of stats) {
      const li = document.createElement('li');
      const abbr = document.createElement('span');
      abbr.textContent = k;
      const val = document.createElement('strong');
      val.textContent = v;
      li.append(abbr, val);
      list.appendChild(li);
    }
    const w = bu.u.equipment.weapon;
    $('#bu-weapon').hidden = !w;
    if (w) {
      R.drawItemIcon($('#bu-weapon-icon'), w.id);
      const def = D.ITEMS[w.id];
      $('#bu-weapon-name').textContent = bu.kind === 'hero' ? `${itemName(w.id)} (${w.uses}/${def.uses})` : itemName(w.id);
    }
    const status = [];
    if (bu.kind === 'hero') status.push(t('battle.fateLeft', { count: bu.fate }));
    if (bu.stun) status.push(t('battle.status.stunned'));
    if (bu.dropped) status.push(t('battle.status.dropped'));
    if (bu.loot) status.push(t('battle.status.loot'));
    if (bu.side === 'enemy') status.push(t(`battle.ai.${AI.modeOf(b, bu)}`));
    $('#bu-status').textContent = status.join(' · ');
  }

  function renderTurnOrder() {
    const list = $('#turn-order');
    list.textContent = '';
    const side = b.phase === 'enemy' || b.phase === 'ally' ? b.phase : 'player';
    const units = B.units(b).filter((u) => u.side === side);
    $('#turn-order-label').textContent = t(`battle.turnOrder.${side}`);
    for (const u of units) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'turn-order__btn';
      btn.dataset.bid = u.bid;
      if (u.acted && b.phase !== 'prep') btn.classList.add('is-done');
      if (u.bid === ui.sel) btn.setAttribute('aria-current', 'true');
      const cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      drawFace(cv, u);
      const name = document.createElement('span');
      name.textContent = unitName(u);
      btn.append(cv, name);
      btn.setAttribute('aria-label', unitLine(u));
      li.appendChild(btn);
      list.appendChild(li);
    }
  }

  function actionButton(label, onClick, { kbd, primary, disabled, danger } = {}) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn--small${primary ? ' btn--primary' : ''}${danger ? ' btn--danger' : ''}`;
    btn.textContent = label;
    if (kbd) {
      const k = document.createElement('kbd');
      k.className = 'kbd-hint';
      k.textContent = kbd;
      btn.append(' ', k);
    }
    if (disabled) btn.setAttribute('aria-disabled', 'true');
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-disabled') === 'true') { audio.play('cancel'); return; }
      onClick();
    });
    return btn;
  }

  function commandsFor(bu) {
    const list = [];
    const targets = B.attackTargets(b, bu);
    if (targets.length) list.push('attack');
    if (targets.length && bu.fate > 0) list.push('fate');
    if (B.healTargets(b, bu).length) list.push('heal');
    if (B.usableItems(bu).some((i) => i.usable)) list.push('item');
    if (B.tradePartners(b, bu).length) list.push('trade');
    if (B.chestAt(b, bu.x, bu.y)) list.push('chest');
    list.push('wait');
    return list;
  }

  function renderActions() {
    const box = $('#battle-actions');
    const head = $('#battle-actions-title');
    const body = $('#battle-actions-body');
    body.textContent = '';
    const s = sel();
    const hint = (key, params) => {
      const p = document.createElement('p');
      p.className = 'battle-actions__hint';
      p.textContent = t(key, params);
      body.appendChild(p);
    };
    box.hidden = false;
    switch (ui.mode) {
      case 'prep': renderPrep(head, body); return;
      case 'idle':
        head.textContent = t('battle.actions.title');
        hint(b.phase === 'player' ? 'battle.hint.idle' : 'battle.hint.wait');
        return;
      case 'move':
        head.textContent = unitName(s);
        hint('battle.hint.move');
        body.appendChild(actionButton(t('battle.cmd.stay'), () => toCommand(), { kbd: 'Enter' }));
        body.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc' }));
        return;
      case 'command': {
        head.textContent = unitName(s);
        const menu = document.createElement('div');
        menu.className = 'battle-actions__menu';
        menu.setAttribute('role', 'group');
        menu.setAttribute('aria-label', t('battle.actions.commands'));
        for (const c of commandsFor(s)) {
          const label = c === 'fate' ? t('battle.cmd.fate', { count: s.fate }) : t(`battle.cmd.${c}`);
          menu.appendChild(actionButton(label, () => runCommand(c), { primary: c === 'attack' }));
        }
        menu.appendChild(actionButton(t('battle.cmd.undo'), cancel, { kbd: 'Esc', danger: true }));
        body.appendChild(menu);
        return;
      }
      case 'target':
        head.textContent = t('battle.actions.chooseTarget');
        hint('battle.hint.target');
        body.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc' }));
        return;
      case 'heal':
        head.textContent = t('battle.actions.chooseHeal');
        hint('battle.hint.heal');
        if (ui.target) body.appendChild(actionButton(t('battle.cmd.confirmHeal'), confirmHeal, { kbd: 'Enter', primary: true }));
        body.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc' }));
        return;
      case 'items': {
        head.textContent = t('battle.cmd.item');
        for (const e of B.usableItems(s)) {
          const qty = e.item.qty > 1 ? ` ×${e.item.qty}` : '';
          body.appendChild(actionButton(`${itemName(e.item.id)}${qty}`, () => useItem(e.index), { disabled: !e.ok }));
        }
        body.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc' }));
        return;
      }
      case 'trade': renderTrade(head, body, s); return;
      case 'busy':
      case 'over':
        head.textContent = t(`battle.phases.${b.phase}`);
        hint(ui.mode === 'over' ? 'battle.hint.over' : 'battle.hint.wait');
        return;
    }
  }

  function renderPrep(head, body) {
    const game = ctx.getGame();
    const def = D.BATTLES[b.id].deploy;
    head.textContent = t('battle.prep.title');
    const p = document.createElement('p');
    p.className = 'battle-actions__hint';
    p.textContent = t('battle.prep.intro', { max: def.max });
    body.appendChild(p);
    const list = document.createElement('ul');
    list.className = 'prep-list';
    list.setAttribute('role', 'list');
    const deployed = B.deployed(b);
    for (const id of B.deployable(game)) {
      const on = deployed.some((u) => u.ref === id);
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'prep-hero';
      btn.setAttribute('aria-pressed', String(on));
      const required = def.required.includes(id);
      if (required) btn.setAttribute('aria-disabled', 'true');
      const cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      R.drawPortrait(cv, D.ROSTER_BY_ID[id], { crop: 'face' });
      const label = document.createElement('span');
      const u = game.roster[id];
      label.textContent = `${D.ROSTER_BY_ID[id].name} · ${t('battle.lv', { level: u.level })}${required ? ` · ${t('battle.prep.required')}` : ''}`;
      btn.append(cv, label);
      btn.addEventListener('click', () => {
        if (required) { audio.play('cancel'); announce(t('battle.prep.cannotRemove', { name: D.ROSTER_BY_ID[id].name })); return; }
        const r = B.setDeployed(b, game, id, !on);
        if (!r.ok) { audio.play('cancel'); announce(t(`battle.prep.errors.${r.reason}`, { max: def.max })); return; }
        audio.play('toggle');
        save();
        render();
      });
      li.appendChild(btn);
      list.appendChild(li);
    }
    body.appendChild(list);
    const hint = document.createElement('p');
    hint.className = 'battle-actions__hint';
    hint.textContent = t(ui.prepPick ? 'battle.prep.pickTile' : 'battle.prep.swapHint', { name: ui.prepPick ? unitName(B.byBid(b, ui.prepPick)) : '' });
    body.appendChild(hint);
    const row = document.createElement('div');
    row.className = 'battle-actions__row battle-actions__row--sticky';
    row.appendChild(actionButton(t('battle.prep.convoy'), () => ctx.openConvoy()));
    row.appendChild(actionButton(t('battle.prep.start'), startFromPrep, { primary: true }));
    body.appendChild(row);
  }

  function renderTrade(head, body, s) {
    const partners = B.tradePartners(b, s);
    head.textContent = t('battle.cmd.trade');
    if (!ui.tradeWith || !partners.some((p) => p.bid === ui.tradeWith)) ui.tradeWith = partners[0]?.bid || null;
    if (partners.length > 1) {
      const row = document.createElement('div');
      row.className = 'battle-actions__row';
      for (const p of partners) {
        const btn = actionButton(unitName(p), () => { ui.tradeWith = p.bid; render(); });
        btn.setAttribute('aria-pressed', String(p.bid === ui.tradeWith));
        row.appendChild(btn);
      }
      body.appendChild(row);
    }
    const other = B.byBid(b, ui.tradeWith);
    const cols = document.createElement('div');
    cols.className = 'trade';
    for (const [from, to] of [[s, other], [other, s]]) {
      const col = document.createElement('div');
      col.className = 'trade__col';
      const h = document.createElement('h4');
      h.textContent = unitName(from);
      col.appendChild(h);
      from.u.consumables.forEach((item, index) => {
        if (!item) {
          const p = document.createElement('p');
          p.className = 'trade__empty';
          p.textContent = t('battle.trade.empty');
          col.appendChild(p);
          return;
        }
        const qty = item.qty > 1 ? ` ×${item.qty}` : '';
        col.appendChild(actionButton(t('battle.trade.give', { item: `${itemName(item.id)}${qty}`, name: unitName(to) }), () => {
          if (B.tradeItem(b, from, to, index)) {
            audio.play('equip');
            announce(t('battle.trade.done', { item: itemName(item.id), from: unitName(from), to: unitName(to) }));
            save();
          } else {
            audio.play('cancel');
            announce(t('battle.trade.full', { name: unitName(to) }));
          }
          render();
        }));
      });
      cols.appendChild(col);
    }
    body.appendChild(cols);
    body.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc' }));
  }

  /* ---------- Stridsprognos (konceptbild 5 och 8) ---------- */
  function renderForecast() {
    const box = $('#forecast');
    const s = sel();
    const target = ui.target ? B.byBid(b, ui.target) : null;
    if (ui.mode === 'heal' && s && target) return renderHealForecast(box, s, target);
    if (ui.mode !== 'target' || !s || !target) { box.hidden = true; return; }
    box.hidden = false;
    box.dataset.kind = 'attack';
    const fc = B.forecast(b, s, target, { choice: ui.choice });
    drawFace($('#fc-a-face'), s);
    drawFace($('#fc-b-face'), target);
    $('#fc-a-name').textContent = unitName(s);
    $('#fc-b-name').textContent = unitName(target);
    const a = fc.attacker;
    const d = fc.defender;
    const dmg = (side) => (side ? `${side.dmg}${side.count > 1 ? ' ×2' : ''}${side.effective ? ' ★' : ''}` : '–');
    $('#fc-a-hp').textContent = `${fc.aHp}/${fc.aMax}`;
    $('#fc-b-hp').textContent = `${fc.bHp}/${fc.bMax}`;
    $('#fc-a-dmg').textContent = dmg(a);
    $('#fc-b-dmg').textContent = dmg(d);
    $('#fc-a-hit').textContent = pct(a.hit);
    $('#fc-b-hit').textContent = d ? pct(d.hit) : '–';
    $('#fc-a-crit').textContent = pct(a.crit);
    $('#fc-b-crit').textContent = d ? pct(d.crit) : '–';
    // Vapentriangeln: pil och text
    const tri = $('#fc-triangle');
    const wa = B.weaponOf(s)?.type;
    const wb = B.weaponOf(target)?.type;
    tri.dataset.state = a.triangle > 0 ? 'up' : a.triangle < 0 ? 'down' : 'none';
    tri.querySelector('span').textContent = a.triangle > 0
      ? t('battle.fc.advantage', { a: t(`weaponTypes.${wa}`), b: t(`weaponTypes.${wb}`) })
      : a.triangle < 0
        ? t('battle.fc.disadvantage', { a: t(`weaponTypes.${wb}`), b: t(`weaponTypes.${wa}`) })
        : t('battle.fc.neutral');
    const notes = [];
    if (!d) notes.push(t('battle.fc.noCounter', { name: unitName(target) }));
    if (a.effective) notes.push(t('battle.fc.effective'));
    if (d?.first) notes.push(t('battle.fc.vantage', { name: unitName(target) }));
    $('#fc-notes').textContent = notes.join(' ');

    // Attackval
    const choices = $('#fc-choices');
    choices.textContent = '';
    B.attackChoices(b, s, target).forEach((c, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'attack-choice';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(ui.choice === c.id));
      btn.tabIndex = ui.choice === c.id ? 0 : -1;
      if (!c.ok) btn.setAttribute('aria-disabled', 'true');
      const preview = B.forecast(b, s, target, { choice: c.id }).attacker;
      const title = document.createElement('span');
      title.className = 'attack-choice__title';
      title.textContent = `${i + 1}. ${c.id === 'element' ? t(`battle.strike.${s.element}`) : t(`battle.choice.${c.id}`)}`;
      const desc = document.createElement('span');
      desc.className = 'attack-choice__desc';
      desc.textContent = c.ok
        ? t(`battle.choiceDesc.${c.id}`, { dmg: preview.dmg, hit: preview.hit, element: t(`elements.${s.element}`) })
        : t(`battle.choiceBlocked.${c.reason}`);
      btn.append(title, desc);
      btn.addEventListener('click', () => chooseAttack(c.id));
      choices.appendChild(btn);
    });

    const fate = $('#fc-fate');
    const fateCost = 1 + (ui.choice === 'element' ? 1 : 0);
    const canFate = s.fate >= fateCost;
    if (!canFate && ui.fate) ui.fate = false;
    fate.setAttribute('aria-pressed', String(ui.fate));
    if (canFate) fate.removeAttribute('aria-disabled');
    else fate.setAttribute('aria-disabled', 'true');
    $('#fc-fate-label').textContent = t('battle.fc.fate', { count: s.fate });
    $('#fc-fate-desc').textContent = t('battle.fc.fateDesc', { min: B.fateCritMin(b, s), below: B.fateCritMin(b, s) - 1 });
  }

  function renderHealForecast(box, s, target) {
    box.hidden = false;
    box.dataset.kind = 'heal';
    drawFace($('#fc-a-face'), s);
    drawFace($('#fc-b-face'), target);
    $('#fc-a-name').textContent = unitName(s);
    $('#fc-b-name').textContent = unitName(target);
    const amount = Math.min(B.maxHp(target) - target.u.hp, FOE.game.getDerived(s.u).heal);
    $('#fc-a-hp').textContent = `${s.u.hp}/${B.maxHp(s)}`;
    $('#fc-b-hp').textContent = `${target.u.hp} → ${target.u.hp + amount}/${B.maxHp(target)}`;
    for (const id of ['#fc-a-dmg', '#fc-b-dmg', '#fc-a-hit', '#fc-b-hit', '#fc-a-crit', '#fc-b-crit']) $(id).textContent = '–';
    $('#fc-a-dmg').textContent = `+${amount}`;
    $('#fc-triangle').dataset.state = 'none';
    $('#fc-triangle span').textContent = t('battle.fc.heal', { amount });
    $('#fc-notes').textContent = '';
    $('#fc-choices').textContent = '';
  }

  /* ---------- Markören ---------- */
  function setCursor(x, y, { focus = false, speak = false } = {}) {
    x = Math.max(0, Math.min(b.w - 1, x));
    y = Math.max(0, Math.min(b.h - 1, y));
    const moved = x !== ui.cursor.x || y !== ui.cursor.y;
    ui.cursor = { x, y };
    if (ui.mode === 'target' || ui.mode === 'heal') {
      const s = sel();
      const bu = B.unitAt(b, x, y);
      const list = ui.mode === 'heal' ? B.healTargets(b, s) : B.attackTargets(b, s);
      if (bu && list.includes(bu)) ui.target = bu.bid;
    }
    render();
    if (focus) focusCursor();
    if (moved && speak && document.activeElement?.classList.contains('battle__cell')) {
      // Skärmläsare läser cellens etikett när fokus flyttas; inget extra behövs
    }
  }

  function moveCursor(dx, dy) {
    setCursor(ui.cursor.x + dx, ui.cursor.y + dy, { focus: true });
    audio.play('click');
  }

  /* ---------- Val och handlingar ---------- */
  function selectUnit(bu) {
    ui.sel = bu.bid;
    ui.from = { x: bu.x, y: bu.y };
    ui.reach = null;
    ui.inspect = null;
    ui.mode = 'move';
    ui.cursor = { x: bu.x, y: bu.y };
    audio.play('confirm');
    announce(t('battle.say.selected', { name: unitName(bu), mov: B.movePoints(b, bu) }));
    render();
  }

  function deselect() {
    ui.sel = null;
    ui.from = null;
    ui.reach = null;
    ui.target = null;
    ui.fate = false;
    ui.choice = 'standard';
    ui.tradeWith = null;
    ui.mode = b.phase === 'prep' ? 'prep' : 'idle';
  }

  async function activate(x, y) {
    if (busy || !b) return;
    setCursor(x, y);
    const bu = B.unitAt(b, x, y);
    const s = sel();
    switch (ui.mode) {
      case 'prep': return activatePrep(x, y, bu);
      case 'idle':
        if (b.phase !== 'player') return;
        if (bu && bu.side === 'player' && !bu.acted) return selectUnit(bu);
        if (bu && bu.side !== 'player') {
          ui.inspect = ui.inspect === bu.bid ? null : bu.bid;
          audio.play('toggle');
          announce(ui.inspect ? t('battle.say.inspect', { name: unitName(bu) }) : t('battle.say.inspectOff'));
          render();
          return;
        }
        if (bu && bu.acted) { audio.play('cancel'); announce(t('battle.say.alreadyActed', { name: unitName(bu) })); }
        return;
      case 'move': {
        const reach = ui.reach || (ui.reach = B.reachable(b, s));
        const i = B.idxOf(b, x, y);
        if (bu === s) return toCommand();
        if (bu && bu.side === 'player' && !bu.acted) { deselect(); return selectUnit(bu); }
        if (bu && B.isFoe(bu, s)) return moveAndAttack(s, bu, reach);
        if (reach.stops.includes(i)) return moveTo(s, x, y, reach);
        audio.play('cancel');
        return;
      }
      case 'command':
        if (bu && B.attackTargets(b, s).includes(bu)) { ui.mode = 'target'; ui.target = bu.bid; render(); }
        return;
      case 'target':
        if (bu && B.attackTargets(b, s).includes(bu)) {
          if (ui.target === bu.bid) return confirmAttack();
          ui.target = bu.bid;
          audio.play('click');
          render();
          return;
        }
        return cancel();
      case 'heal':
        if (bu && B.healTargets(b, s).includes(bu)) {
          if (ui.target === bu.bid) return confirmHeal();
          ui.target = bu.bid;
          render();
          return;
        }
        return cancel();
      default:
    }
  }

  function activatePrep(x, y, bu) {
    if (ui.prepPick) {
      const ok = B.swapStart(b, ui.prepPick, x, y);
      audio.play(ok ? 'equip' : 'cancel');
      if (ok) announce(t('battle.prep.moved', { name: unitName(B.byBid(b, ui.prepPick)), cell: coord(x, y) }));
      ui.prepPick = null;
      save();
      render();
      return;
    }
    if (bu && bu.side === 'player') {
      ui.prepPick = bu.bid;
      audio.play('confirm');
      announce(t('battle.prep.pickTile', { name: unitName(bu) }));
      render();
    } else if (bu) {
      ui.inspect = ui.inspect === bu.bid ? null : bu.bid;
      render();
    }
  }

  async function moveTo(s, x, y, reach) {
    const path = B.pathTo(b, reach.nodes, B.idxOf(b, x, y));
    const from = { x: s.x, y: s.y };
    if (!B.moveUnit(b, s, x, y)) { audio.play('cancel'); return; }
    busy = true;
    ui.mode = 'busy';
    view.anims.set(s.bid, { x: from.x * TILE, y: from.y * TILE });
    render();
    await view.animateMove(s, path, ms(80));
    busy = false;
    toCommand();
  }

  /** Klick på en fiende i rött: gå till närmaste ruta varifrån den kan anfallas och öppna prognosen. */
  async function moveAndAttack(s, foe, reach) {
    const r = B.attackRange(b, s);
    if (!r) { audio.play('cancel'); return; }
    let best = null;
    for (const i of reach.stops) {
      const p = B.posOf(b, i);
      if (!B.inRange(r, B.dist(p, foe))) continue;
      const cost = reach.nodes.get(i).cost;
      const tb = B.terrainBonus(b, s, p);
      const score = (p.x === s.x && p.y === s.y ? 100 : 0) - cost + tb.avoid / 20;
      if (!best || score > best.score) best = { score, p };
    }
    if (!best) { audio.play('cancel'); announce(t('battle.say.outOfReach', { name: unitName(foe) })); return; }
    if (best.p.x !== s.x || best.p.y !== s.y) await moveTo(s, best.p.x, best.p.y, reach);
    else toCommand();
    ui.mode = 'target';
    ui.target = foe.bid;
    ui.cursor = { x: foe.x, y: foe.y };
    render();
    focusCursor();
  }

  function toCommand() {
    ui.mode = 'command';
    ui.reach = null;
    const s = sel();
    audio.play('click');
    announce(t('battle.say.commands', { name: unitName(s), list: commandsFor(s).map((c) => (c === 'fate' ? t('battle.cmd.fate', { count: s.fate }) : t(`battle.cmd.${c}`))).join(', ') }));
    render();
    const first = $('#battle-actions-body button');
    if (first) first.focus();
  }

  function runCommand(c) {
    const s = sel();
    switch (c) {
      case 'attack':
      case 'fate': {
        ui.mode = 'target';
        ui.fate = c === 'fate';
        const targets = B.attackTargets(b, s);
        ui.target = targets[0]?.bid || null;
        if (targets[0]) ui.cursor = { x: targets[0].x, y: targets[0].y };
        render();
        announce(t('battle.say.targets', { count: targets.length }));
        focusCursor();
        return;
      }
      case 'heal': {
        ui.mode = 'heal';
        const targets = B.healTargets(b, s);
        ui.target = targets[0]?.bid || null;
        if (targets[0]) ui.cursor = { x: targets[0].x, y: targets[0].y };
        render();
        focusCursor();
        return;
      }
      case 'item': ui.mode = 'items'; render(); $('#battle-actions-body button')?.focus(); return;
      case 'trade': ui.mode = 'trade'; render(); $('#battle-actions-body button')?.focus(); return;
      case 'chest': return act(() => B.openChest(b, s));
      case 'wait':
        B.wait(b, s);
        audio.play('click');
        announce(t('battle.say.waited', { name: unitName(s) }));
        return afterAction();
      default:
    }
  }

  function cancel() {
    if (busy) return;
    const s = sel();
    switch (ui.mode) {
      case 'move': deselect(); audio.play('cancel'); render(); return;
      case 'command':
        if (s.traded) { audio.play('cancel'); announce(t('battle.say.noUndo')); return; }
        B.undoMove(b, s, ui.from);
        ui.mode = 'move';
        ui.reach = null;
        ui.cursor = { x: s.x, y: s.y };
        audio.play('cancel');
        announce(t('battle.say.undo', { name: unitName(s) }));
        render();
        focusCursor();
        return;
      case 'target':
      case 'heal':
      case 'items':
      case 'trade':
        ui.mode = 'command';
        ui.target = null;
        ui.fate = false;
        ui.choice = 'standard';
        ui.cursor = { x: s.x, y: s.y };
        audio.play('cancel');
        render();
        $('#battle-actions-body button')?.focus();
        return;
      case 'prep':
        if (ui.prepPick) { ui.prepPick = null; audio.play('cancel'); render(); }
        return;
      case 'idle':
        if (ui.inspect) { ui.inspect = null; render(); }
        return;
      default:
    }
  }

  function chooseAttack(id) {
    const s = sel();
    const target = B.byBid(b, ui.target);
    const c = B.attackChoices(b, s, target).find((x) => x.id === id);
    if (!c || !c.ok) { audio.play('cancel'); announce(t(`battle.choiceBlocked.${c?.reason || 'range'}`)); return; }
    ui.choice = id;
    audio.play('toggle');
    const fc = B.forecast(b, s, target, { choice: id });
    announce(t('battle.say.choice', { name: id === 'element' ? t(`battle.strike.${s.element}`) : t(`battle.choice.${id}`), dmg: fc.attacker.dmg, hit: fc.attacker.hit }));
    render();
  }

  function toggleFate() {
    const s = sel();
    if (ui.mode !== 'target' || !s) return;
    const cost = 1 + (ui.choice === 'element' ? 1 : 0);
    if (!ui.fate && s.fate < cost) { audio.play('cancel'); announce(t('battle.say.noFate')); return; }
    ui.fate = !ui.fate;
    audio.play(ui.fate ? 'diceTick' : 'cancel');
    announce(t(ui.fate ? 'battle.say.fateOn' : 'battle.say.fateOff'));
    render();
  }

  async function confirmAttack() {
    const s = sel();
    const target = ui.target ? B.byBid(b, ui.target) : null;
    if (!s || !target || busy) return;
    await act(() => B.resolveAttack(b, s, target, { choice: ui.choice, fate: ui.fate }));
  }

  async function confirmHeal() {
    const s = sel();
    const target = ui.target ? B.byBid(b, ui.target) : null;
    if (!s || !target || busy) return;
    await act(() => B.resolveHeal(b, s, target));
  }

  async function useItem(index) {
    const s = sel();
    await act(() => B.useItem(b, s, index));
  }

  /** Utför en handling i motorn, spela upp händelserna och gå vidare. */
  async function act(fn) {
    const events = fn();
    if (!events.length && !sel()?.acted) { audio.play('cancel'); return; }
    busy = true;
    ui.mode = 'busy';
    render();
    await playEvents(events);
    busy = false;
    afterAction();
  }

  function afterAction() {
    deselect();
    save();
    if (b.result) { finish(); return; }
    render();
    if (b.phase === 'player' && !B.readyUnits(b, 'player').length) {
      announce(t('battle.say.allDone'));
      endTurn();
      return;
    }
    const next = B.readyUnits(b, 'player')[0];
    if (next) setCursor(next.x, next.y);
    focusCursor();
  }

  /* ---------- Faser ---------- */
  async function endTurn() {
    if (busy || b.phase !== 'player' || ui.mode === 'over') return;
    if (ui.mode !== 'idle') { deselect(); }
    busy = true;
    ui.mode = 'busy';
    ui.inspect = null;
    render();
    const events = B.nextPhase(b);
    save();
    const my = session;
    await playEvents(events);
    if (my !== session) return;
    await runAiPhases();
  }

  async function runAiPhases() {
    const my = session;
    busy = true;
    ui.mode = 'busy';
    while (!b.result && (b.phase === 'enemy' || b.phase === 'ally')) {
      let actor;
      while (!b.result && (actor = AI.nextActor(b))) {
        if (my !== session) return;
        ui.cursor = { x: actor.x, y: actor.y };
        render();
        await sleep(ms(160));
        const from = { x: actor.x, y: actor.y };
        const r = AI.takeTurn(b, actor);
        if (r.path.length > 1) {
          view.anims.set(actor.bid, { x: from.x * TILE, y: from.y * TILE });
          await view.animateMove(actor, r.path, ms(80));
        }
        ui.cursor = { x: actor.x, y: actor.y };
        render();
        await playEvents(r.events);
        if (my !== session) return;
        save();
      }
      if (b.result) break;
      if (my !== session) return;
      const events = B.nextPhase(b);
      save();
      await playEvents(events);
    }
    busy = false;
    if (b.result) { finish(); return; }
    ui.mode = 'idle';
    const first = B.readyUnits(b, 'player')[0];
    if (first) ui.cursor = { x: first.x, y: first.y };
    render();
    focusCursor();
  }

  async function startFromPrep() {
    if (busy) return;
    ui.prepPick = null;
    ui.inspect = null;
    const events = B.startBattle(b);
    audio.play('confirm');
    deselect();
    ui.mode = 'busy';
    busy = true;
    save();
    render();
    await playEvents(events);
    busy = false;
    if (b.result) { finish(); return; }
    ui.mode = 'idle';
    const first = B.readyUnits(b, 'player')[0];
    if (first) ui.cursor = { x: first.x, y: first.y };
    render();
    focusCursor();
  }

  function nextUnit() {
    if (busy || b.phase !== 'player') return;
    const ready = B.readyUnits(b, 'player');
    if (!ready.length) { audio.play('cancel'); return; }
    const cur = sel();
    const i = cur ? ready.indexOf(cur) : -1;
    const next = ready[(i + 1) % ready.length];
    if (ui.mode === 'command') cancel();
    deselect();
    setCursor(next.x, next.y, { focus: true });
    selectUnit(next);
  }

  function toggleDanger() {
    ui.danger = !ui.danger;
    audio.play('toggle');
    announce(t(ui.danger ? 'battle.say.dangerOn' : 'battle.say.dangerOff', { count: ui.danger ? B.dangerZone(b).size : 0 }));
    render();
  }

  /* ---------- Uppspelning av händelser ---------- */
  async function phaseSplash(ev) {
    const el = $('#phase-splash');
    el.textContent = `${t(`battle.phases.${ev.phase}`)} – ${t('battle.turn', { turn: ev.turn })}`;
    el.dataset.phase = ev.phase;
    el.hidden = false;
    el.classList.remove('is-on');
    void el.offsetWidth;
    el.classList.add('is-on');
    audio.play(ev.phase === 'player' ? 'confirm' : 'toggle');
    announce(t(`battle.say.phase.${ev.phase}`, { turn: ev.turn }));
    if (ev.phase === 'player') gmSay('battle.gm.playerPhase');
    else if (ev.phase === 'enemy') gmSay('battle.gm.enemyPhase');
    await sleep(ms(900));
    el.hidden = true;
  }

  async function showFate(ev) {
    const bu = B.byBid(b, ev.bid);
    const overlay = $('#fate-overlay');
    const die = $('#fate-die');
    const value = $('#fate-value');
    const label = $('#fate-label');
    overlay.hidden = false;
    overlay.dataset.result = '';
    label.textContent = t('battle.fate.rolling', { name: unitName(bu) });
    die.dataset.state = 'idle';
    announce(t('battle.fate.rolling', { name: unitName(bu) }));
    await FOE.dice.animateD20(die, value, ev.roll, {
      durationMs: ms(900),
      reducedMotion: ctx.reducedMotion(),
      onTick: () => audio.play('diceTick'),
    });
    audio.play('diceLand');
    die.dataset.state = ev.result === 'crit' ? 'crit' : ev.result === 'fumble' ? 'fumble' : 'landed';
    overlay.dataset.result = ev.result;
    const text = t(`battle.fate.${ev.result}`, { roll: ev.roll, name: unitName(bu) }) + (ev.rerolled ? ` ${t('battle.fate.rerolled')}` : '');
    label.textContent = text;
    setTimeout(() => audio.play(ev.result === 'crit' ? 'crit' : ev.result === 'fumble' ? 'fumble' : 'confirm'), 120);
    const gm = ev.result === 'crit' ? gmSay('battle.gm.fateCrit') : ev.result === 'fumble' ? gmSay('battle.gm.fumble', { name: unitName(bu) }) : gmSay('battle.gm.fateBoon');
    announce(`${t('battle.fate.result', { roll: ev.roll })} ${text} ${gm}`, { assertive: true });
    await sleep(ms(1300));
    overlay.hidden = true;
  }

  async function showLevelUp(bu, lv) {
    const box = $('#levelup');
    $('#levelup-title').textContent = t('battle.levelUp', { name: unitName(bu), level: lv.level });
    const list = $('#levelup-gains');
    list.textContent = '';
    const parts = [];
    for (const k of D.STAT_KEYS) {
      if (!lv.gains[k]) continue;
      const li = document.createElement('li');
      li.textContent = `${t(`stats.${k}`)} +${lv.gains[k]}`;
      list.appendChild(li);
      parts.push(`${t(`statsLong.${k}`) || t(`stats.${k}`)} +${lv.gains[k]}`);
    }
    box.hidden = false;
    audio.play('levelUp');
    announce(`${t('battle.levelUp', { name: unitName(bu), level: lv.level })} ${parts.join(', ')}.`, { assertive: true });
    await sleep(ms(1700));
    box.hidden = true;
  }

  async function playEvents(events) {
    const say = [];
    for (const ev of events) {
      const bu = ev.bid != null ? B.byBid(b, ev.bid) : null;
      switch (ev.type) {
        case 'phase': await phaseSplash(ev); break;
        case 'fate': await showFate(ev); break;
        case 'fumble':
          view.floater(bu.x, bu.y, t('battle.float.fumble'), 'miss');
          say.push(t('battle.say.fumble', { name: unitName(bu) }));
          await sleep(ms(500));
          break;
        case 'strike': {
          const X = B.byBid(b, ev.from);
          const Y = B.byBid(b, ev.to);
          await view.lunge(X, Y, ms(200));
          if (ev.hit) {
            view.flash(Y, ms(180));
            audio.play(ev.crit ? 'crit' : 'hit');
            view.floater(Y.x, Y.y, ev.crit ? `${ev.dmg}!` : String(ev.dmg), ev.crit ? 'crit' : 'damage');
            if (ev.effective) view.floater(Y.x, Y.y - 0.4, t('battle.float.effective'), 'info');
          } else {
            audio.play('cancel');
            view.floater(Y.x, Y.y, t('battle.float.miss'), 'miss');
          }
          if (ev.saved) view.floater(Y.x, Y.y - 0.4, t('battle.float.saved'), 'info');
          const key = !ev.hit ? 'miss' : ev.crit ? 'crit' : 'hit';
          say.push(t(`battle.say.strike.${key}`, { a: unitName(X), b: unitName(Y), dmg: ev.dmg, hp: ev.hp, max: ev.max }));
          if (ev.crit && X.side === 'player') gmSay('battle.gm.crit');
          await sleep(ms(380));
          break;
        }
        case 'stun':
          view.floater(bu.x, bu.y, t('battle.float.stun'), 'info');
          say.push(t('battle.say.stun', { name: unitName(bu) }));
          await sleep(ms(300));
          break;
        case 'resonance':
          if (ev.tiles.length) view.pulse(ev.tiles, ELEMENT_FLASH[ev.element] || 'rgb(255 255 255 / 0.5)', ms(900));
          say.push(t(`battle.say.resonance.${ev.element}`, { name: unitName(bu) }));
          await sleep(ms(450));
          break;
        case 'damage':
          view.flash(bu, ms(160));
          view.floater(bu.x, bu.y, String(ev.amount), 'damage');
          say.push(t(`battle.say.damage.${ev.source}`, { name: unitName(bu), amount: ev.amount, hp: ev.hp }));
          await sleep(ms(320));
          break;
        case 'heal':
          view.floater(bu.x, bu.y, `+${ev.amount}`, 'heal');
          audio.play('confirm');
          say.push(t(`battle.say.heal.${ev.source}`, { name: unitName(bu), amount: ev.amount, hp: ev.hp, from: ev.from ? unitName(B.byBid(b, ev.from)) : '', item: ev.item ? itemName(ev.item) : '' }));
          await sleep(ms(320));
          break;
        case 'item':
          view.floater(bu.x, bu.y, itemName(ev.item), 'info');
          say.push(t('battle.say.item', { name: unitName(bu), item: itemName(ev.item) }));
          await sleep(ms(300));
          break;
        case 'death':
          await view.fadeOut(bu, ms(450));
          say.push(t(bu.side === 'enemy' ? 'battle.say.defeated' : 'battle.say.fallen', { name: unitName(bu) }));
          if (bu.side === 'player') gmSay(ctx.getGame().mode === 'classic' ? 'battle.gm.heroFallenClassic' : 'battle.gm.heroFallen', { name: unitName(bu) });
          else if (bu.boss) gmSay('battle.gm.bossDown', { name: unitName(bu) });
          break;
        case 'xp':
          view.floater(bu.x, bu.y, t('battle.float.xp', { xp: ev.gained }), 'info', 1000);
          say.push(t('battle.say.xp', { name: unitName(bu), xp: ev.gained }));
          for (const lv of ev.levels) await showLevelUp(bu, lv);
          if (ev.rank) say.push(t('battle.say.rank', { name: unitName(bu), type: t(`weaponTypes.${ev.weaponType}`), rank: ev.rank }));
          break;
        case 'break':
          view.floater(bu.x, bu.y, t('battle.float.broken'), 'miss');
          say.push(t('battle.say.broken', { name: unitName(bu), item: itemName(ev.item) }));
          break;
        case 'chest':
        case 'loot': {
          const loot = ev.loot.item ? itemName(ev.loot.item) : t('battle.gold', { gold: ev.loot.gold });
          view.floater(bu.x, bu.y, loot, 'info', 1200);
          audio.play(ev.type === 'chest' && ev.side === 'enemy' ? 'fumble' : 'levelUp');
          say.push(t(ev.type === 'chest' ? (ev.side === 'enemy' ? 'battle.say.chestStolen' : 'battle.say.chest') : 'battle.say.loot', { name: unitName(bu), loot }));
          await sleep(ms(500));
          break;
        }
        case 'escape':
          say.push(t('battle.say.escape', { name: unitName(bu) }));
          gmSay('battle.gm.thiefEscaped');
          await sleep(ms(300));
          break;
        case 'fateGain':
          view.floater(bu.x, bu.y, '+1 D20', 'info');
          say.push(t('battle.say.fateGain', { name: unitName(bu) }));
          break;
        case 'stunned':
          view.floater(bu.x, bu.y, t('battle.float.stunned'), 'info');
          say.push(t('battle.say.stunned', { name: unitName(bu) }));
          break;
        case 'pickup':
          view.floater(bu.x, bu.y, t('battle.float.pickup'), 'info');
          say.push(t('battle.say.pickup', { name: unitName(bu) }));
          break;
        case 'spawn':
          view.pulse([B.idxOf(b, bu.x, bu.y)], 'rgb(255 80 60 / 0.6)', ms(800));
          say.push(t('battle.say.spawn', { name: unitName(bu), cell: coord(bu.x, bu.y) }));
          break;
        case 'scene':
          if (say.length) { announce(say.join(' ')); say.length = 0; }
          await playScene(ev.id);
          break;
        default:
      }
      render();
    }
    if (say.length) announce(say.join(' '));
  }

  /* ---------- Dialogscener ---------- */
  function speakerName(who) {
    if (who === 'gm') return t('gm.title');
    if (D.ROSTER_BY_ID[who]) return D.ROSTER_BY_ID[who].name;
    if (D.ENEMIES[who]) return D.ENEMIES[who].name || t(`enemies.${who}`);
    return who;
  }

  function drawSpeaker(canvas, who) {
    if (who === 'gm') {
      canvas.width = 16;
      canvas.height = 16;
      const c = canvas.getContext('2d');
      c.imageSmoothingEnabled = false;
      c.drawImage(R.getSprites().gm.idle.canvas, 0, 0);
      return;
    }
    const def = D.ROSTER_BY_ID[who] || portraitDef({ kind: 'enemy', ref: who });
    R.drawPortrait(canvas, def);
  }

  /** Spela upp en dialog (locales → story.scenes.<id>). Löses när spelaren klickat igenom. */
  function playScene(id) {
    const lines = tRaw(`story.scenes.${id}`);
    if (!Array.isArray(lines) || !lines.length) return Promise.resolve();
    const dialog = $('#scene-dialog');
    let i = 0;
    const show = () => {
      const line = tRaw(`story.scenes.${id}`)[i];
      dialog.dataset.speaker = line.who === 'gm' ? 'gm' : D.ROSTER_BY_ID[line.who] ? 'hero' : 'enemy';
      drawSpeaker($('#scene-portrait'), line.who);
      $('#scene-speaker').textContent = speakerName(line.who);
      $('#scene-text').textContent = line.text;
      $('#scene-progress').textContent = t('battle.scene.progress', { n: i + 1, total: lines.length });
      audio.speak(line.text, { pitch: line.who === 'gm' ? 0.8 : D.ROSTER_BY_ID[line.who] ? 1.1 : 0.9 });
    };
    return new Promise((resolve) => {
      const next = () => {
        i += 1;
        if (i >= lines.length) { close(); return; }
        audio.play('click');
        show();
        $('#scene-next').focus();
      };
      const close = () => {
        $('#scene-next').removeEventListener('click', next);
        $('#scene-skip').removeEventListener('click', skip);
        dialog.removeEventListener('cancel', onCancel);
        if (dialog.open) dialog.close();
        resolve();
      };
      const skip = () => { audio.play('cancel'); close(); };
      const onCancel = (e) => { e.preventDefault(); skip(); };
      $('#scene-next').addEventListener('click', next);
      $('#scene-skip').addEventListener('click', skip);
      dialog.addEventListener('cancel', onCancel);
      show();
      dialog.showModal();
      $('#scene-next').focus();
    });
  }

  /* ---------- Slut på striden ---------- */
  async function finish() {
    if (ui.mode === 'over' && $('#result-dialog').open) return;
    busy = true;
    ui.mode = 'over';
    render();
    const game = ctx.getGame();
    const def = D.BATTLES[b.id];
    const res = b.result;
    await sleep(ms(500));
    let summary = null;
    if (res.type === 'victory') {
      audio.play('levelUp');
      announce(t('battle.say.victory'), { assertive: true });
      if (def.scenes?.victory) await playScene(def.scenes.victory);
      summary = B.applyVictory(game, b);
    } else {
      audio.play('fumble');
      announce(t('battle.say.defeat'), { assertive: true });
      B.applyDefeat(game);
    }
    ctx.persist();
    busy = false;
    showResult(res, summary, def);
  }

  function showResult(res, summary, def) {
    const dialog = $('#result-dialog');
    dialog.dataset.result = res.type;
    $('#result-title').textContent = t(`battle.result.${res.type}`);
    const lines = [];
    if (res.type === 'victory') {
      lines.push(t('battle.result.gold', { gold: summary.gold }));
      for (const id of summary.items) lines.push(t('battle.result.item', { item: itemName(id) }));
      for (const id of summary.recruits) lines.push(t('battle.result.recruit', { name: D.ROSTER_BY_ID[id].name, epithet: D.ROSTER_BY_ID[id].epithet }));
      for (const id of summary.returned) lines.push(t('battle.result.returned', { name: D.ROSTER_BY_ID[id].name }));
      for (const id of summary.fallen) lines.push(t('battle.result.fallen', { name: D.ROSTER_BY_ID[id].name }));
      $('#result-text').textContent = t(`battle.result.text.${def.next ? 'next' : 'done'}`);
    } else {
      $('#result-text').textContent = t(`battle.defeat.${res.reason === 'protect' ? res.ref : 'wiped'}`, { name: res.ref ? D.ROSTER_BY_ID[res.ref]?.name : '' });
    }
    const list = $('#result-list');
    list.textContent = '';
    for (const l of lines) {
      const li = document.createElement('li');
      li.textContent = l;
      list.appendChild(li);
    }
    const actions = $('#result-actions');
    actions.textContent = '';
    const add = (label, fn, primary) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn${primary ? ' btn--primary' : ''}`;
      btn.textContent = label;
      btn.addEventListener('click', () => { dialog.close(); fn(); });
      actions.appendChild(btn);
      return btn;
    };
    let first;
    if (res.type === 'victory') {
      first = add(t(def.next ? 'battle.result.nextBattle' : 'battle.result.toParty'), () => (def.next ? ctx.startBattle(def.next) : ctx.exit('party', 'prologueDone')), true);
    } else {
      first = add(t('battle.result.retry'), () => ctx.startBattle(b.id), true);
      add(t('battle.result.toTitle'), () => ctx.exit('title'));
    }
    dialog.addEventListener('cancel', (e) => e.preventDefault(), { once: true });
    dialog.showModal();
    first.focus();
    announce(`${t(`battle.result.${res.type}`)}. ${$('#result-text').textContent} ${lines.join('. ')}`);
  }

  /* ---------- Meny ---------- */
  async function openMenu() {
    const dialog = $('#battle-menu');
    const restart = $('[data-bmenu="restart"]');
    restart.hidden = ctx.getGame().mode === 'classic' && !b.result;
    dialog.showModal();
    $('[data-bmenu="resume"]').focus();
    audio.play('confirm');
  }

  function bindMenu() {
    const dialog = $('#battle-menu');
    dialog.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-bmenu]');
      if (!btn) return;
      dialog.close();
      switch (btn.dataset.bmenu) {
        case 'resume': audio.play('click'); focusCursor(); break;
        case 'guide': ctx.openSettings('stab-guide'); break;
        case 'settings': ctx.openSettings(); break;
        case 'restart':
          if (await ctx.confirm(t('battle.menu.restartConfirm'))) {
            ctx.getGame().battle = null;
            ctx.startBattle(b.id);
          }
          break;
        case 'title': ctx.exit('title'); break;
        default:
      }
    });
  }

  /* ---------- Inmatning ---------- */
  function onGridKey(e) {
    const key = e.key.toLowerCase();
    const map = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
    if (map[key]) {
      e.preventDefault();
      if (!busy) moveCursor(...map[key]);
      return;
    }
    if (key === 'enter' || key === ' ') {
      e.preventDefault();
      if (ui.mode === 'move' && sel() && ui.cursor.x === sel().x && ui.cursor.y === sel().y) { toCommand(); return; }
      activate(ui.cursor.x, ui.cursor.y);
      return;
    }
    if (key === 'home') { e.preventDefault(); setCursor(0, ui.cursor.y, { focus: true }); }
    if (key === 'end') { e.preventDefault(); setCursor(b.w - 1, ui.cursor.y, { focus: true }); }
  }

  function onScreenKey(e) {
    if (document.querySelector('dialog[open]') || $('#screen-battle').hidden) return;
    if (e.target.matches('input, textarea, select')) return;
    const key = e.key.toLowerCase();
    if (key === 'escape') { e.preventDefault(); if (ui.mode === 'idle' && !ui.inspect && !busy) openMenu(); else cancel(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (key === 'z') { e.preventDefault(); toggleDanger(); return; }
    if (key === 'n') { e.preventDefault(); nextUnit(); return; }
    if (key === 'e') { e.preventDefault(); confirmEndTurn(); return; }
    if (ui.mode === 'target') {
      if (key === 'f') { e.preventDefault(); toggleFate(); return; }
      const n = Number(key);
      if (n >= 1 && n <= 3) {
        const c = B.attackChoices(b, sel(), B.byBid(b, ui.target))[n - 1];
        if (c) { e.preventDefault(); chooseAttack(c.id); }
        return;
      }
      if (key === 'enter' && !e.target.classList.contains('battle__cell') && !e.target.matches('button')) { e.preventDefault(); confirmAttack(); }
    }
  }

  async function confirmEndTurn() {
    if (busy || b.phase !== 'player' || ui.mode === 'over' || ui.mode === 'prep') { audio.play('cancel'); return; }
    const left = B.readyUnits(b, 'player').length;
    if (left && !(await ctx.confirm(t('battle.endTurnConfirm', { count: left })))) return;
    endTurn();
  }

  function bind() {
    const grid = $('#battle-grid');
    grid.addEventListener('keydown', onGridKey);
    grid.addEventListener('click', (e) => {
      const cell = e.target.closest('.battle__cell');
      if (!cell) return;
      cell.focus({ preventScroll: true });
      activate(Number(cell.dataset.x), Number(cell.dataset.y));
    });
    grid.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || busy) return;
      const cell = e.target.closest('.battle__cell');
      if (!cell) return;
      const x = Number(cell.dataset.x);
      const y = Number(cell.dataset.y);
      if (x !== ui.cursor.x || y !== ui.cursor.y) setCursor(x, y);
    });
    document.addEventListener('keydown', onScreenKey);
    $('#btn-danger').addEventListener('click', toggleDanger);
    $('#btn-next-unit').addEventListener('click', nextUnit);
    $('#btn-end-turn').addEventListener('click', confirmEndTurn);
    $('#btn-battle-menu').addEventListener('click', openMenu);
    $('#turn-order').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bid]');
      if (!btn || busy) return;
      const bu = B.byBid(b, Number(btn.dataset.bid));
      if (!bu) return;
      setCursor(bu.x, bu.y, { focus: true });
      if (b.phase === 'player' && bu.side === 'player' && !bu.acted && (ui.mode === 'idle' || ui.mode === 'move')) { deselect(); selectUnit(bu); }
    });
    $('#fc-fate').addEventListener('click', toggleFate);
    $('#fc-confirm').addEventListener('click', confirmAttack);
    $('#fc-cancel').addEventListener('click', cancel);
    $('#fc-choices').addEventListener('keydown', (e) => {
      const list = [...$('#fc-choices').querySelectorAll('[role="radio"]')];
      const i = list.indexOf(document.activeElement);
      if (i < 0) return;
      const k = e.key;
      let n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = (i + 1) % list.length;
      if (k === 'ArrowUp' || k === 'ArrowLeft') n = (i - 1 + list.length) % list.length;
      if (n == null) return;
      e.preventDefault();
      const ids = B.attackChoices(b, sel(), B.byBid(b, ui.target)).map((c) => c.id);
      chooseAttack(ids[n]);
      $('#fc-choices').querySelectorAll('[role="radio"]')[n]?.focus();
    });
    bindMenu();
  }

  /* ---------- Publikt ---------- */
  function init(options) {
    ctx = options;
    view = new BattleView($('#battle-canvas'));
    bind();
  }

  /** Visa den pågående striden (gameState.battle). Spelar introt första gången. */
  async function open() {
    const game = ctx.getGame();
    b = game?.battle;
    if (!b) return;
    busy = false;
    deselect();
    ui.inspect = null;
    ui.prepPick = null;
    applyView();
    view.setBattle(b, [...b.id].reduce((s, c) => s + c.charCodeAt(0), 0));
    view.start();
    buildGrid();
    const def = D.BATTLES[b.id];
    const first = B.units(b).find((u) => u.side === 'player') || b.units[0];
    ui.cursor = { x: first.x, y: first.y };
    ui.mode = b.phase === 'prep' ? 'prep' : b.result ? 'over' : b.phase === 'player' ? 'idle' : 'busy';
    gmSay(`story.battles.${b.id}.gm`);
    render();
    $('#battle-title').focus();

    if (!b.introPlayed) {
      b.introPlayed = true;
      save();
      if (def.scenes?.intro) await playScene(def.scenes.intro);
    }
    if (b.phase === 'prep') {
      // Ingen förberedelse behövs om bara en hjälte kan vara med
      const solo = def.deploy.max <= 1 || B.deployable(game).length <= 1;
      if (solo) { await startFromPrep(); return; }
      announce(t('battle.prep.intro', { max: def.deploy.max }));
      focusCursor();
      return;
    }
    if (b.result) { finish(); return; }
    if (b.phase !== 'player') { await runAiPhases(); return; }
    focusCursor();
  }

  function close() {
    session += 1;
    busy = false;
    view?.stop();
    for (const id of ['#fate-overlay', '#levelup', '#phase-splash']) $(id).hidden = true;
  }

  /** Inställningar som påverkar kartan (minskad rörelse, mönster, kontrast). */
  function applyView() {
    if (!view) return;
    view.reducedMotion = ctx.reducedMotion();
    view.patterns = !!ctx.settings().colorblindPatterns;
    view.highContrast = !!ctx.settings().highContrast;
  }

  /** Efter besök i förrådskistan under Battle Prep: hämta ny utrustning. */
  function refreshFromRoster() {
    const game = ctx.getGame();
    if (b && b.phase === 'prep') {
      B.refreshDeployed(b, game);
      save();
    }
  }

  FOE.battleScreen = { init, open, close, render: () => { if (b && !$('#screen-battle').hidden) { applyView(); render(); } }, applyView, refreshFromRoster };
})(window.FOE = window.FOE || {});
