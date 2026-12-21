/**
 * townScreen.js – Städerna: Oakhaven (steg 5, konceptbild 2, 10, 13 och 16) och från steg 9
 * Dravkhar, Irondeep, Sylvanor och Vael-Zar när storyn har öppnat dem (js/story.js).
 *
 * Torget är den målade stadsvyn (assets/scenes/bg_oakhaven) med fyra
 * klickbara byggnader. Varje byggnad öppnar en vy med bakgrundsbild och en
 * panel med flikar:
 *   Smedjan    Smida · Uppgradera · Laga
 *   Marknaden  Köp · Sälj · Apotek (bryggning med receptboken, js/recipeBook.js)
 *   Tavernan   Baren (drycker och rykten) · Spelbordet (Hi-Lo, steg 7) · Rekrytering
 *   Gillet     Uppdragstavlan, truppen och förrådskistan, övernattning
 * Reglerna finns i js/town.js, texterna under town.* i locales.
 */
(function (FOE) {
  'use strict';

  const { t, tRaw, getLanguage } = FOE.i18n;
  const D = FOE.data;
  const G = FOE.game;
  const T = FOE.town;
  const { TOWN, ITEMS, RECIPES, BREWS, BREW_INGREDIENTS, ROSTER_BY_ID, brewKey } = D;
  const { audio } = FOE;
  const R = FOE.renderer;

  const $ = (sel, root = document) => root.querySelector(sel);

  let ctx = null;
  let stage = null;
  let stageView = null;
  let view = 'square';
  let gmText = null;
  const tabs = { forge: 'craft', market: 'buy', tavern: 'bar', guild: 'board' };
  const filters = { buy: 'weapons', craft: 'weapons' };
  let brewSlots = [];
  let selectedHero = null;

  const VIEW_TABS = {
    forge: ['craft', 'upgrade', 'repair'],
    market: ['buy', 'sell', 'apothecary'],
    tavern: ['bar', 'game', 'recruit'],
    guild: [],
  };
  // staden truppen står i (Oakhaven, och från steg 9 städerna som storyn har öppnat)
  let town = 'oakhaven';
  const townName = () => D.WORLD.NODES[town].name;
  // bilderna i staden (TOWN.SQUARES i data/town.js). En lista = egen bild
  // först, sedan reserven (SceneStage visar den första som finns, designbeslut 3.8)
  const decorOf = (v) => (v === 'square' ? TOWN.SQUARES[town].scene : TOWN.SQUARES[town].decor[v]);

  const game = () => ctx.getGame();
  const fmt = (n) => new Intl.NumberFormat(getLanguage()).format(n);
  const goldText = (n) => t('party.gold', { gold: fmt(n) });
  const itemName = (id) => t(`items.${id}.name`);
  const heroName = (id) => ROSTER_BY_ID[id]?.name || id;
  const itemInfo = (item) => FOE.partyScreen.itemInfo(item);
  const displayName = (item) => FOE.partyScreen.displayName(item);
  const reasonText = (r, params = {}) => t(`town.reasons.${r.reason}`, { gold: goldText(r.need || r.goldShort || 0), days: r.days ?? '', town: r.town ? D.WORLD.NODES[r.town]?.name || r.town : '', item: r.brew ? itemName(r.brew.result) : '', ...params });

  /** Litet DOM-hjälpverktyg (samma som i partyScreen). */
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of [].concat(children)) if (c != null && c !== false) node.append(c);
    return node;
  }

  function iconFor(item, { small = false } = {}) {
    const c = el('canvas', { width: 12, height: 12, 'aria-hidden': 'true' });
    R.drawItemIcon(c, item.id);
    return R.decorateItemIcon(el('span', { class: `item-icon${small ? ' item-icon--small' : ''}` }, c), item);
  }

  function button(label, onClick, { key, primary = false, disabled = false, reason = '', small = true, aria = null, cls = '' } = {}) {
    return el('button', {
      type: 'button',
      class: `btn${small ? ' btn--small' : ''}${primary ? ' btn--primary' : ''}${cls ? ` ${cls}` : ''}`,
      'data-key': key || null,
      'aria-disabled': disabled ? 'true' : null,
      'aria-label': aria,
      title: disabled && reason ? reason : null,
      onclick: () => {
        if (disabled) {
          audio.play('cancel');
          if (reason) { say(() => reason); ctx.announce(reason, { assertive: true }); }
          return;
        }
        onClick();
      },
    }, label);
  }

  /* ---------- Spelledaren ---------- */
  function say(producer, { speak = true } = {}) {
    gmText = producer;
    FOE.narrative.set($('#town-gm-text'), producer());
    if (speak && ctx.isOpen()) audio.speak(producer());
  }
  const sayKey = (key, params, opts) => say(() => {
    const v = tRaw(key);
    return Array.isArray(v) ? t(`${key}.${Math.floor(Math.random() * v.length)}`, params) : t(key, params);
  }, opts);

  /** Efter en handling: spara, läs upp och rita om. */
  function done(message, sound = 'confirm') {
    audio.play(sound);
    ctx.persist();
    say(() => message);
    ctx.announce(message);
    render();
  }
  function failed(r, params) {
    const msg = reasonText(r, params);
    audio.play('cancel');
    say(() => msg);
    ctx.announce(msg, { assertive: true });
    render();
  }

  /* ---------- Bakgrunden ----------
   * Bara torget har klickytor (byggnaderna). Byggnadernas bilder är dekor utan
   * figurer: personer man kan hyra eller handla med står i panelen, så att bilden
   * inte blir full när listan växer (designbeslut 3.6). */
  function renderScene() {
    const sceneId = decorOf(view);
    // hela bilden visas alltid; ytan runt den fylls av SceneStage (designbeslut 3.8)
    const fit = 'contain';
    if (!stage) stage = new R.SceneStage($('#town-scene'), { sceneId, fit });
    const key = `${town}|${view}|${getLanguage()}`;
    if (stageView === key) return;
    stageView = key;
    stage.setScene(sceneId, { fit });
    stage.clear();
    if (view === 'square') {
      for (const id of TOWN.BUILDING_ORDER) {
        const b = TOWN.SQUARES[town].buildings[id];
        const btn = stage.addHotspot({ id, x: b.x, y: b.y, w: b.w, h: b.h, label: t(`town.buildings.${id}`), onClick: () => enter(id) });
        btn.dataset.building = id;
        btn.setAttribute('aria-label', `${t(`town.buildings.${id}`)}. ${t(`town.buildingDesc.${id}`)}`);
      }
    }
    $('#town-scene').setAttribute('aria-hidden', String(view !== 'square'));
  }

  function markScene() {
    if (!stage) return;
    const g = game();
    stage.setTint(view === 'square' ? g.timeOfDay : 'day', view === 'square' ? g.currentWeather : 'clear');
  }

  /* ---------- Rubrik ---------- */
  function renderBar() {
    const g = game();
    $('#town-place').textContent = view === 'square' ? townName() : t(`town.buildings.${view}`);
    $('#town-sub').textContent = view === 'square' ? '' : townName();
    $('#town-scene-label').textContent = t('town.squareLabel', { town: townName() });
    $('#town-sky').dataset.time = g.timeOfDay;
    $('#town-clock-text').textContent = t('world.clock', { day: g.day, time: t(`times.${g.timeOfDay}`), weather: t(`weather.${g.currentWeather}`) });
    $('#town-gold').textContent = goldText(g.gold);
    const buff = T.activeBuff(g, 'drink');
    const chip = $('#town-buff');
    chip.hidden = !buff;
    if (buff) {
      chip.textContent = t('town.buffChip', { name: t(`town.drinks.${buff.id}.name`) });
      chip.title = t(`town.drinks.${buff.id}.effect`);
    }
  }

  /* ---------- Panelen ---------- */
  function renderTabs() {
    const list = $('#town-tabs');
    const names = VIEW_TABS[view] || [];
    list.hidden = !names.length;
    list.replaceChildren(...names.map((name) => el('button', {
      type: 'button',
      role: 'tab',
      class: 'tab town-tab',
      id: `town-tab-${name}`,
      'data-tab': name,
      'aria-selected': String(tabs[view] === name),
      'aria-controls': 'town-body',
      tabindex: tabs[view] === name ? '0' : '-1',
      onclick: () => switchTab(name, true),
    }, t(`town.tabs.${name}`))));
    const body = $('#town-body');
    if (names.length) {
      body.setAttribute('role', 'tabpanel');
      body.setAttribute('aria-labelledby', `town-tab-${tabs[view]}`);
    } else {
      body.removeAttribute('role');
      body.removeAttribute('aria-labelledby');
    }
  }

  function switchTab(name, focus) {
    if (tabs[view] === name) return;
    tabs[view] = name;
    audio.play('click');
    $('#town-body').scrollTop = 0;
    render();
    if (focus) $(`#town-tab-${name}`)?.focus();
    sayTab();
  }

  function sayTab() {
    const key = `town.gm.tab.${tabs[view]}`;
    if (tRaw(key) != null) sayKey(key, {}, { speak: false });
  }

  function renderPanel() {
    renderTabs();
    const body = $('#town-body');
    const scroll = body.scrollTop;
    const parts = [];
    switch (view) {
      case 'square': parts.push(...squarePanel()); break;
      case 'forge': parts.push(...(tabs.forge === 'craft' ? craftPanel() : tabs.forge === 'upgrade' ? upgradePanel() : repairPanel())); break;
      case 'market': parts.push(...(tabs.market === 'buy' ? buyPanel() : tabs.market === 'sell' ? sellPanel() : apothecaryPanel())); break;
      case 'tavern': parts.push(...(tabs.tavern === 'bar' ? barPanel() : tabs.tavern === 'game' ? gamePanel() : recruitPanel())); break;
      case 'guild': parts.push(...guildPanel()); break;
      default: break;
    }
    body.replaceChildren(...parts);
    body.scrollTop = scroll;
  }

  function renderActions() {
    const box = $('#town-actions');
    box.replaceChildren(
      view === 'square'
        ? button(t('town.leave', { town: townName() }), leave, { key: 'leave', primary: true, small: false })
        : button(t('town.toSquare'), () => go('square'), { key: 'square', primary: true, small: false }),
      button(t('town.party'), () => ctx.openParty(), { key: 'party', small: false }),
    );
  }

  /** Rita om allt och behåll fokus på samma knapp (data-key) om den finns kvar. */
  function render() {
    if (!ctx?.isOpen()) return;
    const active = document.activeElement;
    const focusKey = active?.closest?.('#screen-town') ? active.dataset.key || null : null;
    const focusTab = active?.classList?.contains('town-tab') ? active.dataset.tab : null;
    $('#town-root').dataset.view = view;
    renderBar();
    renderScene();
    markScene();
    renderPanel();
    renderActions();
    if (focusKey) $(`#screen-town [data-key="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
    else if (focusTab) $(`#town-tab-${focusTab}`)?.focus({ preventScroll: true });
  }

  /* ---------- Gemensamma delar ---------- */
  function section(title, children, { cls = '', count = null } = {}) {
    return el('section', { class: `town-section${cls ? ` ${cls}` : ''}` }, [
      title ? el('h4', { class: 'town-section__title' }, [title, count != null ? el('span', { class: 'town-section__count', text: count }) : null]) : null,
      ...[].concat(children),
    ]);
  }

  function emptyLine(text) {
    return el('p', { class: 'town-empty', text });
  }

  /** En rad i en lista: bild, namn, beskrivning, pris och knappar. */
  function row({ item, title, sub = '', extra = null, price = null, actions = [], cls = '', key = null }) {
    return el('li', { class: `shop-row${cls ? ` ${cls}` : ''}`, 'data-row': key }, [
      item ? iconFor(item) : null,
      el('div', { class: 'shop-row__main' }, [
        el('span', { class: 'shop-row__name', text: title }),
        sub ? el('span', { class: 'shop-row__sub', text: sub }) : null,
        extra,
      ]),
      el('div', { class: 'shop-row__side' }, [
        price != null ? el('span', { class: 'shop-row__price', text: price }) : null,
        ...actions,
      ]),
    ]);
  }

  function chips(list) {
    return el('ul', { class: 'cost-chips', role: 'list' }, list.map((c) => el('li', { class: `cost-chip${c.missing ? ' is-missing' : c.ok ? ' is-ok' : ''}` }, [
      c.item ? iconFor({ id: c.item }, { small: true }) : null,
      el('span', { text: c.text }),
    ])));
  }

  /** Material: "Järntacka 1/2" och om det räcker. */
  function materialChips(materials, g = game()) {
    return Object.entries(materials).map(([id, n]) => {
      const have = g.materials[id] || 0;
      return { item: id, text: t('town.matNeed', { name: itemName(id), have, need: n }), missing: have < n, ok: have >= n };
    });
  }

  function filterBar(name, options, current, onPick) {
    return el('div', { class: 'town-filters', role: 'group', 'aria-label': t('town.filterLabel') }, options.map((opt) => el('button', {
      type: 'button',
      class: 'town-filter',
      'data-key': `filter:${name}:${opt}`,
      'aria-pressed': String(current === opt),
      onclick: () => { if (current !== opt) { audio.play('click'); onPick(opt); render(); } },
    }, t(`town.filters.${opt}`))));
  }

  /* ---------- Jämförelse i butiken och smedjan (1.0.0, efter speltest) ---------- */
  /** Föremålets värden som tydliga märken; beskrivningen står för sig under dem. */
  function statChips(id) {
    const desc = FOE.i18n.tRaw(`items.${id}.desc`);
    const parts = itemInfo(G.makeItem({ nextUid: 1 }, id)).split(' · ').filter((p) => p && p !== desc);
    return el('div', { class: 'shop-stats' }, [
      el('ul', { class: 'stat-chips', role: 'list' }, parts.map((p) => el('li', { class: 'stat-chip', text: p }))),
      typeof desc === 'string' ? el('p', { class: 'shop-desc', text: desc }) : null,
    ]);
  }

  /** Vapnets eller utrustningens värden som { nyckel: värde } (för jämförelsen). */
  function valuesOf(item) {
    if (!item) return {};
    const def = ITEMS[item.id];
    if (def.category === 'weapon') {
      if (def.type === 'staff') return { heal: def.heal || 0 };
      const w = G.weaponStats(item);
      return { mt: w.mt, hit: w.hit, crit: w.crit };
    }
    return { ...(def.bonus || {}), ...(def.derived || {}) };
  }

  /** Skillnaden mot det hjälten bär i samma plats: null = bär redan samma sak, [] = lika. */
  function deltas(u, id) {
    const def = ITEMS[id];
    const cur = u.equipment?.[D.SLOT_OF[def.category]];
    if (cur?.id === id) return null;
    const next = valuesOf(G.makeItem({ nextUid: 1 }, id));
    // ett vapen jämförs bara mot ett vapen av samma slag (stav mot stav, annars stridsvapen)
    const sameKind = cur && def.category === 'weapon' && (ITEMS[cur.id].type === 'staff') !== (def.type === 'staff');
    const now = sameKind ? {} : valuesOf(cur);
    const keys = [...new Set([...Object.keys(next), ...Object.keys(now)])];
    const label = (k) => (['mt', 'heal', 'hit', 'crit'].includes(k) ? t(`town.fit.stat.${k}`) : t(`stats.${k}`));
    return keys.map((k) => [label(k), (next[k] || 0) - (now[k] || 0)]).filter(([, v]) => v !== 0);
  }

  /** Vilka klasser föremålet är till för (när ingen i truppen kan bära det). */
  function needText(def) {
    if (def.category === 'weapon') {
      const of = (tier) => [...new Set(Object.entries(D.CLASSES).filter(([, c]) => c.tier === tier && c.weapons.includes(def.type)).map(([cid]) => t(`classes.${cid}`)))];
      const base = of(1);
      // ljusmagi m.fl. finns bara hos klasserna efter klassbytet
      return base.length ? t('town.fit.needClasses', { classes: base.join(', ') }) : t('town.fit.needPromoted', { classes: of(2).join(', ') });
    }
    return t(`town.fit.need.${def.category === 'shield' || def.category === 'focus' ? def.category : 'heavy'}`);
  }

  /** Raden "vem kan bära den": en bricka per hjälte med + och − mot det hen bär nu. */
  function fitBlock(id) {
    const def = ITEMS[id];
    if (!D.SLOT_OF[def.category]) return null; // drycker och material: alla kan använda dem
    const g = game();
    const order = [...g.party, ...Object.keys(g.roster).filter((h) => !g.party.includes(h))];
    const chips = [];
    let any = false;
    for (const h of order) {
      const u = g.roster[h];
      if (!u) continue;
      const check = G.canEquip(u, def);
      const name = el('span', { class: 'fit-chip__name', text: heroName(h) });
      if (check.ok) {
        any = true;
        const d = deltas(u, id);
        const parts = d === null ? [el('span', { class: 'fit-chip__same', text: t('town.fit.same') })]
          : !d.length ? [el('span', { class: 'fit-chip__same', text: t('town.fit.equal') })]
            : d.map(([k, v]) => el('span', { class: `delta ${v > 0 ? 'is-up' : 'is-down'}`, text: `${k} ${v > 0 ? '+' : '−'}${Math.abs(v)}` }));
        chips.push(el('li', { class: 'fit-chip' }, [name, ...parts]));
      } else if (check.reason === 'rankTooLow') {
        chips.push(el('li', { class: 'fit-chip is-later' }, [name, el('span', { text: t('town.fit.rank', { rank: check.rank }) })]));
      }
    }
    const list = chips.length ? el('ul', { class: 'fit-chips', role: 'list', 'aria-label': t('town.fit.label') }, chips) : null;
    if (any) return list;
    return el('div', { class: 'fit-warn', role: 'note' }, [el('strong', { text: t('town.fit.none') }), el('span', { text: needText(def) }), list]);
  }

  /** Kan någon i truppen (eller reserven) bära föremålet? Drycker och material: ja. */
  const anyoneCanUse = (id) => !D.SLOT_OF[ITEMS[id].category] || Object.values(game().roster).some((u) => G.canEquip(u, ITEMS[id]).ok);

  /** Värden och jämförelse för en vara (även byarnas butiker, js/serviceScreen.js). */
  const itemDetail = (id) => el('div', { class: 'shop-detail' }, [statChips(id), fitBlock(id)]);

  /** Får köpet gå vidare? Frågar först om ingen i truppen kan bära varan. */
  async function okToBuy(id) {
    if (anyoneCanUse(id) || !ctx.confirm) return true;
    return ctx.confirm(t('town.fit.confirmBuy', { item: itemName(id) }));
  }

  function materialsGrid() {
    const g = game();
    const entries = Object.entries(g.materials).filter(([, q]) => q > 0);
    if (!entries.length) return emptyLine(t('town.forge.noMaterials'));
    return el('ul', { class: 'bag-grid bag-grid--small town-mats', role: 'list' }, entries.map(([id, qty]) => el('li', { class: 'bag-cell', 'data-tip': itemName(id), title: `${itemName(id)} ×${qty}` }, [
      el('span', { class: 'bag-cell__icon' }, iconFor({ id }).firstChild),
      el('span', { class: 'bag-cell__qty', 'aria-hidden': 'true', text: `×${qty}` }),
      el('span', { class: 'visually-hidden', text: `${itemName(id)} ×${qty}` }),
    ])));
  }

  /* ---------- Torget ---------- */
  function squarePanel() {
    return [
      el('ul', { class: 'town-buildings', role: 'list' }, TOWN.BUILDING_ORDER.map((id) => el('li', {}, el('button', {
        type: 'button',
        class: 'town-building',
        'data-key': `building:${id}`,
        onclick: () => enter(id),
      }, [
        el('span', { class: 'town-building__name', text: t(`town.buildings.${id}`) }),
        el('span', { class: 'town-building__desc', text: t(`town.buildingDesc.${id}`) }),
      ])))),
    ];
  }

  /* ---------- Smedjan ---------- */
  const recipeGroup = (id) => {
    const c = ITEMS[id].category;
    return c === 'weapon' ? 'weapons' : c === 'ring' || c === 'necklace' ? 'jewelry' : c === 'material' ? 'materials' : 'gear';
  };

  function craftPanel() {
    const groups = ['weapons', 'gear', 'jewelry', 'materials'];
    const ids = Object.keys(RECIPES).filter((id) => recipeGroup(id) === filters.craft);
    const list = el('ul', { class: 'shop-list', role: 'list' }, ids.map((id) => {
      const st = T.craftStatus(game(), id);
      const r = RECIPES[id];
      const cost = [...materialChips(r.materials), { text: goldText(r.gold), missing: st.goldShort > 0 }];
      const reason = st.ok ? '' : reasonText(st);
      return row({
        item: { id }, key: id,
        title: itemName(id),
        extra: el('div', { class: 'shop-detail' }, [statChips(id), fitBlock(id), chips(cost)]),
        actions: [button(t('town.forge.craft'), () => doCraft(id), { key: `craft:${id}`, primary: st.ok, disabled: !st.ok, reason, aria: `${t('town.forge.craft')}: ${itemName(id)}${reason ? `. ${reason}` : ''}` })],
      });
    }));
    return [
      filterBar('craft', groups, filters.craft, (v) => { filters.craft = v; }),
      ids.length ? list : emptyLine(t('town.forge.noRecipes')),
      section(t('town.forge.materials'), materialsGrid(), { cls: 'town-section--mats' }),
    ];
  }

  function doCraft(id) {
    const r = T.craft(game(), id);
    if (!r.ok) return failed(r);
    done(t('town.forge.crafted', { item: itemName(id) }), 'equip');
  }

  function ownerText(w) {
    return w.owner ? t('town.forge.owner', { name: heroName(w.owner) }) : t('town.forge.inConvoy');
  }

  function upgradePanel() {
    const g = game();
    const ws = T.weapons(g);
    if (!ws.length) return [emptyLine(t('town.forge.noWeapons'))];
    const intro = el('p', { class: 'town-note', text: t('town.forge.upgradeHelp') });
    const list = el('ul', { class: 'shop-list', role: 'list' }, ws.map((w) => {
      const st = T.upgradeStatus(g, w.item.uid);
      const name = displayName(w.item);
      if (!st.ok && st.reason === 'maxed') {
        return row({ item: w.item, key: `u${w.item.uid}`, title: name, sub: ownerText(w), actions: [el('span', { class: 'shop-row__badge', text: t('town.forge.maxed') })] });
      }
      const now = G.weaponStats(w.item);
      const next = G.weaponStats({ ...w.item, plus: st.next });
      const gain = t('town.forge.gain', { plus: st.next, mt: now.mt, mt2: next.mt, crit: now.crit, crit2: next.crit });
      const cost = [...materialChips(st.cost.materials), { text: goldText(st.cost.gold), missing: st.goldShort > 0 }];
      const reason = st.ok ? '' : reasonText(st);
      return row({
        item: w.item, key: `u${w.item.uid}`,
        title: name,
        sub: `${ownerText(w)} · ${gain}${st.diamond ? ` · ${t('town.forge.diamondUsed')}` : ''}`,
        extra: chips(cost),
        actions: [button(t('town.forge.upgrade'), () => doUpgrade(w.item.uid), { key: `upgrade:${w.item.uid}`, primary: st.ok, disabled: !st.ok, reason, aria: `${t('town.forge.upgrade')}: ${name}${reason ? `. ${reason}` : ''}` })],
      });
    }));
    return [intro, list];
  }

  function doUpgrade(uid) {
    const g = game();
    const w = T.weapons(g).find((x) => x.item.uid === uid);
    const r = T.upgrade(g, uid);
    if (!r.ok) return failed(r);
    done(t(r.diamond ? 'town.forge.upgradedDiamond' : 'town.forge.upgraded', { item: itemName(w.item.id), plus: r.plus }), 'levelUp');
  }

  function repairPanel() {
    const g = game();
    const worn = T.weapons(g).filter((w) => T.repairCost(w.item) > 0);
    if (!worn.length) return [emptyLine(t('town.forge.noWorn'))];
    return [el('ul', { class: 'shop-list', role: 'list' }, worn.map((w) => {
      const cost = T.repairCost(w.item);
      const name = displayName(w.item);
      const reason = g.gold < cost ? reasonText({ reason: 'gold', need: cost - g.gold }) : '';
      return row({
        item: w.item, key: `r${w.item.uid}`,
        title: name,
        sub: `${ownerText(w)} · ${t('town.forge.durability', { uses: w.item.uses, max: ITEMS[w.item.id].uses })}`,
        price: goldText(cost),
        actions: [button(t('town.forge.repair'), () => doRepair(w.item.uid), { key: `repair:${w.item.uid}`, disabled: !!reason, reason, aria: `${t('town.forge.repair')}: ${name}, ${goldText(cost)}` })],
      });
    }))];
  }

  function doRepair(uid) {
    const g = game();
    const w = T.weapons(g).find((x) => x.item.uid === uid);
    const r = T.repair(g, uid);
    if (!r.ok) return failed(r);
    done(t('town.forge.repaired', { item: itemName(w.item.id), gold: goldText(r.cost) }), 'equip');
  }

  /* ---------- Marknaden ---------- */
  const ownedCount = (g, id) => {
    if (ITEMS[id].category === 'material') return g.materials[id] || 0;
    let n = g.convoy.filter((c) => c.id === id).reduce((s, c) => s + (c.qty || 1), 0);
    for (const u of Object.values(g.roster)) {
      for (const it of Object.values(u.equipment)) if (it?.id === id) n += 1;
      for (const it of u.consumables) if (it?.id === id) n += it.qty || 1;
    }
    return n;
  };

  function shopRows(ids) {
    const g = game();
    return el('ul', { class: 'shop-list', role: 'list' }, ids.map((id) => {
      const def = ITEMS[id];
      const owned = ownedCount(g, id);
      const short = def.price > g.gold;
      const fits = T.convoyFits(g, id, 1);
      // begränsat lager (Ödesdrycken): högst TOWN.LIMITED per stad och vecka
      const max = TOWN.LIMITED[id];
      const left = max != null ? T.stockLeft(g, town, id) : Infinity;
      const soldOut = left <= 0 ? reasonText({ reason: 'soldOut', days: T.restockIn(g) }) : '';
      const reason = soldOut || (short ? reasonText({ reason: 'gold', need: def.price - g.gold }) : !fits ? reasonText({ reason: def.category === 'material' || def.stack ? 'stackFull' : 'convoyFull' }) : '');
      const stock = max != null ? (left > 0 ? t('town.stock.left', { n: left, max }) : soldOut) : '';
      const local = TOWN.LOCAL[town] && Object.values(TOWN.LOCAL[town]).some((l) => l.includes(id)) ? t('town.local') : '';
      const sub = [local, stock, owned ? t('town.owned', { n: owned }) : ''].filter(Boolean).join(' · ');
      const unusable = !anyoneCanUse(id);
      return row({
        item: { id }, key: id,
        title: itemName(id),
        sub,
        extra: itemDetail(id),
        price: goldText(def.price),
        actions: [button(t('town.buy'), () => doBuy(id), { key: `buy:${id}`, disabled: !!reason, reason, aria: `${t('town.buy')}: ${itemName(id)}, ${goldText(def.price)}${unusable ? `. ${t('town.fit.none')}` : ''}${reason ? `. ${reason}` : ''}` })],
      });
    }));
  }

  function buyPanel() {
    return [
      filterBar('buy', TOWN.MARKET_TABS, filters.buy, (v) => { filters.buy = v; }),
      shopRows(TOWN.marketList(town, filters.buy)),
    ];
  }

  async function doBuy(id) {
    // ingen i truppen kan bära det: fråga först (t.ex. en åskbok utan magiker)
    if (!(await okToBuy(id))) return;
    const r = T.buy(game(), id, 1, { town });
    if (!r.ok) return failed(r);
    done(t('town.market.bought', { item: itemName(id), gold: goldText(r.cost) }), 'coin');
  }

  function sellPanel() {
    const g = game();
    const list = T.sellables(g);
    if (!list.length) return [emptyLine(t('town.market.nothingToSell'))];
    return [
      el('p', { class: 'town-note', text: t('town.market.sellHelp') }),
      el('ul', { class: 'shop-list', role: 'list' }, list.map((e) => {
        if (e.kind === 'material') {
          return row({
            item: { id: e.id }, key: `m:${e.id}`,
            title: `${itemName(e.id)} ×${e.qty}`,
            sub: ITEMS[e.id].sellFull ? t('town.market.fullPrice') : '',
            price: t('town.market.each', { gold: goldText(e.price) }),
            actions: [
              button(t('town.sell'), () => doSell({ material: e.id, qty: 1 }), { key: `sell:m:${e.id}`, aria: `${t('town.sell')}: ${itemName(e.id)}, ${goldText(e.price)}` }),
              e.qty > 1 ? button(t('town.sellAll'), () => doSell({ material: e.id, qty: e.qty }), { key: `sellall:m:${e.id}`, aria: `${t('town.sellAll')}: ${itemName(e.id)} ×${e.qty}, ${goldText(e.price * e.qty)}` }) : null,
            ],
          });
        }
        const name = displayName(e.item);
        return row({
          item: e.item, key: `i:${e.item.uid}`,
          title: e.item.qty > 1 ? `${name} ×${e.item.qty}` : name,
          sub: itemInfo(e.item),
          price: goldText(e.price),
          actions: [button(t('town.sell'), () => doSell({ uid: e.item.uid }), { key: `sell:i:${e.item.uid}`, aria: `${t('town.sell')}: ${name}, ${goldText(e.price)}` })],
        });
      })),
    ];
  }

  function doSell(what) {
    const g = game();
    const id = what.material || g.convoy.find((c) => c.uid === what.uid)?.id;
    const r = T.sell(g, what);
    if (!r.ok) return failed(r);
    done(t('town.market.sold', { item: itemName(id), qty: r.qty, gold: goldText(r.gold) }), 'coin');
  }

  /* ---------- Apoteket: bryggning ---------- */
  function apothecaryPanel() {
    const g = game();
    const slots = el('ol', { class: 'brew-slots', 'aria-label': t('town.apothecary.slotsLabel') }, [0, 1, 2].map((i) => {
      const id = brewSlots[i];
      return el('li', {}, el('button', {
        type: 'button',
        class: `brew-slot${id ? '' : ' is-empty'}`,
        'data-key': `brewslot:${i}`,
        'aria-label': id ? t('town.apothecary.removeIngredient', { name: itemName(id) }) : t('town.apothecary.emptySlot', { n: i + 1 }),
        onclick: () => { if (brewSlots[i]) { brewSlots.splice(i, 1); audio.play('cancel'); render(); } },
      }, id ? [iconFor({ id }), el('span', { class: 'brew-slot__name', text: itemName(id) })] : el('span', { class: 'brew-slot__plus', 'aria-hidden': 'true', text: '+' })));
    }));
    const used = (id) => brewSlots.filter((x) => x === id).length;
    const pick = el('ul', { class: 'brew-ingredients', role: 'list', 'aria-label': t('town.apothecary.ingredients') }, BREW_INGREDIENTS.map((id) => {
      const have = (g.materials[id] || 0) - used(id);
      const full = brewSlots.length >= 3;
      const reason = have <= 0 ? t('town.apothecary.noneLeft', { name: itemName(id) }) : full ? t('town.apothecary.full') : '';
      return el('li', {}, el('button', {
        type: 'button',
        class: 'brew-ingredient',
        'data-key': `ingredient:${id}`,
        'aria-disabled': reason ? 'true' : null,
        'aria-label': `${t('town.apothecary.add', { name: itemName(id) })} (${t('town.owned', { n: Math.max(0, have) })})${reason ? `. ${reason}` : ''}`,
        title: reason || null,
        onclick: () => {
          if (reason) { audio.play('cancel'); say(() => reason); return; }
          brewSlots.push(id);
          audio.play('click');
          render();
        },
      }, [iconFor({ id }, { small: true }), el('span', { class: 'brew-ingredient__name', text: itemName(id) }), el('span', { class: 'brew-ingredient__qty', text: `×${Math.max(0, have)}` })]));
    }));
    // förhandsvisning: känd blandning visar drycken, annars "?"
    let preview = t('town.apothecary.pickTwo');
    let canBrew = false;
    let reason = t('town.apothecary.pickTwo');
    if (brewSlots.length >= 2) {
      const key = brewKey(brewSlots);
      const known = !!BREWS[key];
      const st = T.brewStatus(g, brewSlots, { town });
      preview = known ? t('town.apothecary.becomes', { item: itemName(BREWS[key].result), gold: goldText(BREWS[key].fee) }) : t('town.apothecary.unknownMix');
      canBrew = st.ok || st.reason === 'noRecipe';
      reason = st.ok || st.reason === 'noRecipe' ? '' : reasonText(st);
    }
    return [
      section(t('town.apothecary.brewTitle'), [
        el('p', { class: 'town-note', text: t('town.apothecary.help') }),
        slots,
        el('p', { class: 'brew-preview', 'aria-live': 'polite', text: preview }),
        el('div', { class: 'brew-actions' }, [
          button(t('town.apothecary.brew'), doBrew, { key: 'brew', primary: canBrew, disabled: !canBrew, reason }),
          button(t('town.apothecary.clear'), () => { brewSlots = []; audio.play('cancel'); render(); }, { key: 'brewclear', disabled: !brewSlots.length }),
        ]),
        pick,
      ], { cls: 'town-section--brew' }),
      recipeSection(),
      section(t('town.apothecary.shopTitle'), shopRows(TOWN.APOTHECARY)),
    ];
  }

  /** Receptboken (js/recipeBook.js): alla recept, bären som behövs och en knapp som brygger direkt. */
  function recipeSection() {
    const g = game();
    const book = FOE.recipeBook.build(g, {
      town,
      h: { el, icon: (id, small) => iconFor({ id }, { small }), button },
      status: (mix) => T.brewStatus(g, mix, { town }),
      onBrew: (mix) => brewMix(mix),
      goldText,
    });
    return section(t('recipes.title'), [el('p', { class: 'town-note', text: t('recipes.help') }), book.list],
      { cls: 'town-section--recipes', count: t('recipes.readyCount', { n: book.ready, max: book.total }) });
  }

  function doBrew() { brewMix(brewSlots.slice()); }

  function brewMix(mix) {
    const g = game();
    const r = T.brew(g, mix, { town });
    if (!r.ok) {
      if (r.reason === 'noRecipe') {
        audio.play('cancel');
        const msg = t('town.apothecary.fizzle', { list: mix.map(itemName).join(' + ') });
        say(() => msg);
        ctx.announce(msg, { assertive: true });
        return;
      }
      return failed(r);
    }
    brewSlots = [];
    done(t(r.isNew ? 'town.apothecary.brewedNew' : 'town.apothecary.brewed', { item: itemName(r.result) }), r.isNew ? 'levelUp' : 'confirm');
  }

  /* ---------- Tavernan ---------- */
  function barPanel() {
    const g = game();
    const buff = T.activeBuff(g, 'drink');
    const rumorsLeft = TOWN.RUMORS.some((r) => !g.town.rumors.includes(r));
    const list = el('ul', { class: 'shop-list', role: 'list' }, TOWN.DRINKS.map((d) => {
      const isRumor = d.id === 'rumor';
      const active = buff && buff.id === d.buff;
      let reason = '';
      if (isRumor && !rumorsLeft) reason = t('town.reasons.noRumors');
      else if (active) reason = t('town.reasons.alreadyActive');
      else if (g.gold < d.price) reason = reasonText({ reason: 'gold', need: d.price - g.gold });
      const label = isRumor ? t('town.bar.ask') : t('town.bar.order');
      return row({
        key: d.id, cls: active ? 'is-active' : '',
        title: t(`town.drinks.${d.id}.name`),
        sub: active ? `${t(`town.drinks.${d.id}.effect`)} · ${t('town.bar.activeNow')}` : t(`town.drinks.${d.id}.effect`),
        price: goldText(d.price),
        actions: [button(label, () => (isRumor ? doRumor() : doOrder(d.id)), { key: `order:${d.id}`, disabled: !!reason, reason, aria: `${label}: ${t(`town.drinks.${d.id}.name`)}, ${goldText(d.price)}${reason ? `. ${reason}` : ''}` })],
      });
    }));
    return [
      el('p', { class: 'town-note', text: buff ? t('town.bar.current', { name: t(`town.drinks.${buff.id}.name`) }) : t('town.bar.help') }),
      list,
    ];
  }

  function doOrder(id) {
    const r = T.order(game(), id);
    if (!r.ok) return failed(r);
    done(t(r.replaced ? 'town.bar.orderedReplace' : 'town.bar.ordered', { name: t(`town.drinks.${id}.name`), old: r.replaced ? t(`town.drinks.${r.replaced}.name`) : '' }), 'coin');
  }

  function doRumor() {
    const r = T.rumor(game());
    if (!r.ok) return failed(r);
    done(t(`town.rumors.${r.id}`), 'coin');
  }

  /* ---------- Tavernan: spelbordet (steg 7, js/tavernGameScreen.js) ---------- */
  function gamePanel() {
    const g = game();
    const TGD = D.TAVERN_GAMES;
    const TGL = FOE.tavernGames;
    const id = TGL.gameAt(town);
    const def = TGD.GAMES[id];
    const left = TGL.roundsLeft(g, id);
    const name = t(`tavernGames.games.${id}.name`);
    const reason = left <= 0 ? t('tavernGames.reasons.noRounds', { name: def.opponent }) : '';
    const others = TGD.GAME_ORDER.filter((o) => o !== id).map((o) => el('li', {}, [
      el('strong', { text: t(`tavernGames.games.${o}.name`) }),
      ` · ${TGD.GAMES[o].towns.map((n) => D.WORLD.NODES[n].name).join(', ')}`,
    ]));
    return [
      el('p', { class: 'town-note', text: t('town.game.help') }),
      section(name, [
        el('p', { class: 'town-game__rules', text: t(`tavernGames.games.${id}.short`, { name: def.opponent }) }),
        el('ul', { class: 'town-game__facts', role: 'list' }, [
          el('li', { text: t('tavernGames.rounds', { n: left, max: TGD.LIMITS.roundsPerDay }) }),
          el('li', { text: t('tavernGames.cap', { amount: goldText(TGL.stakeCap(g, 'gold')) }) }),
        ]),
        button(t('town.game.sit', { name: def.opponent }), () => FOE.tavernGameScreen.open(id, { place: town, onClose: () => { render(); } }), {
          key: 'sit', primary: !reason, disabled: !!reason, reason, small: false,
        }),
      ]),
      section(t('town.game.othersTitle'), [
        el('ul', { class: 'town-rumors', role: 'list' }, others),
        el('p', { class: 'town-note', text: t('town.game.othersHelp') }),
      ]),
    ];
  }

  /* ---------- Tavernan: rekrytering ---------- */
  function pickHero(id) {
    selectedHero = id;
    if (view === 'tavern' && tabs.tavern !== 'recruit') tabs.tavern = 'recruit';
    audio.play('click');
    render();
    const def = ROSTER_BY_ID[id];
    say(() => t('town.recruit.intro', { name: def.name, epithet: def.epithet, cls: t(`classes.${def.classId}`) }), { speak: false });
    ctx.announce(`${def.name}, ${def.epithet}. ${t(`classes.${def.classId}`)}, ${t('battle.result.lv', { level: def.level })}. ${goldText(T.recruitPrice(id))}.`);
  }

  function heroCard(id) {
    const def = ROSTER_BY_ID[id];
    const u = G.createUnit({ nextUid: 1 }, id);
    const s = G.getStats(u);
    const g = game();
    const price = T.recruitPrice(id);
    const hired = !!g.roster[id];
    const reason = hired ? t('town.reasons.hired') : g.gold < price ? reasonText({ reason: 'gold', need: price - g.gold }) : '';
    const face = el('canvas', { class: 'recruit-card__face', width: 64, height: 64, 'aria-hidden': 'true' });
    R.drawPortrait(face, def, { crop: 'face' });
    const statKeys = ['hp', 'str', 'mag', 'skl', 'spd', 'lck', 'def', 'res', 'mov'];
    return el('article', { class: 'recruit-card', 'aria-labelledby': 'recruit-name' }, [
      el('div', { class: 'recruit-card__head' }, [
        face,
        el('div', {}, [
          el('h4', { class: 'recruit-card__name', id: 'recruit-name', text: t('party.heroTitle', { name: def.name, epithet: def.epithet }) }),
          el('p', { class: 'recruit-card__meta', text: `${t('party.levelClass', { level: def.level, className: t(`classes.${def.classId}`) })} · ${t('party.element', { element: t(`elements.${def.element}`) })}` }),
          el('p', { class: `recruit-card__rarity rarity--${def.rarity}`, text: t(`town.recruit.rarity.${def.rarity}`) }),
        ]),
      ]),
      el('dl', { class: 'recruit-card__stats' }, statKeys.flatMap((k) => [el('dt', { text: t(`stats.${k}`) }), el('dd', { text: String(s[k]) })])),
      el('p', { class: 'recruit-card__skill' }, [el('strong', { text: `${t('party.personalSkill')}: ` }), `${t(`skills.${def.signature}.name`)} – ${t(`skills.${def.signature}.desc`)}`]),
      el('div', { class: 'recruit-card__buy' }, [
        el('span', { class: 'shop-row__price', text: goldText(price) }),
        button(hired ? t('town.recruit.hired') : t('town.recruit.hire', { gold: goldText(price) }), () => doHire(id), { key: `hire:${id}`, primary: !reason, disabled: !!reason, reason, small: false }),
      ]),
    ]);
  }

  function recruitPanel() {
    const g = game();
    const list = T.lineup(g);
    if (!selectedHero || !list.some((e) => e.id === selectedHero)) selectedHero = (list.find((e) => !e.hired) || list[0])?.id || null;
    const rows = el('ul', { class: 'recruit-list', role: 'list' }, list.map((e) => {
      const def = ROSTER_BY_ID[e.id];
      const face = el('canvas', { class: 'recruit-row__face', width: 40, height: 40, 'aria-hidden': 'true' });
      R.drawPortrait(face, def, { crop: 'face' });
      return el('li', {}, el('button', {
        type: 'button',
        class: 'recruit-row',
        'data-key': `pick:${e.id}`,
        'aria-pressed': String(selectedHero === e.id),
        onclick: () => pickHero(e.id),
      }, [
        face,
        el('span', { class: 'recruit-row__text' }, [
          el('span', { class: 'recruit-row__name', text: def.name }),
          el('span', { class: 'recruit-row__sub', text: `${t(`classes.${def.classId}`)} · ${t('battle.result.lv', { level: def.level })}` }),
        ]),
        el('span', { class: 'recruit-row__price', text: e.hired ? t('town.recruit.hired') : goldText(T.recruitPrice(e.id)) }),
      ]));
    }));
    return [
      selectedHero ? heroCard(selectedHero) : null,
      section(t('town.recruit.today', { day: g.day }), rows),
      el('p', { class: 'town-note', text: t('town.recruit.help') }),
    ];
  }

  function doHire(id) {
    const r = T.hire(game(), id);
    if (!r.ok) return failed(r);
    stageView = null;
    done(t(r.inParty ? 'town.recruit.joined' : 'town.recruit.joinedReserve', { name: heroName(id), gold: goldText(r.price) }), 'levelUp');
  }

  /* ---------- Gillet ---------- */
  function guildPanel() {
    const g = game();
    const heard = TOWN.RUMORS.filter((r) => g.town.rumors.includes(r));
    // huvuduppdraget (js/story.js) och, i Oakhaven, anslagstavlan med sidouppdragen (js/bounty.js)
    const S = FOE.story;
    const nextId = S.next(g);
    const p = S.progress(g);
    const quest = nextId
      ? t('town.guild.mainQuestText', { n: p.chapter, name: t(`story.chapters.${p.chapter}.name`), done: p.done, total: p.total,
        text: t(`story.chapters.${p.chapter}.text`), place: D.WORLD.NODES[D.BATTLES[nextId].at].name || t(`world.kindsIndef.${D.WORLD.NODES[D.BATTLES[nextId].at].kind}`) })
      : t('town.guild.mainQuestDone');
    const board = D.BOUNTIES.BOARDS[town] ? el('div', { class: 'bounty-board' }) : null;
    if (board) FOE.bountyBoard.render(board, town, { getGame: game, persist: ctx.persist, announce: ctx.announce });
    return [
      section(t('town.guild.questTitle'), [
        el('p', { class: 'town-quest' }, [el('strong', { text: t('town.guild.mainQuest') }), ` ${quest}`]),
      ]),
      board ? section(t('bounty.boardTitle'), board) : null,
      section(t('town.guild.rumorsTitle'), heard.length
        ? el('ul', { class: 'town-rumors', role: 'list' }, heard.map((r) => el('li', { text: t(`town.rumors.${r}`) })))
        : emptyLine(t('town.guild.noRumors')), { count: t('town.recipes.count', { n: heard.length, max: TOWN.RUMORS.length }) }),
      section(t('town.guild.servicesTitle'), el('div', { class: 'town-services' }, [
        el('p', { class: 'town-note', text: t('town.guild.restHelp') }),
        ...['sleep', 'care'].map((kind) => {
          const price = TOWN.INN[kind];
          const reason = g.gold < price ? reasonText({ reason: 'gold', need: price - g.gold }) : '';
          return button(t(`town.guild.${kind}`, { gold: goldText(price) }), () => doRest(kind === 'care'), { key: `rest:${kind}`, disabled: !!reason, reason });
        }),
        el('p', { class: 'town-note', text: t('town.guild.partyHelp') }),
        button(t('town.guild.openParty'), () => ctx.openParty(), { key: 'guildparty' }),
        el('p', { class: 'town-note', text: t('town.guild.campHelp') }),
        button(t('town.guild.openCamp'), () => ctx.openCamp(), { key: 'guildcamp', primary: true }),
      ])),
    ].filter(Boolean);
  }

  function doRest(care) {
    const g = game();
    const r = T.stayNight(g, { care });
    if (!r.ok) return failed(r);
    stageView = null;
    const params = { day: g.day, weather: t(`weather.${g.currentWeather}`).toLocaleLowerCase(getLanguage()), gold: goldText(r.price) };
    const extra = care ? '' : r.hurt ? ` ${t('town.guild.restedHurt')}` : '';
    done(`${t(care ? 'town.guild.cared' : 'town.guild.rested', params)}${extra}`, 'coin');
  }

  /* ---------- Navigering ---------- */
  function enter(id) {
    audio.play('confirm');
    go(id);
  }

  function go(next) {
    view = next;
    brewSlots = [];
    $('#town-body').scrollTop = 0;
    render();
    FOE.app.updateMusic?.(); // krogen har en egen visa
    if (next === 'square') sayKey('town.gm.square', {}, { speak: false });
    else sayKey(`town.gm.enter.${next}`, {}, { speak: false });
    ctx.announce(view === 'square' ? t('town.squareLabel', { town: townName() }) : t(`town.buildings.${view}`));
    (view === 'square' ? $('#town-title') : $('.town-tab[aria-selected="true"]') || $('#town-title'))?.focus({ preventScroll: true });
  }

  function leave() {
    audio.play('cancel');
    ctx.leave();
  }

  /**
   * Öppna Oakhaven. at = byggnaden att börja i (efter truppskärmen kommer man
   * tillbaka dit man var).
   */
  function open({ resume = false, town: at = null } = {}) {
    // utan angiven stad: den stad truppen står i (annars ligger den förra kvar, t.ex. efter truppskärmen)
    const want = at || (resume ? null : game()?.location);
    if (want && TOWN.SQUARES[want]) town = want;
    if (!resume) {
      view = 'square';
      brewSlots = [];
      sayKey(town === 'oakhaven' ? 'town.gm.welcome' : `town.gm.welcomeTown.${town}`, {}, { speak: false });
    } else if (gmText) {
      FOE.narrative.set($('#town-gm-text'), gmText());
    }
    stageView = null;
    render();
  }

  function close() {}

  function onKey(e) {
    if (!ctx?.isOpen() || e.defaultPrevented) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && view !== 'square') {
      e.preventDefault();
      audio.play('cancel');
      go('square');
      return;
    }
    // piltangenter mellan flikarna
    const tab = e.target.closest?.('.town-tab');
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End')) {
      e.preventDefault();
      const names = VIEW_TABS[view];
      const i = names.indexOf(tab.dataset.tab);
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? names.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + names.length) % names.length;
      switchTab(names[j], true);
    }
  }

  function init(c) {
    ctx = c;
    document.addEventListener('keydown', onKey);
  }

  /** Rita om (språkbyte, nya bilder). */
  function refresh() {
    if (!ctx?.isOpen()) return;
    stageView = null;
    render();
    if (gmText) FOE.narrative.set($('#town-gm-text'), gmText());
  }

  FOE.townScreen = { init, open, close, render: refresh, itemDetail, anyoneCanUse, okToBuy, get view() { return view; } };
})(window.FOE = window.FOE || {});
