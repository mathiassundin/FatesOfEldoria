/**
 * campScreen.js – Lägret (steg 6, konceptbild 11 och 18, designbeslut 3.7).
 *
 * Öppnas vid en lägereld på världskartan (mode 'field') eller i gillet i
 * Oakhaven (mode 'garrison'). Samma upplägg som staden: bilden till vänster
 * (bara dekor, inga figurer, designbeslut 3.6) och en panel med flikar:
 *   Truppen      aktiva truppen och reserven: byt, träna, vila, ärenden
 *   Visor        lägereldsvisor (en per dygn)
 *   Matlagning   kött eller fisk och ett tillbehör (en måltid per läger)
 *   Bryggning    enkla drycker av två ingredienser
 *   Samtal       lägerelds-samtal och truppens band (Support Lite)
 * Reglerna finns i js/camp.js, texterna under camp.* i locales.
 */
(function (FOE) {
  'use strict';

  const { t, tRaw, getLanguage } = FOE.i18n;
  const D = FOE.data;
  const G = FOE.game;
  const C = FOE.camp;
  const W = FOE.world;
  const { CAMP, ITEMS, BREWS, BREW_INGREDIENTS, ROSTER_BY_ID, MAX_ACTIVE_PARTY, brewKey } = D;
  const { audio } = FOE;
  const R = FOE.renderer;

  const $ = (sel, root = document) => root.querySelector(sel);

  const TABS = ['party', 'songs', 'cook', 'brew', 'talks'];
  let ctx = null;
  let stage = null;
  let stageKey = null;
  let mode = 'field';
  let tab = 'party';
  let gmText = null;
  let selected = null;
  let pot = { main: null, side: null };
  let brewSlots = [];
  let openTalk = null;

  const game = () => ctx.getGame();
  const fmt = (n) => new Intl.NumberFormat(getLanguage()).format(n);
  const goldText = (n) => t('party.gold', { gold: fmt(n) });
  const itemName = (id) => t(`items.${id}.name`);
  const heroName = (id) => ROSTER_BY_ID[id]?.name || id;
  const battlesText = (n) => t(n === 1 ? 'camp.battlesOne' : 'camp.battles', { n });
  const daysText = (n) => t(n === 1 ? 'camp.daysOne' : 'camp.days', { n });
  const reasonText = (r) => t(`camp.reasons.${r.reason}`, {
    max: r.max ?? '', level: r.level ?? '', name: r.player ? heroName(r.player) : '',
    list: r.missing ? Object.keys(r.missing).map(itemName).join(', ') : '',
    gold: goldText(r.need || 0),
  });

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

  function iconFor(id, { small = false } = {}) {
    const c = el('canvas', { width: 12, height: 12, 'aria-hidden': 'true' });
    R.drawItemIcon(c, id);
    return R.decorateItemIcon(el('span', { class: `item-icon${small ? ' item-icon--small' : ''}` }, c), { id });
  }

  function face(id, size = 40, cls = 'recruit-row__face') {
    const c = el('canvas', { class: cls, width: size, height: size, 'aria-hidden': 'true' });
    R.drawPortrait(c, ROSTER_BY_ID[id], { crop: 'face' });
    return c;
  }

  function button(label, onClick, { key, primary = false, disabled = false, reason = '', small = true, aria = null, pressed = null } = {}) {
    return el('button', {
      type: 'button',
      class: `btn${small ? ' btn--small' : ''}${primary ? ' btn--primary' : ''}`,
      'data-key': key || null,
      'aria-disabled': disabled ? 'true' : null,
      'aria-pressed': pressed == null ? null : String(pressed),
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

  function section(title, children, { cls = '', count = null } = {}) {
    return el('section', { class: `town-section${cls ? ` ${cls}` : ''}` }, [
      title ? el('h4', { class: 'town-section__title' }, [title, count != null ? el('span', { class: 'town-section__count', text: count }) : null]) : null,
      ...[].concat(children),
    ]);
  }
  const note = (text) => el('p', { class: 'town-note', text });
  const emptyLine = (text) => el('p', { class: 'town-empty', text });

  /* ---------- Spelledaren ---------- */
  function say(producer, { speak = true } = {}) {
    gmText = producer;
    FOE.narrative.set($('#camp-gm-text'), producer());
    if (speak && ctx.isOpen()) audio.speak(producer());
  }
  const sayKey = (key, params, opts) => say(() => {
    const v = tRaw(key);
    return Array.isArray(v) ? t(`${key}.${Math.floor(Math.random() * v.length)}`, params) : t(key, params);
  }, opts);

  function done(message, sound = 'confirm') {
    audio.play(sound);
    ctx.persist();
    say(() => message);
    ctx.announce(message);
    render();
  }
  function failed(r) {
    const msg = reasonText(r);
    audio.play('cancel');
    say(() => msg);
    ctx.announce(msg, { assertive: true });
    render();
  }

  /* ---------- Effekttexter ---------- */
  /** "+2 STR, +5 AVOID, +1 HP per tur" för en förstärkning. */
  function effectText(def) {
    const parts = [];
    for (const [k, v] of Object.entries(def.stats || {})) if (v) parts.push(`${v > 0 ? '+' : ''}${v} ${t(`stats.${k}`)}`);
    for (const [k, v] of Object.entries(def.derived || {})) if (v) parts.push(`${v > 0 ? '+' : ''}${v} ${t(`stats.${k}`)}`);
    if (def.fate) parts.push(t('camp.effect.fate', { n: def.fate }));
    if (def.regen) parts.push(t('camp.effect.regen', { n: def.regen }));
    if (def.regenPct) parts.push(t('camp.effect.regenPct', { n: def.regenPct }));
    return parts.join(', ');
  }
  const dishName = (main, side) => (side
    ? t('camp.cook.dishWith', { dish: t(`camp.dishes.${main}`), side: t(`camp.sides.${side}`) })
    : t(`camp.dishes.${main}`));
  const songName = (id) => t(`camp.songs.${id}.name`);

  /* ---------- Rubrik ---------- */
  function renderBar() {
    const g = game();
    $('#camp-place').textContent = t(mode === 'garrison' ? 'camp.titleGarrison' : 'camp.title');
    $('#camp-sub').textContent = mode === 'garrison' ? 'Oakhaven'
      : mode === 'dungeon' && g.dungeon ? t('camp.subDungeon', { place: placeLabel(g.location), n: g.dungeon.floor + 2 }) : placeLabel(g.location);
    $('#camp-sky').dataset.time = g.timeOfDay;
    $('#camp-clock-text').textContent = t('world.clock', { day: g.day, time: t(`times.${g.timeOfDay}`), weather: t(`weather.${g.currentWeather}`) });
    $('#camp-gold').textContent = goldText(g.gold);
    const chips = [];
    const drink = FOE.town.activeBuff(g, 'drink');
    if (drink) chips.push([t('camp.chips.drink', { name: t(`town.drinks.${drink.id}.name`) }), t(`town.drinks.${drink.id}.effect`)]);
    const meal = C.activeMeal(g);
    if (meal) chips.push([t('camp.chips.meal', { name: dishName(meal.main, meal.side) }), effectText(D.mealDef(meal.main, meal.side))]);
    const song = C.activeSong(g);
    if (song) chips.push([t('camp.chips.song', { name: songName(song.song) }), `${t(`camp.songs.${song.song}.effect`)} · ${t('camp.songs.activeNow', { battles: battlesText(song.battles), days: daysText(song.days) })}`]);
    $('#camp-buffs').replaceChildren(...chips.map(([text, title]) => el('li', { class: 'town__buff', title, text })));
  }

  function placeLabel(id) {
    const n = D.WORLD.NODES[id];
    return n?.name || t(`world.kinds.${n?.kind || 'camp'}`);
  }

  /* ---------- Bilden: aktiva truppen runt elden ----------
   * Bara aktiva truppen (högst 6, lika många platser) sitter på stubbarna.
   * Reserven och hjältar på ärenden finns bara i panelen (designbeslut 3.7).
   * En figur är en knapp som väljer hjälten i panelen. Musikern som spelar
   * dagens visa har noter runt sig. */
  /** Lägerbilden: lägereldens egen (scene i data/world.js), annars camp_scene. */
  function campScene() {
    const id = mode === 'garrison' || mode === 'dungeon' ? null : D.WORLD.NODES[game().location]?.scene;
    return CAMP.SCENES[id] ? id : CAMP.DEFAULT_SCENE;
  }

  function renderScene() {
    const sceneId = campScene();
    if (!stage) stage = new R.SceneStage($('#camp-scene'), { sceneId, fit: 'contain' });
    else if (stage.sceneId !== sceneId) stage.setScene(sceneId, { fit: 'contain' });
    const g = game();
    stage.setTint(g.timeOfDay, g.currentWeather);
    const song = C.activeSong(g);
    const key = `${sceneId}|${g.party.join(',')}|${song?.player || ''}|${getLanguage()}`;
    if (stageKey !== key) {
      stageKey = key;
      stage.clear();
      const seats = CAMP.SCENES[sceneId].seats;
      g.party.slice(0, seats.length).forEach((id, i) => {
        const [x, y, height = CAMP.SEAT_HEIGHT] = seats[i];
        const node = stage.addSprite({
          id: `hero:${id}`, hero: id, x, y, height, flip: x > CAMP.FIRE_X,
          label: song?.player === id ? `${heroName(id)}. ${t('camp.scenePlaying', { song: songName(song.song) })}` : heroName(id),
          onClick: () => pickHero(id),
        });
        node.dataset.key = `seat:${id}`;
        if (song?.player === id) node.dataset.effect = 'notes';
      });
    }
    for (const it of stage.items.values()) {
      if (it.type !== 'sprite') continue;
      it.node.classList.toggle('is-selected', it.id === `hero:${selected}`);
      it.node.setAttribute('aria-pressed', String(it.id === `hero:${selected}`));
    }
  }

  /* ---------- Flikarna ---------- */
  function renderTabs() {
    $('#camp-tabs').replaceChildren(...TABS.map((name) => el('button', {
      type: 'button',
      role: 'tab',
      class: 'tab town-tab',
      id: `camp-tab-${name}`,
      'data-tab': name,
      'aria-selected': String(tab === name),
      'aria-controls': 'camp-body',
      tabindex: tab === name ? '0' : '-1',
      onclick: () => switchTab(name, true),
    }, [t(`camp.tabs.${name}`), name === 'talks' && newTalks() ? el('span', { class: 'camp-badge', text: String(newTalks()), 'aria-label': t('camp.talks.newCount', { n: newTalks() }) }) : null])));
    $('#camp-body').setAttribute('aria-labelledby', `camp-tab-${tab}`);
    // den valda fliken ska synas när flikarna rullar i sidled (smala fönster)
    const bar = $('#camp-tabs');
    const sel = $(`#camp-tab-${tab}`);
    if (bar.scrollWidth > bar.clientWidth && sel) {
      const l = sel.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft;
      if (l < bar.scrollLeft) bar.scrollLeft = l - 8;
      else if (l + sel.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = l + sel.offsetWidth - bar.clientWidth + 8;
    }
  }
  const newTalks = () => game().camp.talks.filter((x) => !x.seen).length;

  function switchTab(name, focus) {
    if (tab === name) return;
    tab = name;
    openTalk = null;
    audio.play('click');
    $('#camp-body').scrollTop = 0;
    render();
    if (focus) $(`#camp-tab-${name}`)?.focus();
    const key = `camp.gm.tab.${name}`;
    if (tRaw(key) != null) sayKey(key, {}, { speak: false });
  }

  function renderPanel() {
    renderTabs();
    const body = $('#camp-body');
    const scroll = body.scrollTop;
    const parts = tab === 'party' ? partyPanel() : tab === 'songs' ? songsPanel() : tab === 'cook' ? cookPanel() : tab === 'brew' ? brewPanel() : talksPanel();
    body.replaceChildren(...parts.filter(Boolean));
    body.scrollTop = scroll;
  }

  function renderActions() {
    const list = mode === 'garrison'
      ? [button(t('camp.toGuild'), leave, { key: 'leave', primary: true, small: false })]
      : [button(t(mode === 'dungeon' ? 'camp.toDungeon' : 'camp.breakCamp'), leave, { key: 'leave', primary: true, small: false }), button(t('camp.rest'), doRest, { key: 'rest', small: false })];
    list.push(button(t('town.party'), () => ctx.openParty(), { key: 'party', small: false }));
    $('#camp-actions').replaceChildren(...list);
  }

  function render() {
    if (!ctx?.isOpen()) return;
    const active = document.activeElement;
    const focusKey = active?.closest?.('#screen-camp') ? active.dataset.key || null : null;
    const focusTab = active?.classList?.contains('town-tab') ? active.dataset.tab : null;
    $('#camp-root').dataset.mode = mode;
    renderBar();
    renderPanel();
    renderScene();
    renderActions();
    if (focusKey) $(`#screen-camp [data-key="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
    else if (focusTab) $(`#camp-tab-${focusTab}`)?.focus({ preventScroll: true });
  }

  /* ---------- Truppen och reserven (konceptbild 11) ---------- */
  function statusOf(g, id) {
    if (g.party.includes(id)) return { kind: 'party', text: t('camp.party.inParty') };
    const e = C.errandOf(g, id);
    if (e) return { kind: 'errand', text: t('camp.party.onErrand', { errand: t(`camp.errands.${e.kind}.name`), n: e.left }) };
    if (g.camp.training[id]) {
      const next = C.nextCampSkill(g.roster[id], g);
      return { kind: 'train', text: next ? t('camp.party.training', { pct: g.camp.meter[id] || 0 }) : t('camp.party.trainingDone') };
    }
    return { kind: 'rest', text: t('camp.party.resting') };
  }

  function heroRow(g, id) {
    const u = g.roster[id];
    const st = statusOf(g, id);
    return el('li', {}, el('button', {
      type: 'button',
      class: `recruit-row camp-row camp-row--${st.kind}`,
      'data-key': `hero:${id}`,
      'aria-pressed': String(selected === id),
      onclick: () => pickHero(id),
    }, [
      face(id),
      el('span', { class: 'recruit-row__text' }, [
        el('span', { class: 'recruit-row__name', text: heroName(id) }),
        el('span', { class: 'recruit-row__sub', text: `${t(`classes.${u.classId}`)} · ${t('battle.result.lv', { level: u.level })}` }),
      ]),
      el('span', { class: 'camp-row__status', text: st.text }),
    ]));
  }

  function pickHero(id) {
    selected = id;
    audio.play('click');
    if (tab !== 'party') { tab = 'party'; openTalk = null; $('#camp-body').scrollTop = 0; }
    render();
    const g = game();
    ctx.announce(`${heroName(id)}. ${statusOf(g, id).text}`);
  }

  function meterBar(pct, label) {
    return el('div', { class: 'camp-meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-label': label }, [
      el('span', { class: 'camp-meter__fill', style: `width:${pct}%` }),
    ]);
  }

  function heroCard(g, id) {
    const u = g.roster[id];
    const def = ROSTER_BY_ID[id];
    const st = statusOf(g, id);
    const parts = [
      el('div', { class: 'recruit-card__head' }, [
        face(id, 64, 'recruit-card__face'),
        el('div', {}, [
          el('h4', { class: 'recruit-card__name', id: 'camp-hero-name', text: t('party.heroTitle', { name: def.name, epithet: def.epithet }) }),
          el('p', { class: 'recruit-card__meta', text: `${t('party.levelClass', { level: u.level, className: t(`classes.${u.classId}`) })} · HP ${u.hp}/${G.getStats(u).hp}` }),
          el('p', { class: 'camp-card__status', text: st.text }),
        ]),
      ]),
    ];
    const actions = [];
    if (st.kind === 'party') {
      const r = g.party.length <= 1 ? { ok: false, reason: 'lastHero' } : { ok: true };
      actions.push(button(t('camp.party.toReserve'), () => doMove(id, false), { key: `move:${id}`, disabled: !r.ok, reason: r.ok ? '' : reasonText(r) }));
    } else if (st.kind === 'errand') {
      const e = C.errandOf(g, id);
      parts.push(note(t(`camp.errands.${e.kind}.desc`)));
      actions.push(button(t('camp.party.recall'), () => doRecall(id), { key: `recall:${id}` }));
    } else {
      const full = g.party.length >= MAX_ACTIVE_PARTY;
      actions.push(button(t('camp.party.toParty'), () => doMove(id, true), { key: `move:${id}`, primary: !full, disabled: full, reason: full ? reasonText({ reason: 'partyFull', max: MAX_ACTIVE_PARTY }) : '' }));
      actions.push(button(t('camp.party.rest'), () => doTrain(id, false), { key: `rest:${id}`, pressed: st.kind === 'rest' }));
      actions.push(button(t('camp.party.train'), () => doTrain(id, true), { key: `train:${id}`, pressed: st.kind === 'train' }));
    }
    parts.push(el('div', { class: 'camp-card__actions' }, actions));
    // träningen: mätaren och nästa lägerskill
    if (st.kind !== 'party' && st.kind !== 'errand') {
      const next = C.nextCampSkill(u, g);
      const pct = g.camp.meter[id] || 0;
      parts.push(next
        ? el('div', { class: 'camp-train' }, [
          el('p', { class: 'camp-train__label', text: t('camp.party.nextSkill', { skill: t(`skills.${next}.name`), pct }) }),
          meterBar(pct, t('camp.party.meterLabel', { skill: t(`skills.${next}.name`) })),
          note(st.kind === 'train' ? t('camp.party.trainHelp') : t('camp.party.restHelp')),
        ])
        : note(t('camp.party.allSkills')));
      // ärenden
      const st2 = C.errandStatus(g, id, 'herbs');
      const blocked = !st2.ok && st2.reason === 'errandsFull';
      parts.push(section(t('camp.party.errandsTitle'), el('ul', { class: 'shop-list', role: 'list' }, CAMP.ERRAND_ORDER.map((kind) => el('li', { class: 'shop-row' }, [
        el('div', { class: 'shop-row__main' }, [
          el('span', { class: 'shop-row__name', text: t(`camp.errands.${kind}.name`) }),
          el('span', { class: 'shop-row__sub', text: `${t(`camp.errands.${kind}.desc`)} · ${battlesText(CAMP.ERRANDS[kind].battles)}${CAMP.ERRANDS[kind].forage && CAMP.FORAGERS.includes(id) ? ` · ${t('camp.party.forager')}` : ''}` }),
        ]),
        el('div', { class: 'shop-row__side' }, [button(t('camp.party.send'), () => doErrand(id, kind), {
          key: `errand:${id}:${kind}`, disabled: blocked, reason: blocked ? reasonText(st2) : '',
          aria: `${t('camp.party.send')}: ${t(`camp.errands.${kind}.name`)}${blocked ? `. ${reasonText(st2)}` : ''}`,
        })]),
      ]))), { count: t('camp.party.errandCount', { n: g.camp.errands.length, max: CAMP.MAX_ERRANDS }) }));
    }
    // banden till andra: rank, poäng fram till nästa rank och exakt vad bonusen ger
    parts.push(bondsView(g, id));
    return el('article', { class: 'recruit-card camp-card', 'aria-labelledby': 'camp-hero-name' }, parts);
  }

  /* ---------- Band (Support Lite) i hjältekortet ----------
   * Varje partner med rank, en mätare fram till nästa rank, vad rangen ger nu och
   * vad nästa ger. Truppens hjältar som inte har något band än står sist.
   */
  function bonusText(rank) {
    const bonus = CAMP.SUPPORT.bonus[rank];
    return ['hit', 'avoid', 'damage', 'def', 'crit'].filter((k) => bonus[k]).map((k) => t(`camp.bondView.b.${k}`, { n: bonus[k] }))
      .concat(bonus.shareFate ? [t('camp.bondView.b.shareFate')] : []).join(', ');
  }
  function bondsView(g, id) {
    const S = CAMP.SUPPORT;
    const mins = Object.fromEntries(S.ranks);
    const bonds = C.supportList(g).filter((p) => p.a === id || p.b === id);
    const withBond = new Set(bonds.map((p) => (p.a === id ? p.b : p.a)));
    const rows = bonds.map((p) => {
      const other = p.a === id ? p.b : p.a;
      const from = p.rank ? mins[p.rank] : 0;
      const to = p.next ? p.next.need : S.max;
      const pct = Math.max(0, Math.min(100, Math.round(((p.points - from) / Math.max(1, to - from)) * 100)));
      return el('li', { class: 'camp-bond' }, [
        face(other, 36, 'camp-bond__face'),
        el('div', { class: 'camp-bond__main' }, [
          el('p', { class: 'camp-bond__name' }, [heroName(other), el('span', { class: `camp-rank camp-rank--${p.rank || 'none'} camp-bond__rank`, text: p.rank || '–', 'aria-label': p.rank ? t('camp.talks.rankLabel', { rank: p.rank }) : t('camp.talks.noRank') })]),
          el('div', { class: 'camp-bond__bar', role: 'progressbar', 'aria-valuemin': String(from), 'aria-valuemax': String(to), 'aria-valuenow': String(p.points), 'aria-label': t('camp.bondView.progress', { name: heroName(other) }) }, [
            el('span', { class: 'camp-bond__fill', style: `width: ${pct}%` }),
          ]),
          el('p', { class: 'camp-bond__sub', text: p.next ? t('camp.talks.toNext', { points: p.points, need: p.next.need, rank: p.next.rank }) : t('camp.talks.maxed', { points: p.points }) }),
          p.rank ? el('p', { class: 'camp-bond__bonus', text: t('camp.bondView.now', { rank: p.rank, bonus: bonusText(p.rank) }) }) : null,
          p.next ? el('p', { class: 'camp-bond__next', text: t('camp.bondView.next', { rank: p.next.rank, bonus: bonusText(p.next.rank) }) }) : null,
        ]),
      ]);
    });
    const none = g.party.filter((x) => x !== id && !withBond.has(x)).map(heroName);
    return el('section', { class: 'camp-bonds-view', 'aria-labelledby': 'camp-bonds-title' }, [
      el('h5', { class: 'camp-bonds-view__title', id: 'camp-bonds-title', text: t('camp.bondView.title') }),
      el('p', { class: 'camp-bonds-view__how', text: t(g.combat === 'table' ? 'camp.bondView.howTable' : 'camp.bondView.howTactical', { n: S.range }) }),
      rows.length ? el('ul', { class: 'camp-bond-list', role: 'list' }, rows) : el('p', { class: 'camp-bonds-view__empty', text: t('camp.bondView.empty') }),
      none.length && rows.length ? el('p', { class: 'camp-bonds-view__empty', text: t('camp.bondView.noneWith', { list: none.join(', ') }) }) : null,
    ]);
  }

  function partyPanel() {
    const g = game();
    const res = C.reserve(g).map((r) => r.id);
    const away = g.camp.errands.map((e) => e.id);
    const all = [...g.party, ...res, ...away];
    if (!selected || !all.includes(selected)) selected = g.party[0] || res[0] || null;
    return [
      selected ? heroCard(g, selected) : null,
      section(t('camp.party.activeTitle'), el('ul', { class: 'recruit-list', role: 'list' }, g.party.map((id) => heroRow(g, id))), { count: `${g.party.length} / ${MAX_ACTIVE_PARTY}` }),
      section(t('camp.party.reserveTitle'), res.length || away.length
        ? el('ul', { class: 'recruit-list', role: 'list' }, [...res, ...away].map((id) => heroRow(g, id)))
        : emptyLine(t('camp.party.noReserve'))),
      g.camp.log.length ? section(t('camp.party.newsTitle'), el('ul', { class: 'town-rumors camp-log', role: 'list' }, g.camp.log.map((x) => el('li', { text: logText(x) })))) : null,
    ];
  }

  function logText(x) {
    if (x.type === 'skill') return t('camp.log.skill', { name: heroName(x.id), skill: t(`skills.${x.skill}.name`), day: x.day });
    if (x.type === 'rank') return t('camp.log.rank', { a: heroName(x.id), b: heroName(x.other), rank: x.rank, day: x.day });
    return t('camp.log.errand', { name: heroName(x.id), errand: t(`camp.errands.${x.kind}.name`), finds: findsText(x), day: x.day });
  }

  function findsText(x) {
    const parts = Object.entries(x.materials || {}).map(([id, n]) => `${n} ${itemName(id)}`);
    if (x.gold) parts.push(goldText(x.gold));
    return parts.join(', ') || t('camp.log.nothing');
  }

  function doMove(id, toParty) {
    const r = toParty ? C.toParty(game(), id) : C.toReserve(game(), id);
    if (!r.ok) return failed(r);
    done(t(toParty ? 'camp.party.joined' : 'camp.party.benched', { name: heroName(id) }), 'equip');
  }
  function doTrain(id, on) {
    const g = game();
    if (!!g.camp.training[id] === on) return;
    const r = C.setTraining(g, id, on);
    if (!r.ok) return failed(r);
    done(t(on ? 'camp.party.startsTraining' : 'camp.party.startsResting', { name: heroName(id) }), 'click');
  }
  function doErrand(id, kind) {
    const r = C.sendErrand(game(), id, kind);
    if (!r.ok) return failed(r);
    done(t('camp.party.sent', { name: heroName(id), errand: t(`camp.errands.${kind}.name`), battles: battlesText(CAMP.ERRANDS[kind].battles) }), 'confirm');
  }
  function doRecall(id) {
    const r = C.recall(game(), id);
    if (!r.ok) return failed(r);
    done(t('camp.party.recalled', { name: heroName(id) }), 'cancel');
  }

  /* ---------- Visor (konceptbild 18) ---------- */
  function songsPanel() {
    const g = game();
    const players = C.musicians(g);
    const active = C.activeSong(g);
    const list = el('ul', { class: 'shop-list', role: 'list' }, CAMP.SONG_ORDER.map((id) => {
      const song = CAMP.SONGS[id];
      const st = C.songStatus(g, id);
      const isActive = active?.song === id;
      const reason = st.ok ? '' : reasonText(st);
      const who = st.player ? t('camp.songs.player', { name: heroName(st.player) }) : t('camp.songs.needs', { level: song.level });
      return el('li', { class: `shop-row${isActive ? ' is-active' : ''}`, 'data-row': id }, [
        el('div', { class: 'shop-row__main' }, [
          el('span', { class: 'shop-row__name', text: songName(id) }),
          el('span', { class: 'shop-row__sub', text: `${t(`camp.songs.${id}.effect`)} · ${who}${isActive ? ` · ${t('camp.songs.activeNow', { battles: battlesText(active.battles), days: daysText(active.days) })}` : ''}` }),
        ]),
        el('div', { class: 'shop-row__side' }, [button(t('camp.songs.play'), () => doSing(id), {
          key: `sing:${id}`, primary: st.ok, disabled: !st.ok, reason,
          aria: `${t('camp.songs.play')}: ${songName(id)}${reason ? `. ${reason}` : ''}`,
        })]),
      ]);
    }));
    return [
      note(t('camp.songs.help', { battles: battlesText(CAMP.SONG_DURATION.battles), days: daysText(CAMP.SONG_DURATION.steps / G.TIMES.length) })),
      note(players.length ? t('camp.songs.musicians', { list: players.map((u) => `${heroName(u.id)} (${t('battle.result.lv', { level: u.level })})`).join(', ') }) : t('camp.songs.noMusicians')),
      list,
    ];
  }

  function doSing(id) {
    const r = C.sing(game(), id);
    if (!r.ok) return failed(r);
    let msg = t(r.replaced ? 'camp.songs.playedReplace' : 'camp.songs.played', { name: heroName(r.player), song: songName(id), old: r.replaced ? songName(r.replaced) : '' });
    if (r.listener) msg += ` ${t('camp.songs.reaction', { name: heroName(r.listener), player: heroName(r.player), n: CAMP.SONG_SUPPORT })}`;
    if (r.rankUp) msg += ` ${t('camp.talks.rankUp', { a: heroName(r.player), b: heroName(r.listener), rank: r.rankUp })}`;
    done(msg, 'levelUp');
  }

  /* ---------- Matlagning ---------- */
  function ingredientButton(id, slot, current) {
    const g = game();
    const have = g.materials[id] || 0;
    const chosen = current === id;
    const reason = have <= 0 ? t('camp.cook.noneLeft', { name: itemName(id) }) : '';
    return el('li', {}, el('button', {
      type: 'button',
      class: `brew-ingredient${chosen ? ' is-chosen' : ''}`,
      'data-key': `${slot}:${id}`,
      'aria-pressed': String(chosen),
      'aria-disabled': reason && !chosen ? 'true' : null,
      'aria-label': `${itemName(id)} (${t('town.owned', { n: have })})${reason ? `. ${reason}` : ''}`,
      title: reason || null,
      onclick: () => {
        if (reason && !chosen) { audio.play('cancel'); say(() => reason); return; }
        pot[slot] = chosen ? null : id;
        audio.play('click');
        render();
      },
    }, [iconFor(id, { small: true }), el('span', { class: 'brew-ingredient__name', text: itemName(id) }), el('span', { class: 'brew-ingredient__qty', text: `×${have}` })]));
  }

  function cookPanel() {
    const g = game();
    const meal = C.activeMeal(g);
    const st = C.cookStatus(g, pot.main, pot.side);
    const preview = pot.main
      ? t('camp.cook.preview', { dish: dishName(pot.main, pot.side), effect: effectText(D.mealDef(pot.main, pot.side)) })
      : t('camp.cook.pickMain');
    const slot = (which) => el('li', {}, el('button', {
      type: 'button',
      class: `brew-slot${pot[which] ? '' : ' is-empty'}`,
      'data-key': `pot:${which}`,
      'aria-label': pot[which] ? t('camp.cook.remove', { name: itemName(pot[which]) }) : t(`camp.cook.empty.${which}`),
      onclick: () => { if (pot[which]) { pot[which] = null; audio.play('cancel'); render(); } },
    }, pot[which]
      ? [iconFor(pot[which]), el('span', { class: 'brew-slot__name', text: itemName(pot[which]) })]
      : [el('span', { class: 'brew-slot__plus', 'aria-hidden': 'true', text: '+' }), el('span', { class: 'brew-slot__hint', text: t(`camp.cook.slot.${which}`) })]));
    return [
      note(meal ? t('camp.cook.current', { dish: dishName(meal.main, meal.side), effect: effectText(D.mealDef(meal.main, meal.side)) }) : t('camp.cook.help')),
      section(t('camp.cook.potTitle'), [
        el('ol', { class: 'brew-slots brew-slots--two', 'aria-label': t('camp.cook.potTitle') }, [slot('main'), slot('side')]),
        el('p', { class: 'brew-preview', 'aria-live': 'polite', text: preview }),
        el('div', { class: 'brew-actions' }, [
          button(t('camp.cook.cook'), doCook, { key: 'cook', primary: st.ok, disabled: !st.ok, reason: st.ok ? '' : reasonText(st) }),
          button(t('camp.cook.clear'), () => { pot = { main: null, side: null }; audio.play('cancel'); render(); }, { key: 'cookclear', disabled: !pot.main && !pot.side }),
        ]),
      ], { cls: 'town-section--brew' }),
      section(t('camp.cook.mainsTitle'), el('ul', { class: 'brew-ingredients', role: 'list' }, Object.keys(CAMP.MEAL_MAINS).map((id) => ingredientButton(id, 'main', pot.main)))),
      section(t('camp.cook.sidesTitle'), el('ul', { class: 'brew-ingredients', role: 'list' }, Object.keys(CAMP.MEAL_SIDES).map((id) => ingredientButton(id, 'side', pot.side)))),
      note(t('camp.cook.where')),
    ];
  }

  function doCook() {
    const { main, side } = pot;
    const r = C.cook(game(), main, side);
    if (!r.ok) return failed(r);
    pot = { main: null, side: null };
    done(t(r.replaced ? 'camp.cook.cookedReplace' : 'camp.cook.cooked', { dish: dishName(main, side) }), 'confirm');
  }

  /* ---------- Bryggning (två ingredienser, ingen avgift) ---------- */
  function brewPanel() {
    const g = game();
    const slots = el('ol', { class: 'brew-slots brew-slots--two', 'aria-label': t('town.apothecary.slotsLabel') }, [0, 1].map((i) => {
      const id = brewSlots[i];
      return el('li', {}, el('button', {
        type: 'button',
        class: `brew-slot${id ? '' : ' is-empty'}`,
        'data-key': `brewslot:${i}`,
        'aria-label': id ? t('town.apothecary.removeIngredient', { name: itemName(id) }) : t('town.apothecary.emptySlot', { n: i + 1 }),
        onclick: () => { if (brewSlots[i]) { brewSlots.splice(i, 1); audio.play('cancel'); render(); } },
      }, id ? [iconFor(id), el('span', { class: 'brew-slot__name', text: itemName(id) })] : el('span', { class: 'brew-slot__plus', 'aria-hidden': 'true', text: '+' })));
    }));
    const used = (id) => brewSlots.filter((x) => x === id).length;
    const pick = el('ul', { class: 'brew-ingredients', role: 'list', 'aria-label': t('town.apothecary.ingredients') }, BREW_INGREDIENTS.map((id) => {
      const have = (g.materials[id] || 0) - used(id);
      const full = brewSlots.length >= 2;
      const reason = have <= 0 ? t('town.apothecary.noneLeft', { name: itemName(id) }) : full ? t('camp.brew.full') : '';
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
      }, [iconFor(id, { small: true }), el('span', { class: 'brew-ingredient__name', text: itemName(id) }), el('span', { class: 'brew-ingredient__qty', text: `×${Math.max(0, have)}` })]));
    }));
    let preview = t('camp.brew.pickTwo');
    let canBrew = false;
    let reason = preview;
    if (brewSlots.length === 2) {
      const key = brewKey(brewSlots);
      const known = !!BREWS[key];
      const st = C.brewStatus(g, brewSlots);
      preview = known ? t('camp.brew.becomes', { item: itemName(BREWS[key].result) }) : t('town.apothecary.unknownMix');
      canBrew = st.ok || st.reason === 'noRecipe';
      reason = canBrew ? '' : brewReason(st);
    }
    // receptboken (js/recipeBook.js): alla recept; här bara standarddrycker av två ingredienser
    const book = FOE.recipeBook.build(g, {
      camp: true,
      h: { el, icon: (id, small) => iconFor(id, { small }), button },
      status: (mix) => C.brewStatus(g, mix),
      onBrew: (mix) => brewMix(mix),
      goldText,
    });
    return [
      section(t('camp.brew.title'), [
        note(t('camp.brew.help')),
        slots,
        el('p', { class: 'brew-preview', 'aria-live': 'polite', text: preview }),
        el('div', { class: 'brew-actions' }, [
          button(t('town.apothecary.brew'), doBrew, { key: 'brew', primary: canBrew, disabled: !canBrew, reason }),
          button(t('town.apothecary.clear'), () => { brewSlots = []; audio.play('cancel'); render(); }, { key: 'brewclear', disabled: !brewSlots.length }),
        ]),
        pick,
      ], { cls: 'town-section--brew' }),
      section(t('recipes.title'), [note(t('recipes.helpCamp')), book.list],
        { cls: 'town-section--recipes', count: t('recipes.readyCount', { n: book.ready, max: book.total }) }),
    ];
  }

  /** Text för en blandning som inte går att brygga i lägret. */
  function brewReason(st) {
    if (st.reason === 'brewTown') return t('town.reasons.brewTown', { item: itemName(st.brew.result), town: D.WORLD.NODES[st.town]?.name || st.town });
    return t(`town.reasons.${st.reason}`, { gold: '', days: '', item: '', town: '' });
  }

  function doBrew() { brewMix(brewSlots.slice()); }

  function brewMix(mix) {
    const g = game();
    const r = C.brew(g, mix);
    if (!r.ok) {
      if (r.reason === 'noRecipe') {
        audio.play('cancel');
        const msg = t('town.apothecary.fizzle', { list: mix.map(itemName).join(' + ') });
        say(() => msg);
        ctx.announce(msg, { assertive: true });
        return;
      }
      if (r.reason === 'brewTown') {
        const msg = brewReason(r);
        audio.play('cancel');
        say(() => msg);
        ctx.announce(msg, { assertive: true });
        return;
      }
      return failed({ reason: r.reason === 'convoyFull' ? 'convoyFull' : 'materials', missing: r.missing });
    }
    brewSlots = [];
    done(t(r.isNew ? 'town.apothecary.brewedNew' : 'town.apothecary.brewed', { item: itemName(r.result) }), r.isNew ? 'levelUp' : 'confirm');
  }

  /* ---------- Samtal och band (Support Lite) ---------- */
  function talkView(talk) {
    const tk = C.talkFor(talk.a, talk.b, talk.rank);
    const params = { a: heroName(tk.first), b: heroName(tk.second) };
    const line = (who, key) => el('div', { class: 'camp-talk__line' }, [
      face(who, 40, 'camp-talk__face'),
      el('p', {}, [el('strong', { text: `${heroName(who)}: ` }), ...FOE.narrative.nodes(t(`camp.talks.lines.${tk.id}.${key}`, params))]),
    ]);
    return el('div', { class: 'camp-talk', role: 'group', 'aria-label': t('camp.talks.title', { a: heroName(talk.a), b: heroName(talk.b), rank: talk.rank }) }, [
      line(tk.first, 'a'),
      line(tk.second, 'b'),
    ]);
  }

  function talksPanel() {
    const g = game();
    const talks = g.camp.talks.map((x, i) => ({ ...x, i })).reverse();
    const list = el('ul', { class: 'camp-talks', role: 'list' }, talks.map((x) => el('li', { class: `camp-talks__item${x.seen ? '' : ' is-new'}` }, [
      el('div', { class: 'shop-row' }, [
        el('div', { class: 'shop-row__main' }, [
          el('span', { class: 'shop-row__name', text: t('camp.talks.title', { a: heroName(x.a), b: heroName(x.b), rank: x.rank }) }),
          el('span', { class: 'shop-row__sub', text: x.seen ? t('camp.talks.heard') : t('camp.talks.new') }),
        ]),
        el('div', { class: 'shop-row__side' }, [button(openTalk === x.i ? t('camp.talks.hide') : t(x.seen ? 'camp.talks.again' : 'camp.talks.listen'), () => doTalk(x.i), {
          key: `talk:${x.i}`, primary: !x.seen, pressed: openTalk === x.i,
        })]),
      ]),
      openTalk === x.i ? talkView(x) : null,
    ])));
    const bonds = C.supportList(g);
    return [
      note(t('camp.talks.help')),
      section(t('camp.talks.talksTitle'), talks.length ? list : emptyLine(t('camp.talks.none'))),
      section(t('camp.talks.bondsTitle'), bonds.length
        ? el('ul', { class: 'shop-list camp-bonds', role: 'list' }, bonds.map((p) => el('li', { class: 'shop-row' }, [
          el('div', { class: 'shop-row__main' }, [
            el('span', { class: 'shop-row__name', text: `${heroName(p.a)} & ${heroName(p.b)}` }),
            el('span', { class: 'shop-row__sub', text: p.next ? t('camp.talks.toNext', { points: p.points, need: p.next.need, rank: p.next.rank }) : t('camp.talks.maxed', { points: p.points }) }),
          ]),
          el('div', { class: 'shop-row__side' }, [el('span', { class: `camp-rank camp-rank--${p.rank || 'none'}`, text: p.rank || '–', 'aria-label': p.rank ? t('camp.talks.rankLabel', { rank: p.rank }) : t('camp.talks.noRank') })]),
        ])))
        : emptyLine(t('camp.talks.noBonds'))),
      note(t('camp.talks.bonusHelp')),
    ];
  }

  function doTalk(i) {
    const g = game();
    const talk = g.camp.talks[i];
    if (!talk) return;
    if (openTalk === i) { openTalk = null; audio.play('cancel'); render(); return; }
    openTalk = i;
    const first = !talk.seen;
    C.markTalkSeen(g, i);
    if (first) ctx.persist();
    audio.play('confirm');
    render();
    const tk = C.talkFor(talk.a, talk.b, talk.rank);
    const params = { a: heroName(tk.first), b: heroName(tk.second) };
    ctx.announce(`${heroName(tk.first)}: ${t(`camp.talks.lines.${tk.id}.a`, params)} ${heroName(tk.second)}: ${t(`camp.talks.lines.${tk.id}.b`, params)}`);
  }

  /* ---------- Vila och avfärd ---------- */
  function doRest() {
    const g = game();
    const r = W.rest(g);
    pot = { main: null, side: null };
    const cap = D.CAMP.RECOVERY.restCap;
    const note = r.healed.length ? ` ${t('world.gm.restHealed', { cap })}` : r.hurt ? ` ${t('world.gm.restCapped', { cap })}` : '';
    done(`${t(r.newDay ? 'world.gm.restNewDay' : 'world.gm.rest', {
      day: g.day, time: t(`times.${g.timeOfDay}`).toLocaleLowerCase(getLanguage()), weather: t(`weather.${g.currentWeather}`).toLocaleLowerCase(getLanguage()),
    })}${note}`, 'confirm');
  }

  function leave() {
    audio.play('cancel');
    ctx.leave(mode);
  }

  /**
   * Öppna lägret. mode: 'field' (lägereld) eller 'garrison' (gillet i Oakhaven).
   * resume: tillbaka från truppskärmen (samma flik och samma hjälte).
   */
  function open({ mode: m = 'field', resume = false } = {}) {
    const g = game();
    if (!resume) {
      mode = m;
      tab = 'party';
      selected = null;
      openTalk = null;
      pot = { main: null, side: null };
      brewSlots = [];
      if (!g.world.seen.includes('camp')) {
        g.world.seen.push('camp');
        sayKey('camp.gm.first', {}, { speak: false });
      } else if (newTalks()) {
        sayKey('camp.gm.talks', { n: newTalks() }, { speak: false });
      } else {
        sayKey(mode === 'garrison' ? 'camp.gm.garrison' : mode === 'dungeon' ? 'camp.gm.dungeon' : 'camp.gm.welcome', {}, { speak: false });
      }
    } else if (gmText) {
      FOE.narrative.set($('#camp-gm-text'), gmText());
    }
    render();
  }

  function close() {}

  function onKey(e) {
    if (!ctx?.isOpen() || e.defaultPrevented) return;
    if (document.querySelector('dialog[open]')) return;
    const tabEl = e.target.closest?.('.town-tab');
    if (tabEl && tabEl.closest('#screen-camp') && ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const i = TABS.indexOf(tabEl.dataset.tab);
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
      switchTab(TABS[j], true);
    }
  }

  function init(c) {
    ctx = c;
    document.addEventListener('keydown', onKey);
  }

  function refresh() {
    if (!ctx?.isOpen()) return;
    stage?.setScene(campScene(), { fit: 'contain' });
    stageKey = null; // figurerna ritas om (ny bild eller nytt språk)
    render();
    if (gmText) FOE.narrative.set($('#camp-gm-text'), gmText());
  }

  FOE.campScreen = { init, open, close, render: refresh };
})(window.FOE = window.FOE || {});
