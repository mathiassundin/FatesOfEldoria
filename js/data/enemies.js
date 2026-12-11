/**
 * data/enemies.js – Fiendemallar för stridsmotorn (steg 3).
 *
 * En mall har samma form som en hjälte i rostern så att game.getStats och
 * game.getDerived fungerar även för fiender, och så att porträtt och figurer
 * målas med samma kod (js/portraits.js).
 *
 *   classId    klass (rörelsetyp, vapentyper)
 *   level      mallens nivå; base gäller på den nivån
 *   growth     tillväxt i % per nivå när en fiende placeras på högre nivå
 *   equipment  vapen (och ev. sköld)
 *   signature  valfri skill (samma effekter som hjältarnas)
 *   name       egennamn för bossar (översätts aldrig), annars locales → enemies.<id>
 *   size       2 = jätte som täcker 2x2 rutor (raid-bossar, GDD: "tar upp 2x2 rutor")
 *   art        bildnamn i assets/ om det skiljer sig från id:t (t.ex. boss_ignis_dragon)
 *
 * Nivåskalning: stats = base + avrundad tillväxt × (nivå − mallens nivå).
 */
(function (FOE) {
  'use strict';

  const { S, SKIN } = FOE.data;
  const G = S;

  const ENEMIES = {
    bandit: {
      classId: 'fighter', element: 'earth', level: 1, tags: ['greedy'],
      base: S(18, 6, 0, 2, 2, 0, 2, 0), growth: G(80, 50, 0, 30, 30, 10, 20, 5),
      equipment: { weapon: 'iron_axe' },
      look: { face: 'broad', skin: SKIN.tan, hair: '#3a2a1a', hairStyle: 'short', beard: 'stubble', headgear: 'bandana', outfit: '#6a4a2a', outfitStyle: 'leather', accent: '#8a2a2a', eyes: '#3a2a1a' },
    },
    sellsword: {
      classId: 'soldier', element: 'earth', level: 1, tags: ['stoic'],
      base: S(17, 6, 0, 3, 2, 1, 3, 0), growth: G(70, 45, 0, 35, 30, 15, 30, 10),
      equipment: { weapon: 'iron_lance' },
      look: { face: 'strong', skin: SKIN.light, hair: '#5a4030', hairStyle: 'short', headgear: 'helmet', outfit: '#7a6a58', outfitStyle: 'plate', accent: '#5a3a2a', eyes: '#3a2a1a' },
    },
    poacher: {
      classId: 'archer', element: 'wind', level: 1, tags: ['sarcastic'],
      base: S(15, 4, 0, 4, 4, 1, 1, 0), growth: G(60, 40, 0, 45, 40, 20, 15, 10),
      equipment: { weapon: 'iron_bow' },
      look: { face: 'young', skin: SKIN.light, hair: '#6a4a2a', hairStyle: 'short', headgear: 'hood', outfit: '#4a5a32', outfitStyle: 'leather', accent: '#3a2a1a', eyes: '#2f5a3a' },
    },
    cutpurse: {
      classId: 'thief', element: 'wind', level: 1, tags: ['greedy'],
      base: S(14, 3, 0, 3, 7, 4, 1, 0), growth: G(55, 30, 0, 40, 60, 40, 15, 10),
      equipment: { weapon: 'rusty_sword' },
      look: { face: 'young', skin: SKIN.fair, hair: '#2a2030', hairStyle: 'spiky', headgear: 'bandana', outfit: '#3a3040', outfitStyle: 'leather', accent: '#6a2a4a', eyes: '#4a3a5a' },
    },
    bandit_rider: {
      classId: 'cavalier', element: 'wind', level: 2, tags: ['fierce'],
      base: S(20, 7, 0, 5, 7, 2, 5, 1), growth: G(70, 45, 0, 35, 40, 15, 25, 10),
      equipment: { weapon: 'iron_lance' },
      look: { face: 'strong', skin: SKIN.tan, hair: '#3a2a1a', hairStyle: 'short', headgear: 'bandana', outfit: '#5a4030', outfitStyle: 'leather', accent: '#3a2a1a', eyes: '#3a2a1a' },
    },
    hedge_mage: {
      classId: 'mage', element: 'fire', level: 2, tags: ['arrogant'],
      base: S(15, 0, 5, 4, 3, 1, 1, 3), growth: G(50, 0, 50, 40, 35, 20, 10, 30),
      equipment: { weapon: 'fire_tome' },
      look: { face: 'soft', skin: SKIN.pale, hair: '#2a1a12', hairStyle: 'long', headgear: 'hood', outfit: '#5a2a2a', outfitStyle: 'robe', accent: '#c0592b', eyes: '#8a2a2a' },
    },
    varn: {
      classId: 'fighter', element: 'dark', level: 4, tags: ['fierce'], name: 'Varn', boss: true,
      base: S(26, 9, 0, 5, 5, 2, 5, 1), growth: G(80, 50, 0, 30, 30, 10, 25, 5),
      equipment: { weapon: 'steel_axe' },
      look: { face: 'broad', skin: SKIN.ruddy, hair: '#1c1414', hairStyle: 'wild', beard: 'full', scar: true, headgear: 'horned', outfit: '#3a2a22', outfitStyle: 'fur', accent: '#8a2a2a', eyes: '#3a2a1a' },
    },

    /* ----- Raid-bossar (2x2 rutor) ----- */
    ignis: {
      classId: 'dragon', element: 'fire', level: 30, tags: ['fierce', 'proud'], name: 'Ignis', boss: true, size: 2, art: 'boss_ignis_dragon',
      signature: 'inner_glow',
      base: S(80, 20, 22, 18, 12, 8, 18, 14), growth: G(0, 0, 0, 0, 0, 0, 0, 0),
      equipment: { weapon: 'dragon_breath' },
      look: { face: 'broad', skin: '#b8402a', hair: '#3a1a12', hairStyle: 'bald', headgear: 'horned', outfit: '#7a2a1a', outfitStyle: 'fur', accent: '#f0a030', eyes: '#ffd040' },
    },
  };

  /* ---------- Kontroll vid uppstart ---------- */
  (function validateEnemies() {
    const { CLASSES, ITEMS, SKILLS, ELEMENTS } = FOE.data;
    for (const [id, e] of Object.entries(ENEMIES)) {
      const cls = CLASSES[e.classId];
      if (!cls) throw new Error(`Fiende ${id}: okänd klass ${e.classId}`);
      if (!ELEMENTS.includes(e.element)) throw new Error(`Fiende ${id}: okänt element`);
      for (const itemId of Object.values(e.equipment)) if (!ITEMS[itemId]) throw new Error(`Fiende ${id}: okänt föremål ${itemId}`);
      if (!cls.weapons.includes(ITEMS[e.equipment.weapon].type)) throw new Error(`Fiende ${id}: klassen kan inte bära ${e.equipment.weapon}`);
      if (e.signature && !SKILLS[e.signature]) throw new Error(`Fiende ${id}: okänd skill ${e.signature}`);
      if (e.size && ![1, 2].includes(e.size)) throw new Error(`Fiende ${id}: storlek måste vara 1 eller 2`);
    }
  })();

  FOE.data.ENEMIES = ENEMIES;
})(window.FOE = window.FOE || {});
