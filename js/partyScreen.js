/**
 * partyScreen.js – Truppen / karaktärsvyn (konceptbild 7 och 12).
 *
 * Visar rostern, stats, utrustning med förrådskista, förbrukningsplatser,
 * signatur-skill + Slot A/B och vapenbehärskning. Utrustning och skills kan
 * bytas här; varje ändring rapporteras via onChange så att main.js sparar.
 */
(function (FOE) {
  'use strict';

  const { t, getLanguage } = FOE.i18n;
  const G = FOE.game;
  const { ITEMS, SKILLS, ROSTER, ROSTER_BY_ID, EQUIP_SLOTS, CONSUMABLE_SLOTS, CONVOY_CAPACITY, MAX_ACTIVE_PARTY, SLOT_OF, LEVELS } = FOE.data;
  const { drawPortrait, drawItemIcon } = FOE.renderer;
  const { audio } = FOE;

  const ELEMENT_COLOR = { fire: '#d0502a', water: '#3a7ad0', wind: '#3aa060', earth: '#a07a3a', light: '#e0c040', dark: '#7a4ab0' };
  const TYPE_ICON = {
    sword: 'iron_sword', lance: 'iron_lance', axe: 'iron_axe', bow: 'iron_bow',
    anima: 'fire_tome', light: 'glimmer', dark: 'shadow_tome', staff: 'heal_staff',
  };
  const STAT_ORDER = ['str', 'mag', 'skl', 'spd', 'lck', 'def', 'res', 'mov'];

  const $ = (sel) => document.querySelector(sel);

  /** Litet DOM-hjälpverktyg: el('li', { class: 'x', onclick }, [barn…]). */
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'style') for (const [prop, val] of Object.entries(v)) node.style.setProperty(prop, val);
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of [].concat(children)) if (c != null) node.append(c);
    return node;
  }

  const fmt = (n) => new Intl.NumberFormat(getLanguage()).format(n);
  const itemName = (id) => t(`items.${id}.name`);
  const skillName = (id) => t(`skills.${id}.name`);
  const skillDesc = (id) => t(`skills.${id}.desc`);
  const className = (id) => t(`classes.${id}`);

  function iconCanvas(itemId) {
    const c = el('canvas', { width: 12, height: 12, 'aria-hidden': 'true' });
    drawItemIcon(c, itemId);
    return c;
  }

  /** Kort beskrivning av ett föremål (stats, hållbarhet, effekt). */
  function itemInfo(item) {
    const def = ITEMS[item.id];
    const parts = [];
    if (def.category === 'weapon') {
      const w = G.weaponStats(item);
      parts.push(t(`weaponTypes.${def.type}`), t('itemInfo.rank', { rank: def.rank }));
      if (def.type === 'staff') {
        if (def.heal) parts.push(t('itemInfo.heal', { value: def.heal }));
      } else {
        parts.push(t('itemInfo.mt', { value: w.mt }), t('itemInfo.hit', { value: w.hit }), t('itemInfo.crit', { value: w.crit }));
      }
      if (def.rangeMagHalf) parts.push(t('itemInfo.rangeMag'));
      else parts.push(def.range[0] === def.range[1] ? t('itemInfo.rangeSingle', { min: def.range[0] }) : t('itemInfo.range', { min: def.range[0], max: def.range[1] }));
      parts.push(t('itemInfo.uses', { uses: item.uses, max: def.uses }));
      if (def.effective) parts.push(t('itemInfo.effective'));
    } else if (def.bonus) {
      for (const [stat, v] of Object.entries(def.bonus)) {
        parts.push(t('itemInfo.bonus', { sign: v >= 0 ? '+' : '−', value: Math.abs(v), stat: t(`stats.${stat}`) }));
      }
    }
    if (def.category === 'consumable' && def.heal && def.heal !== 'full') parts.push(t('itemInfo.heal', { value: def.heal }));
    const desc = FOE.i18n.tRaw(`items.${item.id}.desc`);
    if (typeof desc === 'string') parts.push(desc);
    if (item.qty > 1) parts.push(t('itemInfo.quantity', { qty: item.qty }));
    return parts.join(' · ');
  }

  function displayName(item) {
    return `${itemName(item.id)}${item.plus ? ` +${item.plus}` : ''}`;
  }

  /* ======================================================================= */

  const ui = {
    heroId: null,
    tab: 'equipment',
    selected: null,     // { kind: 'equip', slot } | { kind: 'consumable', index }
    skillSlot: 'slotA',
    skillTab: 'all',
  };
  let ctx = null;       // { getGame, onChange, announce }

  function unit() {
    const game = ctx.getGame();
    return game?.roster[ui.heroId] || null;
  }

  function changed(message, sound = 'equip') {
    audio.play(sound);
    ctx.onChange();
    render();
    if (message) ctx.announce(message);
  }

  /* ---------- Rubrik och hjältelista ---------- */
  function renderHeader(game) {
    $('#party-day').textContent = t('party.dayInfo', { day: game.day, time: t(`times.${game.timeOfDay}`) });
    $('#party-active').textContent = t('party.activeParty', { count: game.party.length, max: MAX_ACTIVE_PARTY });
    $('#party-gold').textContent = t('party.gold', { gold: fmt(game.gold) });
  }

  function renderHeroList(game) {
    const list = $('#hero-list');
    list.replaceChildren();
    const ids = ROSTER.map((c) => c.id).filter((id) => game.roster[id]);
    for (const id of ids) {
      const def = ROSTER_BY_ID[id];
      const portrait = el('canvas', { width: 32, height: 32, 'aria-hidden': 'true' });
      drawPortrait(portrait, def);
      const inParty = game.party.includes(id);
      const btn = el('button', {
        type: 'button',
        class: 'hero-btn',
        'aria-current': id === ui.heroId ? 'true' : 'false',
        'aria-label': `${def.name}, ${def.epithet}${inParty ? ` – ${t('party.inParty')}` : ''}`,
        'data-hero': id,
        onclick: () => selectHero(id),
      }, [portrait, el('span', { text: def.name }), el('span', { class: 'hero-btn__party', 'aria-hidden': 'true', text: inParty ? '★' : '' })]);
      list.append(el('li', {}, btn));
    }
  }

  /* ---------- Karaktärskort och stats ---------- */
  function renderHeroCard(u) {
    const def = ROSTER_BY_ID[u.id];
    drawPortrait($('#hero-portrait'), def);
    $('#hero-name').textContent = def.name;
    $('#hero-epithet').textContent = def.epithet;
    $('#hero-class').textContent = `${t('party.levelClass', { level: u.level, className: className(u.classId) })} · ${t('party.tier', { tier: G.tierOf(u) })}`;
    const elTag = $('#hero-element');
    elTag.textContent = t('party.element', { element: t(`elements.${def.element}`) });
    elTag.style.setProperty('--el', ELEMENT_COLOR[def.element]);

    const meter = $('#hero-xp');
    const capped = G.isLevelCapped(u);
    const pct = capped ? 100 : u.xp;
    meter.setAttribute('aria-valuenow', String(pct));
    const label = capped ? (u.level >= LEVELS.MAX_LEVEL ? t('party.xpMax') : t('party.xpCapped')) : t('party.xp', { xp: u.xp, max: LEVELS.XP_PER_LEVEL });
    meter.setAttribute('aria-label', label);
    $('#hero-xp-label').textContent = label;
    $('#hero-xp-fill').style.setProperty('--pct', `${pct}%`);

    const promo = G.promotionOptions(u);
    const note = $('#hero-promotion');
    note.hidden = promo.length === 0;
    if (promo.length) note.textContent = t('party.promotionReady', { classes: promo.map(className).join(', ') });

    $('#hero-bio').textContent = t(`characters.${u.id}.bio`);
  }

  function renderStats(u) {
    const d = G.getDerived(u);
    const s = d.stats;
    const hp = $('#hero-hp');
    hp.replaceChildren(
      el('span', { text: t('stats.hp') }),
      el('span', { class: 'hp-row__bar', 'aria-hidden': 'true' }, el('span', { style: { '--pct': `${Math.round((u.hp / s.hp) * 100)}%` } })),
      el('span', { text: `${u.hp}/${s.hp}`, 'aria-label': `${t('statsLong.hp')} ${u.hp} / ${s.hp}` }),
    );

    const list = $('#stat-list');
    list.replaceChildren();
    const add = (key, value, base) => {
      const diff = base == null ? 0 : value - base;
      list.append(el('div', {}, [
        el('dt', {}, el('abbr', { title: t(`statsLong.${key}`), text: t(`stats.${key}`) })),
        el('dd', { class: diff > 0 ? 'is-bonus' : diff < 0 ? 'is-malus' : null, text: value == null ? '–' : String(value) }),
      ]));
    };
    for (const k of STAT_ORDER) add(k, s[k], k === 'mov' ? G.classOf(u).mov : u.stats[k]);
    add('atk', d.attack);
    add('hit', d.hit);
    add('crit', d.crit == null ? null : `${d.crit} %`);
    add('avoid', `${d.avoid} %`);
  }

  /* ---------- Utrustning och förrådskista ---------- */
  function slotButton({ label, item, selected, onclick, compact }) {
    const icon = el('span', { class: 'slot-btn__icon' }, item ? iconCanvas(item.id) : null);
    const name = item ? displayName(item) : t('party.empty');
    const meta = item ? itemInfo(item) : '';
    const text = compact
      ? [el('span', { class: 'slot-btn__item', text: item ? (item.qty > 1 ? `×${item.qty}` : '') : t('party.empty') })]
      : [el('span', {}, [
          el('span', { class: 'slot-btn__label', text: label }),
          el('span', { class: 'slot-btn__item', text: name }),
          meta ? el('span', { class: 'slot-btn__meta', text: meta }) : null,
        ])];
    return el('button', {
      type: 'button',
      class: 'slot-btn',
      'aria-pressed': selected ? 'true' : 'false',
      'aria-label': `${label}: ${name}${meta ? `. ${meta}` : ''}`,
      title: compact && item ? `${name} – ${meta}` : null,
      onclick,
    }, [icon, ...text]);
  }

  function isSelected(kind, key) {
    const s = ui.selected;
    return !!s && s.kind === kind && (kind === 'equip' ? s.slot === key : s.index === key);
  }

  function toggleSelect(sel, label) {
    const same = ui.selected && ui.selected.kind === sel.kind && (sel.kind === 'equip' ? ui.selected.slot === sel.slot : ui.selected.index === sel.index);
    ui.selected = same ? null : sel;
    audio.play('click');
    renderEquipment(unit(), ctx.getGame());
    if (ui.selected) ctx.announce(t('party.slotSelected', { slot: label }));
    restoreFocus(`[aria-label^="${CSS.escape(label)}"]`);
  }

  /** Kan föremålet läggas i den valda platsen? null om ingen plats är vald. */
  function fitsSelected(u, item) {
    const def = ITEMS[item.id];
    if (!ui.selected) return null;
    if (ui.selected.kind === 'consumable') return def.category === 'consumable' ? { ok: true } : { ok: false, reason: 'notEquippable' };
    if (SLOT_OF[def.category] !== ui.selected.slot) return { ok: false, reason: 'notEquippable' };
    return G.canEquip(u, def);
  }

  function renderEquipment(u, game) {
    const slots = $('#equip-slots');
    slots.replaceChildren();
    for (const slot of EQUIP_SLOTS) {
      const label = t(`slots.${slot}`);
      slots.append(el('li', {}, slotButton({
        label, item: u.equipment[slot], selected: isSelected('equip', slot),
        onclick: () => toggleSelect({ kind: 'equip', slot }, label),
      })));
    }

    const cons = $('#consumable-slots');
    cons.replaceChildren();
    for (let i = 0; i < CONSUMABLE_SLOTS; i++) {
      const label = t('slots.consumable', { n: i + 1 });
      cons.append(el('li', {}, slotButton({
        label, item: u.consumables[i], selected: isSelected('consumable', i), compact: true,
        onclick: () => toggleSelect({ kind: 'consumable', index: i }, label),
      })));
    }

    // "Ta av" för vald plats
    const hint = $('#equip-hint');
    hint.parentElement.querySelector('.equip-actions')?.remove();
    const selItem = ui.selected && (ui.selected.kind === 'equip' ? u.equipment[ui.selected.slot] : u.consumables[ui.selected.index]);
    if (selItem) {
      hint.before(el('div', { class: 'equip-actions' }, el('button', {
        type: 'button', class: 'btn btn--small', text: `${t('party.unequip')}: ${displayName(selItem)}`,
        onclick: () => {
          const r = ui.selected.kind === 'equip' ? G.unequip(game, u, ui.selected.slot) : G.unequipConsumable(game, u, ui.selected.index);
          if (!r.ok) return fail(r);
          changed(t('party.unequipped', { item: displayName(selItem) }), 'cancel');
        },
      })));
    }

    // Förrådskista
    $('#convoy-count').textContent = t('party.convoyCount', { count: game.convoy.length, max: CONVOY_CAPACITY });
    const grid = $('#convoy-grid');
    grid.replaceChildren();
    let matches = 0;
    for (const item of game.convoy) {
      const fit = fitsSelected(u, item);
      if (fit?.ok) matches++;
      const info = itemInfo(item);
      const reason = fit && !fit.ok ? t(`equip.reasons.${fit.reason}`, { rank: fit.rank }) : '';
      grid.append(el('li', {}, el('button', {
        type: 'button',
        class: `item-cell${fit?.ok ? ' is-match' : ''}`,
        'aria-disabled': fit && !fit.ok ? 'true' : null,
        'aria-label': `${displayName(item)}. ${info}${reason ? `. ${reason}` : ''}`,
        title: `${displayName(item)} – ${info}`,
        onclick: () => equipItem(u, game, item),
      }, [
        el('span', { class: 'item-cell__icon' }, iconCanvas(item.id)),
        item.qty > 1 ? el('span', { class: 'item-cell__qty', 'aria-hidden': 'true', text: `×${item.qty}` }) : null,
        item.plus ? el('span', { class: 'item-cell__plus', 'aria-hidden': 'true', text: `+${item.plus}` }) : null,
      ])));
    }
    if (game.convoy.length === 0) grid.append(el('li', { class: 'empty-note', text: t('party.convoyEmpty') }));
    else if (ui.selected && matches === 0) grid.append(el('li', { class: 'empty-note', text: t('party.convoyNoFit') }));

    // Material
    const mats = $('#material-grid');
    mats.replaceChildren();
    const entries = Object.entries(game.materials).filter(([, q]) => q > 0);
    for (const [id, qty] of entries) {
      const label = `${itemName(id)} ×${qty}`;
      mats.append(el('li', { class: 'item-cell item-cell--static', title: label }, [
        el('span', { class: 'item-cell__icon' }, iconCanvas(id)),
        el('span', { class: 'item-cell__qty', 'aria-hidden': 'true', text: `×${qty}` }),
        el('span', { class: 'visually-hidden', text: label }),
      ]));
    }
    if (entries.length === 0) mats.append(el('li', { class: 'empty-note', text: t('party.materialsEmpty') }));
  }

  function fail(result) {
    audio.play('cancel');
    ctx.announce(t(`equip.reasons.${result.reason}`, { rank: result.rank }), { assertive: true });
  }

  function equipItem(u, game, item) {
    const def = ITEMS[item.id];
    const name = displayName(item);
    let result;
    if (def.category === 'consumable') {
      let index = ui.selected?.kind === 'consumable' ? ui.selected.index : u.consumables.findIndex((c) => !c);
      if (index < 0) index = 0;
      result = G.equipConsumable(game, u, item.uid, index);
    } else {
      if (ui.selected?.kind === 'equip' && SLOT_OF[def.category] !== ui.selected.slot) return fail({ reason: 'notEquippable' });
      if (ui.selected?.kind === 'consumable') return fail({ reason: 'notEquippable' });
      result = G.equipFromConvoy(game, u, item.uid);
    }
    if (!result.ok) return fail(result);
    ui.selected = null;
    changed(t('party.equipped', { name: ROSTER_BY_ID[u.id].name, item: name }));
  }

  /* ---------- Skills ---------- */
  function skillCard(id, { kicker, pressed, disabled, state, signature, onclick }) {
    const name = id ? skillName(id) : t('party.empty');
    const desc = id ? skillDesc(id) : '';
    return el(signature ? 'div' : 'button', {
      type: signature ? null : 'button',
      class: `skill-card${signature ? ' skill-card--signature' : ''}`,
      'aria-pressed': signature || pressed == null ? null : String(pressed),
      'aria-disabled': disabled ? 'true' : null,
      onclick,
    }, [
      el('span', { class: 'skill-card__badge', 'aria-hidden': 'true', text: id ? name.charAt(0) : '–' }),
      el('span', {}, [
        kicker ? el('span', { class: 'skill-card__kicker', text: kicker }) : null,
        el('span', { class: 'skill-card__name', text: name }),
        desc ? el('span', { class: 'skill-card__desc', text: desc }) : null,
      ]),
      state ? el('span', { class: state.locked ? 'skill-card__lock' : 'skill-card__state', text: state.text }) : null,
    ]);
  }

  function unlockText(unlock) {
    if (!unlock) return '';
    const level = unlock.type === 'element' ? G.ELEMENT_SKILL_LEVEL : unlock.level;
    return t(`skillUnlock.${unlock.type}`, { level });
  }

  function renderSkills(u) {
    const def = ROSTER_BY_ID[u.id];
    const slots = $('#skill-slots');
    slots.replaceChildren(el('li', {}, skillCard(def.signature, { kicker: t('party.signatureLocked'), signature: true })));
    for (const slot of ['slotA', 'slotB']) {
      const label = t(`party.${slot}`);
      slots.append(el('li', {}, skillCard(u.skills[slot], {
        kicker: label,
        pressed: ui.skillSlot === slot,
        onclick: () => {
          ui.skillSlot = slot;
          audio.play('click');
          renderSkills(u);
          restoreFocus(`#skill-slots li:nth-child(${slot === 'slotA' ? 2 : 3}) button`);
        },
      })));
    }
    const current = u.skills[ui.skillSlot];
    if (current) {
      slots.append(el('li', {}, el('button', {
        type: 'button', class: 'btn btn--small', text: `${t('party.unequip')}: ${skillName(current)}`,
        onclick: () => {
          G.unequipSkill(u, ui.skillSlot);
          changed(t('party.skillRemoved', { slot: t(`party.${ui.skillSlot}`) }), 'cancel');
        },
      })));
    }

    // Underflikar
    const tabs = $('#skill-tabs');
    tabs.replaceChildren();
    const tabDefs = [
      ['class', t('party.skillTabClass')],
      ['camp', t('party.skillTabCamp')],
      ['element', t('party.skillTabElement', { element: t(`elements.${def.element}`) })],
      ['all', t('party.skillTabAll')],
    ];
    for (const [key, label] of tabDefs) {
      tabs.append(el('button', {
        type: 'button', role: 'tab', class: 'subtab', 'data-key': key,
        'aria-selected': String(ui.skillTab === key), tabindex: ui.skillTab === key ? '0' : '-1',
        'aria-controls': 'skill-list', text: label,
        onclick: () => { ui.skillTab = key; audio.play('click'); renderSkills(u); restoreFocus(`#skill-tabs [data-key="${key}"]`); },
      }));
    }

    const list = $('#skill-list');
    list.replaceChildren();
    const skills = G.skillList(u).filter((s) => ui.skillTab === 'all' || s.category === ui.skillTab);
    for (const s of skills) {
      const inSlot = u.skills.slotA === s.id ? 'A' : u.skills.slotB === s.id ? 'B' : null;
      const state = inSlot
        ? { text: `${t('party.skillActive')} (${inSlot})` }
        : s.unlocked ? null : { locked: true, text: `🔒 ${unlockText(s.unlock)}` };
      list.append(el('li', {}, skillCard(s.id, {
        pressed: !!inSlot,
        disabled: !s.unlocked,
        state,
        onclick: () => {
          const r = G.equipSkill(u, ui.skillSlot, s.id);
          if (!r.ok) return fail(r);
          changed(t('party.skillEquipped', { skill: skillName(s.id), slot: t(`party.${ui.skillSlot}`) }));
        },
      })));
    }
    if (skills.length === 0) list.append(el('li', { class: 'empty-note', text: t('party.skillsNone') }));
  }

  /* ---------- Signatur och vapenranker ---------- */
  function renderExtra(u) {
    const def = ROSTER_BY_ID[u.id];
    $('#signature-skill').replaceChildren(
      el('span', { class: 'skill-card__badge', 'aria-hidden': 'true', text: skillName(def.signature).charAt(0) }),
      el('span', {}, [el('strong', { text: skillName(def.signature) }), el('br'), el('span', { text: skillDesc(def.signature) })]),
    );
    const ranks = $('#rank-list');
    ranks.replaceChildren();
    for (const [type, exp] of Object.entries(u.weaponExp)) {
      const p = G.rankProgress(exp);
      const label = t('party.rankProgress', { type: t(`weaponTypes.${type}`), rank: p.rank });
      ranks.append(el('li', { 'aria-label': label }, [
        iconCanvas(TYPE_ICON[type]),
        el('span', {}, [el('span', { text: t(`weaponTypes.${type}`) }), el('span', { class: 'rank-bar', 'aria-hidden': 'true' }, el('span', { style: { '--pct': `${p.pct}%` } }))]),
        el('span', { class: 'rank-letter', 'aria-hidden': 'true', text: p.rank }),
      ]));
    }
  }

  /* ---------- Flikar ---------- */
  function setTab(tab, { focus = false } = {}) {
    ui.tab = tab;
    for (const [key, id] of [['equipment', 'tab-equipment'], ['skills', 'tab-skills']]) {
      const btn = document.getElementById(id);
      const on = key === tab;
      btn.setAttribute('aria-selected', String(on));
      btn.tabIndex = on ? 0 : -1;
      document.getElementById(btn.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) btn.focus();
    }
  }

  /** Piltangenter mellan flikar (WAI-ARIA tabs). */
  function bindTablistKeys(tablist, onMove) {
    tablist.addEventListener('keydown', (e) => {
      const tabs = [...tablist.querySelectorAll('[role="tab"]')];
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const key = e.key.toLowerCase();
      let next = null;
      if (key === 'arrowright' || key === 'd' || key === 'arrowdown') next = (i + 1) % tabs.length;
      if (key === 'arrowleft' || key === 'a' || key === 'arrowup') next = (i - 1 + tabs.length) % tabs.length;
      if (key === 'home') next = 0;
      if (key === 'end') next = tabs.length - 1;
      if (next == null) return;
      e.preventDefault();
      onMove(tabs[next]);
    });
  }

  /** Behåll fokus efter omritning (elementen byts ut). */
  function restoreFocus(selector) {
    requestAnimationFrame(() => document.querySelector(selector)?.focus());
  }

  /* ---------- Publikt ---------- */
  function selectHero(id, { silent = false } = {}) {
    if (ui.heroId !== id) {
      ui.heroId = id;
      ui.selected = null;
      if (!silent) audio.play('click');
    }
    render();
    if (!silent) restoreFocus(`#hero-list [data-hero="${id}"]`);
  }

  function render() {
    const game = ctx?.getGame();
    if (!game) return;
    if (!ui.heroId || !game.roster[ui.heroId]) ui.heroId = game.party[0] || Object.keys(game.roster)[0];
    const u = unit();
    renderHeader(game);
    renderHeroList(game);
    renderHeroCard(u);
    renderStats(u);
    renderEquipment(u, game);
    renderSkills(u);
    renderExtra(u);
    setTab(ui.tab);
  }

  function init(options) {
    ctx = options;
    const tablist = document.querySelector('.tabs[role="tablist"]');
    tablist.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab) return;
      setTab(tab.id === 'tab-skills' ? 'skills' : 'equipment');
      audio.play('click');
    });
    bindTablistKeys(tablist, (tab) => { setTab(tab.id === 'tab-skills' ? 'skills' : 'equipment', { focus: true }); audio.play('click'); });
    bindTablistKeys($('#skill-tabs'), (tab) => tab.click());

    // Piltangenter i hjältelistan
    $('#hero-list').addEventListener('keydown', (e) => {
      const buttons = [...document.querySelectorAll('#hero-list .hero-btn')];
      const i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      const key = e.key.toLowerCase();
      let next = null;
      if (key === 'arrowright' || key === 'd') next = (i + 1) % buttons.length;
      if (key === 'arrowleft' || key === 'a') next = (i - 1 + buttons.length) % buttons.length;
      if (next == null) return;
      e.preventDefault();
      buttons[next].focus();
    });
  }

  FOE.partyScreen = { init, render, selectHero, itemInfo };
})(window.FOE = window.FOE || {});
