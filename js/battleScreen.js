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
  const { BattleView, portraitDef, TILE } = FOE.battleRenderer;
  /** Mitten i x-led för en enhet (2x2-bossar: mellan de två kolumnerna). */
  const midX = (u) => u.x + (B.sizeOf(u) - 1) / 2;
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
    mode: 'idle',       // prep | idle | move | command | target | heal | warp | items | trade | busy | over
    sel: null,          // vald enhet (bid)
    from: null,         // ruta före förflyttning (ångra)
    reach: null,        // cache: { nodes, stops } för vald enhet
    target: null,       // mål i target/heal (bid)
    warpTarget: null,   // den som Warp-staven flyttar (bid) medan rutan väljs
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
    // en efterlyst i ett sidouppdrag har eget namn (js/bounty.js)
    return bu.name || D.ENEMIES[bu.ref].name || t(`enemies.${bu.ref}`);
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
    return FOE.narrative.set($('#battle-gm-text'), text.replace(/\{(\w+)\}/g, (m, k) => (params && k in params ? params[k] : m)));
  }

  /* ---------- Spelledarens tips (onboarding, designbeslut 3.2 "Tips i striden") ----------
   * Ett kort tips i taget, ett tips en gång, precis när något blir aktuellt. Rutan
   * blockerar inte spelet. Den stängs när spelaren gör det tipset handlar om
   * (tipset räknas då som visat), med Uppfattat, eller för gott med "stäng av
   * tipsen". Visade tips sparas i inställningarna (tipsSeen), inte i äventyret,
   * så ett nytt äventyr visar dem inte igen. Listans ordning är prioriteten.
   *   when: när tipset får visas · hold: (valfri) så länge det får stå kvar när
   *   det väl visas · done: spelaren har gjort det tipset handlar om · mark: det
   *   som lyser med guldram · after: ett tips som måste ha visats först.
   */
  const inPlay = () => b.phase === 'player' && !busy;
  const aiming = () => ui.mode === 'target' && !!ui.target;
  const terrainBonus = () => { const ter = D.TERRAIN[B.tileId(b, ui.cursor.x, ui.cursor.y)]; return !!(ter.def || ter.avoid || ter.heal); };
  // Prolog I har ingen förberedelse (bara Aldric): striden passerar ändå kort genom prep-läget
  const soloDeploy = () => B.defOf(b).deploy.max <= 1 || B.deployable(ctx.getGame(), { reserve: true }).length <= 1;
  const fateReady = () => { const f = $('#fc-fate'); return !!f && !f.hasAttribute('aria-disabled'); };
  const TIPS = [
    { id: 'prep', when: () => ui.mode === 'prep' && !soloDeploy(), done: () => b.phase !== 'prep', mark: '#battle-actions' },
    { id: 'select', when: () => inPlay() && (ui.mode === 'idle' || ui.mode === 'move'), done: () => ['command', 'target', 'heal', 'busy'].includes(ui.mode) },
    { id: 'command', when: () => ui.mode === 'command', done: () => ui.mode !== 'command', mark: '#battle-actions' },
    { id: 'forecast', when: aiming, done: () => ui.mode === 'busy', mark: '#forecast' },
    { id: 'triangle', after: 'forecast', when: () => aiming() && $('#fc-triangle').dataset.state !== 'none', done: () => ui.mode === 'busy', mark: '#fc-triangle' },
    { id: 'fate', after: 'forecast', when: () => aiming() && fateReady(), done: () => ui.fate || ui.mode === 'busy', mark: '#fc-fate' },
    { id: 'danger', when: () => inPlay() && b.turn >= 2 && ui.mode === 'idle', hold: inPlay, done: () => ui.danger || ui.mode === 'busy', mark: '#btn-danger' },
    { id: 'terrain', after: 'select', when: () => inPlay() && b.turn >= 2 && (ui.mode === 'idle' || ui.mode === 'move') && terrainBonus(), hold: inPlay, done: () => ['command', 'target', 'busy'].includes(ui.mode), mark: '.terrain-card' },
  ];
  const tip = { current: null, quiet: '', open: false }; // open: spelaren har fällt ut en ihopfälld ruta
  const tipsOn = () => ctx.settings().tips !== false;
  const tipSeen = (id) => (ctx.settings().tipsSeen || []).includes(id);
  const tipModeKey = () => `${b.phase}:${ui.mode}:${ui.target ?? ''}`;

  function markTipSeen(id) {
    if (tipSeen(id)) return;
    ctx.updateSetting('tipsSeen', [...(ctx.settings().tipsSeen || []), id]); // ny lista: ångra i inställningarna fungerar
  }

  function showTip(next) {
    const box = $('#battle-tip');
    document.querySelectorAll('.is-tip-mark').forEach((el) => el.classList.remove('is-tip-mark'));
    if (!next) { box.hidden = true; tip.current = null; return; }
    if (tip.current !== next) {
      tip.current = next;
      tip.open = false;
      $('#battle-tip-text').textContent = t(`battle.tips.text.${next.id}`);
      box.hidden = false;
      announce(`${t('battle.tips.title')}: ${t(`battle.tips.text.${next.id}`)}`);
    }
    if (next.mark) $(next.mark)?.classList.add('is-tip-mark');
  }

  /** Välj vilket tips som ska stå just nu. Körs i render(), innan rutorna placeras. */
  function updateTips() {
    if (!b || !tipsOn() || ui.mode === 'over' || $('#screen-battle').hidden) { showTip(null); return; }
    const cur = tip.current;
    if (cur && cur.done()) { markTipSeen(cur.id); tip.current = null; }
    if (tip.current && (tip.current.hold || tip.current.when)()) { showTip(tip.current); return; }
    // Efter Uppfattat kommer nästa tips först när spelaren har gjort något
    if (tip.quiet && tip.quiet === tipModeKey()) { showTip(null); return; }
    tip.quiet = '';
    const next = TIPS.find((x) => !tipSeen(x.id) && (!x.after || tipSeen(x.after)) && x.when());
    showTip(next || null);
  }

  function dismissTip() {
    if (!tip.current) return;
    markTipSeen(tip.current.id);
    tip.quiet = tipModeKey();
    audio.play('click');
    showTip(null);
    positionFloats();
  }

  function tipsOff() {
    ctx.updateSetting('tips', false);
    audio.play('cancel');
    showTip(null);
    announce(t('battle.tips.offSaid'));
    positionFloats();
  }

  /* ---------- Rutnätet (tillgänglighet) ---------- */
  function buildGrid() {
    const grid = $('#battle-grid');
    grid.textContent = '';
    cells = [];
    cellsKey = null;
    turnOrderKey = null;
    cardFaceKey = null;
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
  }

  // Sidolayouten (panelerna bredvid kartan) används på breda skärmar och på alla
  // liggande skärmar från 640 px. Annars blir kartan på en mobil på tvären så hög
  // att knapparna hamnar utanför bild. Samma villkor finns i battle.css.
  const WIDE_LAYOUT = '(min-width: 900px), (min-width: 640px) and (orientation: landscape)';
  const isWide = () => window.matchMedia(WIDE_LAYOUT).matches;

  /**
   * Scenens storlek och kartans plats. På breda skärmar fyller scenen hela ytan och
   * kartan läggs till höger om vänsterspalten och ovanför knappraden (dekoren syns
   * under panelerna). På smala skärmar är scenen lika bred som skärmen och panelerna
   * ligger under kartan.
   */
  /**
   * Vänsterspalten ska rymmas utan att scrolla. Vi provar stegvis tätare
   * varianter (data-fit på #battle-root, se battle.css) och väljer den första
   * som ryms: 1 = utan spelledarens rad, 2 = kompakt, 3 = ännu kompaktare,
   * 4 = utan terrängkort och turordning. Varje mätning börjar om från 0.
   * I den staplade mobillayouten scrollar sidan i stället (steg 0).
   */
  const HUD_FIT_MAX = 4;
  let hudFitFrame = 0;
  function fitHud() {
    const root = $('#battle-root');
    const hud = $('#battle-hud');
    if (!isWide() || $('#screen-battle').hidden) { root.dataset.fit = '0'; return; }
    for (let level = 0; level <= HUD_FIT_MAX; level++) {
      root.dataset.fit = String(level);
      if (hud.scrollHeight <= hud.clientHeight + 1) return;
    }
  }
  function scheduleHudFit() {
    cancelAnimationFrame(hudFitFrame);
    hudFitFrame = requestAnimationFrame(fitHud);
  }

  function layoutStage() {
    if (!b || !view || $('#screen-battle').hidden) return;
    fitHud();
    const stage = $('#battle-stage');
    let W;
    let H;
    let area;
    if (isWide()) {
      stage.style.height = '';
      W = stage.clientWidth;
      H = stage.clientHeight;
      const left = Math.min(300, Math.round(W * 0.3));
      area = { x: left, y: 10, width: W - left - 12, height: H - 10 - 62 };
    } else {
      W = $('#battle-root').clientWidth;
      const pad = 6;
      const w = W - pad * 2;
      const h = w * (view.logicalHeight / view.logicalWidth);
      H = Math.round(h + pad * 2);
      stage.style.height = `${H}px`;
      area = { x: pad, y: pad, width: w, height: h };
    }
    if (W <= 0 || H <= 0) return;
    view.layout({ width: W, height: H }, area);
    const r = view.mapRect();
    Object.assign($('#battle-grid').style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` });
    positionFloats();
  }

  /**
   * Placera prognosen och ordermenyn så att ingen av dem skymmer striden,
   * varandra eller den vänstra HUD-kolumnen. Prognosen provas först på den
   * sida av kartan som ligger längst från striden, sedan på den andra.
   */
  function positionFloats() {
    if (!b || !view || !view.cssW) return;
    const box = $('#battle-actions');
    const fc = $('#forecast');
    if (!isWide()) {
      $('#battle-root').classList.remove('is-compact');
      box.classList.remove('is-over-hud');
      fc.style.width = '';
      box.style.width = '';
      const tipEl = $('#battle-tip');
      Object.assign(tipEl.style, { left: '', top: '', width: '' });
      const sheetH = box.hidden ? 0 : box.offsetHeight;
      // Tipset ovanför arket: fälls ihop om de tillsammans skulle täcka mer än 60 % av skärmen
      tipEl.removeAttribute('data-folded');
      if (!tipEl.hidden && !tip.open && sheetH + tipEl.offsetHeight > window.innerHeight * 0.6) tipEl.setAttribute('data-folded', '');
      $('#screen-battle').style.setProperty('--sheet-h', `${sheetH}px`);
      $('#screen-battle').style.setProperty('--tip-h', `${tipEl.hidden ? 0 : tipEl.offsetHeight + 8}px`);
      return;
    }
    const s = sel();
    const target = ui.target ? B.byBid(b, ui.target) : null;
    const map = view.mapRect();
    const W = view.cssW;
    const H = view.cssH;
    const minLeft = Math.min(300, Math.round(W * 0.3)) + 4;
    // Prognosen får aldrig bli bredare än ytan till höger om vänsterspalten
    fc.style.width = `${Math.min(560, W - minLeft - 8)}px`;

    // Ordermenyn placeras helst bredvid hjälten. Går det inte utan att den
    // krockar med prognosen eller striden (och alltid i låga eller smala fönster,
    // t.ex. mobil på tvären) läggs den i stället över vänsterspalten. Hjältens
    // värden står ändå i prognosen. Prognosen blir då tätare (is-compact).
    const compact = H < 600 || W < 960;
    $('#battle-root').classList.toggle('is-compact', compact);
    const menuWanted = !box.hidden && !box.classList.contains('is-docked') && !!s;
    const hits = (a, r) => a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top;
    const tileBox = (u) => {
      const r = view.tileRect(u.x, u.y);
      return { left: r.x, right: r.x + r.width, top: r.y - 14, bottom: r.y + r.height };
    };
    const fighters = [s, target].filter(Boolean).map(tileBox);

    const fcAt = (low) => {
      const w = fc.offsetWidth;
      const h = fc.offsetHeight;
      const top = low ? Math.max(8, map.y - 6) : Math.min(H - h - 8, map.y + map.height - h + 6);
      const left = Math.max(minLeft, Math.min(W - w - 8, map.x + (map.width - w) / 2));
      return { left, right: left + w, top, bottom: top + h, low };
    };

    const menuAt = (fcBox) => {
      const tr = view.tileRect(s.x, s.y);
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      const cy = tr.y + tr.height / 2 - h / 2;
      const rightPos = tr.x + tr.width + 14;
      const leftPos = tr.x - w - 14;
      const xs = target && target.x > s.x ? [leftPos, rightPos] : [rightPos, leftPos];
      if (fcBox) xs.push(fcBox.right + 10, fcBox.left - 10 - w);
      let fallback = null;
      for (const x of xs) {
        const left = Math.max(minLeft, Math.min(W - w - 8, x));
        let lo = 8;
        let hi = H - 8;
        if (fcBox && left < fcBox.right && left + w > fcBox.left) {
          if (fcBox.low) lo = fcBox.bottom + 8; else hi = fcBox.top - 8;
        }
        const top = Math.max(lo, Math.min(hi - h, cy));
        const r = { left, right: left + w, top, bottom: top + h };
        const fits = hi - lo >= h;
        const clear = !fighters.some((f) => hits(r, f));
        if (fits && clear) return { ...r, ok: true };
        if (fits && !fallback) fallback = { ...r, ok: false };
      }
      return fallback || { left: Math.max(minLeft, Math.min(W - w - 8, xs[0])), top: Math.max(8, Math.min(H - h - 8, cy)), ok: false };
    };

    const place = (overHud) => {
      const onHud = overHud && menuWanted;
      box.classList.toggle('is-over-hud', onHud);
      box.style.width = onHud ? `${minLeft - 10}px` : '';
      const menuOn = menuWanted && !onHud;
      let fcBox = null;
      let menu = onHud ? { left: 6, top: 6, ok: true } : null;
      if (!fc.hidden) {
        const prefLow = Math.max(s?.y ?? 0, target?.y ?? 0) >= b.h * 0.6;
        const tries = [fcAt(prefLow), fcAt(!prefLow)];
        let best = null;
        for (const f of tries) {
          const fcClear = !fighters.some((x) => hits(f, x));
          const m = menuOn ? menuAt(f) : null;
          const score = (fcClear ? 2 : 0) + (!m || m.ok ? 1 : 0);
          if (!best || score > best.score) best = { f, m, score };
          if (score === 3) break;
        }
        fcBox = best.f;
        if (menuOn) menu = best.m;
      } else if (menuOn) {
        menu = menuAt(null);
      }
      return { fcBox, menu };
    };

    let res = place(compact);
    if (!compact && res.menu && !res.menu.ok) res = place(true);
    if (res.fcBox) {
      fc.style.left = `${res.fcBox.left}px`;
      fc.style.top = `${res.fcBox.top}px`;
    }
    if (res.menu) {
      box.style.left = `${res.menu.left}px`;
      box.style.top = `${Math.max(6, res.menu.top)}px`;
    }
    placeTip({ W, H, minLeft, hits, fighters });
  }

  /**
   * Tipsrutan läggs i ett hörn av kartans yta (höger om vänsterspalten, ovanför
   * knappraden) där den inte skymmer prognosen, ordermenyn eller striden. Går
   * inget hörn helt fritt fälls rutan ihop till en rad ("Visa tipset"), så att den
   * aldrig skymmer prognosen eller menyn. Har spelaren fällt ut den själv får den
   * ligga över dem.
   */
  function placeTip({ W, H, minLeft, hits, fighters }) {
    const el = $('#battle-tip');
    if (el.hidden) return;
    el.removeAttribute('data-folded');
    const bar = $('.battle__bar');
    const bottom = H - (bar.offsetHeight || 0) - 16;
    const rect = (el2) => (el2.hidden ? null : { left: el2.offsetLeft, right: el2.offsetLeft + el2.offsetWidth, top: el2.offsetTop, bottom: el2.offsetTop + el2.offsetHeight });
    const panels = [rect($('#forecast')), rect($('#battle-actions'))].filter(Boolean);
    const s = sel();
    const units = [...fighters, ...(s ? [view.tileRect(s.x, s.y)].map((r) => ({ left: r.x, right: r.x + r.width, top: r.y - 14, bottom: r.y + r.height })) : [])];
    const spotsFor = (w, h) => {
      const list = [];
      for (const top of [8, Math.max(8, bottom - h)]) for (const left of [W - w - 12, minLeft + 6]) list.push({ left, top, right: left + w, bottom: top + h });
      return list;
    };
    const clearOf = (r) => !panels.some((p) => hits(r, p));
    const find = (list) => list.find((r) => clearOf(r) && !units.some((u) => hits(r, u))) || list.find(clearOf);
    el.style.width = `${Math.max(200, Math.min(340, W - minLeft - 16))}px`;
    let spots = spotsFor(el.offsetWidth, el.offsetHeight);
    let pick = find(spots);
    if (!pick && !tip.open) {
      el.setAttribute('data-folded', '');
      spots = spotsFor(el.offsetWidth, el.offsetHeight);
      pick = find(spots);
    }
    pick = pick || spots[0];
    el.style.left = `${pick.left}px`;
    el.style.top = `${pick.top}px`;
  }

  const cellAt = (x, y) => cells[y * b.w + x];

  /**
   * Rutans namn. Öppen mark (gräs, och kistans ruta) heter efter stridens miljö:
   * sand i öknen, snö, träskmark, aska och stengolv (terrainBiome.<miljö> i locales).
   */
  function terrainName(id) {
    if ((id === 'grass' || id === 'chest') && b.biome && tRaw(`terrainBiome.${b.biome}`) != null) return t(`terrainBiome.${b.biome}`);
    return t(`terrain.${id}`);
  }

  function terrainLine(x, y) {
    const id = B.tileId(b, x, y);
    const ter = D.TERRAIN[id];
    const parts = [terrainName(id)];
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
    if (bu.kind === 'hero' && !bu.dropped && !bu.u.equipment.weapon) parts.push(t('battle.status.unarmed'));
    if (bu.loot) parts.push(t('battle.status.loot'));
    parts.push(...buffTexts(bu));
    if (bu.side === b.phase && bu.acted && bu.side === 'player') parts.push(t('battle.status.done'));
    return parts.join(', ');
  }

  /*
   * Det mesta på skärmen beror inte på var markören står. Signaturerna nedan säger
   * när rutornas etiketter, turordningen och kortets porträtt behöver göras om, så
   * att en musrörelse över kartan inte bygger om allt (det gav hack på långsamma datorer).
   */
  let cellsKey = null;
  let cellsThreatIdx = -1;
  let turnOrderKey = null;
  let cardFaceKey = null;
  const unitSig = (u) => [u.bid, u.alive, u.x, u.y, u.u.hp, u.u.level, u.acted ? 1 : 0, u.stun ? 1 : 0, u.dropped ? 1 : 0, u.loot ? 1 : 0,
    u.fate ?? '', u.u.equipment.weapon ? 1 : 0, JSON.stringify(u.buffs || {}), u.poison ? `${u.poison.damage}/${u.poison.turns}` : ''].join(':');
  const setSig = (set) => (set ? [...set].join(',') : '');

  function updateCells(over) {
    const focusIdx = ui.cursor.y * b.w + ui.cursor.x;
    const key = [FOE.i18n.getLanguage(), b.turn, b.phase, b.weather, ui.mode, ui.sel, b.units.map(unitSig).join(';'),
      Object.entries(b.fx).map(([i, f]) => `${i}${f.type}`).join(','), Object.entries(b.chests).map(([k, c]) => `${k}${c.opened ? 1 : 0}`).join(','),
      setSig(over.starts), setSig(over.move), setSig(over.targets), setSig(over.attack), setSig(over.heal), setSig(over.danger)].join('|');
    const full = key !== cellsKey;
    cellsKey = key;
    // bara markören flyttad: etiketterna är desamma utom hottexten på förra och nya rutan
    const threatIdx = ui.threat ? ui.threat.idx : -1;
    const redo = full ? null : new Set([cellsThreatIdx, threatIdx]);
    cellsThreatIdx = threatIdx;
    const reach = ui.mode === 'move' && sel() ? reachInfo(sel()) : null;
    cells.forEach((cell, i) => {
      const tab = i === focusIdx ? 0 : -1;
      if (cell.tabIndex !== tab) cell.tabIndex = tab;
      if (redo && !redo.has(i)) return;
      const x = i % b.w;
      const y = Math.floor(i / b.w);
      const bu = B.unitAt(b, x, y);
      const parts = [coord(x, y)];
      if (bu) parts.push(unitLine(bu));
      parts.push(terrainLine(x, y));
      if (over.starts?.has(i)) parts.push(t('battle.cell.start'));
      if (over.move?.has(i)) parts.push(t('battle.cell.move'));
      if (reach && bu && reach.attackable.has(bu.bid)) parts.push(t('battle.hud.cellAttackable'));
      if (reach && over.move?.has(i)) {
        const list = reach.targetsFrom.get(i) || [];
        if (list.length) parts.push(t('battle.hud.cellTargets', { list: list.map((bid) => unitName(B.byBid(b, bid))).join(', ') }));
      }
      if (over.targets?.has(i)) parts.push(t('battle.cell.target'));
      else if (over.attack?.has(i)) parts.push(t('battle.cell.attack'));
      if (over.heal?.has(i)) parts.push(t('battle.cell.heal'));
      if (over.danger?.has(i)) parts.push(t('battle.cell.danger'));
      if (ui.threat?.idx === i) parts.push(threatText());
      cell.setAttribute('aria-label', parts.join('. '));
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
      for (const i of B.tilesInRange(b, p.x, p.y, r, B.sizeOf(bu))) if (!stopSet.has(i)) out.add(i);
    }
    return out;
  }

  /** Stavens sort för en hjälte (B.staffKind): heal, cure (Restore), rescue eller warp. */
  const staffKindOf = (s) => B.staffKind(B.weaponOf(s));
  /** Knappens namn: Läk, Bota, Rädda eller Förflytta. */
  const staffCmdKey = (s) => { const k = staffKindOf(s); return k && k !== 'heal' ? `battle.cmd.staff.${k}` : 'battle.cmd.heal'; };

  /** Ikon över mål: svärd (närstrid), båge, magi, läkning eller knuten näve (bara händerna). */
  function badgeKind(bu) {
    const w = B.weaponOf(bu);
    if (!w) return 'sword';
    if (w.type === 'unarmed') return 'fist';
    if (w.type === 'bow') return 'bow';
    if (D.MAGIC_TYPES.includes(w.type)) return 'magic';
    if (w.type === 'staff') return 'heal';
    return 'sword';
  }

  /**
   * Räckvidd för vald enhet (cache i ui.reach): rutor den kan gå till, och för varje
   * ruta vilka fiender den når att anfalla och vilka vänner den kan hela därifrån.
   */
  function reachInfo(s) {
    if (!ui.reach) ui.reach = B.reachable(b, s);
    const reach = ui.reach;
    if (!reach.targetsFrom) {
      reach.targetsFrom = new Map();
      reach.healFrom = new Map();
      reach.attackable = new Set();
      reach.healable = new Set();
      const r = B.attackRange(b, s);
      const sr = B.staffRange(b, s);
      const foes = B.units(b).filter((u) => B.isFoe(u, s));
      for (const i of reach.stops) {
        const p = B.at(s, B.posOf(b, i));
        const atk = r ? foes.filter((f) => B.inRange(r, B.dist(p, f))).map((f) => f.bid) : [];
        // stavens mål från rutan: sårade (läkning), förgiftade/bedövade (Restore), Rescue/Warp
        const heal = sr ? B.healTargets(b, s, p).map((f) => f.bid) : [];
        reach.targetsFrom.set(i, atk);
        reach.healFrom.set(i, heal);
        atk.forEach((bid) => reach.attackable.add(bid));
        heal.forEach((bid) => reach.healable.add(bid));
      }
    }
    return reach;
  }

  /** Närmaste ruta varifrån s når foe. Lika långt: helst där fienden inte kan slå tillbaka, sedan bäst terräng. */
  function bestAttackSpot(s, foe, reach) {
    const r = B.attackRange(b, s);
    if (!r) return null;
    const fr = B.attackRange(b, foe);
    const here = B.idxOf(b, s.x, s.y);
    let best = null;
    for (const i of reach.stops) {
      const p = B.at(s, B.posOf(b, i));
      const d = B.dist(p, foe);
      if (!B.inRange(r, d)) continue;
      const cost = i === here ? -1 : reach.nodes.get(i).cost;
      const safe = fr && B.inRange(fr, d) ? 0 : 1;
      const avoid = B.terrainBonus(b, s, p).avoid;
      const score = -cost * 1000 + safe * 100 + avoid;
      if (!best || score > best.score) best = { score, i, p };
    }
    return best;
  }

  /*
   * Hotförhandsvisning: innan en handling bekräftas visas vilka fiender som kan slå
   * till mot rutan hjälten står på eller ska gå till, och deras hotområde. Kartan
   * räknas en gång per läge (fienderna står still under spelarens drag).
   */
  let threatCache = null;
  function threatsAt(s, idx) {
    const key = `${b.turn}|${b.phase}|${b.units.map((u) => (u.alive ? `${u.bid}:${u.x},${u.y}` : '')).join(';')}`;
    if (threatCache?.key !== key) threatCache = { key, map: B.threatMap(b), zones: new Map() };
    const bids = (threatCache.map.get(idx) || []).filter((bid) => bid !== s.bid);
    return bids;
  }
  function threatZoneOf(bids) {
    const out = new Set();
    for (const bid of bids) {
      let z = threatCache.zones.get(bid);
      if (!z) { z = B.threatOf(b, B.byBid(b, bid)); threatCache.zones.set(bid, z); }
      for (const i of z) out.add(i);
    }
    return out;
  }
  /** Lägg in hotet mot rutan idx i overlays (o.threats = fienderna, o.threatZone = deras område). */
  function addThreat(o, s, idx) {
    const bids = threatsAt(s, idx);
    ui.threat = { idx, bids };
    if (!bids.length) return;
    o.threats = new Set(bids);
    o.threatCells = new Set(bids.flatMap((bid) => B.cellsOf(b, B.byBid(b, bid))));
    if (!o.danger) o.threatZone = threatZoneOf(bids);
  }
  /** Texten om hotet mot rutan: "2 fiender kan nå hit: Bandit, Varn" eller "Ingen fiende når hit". */
  function threatText() {
    const th = ui.threat;
    if (!th) return '';
    if (!th.bids.length) return t('battle.threat.none');
    return t('battle.threat.some', { count: th.bids.length, list: th.bids.map((bid) => unitName(B.byBid(b, bid))).join(', ') });
  }

  /** Danger Zone: samma så länge fienderna står still (räknas inte om för varje musrörelse). */
  let dangerCache = null;
  function dangerCached() {
    const key = `${b.turn}|${b.phase}|${b.timeOfDay}|${b.weather}|${b.units.map(unitSig).join(';')}`;
    if (dangerCache?.key !== key) dangerCache = { key, set: B.dangerZone(b) };
    return dangerCache.set;
  }

  function overlays() {
    const o = { cursor: ui.mode === 'busy' || ui.mode === 'over' ? null : ui.cursor, selected: ui.sel, badges: new Map() };
    ui.threat = null;
    if (ui.danger) o.danger = dangerCached();
    const reminded = remindUnits();
    if (reminded.length) o.remind = new Set(reminded.flatMap((u) => B.cellsOf(b, u)));
    if (b.phase === 'prep') o.starts = idxSet(B.startTiles(b).map((p) => B.idxOf(b, p.x, p.y)));
    const s = sel();
    if (ui.mode === 'move' && s) {
      const reach = reachInfo(s);
      o.move = idxSet(reach.stops);
      const fr = fringe(s, reach.stops);
      if (B.staffRange(b, s) && !B.attackRange(b, s)) o.heal = fr;
      else o.attack = fr;
      const kind = badgeKind(s);
      const here = B.idxOf(b, s.x, s.y);
      const ci = B.idxOf(b, ui.cursor.x, ui.cursor.y);
      const onStop = reach.stops.includes(ci);
      const focusAtk = onStop ? reach.targetsFrom.get(ci) : [];
      const focusHeal = onStop ? reach.healFrom.get(ci) : [];
      for (const bid of reach.attackable) o.badges.set(bid, { kind, focus: focusAtk.includes(bid) });
      for (const bid of reach.healable) o.badges.set(bid, { kind: 'heal', focus: focusHeal.includes(bid) });
      if (onStop && b.phase === 'player') addThreat(o, s, ci);
      if (onStop && ci !== here) {
        o.path = B.pathTo(b, reach.nodes, ci);
        o.ghost = { bid: s.bid, x: ui.cursor.x, y: ui.cursor.y };
        const r = B.attackRange(b, s) || B.staffRange(b, s);
        if (r) o.previewRange = idxSet(B.tilesInRange(b, ui.cursor.x, ui.cursor.y, r));
      }
      // Pekar man på en fiende som går att nå: visa vart hjälten går och pilen mot målet
      const hover = B.unitAt(b, ui.cursor.x, ui.cursor.y);
      if (hover && reach.attackable.has(hover.bid)) {
        const spot = bestAttackSpot(s, hover, reach);
        if (spot) {
          o.badges.set(hover.bid, { kind, focus: true });
          if (b.phase === 'player') addThreat(o, s, spot.i);
          if (spot.i !== here) {
            o.path = B.pathTo(b, reach.nodes, spot.i);
            o.ghost = { bid: s.bid, x: spot.p.x, y: spot.p.y };
          }
          o.arrow = { from: spot.p, to: hover };
        }
      }
    }
    // efter förflyttningen, innan handlingen bekräftas: hotet mot rutan hjälten står på
    if ((ui.mode === 'command' || ui.mode === 'target' || ui.mode === 'heal') && s && b.phase === 'player') addThreat(o, s, B.idxOf(b, s.x, s.y));
    if (ui.mode === 'command' && s) {
      for (const u of B.attackTargets(b, s)) o.badges.set(u.bid, { kind: badgeKind(s), focus: false });
      for (const u of B.healTargets(b, s)) o.badges.set(u.bid, { kind: 'heal', focus: false });
    }
    if (ui.inspect && ui.mode === 'idle') {
      const e = B.byBid(b, ui.inspect);
      if (e && e.alive) {
        const stays = e.ai === 'boss' || (e.ai === 'guard' && (!e.wake || b.turn < e.wake));
        const stops = stays ? [B.idxOf(b, e.x, e.y)] : B.reachable(b, e).stops;
        // stora enheter (2x2) står på flera rutor från varje stoppläge
        const cells = stops.flatMap((i) => B.cellsOf(b, e, B.posOf(b, i)));
        o.move = idxSet(cells);
        o.attack = fringe(e, stops);
        for (const i of cells) o.attack.delete(i);
      }
    }
    if ((ui.mode === 'target' || ui.mode === 'heal') && s) {
      const heal = ui.mode === 'heal';
      const r = heal ? B.staffRange(b, s) : B.attackRange(b, s);
      const tiles = idxSet(B.tilesInRange(b, s.x, s.y, r, B.sizeOf(s)));
      if (heal) o.heal = tiles; else o.attack = tiles;
      const list = heal ? B.healTargets(b, s) : B.attackTargets(b, s);
      o.targets = idxSet(list.flatMap((u) => B.cellsOf(b, u)));
      const kind = heal ? 'heal' : badgeKind(s);
      for (const u of list) o.badges.set(u.bid, { kind, focus: u.bid === ui.target });
      const tg = ui.target ? B.byBid(b, ui.target) : null;
      if (tg && !heal) o.arrow = { from: { x: s.x, y: s.y }, to: { x: tg.x, y: tg.y } };
    }
    // Warp: rutorna kamraten kan flyttas till
    if (ui.mode === 'warp' && s && ui.warpTarget != null) {
      const tg = B.byBid(b, ui.warpTarget);
      if (tg) {
        o.move = idxSet(B.warpTiles(b, s, tg).map((p) => B.idxOf(b, p.x, p.y)));
        o.targets = idxSet(B.cellsOf(b, tg));
        o.badges.set(tg.bid, { kind: 'heal', focus: true });
      }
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
    renderHint();
    renderTerrain();
    renderUnitCard();
    renderTurnOrder();
    renderActions();
    renderForecast();
    updateTips();
    updateCells(o);
    $('#btn-danger').setAttribute('aria-pressed', String(ui.danger));
    const playerTurn = b.phase === 'player' && !busy && ui.mode !== 'over';
    for (const id of ['#btn-end-turn', '#btn-next-unit']) {
      if (playerTurn) $(id).removeAttribute('aria-disabled');
      else $(id).setAttribute('aria-disabled', 'true');
    }
    positionFloats();
  }

  function renderHeader() {
    const def = B.defOf(b);
    $('#battle-root').dataset.phase = b.phase;
    $('#battle-phase').textContent = t(`battle.phases.${b.phase}`);
    $('#battle-turn').textContent = b.phase === 'prep' ? '' : t('battle.turn', { turn: b.turn });
    $('#battle-name').textContent = t(`story.battles.${b.id}.name`, def.nameParams || {});
    $('#battle-objective').textContent = t(`battle.objective.${def.objective.type}`, {
      boss: unitName(b.units.find((u) => u.boss) || { kind: 'enemy', ref: 'varn' }),
      turns: def.objective.turns || 0, left: Math.max(1, (def.objective.turns || 0) - b.turn + 1),
      name: unitName(b.units.find((u) => u.escort) || { kind: 'enemy', ref: 'merchant' }),
    })
      + ((def.protect || []).filter((r) => r !== 'aldric').length ? ` ${t('battle.objective.protect', { names: def.protect.filter((r) => r !== 'aldric').map((r) => D.ROSTER_BY_ID[r].name).join(', ') })}` : '');
    $('#battle-clock').textContent = `${t(`times.${b.timeOfDay}`)} · ${t(`weather.${b.weather}`)}`;
    const fx = [];
    const tk = `battle.hud.time.${b.timeOfDay}`;
    if (tRaw(tk)) fx.push(t(tk));
    const wk = `battle.hud.weather.${b.weather}`;
    if (tRaw(wk)) fx.push(t(wk));
    $('#battle-weather').textContent = fx.join(' ');
  }

  /** Kort instruktion under fasbanderollen: vad man kan göra just nu. */
  function renderHint() {
    let key = '';
    let params = {};
    switch (ui.mode) {
      case 'prep': key = ui.prepPick ? 'battle.prep.pickTile' : 'battle.prep.swapHint'; params = { name: ui.prepPick ? unitName(B.byBid(b, ui.prepPick)) : '' }; break;
      case 'idle': key = b.phase === 'player' ? 'battle.hint.idle' : ''; break;
      case 'move': key = 'battle.hint.move'; break;
      case 'command': key = 'battle.hud.waitHint'; break;
      case 'target': key = 'battle.hint.target'; break;
      case 'heal': { const k = staffKindOf(sel()) || 'heal'; key = k === 'heal' ? 'battle.hint.heal' : `battle.hint.staff.${k}`; params = { n: sel() ? B.warpReach(sel()) : '' }; break; }
      case 'warp': key = 'battle.hint.warpTile'; params = { n: sel() ? B.warpReach(sel()) : '' }; break;
      default:
    }
    const threat = threatText();
    $('#battle-hint').textContent = [key ? t(key, params) : '', threat].filter(Boolean).join(' · ');
    $('#battle-hint').dataset.threat = ui.threat ? String(ui.threat.bids.length) : '';
  }

  function renderTerrain() {
    const { x, y } = ui.cursor;
    view.drawTileThumb($('#terrain-thumb'), x, y);
    const id = B.tileId(b, x, y);
    const ter = D.TERRAIN[id];
    $('#terrain-name').textContent = `${terrainName(id)} · ${coord(x, y)}`;
    const lines = [];
    if (ter.def || ter.avoid) lines.push(`${t('stats.def')} +${ter.def} · ${t('stats.avoid')} +${ter.avoid} %`);
    if (ter.heal) lines.push(t('battle.terrainHeal', { value: ter.heal }));
    if (!Number.isFinite(ter.cost.infantry)) lines.push(t('battle.impassable'));
    const fx = B.fxAt(b, x, y);
    if (fx) lines.push(`${t(`tileFx.${fx.type}`)} (${t('battle.turnsLeft', { turns: fx.turns })})`);
    if (B.chestAt(b, x, y)) lines.push(t('battle.chest'));
    if (!lines.length) lines.push(t('battle.noBonus'));
    $('#terrain-stats').textContent = lines.join(' · ');
    // hotet mot rutan som visas (förhandsvisningen innan handlingen bekräftas)
    const th = $('#terrain-threat');
    const here = ui.threat && ui.threat.idx === B.idxOf(b, x, y);
    th.hidden = !here;
    th.textContent = here ? threatText() : '';
    th.dataset.level = here && ui.threat.bids.length ? 'hot' : 'safe';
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
    const faceKey = `${bu.bid}|${bu.art || ''}|${FOE.assets ? FOE.assets.version : 0}`;
    if (faceKey !== cardFaceKey) {
      cardFaceKey = faceKey;
      drawFace($('#bu-face'), bu);
    }
    $('#bu-name').textContent = unitName(bu);
    $('#bu-class').textContent = `${className(bu)} · ${t('battle.lv', { level: bu.u.level })} · ${t(`elements.${bu.element}`)}`;
    const max = B.maxHp(bu);
    $('#bu-hp-label').textContent = t('battle.hpOf', { hp: bu.u.hp, max });
    $('#bu-hp-fill').style.width = `${Math.round((bu.u.hp / max) * 100)}%`;
    const meter = $('#bu-hp');
    meter.setAttribute('aria-valuemax', String(max));
    meter.setAttribute('aria-valuenow', String(bu.u.hp));
    const d = B.derivedOf(bu);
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
    if (bu.kind === 'hero') status.push(t('battle.fateLeft', { count: B.fatePool(b, bu) }));
    if (bu.stun) status.push(t('battle.status.stunned'));
    if (bu.dropped) status.push(t('battle.status.dropped'));
    if (bu.kind === 'hero' && !bu.dropped && !bu.u.equipment.weapon) status.push(t('battle.status.unarmed'));
    if (bu.loot) status.push(t('battle.status.loot'));
    if (bu.side === 'enemy') status.push(t(`battle.ai.${AI.modeOf(b, bu)}`));
    if (bu.side === 'captive') status.push(t('battle.status.captive'));
    if (bu.poison) status.push(t('battle.status.poisoned', { dmg: bu.poison.damage, turns: bu.poison.turns }));
    status.push(...buffTexts(bu));
    // monstrens och bossarnas förmågor (steg 8): bruten regeneration och runsköld syns som brutna
    for (const k of Object.keys(bu.ab || {})) {
      const off = (k === 'regen' && bu.regenOff) || (k === 'runeShield' && bu.shieldOff);
      status.push(t(`battle.ability.${k}${off ? 'Off' : ''}`, abilityParams(bu.ab[k])));
    }
    $('#bu-status').textContent = status.join(' · ');
  }

  /** Dryckernas och oljans bonusar: "+3 DEF", "+10 Avoid" … (B.buffList). */
  const buffTexts = (bu) => B.buffList(bu).map((x) => t(`battle.buff.${x.key}`, { n: x.n, turns: x.turns ?? '' }));

  /** Värdena i en förmågas text (procent, försvar, tur …). */
  function abilityParams(a) {
    if (!a || typeof a !== 'object') return {};
    return { pct: a.pct ?? '', def: a.def ?? '', every: a.every ?? '', count: a.count ?? '', length: a.length ?? '', elements: Array.isArray(a) ? a.map((e) => t(`elements.${e}`)).join(', ') : '' };
  }

  /** Hjältar som påminnelsen vid Avsluta turen gäller: bara samma tur, och bara de som ännu inte agerat. */
  function remindUnits() {
    if (!ui.remind || ui.remind.turn !== b.turn || b.phase !== 'player') return [];
    return ui.remind.bids.map((bid) => B.byBid(b, bid)).filter((u) => u && u.alive !== false && !u.acted && u.x >= 0);
  }

  function renderTurnOrder() {
    const list = $('#turn-order');
    const side = b.phase === 'enemy' || b.phase === 'ally' ? b.phase : 'player';
    const units = B.units(b).filter((u) => u.side === side);
    const reminded = remindUnits();
    const key = [FOE.i18n.getLanguage(), b.phase, side, ui.sel, reminded.map((u) => u.bid).join(','), FOE.assets ? FOE.assets.version : 0, units.map(unitSig).join(';')].join('|');
    if (key === turnOrderKey && list.childElementCount) return;
    turnOrderKey = key;
    list.textContent = '';
    $('#turn-order-label').textContent = t(`battle.turnOrder.${side}`);
    for (const u of units) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'turn-order__btn';
      btn.dataset.bid = u.bid;
      if (u.acted && b.phase !== 'prep') btn.classList.add('is-done');
      if (reminded.includes(u)) btn.classList.add('is-remind');
      if (u.bid === ui.sel) btn.setAttribute('aria-current', 'true');
      const cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      drawFace(cv, u);
      const name = document.createElement('span');
      name.textContent = unitName(u);
      btn.append(cv, name);
      // Ödets Tärning per hjälte: ◆ kvar (med antal om fler än en), ◇ använd
      if (u.side === 'player' && u.kind === 'hero') {
        const pip = document.createElement('span');
        pip.className = 'turn-order__fate';
        pip.dataset.used = String(!(u.fate > 0));
        pip.setAttribute('aria-hidden', 'true');
        pip.textContent = u.fate > 1 ? `◆${u.fate}` : u.fate > 0 ? '◆' : '◇';
        btn.appendChild(pip);
      }
      btn.setAttribute('aria-label', u.side === 'player' && u.kind === 'hero'
        ? `${unitLine(u)}. ${u.fate > 0 ? t('battle.fateReady', { count: u.fate }) : t('battle.fateUsed')}`
        : unitLine(u));
      li.appendChild(btn);
      list.appendChild(li);
    }
  }

  const CMD_ICON = { attack: '⚔\uFE0E', heal: '✚', item: '◆', trade: '⇄', chest: '▣', wait: '◷', undo: '↶', stay: '●', back: '↩' };
  /** Knuten näve (currentColor) för Anfall när hjälten slåss med bara händerna: knogar, skåror, tumme och ärmkant. */
  const FIST_ICON = { svg: '<svg viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" focusable="false" fill="currentColor" fill-rule="evenodd">'
    + '<path d="M1.2 4A1.7 1.7 0 0 1 4.6 4A1.7 1.7 0 0 1 8 4A1.7 1.7 0 0 1 11.4 4A1.6 1.6 0 0 1 14.6 4V10.4Q14.6 12.6 12.4 12.8V15.2H4.6V12.8Q1.2 12.6 1.2 10Z'
    + 'M4.25 4.7H4.95V7.1H4.25ZM7.65 4.7H8.35V7.1H7.65ZM11.05 4.7H11.75V7.1H11.05Z'
    + 'M2.2 7.9H10.9V10.5H10.1V8.7H2.2Z'
    + 'M5.4 13.4H11.6V14H5.4Z"/></svg>' };
  /** Anfallets ikon: svärden, eller näven när hjälten saknar vapen. */
  const attackIcon = (s) => (badgeKind(s) === 'fist' ? FIST_ICON : CMD_ICON.attack);

  function actionButton(label, onClick, { kbd, primary, disabled, danger, icon, key, id } = {}) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cmd-btn${primary ? ' cmd-btn--primary' : ''}${danger ? ' cmd-btn--danger' : ''}`;
    if (key) btn.dataset.key = key;
    if (id) btn.id = id;
    if (icon) {
      const i = document.createElement('span');
      i.className = 'cmd-btn__icon';
      i.setAttribute('aria-hidden', 'true');
      if (icon.svg) i.innerHTML = icon.svg; // fast sträng i koden, ingen data från spelaren
      else i.textContent = icon;
      btn.appendChild(i);
    }
    const l = document.createElement('span');
    l.className = 'cmd-btn__label';
    l.textContent = label;
    btn.appendChild(l);
    if (kbd) {
      const k = document.createElement('kbd');
      k.className = 'kbd-hint';
      k.textContent = kbd;
      btn.appendChild(k);
    }
    if (disabled) btn.setAttribute('aria-disabled', 'true');
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-disabled') === 'true') { audio.play('cancel'); return; }
      onClick();
    });
    return btn;
  }

  /** Kommandon efter förflyttning. Finns inget att anfalla eller hela står Vänta först. */
  function commandsFor(bu) {
    const list = [];
    if (B.attackTargets(b, bu).length) list.push('attack');
    if (B.healTargets(b, bu).length) list.push('heal');
    if (!list.length) list.push('wait');
    if (B.usableItems(bu).some((i) => i.usable)) list.push('item');
    if (B.tradePartners(b, bu).length) list.push('trade');
    if (B.chestAt(b, bu.x, bu.y)) list.push('chest');
    if (!list.includes('wait')) list.push('wait');
    return list;
  }

  const choiceName = (s, id) => (id === 'element' ? t(`battle.strike.${s.element}`) : t(`battle.choice.${id}`));

  function renderActions() {
    const box = $('#battle-actions');
    const head = $('#battle-actions-title');
    const body = $('#battle-actions-body');
    const focusKey = box.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    body.textContent = '';
    box.classList.remove('is-docked');
    const s = sel();
    // hotet mot rutan hjälten står på, innan handlingen bekräftas
    const threatHint = () => {
      if (!ui.threat) return;
      const p = document.createElement('p');
      p.className = 'threat-line';
      p.dataset.level = ui.threat.bids.length ? 'hot' : 'safe';
      p.textContent = threatText();
      body.appendChild(p);
    };
    const hint = (text) => {
      const p = document.createElement('p');
      p.className = 'battle-actions__hint';
      p.textContent = text;
      body.appendChild(p);
    };
    const group = (label) => {
      const g = document.createElement('div');
      g.className = 'cmd-list';
      g.setAttribute('role', 'group');
      if (label) g.setAttribute('aria-label', label);
      body.appendChild(g);
      return g;
    };
    let show = true;
    switch (ui.mode) {
      case 'prep':
        box.classList.add('is-docked');
        renderPrep(head, body);
        break;
      case 'command': {
        head.textContent = unitName(s);
        const cmds = commandsFor(s);
        const g = group(t('battle.actions.commands'));
        cmds.forEach((c, i) => {
          g.appendChild(actionButton(t(c === 'heal' ? staffCmdKey(s) : `battle.cmd.${c}`), () => runCommand(c), { primary: i === 0, icon: c === 'attack' ? attackIcon(s) : CMD_ICON[c], key: c }));
        });
        if (!s.traded) g.appendChild(actionButton(t('battle.cmd.undo'), cancel, { kbd: 'Esc', icon: CMD_ICON.undo, danger: true, key: 'undo' }));
        if (!cmds.includes('attack') && B.attackRange(b, s)) hint(t('battle.hud.noTargets'));
        threatHint();
        hint(t('battle.hud.waitHint'));
        break;
      }
      case 'target':
        renderAttackMenu(head, body, s);
        break;
      case 'heal': {
        const kind = staffKindOf(s) || 'heal';
        head.textContent = t(kind === 'heal' ? 'battle.actions.chooseHeal' : `battle.actions.chooseStaff.${kind}`);
        hint(t(kind === 'heal' ? 'battle.hint.heal' : `battle.hint.staff.${kind}`, { n: B.warpReach(s) }));
        threatHint();
        const g = group();
        if (ui.target) g.appendChild(actionButton(t(kind === 'heal' ? 'battle.cmd.confirmHeal' : `battle.cmd.confirmStaff.${kind}`), confirmHeal, { kbd: 'Enter', primary: true, icon: CMD_ICON.heal, key: 'confirmHeal' }));
        g.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc', icon: CMD_ICON.back, key: 'back' }));
        break;
      }
      case 'warp': {
        const tg = B.byBid(b, ui.warpTarget);
        head.textContent = t('battle.actions.chooseWarpTile', { name: tg ? unitName(tg) : '' });
        hint(t('battle.hint.warpTile', { n: B.warpReach(s) }));
        const g = group();
        g.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc', icon: CMD_ICON.back, key: 'back' }));
        break;
      }
      case 'items': {
        head.textContent = t('battle.cmd.item');
        const g = group();
        for (const e of B.usableItems(s)) {
          const qty = e.item.qty > 1 ? ` ×${e.item.qty}` : '';
          g.appendChild(actionButton(`${itemName(e.item.id)}${qty}`, () => useItem(e.index), { disabled: !e.ok, icon: CMD_ICON.item, key: `item${e.index}` }));
        }
        g.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc', icon: CMD_ICON.back, key: 'back' }));
        break;
      }
      case 'trade':
        renderTrade(head, body, s);
        break;
      default:
        show = false;
    }
    box.hidden = !show;
    if (focusKey) body.querySelector(`[data-key="${focusKey}"]`)?.focus();
  }

  /** "Välj attack" bredvid hjälten (konceptbild 8): attackval, Ödets Tärning och Anfall. */
  function renderAttackMenu(head, body, s) {
    const target = ui.target ? B.byBid(b, ui.target) : null;
    head.textContent = t('battle.fc.chooseAttack');
    if (!target) {
      const p = document.createElement('p');
      p.className = 'battle-actions__hint';
      p.textContent = t('battle.hint.target');
      body.appendChild(p);
      body.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc', icon: CMD_ICON.back, key: 'back' }));
      return;
    }
    const choices = document.createElement('div');
    choices.className = 'attack-choices';
    choices.id = 'fc-choices';
    choices.setAttribute('role', 'radiogroup');
    choices.setAttribute('aria-label', t('battle.fc.chooseAttack'));
    B.attackChoices(b, s, target).forEach((c, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'attack-choice';
      btn.dataset.key = `choice-${c.id}`;
      btn.dataset.choice = c.id;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(ui.choice === c.id));
      btn.tabIndex = ui.choice === c.id ? 0 : -1;
      if (!c.ok) btn.setAttribute('aria-disabled', 'true');
      const preview = B.forecast(b, s, target, { choice: c.id }).attacker;
      const num = document.createElement('span');
      num.className = 'attack-choice__num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = String(i + 1);
      const title = document.createElement('span');
      title.className = 'attack-choice__title';
      title.textContent = choiceName(s, c.id);
      const tag = document.createElement('span');
      tag.className = 'attack-choice__tag';
      tag.setAttribute('aria-hidden', 'true');
      tag.textContent = t('battle.hud.selected');
      const desc = document.createElement('span');
      desc.className = 'attack-choice__desc';
      desc.textContent = c.ok
        ? t(`battle.choiceDesc.${c.id}`, { dmg: preview.dmg, hit: preview.hit, element: t(`elements.${s.element}`) })
        : t(`battle.choiceBlocked.${c.reason}`);
      btn.append(num, title, tag, desc);
      btn.addEventListener('click', () => chooseAttack(c.id));
      choices.appendChild(btn);
    });
    body.appendChild(choices);

    // Ödets Tärning som en tydlig av/på-knapp
    const fateCost = 1 + (ui.choice === 'element' ? 1 : 0);
    const canFate = B.fatePool(b, s) >= fateCost;
    if (!canFate && ui.fate) ui.fate = false;
    const fate = document.createElement('button');
    fate.type = 'button';
    fate.className = 'fate-toggle';
    fate.id = 'fc-fate';
    fate.dataset.key = 'fate';
    fate.setAttribute('aria-pressed', String(ui.fate));
    if (!canFate) fate.setAttribute('aria-disabled', 'true');
    fate.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path d="M8 1l6 4v6l-6 4-6-4V5z" fill="#c98a3e"/><path d="M8 4l4 7H4z" fill="#ecbf72"/></svg>';
    const strong = document.createElement('strong');
    strong.className = 'fate-toggle__title';
    strong.textContent = t('battle.fc.fate', { count: B.fatePool(b, s) });
    const small = document.createElement('small');
    small.className = 'fate-toggle__desc';
    const min = B.fateCritMin(b, s);
    small.textContent = t('battle.fc.fateDesc', { min, below: min - 1 });
    const state = document.createElement('span');
    state.className = 'fate-toggle__state';
    state.setAttribute('aria-hidden', 'true');
    state.textContent = t(ui.fate ? 'battle.hud.on' : 'battle.hud.off');
    const sw = document.createElement('span');
    sw.className = 'fate-toggle__switch';
    sw.setAttribute('aria-hidden', 'true');
    const kbd = document.createElement('kbd');
    kbd.className = 'kbd-hint';
    kbd.textContent = 'F';
    const ctl = document.createElement('span');
    ctl.className = 'fate-toggle__ctl';
    ctl.append(state, sw, kbd);
    fate.append(strong, ctl, small);
    fate.addEventListener('click', () => {
      if (fate.getAttribute('aria-disabled') === 'true') { audio.play('cancel'); announce(t('battle.say.noFate')); return; }
      toggleFate();
    });
    body.appendChild(fate);

    const row = document.createElement('div');
    row.className = 'cmd-list battle-actions__confirm';
    row.appendChild(actionButton(t('battle.hud.attackWith', { name: choiceName(s, ui.choice) }) + (ui.fate ? ` + ${t('battle.hud.fateShort')}` : ''), confirmAttack, { kbd: 'Enter', primary: true, icon: attackIcon(s), key: 'confirm', id: 'fc-confirm' }));
    row.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc', icon: CMD_ICON.back, key: 'back', id: 'fc-cancel' }));
    body.appendChild(row);
  }

  function renderPrep(head, body) {
    const game = ctx.getGame();
    const def = B.defOf(b).deploy;
    head.textContent = t('battle.prep.title');
    const p = document.createElement('p');
    p.className = 'battle-actions__hint';
    p.textContent = t('battle.prep.intro', { max: def.max });
    body.appendChild(p);
    const list = document.createElement('ul');
    list.className = 'prep-list';
    list.setAttribute('role', 'list');
    const deployed = B.deployed(b);
    for (const id of B.deployable(game, { reserve: true })) {
      const on = deployed.some((u) => u.ref === id);
      const benched = !game.party.includes(id);
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'prep-hero';
      btn.dataset.key = `prep-${id}`;
      btn.setAttribute('aria-pressed', String(on));
      const required = def.required.includes(id);
      if (required) btn.setAttribute('aria-disabled', 'true');
      const cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      R.drawPortrait(cv, D.ROSTER_BY_ID[id], { crop: 'face' });
      const label = document.createElement('span');
      const u = game.roster[id];
      label.textContent = `${D.ROSTER_BY_ID[id].name} · ${t('battle.lv', { level: u.level })} · ${t('battle.hpOf', { hp: u.hp, max: FOE.game.getStats(u).hp })}${required ? ` · ${t('battle.prep.required')}` : benched ? ` · ${t('battle.prep.reserve')}` : ''}`;
      if (benched) btn.classList.add('prep-hero--reserve');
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
    row.className = 'cmd-list battle-actions__sticky'; // står kvar längst ned när menyn scrollar
    row.appendChild(actionButton(t('battle.prep.start'), startFromPrep, { primary: true, icon: CMD_ICON.attack, key: 'start' }));
    row.appendChild(actionButton(t('battle.prep.convoy'), () => ctx.openConvoy(), { icon: CMD_ICON.item, key: 'convoy' }));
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
        const btn = actionButton(unitName(p), () => { ui.tradeWith = p.bid; render(); }, { key: `with-${p.bid}` });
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
      const h = document.createElement('h5');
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
        }, { key: `give-${from.bid}-${index}` }));
      });
      cols.appendChild(col);
    }
    body.appendChild(cols);
    body.appendChild(actionButton(t('common.back'), cancel, { kbd: 'Esc', icon: CMD_ICON.back, key: 'back' }));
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
    const tri = $('#fc-triangle');
    const wa = B.weaponOf(s)?.type;
    const wb = B.weaponOf(target)?.type;
    tri.dataset.state = a.triangle > 0 ? 'up' : a.triangle < 0 ? 'down' : 'none';
    tri.querySelector('span').textContent = a.triangle > 0
      ? t('battle.fc.advantage', { a: t(`weaponTypes.${wa}`), b: t(`weaponTypes.${wb}`) })
      : a.triangle < 0
        ? t('battle.fc.disadvantage', { a: t(`weaponTypes.${wb}`), b: t(`weaponTypes.${wa}`) })
        : t('battle.fc.neutral');
    $('#fc-chosen').textContent = `${t('battle.hud.chosen', { name: choiceName(s, ui.choice) })}${ui.fate ? ` · ${t('battle.hud.fateShort')}` : ''}`;
    const notes = [];
    if (!d) notes.push(t('battle.fc.noCounter', { name: unitName(target) }));
    if (a.effective) notes.push(t('battle.fc.effective'));
    if (d?.first) notes.push(t('battle.fc.vantage', { name: unitName(target) }));
    $('#fc-notes').textContent = notes.join(' ');
  }

  function renderHealForecast(box, s, target) {
    box.hidden = false;
    box.dataset.kind = 'heal';
    drawFace($('#fc-a-face'), s);
    drawFace($('#fc-b-face'), target);
    $('#fc-a-name').textContent = unitName(s);
    $('#fc-b-name').textContent = unitName(target);
    const kind = staffKindOf(s) || 'heal';
    const amount = kind === 'heal' ? Math.min(B.maxHp(target) - target.u.hp, FOE.game.getDerived(s.u).heal) : 0;
    $('#fc-a-hp').textContent = `${s.u.hp}/${B.maxHp(s)}`;
    if (kind !== 'heal') {
      $('#fc-b-hp').textContent = `${target.u.hp}/${B.maxHp(target)}`;
      for (const id of ['#fc-a-dmg', '#fc-b-dmg', '#fc-a-hit', '#fc-b-hit', '#fc-a-crit', '#fc-b-crit']) $(id).textContent = '–';
      $('#fc-triangle').dataset.state = 'none';
      $('#fc-triangle span').textContent = t(`battle.fc.staff.${kind}`, { name: unitName(target), n: B.warpReach(s) });
      $('#fc-chosen').textContent = '';
      $('#fc-notes').textContent = '';
      return;
    }
    $('#fc-b-hp').textContent = `${target.u.hp} → ${target.u.hp + amount}/${B.maxHp(target)}`;
    for (const id of ['#fc-a-dmg', '#fc-b-dmg', '#fc-a-hit', '#fc-b-hit', '#fc-a-crit', '#fc-b-crit']) $(id).textContent = '–';
    $('#fc-a-dmg').textContent = `+${amount}`;
    $('#fc-triangle').dataset.state = 'none';
    $('#fc-triangle span').textContent = t('battle.fc.heal', { amount });
    $('#fc-chosen').textContent = '';
    $('#fc-notes').textContent = '';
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
  function selectUnit(bu, { auto = false } = {}) {
    ui.sel = bu.bid;
    ui.from = { x: bu.x, y: bu.y };
    ui.reach = null;
    ui.inspect = null;
    ui.mode = 'move';
    ui.cursor = { x: bu.x, y: bu.y };
    audio.play(auto ? 'click' : 'confirm');
    announce(t(auto ? 'battle.say.nextSelected' : 'battle.say.selected', { name: unitName(bu), mov: B.movePoints(b, bu) }));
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
        if (bu && bu.side !== 'player') { audio.play('cancel'); announce(t('battle.say.outOfReach', { name: unitName(bu) })); return; }
        // klick utanför räckvidden: släpp hjälten
        deselect();
        audio.play('cancel');
        render();
        return;
      }
      case 'command':
        // klick på hjälten igen = vänta
        if (bu === s) return runCommand('wait');
        if (bu && B.attackTargets(b, s).includes(bu)) { ui.mode = 'target'; ui.target = bu.bid; ui.choice = 'standard'; ui.fate = false; render(); return; }
        if (bu && B.healTargets(b, s).includes(bu)) { ui.mode = 'heal'; ui.target = bu.bid; render(); return; }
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
      case 'warp': {
        const tg = B.byBid(b, ui.warpTarget);
        if (tg && B.warpTiles(b, s, tg).some((p) => p.x === x && p.y === y)) return act(() => B.resolveHeal(b, s, tg, { dest: { x, y } }));
        audio.play('cancel');
        return;
      }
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

  /** Klick på en fiende som går att nå: gå till närmaste ruta varifrån den kan anfallas och välj attack. */
  async function moveAndAttack(s, foe, reach) {
    const spot = bestAttackSpot(s, foe, reachInfo(s));
    if (!spot) { audio.play('cancel'); announce(t('battle.say.outOfReach', { name: unitName(foe) })); return; }
    if (spot.p.x !== s.x || spot.p.y !== s.y) await moveTo(s, spot.p.x, spot.p.y, reach);
    else toCommand();
    ui.mode = 'target';
    ui.target = foe.bid;
    ui.choice = 'standard';
    ui.fate = false;
    ui.cursor = { x: foe.x, y: foe.y };
    render();
    focusCursor();
  }

  function toCommand() {
    ui.mode = 'command';
    ui.reach = null;
    const s = sel();
    audio.play('click');
    render();
    announce(`${t('battle.say.commands', { name: unitName(s), list: commandsFor(s).map((c) => (c === 'fate' ? t('battle.cmd.fate', { count: B.fatePool(b, s) }) : t(`battle.cmd.${c}`))).join(', ') })} ${threatText()}`);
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
        ui.choice = 'standard';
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
      case 'warp':
        // tillbaka till valet av kamrat
        ui.mode = 'heal';
        ui.target = ui.warpTarget;
        ui.warpTarget = null;
        audio.play('cancel');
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
    const inMenu = $('#battle-actions').contains(document.activeElement);
    ui.choice = id;
    audio.play('toggle');
    const fc = B.forecast(b, s, target, { choice: id });
    announce(t('battle.say.choice', { name: choiceName(s, id), dmg: fc.attacker.dmg, hit: fc.attacker.hit }));
    render();
    if (inMenu) $('#battle-actions [aria-checked="true"]')?.focus();
  }

  function toggleFate() {
    const s = sel();
    if (ui.mode !== 'target' || !s) return;
    const cost = 1 + (ui.choice === 'element' ? 1 : 0);
    if (!ui.fate && B.fatePool(b, s) < cost) { audio.play('cancel'); announce(t('battle.say.noFate')); return; }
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
    // Warp: välj först rutan kamraten ska flyttas till
    if (staffKindOf(s) === 'warp') {
      const tiles = B.warpTiles(b, s, target);
      if (!tiles.length) { audio.play('cancel'); announce(t('battle.say.noWarpTile')); return; }
      ui.mode = 'warp';
      ui.warpTarget = target.bid;
      setCursor(tiles[0].x, tiles[0].y);
      audio.play('click');
      render();
      announce(t('battle.say.pickWarp', { name: unitName(target), count: tiles.length }));
      focusCursor();
      return;
    }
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

  /**
   * Efter en handling: ingen hjälte väljs automatiskt (det blev otydligt vem som
   * var markerad). Spelaren väljer själv, med klick eller Nästa hjälte (N). Har
   * alla agerat går turen vidare. Avslutar man turen med hjältar kvar markeras de
   * (confirmEndTurn).
   */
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

  async function playEvents(events) {
    const say = [];
    for (const ev of events) {
      const bu = ev.bid != null ? B.byBid(b, ev.bid) : null;
      switch (ev.type) {
        case 'phase': await phaseSplash(ev); break;
        case 'fate': await showFate(ev); break;
        case 'fateShared': {
          const from = B.byBid(b, ev.from);
          view.floater(midX(from), from.y, t('battle.float.fateShared'), 'info');
          say.push(t('battle.say.fateShared', { name: unitName(bu), from: unitName(from), count: ev.amount }));
          await sleep(ms(350));
          break;
        }
        case 'fumble':
          view.floater(midX(bu), bu.y, t('battle.float.fumble'), 'miss');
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
            view.floater(midX(Y), Y.y, ev.crit ? `${ev.dmg}!` : String(ev.dmg), ev.crit ? 'crit' : 'damage');
            if (ev.effective) view.floater(midX(Y), Y.y - 0.4, t('battle.float.effective'), 'info');
          } else {
            audio.play('cancel');
            view.floater(midX(Y), Y.y, t('battle.float.miss'), 'miss');
          }
          if (ev.saved) view.floater(midX(Y), Y.y - 0.4, t('battle.float.saved'), 'info');
          const key = !ev.hit ? 'miss' : ev.crit ? 'crit' : 'hit';
          say.push(t(`battle.say.strike.${key}`, { a: unitName(X), b: unitName(Y), dmg: ev.dmg, hp: ev.hp, max: ev.max }));
          if (ev.crit && X.side === 'player') gmSay('battle.gm.crit');
          await sleep(ms(380));
          break;
        }
        case 'stun':
          view.floater(midX(bu), bu.y, t('battle.float.stun'), 'info');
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
          view.floater(midX(bu), bu.y, String(ev.amount), 'damage');
          say.push(t(`battle.say.damage.${ev.source}`, { name: unitName(bu), amount: ev.amount, hp: ev.hp }));
          await sleep(ms(320));
          break;
        case 'heal':
          view.floater(midX(bu), bu.y, `+${ev.amount}`, 'heal');
          audio.play('confirm');
          say.push(t(`battle.say.heal.${ev.source}`, { name: unitName(bu), amount: ev.amount, hp: ev.hp, from: ev.from ? unitName(B.byBid(b, ev.from)) : '', item: ev.item ? itemName(ev.item) : '' }));
          await sleep(ms(320));
          break;
        case 'item':
          view.floater(midX(bu), bu.y, itemName(ev.item), 'info');
          say.push(t('battle.say.item', { name: unitName(bu), item: itemName(ev.item) }));
          await sleep(ms(300));
          break;
        case 'death':
          await view.fadeOut(bu, ms(450));
          say.push(t(ev.withdraw ? 'battle.say.withdrew' : bu.side === 'enemy' ? 'battle.say.defeated' : 'battle.say.fallen', { name: unitName(bu) }));
          if (ev.withdraw) gmSay('battle.gm.guestWithdrew', { name: unitName(bu) });
          else if (bu.side === 'player') gmSay(B.defOf(b).nonLethal ? 'battle.gm.heroYields' : ctx.getGame().mode === 'classic' ? 'battle.gm.heroFallenClassic' : 'battle.gm.heroFallen', { name: unitName(bu) });
          else if (bu.boss) gmSay('battle.gm.bossDown', { name: unitName(bu) });
          break;
        case 'xp':
          if (ev.gained) view.floater(midX(bu), bu.y, t('battle.float.xp', { xp: ev.gained }), 'info', 1000);
          if (ev.gained) say.push(t('battle.say.xp', { name: unitName(bu), xp: ev.gained }));
          if (ev.rank) say.push(t('battle.say.rank', { name: unitName(bu), type: t(`weaponTypes.${ev.weaponType}`), rank: ev.rank }));
          break;
        case 'break':
          view.floater(midX(bu), bu.y, t('battle.float.broken'), 'miss');
          say.push(t('battle.say.broken', { name: unitName(bu), item: itemName(ev.item) }));
          break;
        case 'chest':
        case 'loot': {
          const loot = ev.loot.item ? itemName(ev.loot.item) : t('battle.gold', { gold: ev.loot.gold });
          view.floater(midX(bu), bu.y, loot, 'info', 1200);
          audio.play(ev.type === 'chest' && ev.side === 'enemy' ? 'fumble' : 'levelUp');
          say.push(t(ev.type === 'chest' ? (ev.side === 'enemy' ? 'battle.say.chestStolen' : 'battle.say.chest') : 'battle.say.loot', { name: unitName(bu), loot }));
          await sleep(ms(500));
          break;
        }
        case 'escape':
          say.push(t(ev.escort ? 'battle.say.escortOut' : 'battle.say.escape', { name: unitName(bu) }));
          gmSay(ev.escort ? 'battle.gm.escortSafe' : 'battle.gm.thiefEscaped');
          await sleep(ms(300));
          break;
        case 'fateGain':
          view.floater(midX(bu), bu.y, '+1 D20', 'info');
          say.push(t('battle.say.fateGain', { name: unitName(bu) }));
          break;
        case 'stunned':
          view.floater(midX(bu), bu.y, t('battle.float.stunned'), 'info');
          say.push(t('battle.say.stunned', { name: unitName(bu) }));
          break;
        case 'pickup':
          view.floater(midX(bu), bu.y, t('battle.float.pickup'), 'info');
          say.push(t('battle.say.pickup', { name: unitName(bu) }));
          break;
        case 'join':
          view.pulse(B.cellsOf(b, bu), 'rgb(90 220 110 / 0.6)', ms(800));
          view.floater(midX(bu), bu.y, t('battle.float.join'), 'heal');
          say.push(t('battle.say.join', { name: unitName(bu), cell: coord(bu.x, bu.y) }));
          break;
        case 'freed':
          audio.play('levelUp');
          view.pulse(B.cellsOf(b, bu), 'rgb(90 220 110 / 0.6)', ms(800));
          view.floater(midX(bu), bu.y, t('battle.float.freed'), 'heal');
          say.push(t('battle.say.freed', { name: unitName(bu) }));
          break;
        case 'poisoned':
          view.floater(midX(bu), bu.y, t('battle.float.poisoned'), 'miss');
          say.push(t('battle.say.poisoned', { name: unitName(bu), dmg: ev.damage, turns: ev.turns }));
          break;
        case 'cured':
          view.floater(midX(bu), bu.y, t('battle.float.cured'), 'heal');
          say.push(ev.from != null ? t('battle.say.restored', { name: unitName(bu), from: unitName(B.byBid(b, ev.from)) }) : t('battle.say.cured', { name: unitName(bu) }));
          break;
        case 'staffMove':
          audio.play('confirm');
          view.floater(midX(bu), bu.y, t(`battle.float.${ev.kind}`), 'heal');
          say.push(t(`battle.say.${ev.kind}`, { name: unitName(bu), from: unitName(B.byBid(b, ev.by)), cell: coord(ev.to.x, ev.to.y) }));
          break;
        case 'fateGain':
          audio.play('confirm');
          view.floater(midX(bu), bu.y - 0.3, t('battle.float.fateGain', { n: ev.amount }), 'heal');
          say.push(t('battle.say.fateGain', { name: unitName(bu), n: ev.fate }));
          break;
        case 'abilityOff':
          audio.play('crit');
          view.pulse(B.cellsOf(b, bu), 'rgb(120 200 255 / 0.6)', ms(700));
          view.floater(midX(bu), bu.y - 0.3, t(`battle.float.${ev.ability}Off`), 'info', 1200);
          say.push(t(`battle.say.${ev.ability}Off`, { name: unitName(bu) }));
          gmSay(`battle.gm.${ev.ability}Off`, { name: unitName(bu) });
          await sleep(ms(550));
          break;
        case 'ability':
          if (ev.tiles?.length) view.pulse(ev.tiles, ev.ability === 'breath' ? ELEMENT_FLASH.fire : ev.ability === 'splash' ? ELEMENT_FLASH.dark : 'rgb(120 255 160 / 0.6)', ms(800));
          say.push(t(`battle.say.ability.${ev.ability}`, { name: unitName(bu) }));
          await sleep(ms(450));
          break;
        case 'spawn':
          view.pulse(B.cellsOf(b, bu), 'rgb(255 80 60 / 0.6)', ms(800));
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
    if (who === 'gm') { R.drawGameMaster(canvas); return; }
    delete canvas.dataset.art;
    const def = D.ROSTER_BY_ID[who] || portraitDef({ kind: 'enemy', ref: who });
    R.drawPortrait(canvas, def);
  }

  /**
   * Spela upp en dialog (locales → story.scenes.<id>). Löses när spelaren klickat igenom.
   * bb = striden (spelbordet i Table Mode, js/tableScreen.js, skickar sin egen).
   */
  function playScene(id, bb = b) {
    // en replik med "opt" hörs bara om talaren är med i striden (t.ex. Bram i Irondeep Caves)
    const present = (l) => !l.opt || bb?.units.some((u) => u.kind === 'hero' && u.side === 'player' && u.ref === l.who);
    // permadöd: en hjälte som fallit för gott (eller i den här striden i Classic) pratar aldrig.
    // ifFallen / ifAlive: repliken hörs bara om hjälten har fallit / lever (storyns alternativ)
    const g = ctx.getGame?.();
    const lethal = g?.mode === 'classic' && !(bb && B.defOf(bb).nonLethal);
    const fallen = (id) => !!g && (FOE.game.isFallen(g, id) || (lethal && !!bb?.units.some((u) => u.kind === 'hero' && u.side === 'player' && u.ref === id && u.alive === false)));
    const keep = (l) => present(l) && !(D.ROSTER_BY_ID[l.who] && fallen(l.who)) && (!l.ifFallen || fallen(l.ifFallen)) && (!l.ifAlive || !fallen(l.ifAlive));
    const linesNow = () => (Array.isArray(tRaw(`story.scenes.${id}`)) ? tRaw(`story.scenes.${id}`).filter(keep) : []);
    const lines = linesNow();
    if (!lines.length) return Promise.resolve();
    const dialog = $('#scene-dialog');
    let i = 0;
    const show = () => {
      const line = linesNow()[i];
      dialog.dataset.speaker = line.who === 'gm' ? 'gm' : D.ROSTER_BY_ID[line.who] ? 'hero' : 'enemy';
      drawSpeaker($('#scene-portrait'), line.who);
      $('#scene-speaker').textContent = speakerName(line.who);
      FOE.narrative.set($('#scene-text'), line.text);
      dialog.querySelector('.scene__inner').scrollTop = 0; // ny replik börjar överst om rutan scrollar
      $('#scene-progress').textContent = t('battle.scene.progress', { n: i + 1, total: lines.length });
      audio.speak(line.text, { pitch: line.who === 'gm' ? 0.8 : D.ROSTER_BY_ID[line.who] ? 1.1 : 0.9 });
    };
    return new Promise((resolve) => {
      const next = () => {
        i += 1;
        if (i >= lines.length) { close(); return; }
        audio.play('click');
        show();
        $('#scene-next').focus({ preventScroll: true });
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
      // Fortsätt står i den fasta knappraden om rutan scrollar: fokus utan att scrolla bort talaren
      $('#scene-next').focus({ preventScroll: true });
      dialog.querySelector('.scene__inner').scrollTop = 0;
    });
  }

  /* ---------- Slut på striden ---------- */
  async function finish() {
    if (ui.mode === 'over' && $('#result-dialog').open) return;
    busy = true;
    ui.mode = 'over';
    render();
    const game = ctx.getGame();
    const def = B.defOf(b);
    const res = b.result;
    await sleep(ms(500));
    let summary = null;
    if (res.type === 'victory') {
      if (!FOE.app.battleJingle?.(res)) audio.play('levelUp');
      announce(t('battle.say.victory'), { assertive: true });
      if (def.scenes?.victory) await playScene(def.scenes.victory);
      summary = B.applyVictory(game, b);
    } else {
      if (!FOE.app.battleJingle?.(res)) audio.play('fumble');
      announce(t('battle.say.defeat'), { assertive: true });
      B.applyDefeat(game);
    }
    ctx.persist();
    busy = false;
    showResult(res, summary, def);
  }

  /* ---------- XP i segersammanfattningen ----------
   * Varje hjälte i striden får ett kort: porträtt, XP-mätare under bilden,
   * nivå och intjänad XP. Mätaren fylls från XP:n före striden. Vid ny nivå
   * slår den i taket, kortet visar "LEVEL UP!" och statsökningarna, mätaren
   * nollställs och fortsätter med resterande XP. Hastigheten följer
   * animationsinställningen (Hoppa över = direkt till slutläget).
   */
  const XP_BAR_MS = 1100; // tid för en hel mätare (varje nivå kräver mer XP: G.xpToNext)
  let xpToken = 0;

  function xpCard(entry) {
    const def = D.ROSTER_BY_ID[entry.id];
    const li = document.createElement('li');
    li.className = 'xp-card';
    li.innerHTML = '<div class="xp-card__portrait"><canvas aria-hidden="true"></canvas><span class="xp-card__ding" aria-hidden="true"></span></div>'
      + '<div class="xp-bar" aria-hidden="true"><div class="xp-bar__fill"></div></div>'
      + '<p class="xp-card__name"></p><p class="xp-card__meta"><span class="xp-card__lv"></span><span class="xp-card__gain"></span></p>'
      + '<ul class="xp-card__gains" role="list" aria-hidden="true"></ul>';
    R.drawPortrait(li.querySelector('canvas'), def);
    li.querySelector('.xp-card__name').textContent = def.name;
    li.querySelector('.xp-card__ding').textContent = t('battle.result.levelUp');
    li.querySelector('.xp-card__gain').textContent = entry.gained
      ? t('battle.result.xpGain', { xp: entry.gained })
      : t(entry.capped ? 'battle.result.maxed' : 'battle.result.noXp');
    // hur mycket av XP:n som kom av att delta (verktygstips)
    if (entry.gained && entry.join) li.querySelector('.xp-card__gain').title = t('battle.result.xpJoin', { xp: entry.join });
    if (entry.before.paragonOpen) {
      // Paragon (steg 8): på nivå 40 fyller XP:n Paragon-mätaren
      li.classList.add('is-paragon');
      if (entry.gained) li.querySelector('.xp-card__gain').textContent = t('battle.result.xpGain', { xp: entry.gained });
      setParagonCard(li, entry.before.paragon, entry.before.paragonXp);
      return li;
    }
    setXpCard(li, entry.before.level, entry.before.xp, entry.capped && !entry.levels.length);
    return li;
  }

  function setXpCard(li, level, xp, capped = false) {
    li.querySelector('.xp-card__lv').textContent = t('battle.result.lv', { level });
    li.querySelector('.xp-bar__fill').style.width = `${capped ? 100 : (xp / FOE.game.xpToNext(level)) * 100}%`;
    li.classList.toggle('is-max', capped);
  }

  function setParagonCard(li, n, xp) {
    const P = D.PARAGON;
    li.querySelector('.xp-card__lv').textContent = t('battle.result.paragonLv', { n });
    li.querySelector('.xp-bar__fill').style.width = `${n >= P.max ? 100 : (xp / P.xp) * 100}%`;
    li.classList.toggle('is-max', n >= P.max);
  }

  /** Paragon-mätaren från from till to (av PARAGON.xp). */
  function tweenParagonBar(li, from, to, alive) {
    const fill = li.querySelector('.xp-bar__fill');
    const need = D.PARAGON.xp;
    const dur = ms(Math.max(220, ((to - from) / need) * XP_BAR_MS));
    if (dur <= 0 || to <= from) { fill.style.width = `${(to / need) * 100}%`; return Promise.resolve(); }
    return new Promise((resolve) => {
      const t0 = performance.now();
      const step = (now) => {
        if (!alive()) { resolve(); return; }
        const k = Math.min(1, (now - t0) / dur);
        fill.style.width = `${((from + (to - from) * (1 - (1 - k) ** 2)) / need) * 100}%`;
        if (k < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  async function animateParagon(li, e, alive) {
    let xp = e.before.paragonXp;
    const totals = {};
    for (const p of e.paragon) {
      await tweenParagonBar(li, xp, D.PARAGON.xp, alive);
      if (!alive()) return;
      totals[p.stat] = (totals[p.stat] || 0) + (p.stat === 'hp' ? D.PARAGON.hpPerStep : 1);
      const ul = li.querySelector('.xp-card__gains');
      ul.textContent = '';
      for (const [k, v] of Object.entries(totals)) {
        const chip = document.createElement('li');
        chip.textContent = `${t(`stats.${k}`)} +${v}`;
        ul.appendChild(chip);
      }
      if (p.slotC) {
        const chip = document.createElement('li');
        chip.textContent = t('battle.result.slotC');
        ul.appendChild(chip);
      }
      li.querySelector('.xp-card__ding').textContent = t('battle.result.paragonUp');
      li.classList.remove('is-ding');
      void li.offsetWidth;
      li.classList.add('is-ding', 'is-levelup');
      setParagonCard(li, p.level, 0);
      audio.play('levelUp');
      await sleep(ms(700));
      if (!alive()) return;
      xp = 0;
    }
    setParagonCard(li, e.after.paragon, xp);
    if (e.after.paragon < D.PARAGON.max) await tweenParagonBar(li, xp, e.after.paragonXp, alive);
  }

  /** Mätaren från from till to (XP inom nivån level). ease = mjuk inbromsning på sista biten. */
  function tweenXpBar(li, level, from, to, alive, ease) {
    const fill = li.querySelector('.xp-bar__fill');
    const need = FOE.game.xpToNext(level);
    const dur = ms(Math.max(220, ((to - from) / need) * XP_BAR_MS));
    if (dur <= 0 || to <= from) {
      fill.style.width = `${(to / need) * 100}%`;
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const t0 = performance.now();
      const step = (now) => {
        if (!alive()) { resolve(); return; }
        const k = Math.min(1, (now - t0) / dur);
        const e = ease ? 1 - (1 - k) ** 2 : k;
        fill.style.width = `${((from + (to - from) * e) / need) * 100}%`;
        if (k < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  /** Ny nivå på kortet: nivåsiffran, "LEVEL UP!" och de sammanlagda statsökningarna. */
  function dingXpCard(li, level, totals) {
    li.querySelector('.xp-card__lv').textContent = t('battle.result.lv', { level });
    const ul = li.querySelector('.xp-card__gains');
    ul.textContent = '';
    for (const k of D.STAT_KEYS) {
      if (!totals[k]) continue;
      const chip = document.createElement('li');
      chip.textContent = `${t(`stats.${k}`)} +${totals[k]}`;
      ul.appendChild(chip);
    }
    li.classList.remove('is-ding');
    void li.offsetWidth; // starta om animationen vid flera nivåer i rad
    li.classList.add('is-ding', 'is-levelup');
  }

  async function animateXp(cards, entries, alive) {
    await sleep(ms(400));
    await Promise.all(entries.map(async (e, i) => {
      const li = cards[i];
      await sleep(ms(i * 160));
      if (e.before.paragonOpen) { await animateParagon(li, e, alive); return; }
      let xp = e.before.xp;
      let level = e.before.level;
      const totals = {};
      for (const lv of e.levels) {
        await tweenXpBar(li, level, xp, FOE.game.xpToNext(level), alive, false);
        if (!alive()) return;
        for (const [k, v] of Object.entries(lv.gains)) totals[k] = (totals[k] || 0) + v;
        dingXpCard(li, lv.level, totals);
        audio.play('levelUp');
        await sleep(ms(700));
        if (!alive()) return;
        xp = 0;
        level = lv.level;
        setXpCard(li, lv.level, 0);
      }
      if (e.capped) { setXpCard(li, e.after.level, 0, true); return; }
      await tweenXpBar(li, e.after.level, xp, e.after.xp, alive, true);
    }));
  }

  /** Text för skärmläsare: XP och nya nivåer per hjälte. */
  function xpSummaryText(entries) {
    return entries.map((e) => {
      const name = D.ROSTER_BY_ID[e.id].name;
      if (e.paragon?.length) {
        const gains = e.paragon.map((p) => `${t(`statsLong.${p.stat}`) || t(`stats.${p.stat}`)} +${p.stat === 'hp' ? D.PARAGON.hpPerStep : 1}`).join(', ');
        return t('battle.result.paragonSay', { name, n: e.after.paragon, gains });
      }
      if (!e.levels.length) return t('battle.result.xpSay', { name, xp: e.gained, level: e.after.level });
      const totals = {};
      for (const lv of e.levels) for (const [k, v] of Object.entries(lv.gains)) totals[k] = (totals[k] || 0) + v;
      const gains = D.STAT_KEYS.filter((k) => totals[k]).map((k) => `${t(`statsLong.${k}`) || t(`stats.${k}`)} +${totals[k]}`).join(', ');
      return `${t('battle.result.xpSay', { name, xp: e.gained, level: e.after.level })} ${t('battle.result.levelSay', { name, level: e.after.level, gains })}`;
    }).join(' ');
  }

  /** Nyheter från lägret efter en seger (steg 6): band, träning och ärenden. */
  function campLines(camp) {
    if (!camp) return [];
    const name = (id) => D.ROSTER_BY_ID[id]?.name || id;
    const out = [];
    for (const r of camp.ranks || []) out.push(t('battle.result.camp.rank', { a: name(r.a), b: name(r.b), rank: r.rank }));
    for (const x of camp.xp || []) {
      if (x.levels.length) out.push(t('battle.result.camp.trainLevel', { name: name(x.id), xp: x.gained, level: x.levels[x.levels.length - 1] }));
      else if (x.gained) out.push(t('battle.result.camp.train', { name: name(x.id), xp: x.gained }));
      if (x.skill) out.push(t('battle.result.camp.skill', { name: name(x.id), skill: t(`skills.${x.skill}.name`) }));
    }
    for (const r of camp.returns || []) {
      const finds = Object.entries(r.materials || {}).map(([id, n]) => `${n} ${itemName(id)}`);
      if (r.gold) finds.push(`${r.gold} G`);
      out.push(t('battle.result.camp.returned', { name: name(r.id), errand: t(`camp.errands.${r.kind}.name`), finds: finds.join(', ') || t('camp.log.nothing') }));
    }
    return out;
  }

  /**
   * Resultatdialogen. bb = striden (spelbordet skickar sin egen). En flykt vid
   * spelbordet (reason 'fled') har ingen omstart: truppen lämnar striden.
   */
  /* ---------- Stridens höjdpunkter (segersammanfattningen) ----------
   * Tre rader ur b.stats (js/battle.js): hur många turer (rundor vid bordet) striden
   * tog, MVP (mest skada; fällda och läkning räknas också) och signaturdraget (det
   * anfall, attackval, stav eller föremål som användes mest). Saknas något hoppas raden över.
   */
  function moveName(move) {
    const [kind, id] = move.split(':');
    if (kind === 'a') return id === 'element' ? t('battle.result.stats.element') : t(`battle.choice.${id}`);
    if (kind === 'w' && (!id || id === 'none')) return t('battle.result.stats.unarmed');
    return itemName(id);
  }
  function highlights(bb) {
    const rows = [{ key: 'turns', label: t(bb.table ? 'battle.result.stats.rounds' : 'battle.result.stats.turns'), value: String(bb.turn || 1) }];
    const stats = Object.entries(bb.stats || {}).filter(([id]) => D.ROSTER_BY_ID[id]);
    const score = (s) => s.dmg + s.kills * 8 + s.heal * 0.8;
    const best = stats.filter(([, s]) => score(s) > 0).sort((p, q) => score(q[1]) - score(p[1]))[0];
    if (best) {
      const [id, s] = best;
      const sub = [s.dmg && t('battle.result.stats.dmg', { n: s.dmg }), s.kills && t('battle.result.stats.kills', { n: s.kills }), s.heal && t('battle.result.stats.healed', { n: s.heal })].filter(Boolean);
      rows.push({ key: 'mvp', label: t('battle.result.stats.mvp'), value: D.ROSTER_BY_ID[id].name, sub: sub.join(' · ') });
    }
    const moves = new Map();
    for (const [id, s] of stats) {
      for (const [m, n] of Object.entries(s.moves || {})) {
        const e = moves.get(m) || { n: 0, by: new Map() };
        e.n += n;
        e.by.set(id, (e.by.get(id) || 0) + n);
        moves.set(m, e);
      }
    }
    // vid lika: hellre ett attackval eller en stav än ett vanligt slag eller ett föremål
    const rank = (m) => (m.startsWith('a:') ? 2 : m.startsWith('h:') ? 1 : 0);
    const sig = [...moves].sort((p, q) => q[1].n - p[1].n || rank(q[0]) - rank(p[0]))[0];
    if (sig) {
      const [m, e] = sig;
      const user = [...e.by].sort((p, q) => q[1] - p[1])[0][0];
      rows.push({ key: 'signature', label: t('battle.result.stats.signature'), value: moveName(m), sub: t('battle.result.stats.used', { n: e.n, name: D.ROSTER_BY_ID[user].name }) });
    }
    return rows;
  }
  function renderHighlights(bb) {
    const section = $('#result-stats');
    const list = $('#result-stats-list');
    list.textContent = '';
    section.hidden = !bb;
    if (!bb) return;
    for (const r of highlights(bb)) {
      const row = document.createElement('div');
      row.className = `result-stat result-stat--${r.key}`;
      const dt = document.createElement('dt');
      dt.textContent = r.label;
      const dd = document.createElement('dd');
      const v = document.createElement('strong');
      v.textContent = r.value;
      dd.appendChild(v);
      if (r.sub) {
        const s = document.createElement('small');
        s.textContent = r.sub;
        dd.appendChild(s);
      }
      row.append(dt, dd);
      list.appendChild(row);
    }
  }

  function showResult(res, summary, def, bb = b) {
    const fled = res.reason === 'fled';
    const dialog = $('#result-dialog');
    dialog.dataset.result = res.type;
    $('#result-title').textContent = t(`battle.result.${res.type}`);
    const lines = [];
    if (res.type === 'victory') {
      if (summary.gold > 0) lines.push(t('battle.result.gold', { gold: summary.gold }));
      for (const id of summary.items) lines.push(t('battle.result.item', { item: itemName(id) }));
      for (const id of summary.recruits) lines.push(t('battle.result.recruit', { name: D.ROSTER_BY_ID[id].name, epithet: D.ROSTER_BY_ID[id].epithet }));
      for (const id of summary.returned) lines.push(t(def.nonLethal ? 'battle.result.yielded' : 'battle.result.returned', { name: D.ROSTER_BY_ID[id].name }));
      for (const id of summary.fallen) lines.push(t('battle.result.fallen', { name: D.ROSTER_BY_ID[id].name }));
      lines.push(...campLines(summary.camp));
      if (summary.banked) lines.push(t('battle.result.banked'));
      lines.push(...dungeonLines(summary.dungeon));
      // storyn: vad som öppnade (staden, regionen) och sigillet; sidouppdraget: belöningen
      const st = summary.story;
      if (st?.town) lines.push(t('battle.result.townOpened', { town: D.WORLD.NODES[st.town].name }));
      for (const reg of st?.regions || []) lines.push(t('battle.result.regionOpened', { region: D.WORLD.REGIONS[reg].name }));
      if (st?.chapterDone) lines.push(t('battle.result.chapterDone', { n: st.chapter, name: t(`story.chapters.${st.chapter}.name`) }));
      if (summary.bounty) lines.push(t('battle.result.bountyDone', { name: summary.bounty.name }));
      // arenan (steg 10): en ny rank är klarad
      if (summary.arena?.first) lines.push(t('battle.result.arenaRank', { rank: t(`services.arena.ranks.${summary.arena.rank}`) }));
      const kind = def.next ? 'next' : def.kind === 'ambush' ? 'ambush' : def.kind === 'dungeon' ? (def.dungeon?.boss ? 'boss' : 'dungeon')
        : def.kind === 'story' ? (st?.done ? 'storyDone' : def.seal ? 'seal' : 'story') : def.kind === 'bounty' ? 'bounty'
          : def.kind === 'arena' ? (summary.arena?.champion ? 'arenaChampion' : 'arena') : 'done';
      $('#result-text').textContent = t(`battle.result.text.${kind}`);
    } else {
      $('#result-text').textContent = t(`battle.defeat.${def.kind === 'arena' ? 'arena' : fled ? 'fled' : res.reason === 'protect' ? res.ref : res.reason === 'escort' ? 'escort' : 'wiped'}`, { name: res.ref ? D.ROSTER_BY_ID[res.ref]?.name : '' });
      for (const id of summary?.fallen || []) lines.push(t('battle.result.fallen', { name: D.ROSTER_BY_ID[id].name }));
    }
    renderHighlights(res.type === 'victory' ? bb : null);
    // XP-korten (bara vid seger)
    const xpEntries = res.type === 'victory' ? summary.xp || [] : [];
    const xpList = $('#result-xp');
    xpList.textContent = '';
    const cards = xpEntries.map((e) => xpList.appendChild(xpCard(e)));
    $('#result-xp-section').hidden = !cards.length;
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
    // Efter prologen och efter ett bakhåll går resan vidare på världskartan
    if (res.type === 'victory') {
      if (def.next) first = add(t('battle.result.nextBattle'), () => ctx.startBattle(def.next), true);
      else if (def.kind === 'dungeon') first = add(t('battle.result.toDungeon'), () => ctx.exit('dungeon', 'won'), true);
      else if (def.kind === 'story' || def.kind === 'bounty') first = add(t('battle.result.toMap'), () => ctx.exit('world', def.kind === 'story' ? 'storyWon' : 'bountyWon'), true);
      else if (def.kind === 'arena') first = add(t('battle.result.toMap'), () => ctx.exit('world', summary.arena?.champion ? 'arenaChampion' : 'arenaWon'), true);
      else first = add(t(def.kind === 'ambush' ? 'battle.result.travelOn' : 'battle.result.toMap'), () => ctx.exit('world', def.kind === 'ambush' ? 'ambushWon' : 'prologueDone'), true);
    } else if (def.kind === 'arena') {
      // arenan: ett försök per dygn, så ingen omstart här (designbeslut 3.13)
      first = add(t('battle.result.backToMap'), () => ctx.exit('world', 'arenaLost'), true);
    } else if (fled) {
      // flykt vid spelbordet: bakhållet lämnas, dungeonen flys, storyn försöks igen senare
      if (def.kind === 'ambush') first = add(t('battle.result.retreat'), () => ctx.exit('world', 'retreat'), true);
      else if (def.kind === 'dungeon') first = add(t('battle.result.flee', fleeParams()), () => ctx.fleeDungeon(), true);
      else if (def.kind === 'story' || def.kind === 'bounty') first = add(t('battle.result.backToMap'), () => ctx.exit('world', 'storyRetreat'), true);
      else first = add(t('battle.result.toTitle'), () => ctx.exit('title'), true);
    } else {
      first = add(t('battle.result.retry'), () => ctx.startBattle(bb.id, bb.def), true);
      if (def.kind === 'ambush') add(t('battle.result.retreat'), () => ctx.exit('world', 'retreat'));
      else if (def.kind === 'dungeon') add(t('battle.result.flee', fleeParams()), () => ctx.fleeDungeon());
      // storyn och sidouppdragen: tillbaka till kartan och försök igen när truppen är redo
      else if (def.kind === 'story' || def.kind === 'bounty') add(t('battle.result.backToMap'), () => ctx.exit('world', 'storyRetreat'));
      else add(t('battle.result.toTitle'), () => ctx.exit('title'));
    }
    dialog.addEventListener('cancel', (e) => e.preventDefault(), { once: true });
    dialog.showModal();
    // knappen står i den fasta knappraden om dialogen scrollar: rubriken och XP:n ska synas först
    first.focus({ preventScroll: true });
    dialog.querySelector('.dialog__inner').scrollTop = 0;
    const token = ++xpToken;
    if (cards.length) animateXp(cards, xpEntries, () => dialog.open && token === xpToken);
    announce(`${t(`battle.result.${res.type}`)}. ${$('#result-text').textContent} ${lines.join('. ')} ${xpSummaryText(xpEntries)}`);
  }

  /** Vad flykten ur dungeonen kostar (texten i menyn och efter en förlust). */
  function fleeParams() {
    const g = ctx.getGame();
    const R = D.DUNGEON_RULES.RETREAT;
    const town = FOE.dungeon.nearestTown(g.dungeon?.id || g.location);
    return { gold: Math.min(R.max, Math.floor((g.gold * R.pct) / 100)), town: D.WORLD.NODES[town].name };
  }

  /** Dungeonens rader i segersammanfattningen. */
  function dungeonLines(info) {
    if (!info?.boss) return [];
    return [t('battle.result.bossReward')];
  }

  /* ---------- Meny ---------- */
  async function openMenu() {
    const dialog = $('#battle-menu');
    const restart = $('[data-bmenu="restart"]');
    restart.hidden = ctx.getGame().mode === 'classic' && !b.result;
    // Fly (GDD 7): bara i dungeonen, och inte efter att striden är avgjord
    $('[data-bmenu="flee"]').parentElement.hidden = B.defOf(b).kind !== 'dungeon' || !!b.result;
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
        case 'guide': FOE.codex.open(); break;
        case 'settings': ctx.openSettings(); break;
        case 'restart':
          if (await ctx.confirm(t('battle.menu.restartConfirm'))) {
            ctx.getGame().battle = null;
            ctx.startBattle(b.id, b.def);
          }
          break;
        case 'title': ctx.exit('title'); break;
        case 'flee':
          if (await ctx.confirm(t('battle.menu.fleeConfirm', fleeParams()))) ctx.fleeDungeon();
          break;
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
    if (e.target.matches?.('input, textarea, select')) return;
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

  /**
   * Avsluta turen. Har hjältar drag kvar markeras de på kartan och frågan nämner dem.
   * Nej: den av dem som står närmast markören väljs, så att man ser vem som är på tur.
   */
  async function confirmEndTurn() {
    if (busy || b.phase !== 'player' || ui.mode === 'over' || ui.mode === 'prep') { audio.play('cancel'); return; }
    const ready = B.readyUnits(b, 'player').filter((u) => u.x >= 0);
    if (ready.length) {
      const from = sel() && sel().x >= 0 ? sel() : ui.cursor;
      ready.sort((p, q) => B.dist(p, from) - B.dist(q, from));
      const names = ready.map(unitName);
      const list = names.length > 1 ? t('battle.listAnd', { list: names.slice(0, -1).join(', '), last: names[names.length - 1] }) : names[0];
      // Markeringen ligger kvar efter Nej tills hjältarna agerat (dialogen kan täcka kartan)
      ui.remind = { turn: b.turn, bids: ready.map((u) => u.bid) };
      render();
      const ok = await ctx.confirm(t('battle.endTurnConfirm', { list, first: names[0], count: ready.length }), { highlight: names });
      if (!ok) {
        if (ui.mode === 'command') cancel();
        deselect();
        setCursor(ready[0].x, ready[0].y, { focus: true });
        selectUnit(ready[0]);
        announce(t('battle.say.stillReady', { name: names[0] }));
        return;
      }
    }
    ui.remind = null;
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
    $('#battle-tip-ok').addEventListener('click', dismissTip);
    $('#battle-tip-off').addEventListener('click', tipsOff);
    $('#battle-tip-expand').addEventListener('click', () => {
      tip.open = true;
      audio.play('click');
      positionFloats();
      $('#battle-tip-ok').focus({ preventScroll: true });
    });
    $('#turn-order').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bid]');
      if (!btn || busy) return;
      const bu = B.byBid(b, Number(btn.dataset.bid));
      if (!bu) return;
      setCursor(bu.x, bu.y, { focus: true });
      if (b.phase === 'player' && bu.side === 'player' && !bu.acted && (ui.mode === 'idle' || ui.mode === 'move')) { deselect(); selectUnit(bu); }
    });
    $('#battle-actions').addEventListener('keydown', (e) => {
      const radio = e.target.closest('[role="radio"]');
      if (!radio) return;
      const list = [...$('#battle-actions').querySelectorAll('[role="radio"]')];
      const i = list.indexOf(radio);
      let n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % list.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + list.length) % list.length;
      if (n == null) return;
      e.preventDefault();
      chooseAttack(list[n].dataset.choice);
    });
    // Spalten mäts om när innehållet ändras (annan hjälte vald, nytt väder osv.)
    const hudRo = new ResizeObserver(scheduleHudFit);
    [...$('#battle-hud').children].forEach((el) => hudRo.observe(el));
    hudRo.observe($('#battle-hud'));
    // Ordermenyn markeras när den behöver scrollas: då står knappraden
    // (t.ex. Starta strid) kvar längst ned och det som får fokus hamnar inte bakom den
    const markActions = () => {
      const menu = $('#battle-actions');
      menu.toggleAttribute('data-scrolls', menu.scrollHeight > menu.clientHeight + 1);
      const sticky = menu.querySelector('.battle-actions__sticky');
      menu.style.setProperty('--ba-sticky-h', `${sticky ? sticky.offsetHeight : 0}px`);
    };
    const actionsRo = new ResizeObserver(markActions);
    actionsRo.observe($('#battle-actions'));
    actionsRo.observe($('#battle-actions-body'));
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { if (b && !$('#screen-battle').hidden) { layoutStage(); render(); } }, 120);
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
    view.setBattle(b, b.def?.seed ?? [...b.id].reduce((s, c) => s + c.charCodeAt(0), 0));
    buildGrid();
    layoutStage();
    view.start();
    const def = B.defOf(b);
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
      if (soloDeploy()) { await startFromPrep(); return; }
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
    for (const id of ['#fate-overlay', '#phase-splash']) $(id).hidden = true;
    showTip(null);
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

  /**
   * Utvecklarverktyget (js/dev.js): avgör striden direkt. Seger tar bort alla
   * fiender, förlust alla hjältar. Sedan visas segerskärmen som vanligt.
   */
  function devFinish(type) {
    if (!b || b.result || $('#screen-battle').hidden) return false;
    if (type === 'victory') {
      for (const u of b.units) if (u.side === 'enemy' && u.alive) { u.alive = false; u.hp = 0; }
      if (!B.checkEnd(b)) b.result = { type: 'victory', reason: 'rout' };
    } else {
      b.result = { type: 'defeat', reason: 'wiped' };
    }
    b.phase = b.result.type;
    busy = false;
    finish();
    return true;
  }

  /** Utvecklarverktyget har ändrat striden (foe.kill, foe.fate): rita om eller avsluta. */
  function devRefresh() {
    if (!b || $('#screen-battle').hidden) return false;
    if (busy) return true;
    if (b.result) { b.phase = b.result.type; finish(); return true; }
    render();
    return true;
  }

  FOE.battleScreen = { devFinish, devRefresh, init, open, close, playScene, showResult, speakerName, render: () => { if (b && !$('#screen-battle').hidden) { applyView(); layoutStage(); render(); } }, applyView, refreshFromRoster };
})(window.FOE = window.FOE || {});
