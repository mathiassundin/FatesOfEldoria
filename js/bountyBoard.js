/**
 * bountyBoard.js – Anslagstavlan för sidouppdragen (steg 9, js/bounty.js).
 *
 * Samma tavla visas i gillet i Oakhaven (js/townScreen.js) och i garnisonen i
 * Highwatch (tjänstedialogen i js/worldScreen.js):
 *   - det antagna uppdraget (plats, nivå, belöning) med knappen Överge
 *   - dygnets uppdrag med knappen Ta uppdraget
 *
 *   FOE.bountyBoard.render(container, board, { persist, announce, onChange })
 */
(function (FOE) {
  'use strict';

  const { t } = FOE.i18n;
  const D = FOE.data;
  const { audio } = FOE;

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

  const placeOf = (id) => D.WORLD.NODES[id].name || t(`world.kindsIndef.${D.WORLD.NODES[id].kind}`);

  /** Ett uppdrag som kort: rubrik, sort, plats, nivå och belöning. */
  function card(game, offer, actions) {
    const B = FOE.bounty;
    const special = offer.special && D.BOUNTIES.SPECIAL[offer.special] ? offer.special : null;
    return el('li', { class: `bounty${special ? ' bounty--special' : ''}`, 'data-kind': offer.kind }, [
      el('p', { class: 'bounty__kind', text: special ? t('bounty.special.kind', { kind: t(`bounty.kinds.${offer.kind}.name`) }) : t(`bounty.kinds.${offer.kind}.name`) }),
      el('h5', { class: 'bounty__title', text: B.title(game, offer) }),
      el('p', { class: 'bounty__text', text: special ? t(`bounty.special.${special}`, { name: offer.outlaw }) : t(`bounty.kinds.${offer.kind}.text`, { name: offer.outlaw || '', turns: D.BOUNTIES.KINDS.survive.turns }) }),
      el('ul', { class: 'bounty__facts', role: 'list' }, [
        el('li', { text: t('bounty.where', { place: placeOf(offer.at) }) }),
        el('li', { text: t('bounty.level', { level: offer.level }) }),
        el('li', { text: t('bounty.reward', { gold: offer.gold, item: t(`items.${offer.item}.name`) }) }),
      ]),
      el('div', { class: 'bounty__actions' }, actions),
    ]);
  }

  function btn(label, fn, { primary = false, key = '' } = {}) {
    const b = el('button', { type: 'button', class: `btn btn--small${primary ? ' btn--primary' : ''}`, text: label });
    if (key) b.dataset.bact = key;
    b.addEventListener('click', fn);
    return b;
  }

  function render(container, board, ctx) {
    const B = FOE.bounty;
    const game = ctx.getGame();
    const cur = B.active(game);
    const list = B.offers(game, board);
    const redo = () => { ctx.persist(); render(container, board, ctx); ctx.onChange?.(); };
    const parts = [];
    parts.push(el('p', { class: 'town-note', text: t('bounty.help', { done: game.bounty?.done || 0 }) }));
    if (cur) {
      parts.push(el('h4', { class: 'bounty-board__head', text: t('bounty.activeTitle') }));
      parts.push(el('ul', { class: 'bounty-board__list', role: 'list' }, card(game, cur, [
        el('p', { class: 'bounty__go', text: game.location === cur.at ? t('bounty.here') : t('bounty.goTo', { place: placeOf(cur.at) }) }),
        btn(t('bounty.abandon'), () => {
          const r = B.abandon(game);
          audio.play('cancel');
          ctx.announce(t('bounty.abandoned', { name: B.title(game, r.offer) }));
          redo();
        }, { key: 'abandon' }),
      ])));
    }
    parts.push(el('h4', { class: 'bounty-board__head', text: t('bounty.offersTitle', { day: game.day }) }));
    if (list.length) {
      parts.push(el('ul', { class: 'bounty-board__list', role: 'list' }, list.map((o) => card(game, o, [
        btn(t(cur ? 'bounty.swap' : 'bounty.accept'), () => {
          const r = B.accept(game, board, o.key);
          if (!r.ok) { audio.play('cancel'); return; }
          audio.play('confirm');
          ctx.announce(t('bounty.accepted', { name: B.title(game, r.offer), place: placeOf(r.offer.at) }));
          redo();
        }, { primary: !cur, key: `accept:${o.key}` }),
      ]))));
    } else parts.push(el('p', { class: 'town-note', text: t('bounty.empty') }));
    container.replaceChildren(...parts);
  }

  FOE.bountyBoard = { render };
})(window.FOE = window.FOE || {});
