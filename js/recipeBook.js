/**
 * recipeBook.js – Receptboken där man brygger: apoteket i städernas marknad
 * (js/townScreen.js) och lägerbryggningen (js/campScreen.js).
 *
 * Alla recept syns från början: vilken dryck det blir, hur många bär av varje
 * sort som behövs, hur många man har och hur många gånger det räcker. Då vet
 * man vad man ska spara till. En knapp brygger receptet direkt.
 *
 * Standarddrycker (BREWS utan town) bryggs i alla städer. Stadens
 * specialiteter (town) bryggs bara i den stadens apotek, och visas i de andra
 * städerna med var de finns. Lägret brygger bara standarddrycker av två
 * ingredienser.
 *
 * Reglerna (brewStatus/brew) finns i js/town.js och js/camp.js. Skärmen skickar
 * med sina egna DOM-hjälpare (el, icon, button), så att knapparna beter sig
 * likadant som resten av skärmen (spärrade knappar förklarar varför).
 */
(function (FOE) {
  'use strict';

  const { t, tRaw } = FOE.i18n;
  const D = FOE.data;
  const itemName = (id) => t(`items.${id}.name`);
  const townName = (id) => D.WORLD.NODES[id]?.name || id;
  /** Beskrivningen, eller föremålets värden (läkedryckerna har ingen egen text). */
  const descOf = (id) => tRaw(`items.${id}.desc`) || FOE.partyScreen?.itemInfo({ id }) || '';

  /**
   * Varje recept i siffror: behov per ingrediens, vad man har och hur många
   * gånger det räcker. blocked = går inte att brygga här (annan stad eller
   * lägret). De som går att brygga här kommer först.
   */
  function entries(game, { camp = false, town = null } = {}) {
    const list = Object.entries(D.BREWS).map(([key, brew]) => {
      const need = {};
      for (const id of brew.ingredients) need[id] = (need[id] || 0) + 1;
      const parts = Object.entries(need).map(([id, n]) => ({ id, n, have: game.materials[id] || 0 }));
      const times = Math.min(...parts.map((p) => Math.floor(p.have / p.n)));
      const elsewhere = !!brew.town && (camp || brew.town !== town);
      const cityOnly = camp && !brew.town && brew.ingredients.length > 2;
      return {
        key, brew, parts, times, elsewhere, cityOnly,
        blocked: elsewhere || cityOnly,
        specialty: !!brew.town && !camp && brew.town === town,
        fee: camp ? 0 : brew.fee,
      };
    });
    return [...list.filter((r) => !r.blocked), ...list.filter((r) => r.blocked)];
  }

  /** Varför receptet inte går att brygga här och nu (tom text = det går). */
  function reasonOf(r, st, goldText) {
    if (r.elsewhere) return t('recipes.onlyIn', { town: townName(r.brew.town) });
    if (r.cityOnly) return t('recipes.cityOnly');
    if (st.ok) return '';
    if (st.reason === 'materials') {
      const list = r.parts.filter((p) => p.have < p.n).map((p) => `${p.n - p.have} ${itemName(p.id)}`).join(', ');
      return t('recipes.missing', { list });
    }
    return t(`town.reasons.${st.reason}`, { gold: goldText(st.need || 0), item: itemName(r.brew.result), town: townName(st.town), days: '' });
  }

  /**
   * Bygger receptboken som en lista.
   * opts: camp (lägret), town (staden), h = { el, icon(id, small), button },
   * status(ingredienser), onBrew(ingredienser), goldText(n).
   */
  function build(game, { camp = false, town = null, h, status, onBrew, goldText }) {
    const { el, icon, button } = h;
    const list = entries(game, { camp, town });
    const rows = list.map((r) => {
      const name = itemName(r.brew.result);
      const st = r.blocked ? { ok: false } : status(r.brew.ingredients);
      const ok = !r.blocked && st.ok;
      const reason = reasonOf(r, st, goldText);
      const state = ok ? t('recipes.enough', { n: r.times }) : reason;
      const chips = el('ul', { class: 'cost-chips recipe-row__need', role: 'list', 'aria-label': t('recipes.needLabel') }, r.parts.map((p) => el('li', {
        class: `cost-chip${p.have >= p.n ? ' is-ok' : ' is-missing'}`,
      }, [icon(p.id, true), el('span', { text: t('town.matNeed', { name: itemName(p.id), have: p.have, need: p.n }) })])));
      const label = t('recipes.brew');
      const tag = r.specialty ? t('recipes.specialty') : r.brew.town ? t('recipes.specialtyOf', { town: townName(r.brew.town) }) : '';
      return el('li', {
        class: `shop-row recipe-row${ok ? ' is-ready' : ''}${r.blocked ? ' is-elsewhere' : ''}`,
        'data-row': `recipe:${r.key}`,
      }, [
        icon(r.brew.result, false),
        el('div', { class: 'shop-row__main' }, [
          el('span', { class: 'shop-row__name' }, [name, tag ? el('span', { class: `recipe-row__tag${r.specialty ? ' is-here' : ''}`, text: tag }) : null]),
          el('span', { class: 'shop-row__sub', text: descOf(r.brew.result) }),
          chips,
          el('span', { class: `recipe-row__state${ok ? ' is-ok' : ''}`, text: state }),
        ]),
        el('div', { class: 'shop-row__side' }, [
          r.fee > 0 && !r.blocked ? el('span', { class: 'shop-row__price', text: goldText(r.fee) }) : null,
          r.blocked ? null : button(label, () => onBrew(r.brew.ingredients.slice()), {
            key: `brewrecipe:${r.key}`, primary: ok, disabled: !ok, reason,
            aria: `${label}: ${name}${r.fee > 0 ? `, ${goldText(r.fee)}` : ''}. ${state}`,
          }),
        ]),
      ]);
    });
    const here = list.filter((r) => !r.blocked);
    return {
      list: el('ul', { class: 'shop-list recipe-book', role: 'list' }, rows),
      ready: here.filter((r) => r.times > 0).length,
      total: here.length,
    };
  }

  FOE.recipeBook = { entries, build };
})(window.FOE = window.FOE || {});
