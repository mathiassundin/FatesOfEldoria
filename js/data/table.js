/**
 * data/table.js – Reglerna för Table Mode (striderna vid spelbordet).
 *
 * Allt utanför striden är detsamma som i Tactical Mode. Vid bordet finns inga
 * rutor: varje runda slår alla d20 + SPD om turordningen, och varje anfall
 * avgörs med en synlig d20 (js/tableBattle.js, js/tableScreen.js).
 *
 *   Träff     d20 + träffbonus ≥ målets AC. En naturlig 1:a missar alltid.
 *             träffbonus = floor(Hit / hit.div) + hit.base
 *             AC         = ac.base + floor(Avoid / ac.div) (+ defend med Försvar)
 *             Hit och Avoid är samma värden som rutnätets prognos räknar med
 *             (vapentriangeln, skills, support, dag/natt, väder).
 *   Kritisk   naturlig 20, eller inom crit-intervallet: +1 sida per crit.per i Crit
 *             (högst crit.max extra sidor). Kritisk träff ger critMult × skada.
 *   Skada     marginalen (slaget − AC) avgör: snuddträff (≤ glancing.upTo) ×0,5,
 *             stark träff (≥ strong.from) ×1,25, annars full skada.
 *   Ödets Tärning: slå två d20 och ta det bästa (kostar en laddning).
 *   Skydda    en hjälte ställer sig framför en kamrat till sin nästa tur: anfall
 *             mot kamraten träffar hjälten i stället, som får +guard.ac AC.
 *   Gömd      den som ska skyddas men inte styrs av spelaren (Elowen i prologen)
 *             gömmer sig de första hide rundorna, och en befriad fånge resten av
 *             rundan och hide rundor till: ingen kan anfalla den då.
 *   Bossen    en boss (ai boss) väntar tills någon anfallit den eller den är ensam.
 *   Prologen  fiendernas skada × prologueDamage (spelledaren tar det lugnt i
 *             introduktionen, där truppen bara är nivå 1).
 *   Fly       d20 ≥ flee.need. I Classic dör de som redan har fallit.
 *   Eskort    handelsmannen ska överleva escort.min–max rundor (efter kartans längd).
 *
 * Kalibrerat med simuleringen (designbeslut 3.14): träffchansen ligger nära
 * rutnätets, och vinstchansen i storystriderna och arenan likaså.
 */
(function (FOE) {
  'use strict';
  const D = (FOE.data = FOE.data || {});

  D.TABLE = Object.freeze({
    hit: Object.freeze({ div: 5, base: -11 }),
    ac: Object.freeze({ base: 10, div: 5 }),
    defend: 4,
    guard: Object.freeze({ ac: 2 }),
    hide: 1,
    prologueDamage: 0.5,
    crit: Object.freeze({ per: 10, max: 5 }),
    critMult: 2,
    glancing: Object.freeze({ upTo: 2, mult: 0.5 }),
    strong: Object.freeze({ from: 10, mult: 1.25 }),
    flee: Object.freeze({ need: 10 }),
    escort: Object.freeze({ min: 3, max: 6, tilesPerRound: 3 }),
    /** Fiender med en väktare (guard) vaknar senast den här rundan. */
    guardWake: 2,
    /**
     * Bakgrunden: platsens 16:9-scenbild (samma som platskortet på världskartan).
     * Utan plats (bakhåll på vägen, prologen) väljs bilden efter regionen och
     * sist efter stridens miljö (biome). Alla namn finns i CATALOG.scenes.
     */
    scenes: Object.freeze({
      arena: 'sunscorch_arena',
      prologue: 'crossroad_oakhaven',
      regions: Object.freeze({ green: 'crossroad_oakhaven', elder: 'elderwoods_scene', peaks: 'mountain_pass_scene', ashen: 'ashen_wastes_scene' }),
      biomes: Object.freeze({
        forest: 'elderwoods_scene', snow: 'mountain_pass_scene', desert: 'ashen_wastes_scene', swamp: 'village_whisperfen',
        dungeon: 'dungeon_scene', ash: 'dungeon_obsidian_spire', volcano: 'raid_ignis',
      }),
    }),
  });

  /* Kontroll vid uppstart: rimliga värden (stoppar spelet om något är fel). */
  (function validate() {
    const T = D.TABLE;
    const bad = (m) => { throw new Error(`data/table.js: ${m}`); };
    if (!(T.hit.div > 0) || !(T.ac.div > 0)) bad('div måste vara > 0');
    if (!(T.critMult >= 1)) bad('critMult');
    if (!(T.glancing.upTo < T.strong.from)) bad('glancing/strong');
    if (!(T.guard.ac >= 0) || !(Number.isInteger(T.hide) && T.hide >= 0)) bad('guard/hide');
    if (!(T.prologueDamage > 0 && T.prologueDamage <= 1)) bad('prologueDamage');
    if (!(T.flee.need >= 2 && T.flee.need <= 20)) bad('flee.need');
    if (!(T.escort.min >= 1 && T.escort.max >= T.escort.min)) bad('escort');
  })();
})(window.FOE = window.FOE || {});
