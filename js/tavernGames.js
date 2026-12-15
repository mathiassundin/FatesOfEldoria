/**
 * tavernGames.js – Krogspelens regler (steg 7, data/tavernGames.js, designbeslut 3.9).
 *
 * Ren logik utan DOM, så att spelen kan simuleras och testas. En runda är ett
 * vanligt objekt som skärmen (js/tavernGameScreen.js) håller i minnet:
 *   start()   tar insatsen och räknar rundan mot dygnets tak
 *   hilo*, liars*, fey*, cups*   dragen i varje spel
 *   settle()  betalar ut när rundan är slut (round.result: 'win' | 'lose' | 'push')
 *
 * Insatsen dras när rundan börjar, så en omladdning mitt i en runda kan inte
 * användas för att slippa en förlust.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const TG = D.TAVERN_GAMES;
  const G = FOE.game;

  const roundTo = (n, step) => Math.max(step, Math.floor(n / step) * step);
  const d6 = (rng) => 1 + Math.floor(rng() * 6);

  function shuffle(list, rng) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  /* ---------- Dygnets tak och insatser ---------- */

  /** Dygnets räkning (skapas vid behov; äldre sparfiler saknar den). */
  function daily(game) {
    if (!game.tavernGames || game.tavernGames.day !== game.day) {
      game.tavernGames = { day: game.day, rounds: {}, fateUsed: false };
    }
    return game.tavernGames;
  }

  function partyLevel(game) {
    return FOE.world ? FOE.world.partyLevel(game) : 1;
  }

  /** Högsta insats i guld eller i ett material för truppens nivå. */
  function stakeCap(game, currency = 'gold') {
    const L = TG.LIMITS;
    const gold = roundTo(L.base + L.perLevel * (partyLevel(game) - 1), L.step);
    if (currency === 'gold') return gold;
    return Math.max(1, Math.floor(gold / D.ITEMS[currency].price));
  }

  /** Hur mycket truppen har av en insatsvaluta. */
  function owned(game, currency) {
    return currency === 'gold' ? game.gold : game.materials[currency] || 0;
  }

  const roundsLeft = (game, id) => Math.max(0, TG.LIMITS.roundsPerDay - (daily(game).rounds[id] || 0));

  /** Insatser att välja mellan (stigande), tom lista om inget går att satsa. */
  function stakeOptions(game, id, currency) {
    const L = TG.LIMITS;
    const max = Math.min(stakeCap(game, currency), owned(game, currency));
    const out = [];
    if (currency === 'gold') {
      for (let s = L.minStake; s <= max; s += L.step) out.push(s);
    } else {
      for (let s = 1; s <= max; s++) out.push(s);
    }
    return out;
  }

  /** Kan rundan börja? { ok } eller { ok: false, reason } */
  function canStart(game, id, currency, amount) {
    const def = TG.GAMES[id];
    if (!def || !def.stakes.includes(currency)) return { ok: false, reason: 'currency' };
    if (roundsLeft(game, id) <= 0) return { ok: false, reason: 'noRounds' };
    if (!stakeOptions(game, id, currency).includes(amount)) {
      return { ok: false, reason: owned(game, currency) < (currency === 'gold' ? TG.LIMITS.minStake : 1) ? 'poor' : 'stake' };
    }
    return { ok: true };
  }

  function take(game, currency, amount) {
    if (currency === 'gold') game.gold -= amount;
    else game.materials[currency] -= amount;
  }

  function give(game, currency, amount) {
    if (amount <= 0) return;
    if (currency === 'gold') game.gold = Math.min(9999999, game.gold + amount);
    else G.addMaterial(game, currency, amount);
  }

  /** Börja en runda: insatsen dras och rundan räknas mot dygnets tak. */
  function start(game, id, { currency = 'gold', amount, rng = Math.random } = {}) {
    const ok = canStart(game, id, currency, amount);
    if (!ok.ok) return ok;
    take(game, currency, amount);
    const day = daily(game);
    day.rounds[id] = (day.rounds[id] || 0) + 1;
    const round = { id, currency, stake: amount, result: null, payout: 0, bonus: null };
    INIT[id](round, rng, game);
    return { ok: true, round };
  }

  /** Betala ut en avslutad runda (en gång). Returnerar { payout, bonus }. */
  function settle(game, round) {
    if (!round.result || round.settled) return { payout: 0, bonus: null };
    round.settled = true;
    give(game, round.currency, round.payout);
    if (round.bonus) G.addMaterial(game, round.bonus, 1);
    return { payout: round.payout, bonus: round.bonus };
  }

  /** Ge upp en pågående runda: insatsen är förlorad. */
  function forfeit(round) {
    if (round.result) return;
    round.result = 'lose';
    round.payout = 0;
    round.forfeit = true;
  }

  /* ---------- Hi-Lo (Oakhaven) ---------- */
  const INIT = {};

  INIT.hilo = (round, rng) => {
    const deck = [];
    for (const suit of TG.HILO.suits) for (let rank = 1; rank <= TG.HILO.ranks; rank++) deck.push({ rank, suit });
    round.deck = shuffle(deck, rng);
    round.card = round.deck.pop();
    round.mult = 1;
    round.guesses = 0;
    round.history = [round.card];
  };

  /**
   * Oddsen för en gissning: vinstfaktorn är kort kvar / kort som vinner, så
   * varje gissning är exakt rättvis. Lika valör förlorar. null = kan inte vinna.
   */
  function hiloOdds(round, dir) {
    const wins = round.deck.filter((c) => (dir === 'higher' ? c.rank > round.card.rank : c.rank < round.card.rank)).length;
    return wins ? { wins, total: round.deck.length, factor: round.deck.length / wins } : null;
  }

  function hiloGuess(round, dir) {
    if (round.result) return null;
    const odds = hiloOdds(round, dir);
    if (!odds) return null;
    const card = round.deck.pop();
    const won = dir === 'higher' ? card.rank > round.card.rank : card.rank < round.card.rank;
    round.history.push(card);
    const prev = round.card;
    round.card = card;
    if (!won) {
      round.result = 'lose';
      round.payout = 0;
      return { card, prev, won, done: true };
    }
    round.mult = Math.min(TG.HILO.maxMult, round.mult * odds.factor);
    round.guesses += 1;
    const done = round.guesses >= TG.HILO.maxGuesses || round.mult >= TG.HILO.maxMult;
    if (done) hiloCashOut(round);
    return { card, prev, won, done };
  }

  /** Potten just nu (insatsen gånger alla vunna faktorer). */
  const hiloPot = (round) => Math.round(round.stake * round.mult);

  function hiloCashOut(round) {
    if (round.result || round.guesses < 1) return false;
    round.result = 'win';
    round.payout = hiloPot(round);
    return true;
  }

  /* ---------- Liar's Dice (Dravkhar, Irondeep) ---------- */
  const rollHand = (rng) => Array.from({ length: TG.LIARS.dice }, () => d6(rng));

  INIT.liars = (round, rng) => {
    round.score = { player: 0, opp: 0 };
    round.starter = rng() < 0.5 ? 'player' : 'opp'; // den som börjar budgivningen har en liten nackdel
    liarsDeal(round, rng);
  };

  function liarsDeal(round, rng) {
    round.dice = { player: rollHand(rng), opp: rollHand(rng) };
    round.bid = null;          // { q, f, by }
    round.turn = round.starter;
    round.reveal = null;       // { count, bid, caller, winner }
    round.bids = [];
  }

  /** Antal tärningar som visar f (ettor är joker). */
  const countFace = (dice, f) => dice.filter((d) => d === f || d === 1).length;

  /** Är (q, f) ett giltigt bud efter det nuvarande? f är 2–6 (ettor är joker). */
  function liarsValid(round, q, f) {
    const total = TG.LIARS.dice * 2;
    if (!(f >= 2 && f <= 6 && q >= 1 && q <= total)) return false;
    const b = round.bid;
    return !b || q > b.q || (q === b.q && f > b.f);
  }

  /** Chansen att minst q tärningar visar f, när man ser sina egna tärningar. */
  function liarsChance(own, q, f) {
    const need = q - countFace(own, f);
    if (need <= 0) return 1;
    const n = TG.LIARS.dice;
    if (need > n) return 0;
    let p = 0;
    for (let k = need; k <= n; k++) p += binom(n, k) * (1 / 3) ** k * (2 / 3) ** (n - k);
    return p;
  }
  function binom(n, k) {
    let r = 1;
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return r;
  }

  function liarsBid(round, who, q, f) {
    if (round.result || round.reveal || round.turn !== who || !liarsValid(round, q, f)) return false;
    round.bid = { q, f, by: who };
    round.bids.push(round.bid);
    round.turn = who === 'player' ? 'opp' : 'player';
    return true;
  }

  /** "Lögn!": tärningarna visas. Den som hade rätt vinner handen. */
  function liarsCall(round, who, rng) {
    if (round.result || round.reveal || round.turn !== who || !round.bid) return null;
    const all = [...round.dice.player, ...round.dice.opp];
    const count = countFace(all, round.bid.f);
    const bidderRight = count >= round.bid.q;
    const winner = bidderRight ? round.bid.by : who;
    round.score[winner] += 1;
    round.reveal = { count, bid: round.bid, caller: who, winner };
    if (round.score[winner] >= TG.LIARS.handsToWin) {
      round.result = winner === 'player' ? 'win' : 'lose';
      round.payout = winner === 'player' ? round.stake * 2 : 0;
    }
    return round.reveal;
  }

  /** Nästa hand: förloraren börjar budgivningen. */
  function liarsNextHand(round, rng) {
    if (round.result || !round.reveal) return false;
    round.starter = round.reveal.winner === 'player' ? 'opp' : 'player';
    liarsDeal(round, rng);
    return true;
  }

  /**
   * Dvärgens drag: synar om budet troligen är falskt, annars höjs till det
   * bud som troligast stämmer (ibland en bluff). Returnerar { call } eller { bid }.
   */
  function liarsAi(round, rng) {
    const own = round.dice.opp;
    const L = TG.LIARS;
    if (round.bid && liarsChance(own, round.bid.q, round.bid.f) < L.callBelow) return { call: true };
    const options = [];
    for (let f = 2; f <= 6; f++) {
      // öppningsbud: egna plus en till av motspelarens; annars den minsta höjningen
      const q = round.bid ? (f > round.bid.f ? round.bid.q : round.bid.q + 1) : countFace(own, f) + 1;
      if (!liarsValid(round, q, f)) continue;
      options.push({ q, f, p: liarsChance(own, q, f) });
    }
    if (!options.length) return { call: true };
    options.sort((a, b) => b.p - a.p || b.f - a.f);
    const pick = options.length > 1 && rng() < L.bluff ? options[1] : options[0];
    if (round.bid && pick.p < L.callBelow) return { call: true };
    return { bid: { q: pick.q, f: pick.f } };
  }

  /* ---------- Fey Dice (Sylvanor) ---------- */
  INIT.fey = (round, rng) => {
    round.dice = Array.from({ length: TG.FEY.dice }, () => d6(rng));
    round.rerolls = TG.FEY.rerolls;
    round.opp = null;      // { dice, rolls }
  };

  /**
   * Värdera en hand: { rank (index i FEY.hands), key (för lika händer) }.
   * key jämförs element för element: grupperna i storleksordning, sedan valören.
   */
  function feyHand(dice) {
    const counts = {};
    for (const d of dice) counts[d] = (counts[d] || 0) + 1;
    const groups = Object.entries(counts).map(([v, n]) => ({ v: +v, n })).sort((a, b) => b.n - a.n || b.v - a.v);
    const sizes = groups.map((g) => g.n);
    const sorted = [...dice].sort((a, b) => a - b).join('');
    let hand = 'nothing';
    if (sizes[0] === 5) hand = 'five';
    else if (sizes[0] === 4) hand = 'four';
    else if (sizes[0] === 3 && sizes[1] === 2) hand = 'fullHouse';
    else if (sorted === '12345' || sorted === '23456') hand = 'straight';
    else if (sizes[0] === 3) hand = 'three';
    else if (sizes[0] === 2 && sizes[1] === 2) hand = 'twoPair';
    else if (sizes[0] === 2) hand = 'pair';
    const key = groups.flatMap((g) => [g.n, g.v]);
    return { hand, rank: TG.FEY.hands.indexOf(hand), key };
  }

  function compareHands(a, b) {
    if (a.rank !== b.rank) return a.rank - b.rank;
    for (let i = 0; i < Math.max(a.key.length, b.key.length); i++) {
      const d = (a.key[i] || 0) - (b.key[i] || 0);
      if (d) return d;
    }
    return 0;
  }

  /** Slå om tärningarna som inte hålls (keep[i] = true håller tärning i). */
  function feyReroll(round, keep, rng) {
    if (round.result || round.rerolls <= 0) return false;
    round.dice = round.dice.map((d, i) => (keep[i] ? d : d6(rng)));
    round.rerolls -= 1;
    return true;
  }

  /**
   * Vilka tärningar alven (och förslaget till spelaren) håller: en färdig stege,
   * kåk eller bättre står; annars den största gruppen, eller fyra i följd.
   */
  function feyKeep(dice) {
    const h = feyHand(dice);
    if (['straight', 'fullHouse', 'four', 'five'].includes(h.hand)) return dice.map(() => true);
    const counts = {};
    for (const d of dice) counts[d] = (counts[d] || 0) + 1;
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
    if (+best[1] >= 2) {
      // två par: håll båda paren
      const pairs = Object.entries(counts).filter(([, n]) => n >= 2).map(([v]) => +v);
      return dice.map((d) => pairs.includes(d));
    }
    for (const run of [[2, 3, 4, 5], [1, 2, 3, 4], [3, 4, 5, 6]]) {
      if (run.every((v) => dice.includes(v))) {
        const used = new Set();
        return dice.map((d) => (run.includes(d) && !used.has(d) ? (used.add(d), true) : false));
      }
    }
    const top = Math.max(...dice);
    let kept = false;
    return dice.map((d) => (d === top && !kept ? (kept = true) : false));
  }

  /** Spelaren står: alven spelar sin hand (samma regler, utan att se spelarens) och händerna jämförs. */
  function feyStand(round, rng) {
    if (round.result) return null;
    let dice = Array.from({ length: TG.FEY.dice }, () => d6(rng));
    const rolls = [dice];
    for (let r = 0; r < TG.FEY.rerolls; r++) {
      const keep = feyKeep(dice);
      if (keep.every(Boolean)) break;
      dice = dice.map((d, i) => (keep[i] ? d : d6(rng)));
      rolls.push(dice);
    }
    round.opp = { dice, rolls };
    const mine = feyHand(round.dice);
    const theirs = feyHand(dice);
    const cmp = compareHands(mine, theirs);
    round.result = cmp > 0 ? 'win' : cmp < 0 ? 'lose' : 'push';
    round.payout = round.result === 'win' ? round.stake * 2 : round.result === 'push' ? round.stake : 0;
    if (round.result === 'win' && mine.hand === 'five') round.bonus = TG.FEY.jackpot;
    return { mine, theirs };
  }

  /* ---------- Bägarspelet (Vael-Zar, Sunscorch) ---------- */
  INIT.cups = (round, rng) => {
    round.ball = Math.floor(rng() * TG.CUPS.cups);
    round.lifted = [];   // bägare som visats tomma (Ödets Tärning)
    round.revealed = false;
    round.fate = null;
    round.pick = null;
  };

  const fateAvailable = (game) => !daily(game).fateUsed;
  const hasPip = (game) => game.party.includes('pip');

  /** Ödets Tärning: en gång per dygn. Pip ger +3. */
  function cupsFate(game, round, rng) {
    if (round.result || round.fate || !fateAvailable(game)) return null;
    daily(game).fateUsed = true;
    const roll = 1 + Math.floor(rng() * 20);
    const bonus = hasPip(game) ? TG.CUPS.fate.pipBonus : 0;
    const total = roll + bonus;
    let effect = 'nothing';
    if (roll !== 1 && total >= TG.CUPS.fate.reveal) {
      effect = 'reveal';
      round.revealed = true;
    } else if (roll !== 1 && total >= TG.CUPS.fate.hint) {
      effect = 'hint';
      const empty = [0, 1, 2].filter((i) => i !== round.ball);
      round.lifted.push(empty[Math.floor(rng() * empty.length)]);
    }
    round.fate = { roll, bonus, total, effect };
    return round.fate;
  }

  function cupsPick(round, i) {
    if (round.result || round.lifted.includes(i) || !(i >= 0 && i < TG.CUPS.cups)) return null;
    round.pick = i;
    const won = i === round.ball;
    round.result = won ? 'win' : 'lose';
    round.payout = won ? round.stake * TG.CUPS.payout : 0;
    return { won, ball: round.ball };
  }

  /** Vilket spel som finns på en plats (null om inget). */
  const gameAt = (nodeId) => TG.GAME_ORDER.find((id) => TG.GAMES[id].towns.includes(nodeId)) || null;

  FOE.tavernGames = {
    daily, stakeCap, stakeOptions, roundsLeft, canStart, start, settle, forfeit, gameAt, owned,
    hiloOdds, hiloGuess, hiloPot, hiloCashOut,
    countFace, liarsValid, liarsChance, liarsBid, liarsCall, liarsNextHand, liarsAi,
    feyHand, compareHands, feyReroll, feyKeep, feyStand,
    fateAvailable, hasPip, cupsFate, cupsPick,
  };
})(window.FOE = window.FOE || {});
