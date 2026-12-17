/**
 * serviceScreen.js – Panelen i byarnas tjänstedialog (steg 10, js/services.js).
 *
 * Tjänstedialogen öppnas från platskortet på världskartan (js/worldScreen.js).
 * Under bilden och beskrivningen ritar den här filen tjänstens panel:
 *   Flodkajen (Alderford)        dagens fångst, kött, fisk och bär och resproviant
 *   Garnisonen (Highwatch)       anslagstavlan (js/bountyBoard.js)
 *   Övningsplatsen (Hammerfall)  vapen-EXP per hjälte och vapentyp
 *   Mirellas apotek (Whisperfen) brygder och bär
 *   Basaren (Sunscorch)          dygnets sex varor
 *   Arenan (Sunscorch)           fem ranker, högst tre hjältar
 *
 *   FOE.serviceScreen.render(container, node, service, ctx)
 *     ctx: { getGame, persist, announce, onChange, startArena(rank) }
 */
(function (FOE) {
  'use strict';

  const { t, tRaw, getLanguage } = FOE.i18n;
  const D = FOE.data;
  const G = FOE.game;
  const { ITEMS, ROSTER_BY_ID, SERVICES } = D;
  const { audio } = FOE;
  const R = FOE.renderer;

  let message = '';

  /* ---------- DOM-hjälp (samma som i townScreen) ---------- */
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

  const fmt = (n) => new Intl.NumberFormat(getLanguage()).format(n);
  const goldText = (n) => t('party.gold', { gold: fmt(n) });
  const itemName = (id) => t(`items.${id}.name`);
  const heroName = (id) => ROSTER_BY_ID[id]?.name || id;
  // tjänsternas egna skäl (services.reasons), annars stadens (town.reasons: guld, full kista …)
  const reasonText = (r) => t(`${tRaw(`services.reasons.${r.reason}`) != null ? 'services' : 'town'}.reasons.${r.reason}`, { gold: goldText(r.need || 0), rank: r.rank || '' });

  function iconFor(id) {
    const c = el('canvas', { width: 12, height: 12, 'aria-hidden': 'true' });
    R.drawItemIcon(c, id);
    return R.decorateItemIcon(el('span', { class: 'item-icon' }, c), { id });
  }

  function button(label, onClick, { key, primary = false, disabled = false, reason = '', aria = null } = {}) {
    return el('button', {
      type: 'button',
      class: `btn btn--small${primary ? ' btn--primary' : ''}`,
      'data-key': key || null,
      'aria-disabled': disabled ? 'true' : null,
      'aria-label': aria,
      title: disabled && reason ? reason : null,
      onclick: () => {
        if (disabled) {
          audio.play('cancel');
          if (reason) {
            message = reason;
            cur.ctx.announce(reason, { assertive: true });
            draw();
          }
          return;
        }
        onClick();
      },
    }, label);
  }

  /** En rad: bild, namn, beskrivning, pris och knappar (samma klasser som stadens butiker). */
  function row({ item, title, sub = '', price = null, actions = [], key = null, cls = '' }) {
    return el('li', { class: `shop-row${cls ? ` ${cls}` : ''}`, 'data-row': key }, [
      item ? iconFor(item) : null,
      el('div', { class: 'shop-row__main' }, [
        el('span', { class: 'shop-row__name', text: title }),
        sub ? el('span', { class: 'shop-row__sub', text: sub }) : null,
      ]),
      el('div', { class: 'shop-row__side' }, [
        price != null ? el('span', { class: 'shop-row__price', text: price }) : null,
        ...actions,
      ]),
    ]);
  }

  const section = (title, children) => el('section', { class: 'town-section' }, [
    el('h4', { class: 'town-section__title', text: title }),
    ...[].concat(children),
  ]);
  const note = (text) => el('p', { class: 'town-note', text });

  /** Vilka i truppen kan bära föremålet. */
  function usersLine(g, id) {
    const def = ITEMS[id];
    if (def.category === 'consumable' || def.category === 'material') return '';
    const users = Object.values(g.roster).filter((u) => G.canEquip(u, def).ok).map((u) => heroName(u.id));
    return users.length ? t('town.usableBy', { names: users.join(', ') }) : t('town.usableByNone');
  }

  function ownedCount(g, id) {
    if (ITEMS[id].category === 'material') return g.materials[id] || 0;
    return g.convoy.filter((c) => c.id === id).reduce((s, c) => s + (c.qty || 1), 0);
  }

  /* ---------- Handlingar ---------- */
  let cur = null; // { container, node, service, ctx }

  function after(r, okText, sound = 'coin') {
    if (!r.ok) {
      audio.play('cancel');
      message = reasonText(r);
      cur.ctx.announce(message, { assertive: true });
    } else {
      audio.play(sound);
      cur.ctx.persist();
      message = okText;
      cur.ctx.announce(okText);
    }
    draw();
    cur.ctx.onChange?.();
  }

  /* ---------- Butiker (kajen, apoteket och basaren) ---------- */
  function shopList(service, ids) {
    const g = cur.ctx.getGame();
    const S = FOE.services;
    return el('ul', { class: 'shop-list', role: 'list' }, ids.map((id) => {
      const price = S.priceOf(g, service, id);
      const soldOut = S.isSoldOut(g, service, id);
      const fits = FOE.town.convoyFits(g, id, 1);
      const reason = soldOut ? t('services.reasons.soldOut') : price > g.gold ? reasonText({ reason: 'gold', need: price - g.gold })
        : !fits ? reasonText({ reason: ITEMS[id].category === 'material' || ITEMS[id].stack ? 'stackFull' : 'convoyFull' }) : '';
      const owned = ownedCount(g, id);
      const market = service === 'wharf' && price < ITEMS[id].price ? t('services.wharf.marketPrice', { gold: goldText(ITEMS[id].price) }) : '';
      const sub = [FOE.partyScreen.itemInfo(G.makeItem({ nextUid: 1 }, id)), usersLine(g, id), market, owned ? t('town.owned', { n: owned }) : ''].filter(Boolean).join(' · ');
      return row({
        item: id, key: id, title: itemName(id), sub, cls: soldOut ? 'is-unknown' : '',
        price: soldOut ? t('services.soldOut') : goldText(price),
        actions: [button(t('town.buy'), () => after(S.buy(g, service, id), t('services.bought', { item: itemName(id), gold: goldText(price) })), {
          key: `buy:${id}`, disabled: !!reason, reason,
          aria: `${t('town.buy')}: ${itemName(id)}, ${goldText(price)}${reason ? `. ${reason}` : ''}`,
        })],
      });
    }));
  }

  function wharf() {
    const g = cur.ctx.getGame();
    const S = FOE.services;
    const P = SERVICES.WHARF.provisions;
    const left = S.provisions(g);
    const catchId = S.catchOfDay(g);
    const full = left >= P.hops;
    const reason = full ? t('services.reasons.provisionsFull') : P.price > g.gold ? reasonText({ reason: 'gold', need: P.price - g.gold }) : '';
    return [
      note(t('services.wharf.help')),
      section(t('services.wharf.provisionsTitle'), [
        el('ul', { class: 'shop-list', role: 'list' }, row({
          key: 'provisions', title: t('services.wharf.provisions'),
          sub: [t('services.wharf.provisionsText', { bonus: P.bonus, hops: P.hops }), left ? t('services.wharf.provisionsLeft', { n: left }) : t('services.wharf.provisionsNone')].join(' · '),
          price: goldText(P.price),
          actions: [button(t('town.buy'), () => after(S.buyProvisions(g), t('services.wharf.provisionsBought', { hops: P.hops, bonus: P.bonus })), {
            key: 'buy:provisions', disabled: !!reason, reason,
            aria: `${t('town.buy')}: ${t('services.wharf.provisions')}, ${goldText(P.price)}${reason ? `. ${reason}` : ''}`,
          })],
        })),
      ]),
      section(t('services.wharf.catchTitle', { item: itemName(catchId) }), shopList('wharf', [catchId])),
      section(t('services.wharf.goodsTitle'), shopList('wharf', SERVICES.WHARF.goods.filter((id) => id !== catchId))),
    ];
  }

  function apothecary() {
    const g = cur.ctx.getGame();
    const greet = g.roster.mirella ? 'services.apothecary.helpApprentice' : 'services.apothecary.help';
    return [note(t(greet)), mirellaQuest(g), shopList('apothecary', SERVICES.APOTHECARY)].filter(Boolean);
  }

  /** Mirellas stora brygd: lämna ingredienserna, så ansluter hon (0.11). */
  function mirellaQuest(g) {
    const S = FOE.services;
    const st = S.mirellaStatus(g);
    if (st.reason === 'joined') return null;
    const later = st.reason === 'mirellaLater';
    const needs = Object.entries(SERVICES.MIRELLA.needs);
    const have = needs.map(([id, n]) => t('services.apothecary.quest.need', { item: itemName(id), have: Math.min(n, g.materials[id] || 0), n })).join(' · ');
    const reason = later ? t('services.apothecary.quest.later')
      : st.ok ? '' : t('services.apothecary.quest.missing', { list: st.missing.map(([id, n]) => `${n} ${itemName(id)}`).join(', ') });
    const label = t('services.apothecary.quest.give');
    return section(t('services.apothecary.quest.title'), [
      note(t(later ? 'services.apothecary.quest.teaser' : 'services.apothecary.quest.text')),
      el('ul', { class: 'shop-list', role: 'list' }, row({
        item: needs[0][0], key: 'mirella', title: t('services.apothecary.quest.name'), sub: later ? '' : have,
        actions: [button(label, () => {
          const r = S.mirellaJoin(g);
          after(r, t('services.apothecary.quest.joined'), 'levelUp');
          if (r.ok) FOE.battleScreen.playScene('apothecary_mirella', null);
        }, { key: 'mirella:join', primary: st.ok, disabled: !st.ok, reason, aria: `${label}${reason ? `. ${reason}` : ''}` })],
      })),
    ]);
  }

  function bazaar() {
    const g = cur.ctx.getGame();
    return [note(t('services.bazaar.help', { n: SERVICES.BAZAAR.daily, day: g.day })), shopList('bazaar', FOE.services.bazaarStock(g))];
  }

  /* ---------- Övningsplatsen ---------- */
  function training() {
    const g = cur.ctx.getGame();
    const S = FOE.services;
    const st = S.state(g);
    const ids = [...g.party, ...Object.keys(g.roster).filter((id) => !g.party.includes(id))];
    const rows = ids.map((id) => {
      const u = g.roster[id];
      const types = Object.keys(u.weaponExp || {});
      const ranks = types.map((type) => {
        const p = G.rankProgress(u.weaponExp[type]);
        return p.next ? t('services.training.rankLine', { type: t(`weaponTypes.${type}`), rank: p.rank, pct: p.pct }) : t('services.training.rankMax', { type: t(`weaponTypes.${type}`), rank: p.rank });
      }).join(' · ');
      const done = st.trained.includes(id);
      return row({
        key: `hero:${id}`, title: `${heroName(id)}${g.party.includes(id) ? '' : ` (${t('services.training.reserve')})`}`,
        sub: [t(`classes.${u.classId}`), ranks, done ? t('services.training.doneToday') : ''].filter(Boolean).join(' · '),
        cls: done ? 'is-unknown' : '',
        actions: types.map((type) => {
          const s = S.trainStatus(g, id, type);
          const label = s.price ? t('services.training.train', { type: t(`weaponTypes.${type}`), gold: goldText(s.price) }) : t('services.training.trainMax', { type: t(`weaponTypes.${type}`) });
          const reason = s.ok ? '' : reasonText(s);
          return button(label, () => {
            const r = S.train(g, id, type);
            after(r, r.ok ? t(r.rankUp ? 'services.training.rankUp' : 'services.training.trained', {
              name: heroName(id), type: t(`weaponTypes.${type}`), exp: r.gained, rank: r.rankUp || '', gold: goldText(r.cost),
            }) : '', r.rankUp ? 'levelUp' : 'confirm');
          }, { key: `train:${id}:${type}`, disabled: !s.ok, reason, aria: `${heroName(id)}: ${label}${reason ? `. ${reason}` : ''}` });
        }),
      });
    });
    return [note(t('services.training.help', { exp: SERVICES.TRAINING.gain })), el('ul', { class: 'shop-list', role: 'list' }, rows)];
  }

  /* ---------- Arenan ---------- */
  function arena() {
    const g = cur.ctx.getGame();
    const S = FOE.services;
    const A = SERVICES.ARENA;
    const a = S.state(g).arena;
    const parts = [note(t('services.arena.help', { n: A.maxHeroes, level: S.arenaLevel(g) }))];
    if (a.day === g.day) parts.push(el('p', { class: 'service__status', text: t('services.arena.restDay') }));
    parts.push(el('ul', { class: 'bounty-board__list arena-ranks', role: 'list' }, A.ranks.map((r, i) => {
      const info = S.rankInfo(g, i);
      const st = S.arenaStatus(g, i);
      const name = t(`services.arena.ranks.${r.id}`);
      const reward = info.reward.item
        ? t('services.arena.rewardFirst', { gold: goldText(info.reward.gold), item: itemName(info.reward.item) })
        : t('services.arena.rewardRepeat', { gold: goldText(info.reward.gold) });
      const state = info.cleared ? t('services.arena.cleared') : info.open ? t('services.arena.open') : t('services.arena.locked');
      return el('li', { class: `bounty arena-rank${info.cleared ? ' is-cleared' : ''}${info.open ? '' : ' is-locked'}`, 'data-rank': r.id }, [
        el('p', { class: 'bounty__kind', text: t('services.arena.rankN', { n: i + 1, state }) }),
        el('h5', { class: 'bounty__title', text: name }),
        el('p', { class: 'bounty__text', text: t(`services.arena.rankText.${r.id}`) }),
        el('ul', { class: 'bounty__facts', role: 'list' }, [
          el('li', { text: t('bounty.level', { level: info.level }) }),
          el('li', { text: t('services.arena.foes', { n: r.foes.length }) }),
          el('li', { text: t('services.arena.fee', { gold: goldText(r.fee) }) }),
          el('li', { text: reward }),
        ]),
        info.open ? el('div', { class: 'bounty__actions' }, button(t('services.arena.enter', { gold: goldText(r.fee) }), () => {
          audio.play('confirm');
          cur.ctx.startArena(i);
        }, { key: `arena:${r.id}`, primary: true, disabled: !st.ok, reason: st.ok ? '' : reasonText(st), aria: `${t('services.arena.enter', { gold: goldText(r.fee) })}: ${name}${st.ok ? '' : `. ${reasonText(st)}`}` })) : null,
      ]);
    })));
    return parts;
  }

  /* ---------- Rita ---------- */
  const PANELS = { wharf, apothecary, bazaar, training, arena };

  /** Har tjänsten en panel (annars visas bara texten)? */
  const has = (node, service) => !!PANELS[service] || (service === 'garrison' && !!D.BOUNTIES.BOARDS[node]);

  function draw() {
    const { container, node, service, ctx } = cur;
    if (service === 'garrison') {
      FOE.bountyBoard.render(container, node, ctx);
      return;
    }
    const g = ctx.getGame();
    const head = el('p', { class: 'service__gold' }, [
      el('span', { text: t('services.goldLine', { gold: goldText(g.gold) }) }),
    ]);
    const msg = message ? el('p', { class: 'service__msg', text: message }) : null;
    // fokus och scroll står kvar när panelen ritas om efter ett köp (samma knapp får fokus igen)
    const focusKey = container.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const scroll = container.closest('.dialog__inner')?.scrollTop;
    container.replaceChildren(...[head, msg, el('div', { class: 'card card--parchment service-panel' }, PANELS[service]())].filter(Boolean));
    if (scroll != null) container.closest('.dialog__inner').scrollTop = scroll;
    if (focusKey) container.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
  }

  /** Rita tjänstens panel. fresh = nyss öppnad (tidigare besked tas bort). */
  function render(container, node, service, ctx, { fresh = false } = {}) {
    if (fresh) message = '';
    cur = { container, node, service, ctx };
    draw();
  }

  FOE.serviceScreen = { render, has };
})(window.FOE = window.FOE || {});
