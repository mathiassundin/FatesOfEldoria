/**
 * data/tavernGames.js – Krogspelen (steg 7, tillägget §5, designbeslut 3.9).
 *
 * Ett spel per stad. Spelen är **rättvisa**: huset har ingen inbyggd fördel,
 * vinsten motsvarar oddsen (Hi-Lo, Bägarspelet) eller så möter truppen en
 * motspelare med samma chans (Liar's Dice, Fey Dice). Det som begränsar är
 * **taket**: en högsta insats som växer med truppens nivå och ett antal rundor
 * per spel och dygn.
 *
 * Spel:
 *   town      städer och byar där spelet finns (id:n i data/world.js)
 *   opponent  motspelarens namn (översätts aldrig)
 *   stakes    vad man kan satsa: 'gold' och/eller ett material (id i data/items.js)
 *
 * Spelen öppnar i sina städer när storyn låser upp städerna (steg 9, js/story.js).
 * Hi-Lo spelas i Oakhaven från början, och alla går att prova med dev.tavernGame(id).
 */
(function (FOE) {
  'use strict';

  const GAMES = Object.freeze({
    hilo: Object.freeze({ towns: ['oakhaven'], opponent: 'Marta', stakes: ['gold'] }),
    liars: Object.freeze({ towns: ['dravkhar', 'irondeep'], opponent: 'Borgrim', stakes: ['gold', 'iron_ore'] }),
    fey: Object.freeze({ towns: ['sylvanor'], opponent: 'Faenwyn', stakes: ['gold', 'herbs'] }),
    cups: Object.freeze({ towns: ['vaelzar', 'sunscorch'], opponent: 'Zahir', stakes: ['gold'] }),
  });
  const GAME_ORDER = Object.freeze(['hilo', 'liars', 'fey', 'cups']);

  /**
   * Taket: högsta insats i guld = base + perLevel·(truppens snittnivå − 1), avrundat
   * till tiotal (50 G på nivå 1, 275 G på nivå 10, 525 G på nivå 20). Material:
   * samma värde räknat i materialets pris, minst 1. Rundor per spel och dygn.
   */
  const LIMITS = Object.freeze({ base: 50, perLevel: 25, minStake: 10, step: 10, roundsPerDay: 10 });

  /**
   * Hi-Lo: vanlig kortlek, ess = 1 och kung = 13. Högst fem gissningar, och potten
   * kan bli högst maxMult × insatsen. Når den taket tas den hem direkt.
   */
  const HILO = Object.freeze({ ranks: 13, suits: ['spades', 'hearts', 'diamonds', 'clubs'], maxGuesses: 5, maxMult: 10 });

  /** Liar's Dice: fem tärningar var, ettor är joker, bäst av tre händer. Vem som börjar lottas. */
  const LIARS = Object.freeze({ dice: 5, handsToWin: 2, callBelow: 0.38, bluff: 0.15 });

  /**
   * Fey Dice: fem tärningar, två omslag. Händerna från lägst till högst.
   * Femtal ger dessutom en runsten (tillägget: "om örter och runor").
   */
  const FEY = Object.freeze({
    dice: 5, rerolls: 2,
    hands: Object.freeze(['nothing', 'pair', 'twoPair', 'three', 'straight', 'fullHouse', 'four', 'five']),
    jackpot: 'rune_stone',
  });

  /**
   * Bägarspelet: tre bägare, rätt bägare ger 3 × insatsen (rättvist mot 1/3).
   * Ödets Tärning (en gång per dygn): 10–17 lyfter en tom bägare, 18–20 avslöjar
   * tärningen. Pip i truppen ger +3 på slaget (tärningstjuven ser fusket).
   */
  const CUPS = Object.freeze({ cups: 3, payout: 3, fate: Object.freeze({ hint: 10, reveal: 18, pipBonus: 3 }) });

  // Kontroll vid uppstart
  (function validate() {
    const { NODES } = FOE.data.WORLD;
    for (const [id, g] of Object.entries(GAMES)) {
      if (!GAME_ORDER.includes(id)) throw new Error(`Krogspel ${id} saknas i GAME_ORDER`);
      for (const town of g.towns) if (!NODES[town]) throw new Error(`Krogspel ${id}: okänd plats ${town}`);
      for (const s of g.stakes) if (s !== 'gold' && FOE.data.ITEMS[s]?.category !== 'material') throw new Error(`Krogspel ${id}: okänd insats ${s}`);
    }
    if (FOE.data.ITEMS[FEY.jackpot]?.category !== 'material') throw new Error('Fey Dice: okänt pris');
  })();

  FOE.data.TAVERN_GAMES = Object.freeze({ GAMES, GAME_ORDER, LIMITS, HILO, LIARS, FEY, CUPS });
})(window.FOE = window.FOE || {});
