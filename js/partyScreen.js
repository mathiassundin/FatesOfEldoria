/**
 * partyScreen.js – Truppen / karaktärsvyn (konceptbild 7 och 12).
 *
 * Flik Utrustning (konceptbild 7): stort porträtt i pergamentram med
 * namnplatta, helfigur och stats till vänster; platser | förrådskista,
 * personlig skill och vapenbehärskning till höger.
 * Flik Färdigheter (konceptbild 12): kompakt kort (porträtt, EXP, figur,
 * HP/STR/DEF/SPD) och aktiva skills (signatur + Slot A/B) till vänster;
 * tillgängliga skills med underflikar till höger.
 * Längst ner: guld och Utrusta / Ta av (Avaktivera) / Återställ / Tillbaka.
 *
 * Flödet följer konceptbild 12: första klicket väljer (och visar info),
 * andra klicket eller "Utrusta" utrustar. "Återställ" ångrar allt sedan
 * vyn öppnades. Varje ändring rapporteras via onChange så att main.js sparar.
 */
(function (FOE) {
  'use strict';

  const { t, getLanguage } = FOE.i18n;
  const G = FOE.game;
  const { ITEMS, ROSTER, ROSTER_BY_ID, EQUIP_SLOTS, CONSUMABLE_SLOTS, CONVOY_CAPACITY, MAX_ACTIVE_PARTY, SLOT_OF, LEVELS } = FOE.data;
  const { drawPortrait, drawFigure, drawItemIcon, drawSkillIcon, decorateItemIcon } = FOE.renderer;
  const { audio } = FOE;

  const ELEMENT_COLOR = { fire: '#d0502a', water: '#3a7ad0', wind: '#3aa060', earth: '#a07a3a', light: '#e0c040', dark: '#7a4ab0' };
  const TYPE_ICON = {
    sword: 'iron_sword', lance: 'iron_lance', axe: 'iron_axe', bow: 'iron_bow',
    anima: 'fire_tome', light: 'glimmer', dark: 'shadow_tome', staff: 'heal_staff',
  };
  /* Två kolumner som i konceptbild 7: STR/SKILL, MAG/LCK, DEF/MOVE, SPD/CRIT, RES/AVOID, ATK/HIT */
  const STAT_ORDER = ['str', 'skl', 'mag', 'lck', 'def', 'mov', 'spd', 'crit', 'res', 'avoid', 'atk', 'hit'];
  const BAG_MIN_CELLS = 25;
  const BAG_COLUMNS = 5;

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

  function itemCanvas(itemId) {
    const c = el('canvas', { width: 12, height: 12, 'aria-hidden': 'true' });
    drawItemIcon(c, itemId);
    return c;
  }
  function skillIcon(skillId) {
    const c = el('canvas', { width: 12, height: 12, 'aria-hidden': 'true' });
    drawSkillIcon(c, skillId);
    return el('span', { class: 'skill-icon' }, c);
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
      for (const [stat, v] of Object.entries({ ...def.bonus, ...(def.derived || {}) })) {
        parts.push(t('itemInfo.bonus', { sign: v >= 0 ? '+' : '−', value: Math.abs(v), stat: t(`stats.${stat}`) }));
      }
      if (def.heavy) parts.push(t('itemInfo.heavy'));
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
    slot: null,        // målplats: { kind: 'equip', slot } | { kind: 'consumable', index }
    itemUid: null,     // markerat föremål i förrådskistan
    skillSlot: 'slotA',
    skillId: null,     // markerad skill i listan
    skillTab: 'all',
  };
  let ctx = null;      // { getGame, onChange, announce, onBack }
  let snapshot = null; // rostern och kistan när vyn öppnades (för Återställ)

  const game = () => ctx.getGame();
  const unit = () => game()?.roster[ui.heroId] || null;

  function takeSnapshot() {
    const g = game();
    return g ? JSON.stringify({ roster: g.roster, convoy: g.convoy }) : null;
  }
  function isDirty() {
    return !!snapshot && snapshot !== takeSnapshot();
  }

  function changed(message, sound = 'equip') {
    audio.play(sound);
    ctx.onChange();
    render();
    if (message) ctx.announce(message);
  }

  function fail(result) {
    audio.play('cancel');
    ctx.announce(t(`equip.reasons.${result.reason}`, { rank: result.rank }), { assertive: true });
  }

  /** Behåll fokus efter omritning (elementen byts ut). */
  function restoreFocus(selector) {
    requestAnimationFrame(() => document.querySelector(selector)?.focus());
  }

  /* ---------- Rubrik och hjältelista ---------- */
  function renderHeader(g, u) {
    const def = ROSTER_BY_ID[u.id];
    $('#party-title-view').textContent = t(ui.tab === 'skills' ? 'party.tabSkills' : 'party.tabEquipment');
    $('#party-title-hero').textContent = t('party.heroTitle', { name: def.name, epithet: def.epithet });
    $('#party-subtitle').textContent = t('party.subtitle', { level: u.level, className: className(u.classId), element: t(`elements.${def.element}`) });
    $('#party-day').textContent = t('party.dayInfo', { day: g.day, time: t(`times.${g.timeOfDay}`) });
    $('#party-active').textContent = t('party.activeParty', { count: g.party.length, max: MAX_ACTIVE_PARTY });
    $('#party-gold').textContent = t('party.gold', { gold: fmt(g.gold) });
    $('#party-gold-inline').textContent = t('party.gold', { gold: fmt(g.gold) });
  }

  function renderHeroList(g) {
    const list = $('#hero-list');
    list.replaceChildren();
    for (const id of ROSTER.map((c) => c.id).filter((rid) => g.roster[rid])) {
      const def = ROSTER_BY_ID[id];
      const portrait = el('canvas', { width: 34, height: 34, 'aria-hidden': 'true' });
      drawPortrait(portrait, def, { crop: 'face' });
      const inParty = g.party.includes(id);
      list.append(el('li', {}, el('button', {
        type: 'button',
        class: 'hero-btn',
        'aria-current': id === ui.heroId ? 'true' : 'false',
        'aria-label': `${def.name}, ${def.epithet}${inParty ? ` – ${t('party.inParty')}` : ''}`,
        'data-hero': id,
        onclick: () => selectHero(id),
      }, [portrait, el('span', { text: def.name }), el('span', { class: 'hero-btn__party', 'aria-hidden': 'true', text: inParty ? '★' : '' })])));
    }
  }

  /* ---------- Karaktärskort och stats ---------- */
  function renderHeroCard(u) {
    const def = ROSTER_BY_ID[u.id];
    drawPortrait($('#hero-portrait'), def);
    drawFigure($('#hero-figure'), def, u);
    $('#hero-name').replaceChildren(def.name, el('span', { class: 'hero-card__epithet' }, [', ', el('span', { class: 'epithet', text: def.epithet })]));
    $('#hero-class').textContent = `${t('party.levelClass', { level: u.level, className: className(u.classId) })} · ${t('party.tier', { tier: G.tierOf(u) })}`;
    const elTag = $('#hero-element');
    elTag.textContent = t('party.element', { element: t(`elements.${def.element}`) });
    elTag.style.setProperty('--el', ELEMENT_COLOR[def.element]);

    const meter = $('#hero-xp');
    const capped = G.isLevelCapped(u);
    const need = G.xpToNext(u.level);
    // Paragon (steg 8): på nivå 40 fyller XP:n Paragon-mätaren i stället
    const paragon = G.paragonOpen(u);
    const pMax = (u.paragon || 0) >= FOE.data.PARAGON.max;
    let pct = capped ? 100 : Math.floor((u.xp / need) * 100);
    let label = capped ? (u.level >= LEVELS.MAX_LEVEL ? t('party.xpMax') : t('party.xpCapped')) : t('party.xp', { xp: u.xp, max: need });
    if (paragon) {
      pct = pMax ? 100 : Math.floor(((u.paragonXp || 0) / FOE.data.PARAGON.xp) * 100);
      label = pMax ? t('party.paragonMax', { n: u.paragon || 0 })
        : t('party.paragonXp', { n: u.paragon || 0, xp: u.paragonXp || 0, max: FOE.data.PARAGON.xp });
    }
    meter.classList.toggle('is-paragon', paragon);
    meter.setAttribute('aria-valuenow', String(pct));
    meter.setAttribute('aria-label', label);
    $('#hero-xp-label').textContent = label;
    $('#hero-exp-text').textContent = label;
    $('#hero-xp-fill').style.setProperty('--pct', `${pct}%`);

    // Kompakta stats med ikoner (Färdigheter-vyn, konceptbild 12)
    const s = G.getStats(u);
    $('#hero-mini-stats').replaceChildren(...[
      ['hp', `${u.hp}/${s.hp}`], ['str', s.str], ['def', s.def], ['spd', s.spd],
    ].map(([key, value]) => {
      const icon = el('canvas', { width: 12, height: 12, 'aria-hidden': 'true' });
      drawSkillIcon(icon, `stat_${key}`);
      return el('li', {}, [
        icon,
        el('abbr', { title: t(`statsLong.${key}`), text: `${t(`stats.${key}`)}:` }),
        el('strong', { text: String(value) }),
      ]);
    }));

    const promo = G.promotionOptions(u);
    const note = $('#hero-promotion');
    note.hidden = promo.length === 0;
    if (promo.length) note.textContent = t('party.promotionReady', { classes: promo.map(className).join(', ') });

    $('#hero-bio').textContent = t(`characters.${u.id}.bio`);
  }

  function renderStats(u) {
    const d = G.getDerived(u);
    const s = d.stats;
    $('#hero-hp').replaceChildren(
      el('span', { text: t('stats.hp') }),
      el('span', { class: 'hp-row__bar', 'aria-hidden': 'true' }, el('span', { style: { '--pct': `${Math.round((u.hp / s.hp) * 100)}%` } })),
      el('span', { text: `${u.hp}/${s.hp}`, 'aria-label': `${t('statsLong.hp')} ${u.hp} / ${s.hp}` }),
    );
    const derived = { atk: d.attack, hit: d.hit, crit: d.crit == null ? null : `${d.crit}%`, avoid: `${d.avoid}%` };
    const list = $('#stat-list');
    list.replaceChildren();
    for (const key of STAT_ORDER) {
      const isDerived = key in derived;
      const value = isDerived ? derived[key] : s[key];
      const base = isDerived ? null : key === 'mov' ? G.classOf(u).mov : u.stats[key];
      const diff = base == null || typeof value !== 'number' ? 0 : value - base;
      list.append(el('div', {}, [
        el('dt', {}, el('abbr', { title: t(`statsLong.${key}`), text: t(`stats.${key}`) })),
        el('dd', { class: diff > 0 ? 'is-bonus' : diff < 0 ? 'is-malus' : null, text: value == null ? '–' : String(value) }),
      ]));
    }
  }

  /* ---------- Utrustning och förrådskista ---------- */
  const sameSlot = (a, b) => !!a && !!b && a.kind === b.kind && (a.kind === 'equip' ? a.slot === b.slot : a.index === b.index);
  const slotLabel = (sel) => (sel.kind === 'equip' ? t(`slots.${sel.slot}`) : t('slots.consumable', { n: sel.index + 1 }));
  const slotItem = (u, sel) => (sel ? (sel.kind === 'equip' ? u.equipment[sel.slot] : u.consumables[sel.index]) : null);
  const selectedItem = (g) => g.convoy.find((i) => i.uid === ui.itemUid) || null;

  /** Kan föremålet utrustas – i vald plats om en plats är markerad? */
  function fitFor(u, item) {
    const def = ITEMS[item.id];
    const target = ui.slot;
    if (def.category === 'consumable') {
      return !target || target.kind === 'consumable' ? { ok: true } : { ok: false, reason: 'notEquippable' };
    }
    if (!SLOT_OF[def.category]) return { ok: false, reason: 'notEquippable' };
    if (target && (target.kind !== 'equip' || SLOT_OF[def.category] !== target.slot)) return { ok: false, reason: 'notEquippable' };
    return G.canEquip(u, def);
  }

  function slotButton(u, sel, compact) {
    const item = slotItem(u, sel);
    const label = slotLabel(sel);
    const name = item ? displayName(item) : t('party.empty');
    const meta = item ? itemInfo(item) : '';
    const key = sel.kind === 'equip' ? sel.slot : `c${sel.index}`;
    const content = compact
      ? [item && item.qty > 1 ? el('span', { class: 'bag-cell__qty', 'aria-hidden': 'true', text: `×${item.qty}` }) : null]
      : [el('span', {}, [
          el('span', { class: 'slot-btn__label', text: label }),
          el('span', { class: `slot-btn__item${item ? '' : ' is-empty'}`, text: name }),
          meta ? el('span', { class: 'slot-btn__meta', text: meta }) : null,
        ])];
    return el('button', {
      type: 'button',
      class: 'slot-btn',
      'data-slot': key,
      'aria-pressed': sameSlot(ui.slot, sel) ? 'true' : 'false',
      'aria-label': `${label}: ${name}${meta ? `. ${meta}` : ''}`,
      title: compact ? `${label}: ${name}` : null,
      onclick: () => {
        ui.slot = sameSlot(ui.slot, sel) ? null : sel;
        audio.play('click');
        render();
        if (ui.slot) ctx.announce(t('party.slotSelected', { slot: label }));
        restoreFocus(`[data-slot="${key}"]`);
      },
    }, [decorateItemIcon(el('span', { class: 'slot-btn__icon' }, item ? itemCanvas(item.id) : null), item), ...content]);
  }

  function renderEquipment(u, g) {
    $('#equip-slots').replaceChildren(...EQUIP_SLOTS.map((slot) => el('li', {}, slotButton(u, { kind: 'equip', slot }))));
    const cons = [];
    for (let i = 0; i < CONSUMABLE_SLOTS; i++) cons.push(el('li', {}, slotButton(u, { kind: 'consumable', index: i }, true)));
    $('#consumable-slots').replaceChildren(...cons);

    // Förrådskistan
    $('#convoy-count').textContent = t('party.convoyCount', { count: g.convoy.length, max: CONVOY_CAPACITY });
    const grid = $('#convoy-grid');
    grid.replaceChildren();
    for (const item of g.convoy) {
      const fit = ui.slot ? fitFor(u, item) : null;
      const info = itemInfo(item);
      const reason = fit && !fit.ok ? t(`equip.reasons.${fit.reason}`, { rank: fit.rank }) : '';
      grid.append(el('li', {}, decorateItemIcon(el('button', {
        type: 'button',
        class: `bag-cell${fit?.ok ? ' is-match' : ''}`,
        'data-uid': item.uid,
        'data-tip': displayName(item),
        'aria-pressed': ui.itemUid === item.uid ? 'true' : 'false',
        'aria-disabled': fit && !fit.ok ? 'true' : null,
        'aria-label': `${displayName(item)}. ${info}${reason ? `. ${reason}` : ''}`,
        onclick: () => clickItem(u, g, item),
      }, [
        el('span', { class: 'bag-cell__icon' }, itemCanvas(item.id)),
        item.qty > 1 ? el('span', { class: 'bag-cell__qty', 'aria-hidden': 'true', text: `×${item.qty}` }) : null,
        item.plus ? el('span', { class: 'bag-cell__plus', 'aria-hidden': 'true', text: `+${item.plus}` }) : null,
      ]), item)));
    }
    const cells = Math.max(BAG_MIN_CELLS, Math.ceil((g.convoy.length + 1) / BAG_COLUMNS) * BAG_COLUMNS);
    for (let i = g.convoy.length; i < cells; i++) grid.append(el('li', { class: 'bag-cell bag-cell--empty', 'aria-hidden': 'true' }));

    // Material (visas bara när det finns några)
    const entries = Object.entries(g.materials).filter(([, q]) => q > 0);
    $('#materials-block').hidden = entries.length === 0;
    $('#material-grid').replaceChildren(...entries.map(([id, qty]) => el('li', { class: 'bag-cell', title: `${itemName(id)} ×${qty}` }, [
      el('span', { class: 'bag-cell__icon' }, itemCanvas(id)),
      el('span', { class: 'bag-cell__qty', 'aria-hidden': 'true', text: `×${qty}` }),
      el('span', { class: 'visually-hidden', text: `${itemName(id)} ×${qty}` }),
    ])));

    // Informationsrad
    const sel = selectedItem(g);
    let detail = t('party.slotHint');
    if (sel) {
      const fit = fitFor(u, sel);
      const def = ITEMS[sel.id];
      const where = def.category === 'consumable' ? t('slots.consumable', { n: (ui.slot?.kind === 'consumable' ? ui.slot.index : Math.max(0, u.consumables.findIndex((c) => !c))) + 1 }) : SLOT_OF[def.category] ? t(`slots.${SLOT_OF[def.category]}`) : '';
      detail = `${displayName(sel)} – ${itemInfo(sel)}. ${fit.ok ? (where ? t('party.targetSlot', { slot: where }) : '') : t(`equip.reasons.${fit.reason}`, { rank: fit.rank })}`;
    } else if (ui.slot) {
      const it = slotItem(u, ui.slot);
      detail = `${slotLabel(ui.slot)}: ${it ? `${displayName(it)} – ${itemInfo(it)}` : t('party.empty')}`;
    }
    $('#equip-detail').textContent = detail;
  }

  function clickItem(u, g, item) {
    if (ui.itemUid === item.uid) { equipSelectedItem(); return; }
    ui.itemUid = item.uid;
    audio.play('click');
    render();
    ctx.announce(t('party.itemSelected', { item: displayName(item) }));
    restoreFocus(`[data-uid="${item.uid}"]`);
  }

  function equipSelectedItem() {
    const g = game();
    const u = unit();
    const item = selectedItem(g);
    if (!item) { audio.play('cancel'); ctx.announce(t('party.selectFirst')); return; }
    const def = ITEMS[item.id];
    const fit = fitFor(u, item);
    if (!fit.ok) return fail(fit);
    const name = displayName(item);
    let result;
    if (def.category === 'consumable') {
      let index = ui.slot?.kind === 'consumable' ? ui.slot.index : u.consumables.findIndex((c) => !c);
      if (index < 0) index = 0;
      result = G.equipConsumable(g, u, item.uid, index);
    } else {
      result = G.equipFromConvoy(g, u, item.uid);
    }
    if (!result.ok) return fail(result);
    ui.itemUid = null;
    ui.slot = null;
    changed(t('party.equipped', { name: ROSTER_BY_ID[u.id].name, item: name }));
  }

  function unequipSelectedSlot() {
    const g = game();
    const u = unit();
    const item = slotItem(u, ui.slot);
    if (!item) { audio.play('cancel'); ctx.announce(t('party.selectSlotFirst')); return; }
    const r = ui.slot.kind === 'equip' ? G.unequip(g, u, ui.slot.slot) : G.unequipConsumable(g, u, ui.slot.index);
    if (!r.ok) return fail(r);
    changed(t('party.unequipped', { item: displayName(item) }), 'cancel');
  }

  /* ---------- Färdigheter ---------- */
  function unlockText(unlock) {
    if (!unlock) return '';
    const level = unlock.type === 'element' ? G.ELEMENT_SKILL_LEVEL : unlock.level;
    return t(`skillUnlock.${unlock.type}`, { level });
  }

  function renderSkills(u) {
    const def = ROSTER_BY_ID[u.id];
    if (!G.skillSlots(u).includes(ui.skillSlot)) ui.skillSlot = 'slotA';
    const slots = [el('li', {}, el('div', { class: 'slot-card slot-card--signature' }, [
      skillIcon(def.signature),
      el('span', {}, [
        el('span', { class: 'slot-card__kicker', text: t('party.signatureLocked') }),
        el('span', { class: 'slot-card__name', text: skillName(def.signature) }),
        el('span', { class: 'slot-card__desc', text: skillDesc(def.signature) }),
      ]),
    ]))];
    for (const slot of G.skillSlots(u)) {
      const id = u.skills[slot];
      const label = t(`party.${slot}`);
      slots.push(el('li', {}, el('button', {
        type: 'button',
        class: 'slot-card',
        'data-skill-slot': slot,
        'aria-pressed': String(ui.skillSlot === slot),
        'aria-label': `${label}: ${id ? `${skillName(id)}. ${skillDesc(id)}` : t('party.empty')}`,
        onclick: () => {
          ui.skillSlot = slot;
          audio.play('click');
          render();
          restoreFocus(`[data-skill-slot="${slot}"]`);
        },
      }, [
        id ? skillIcon(id) : el('span', { class: 'skill-icon' }),
        el('span', {}, [
          el('span', { class: 'slot-card__kicker', text: t(id ? 'party.slotEquippedKicker' : 'party.slotEmptyKicker', { slot: label }) }),
          el('span', { class: `slot-card__name${id ? '' : ' is-empty'}`, text: id ? skillName(id) : t('party.empty') }),
          id ? el('span', { class: 'slot-card__desc', text: skillDesc(id) }) : null,
        ]),
      ])));
    }
    $('#skill-slots').replaceChildren(...slots);

    // Underflikar
    const tabDefs = [
      ['class', t('party.skillTabClass')],
      ['camp', t('party.skillTabCamp')],
      ['element', t('party.skillTabElement', { element: t(`elements.${def.element}`) })],
      ['all', t('party.skillTabAll')],
    ];
    $('#skill-tabs').replaceChildren(...tabDefs.map(([key, label]) => el('button', {
      type: 'button', role: 'tab', class: 'subtab', 'data-key': key,
      'aria-selected': String(ui.skillTab === key), tabindex: ui.skillTab === key ? '0' : '-1',
      'aria-controls': 'skill-list', text: label,
      onclick: () => { ui.skillTab = key; audio.play('click'); render(); restoreFocus(`#skill-tabs [data-key="${key}"]`); },
    })));

    const list = $('#skill-list');
    list.replaceChildren();
    const skills = G.skillList(u).filter((s) => ui.skillTab === 'all' || s.category === ui.skillTab);
    for (const s of skills) {
      const inSlot = u.skills.slotA === s.id ? 'A' : u.skills.slotB === s.id ? 'B' : u.skills.slotC === s.id ? 'C' : null;
      const lockLine = s.unlocked ? '' : `(${unlockText(s.unlock)})`;
      let badge = null;
      if (inSlot) badge = el('span', { class: 'skill-card__badge skill-card__badge--on', 'aria-hidden': 'true' });
      else if (!s.unlocked) {
        const lock = el('canvas', { width: 12, height: 12 });
        drawSkillIcon(lock, 'lock');
        badge = el('span', { class: 'skill-card__badge skill-card__badge--lock', 'aria-hidden': 'true' }, lock);
      }
      const state = inSlot ? `${t('party.skillActive')} (${t(`party.slot${inSlot}`)})` : s.unlocked ? '' : t('party.unlockAt', { text: unlockText(s.unlock) });
      list.append(el('li', {}, el('button', {
        type: 'button',
        class: `skill-card${s.unlocked ? '' : ' is-locked'}`,
        'data-skill': s.id,
        'aria-pressed': String(ui.skillId === s.id),
        'aria-label': `${skillName(s.id)}. ${skillDesc(s.id)}${state ? `. ${state}` : ''}`,
        onclick: () => clickSkill(u, s),
      }, [
        skillIcon(s.id),
        el('span', {}, [
          el('span', { class: 'skill-card__name', text: skillName(s.id) }),
          el('span', { class: 'skill-card__desc', text: lockLine || skillDesc(s.id) }),
        ]),
        badge,
      ])));
    }
    if (skills.length === 0) list.append(el('li', { class: 'empty-note', text: t('party.skillsNone') }));

    // Informationsrad
    const selected = ui.skillId ? G.skillList(u).find((s) => s.id === ui.skillId) : null;
    $('#skill-detail').textContent = selected
      ? `${skillName(selected.id)} – ${skillDesc(selected.id)} ${selected.unlocked ? t('party.targetSlot', { slot: t(`party.${ui.skillSlot}`) }) : t('party.unlockAt', { text: unlockText(selected.unlock) })}`
      : t('party.skillHint');
  }

  function clickSkill(u, s) {
    if (ui.skillId === s.id) { equipSelectedSkill(); return; }
    ui.skillId = s.id;
    audio.play('click');
    render();
    ctx.announce(t('party.skillSelected', { skill: skillName(s.id) }));
    restoreFocus(`[data-skill="${s.id}"]`);
  }

  function equipSelectedSkill() {
    const u = unit();
    if (!ui.skillId) { audio.play('cancel'); ctx.announce(t('party.selectFirst')); return; }
    const id = ui.skillId;
    const r = G.equipSkill(u, ui.skillSlot, id);
    if (!r.ok) return fail(r);
    ui.skillId = null;
    changed(t('party.skillEquipped', { skill: skillName(id), slot: t(`party.${ui.skillSlot}`) }));
    restoreFocus(`[data-skill="${id}"]`);
  }

  function unequipSelectedSkill() {
    const u = unit();
    if (!u.skills[ui.skillSlot]) { audio.play('cancel'); ctx.announce(t('party.selectSlotFirst')); return; }
    G.unequipSkill(u, ui.skillSlot);
    changed(t('party.skillRemoved', { slot: t(`party.${ui.skillSlot}`) }), 'cancel');
  }

  /* ---------- Personlig skill och vapenbehärskning ---------- */
  function renderExtra(u) {
    const def = ROSTER_BY_ID[u.id];
    $('#signature-skill').replaceChildren(
      skillIcon(def.signature),
      el('span', {}, [el('strong', { text: skillName(def.signature) }), el('br'), el('span', { text: skillDesc(def.signature) })]),
    );
    $('#rank-list').replaceChildren(...Object.entries(u.weaponExp).map(([type, exp]) => {
      const p = G.rankProgress(exp);
      const label = t('party.rankLine', { type: t(`weaponTypes.${type}`), rank: p.rank });
      return el('li', { 'aria-label': t('party.rankProgress', { type: t(`weaponTypes.${type}`), rank: p.rank }) }, [
        el('span', { class: 'rank-icon' }, itemCanvas(TYPE_ICON[type])),
        el('span', { 'aria-hidden': 'true' }, [label, p.rank !== 'S' ? el('small', { text: `${p.pct}%` }) : null]),
      ]);
    }));
  }

  /* ---------- Åtgärdsrad ---------- */
  function renderActions(u, g) {
    const skills = ui.tab === 'skills';
    const canEquip = skills ? !!ui.skillId : !!selectedItem(g);
    const canUnequip = skills ? !!u.skills[ui.skillSlot] : !!slotItem(u, ui.slot);
    const unequipBtn = $('#act-unequip');
    unequipBtn.textContent = t(skills ? 'party.actUnequipSkill' : 'party.actUnequipItem');
    $('#act-equip').setAttribute('aria-disabled', String(!canEquip));
    unequipBtn.setAttribute('aria-disabled', String(!canUnequip));
    $('#act-reset').setAttribute('aria-disabled', String(!isDirty()));
  }

  /* ---------- Flikar ---------- */
  function setTab(tab, { focus = false } = {}) {
    ui.tab = tab;
    // Färdigheter har en egen vänsterspalt: kompakt kort + aktiva skills (konceptbild 12)
    $('#party-root').classList.toggle('party--skills', tab === 'skills');
    $('#skills-equipped').hidden = tab !== 'skills';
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

  /* ---------- Publikt ---------- */
  function selectHero(id, { silent = false } = {}) {
    if (ui.heroId !== id) {
      ui.heroId = id;
      ui.slot = null;
      ui.itemUid = null;
      ui.skillId = null;
      if (!silent) audio.play('click');
    }
    render();
    if (!silent) restoreFocus(`#hero-list [data-hero="${id}"]`);
  }

  function render() {
    const g = ctx && game();
    if (!g) return;
    if (!ui.heroId || !g.roster[ui.heroId]) ui.heroId = g.party[0] || Object.keys(g.roster)[0];
    if (ui.itemUid && !selectedItem(g)) ui.itemUid = null;
    const u = unit();
    setTab(ui.tab);
    renderHeader(g, u);
    renderHeroList(g);
    renderHeroCard(u);
    renderStats(u);
    renderEquipment(u, g);
    renderSkills(u);
    renderExtra(u);
    renderActions(u, g);
  }

  /**
   * Nya bildfiler i assets/ (js/assetLoader.js): rita bara om porträtt och
   * figurer, så att fokus och resten av skärmen lämnas orörda.
   */
  function refreshArt() {
    const g = ctx && game();
    if (!g || $('#screen-party').hidden) return;
    document.querySelectorAll('#hero-list [data-hero]').forEach((btn) => {
      const cv = btn.querySelector('canvas');
      const def = ROSTER_BY_ID[btn.dataset.hero];
      if (cv && def) drawPortrait(cv, def, { crop: 'face' });
    });
    const u = unit();
    if (u) {
      drawPortrait($('#hero-portrait'), ROSTER_BY_ID[u.id]);
      drawFigure($('#hero-figure'), ROSTER_BY_ID[u.id], u);
    }
  }

  /** Anropas när skärmen visas: spara läget för Återställ och rita. */
  function open() {
    ui.slot = null;
    ui.itemUid = null;
    ui.skillId = null;
    snapshot = takeSnapshot();
    render();
  }

  function reset() {
    if (!isDirty()) { audio.play('cancel'); ctx.announce(t('party.nothingToReset')); return; }
    const saved = JSON.parse(snapshot);
    const g = game();
    g.roster = saved.roster;
    g.convoy = saved.convoy;
    ui.slot = null;
    ui.itemUid = null;
    ui.skillId = null;
    changed(t('party.resetDone'), 'cancel');
  }

  function init(options) {
    ctx = options;
    if (FOE.assets) FOE.assets.onChange(refreshArt);
    const tablist = document.querySelector('.tabs[role="tablist"]');
    const switchTab = (tab, focus) => {
      setTab(tab, { focus });
      audio.play('click');
      render();
    };
    tablist.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab) switchTab(tab.id === 'tab-skills' ? 'skills' : 'equipment', false);
    });
    bindTablistKeys(tablist, (tab) => switchTab(tab.id === 'tab-skills' ? 'skills' : 'equipment', true));
    bindTablistKeys($('#skill-tabs'), (tab) => tab.click());

    $('#act-equip').addEventListener('click', () => (ui.tab === 'skills' ? equipSelectedSkill() : equipSelectedItem()));
    $('#act-unequip').addEventListener('click', () => (ui.tab === 'skills' ? unequipSelectedSkill() : unequipSelectedSlot()));
    $('#act-reset').addEventListener('click', reset);
    $('#act-back').addEventListener('click', () => ctx.onBack?.());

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

  FOE.partyScreen = { init, open, render, selectHero, itemInfo, displayName };
})(window.FOE = window.FOE || {});
