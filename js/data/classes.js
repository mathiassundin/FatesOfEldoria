/**
 * data/classes.js – Klassträd (Tier 1 → Tier 2).
 *
 * Tier 1 = nivå 1–20, Tier 2 = nivå 21–40 (designbeslut §1 rad 5).
 * Klassnamn översätts (locales/data.*.js → classes.<id>), id:n gör det inte.
 *
 *   weapons    vapentyper klassen kan använda
 *   moveType   infantry | armored | cavalry | flying (terräng, bågeffektivitet m.m.)
 *   mov        grundförflyttning
 *   promotesTo Tier 2-klasser som kan väljas vid klassbyte (Master Seal)
 *   promo      statbonus vid klassbyte till denna klass (Tier 2)
 */
(function (FOE) {
  'use strict';

  const STAT_KEYS = Object.freeze(['hp', 'str', 'mag', 'skl', 'spd', 'lck', 'def', 'res']);

  /** Kompakt statrad i ordningen HP, STR, MAG, SKL, SPD, LCK, DEF, RES. */
  const S = (hp, str, mag, skl, spd, lck, def, res) => ({ hp, str, mag, skl, spd, lck, def, res });

  /** Maxvärden per tier. */
  const CAPS = Object.freeze({
    1: S(60, 25, 25, 25, 25, 30, 25, 25),
    2: S(80, 40, 40, 40, 40, 40, 40, 40),
  });

  const TIER1_MAX_LEVEL = 20;
  const MAX_LEVEL = 40;
  const PROMOTION_MIN_LEVEL = 10;

  const CLASSES = {
    /* ----- Tier 1 ----- */
    cavalier:      { tier: 1, weapons: ['sword', 'lance'], moveType: 'cavalry', mov: 7, promotesTo: ['paladin', 'holy_knight', 'great_knight'] },
    armor_knight:  { tier: 1, weapons: ['lance'], moveType: 'armored', mov: 4, promotesTo: ['general', 'great_knight'] },
    fighter:       { tier: 1, weapons: ['axe'], moveType: 'infantry', mov: 5, promotesTo: ['berserker', 'warsmith'] },
    myrmidon:      { tier: 1, weapons: ['sword'], moveType: 'infantry', mov: 5, promotesTo: ['swordmaster', 'assassin'] },
    soldier:       { tier: 1, weapons: ['lance'], moveType: 'infantry', mov: 5, promotesTo: ['halberdier', 'lance_knight'] },
    archer:        { tier: 1, weapons: ['bow'], moveType: 'infantry', mov: 5, promotesTo: ['sniper', 'bow_knight'] },
    ranger:        { tier: 1, weapons: ['bow'], moveType: 'infantry', mov: 6, promotesTo: ['sniper', 'bow_knight'] },
    thief:         { tier: 1, weapons: ['sword'], moveType: 'infantry', mov: 6, promotesTo: ['assassin', 'swordmaster'] },
    mage:          { tier: 1, weapons: ['anima'], moveType: 'infantry', mov: 5, promotesTo: ['sage'] },
    fire_mage:     { tier: 1, weapons: ['anima'], moveType: 'infantry', mov: 5, promotesTo: ['sage'] },
    thunder_mage:  { tier: 1, weapons: ['anima'], moveType: 'infantry', mov: 5, promotesTo: ['sage'] },
    shaman:        { tier: 1, weapons: ['dark'], moveType: 'infantry', mov: 5, promotesTo: ['necromancer', 'druid'] },
    cleric:        { tier: 1, weapons: ['staff'], moveType: 'infantry', mov: 5, promotesTo: ['bishop', 'druid'] },
    bard:          { tier: 1, weapons: ['staff', 'sword'], moveType: 'infantry', mov: 5, promotesTo: ['tactician'] },
    pegasus_knight:{ tier: 1, weapons: ['lance'], moveType: 'flying', mov: 7, promotesTo: ['falcon_knight', 'dark_pegasus'] },
    wyvern_rider:  { tier: 1, weapons: ['lance'], moveType: 'flying', mov: 6, promotesTo: ['wyvern_lord'] },

    /* ----- Tier 2 ----- */
    paladin:       { tier: 2, weapons: ['sword', 'lance', 'axe'], moveType: 'cavalry', mov: 8, promo: S(2, 2, 1, 1, 1, 0, 2, 2) },
    holy_knight:   { tier: 2, weapons: ['sword', 'lance', 'light'], moveType: 'cavalry', mov: 8, promo: S(2, 1, 2, 1, 1, 0, 1, 3) },
    great_knight:  { tier: 2, weapons: ['lance', 'axe', 'sword'], moveType: 'cavalry', mov: 6, promo: S(4, 2, 0, 1, 0, 0, 4, 1) },
    general:       { tier: 2, weapons: ['lance', 'axe'], moveType: 'armored', mov: 5, promo: S(5, 2, 0, 1, 1, 0, 4, 2) },
    berserker:     { tier: 2, weapons: ['axe'], moveType: 'infantry', mov: 6, promo: S(4, 3, 0, 1, 2, 0, 1, 0) },
    warsmith:      { tier: 2, weapons: ['axe', 'sword'], moveType: 'infantry', mov: 6, promo: S(3, 2, 0, 2, 1, 1, 2, 1) },
    swordmaster:   { tier: 2, weapons: ['sword'], moveType: 'infantry', mov: 6, promo: S(3, 2, 0, 2, 3, 0, 1, 1) },
    assassin:      { tier: 2, weapons: ['sword', 'bow'], moveType: 'infantry', mov: 6, promo: S(2, 1, 0, 3, 2, 0, 1, 1) },
    halberdier:    { tier: 2, weapons: ['lance'], moveType: 'infantry', mov: 6, promo: S(3, 2, 0, 2, 2, 0, 2, 1) },
    lance_knight:  { tier: 2, weapons: ['lance', 'sword'], moveType: 'cavalry', mov: 8, promo: S(3, 2, 0, 1, 1, 0, 2, 2) },
    sniper:        { tier: 2, weapons: ['bow'], moveType: 'infantry', mov: 6, promo: S(2, 2, 0, 3, 1, 0, 2, 1) },
    bow_knight:    { tier: 2, weapons: ['bow', 'sword'], moveType: 'cavalry', mov: 8, promo: S(3, 1, 0, 2, 2, 0, 1, 2) },
    sage:          { tier: 2, weapons: ['anima', 'staff'], moveType: 'infantry', mov: 6, promo: S(2, 0, 3, 1, 1, 0, 1, 3) },
    necromancer:   { tier: 2, weapons: ['dark', 'anima'], moveType: 'infantry', mov: 6, promo: S(3, 0, 3, 1, 0, 0, 2, 2) },
    druid:         { tier: 2, weapons: ['anima', 'dark', 'staff'], moveType: 'infantry', mov: 6, promo: S(2, 0, 2, 1, 1, 0, 1, 3) },
    bishop:        { tier: 2, weapons: ['staff', 'light'], moveType: 'infantry', mov: 6, promo: S(2, 0, 2, 1, 1, 0, 1, 3) },
    tactician:     { tier: 2, weapons: ['staff', 'sword', 'light'], moveType: 'infantry', mov: 6, promo: S(2, 1, 1, 2, 1, 1, 1, 2) },
    falcon_knight: { tier: 2, weapons: ['lance', 'sword', 'staff'], moveType: 'flying', mov: 8, promo: S(2, 1, 1, 2, 2, 0, 1, 2) },
    dark_pegasus:  { tier: 2, weapons: ['lance', 'dark'], moveType: 'flying', mov: 8, promo: S(2, 1, 2, 1, 2, 0, 1, 2) },
    wyvern_lord:   { tier: 2, weapons: ['lance', 'axe'], moveType: 'flying', mov: 7, promo: S(3, 2, 0, 1, 1, 0, 3, 1) },

    /* ----- Monster (bara fiender, ingen befordran leder hit) ----- */
    dragon:        { tier: 2, weapons: ['anima'], moveType: 'infantry', mov: 4, monster: true, promo: S(0, 0, 0, 0, 0, 0, 0, 0) },
    // dungeonernas monster (steg 8): djur och odöda slåss med klor, gift och sten (monstervapen i data/items.js)
    beast:         { tier: 2, weapons: ['axe'], moveType: 'infantry', mov: 6, monster: true, promo: S(0, 0, 0, 0, 0, 0, 0, 0) },
    brute:         { tier: 2, weapons: ['axe'], moveType: 'infantry', mov: 5, monster: true, promo: S(0, 0, 0, 0, 0, 0, 0, 0) },
    golem:         { tier: 2, weapons: ['axe'], moveType: 'armored', mov: 4, monster: true, promo: S(0, 0, 0, 0, 0, 0, 0, 0) },
    wisp:          { tier: 2, weapons: ['anima'], moveType: 'flying', mov: 6, monster: true, promo: S(0, 0, 0, 0, 0, 0, 0, 0) },
    lich:          { tier: 2, weapons: ['dark'], moveType: 'infantry', mov: 5, monster: true, promo: S(0, 0, 0, 0, 0, 0, 0, 0) },
  };

  // Kontroll vid uppstart: varje befordran pekar på en befintlig Tier 2-klass.
  for (const [id, c] of Object.entries(CLASSES)) {
    for (const target of c.promotesTo || []) {
      if (CLASSES[target]?.tier !== 2) throw new Error(`Klass ${id} befordras till okänd Tier 2-klass ${target}`);
    }
  }

  FOE.data = FOE.data || {};
  FOE.data.STAT_KEYS = STAT_KEYS;
  FOE.data.S = S;
  FOE.data.CAPS = CAPS;
  /**
   * XP-kurvan (designbeslut 3.2): XP som krävs från nivå L till L+1 (räknas från 0 för varje nivå)
   *   base + step·(L−1) + accel·(L−1)(L−2)  →  100, 175, 350, 625, 1000 …
   * Belöningarna i striden och på resan räknas i "XP-enheter" som skalas med hjältens nivå
   * (game.xpScale). Skalan växer lite långsammare än kurvan (slowdown), så att varje nivå
   * kräver gradvis fler fällda fiender: ungefär 3 på nivå 1, 6 på nivå 11 och 9 på nivå 21.
   */
  const XP_CURVE = Object.freeze({ base: 100, step: 75, accel: 50, slowdown: 12 });

  FOE.data.LEVELS = Object.freeze({ TIER1_MAX_LEVEL, MAX_LEVEL, PROMOTION_MIN_LEVEL, XP_CURVE });
  FOE.data.CLASSES = CLASSES;
})(window.FOE = window.FOE || {});
