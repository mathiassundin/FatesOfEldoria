/**
 * data/skills.js – Passiva skills.
 *
 * Varje karaktär har 1 låst signatur-skill och 2 utbytbara platser (Slot A/B)
 * (designbeslut §1 rad 6, §3). Namn och beskrivningar översätts
 * (locales/data.*.js → skills.<id>).
 *
 *   signature  true för karaktärernas låsta skills
 *   category   class | camp | element  (flikarna i konceptbild 12; "Alla" visar allt)
 *   unlock     hur en utbytbar skill låses upp:
 *                { type: 'start' }                  finns från början
 *                { type: 'camp' }                   Lägerträning (steg 6)
 *                { type: 'level', level: 20 }       vid en viss nivå
 *                { type: 'promotion' }              vid klassbyte (Master Seal)
 *                { type: 'element', element: 'x' }  karaktärer med elementet
 *                { type: 'boss', boss: 'x' }        dungeon-bossar (steg 8): de som fällde bossen
 *                                                   lär sig skillen direkt, övriga i lägrets
 *                                                   träning (js/camp.js, designbeslut 3.11)
 *   stats      statiska bonusar som alltid gäller (räknas in i karaktärsvyn)
 *   effect     villkorad effekt som stridsmotorn (steg 3) tolkar
 */
(function (FOE) {
  'use strict';

  const SIG = (effect, stats) => ({ signature: true, effect, ...(stats ? { stats } : {}) });
  const SK = (category, unlock, effect, stats) => ({ signature: false, category, unlock, effect, ...(stats ? { stats } : {}) });

  const SKILLS = {
    /* ----- Signatur-skills (en per karaktär, låsta) ----- */
    last_defense:        SIG({ when: 'hpBelowPct', pct: 30, bonus: { def: 3 } }),
    falcon_eye:          SIG({ bonus: { hit: 10 } }),
    gentle_breeze:       SIG({ when: 'turnStart', healAdjacent: 3 }),
    smoldering_rage:     SIG({ when: 'hpBelowPct', pct: 50, bonus: { damage: 3 } }),
    air_supremacy:       SIG({ when: 'onTerrain', terrain: ['water', 'mountain'], bonus: { avoid: 15 } }),
    dice_thief:          SIG({ stealFateDieOnKill: 1, dcBonus: { sneak: 3, lockpick: 3 } }),
    pyromania:           SIG({ igniteRangeMultiplier: 2 }),
    unshakable:          SIG({ damageTaken: -2, immovable: true }),
    shield_breaker:      SIG({ when: 'targetArmored', bonus: { hit: 15 } }),
    elemental_precision: SIG({ when: 'magicAdvantage', bonus: { damage: 2 } }),
    duelist:             SIG({ when: 'targetIsolated', bonus: { crit: 15 } }),
    shadow_dive:         SIG({ when: 'attackFromHighTerrain', bonus: { damage: 2 } }),
    masterwork:          SIG({ durabilityLossMultiplier: 0.5 }),
    child_of_the_forest: SIG({ when: 'onTerrain', terrain: ['forest'], terrainBonusMultiplier: 2 }),
    overcharge:          SIG({ when: 'targetOnWetTile', bonus: { damage: 4 } }),
    ambush:              SIG({ when: 'targetCannotCounter', bonus: { damage: 3 } }),
    sibling_rivalry:     SIG({ when: 'allyOnMap', ally: 'aldric', bonus: { hit: 10, damage: 2 } }),
    cool_composure:      SIG({ aura: 1, enemyCrit: -15 }),
    miracle_brew:        SIG({ potionHealMultiplier: 1.5 }),
    life_drain:          SIG({ drainPct: 25 }),
    gold_sense:          SIG({ goldBonusPct: 20 }),
    barrel_shield:       SIG({ when: 'attackedAtRange', bonus: { def: 3 } }),
    inner_glow:          SIG({ immuneTo: 'burning', healOnBurning: 2 }),
    breakthrough:        SIG({ when: 'movedAtLeast', tiles: 3, bonus: { damage: 2 } }),
    fates_favor:         SIG({ fateCharges: 2 }),
    silver_oath:         SIG({ when: 'hpFull', bonus: { hit: 10, avoid: 10 } }),
    frozen_focus:        SIG({ when: 'didNotMove', bonus: { hit: 10, crit: 10 } }),
    raiders_rush:        SIG({ when: 'movedAtLeast', tiles: 4, bonus: { crit: 15 } }),
    leaf_dance:          SIG({ when: 'onTerrain', terrain: ['forest', 'grass'], bonus: { avoid: 10 } }),
    mountain_blood:      SIG({ when: 'onTerrain', terrain: ['ruin', 'fort', 'mountain'], bonus: { def: 3, avoid: 10 } }),

    /* ----- Utbytbara skills (Slot A/B) – konceptbild 12 ----- */
    iron_skin:           SK('camp', { type: 'camp' }, null, { def: 2 }),
    elemental_resonance: SK('element', { type: 'element', element: 'any' }, { when: 'onResonantTile', damagePct: 15 }),
    fate_focus:          SK('camp', { type: 'camp' }, { fateFocus: 5 }),
    life_force:          SK('camp', { type: 'camp' }, null, { hp: 5 }),
    resistance:          SK('camp', { type: 'camp' }, null, { res: 2 }),
    fleet_foot:          SK('camp', { type: 'camp' }, { when: 'onTerrain', terrain: ['grass'], move: 1 }),
    vantage:             SK('class', { type: 'boss', boss: 'duskvault_lich' }, { when: 'hpBelowPct', pct: 50, counterFirst: true }),
    holy_aegis:          SK('element', { type: 'element', element: 'light' }, { when: 'attackedBy', weaponType: 'dark', bonus: { avoid: 15 } }),
    knights_pride:       SK('class', { type: 'level', level: 20 }, { when: 'hpFull', bonus: { damage: 2, def: 2 } }),
    gods_will:           SK('class', { type: 'promotion' }, { surviveLethalOnce: true }),

    /* Grunddokumentets tidigare personliga skills, nu upplåsbara (designbeslut §3) */
    shield_wall:         SK('class', { type: 'level', level: 10 }, { aura: 1, allyBonus: { def: 2 } }),
    tailwind:            SK('element', { type: 'element', element: 'wind' }, { when: 'didNotMove', bonus: { hit: 10, avoid: 10 } }),
    cardsharp:           SK('camp', { type: 'camp' }, { rerollFumble: 1 }),

    /* Övriga från tillägget och elementen */
    close_counter:       SK('class', { type: 'level', level: 15 }, { bowCounterAtRange1: true }),
    ember_heart:         SK('element', { type: 'element', element: 'fire' }, { when: 'hpBelowPct', pct: 50, bonus: { crit: 10 } }),
    tidecaller:          SK('element', { type: 'element', element: 'water' }, { wetTileHeal: 2 }),
    stone_stance:        SK('element', { type: 'element', element: 'earth' }, { when: 'didNotMove', bonus: { def: 3 } }),
    night_veil:          SK('element', { type: 'element', element: 'dark' }, { when: 'timeOfDay', time: 'night', bonus: { avoid: 10 } }),

    /* Dungeon-bossarnas skills (steg 8): en per boss */
    bandit_trick:        SK('class', { type: 'boss', boss: 'varn' }, { when: 'targetIsolated', bonus: { damage: 2, hit: 10 } }),
    troll_blood:         SK('class', { type: 'boss', boss: 'troll_chieftain' }, { regenPct: 10 }),
    venom_strike:        SK('class', { type: 'boss', boss: 'bog_hydra' }, { poisonOnHit: { damage: 2, turns: 2 } }),
    rune_skin:           SK('class', { type: 'boss', boss: 'stone_colossus' }, null, { def: 1, res: 2 }),
    hex_lore:            SK('class', { type: 'boss', boss: 'obsidian_sorcerer' }, { when: 'usingMagic', bonus: { damage: 2, hit: 10 } }),
    dragon_heart:        SK('class', { type: 'boss', boss: 'ignis' }, { immuneTo: 'burning', healOnBurning: 2 }, { hp: 5 }),
  };

  FOE.data = FOE.data || {};
  FOE.data.SKILLS = SKILLS;
  FOE.data.SKILL_TABS = Object.freeze(['class', 'camp', 'element', 'all']);
})(window.FOE = window.FOE || {});
