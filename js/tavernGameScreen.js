/**
 * tavernGameScreen.js – Spelbordet (steg 7, designbeslut 3.9).
 *
 * En dialog med bg_minigame_table som bord (hela bilden, suddig utfyllnad runt).
 * Korten, tärningarna och bägarna ligger mitt på bordet. Under bordet står
 * motspelarens replik, rundans läge och knapparna. Reglerna finns i
 * js/tavernGames.js, texterna under tavernGames.* i locales.
 *
 *   FOE.tavernGameScreen.open('hilo', { place: 'oakhaven', onClose })
 *
 * Insatsen dras när rundan börjar. Lämnar man bordet mitt i en runda (efter en
 * fråga) är insatsen förlorad.
 */
(function (FOE) {
  'use strict';

  const { t, tRaw, getLanguage } = FOE.i18n;
  const D = FOE.data;
  const TG = D.TAVERN_GAMES;
  const L = FOE.tavernGames;
  const { audio } = FOE;
  const R = FOE.renderer;

  const $ = (sel, root = document) => root.querySelector(sel);

  let ctx = null;
  let stage = null;
  let board = null;
  let gameId = null;     // spelet vid bordet
  let place = null;      // platsen (id i data/world.js)
  let onClose = null;
  let round = null;      // pågående eller senaste rundan
  let currency = 'gold';
  let stake = 0;         // vald insats
  const lastStake = {};  // senaste insatsen per valuta
  let keep = [];         // Fey Dice: hållna tärningar
  let bid = { q: 1, f: 2 }; // Liar's Dice: budet som ställs in
  let fx = '';           // animationen vid nästa ritning (deal, flip, roll, shuffle, reveal)
  let line = () => '';   // motspelarens replik
  let status = () => ''; // rundans läge

  const game = () => ctx.getGame();
  const def = () => TG.GAMES[gameId];
  const fmt = (n, opts) => new Intl.NumberFormat(getLanguage(), opts).format(n);
  const itemName = (id) => t(`items.${id}.name`);
  const amountText = (cur, n) => (cur === 'gold' ? t('party.gold', { gold: fmt(n) }) : t('tavernGames.amountMat', { n: fmt(n), name: itemName(cur) }));
  const placeName = (id) => D.WORLD.NODES[id]?.name || id;
  const opponent = () => def().opponent;
  const playing = () => !!round && !round.result;

  /** En slumpad replik ur en lista (eller texten om det bara finns en). */
  function pick(key, params = {}) {
    const v = tRaw(key);
    return Array.isArray(v) ? t(`${key}.${Math.floor(Math.random() * v.length)}`, params) : t(key, params);
  }

  /** Litet DOM-hjälpverktyg (samma som i townScreen). */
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

  function button(label, onClick, { key, primary = false, disabled = false, reason = '', aria = null, cls = '', pressed = null } = {}) {
    return el('button', {
      type: 'button',
      class: `btn btn--small${primary ? ' btn--primary' : ''}${cls ? ` ${cls}` : ''}`,
      'data-key': key || null,
      'aria-disabled': disabled ? 'true' : null,
      'aria-pressed': pressed == null ? null : String(pressed),
      'aria-label': aria,
      title: disabled && reason ? reason : null,
      onclick: () => {
        if (disabled) {
          audio.play('cancel');
          if (reason) { status = () => reason; ctx.announce(reason, { assertive: true }); render(); }
          return;
        }
        onClick();
      },
    }, label);
  }

  /* ---------- Kort och tärningar ---------- */
  const SUIT_SIGN = { spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣' };
  const rankShort = (r) => tRaw(`tavernGames.hilo.ranksShort.${r}`) ?? String(r);
  const cardName = (c) => t('tavernGames.hilo.card', { rank: tRaw(`tavernGames.hilo.ranks.${c.rank}`) ?? String(c.rank), suit: t(`tavernGames.hilo.suits.${c.suit}`) });

  function cardEl(c, { small = false, back = false, anim = '' } = {}) {
    if (back || !c) return el('div', { class: `tg-card tg-card--back${small ? ' tg-card--small' : ''}`, 'aria-hidden': 'true' });
    const red = c.suit === 'hearts' || c.suit === 'diamonds';
    return el('div', { class: `tg-card${small ? ' tg-card--small' : ''}${red ? ' is-red' : ''}${anim ? ` ${anim}` : ''}`, role: 'img', 'aria-label': cardName(c) }, [
      el('span', { class: 'tg-card__rank', 'aria-hidden': 'true', text: rankShort(c.rank) }),
      el('span', { class: 'tg-card__suit', 'aria-hidden': 'true', text: SUIT_SIGN[c.suit] }),
    ]);
  }

  // prickarna på en tärning i ett 3×3-rutnät (1 = övre vänstra, 9 = nedre högra)
  const PIPS = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

  function dieFace(v, { hidden = false } = {}) {
    if (hidden || !v) return [el('span', { class: 'tg-die__q', 'aria-hidden': 'true', text: '?' })];
    return PIPS[v].map((p) => el('span', { class: 'tg-pip', 'data-p': String(p), 'aria-hidden': 'true' }));
  }

  function dieEl(v, { hidden = false, hit = false, anim = '', deco = false } = {}) {
    const quiet = hidden || deco;
    return el('div', {
      class: `tg-die${hidden ? ' is-hidden' : ''}${hit ? ' is-hit' : ''}${anim ? ` ${anim}` : ''}`,
      role: quiet ? null : 'img',
      'aria-hidden': quiet ? 'true' : null,
      'aria-label': quiet ? null : String(v),
    }, dieFace(v, { hidden }));
  }

  const diceLabel = (dice) => dice.join(', ');

  /* ---------- Bordet ---------- */
  function renderBoard() {
    const parts = { hilo: boardHilo, liars: boardLiars, fey: boardFey, cups: boardCups }[gameId]();
    board.dataset.game = gameId;
    board.replaceChildren(...parts);
    fx = '';
  }

  function boardHilo() {
    const H = TG.HILO;
    if (!round) {
      return [el('div', { class: 'tg-row tg-row--cards' }, [
        el('div', { class: 'tg-pile' }, [cardEl(null, { back: true }), el('span', { class: 'tg-tag', text: t('tavernGames.hilo.deck', { n: 52 }) })]),
        cardEl(null, { back: true }),
      ])];
    }
    const hist = round.history.slice(0, -1).slice(-5);
    return [
      el('div', { class: 'tg-row tg-row--cards' }, [
        el('div', { class: 'tg-pile' }, [cardEl(null, { back: true }), el('span', { class: 'tg-tag', text: t('tavernGames.hilo.deck', { n: round.deck.length }) })]),
        cardEl(round.card, { anim: fx === 'flip' || fx === 'deal' ? 'is-flip' : '' }),
      ]),
      hist.length ? el('div', { class: 'tg-row tg-row--history', role: 'group', 'aria-label': t('tavernGames.hilo.history') }, hist.map((c) => cardEl(c, { small: true }))) : null,
      el('p', { class: 'tg-plaque' }, round.result === 'lose'
        ? t('tavernGames.hilo.lost')
        : t('tavernGames.hilo.pot', { amount: amountText('gold', L.hiloPot(round)), mult: fmt(round.mult, { maximumFractionDigits: 2 }), n: round.guesses, max: H.maxGuesses })),
    ];
  }

  const bidText = (b) => t(b.q === 1 ? 'tavernGames.liars.bidOne' : 'tavernGames.liars.bid', { q: fmt(b.q), face: t(`tavernGames.liars.${b.q === 1 ? 'face' : 'faces'}.${b.f}`) });

  function boardLiars() {
    const n = TG.LIARS.dice;
    const reveal = round?.reveal;
    const hitFace = reveal ? reveal.bid.f : null;
    const hit = (d) => hitFace != null && (d === hitFace || d === 1);
    const anim = fx === 'roll' || fx === 'deal' ? 'is-roll' : fx === 'reveal' ? 'is-flip' : '';
    const oppDice = round ? round.dice.opp : Array(n).fill(0);
    const myDice = round ? round.dice.player : Array(n).fill(0);
    const score = round ? t('tavernGames.liars.score', { me: round.score.player, them: round.score.opp, name: opponent() }) : '';
    const last = round?.bids.slice(-3) || [];
    return [
      el('div', { class: 'tg-side' }, [
        el('span', { class: 'tg-tag', text: opponent() }),
        el('div', { class: 'tg-row tg-row--dice', role: 'group', 'aria-label': reveal ? `${opponent()}: ${diceLabel(oppDice)}` : t('tavernGames.liars.hiddenDice', { name: opponent() }) },
          oppDice.map((d) => dieEl(d, { hidden: !reveal, hit: hit(d), anim: reveal ? anim : '' }))),
      ]),
      el('div', { class: 'tg-mid' }, [
        round ? el('p', { class: 'tg-plaque' }, score) : null,
        last.length ? el('ol', { class: 'tg-bids', 'aria-label': t('tavernGames.liars.bidsLabel') }, last.map((b) => el('li', { class: b.by === 'player' ? 'is-me' : '', text: `${b.by === 'player' ? t('tavernGames.you') : opponent()}: ${bidText(b)}` }))) : null,
        reveal ? el('p', { class: 'tg-plaque tg-plaque--big', text: t('tavernGames.liars.counted', { n: reveal.count, face: t(`tavernGames.liars.faces.${reveal.bid.f}`) }) }) : null,
      ]),
      el('div', { class: 'tg-side' }, [
        el('div', { class: 'tg-row tg-row--dice', role: 'group', 'aria-label': round ? t('tavernGames.yourDice', { dice: diceLabel(myDice) }) : t('tavernGames.you') },
          myDice.map((d) => dieEl(d, { hidden: !round, hit: hit(d), anim }))),
        el('span', { class: 'tg-tag', text: t('tavernGames.you') }),
      ]),
    ];
  }

  const handName = (h) => t(`tavernGames.fey.hands.${h.hand}`);

  function boardFey() {
    const n = TG.FEY.dice;
    const opp = round?.opp;
    const can = playing() && round.rerolls > 0;
    const mine = round ? L.feyHand(round.dice) : null;
    const rollAnim = fx === 'roll' || fx === 'deal';
    const myDice = round
      ? round.dice.map((d, i) => {
        const anim = rollAnim && !(fx === 'roll' && keep[i]) ? 'is-roll' : '';
        if (!can) return dieEl(d, { anim, hit: !!opp && round.result === 'win' });
        return el('button', {
          type: 'button',
          class: `tg-die-btn${keep[i] ? ' is-kept' : ''}`,
          'data-key': `keep:${i}`,
          'aria-pressed': String(!!keep[i]),
          'aria-label': t('tavernGames.fey.keepDie', { n: i + 1, v: d }),
          onclick: () => toggleKeep(i),
        }, [dieEl(d, { anim }), el('span', { class: 'tg-die-btn__tag', 'aria-hidden': 'true', text: t('tavernGames.fey.kept') })]);
      })
      : Array.from({ length: n }, () => dieEl(0, { hidden: true }));
    return [
      el('div', { class: 'tg-side' }, [
        el('span', { class: 'tg-tag', text: opp ? `${opponent()}: ${handName(L.feyHand(opp.dice))}` : opponent() }),
        el('div', { class: 'tg-row tg-row--dice', role: 'group', 'aria-label': opp ? `${opponent()}: ${diceLabel(opp.dice)}` : t('tavernGames.liars.hiddenDice', { name: opponent() }) },
          (opp ? opp.dice : Array(n).fill(0)).map((d) => dieEl(d, { hidden: !opp, anim: fx === 'opp' ? 'is-roll' : '', hit: !!opp && round.result === 'lose' }))),
      ]),
      el('div', { class: 'tg-mid' }, [
        round ? el('p', { class: 'tg-plaque' }, playing() ? t('tavernGames.fey.rerollsLeft', { n: round.rerolls }) : '') : null,
      ]),
      el('div', { class: 'tg-side' }, [
        el('div', { class: 'tg-row tg-row--dice', role: 'group', 'aria-label': round ? t('tavernGames.yourDice', { dice: diceLabel(round.dice) }) : t('tavernGames.you') }, myDice),
        el('span', { class: 'tg-tag', text: mine ? `${t('tavernGames.you')}: ${handName(mine)}` : t('tavernGames.you') }),
      ]),
    ];
  }

  function boardCups() {
    const n = TG.CUPS.cups;
    const cups = Array.from({ length: n }, (_, i) => {
      const lifted = round && (round.lifted.includes(i) || (round.result && (i === round.pick || i === round.ball)));
      const hasDie = round && i === round.ball;
      const peek = round && round.revealed && hasDie && !round.result;
      const label = t('tavernGames.cups.cup', { n: i + 1 })
        + (round?.lifted.includes(i) ? `. ${t('tavernGames.cups.empty')}` : '')
        + (peek ? `. ${t('tavernGames.cups.peek')}` : '')
        + (round?.result && hasDie ? `. ${t('tavernGames.cups.dieHere')}` : '');
      const inner = [
        el('span', { class: 'tg-cup__die', 'aria-hidden': 'true' }, hasDie && (lifted || peek) ? [dieEl(6, { deco: true })] : []),
        el('span', { class: 'tg-cup__shape', 'aria-hidden': 'true' }),
        el('span', { class: 'tg-cup__num', 'aria-hidden': 'true', text: String(i + 1) }),
      ];
      const cls = `tg-cup${lifted ? ' is-lifted' : ''}${peek ? ' is-peek' : ''}${round?.result && i === round.pick ? ' is-picked' : ''}${fx === 'shuffle' ? ` is-shuffle is-shuffle-${i}` : ''}`;
      if (playing() && !round.lifted.includes(i)) {
        return el('button', { type: 'button', class: cls, 'data-key': `cup:${i}`, 'aria-label': `${t('tavernGames.cups.pick', { n: i + 1 })}${peek ? `. ${t('tavernGames.cups.peek')}` : ''}`, onclick: () => pickCup(i) }, inner);
      }
      return el('div', { class: cls, role: 'img', 'aria-label': label }, inner);
    });
    // plaketten under bägarna: en lyft bägare går uppåt
    return [
      el('div', { class: 'tg-row tg-row--cups', role: 'group', 'aria-label': t('tavernGames.cups.cupsLabel') }, cups),
      el('div', { class: 'tg-mid' }, [
        round?.fate ? el('p', { class: 'tg-plaque' }, t('tavernGames.cups.fateChip', { roll: round.fate.roll, total: round.fate.total })) : null,
      ]),
    ];
  }

  /* ---------- Knapparna ---------- */
  function stakePanel() {
    const g = game();
    const d = def();
    const opts = L.stakeOptions(g, gameId, currency);
    if (!opts.includes(stake)) stake = opts.length ? (opts.includes(lastStake[currency]) ? lastStake[currency] : opts[0]) : 0;
    const i = opts.indexOf(stake);
    const check = L.canStart(g, gameId, currency, stake || (currency === 'gold' ? TG.LIMITS.minStake : 1));
    const reason = check.ok ? '' : reasonText(check.reason);
    const out = [];
    if (d.stakes.length > 1) {
      out.push(el('div', { class: 'tg-field' }, [
        el('span', { class: 'tg-field__label', id: 'tg-cur-label', text: t('tavernGames.currency') }),
        el('div', { class: 'tg-seg', role: 'group', 'aria-labelledby': 'tg-cur-label' }, d.stakes.map((c) => button(
          c === 'gold' ? t('tavernGames.gold') : itemName(c),
          () => { currency = c; stake = 0; audio.play('toggle'); render(); },
          { key: `cur:${c}`, pressed: currency === c, aria: `${c === 'gold' ? t('tavernGames.gold') : itemName(c)} (${t('tavernGames.have', { amount: amountText(c, L.owned(g, c)) })})` },
        ))),
      ]));
    }
    out.push(el('div', { class: 'tg-field' }, [
      el('span', { class: 'tg-field__label', id: 'tg-stake-label', text: t('tavernGames.stake') }),
      el('div', { class: 'tg-stepper', role: 'group', 'aria-labelledby': 'tg-stake-label' }, [
        button('−', () => { stake = opts[i - 1]; lastStake[currency] = stake; audio.play('click'); render(); }, { key: 'less', disabled: i <= 0, aria: t('tavernGames.stakeLess'), cls: 'tg-step' }),
        el('output', { class: 'tg-stepper__value', 'aria-live': 'polite', text: opts.length ? amountText(currency, stake) : '–' }),
        button('+', () => { stake = opts[i + 1]; lastStake[currency] = stake; audio.play('click'); render(); }, { key: 'more', disabled: i < 0 || i >= opts.length - 1, aria: t('tavernGames.stakeMore'), cls: 'tg-step' }),
        button(t('tavernGames.stakeMax'), () => { stake = opts[opts.length - 1]; lastStake[currency] = stake; audio.play('click'); render(); }, { key: 'max', disabled: i < 0 || i >= opts.length - 1, aria: t('tavernGames.stakeMaxAria', { amount: opts.length ? amountText(currency, opts[opts.length - 1]) : '' }) }),
      ]),
    ]));
    out.push(button(round ? t('tavernGames.again', { amount: opts.length ? amountText(currency, stake) : '' }) : t('tavernGames.play', { amount: opts.length ? amountText(currency, stake) : '' }), doStart, { key: 'play', primary: !reason, disabled: !!reason, reason, cls: 'tg-go' }));
    return out;
  }

  function reasonText(r) {
    return t(`tavernGames.reasons.${r}`, { name: opponent(), amount: amountText(currency, currency === 'gold' ? TG.LIMITS.minStake : 1) });
  }

  function playPanel() {
    switch (gameId) {
      case 'hilo': {
        const btn = (dir) => {
          const odds = L.hiloOdds(round, dir);
          const label = t(`tavernGames.hilo.${dir}`);
          if (!odds) return button(label, () => {}, { key: dir, disabled: true, reason: t('tavernGames.hilo.noWin', { dir: label }), cls: 'tg-odds' });
          const next = Math.round(round.stake * Math.min(TG.HILO.maxMult, round.mult * odds.factor));
          const pct = Math.round((odds.wins / odds.total) * 100);
          return button([
            el('span', { class: 'tg-odds__dir', text: label }),
            el('span', { class: 'tg-odds__sub', text: t('tavernGames.hilo.odds', { pct, amount: amountText('gold', next) }) }),
          ], () => guess(dir), { key: dir, cls: 'tg-odds', aria: t('tavernGames.hilo.oddsAria', { dir: label, pct, amount: amountText('gold', next) }) });
        };
        return [btn('higher'), btn('lower'), button(t('tavernGames.hilo.cashOut', { amount: amountText('gold', L.hiloPot(round)) }), cashOut, {
          key: 'cash', primary: round.guesses > 0, disabled: round.guesses < 1, reason: t('tavernGames.hilo.cashFirst'),
        })];
      }
      case 'liars': {
        if (round.reveal) return [button(t('tavernGames.liars.next'), nextHand, { key: 'next', primary: true })];
        const valid = L.liarsValid(round, bid.q, bid.f);
        return [
          el('div', { class: 'tg-field' }, [
            el('span', { class: 'tg-field__label', id: 'tg-q-label', text: t('tavernGames.liars.quantity') }),
            el('div', { class: 'tg-stepper', role: 'group', 'aria-labelledby': 'tg-q-label' }, [
              button('−', () => { bid.q -= 1; audio.play('click'); render(); }, { key: 'qless', disabled: bid.q <= 1, aria: t('tavernGames.liars.qLess'), cls: 'tg-step' }),
              el('output', { class: 'tg-stepper__value tg-stepper__value--num', 'aria-live': 'polite', text: fmt(bid.q) }),
              button('+', () => { bid.q += 1; audio.play('click'); render(); }, { key: 'qmore', disabled: bid.q >= TG.LIARS.dice * 2, aria: t('tavernGames.liars.qMore'), cls: 'tg-step' }),
            ]),
          ]),
          el('div', { class: 'tg-field' }, [
            el('span', { class: 'tg-field__label', id: 'tg-f-label', text: t('tavernGames.liars.faceLabel') }),
            el('div', { class: 'tg-seg tg-seg--faces', role: 'group', 'aria-labelledby': 'tg-f-label' }, [2, 3, 4, 5, 6].map((f) => el('button', {
              type: 'button', class: 'tg-face-btn', 'data-key': `face:${f}`, 'aria-pressed': String(bid.f === f),
              'aria-label': t(`tavernGames.liars.faces.${f}`),
              onclick: () => { bid.f = f; audio.play('toggle'); render(); },
            }, dieEl(f, { deco: true })))),
          ]),
          el('div', { class: 'tg-actions' }, [
            button(t('tavernGames.liars.raise', { bid: bidText(bid) }), doBid, { key: 'bid', primary: valid, disabled: !valid, reason: t('tavernGames.liars.invalid', { bid: round.bid ? bidText(round.bid) : '' }) }),
            button(t('tavernGames.liars.call'), doCall, { key: 'call', disabled: !round.bid, reason: t('tavernGames.liars.nothingToCall'), aria: round.bid ? t('tavernGames.liars.callAria', { bid: bidText(round.bid), name: opponent() }) : null }),
          ]),
        ];
      }
      case 'fey': {
        const left = round.rerolls;
        return [
          button(t('tavernGames.fey.reroll', { n: left }), reroll, { key: 'reroll', disabled: left <= 0 || keep.every(Boolean), reason: left <= 0 ? t('tavernGames.fey.noRerolls') : t('tavernGames.fey.allKept') }),
          button(t('tavernGames.fey.suggest'), suggest, { key: 'suggest', disabled: left <= 0, reason: t('tavernGames.fey.noRerolls') }),
          button(t('tavernGames.fey.stand'), stand, { key: 'stand', primary: true }),
        ];
      }
      case 'cups': {
        const g = game();
        const can = !round.fate && L.fateAvailable(g);
        const pip = L.hasPip(g);
        return [
          button(t(pip ? 'tavernGames.cups.fatePip' : 'tavernGames.cups.fate'), fate, {
            key: 'fate', disabled: !can, reason: t(round.fate ? 'tavernGames.cups.fateDone' : 'tavernGames.cups.fateUsed'),
          }),
          el('p', { class: 'tg-hint', text: t('tavernGames.cups.howPick') }),
        ];
      }
      default: return [];
    }
  }

  function renderInfo() {
    const g = game();
    const max = TG.LIMITS.roundsPerDay;
    const chips = [
      t('tavernGames.rounds', { n: L.roundsLeft(g, gameId), max }),
      t('tavernGames.cap', { amount: amountText(currency, L.stakeCap(g, currency)) }),
      t('tavernGames.have', { amount: amountText(currency, L.owned(g, currency)) }),
    ];
    $('#tg-info').replaceChildren(...chips.map((c) => el('li', { text: c })));
  }

  function render() {
    if (!gameId || (!$('#tg-dialog').open && !opening)) return;
    const active = document.activeElement;
    const focusKey = active?.closest?.('#tg-dialog') ? active.dataset.key || null : null;
    $('#tg-kicker').textContent = t('tavernGames.kicker', { place: placeName(place), name: opponent() });
    $('#tg-title').textContent = t(`tavernGames.games.${gameId}.name`);
    renderInfo();
    renderBoard();
    $('#tg-line').replaceChildren(el('strong', { text: `${opponent()}: ` }), line());
    $('#tg-status').textContent = status();
    $('#tg-status').dataset.result = round?.result || '';
    $('#tg-controls').replaceChildren(...(playing() ? playPanel() : stakePanel()));
    $('#tg-rules-text').textContent = t(`tavernGames.games.${gameId}.rules`);
    $('#tg-fair').textContent = t('tavernGames.fair', { max: TG.LIMITS.roundsPerDay });
    $('#tg-leave').textContent = t(playing() ? 'tavernGames.leaveForfeit' : 'tavernGames.leave');
    if (focusKey) {
      const again = $(`#tg-dialog [data-key="${CSS.escape(focusKey)}"]`);
      if (again) again.focus({ preventScroll: true });
      else focusMain();
    }
  }

  /** Fokus på det viktigaste just nu (efter att knappen man stod på försvunnit). */
  function focusMain() {
    const sel = playing()
      ? { hilo: '[data-key="higher"]', liars: round.reveal ? '[data-key="next"]' : '[data-key="bid"]', fey: '[data-key="stand"]', cups: '[data-key^="cup:"]' }[gameId]
      : '[data-key="play"]';
    const target = $(`#tg-dialog ${sel}`) || $('#tg-leave');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- Rundan ---------- */
  function doStart() {
    const g = game();
    const r = L.start(g, gameId, { currency, amount: stake });
    if (!r.ok) {
      audio.play('cancel');
      status = () => reasonText(r.reason);
      ctx.announce(status(), { assertive: true });
      render();
      return;
    }
    round = r.round;
    lastStake[currency] = stake;
    ctx.persist();
    audio.play('coin');
    fx = 'deal';
    const staked = amountText(currency, round.stake);
    switch (gameId) {
      case 'hilo':
        line = () => pick('tavernGames.games.hilo.deal');
        status = () => t('tavernGames.hilo.first', { card: cardName(round.history[0]), stake: staked });
        break;
      case 'liars':
        audio.play('diceLand');
        line = () => pick('tavernGames.games.liars.deal');
        if (round.turn === 'opp') oppTurn(staked);
        else { defaultBid(); status = () => t('tavernGames.liars.youOpen', { stake: staked, dice: diceLabel(round.dice.player) }); }
        break;
      case 'fey':
        audio.play('diceLand');
        keep = round.dice.map(() => false);
        line = () => pick('tavernGames.games.fey.deal');
        status = () => t('tavernGames.fey.rolled', { stake: staked, dice: diceLabel(round.dice), hand: handName(L.feyHand(round.dice)) });
        break;
      case 'cups':
        fx = 'shuffle';
        line = () => pick('tavernGames.games.cups.deal');
        status = () => t('tavernGames.cups.shuffled', { stake: staked });
        break;
      default: break;
    }
    render();
    ctx.announce(status());
    focusMain();
  }

  /** Rundan är slut: betala ut, spara och berätta. */
  function finish(lead = '') {
    const g = game();
    const paid = L.settle(g, round);
    ctx.persist();
    const res = round.result;
    audio.play(res === 'win' ? 'levelUp' : res === 'push' ? 'confirm' : 'cancel');
    if (res === 'win' && paid.payout) audio.play('coin');
    const amount = amountText(round.currency, res === 'lose' ? round.stake : paid.payout);
    const bonus = paid.bonus ? ` ${t('tavernGames.bonus', { item: itemName(paid.bonus) })}` : '';
    const msg = `${lead ? `${lead} ` : ''}${t(`tavernGames.result.${res}`, { amount })}${bonus}`;
    status = () => msg;
    line = () => pick(`tavernGames.games.${gameId}.${res === 'win' ? 'playerWins' : res === 'lose' ? 'playerLoses' : 'push'}`);
    render();
    ctx.announce(`${msg} ${opponent()}: ${line()}`);
    focusMain();
  }

  /* Hi-Lo */
  function guess(dir) {
    const r = L.hiloGuess(round, dir);
    if (!r) return;
    fx = 'flip';
    audio.play('click');
    const what = t('tavernGames.hilo.drew', { card: cardName(r.card) });
    if (!r.won) return finish(what);
    if (r.done) return finish(`${what} ${t(round.mult >= TG.HILO.maxMult ? 'tavernGames.hilo.maxed' : 'tavernGames.hilo.allGuesses')}`);
    audio.play('confirm');
    status = () => `${what} ${t('tavernGames.hilo.right', { amount: amountText('gold', L.hiloPot(round)) })}`;
    line = () => pick('tavernGames.games.hilo.right');
    render();
    ctx.announce(status());
  }

  function cashOut() {
    if (!L.hiloCashOut(round)) return;
    finish();
  }

  /* Liar's Dice */
  function defaultBid() {
    const b = round.bid;
    if (b) bid = b.f < 6 ? { q: b.q, f: b.f + 1 } : { q: b.q + 1, f: 2 };
    else {
      let best = 2;
      for (let f = 3; f <= 6; f++) if (L.countFace(round.dice.player, f) >= L.countFace(round.dice.player, best)) best = f;
      bid = { q: Math.max(1, L.countFace(round.dice.player, best)), f: best };
    }
  }

  function oppTurn(lead = '') {
    const a = L.liarsAi(round, Math.random);
    if (a.call) {
      revealHand(t('tavernGames.liars.oppCalls', { name: opponent(), bid: bidText(round.bid) }), 'opp');
      return 'called';
    }
    L.liarsBid(round, 'opp', a.bid.q, a.bid.f);
    defaultBid();
    const said = t('tavernGames.liars.oppBids', { name: opponent(), bid: bidText(round.bid) });
    status = () => (lead && round.bids.length === 1 ? `${t('tavernGames.liars.oppOpens', { stake: lead, name: opponent() })} ${said}` : said);
    line = () => pick('tavernGames.games.liars.bids');
    return 'bid';
  }

  function doBid() {
    if (!L.liarsBid(round, 'player', bid.q, bid.f)) return;
    audio.play('click');
    if (oppTurn() === 'bid') { render(); ctx.announce(status()); }
  }

  function doCall() {
    revealHand(t('tavernGames.liars.youCall', { bid: bidText(round.bid) }), 'player');
  }

  function revealHand(lead, who) {
    const rv = L.liarsCall(round, who, Math.random);
    if (!rv) return;
    fx = 'reveal';
    audio.play('diceLand');
    const count = t('tavernGames.liars.reveal', { n: rv.count, face: t(`tavernGames.liars.faces.${rv.bid.f}`), bid: bidText(rv.bid) });
    const handWin = t(rv.winner === 'player' ? 'tavernGames.liars.handYou' : 'tavernGames.liars.handThem', { name: opponent() });
    const text = `${lead} ${count} ${handWin}`;
    if (round.result) { finish(text); return; }
    status = () => `${text} ${t('tavernGames.liars.score', { me: round.score.player, them: round.score.opp, name: opponent() })}`;
    line = () => pick(`tavernGames.games.liars.${rv.winner === 'player' ? 'handLost' : 'handWon'}`);
    render();
    ctx.announce(status());
    focusMain();
  }

  function nextHand() {
    L.liarsNextHand(round, Math.random);
    fx = 'roll';
    audio.play('diceLand');
    if (round.turn === 'opp') oppTurn();
    else { defaultBid(); status = () => t('tavernGames.liars.youOpenNext', { dice: diceLabel(round.dice.player) }); }
    render();
    ctx.announce(status());
    focusMain();
  }

  /* Fey Dice */
  function toggleKeep(i) {
    keep[i] = !keep[i];
    audio.play('toggle');
    render();
  }

  function reroll() {
    if (!L.feyReroll(round, keep, Math.random)) return;
    fx = 'roll';
    audio.play('diceLand');
    if (round.rerolls <= 0) keep = round.dice.map(() => true);
    status = () => t('tavernGames.fey.rerolled', { dice: diceLabel(round.dice), hand: handName(L.feyHand(round.dice)), n: round.rerolls });
    render();
    ctx.announce(status());
  }

  function suggest() {
    keep = L.feyKeep(round.dice);
    audio.play('toggle');
    const held = round.dice.filter((_, i) => keep[i]);
    status = () => (held.length === round.dice.length ? t('tavernGames.fey.suggestStand') : t('tavernGames.fey.suggested', { dice: held.length ? diceLabel(held) : '–' }));
    render();
    ctx.announce(status());
  }

  function stand() {
    const r = L.feyStand(round, Math.random);
    if (!r) return;
    fx = 'opp';
    audio.play('diceLand');
    finish(t('tavernGames.fey.compare', { mine: handName(r.mine), name: opponent(), theirs: handName(r.theirs), dice: diceLabel(round.opp.dice) }));
  }

  /* Bägarspelet */
  function fate() {
    const r = L.cupsFate(game(), round, Math.random);
    if (!r) return;
    ctx.persist();
    audio.play(r.roll === 20 ? 'crit' : r.roll === 1 ? 'fumble' : 'diceLand');
    status = () => t(`tavernGames.cups.fateResult.${r.effect}`, { roll: r.roll, total: r.total, bonus: r.bonus, n: (round.lifted[0] ?? 0) + 1 });
    line = () => pick(`tavernGames.games.cups.fate${r.effect === 'nothing' ? 'Nothing' : 'Caught'}`);
    render();
    ctx.announce(status());
  }

  function pickCup(i) {
    const r = L.cupsPick(round, i);
    if (!r) return;
    fx = 'reveal';
    audio.play('diceTick');
    finish(t(r.won ? 'tavernGames.cups.found' : 'tavernGames.cups.missed', { n: i + 1, ball: r.ball + 1 }));
  }

  /* ---------- Öppna och stänga ---------- */
  let opening = false;

  /**
   * Sätt truppen vid ett spelbord. place = platsen (för rubriken), onClose körs
   * när dialogen stängts (för att rita om guldet).
   */
  function open(id, { place: at = null, onClose: cb = null } = {}) {
    if (!TG.GAMES[id]) throw new Error(`Okänt krogspel: ${id}`);
    gameId = id;
    place = at || TG.GAMES[id].towns[0];
    onClose = cb;
    round = null;
    keep = [];
    currency = TG.GAMES[id].stakes[0];
    stake = 0;
    fx = '';
    line = () => pick(`tavernGames.games.${id}.greet`);
    status = () => t('tavernGames.pickStake');
    const d = $('#tg-dialog');
    if (!stage) {
      stage = new R.SceneStage($('#tg-table'), { sceneId: 'bg_minigame_table', fit: 'contain' });
      board = el('div', { class: 'tg-board', id: 'tg-board' });
      $('#tg-table').append(board);
    }
    $('#tg-rules').open = false;
    opening = true;
    render();
    opening = false;
    audio.play('confirm');
    if (!d.open) d.showModal();
    FOE.app.updateMusic?.(); // krogvisan, även när spelet öppnas utanför krogen
    d.querySelector('.dialog__inner').scrollTop = 0;
    focusMain();
    ctx.announce(`${t(`tavernGames.games.${id}.name`)}. ${opponent()}: ${line()}`);
  }

  async function leave() {
    if (playing()) {
      const ok = await ctx.confirm(t('tavernGames.forfeitConfirm', { amount: amountText(round.currency, round.stake), name: opponent() }));
      if (!$('#tg-dialog').open) return; // stängd under tiden (onClosed har gett upp rundan)
      if (!ok) { audio.play('cancel'); $('#tg-leave').focus({ preventScroll: true }); return; }
      forfeitRound();
    }
    audio.play('cancel');
    $('#tg-dialog').close();
  }

  /** Ge upp rundan: insatsen är redan dragen och stannar på bordet. */
  function forfeitRound() {
    if (!playing()) return;
    L.forfeit(round);
    ctx.persist();
    ctx.announce(t('tavernGames.forfeited'));
  }

  function onClosed() {
    forfeitRound(); // om webbläsaren stängde dialogen mitt i en runda
    round = null;
    const cb = onClose;
    onClose = null;
    gameId = null;
    FOE.app.updateMusic?.();
    cb?.();
  }

  function init(c) {
    ctx = c;
    const d = $('#tg-dialog');
    $('#tg-leave').addEventListener('click', leave);
    // Esc: fråga först om en runda pågår. Tangenten fångas själv, eftersom webbläsaren
    // stänger dialogen ändå om cancel stoppas två gånger i rad utan klick.
    d.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault();
      leave();
    });
    // reserv (t.ex. bakåtknappen på Android): går den inte att stoppa ges rundan upp i onClosed
    d.addEventListener('cancel', (e) => {
      if (!e.cancelable) return;
      e.preventDefault();
      if (!document.querySelector('#confirm-dialog[open]')) leave();
    });
    d.addEventListener('close', onClosed);
  }

  /** Rita om (språkbyte). */
  function refresh() {
    if (gameId && $('#tg-dialog').open) render();
  }

  FOE.tavernGameScreen = { init, open, render: refresh, isOpen: () => !!gameId && $('#tg-dialog').open };
})(window.FOE = window.FOE || {});
