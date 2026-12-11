/**
 * data/roster.js – De 30 rekryterbara hjältarna: GDD:ns 25 (GDD 6.2, designbeslut
 * §2.1) plus Cassian, Orion, Ragnar, Sylphie och Thorin (designbeslut §2.1, tillägg).
 *
 * Namn och epitet översätts aldrig (designbeslut rad 10). Bakgrundstexter
 * ligger i locales/data.*.js → characters.<id>.bio.
 *
 *   classId   startklass. Rosterns klass i GDD är karaktärens identitet; lärlingar
 *             börjar i motsvarande Tier 1-klass och veteraner direkt i Tier 2
 *             (designbeslut §1 rad 5). Aldric börjar som Riddare och kan bli Paladin.
 *   level     nivå när karaktären ansluter (Tier 2 = 21–40)
 *   base      stats vid anslutning (HP, STR, MAG, SKL, SPD, LCK, DEF, RES)
 *   growth    tillväxt i % per level up. Veteraner har lägre tillväxt.
 *   recruit   start | story | tavern | side | secret
 *   rarity    bronze | silver | gold (pris i tavernan, tillägget §3)
 *   ranks     vapenrank vid start
 *   look      parametrar för det målade porträttet (portraits.js): face = strong | broad | soft | young
 */
(function (FOE) {
  'use strict';

  const { S } = FOE.data;
  const G = S; // samma ordning för tillväxt

  const SKIN = {
    fair: '#f5d3b3', light: '#f2c29b', tan: '#d9a066', brown: '#a86a3c', dark: '#7a4a2a', ruddy: '#e8a080', pale: '#e9dcd6',
  };

  /** Tavernans pris per sällsynthet (konceptbild 10: 150 G för brons). */
  const RECRUIT_PRICE = Object.freeze({ bronze: 150, silver: 400, gold: 900 });

  const C = (def) => def;

  const ROSTER = [
    C({ id: 'aldric', name: 'Aldric', epithet: 'The Rusty Knight', classId: 'cavalier', element: 'light', tags: ['noble', 'clumsy'],
      recruit: 'start', rarity: null, level: 1, partner: 'aurelia',
      base: S(22, 7, 0, 6, 6, 4, 8, 2), growth: G(85, 50, 5, 40, 35, 40, 45, 20),
      signature: 'last_defense', startSkills: ['iron_skin'], ranks: { sword: 'D', lance: 'E' },
      equipment: { weapon: 'rusty_sword', shield: 'kite_shield' }, consumables: ['potion'],
      look: { face: 'strong', rusty: true, skin: SKIN.light, hair: '#6b4423', hairStyle: 'short', beard: 'short', outfit: '#9aa4ad', outfitStyle: 'plate', accent: '#3f6b35', eyes: '#3b5dc9' } }),

    C({ id: 'rowan', name: 'Rowan', epithet: 'The Wind Whisperer', classId: 'archer', element: 'wind', tags: ['calm', 'observant'],
      recruit: 'story', rarity: null, level: 1,
      base: S(18, 5, 0, 8, 7, 5, 3, 2), growth: G(65, 45, 5, 60, 55, 40, 20, 25),
      signature: 'falcon_eye', startSkills: ['fleet_foot'], ranks: { bow: 'D' },
      equipment: { weapon: 'yew_bow' }, consumables: ['potion'],
      look: { face: 'young', skin: SKIN.fair, hair: '#d9b55a', hairStyle: 'long', ears: 'elf', outfit: '#3e6b3a', outfitStyle: 'leather', accent: '#8a5a2b', eyes: '#2f7a4a' } }),

    C({ id: 'elowen', name: 'Elowen', epithet: 'The Starsinger', classId: 'cleric', element: 'light', tags: ['kind', 'naive'],
      recruit: 'story', rarity: null, level: 1, partner: 'malakor', musician: true,
      base: S(16, 0, 5, 4, 6, 7, 1, 7), growth: G(55, 10, 55, 40, 50, 60, 15, 55),
      signature: 'gentle_breeze', startSkills: ['life_force'], ranks: { staff: 'D' },
      equipment: { weapon: 'heal_staff', shield: 'apprentice_focus' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.fair, hair: '#e8c76a', hairStyle: 'long', headgear: 'circlet', outfit: '#ece4d2', outfitStyle: 'robe', accent: '#d9a73a', eyes: '#41a6f6' } }),

    C({ id: 'thrainor', name: 'Thrainor', epithet: "The Smith's Wrath", classId: 'berserker', element: 'fire', tags: ['grumpy', 'loyal'],
      recruit: 'story', rarity: null, level: 21,
      base: S(44, 19, 0, 13, 14, 6, 11, 3), growth: G(70, 50, 0, 30, 30, 20, 30, 10),
      signature: 'smoldering_rage', ranks: { axe: 'B' },
      equipment: { weapon: 'steel_axe' }, consumables: ['potion'],
      look: { face: 'broad', skin: SKIN.ruddy, hair: '#a8452a', hairStyle: 'wild', beard: 'braided', outfit: '#6b4a2e', outfitStyle: 'fur', accent: '#c0592b', eyes: '#3a2a1a' } }),

    C({ id: 'isolde', name: 'Isolde', epithet: 'The Dusk Rider', classId: 'pegasus_knight', element: 'water', tags: ['proud', 'noble'],
      recruit: 'story', rarity: null, level: 4,
      base: S(19, 6, 2, 8, 11, 7, 5, 9), growth: G(55, 40, 15, 50, 60, 45, 20, 45),
      signature: 'air_supremacy', ranks: { lance: 'D' },
      equipment: { weapon: 'iron_lance' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.fair, hair: '#ece4d0', hairStyle: 'ponytail', headgear: 'headband', outfit: '#4b6fa8', outfitStyle: 'plate', accent: '#e8e8f0', eyes: '#3b5dc9' } }),

    C({ id: 'pip', name: 'Pip', epithet: 'The Dice Thief', classId: 'thief', element: 'wind', tags: ['greedy', 'funny'],
      recruit: 'tavern', rarity: 'bronze', level: 3,
      base: S(18, 4, 0, 8, 12, 10, 3, 2), growth: G(55, 35, 5, 50, 70, 75, 20, 20),
      signature: 'dice_thief', ranks: { sword: 'D' },
      equipment: { weapon: 'iron_sword' }, consumables: ['potion'],
      look: { face: 'young', skin: SKIN.light, hair: '#c06a2a', hairStyle: 'spiky', headgear: 'bandana', freckles: true, outfit: '#4a3a2a', outfitStyle: 'leather', accent: '#8a2a2a', eyes: '#2f7a4a' } }),

    C({ id: 'morwen', name: 'Morwen', epithet: 'The Ash Witch', classId: 'shaman', element: 'dark', tags: ['mysterious', 'sarcastic'],
      recruit: 'side', rarity: null, level: 8,
      base: S(22, 0, 10, 8, 7, 4, 4, 9), growth: G(55, 5, 60, 45, 40, 25, 20, 45),
      signature: 'pyromania', ranks: { dark: 'C' },
      equipment: { weapon: 'shadow_tome', shield: 'apprentice_focus' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.pale, hair: '#b8b8c8', hairStyle: 'long', headgear: 'witchHat', outfit: '#4a2d5a', outfitStyle: 'robe', accent: '#2e2238', eyes: '#b13e53' } }),

    C({ id: 'garrick', name: 'Garrick', epithet: 'The Iron Wall', classId: 'general', element: 'earth', tags: ['stoic', 'protective'],
      recruit: 'tavern', rarity: 'gold', level: 23,
      base: S(46, 17, 0, 11, 6, 6, 22, 6), growth: G(70, 40, 0, 30, 15, 25, 45, 15),
      signature: 'unshakable', ranks: { lance: 'B', axe: 'C' },
      equipment: { weapon: 'steel_lance', shield: 'steel_shield' }, consumables: ['potion'],
      look: { face: 'strong', skin: SKIN.tan, hair: '#8a8a8a', hairStyle: 'short', beard: 'full', scar: true, headgear: 'helmet', outfit: '#5a6270', outfitStyle: 'plate', accent: '#7a5a2a', eyes: '#3a2a1a' } }),

    C({ id: 'brynja', name: 'Brynja', epithet: 'The Shieldmaiden', classId: 'soldier', element: 'earth', tags: ['fierce', 'loyal'],
      recruit: 'tavern', rarity: 'silver', level: 5,
      base: S(23, 8, 0, 7, 8, 5, 6, 2), growth: G(80, 55, 5, 45, 45, 35, 30, 15),
      signature: 'shield_breaker', ranks: { lance: 'D' },
      equipment: { weapon: 'iron_lance', shield: 'wooden_shield' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.fair, hair: '#e0c070', hairStyle: 'braids', headgear: 'horned', outfit: '#7a5a3a', outfitStyle: 'fur', accent: '#9aa4ad', eyes: '#41a6f6' } }),

    C({ id: 'faelar', name: 'Faelar', epithet: 'The Stormweaver', classId: 'mage', element: 'wind', tags: ['arrogant', 'smart'],
      recruit: 'tavern', rarity: 'silver', level: 6,
      base: S(20, 0, 9, 7, 8, 3, 3, 7), growth: G(50, 5, 65, 45, 50, 25, 15, 40),
      signature: 'elemental_precision', ranks: { anima: 'C' },
      equipment: { weapon: 'wind_tome' }, consumables: ['potion'],
      look: { face: 'young', skin: SKIN.fair, hair: '#c8d8e8', hairStyle: 'long', ears: 'elf', headgear: 'circlet', outfit: '#2f6f7a', outfitStyle: 'robe', accent: '#e0e0e0', eyes: '#73eff7' } }),

    C({ id: 'zara', name: 'Zara', epithet: 'The Desert Rose', classId: 'swordmaster', element: 'fire', tags: ['fierce', 'proud'],
      recruit: 'side', rarity: null, level: 22,
      base: S(38, 15, 0, 20, 22, 10, 10, 6), growth: G(55, 35, 5, 45, 50, 30, 20, 20),
      signature: 'duelist', ranks: { sword: 'A' },
      equipment: { weapon: 'killing_edge' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.dark, hair: '#1c1414', hairStyle: 'ponytail', headgear: 'headband', outfit: '#8a2a2a', outfitStyle: 'leather', accent: '#e0b040', eyes: '#c08a2a' } }),

    C({ id: 'vespera', name: 'Vespera', epithet: 'Nightwing', classId: 'wyvern_rider', element: 'dark', tags: ['mysterious', 'stoic'],
      recruit: 'story', rarity: null, level: 9,
      base: S(28, 11, 0, 8, 8, 4, 11, 2), growth: G(75, 50, 0, 40, 35, 25, 40, 10),
      signature: 'shadow_dive', ranks: { lance: 'C' },
      equipment: { weapon: 'steel_lance' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.pale, hair: '#141420', hairStyle: 'bob', headgear: 'hood', outfit: '#2a2a3a', outfitStyle: 'leather', accent: '#6a3a8a', eyes: '#9a6ad0' } }),

    C({ id: 'durnik', name: 'Durnik', epithet: 'The Runesmith', classId: 'warsmith', element: 'fire', tags: ['greedy', 'grumpy'],
      recruit: 'tavern', rarity: 'gold', level: 22,
      base: S(42, 18, 0, 14, 10, 8, 15, 5), growth: G(65, 45, 0, 35, 20, 30, 35, 10),
      signature: 'masterwork', ranks: { axe: 'B', sword: 'D' },
      equipment: { weapon: 'steel_axe' }, consumables: ['potion'],
      look: { face: 'broad', skin: SKIN.ruddy, hair: '#6b4423', hairStyle: 'bald', beard: 'full', outfit: '#5a3a22', outfitStyle: 'leather', accent: '#e0802a', eyes: '#3a2a1a' } }),

    C({ id: 'lyra', name: 'Lyra', epithet: 'The Mossbearer', classId: 'ranger', element: 'earth', tags: ['calm', 'kind'],
      recruit: 'tavern', rarity: 'bronze', level: 4, musician: true,
      base: S(19, 6, 0, 9, 9, 6, 4, 4), growth: G(60, 40, 10, 55, 50, 50, 20, 35),
      signature: 'child_of_the_forest', ranks: { bow: 'D' },
      equipment: { weapon: 'iron_bow' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.tan, hair: '#6a7a3a', hairStyle: 'long', headgear: 'hood', outfit: '#4a6a32', outfitStyle: 'cloak', accent: '#8a6a3a', eyes: '#2f7a4a' } }),

    C({ id: 'caelum', name: 'Caelum', epithet: 'The Lightning Rod', classId: 'thunder_mage', element: 'wind', tags: ['energetic', 'clumsy'],
      recruit: 'tavern', rarity: 'bronze', level: 2,
      base: S(17, 0, 7, 5, 9, 4, 2, 4), growth: G(50, 5, 65, 40, 60, 35, 10, 30),
      signature: 'overcharge', ranks: { anima: 'D' },
      equipment: { weapon: 'thunder_tome' }, consumables: ['potion'],
      look: { face: 'young', skin: SKIN.light, hair: '#f0e060', hairStyle: 'spiky', outfit: '#3a5aa8', outfitStyle: 'robe', accent: '#f0e060', eyes: '#73eff7' } }),

    C({ id: 'soren', name: 'Soren', epithet: 'Shadowstep', classId: 'assassin', element: 'dark', tags: ['calm', 'sarcastic'],
      recruit: 'side', rarity: null, level: 24,
      base: S(36, 15, 0, 21, 23, 9, 10, 7), growth: G(50, 35, 5, 45, 50, 30, 15, 20),
      signature: 'ambush', ranks: { sword: 'A', bow: 'D' },
      equipment: { weapon: 'steel_sword' }, consumables: ['potion'],
      look: { face: 'strong', skin: SKIN.light, hair: '#3a3a44', hairStyle: 'short', headgear: 'hood', outfit: '#22222a', outfitStyle: 'leather', accent: '#6a6a7a', eyes: '#94b0c2' } }),

    C({ id: 'aurelia', name: 'Aurelia', epithet: 'The Sunblade', classId: 'holy_knight', element: 'light', tags: ['noble', 'energetic'],
      recruit: 'story', rarity: null, level: 21, partner: 'aldric',
      base: S(38, 15, 6, 13, 13, 9, 13, 9), growth: G(60, 40, 20, 40, 40, 40, 35, 30),
      signature: 'sibling_rivalry', ranks: { sword: 'B', lance: 'C', light: 'D' },
      equipment: { weapon: 'steel_sword', shield: 'kite_shield' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.light, hair: '#7a4a26', hairStyle: 'ponytail', headgear: 'circlet', outfit: '#e6dcc0', outfitStyle: 'plate', accent: '#d9a73a', eyes: '#3b5dc9' } }),

    C({ id: 'kaelen', name: 'Kaelen', epithet: 'The Frost Spear', classId: 'lance_knight', element: 'water', tags: ['stoic', 'kind'],
      recruit: 'tavern', rarity: 'gold', level: 21,
      base: S(40, 15, 0, 13, 12, 7, 15, 9), growth: G(65, 40, 5, 35, 30, 30, 35, 25),
      signature: 'cool_composure', ranks: { lance: 'B', sword: 'D' },
      equipment: { weapon: 'steel_lance' }, consumables: ['potion'],
      look: { face: 'strong', skin: SKIN.tan, hair: '#cfe0ea', hairStyle: 'short', outfit: '#7fa6c0', outfitStyle: 'plate', accent: '#f0f4f8', eyes: '#73eff7' } }),

    C({ id: 'mirella', name: 'Mirella', epithet: 'The Bog Witch', classId: 'druid', element: 'water', tags: ['funny', 'mysterious'],
      recruit: 'side', rarity: null, level: 22,
      base: S(33, 0, 16, 12, 11, 9, 8, 15), growth: G(55, 5, 50, 35, 30, 40, 15, 40),
      signature: 'miracle_brew', ranks: { anima: 'C', dark: 'D', staff: 'B' },
      equipment: { weapon: 'mend_staff', shield: 'crystal_focus' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.tan, hair: '#4a7a4a', hairStyle: 'wild', headgear: 'witchHat', outfit: '#3a5a3a', outfitStyle: 'robe', accent: '#a0c050', eyes: '#c0e060' } }),

    C({ id: 'malakor', name: 'Malakor', epithet: 'The Repentant', classId: 'necromancer', element: 'dark', tags: ['grumpy', 'smart'],
      recruit: 'side', rarity: null, level: 25, partner: 'elowen',
      base: S(36, 0, 19, 13, 10, 5, 10, 15), growth: G(55, 5, 50, 30, 25, 15, 25, 35),
      signature: 'life_drain', ranks: { dark: 'A', anima: 'C' },
      equipment: { weapon: 'umbra', shield: 'crystal_focus' }, consumables: ['potion'],
      look: { face: 'strong', skin: SKIN.pale, hair: '#2a2a2a', hairStyle: 'short', beard: 'stubble', outfit: '#1e1a24', outfitStyle: 'robe', accent: '#a83232', eyes: '#b13e53' } }),

    C({ id: 'talia', name: 'Talia', epithet: 'The Coinflinger', classId: 'bard', element: 'wind', tags: ['greedy', 'energetic'],
      recruit: 'tavern', rarity: 'silver', level: 5, musician: true,
      base: S(19, 5, 3, 7, 10, 10, 3, 6), growth: G(55, 30, 25, 45, 55, 70, 15, 35),
      signature: 'gold_sense', ranks: { staff: 'D', sword: 'E' },
      equipment: { weapon: 'iron_sword' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.light, hair: '#9a3a2a', hairStyle: 'bob', headgear: 'cap', freckles: true, outfit: '#b0582a', outfitStyle: 'leather', accent: '#e0b040', eyes: '#2f7a4a' } }),

    C({ id: 'bram', name: 'Bram', epithet: 'The Barrel Roller', classId: 'berserker', element: 'water', tags: ['funny', 'naive'],
      recruit: 'tavern', rarity: 'silver', level: 21,
      base: S(46, 18, 0, 10, 10, 7, 12, 2), growth: G(80, 50, 0, 25, 25, 40, 30, 10),
      signature: 'barrel_shield', ranks: { axe: 'B' },
      equipment: { weapon: 'iron_axe' }, consumables: ['potion'],
      look: { face: 'broad', skin: SKIN.ruddy, hair: '#7a4a2a', hairStyle: 'short', beard: 'full', outfit: '#8a6a4a', outfitStyle: 'leather', accent: '#5a3a22', eyes: '#3a2a1a' } }),

    C({ id: 'seraphina', name: 'Seraphina', epithet: 'The Phoenix Feather', classId: 'fire_mage', element: 'fire', tags: ['proud', 'kind'],
      recruit: 'tavern', rarity: 'silver', level: 7,
      base: S(21, 0, 10, 8, 8, 6, 3, 8), growth: G(55, 5, 60, 45, 40, 40, 15, 45),
      signature: 'inner_glow', ranks: { anima: 'C' },
      equipment: { weapon: 'fire_tome' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.fair, hair: '#e0602a', hairStyle: 'long', headgear: 'circlet', outfit: '#a83228', outfitStyle: 'robe', accent: '#f0c040', eyes: '#c08a2a' } }),

    C({ id: 'orin', name: 'Orin', epithet: 'Stoneheart', classId: 'great_knight', element: 'earth', tags: ['stoic', 'loyal'],
      recruit: 'tavern', rarity: 'gold', level: 22,
      base: S(44, 17, 0, 13, 9, 6, 18, 6), growth: G(70, 40, 0, 30, 20, 25, 40, 15),
      signature: 'breakthrough', ranks: { lance: 'B', axe: 'C', sword: 'D' },
      equipment: { weapon: 'steel_lance' }, consumables: ['potion'],
      look: { face: 'strong', skin: SKIN.dark, hair: '#1c1414', hairStyle: 'short', beard: 'stubble', headgear: 'helmet', outfit: '#6a5a3a', outfitStyle: 'plate', accent: '#a08050', eyes: '#3a2a1a' } }),

    C({ id: 'nyx', name: 'Nyx', epithet: 'Starfall', classId: 'dark_pegasus', element: 'dark', tags: ['mysterious', 'energetic'],
      recruit: 'secret', rarity: null, level: 24,
      base: S(34, 13, 12, 16, 20, 14, 9, 15), growth: G(55, 30, 35, 40, 45, 50, 15, 40),
      signature: 'fates_favor', ranks: { lance: 'B', dark: 'C' },
      equipment: { weapon: 'steel_lance' }, consumables: ['potion'],
      look: { face: 'soft', skin: SKIN.fair, hair: '#3a2a5a', hairStyle: 'long', headgear: 'circlet', outfit: '#1e2a4a', outfitStyle: 'cloak', accent: '#e0e0ff', eyes: '#c0a0ff' } }),

    /* ----- Tillägg utöver GDD:ns 25 (gjorda efter bilderna i assets/heroes/) ----- */
    C({ id: 'cassian', name: 'Cassian', epithet: 'The Silver Oath', classId: 'paladin', element: 'light', tags: ['noble', 'loyal'],
      recruit: 'tavern', rarity: 'gold', level: 21,
      base: S(40, 15, 2, 13, 12, 9, 14, 8), growth: G(65, 40, 10, 40, 35, 40, 35, 25),
      signature: 'silver_oath', ranks: { sword: 'B', lance: 'C' },
      equipment: { weapon: 'steel_sword', shield: 'kite_shield' }, consumables: ['potion'],
      look: { face: 'strong', skin: SKIN.light, hair: '#5a3a22', hairStyle: 'short', outfit: '#9aa4ad', outfitStyle: 'plate', accent: '#2f4f9a', eyes: '#3b5dc9' } }),

    C({ id: 'orion', name: 'Orion', epithet: 'The Frostarrow', classId: 'sniper', element: 'water', tags: ['calm', 'proud'],
      recruit: 'tavern', rarity: 'silver', level: 21,
      base: S(34, 14, 2, 19, 15, 8, 9, 8), growth: G(55, 40, 10, 55, 45, 35, 20, 25),
      signature: 'frozen_focus', ranks: { bow: 'B' },
      equipment: { weapon: 'steel_bow' }, consumables: ['potion'],
      look: { face: 'young', skin: SKIN.fair, hair: '#b8c4d0', hairStyle: 'short', ears: 'elf', outfit: '#2f5a5a', outfitStyle: 'cloak', accent: '#73eff7', eyes: '#73eff7' } }),

    C({ id: 'ragnar', name: 'Ragnar', epithet: 'The Emberborn', classId: 'fighter', element: 'fire', tags: ['energetic', 'fierce'],
      recruit: 'tavern', rarity: 'bronze', level: 5,
      base: S(24, 9, 0, 6, 7, 4, 5, 1), growth: G(85, 55, 0, 40, 40, 30, 30, 10),
      signature: 'raiders_rush', ranks: { axe: 'D' },
      equipment: { weapon: 'iron_axe' }, consumables: ['potion'],
      look: { face: 'strong', skin: SKIN.light, hair: '#6a5a3a', hairStyle: 'wild', beard: 'short', outfit: '#5a4a3a', outfitStyle: 'fur', accent: '#9aa4ad', eyes: '#3b5dc9' } }),

    C({ id: 'sylphie', name: 'Sylphie', epithet: 'The Leafdancer', classId: 'archer', element: 'wind', tags: ['energetic', 'kind'],
      recruit: 'tavern', rarity: 'bronze', level: 3,
      base: S(17, 5, 0, 8, 9, 7, 3, 3), growth: G(55, 40, 10, 55, 60, 55, 15, 30),
      signature: 'leaf_dance', ranks: { bow: 'D' },
      equipment: { weapon: 'iron_bow' }, consumables: ['potion'],
      look: { face: 'young', skin: SKIN.fair, hair: '#c0602a', hairStyle: 'long', ears: 'elf', headgear: 'hood', outfit: '#3e6b3a', outfitStyle: 'cloak', accent: '#8a5a2b', eyes: '#2f7a4a' } }),

    C({ id: 'thorin', name: 'Thorin', epithet: 'The Anvil Guard', classId: 'general', element: 'earth', tags: ['grumpy', 'protective'],
      recruit: 'tavern', rarity: 'silver', level: 21,
      base: S(44, 16, 0, 11, 6, 6, 20, 4), growth: G(75, 45, 0, 30, 15, 25, 40, 10),
      signature: 'mountain_blood', ranks: { axe: 'B', lance: 'D' },
      equipment: { weapon: 'steel_axe' }, consumables: ['potion'],
      look: { face: 'broad', skin: SKIN.ruddy, hair: '#a8452a', hairStyle: 'short', beard: 'braided', headgear: 'horned', outfit: '#5a6270', outfitStyle: 'plate', accent: '#6b4a2e', eyes: '#3a2a1a' } }),
  ];

  const ROSTER_BY_ID = Object.fromEntries(ROSTER.map((c) => [c.id, c]));
  /** Spelet börjar med bara Aldric. Rowan och Elowen ansluter i prologen (designbeslut fråga 16). */
  const STARTING_PARTY = Object.freeze(['aldric']);
  const MAX_ACTIVE_PARTY = 6;

  /* ---------- Kontroll vid uppstart: håll datan konsekvent ---------- */
  (function validateRoster() {
    const { CLASSES, ITEMS, SKILLS, ELEMENTS, RANKS, LEVELS } = FOE.data;
    const fail = (c, msg) => { throw new Error(`Roster ${c.id}: ${msg}`); };
    for (const c of ROSTER) {
      const cls = CLASSES[c.classId];
      if (!cls) fail(c, `okänd klass ${c.classId}`);
      if (!ELEMENTS.includes(c.element)) fail(c, `okänt element ${c.element}`);
      if (!SKILLS[c.signature]?.signature) fail(c, `signatur-skill ${c.signature} saknas`);
      for (const s of c.startSkills || []) if (!SKILLS[s] || SKILLS[s].signature) fail(c, `ogiltig startskill ${s}`);
      if (cls.tier === 1 && (c.level < 1 || c.level > LEVELS.TIER1_MAX_LEVEL)) fail(c, 'Tier 1-nivå utanför 1–20');
      if (cls.tier === 2 && (c.level <= LEVELS.TIER1_MAX_LEVEL || c.level > LEVELS.MAX_LEVEL)) fail(c, 'Tier 2-nivå utanför 21–40');
      for (const [type, rank] of Object.entries(c.ranks)) {
        if (!cls.weapons.includes(type)) fail(c, `klassen kan inte använda ${type}`);
        if (!RANKS.includes(rank)) fail(c, `okänd rank ${rank}`);
      }
      for (const id of [...Object.values(c.equipment), ...c.consumables]) if (!ITEMS[id]) fail(c, `okänt föremål ${id}`);
      if (c.partner && !ROSTER_BY_ID[c.partner]) fail(c, `okänd partner ${c.partner}`);
    }
  })();

  Object.assign(FOE.data, { ROSTER, ROSTER_BY_ID, STARTING_PARTY, MAX_ACTIVE_PARTY, RECRUIT_PRICE, SKIN });
})(window.FOE = window.FOE || {});
