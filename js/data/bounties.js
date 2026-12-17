/**
 * data/bounties.js – Sidouppdragen (steg 9, GDD 7 "Sidouppdrag (Bounties)", designbeslut 3.12).
 *
 * Anslagstavlorna i gillet i Oakhaven och garnisonen i Highwatch sätter upp nya
 * uppdrag varje dygn. Uppdraget utkämpas på en plats i närheten: truppen tar
 * uppdraget, reser dit och slåss. Fiendernas nivå följer truppens snittnivå ±1
 * (GDD 7: AvgPartyLevel ± 1), så att tavlan alltid har något lagom.
 *
 *   BOARDS   tavlorna: platsen (data/world.js) och hur långt bort uppdragen kan ligga (etapper)
 *   KINDS    sorterna:
 *     camp     Rensa ett banditläger: fler fiender, besegra alla
 *     wanted   Efterlyst: en ledare med livvakter, besegra ledaren
 *     survive  Håll stånd: överlev turns rundor medan fienderna kommer i vågor
 *     escort   Eskortera en handelsman över kartan till högerkanten
 *            pay = guldfaktor, extra = fler fiender än ett vanligt bakhåll
 *   OFFERS   antal uppdrag per tavla och dygn
 *   GOLD     belöningen: base + perLevel · nivå, gånger sortens pay
 *   ITEMS    föremålet som följer med (efter nivå)
 *   OUTLAWS  de efterlystas namn (översätts aldrig, designbeslut fråga 10)
 *   SPECIAL  särskilda efterlysningar (0.11): från ett kapitel sitter en fast affisch på en
 *            tavla tills hjälten har anslutit. Hjälten dyker upp som allierad under striden
 *            och följer med efteråt (Soren jagar samma man som truppen).
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;

  const BOARDS = Object.freeze({
    oakhaven: Object.freeze({ range: 3 }),
    highwatch: Object.freeze({ range: 3 }),
  });

  const KINDS = Object.freeze({
    camp: Object.freeze({ pay: 1.2, extra: 1 }),
    wanted: Object.freeze({ pay: 1.5, extra: 0, bossLevel: 2 }),
    survive: Object.freeze({ pay: 1.3, extra: -1, turns: 5 }),
    escort: Object.freeze({ pay: 1.4, extra: -1 }),
  });
  const KIND_ORDER = Object.freeze(['camp', 'wanted', 'survive', 'escort']);

  const OFFERS = 3;
  const GOLD = Object.freeze({ base: 60, perLevel: 25 });
  const ITEMS = Object.freeze([
    Object.freeze({ upTo: 7, id: 'potion' }),
    Object.freeze({ upTo: 15, id: 'hi_potion' }),
    Object.freeze({ upTo: 99, id: 'elixir' }),
  ]);
  const OUTLAWS = Object.freeze(['Black Hal', 'Mags Morrow', 'One-Eyed Jory', 'Red Bess', 'Gristle', 'Slick Tamsin', 'Old Crane', 'Vex']);

  const SPECIAL = Object.freeze({
    soren: Object.freeze({ hero: 'soren', board: 'highwatch', chapter: 4, outlaw: 'Corvin Rook', levelPlus: 2 }),
  });

  // Kontroll vid uppstart
  for (const id of Object.keys(BOARDS)) if (!D.WORLD.NODES[id]) throw new Error(`Anslagstavla på okänd plats: ${id}`);
  for (const it of ITEMS) if (!D.ITEMS[it.id]) throw new Error(`Okänt föremål i sidouppdrag: ${it.id}`);
  for (const [id, s] of Object.entries(SPECIAL)) {
    if (!D.ROSTER_BY_ID[s.hero] || !BOARDS[s.board]) throw new Error(`Särskild efterlysning med okänd hjälte eller tavla: ${id}`);
  }

  D.BOUNTIES = Object.freeze({ BOARDS, KINDS, KIND_ORDER, OFFERS, GOLD, ITEMS, OUTLAWS, SPECIAL });
})(window.FOE = window.FOE || {});
