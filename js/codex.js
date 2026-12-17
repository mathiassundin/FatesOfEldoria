/**
 * codex.js – Spelguiden (steg 9, GDD 8.2, tillägget §8, designbeslut rad 9 och 3.12).
 *
 * En dialog med flikar och sökfält. Den nås från huvudmenyn, från inställningarna
 * (fliken Spelguide har länkar till varje flik), från knappen i toppraden och
 * från stridsmenyn.
 *
 * TABS: flikarna i GDD 8.2:s ordning plus Världen och Spelledarens tips. Varje
 * artikel är en nyckel i locales: guide.codex.articles.<id>.title / .text. Några
 * artiklar återanvänder de korta texterna från den gamla guiden (guide.<x>Title/Text).
 * Vapen- och magitriangeln får en tabell och en extra rad (guide.codex.articles.
 * weaponTable/magicTable: tabellens rubrik och text). Spelledarens tips
 * är tipsen från striden (battle.tips.text).
 *
 * Bestiariet och Ödets krönika (0.13) är egna flikar som ritas ur js/chronicle.js
 * (custom: true) och gäller alla äventyr. De ingår inte i sökningen.
 *
 *   FOE.codex.open(tab?)   tab = flikens id (standard: den senast öppnade)
 */
(function (FOE) {
  'use strict';

  const { t, tRaw } = FOE.i18n;
  const { audio } = FOE;
  const $ = (sel, root = document) => root.querySelector(sel);

  // artikel: id, eller [id, titelnyckel, textnyckel] när den återanvänder guide.*
  const OLD = (name) => [name, `guide.${name}Title`, `guide.${name}Text`];
  const TABS = Object.freeze([
    { id: 'basics', articles: ['prep', 'phases', 'combat', 'attacks', 'forecast', 'danger', 'objectives'] },
    { id: 'triangle', articles: [OLD('triangle'), OLD('magic'), OLD('bow'), 'tomes', 'staves'] },
    { id: 'elements', articles: ['resonance', 'terrain', 'weather', 'daynight'] },
    { id: 'dice', articles: [OLD('fate'), OLD('travel'), 'checks', 'gm', 'table'] },
    { id: 'progress', articles: [OLD('level'), 'promotion', 'durability', 'convoy', 'camp', 'support', OLD('rest'), OLD('paragon'), 'chronicleInfo'] },
    { id: 'world', articles: ['story', 'regions', 'towns', 'services', 'bounties', OLD('dungeon'), OLD('tavern'), 'heroQuests', 'treasure', 'endgame'] },
    { id: 'tips', articles: ['tips'] },
    { id: 'bestiary', articles: [], custom: true },
    { id: 'chronicle', articles: [], custom: true },
  ]);

  let tab = 'basics';
  let query = '';

  const keysOf = (a) => (Array.isArray(a) ? { id: a[0], title: a[1], text: a[2] } : { id: a, title: `guide.codex.articles.${a}.title`, text: `guide.codex.articles.${a}.text` });
  const TABLES = Object.freeze({ triangle: 'weapon', magic: 'magic' });
  const PARAMS = () => {
    const T = FOE.data?.TABLE;
    return {
      spd: FOE.battle?.FOLLOW_UP_SPEED ?? 6,
      // Table Mode (data/table.js)
      ac: T?.ac.base ?? 10, defend: T?.defend ?? 4, guard: T?.guard.ac ?? 2, flee: T?.flee.need ?? 10,
      glance: T?.glancing.upTo ?? 2, strong: T?.strong.from ?? 10,
    };
  };

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of [].concat(children)) if (c != null) node.append(c);
    return node;
  }

  /** Vapen- eller magitriangeln som tabell: typ, slår, förlorar mot. */
  function triangleTable(kind) {
    const order = kind === 'weapon' ? ['sword', 'axe', 'lance'] : ['anima', 'light', 'dark'];
    const name = (w) => t(`weaponTypes.${w}`);
    const rows = order.map((w, i) => el('tr', {}, [
      el('th', { scope: 'row', text: name(w) }),
      el('td', { class: 'codex-tri__win', text: `▲ ${name(order[(i + 1) % 3])}` }),
      el('td', { class: 'codex-tri__lose', text: `▼ ${name(order[(i + 2) % 3])}` }),
    ]));
    return el('table', { class: 'codex-tri' }, [
      el('caption', { class: 'visually-hidden', text: t(`guide.codex.articles.${kind}Table.title`) }),
      el('thead', {}, el('tr', {}, [
        el('th', { scope: 'col', text: t('guide.codex.table.type') }),
        el('th', { scope: 'col', text: t('guide.codex.table.beats') }),
        el('th', { scope: 'col', text: t('guide.codex.table.losesTo') }),
      ])),
      el('tbody', {}, rows),
    ]);
  }

  /** Artikelns innehåll (text, tabell eller tipslista). */
  function body(a) {
    const k = keysOf(a);
    if (k.id === 'tips') {
      const tips = Object.values(tRaw('battle.tips.text') || {});
      return [el('p', { text: t('guide.codex.articles.tips.text') }), el('ul', { class: 'guide-tips', role: 'list' }, tips.map((x) => el('li', { text: x })))];
    }
    const parts = [el('p', { text: t(k.text, PARAMS()) })];
    const table = TABLES[k.id];
    if (table) {
      parts.unshift(triangleTable(table));
      parts.push(el('p', { text: t(`guide.codex.articles.${table}Table.text`) }));
    }
    return parts;
  }

  /** Söktext för en artikel (titel, text och tipsen). */
  function haystack(a) {
    const k = keysOf(a);
    const extra = k.id === 'tips' ? Object.values(tRaw('battle.tips.text') || {}).join(' ') : '';
    const table = TABLES[k.id] ? t(`guide.codex.articles.${TABLES[k.id]}Table.text`) : '';
    return `${t(k.title)} ${t(k.text, PARAMS())} ${table} ${extra}`.toLocaleLowerCase();
  }

  /* ---------- Bestiariet och krönikan (js/chronicle.js) ---------- */
  const D = () => FOE.data;
  const enemyName = (id) => D().ENEMIES[id].name || t(`enemies.${id}`);

  function bestiary() {
    const C = FOE.chronicle;
    const rec = C.record;
    const seen = C.BESTIARY.filter((id) => rec.seen[id]).length;
    const cards = C.BESTIARY.map((id) => {
      const e = D().ENEMIES[id];
      if (!rec.seen[id]) {
        return el('li', { class: 'bestiary__card is-unknown' }, [
          el('span', { class: 'bestiary__portrait bestiary__portrait--unknown', 'aria-hidden': 'true', text: '?' }),
          el('div', { class: 'bestiary__main' }, [
            el('h4', { class: 'bestiary__name', text: t('chronicle.bestiary.unknown') }),
            el('p', { class: 'bestiary__line', text: t('chronicle.bestiary.unknownText') }),
          ]),
        ]);
      }
      const canvas = el('canvas', { class: 'bestiary__portrait', width: 128, height: 128, 'aria-hidden': 'true' });
      try { FOE.renderer.drawPortrait(canvas, FOE.battleRenderer.portraitDef({ kind: 'enemy', ref: id, side: 'enemy' })); } catch { /* reserv: tom ruta */ }
      const weapon = e.equipment?.weapon;
      const tags = [e.boss ? t('chronicle.bestiary.boss') : null, (e.size || 1) > 1 ? t('chronicle.bestiary.giant', { n: e.size }) : null].filter(Boolean);
      return el('li', { class: `bestiary__card${e.boss ? ' is-boss' : ''}` }, [
        canvas,
        el('div', { class: 'bestiary__main' }, [
          el('h4', { class: 'bestiary__name', text: enemyName(id) }),
          el('p', { class: 'bestiary__line', text: t('chronicle.bestiary.line', { cls: t(`classes.${e.classId}`), element: t(`elements.${e.element}`), level: e.level }) }),
          weapon ? el('p', { class: 'bestiary__line', text: t('chronicle.bestiary.weapon', { weapon: t(`items.${weapon}.name`) }) }) : null,
          el('p', { class: 'bestiary__line bestiary__count', text: [t('chronicle.bestiary.defeated', { n: rec.defeated[id] || 0 }), ...tags].join(' · ') }),
        ]),
      ]);
    });
    return [
      el('p', { class: 'codex__hits', text: t('chronicle.bestiary.count', { n: seen, total: C.BESTIARY.length }) }),
      el('ul', { class: 'bestiary', role: 'list' }, cards),
    ];
  }

  function chronicle() {
    const C = FOE.chronicle;
    const rec = C.record;
    const done = C.ACHIEVEMENTS.filter((a) => rec.ach[a.id]).length;
    return [
      el('p', { class: 'codex__hits', text: t('chronicle.count', { n: done, total: C.ACHIEVEMENTS.length }) }),
      el('ul', { class: 'chronicle', role: 'list' }, C.ACHIEVEMENTS.map((a) => {
        const got = rec.ach[a.id];
        return el('li', { class: `chronicle__item${got ? ' is-done' : ''}` }, [
          el('span', { class: 'chronicle__mark', 'aria-hidden': 'true', text: got ? '★' : '☆' }),
          el('div', { class: 'chronicle__main' }, [
            el('h4', { class: 'chronicle__title', text: t(`chronicle.ach.${a.id}.title`) }),
            el('p', { class: 'chronicle__text', text: t(`chronicle.ach.${a.id}.text`) }),
            el('p', { class: 'chronicle__state', text: got ? t(got.day != null ? 'chronicle.when' : 'chronicle.whenDate', { day: got.day, date: got.at }) : t('chronicle.locked') }),
          ]),
        ]);
      })),
    ];
  }

  function render() {
    const tabs = $('#codex-tabs');
    tabs.replaceChildren(...TABS.map((x) => {
      const b = el('button', {
        type: 'button', role: 'tab', class: 'codex__tab', id: `codex-tab-${x.id}`, 'aria-controls': 'codex-body',
        'aria-selected': String(!query && x.id === tab), tabindex: x.id === tab ? '0' : '-1', text: t(`guide.codex.tabs.${x.id}`),
      });
      b.dataset.tab = x.id;
      return b;
    }));
    const list = [];
    if (query) {
      const q = query.toLocaleLowerCase();
      for (const x of TABS) for (const a of x.articles) if (haystack(a).includes(q)) list.push([x.id, a]);
    } else for (const a of TABS.find((x) => x.id === tab).articles) list.push([tab, a]);
    const out = $('#codex-body');
    out.setAttribute('aria-labelledby', query ? 'codex-search-label' : `codex-tab-${tab}`);
    if (!query && TABS.find((x) => x.id === tab).custom && FOE.chronicle) {
      out.replaceChildren(...(tab === 'bestiary' ? bestiary() : chronicle()));
      out.scrollTop = 0;
      return;
    }
    out.replaceChildren(
      ...(query ? [el('p', { class: 'codex__hits', text: list.length ? t(list.length === 1 ? 'guide.codex.hitsOne' : 'guide.codex.hits', { n: list.length, q: query }) : t('guide.codex.noHits', { q: query }) })] : []),
      ...list.map(([tabId, a]) => {
        const k = keysOf(a);
        return el('article', { class: 'codex-article', 'data-article': k.id }, [
          el('h3', { class: 'codex-article__title' }, [
            t(k.title),
            query ? el('span', { class: 'codex-article__tab', text: t(`guide.codex.tabs.${tabId}`) }) : null,
          ]),
          ...body(a),
        ]);
      }),
    );
    out.scrollTop = 0;
  }

  function select(id, focus = false) {
    tab = id;
    query = '';
    $('#codex-search').value = '';
    render();
    if (focus) $(`#codex-tab-${id}`)?.focus();
  }

  function onTabsKey(e) {
    const btn = e.target.closest('.codex__tab');
    if (!btn) return;
    const ids = TABS.map((x) => x.id);
    const i = ids.indexOf(btn.dataset.tab);
    const map = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: ids.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    select(ids[(map[e.key] + ids.length) % ids.length], true);
  }

  function open(id = null) {
    const d = $('#codex-dialog');
    if (id && TABS.some((x) => x.id === id)) tab = id;
    query = '';
    $('#codex-search').value = '';
    render();
    audio.play('click');
    if (!d.open) d.showModal();
    $(`#codex-tab-${tab}`)?.focus();
  }

  function init() {
    $('#codex-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.codex__tab');
      if (!b) return;
      audio.play('click');
      select(b.dataset.tab, true);
    });
    $('#codex-tabs').addEventListener('keydown', onTabsKey);
    $('#codex-search').addEventListener('input', (e) => {
      query = e.target.value.trim();
      render();
      $('#codex-status').textContent = query ? $('#codex-body .codex__hits').textContent : '';
    });
    $('#codex-close').addEventListener('click', () => $('#codex-dialog').close());
    // länkarna i inställningarnas guideflik
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-codex-tab]');
      if (b) open(b.dataset.codexTab);
    });
  }

  /** Rita om vid språkbyte. */
  function refresh() {
    if ($('#codex-dialog')?.open) render();
  }

  FOE.codex = { TABS, init, open, refresh };
})(window.FOE = window.FOE || {});
