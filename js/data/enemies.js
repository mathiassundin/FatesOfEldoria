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
 *   variants   antal bilder av strids-spriten, huvudbilden medräknad (standard 1). Bild n
 *              heter enemies/<id>_<n>_sprite.png. Fiender av samma sort turas om i striden,
 *              så original och variant står sida vid sida; saknas filen visas huvudbilden
 *              (bu.art i js/battle.js, js/assetLoader.js). Har mallen portrait: true
 *              hör ett porträtt till varje variant: enemies/<id>_<n>_portrait.png
 *   variantLooks  pixelfigurens utseende per bildvariant, { 2: { skin, hair … } }: läggs
 *              över look när variantens bild saknas, så reservfiguren är samma person
 *              som på bilden (js/battleRenderer.js portraitDef)
 *   abilities  monstrens och bossarnas förmågor (steg 8, js/battle.js):
 *                regen { pct }        läker pct % av max-HP i början av sin fas, tills den
 *                                     träffas av eld eller magi
 *                weak [element]       tar 50 % mer skada av anfall med elementet
 *                doubleStrike         slår alltid två gånger (även i motattacken)
 *                runeShield { def }   +def mot fysiska anfall tills den träffas av magi
 *                summon { every, tpl, count, levelDrop }  kallar fram hjälp var every:e tur
 *                splash { pct }       fiender bredvid målet tar pct % av skadan
 *                breath { length, pct }  eldandedräkt: fiender i linje bakom målet tar pct %
 *                flies                flyger över all terräng (men är inte en flygande
 *                                     enhet för bågarna)
 *              Gift sitter på vapnet (poison i data/items.js).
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
      variantLooks: { 2: { face: 'soft', skin: SKIN.brown, hair: '#1a1410', hairStyle: 'wild', beard: null } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // bandit_2_sprite: samma kläder och yxa, en annan person (designbeslut 3.18)
    },
    sellsword: {
      classId: 'soldier', element: 'earth', level: 1, tags: ['stoic'],
      base: S(17, 6, 0, 3, 2, 1, 3, 0), growth: G(70, 45, 0, 35, 30, 15, 30, 10),
      equipment: { weapon: 'iron_lance' },
      look: { face: 'strong', skin: SKIN.light, hair: '#5a4030', hairStyle: 'short', headgear: 'helmet', outfit: '#7a6a58', outfitStyle: 'plate', accent: '#5a3a2a', eyes: '#3a2a1a' },
      variantLooks: { 2: { face: 'soft', skin: SKIN.tan, hair: '#9a9894', hairStyle: 'braids' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // sellsword_2_sprite
    },
    poacher: {
      classId: 'archer', element: 'wind', level: 1, tags: ['sarcastic'],
      base: S(15, 4, 0, 4, 4, 1, 1, 0), growth: G(60, 40, 0, 45, 40, 20, 15, 10),
      equipment: { weapon: 'iron_bow' },
      look: { face: 'young', skin: SKIN.light, hair: '#6a4a2a', hairStyle: 'short', headgear: 'hood', outfit: '#4a5a32', outfitStyle: 'leather', accent: '#3a2a1a', eyes: '#2f5a3a' },
      variantLooks: { 2: { skin: SKIN.brown, hair: '#2a1a12', hairStyle: 'long', freckles: true, eyes: '#3a2a1a' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // poacher_2_sprite
    },
    cutpurse: {
      classId: 'thief', element: 'wind', level: 1, tags: ['greedy'],
      base: S(14, 3, 0, 3, 7, 4, 1, 0), growth: G(55, 30, 0, 40, 60, 40, 15, 10),
      equipment: { weapon: 'rusty_sword' },
      look: { face: 'young', skin: SKIN.fair, hair: '#2a2030', hairStyle: 'spiky', headgear: 'bandana', outfit: '#3a3040', outfitStyle: 'leather', accent: '#6a2a4a', eyes: '#4a3a5a' },
      variantLooks: { 2: { skin: SKIN.dark, hair: '#141014', hairStyle: 'short', eyes: '#3a2a1a' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // cutpurse_2_sprite
    },
    bandit_rider: {
      classId: 'cavalier', element: 'wind', level: 2, tags: ['fierce'],
      base: S(20, 7, 0, 5, 7, 2, 5, 1), growth: G(70, 45, 0, 35, 40, 15, 25, 10),
      equipment: { weapon: 'iron_lance' },
      look: { face: 'strong', skin: SKIN.tan, hair: '#3a2a1a', hairStyle: 'short', headgear: 'bandana', outfit: '#5a4030', outfitStyle: 'leather', accent: '#3a2a1a', eyes: '#3a2a1a' },
      variantLooks: { 2: { face: 'broad', skin: SKIN.brown, hair: '#4a4a4c', hairStyle: 'braids', beard: 'full' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // bandit_rider_2_sprite
    },
    hedge_mage: {
      classId: 'mage', element: 'fire', level: 2, tags: ['arrogant'],
      base: S(15, 0, 5, 4, 3, 1, 1, 3), growth: G(50, 0, 50, 40, 35, 20, 10, 30),
      equipment: { weapon: 'fire_tome' },
      look: { face: 'soft', skin: SKIN.pale, hair: '#2a1a12', hairStyle: 'long', headgear: 'hood', outfit: '#5a2a2a', outfitStyle: 'robe', accent: '#c0592b', eyes: '#8a2a2a' },
      variantLooks: { 2: { face: 'young', skin: SKIN.brown, hair: '#141014', hairStyle: 'short', eyes: '#3a2a1a' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // hedge_mage_2_sprite
    },
    varn: {
      classId: 'fighter', element: 'dark', level: 4, tags: ['fierce'], name: 'Varn', boss: true,
      base: S(26, 9, 0, 5, 5, 2, 5, 1), growth: G(80, 50, 0, 30, 30, 10, 25, 5),
      equipment: { weapon: 'steel_axe' },
      look: { face: 'broad', skin: SKIN.ruddy, hair: '#1c1414', hairStyle: 'wild', beard: 'full', scar: true, headgear: 'horned', outfit: '#3a2a22', outfitStyle: 'fur', accent: '#8a2a2a', eyes: '#3a2a1a' },
    },

    /* ----- Dungeonernas monster (steg 8). Mallarna står på nivå 1 och växer med nivån ----- */
    cave_goblin: {
      classId: 'thief', element: 'earth', level: 1, tags: ['greedy'], variants: 2, // cave_goblin_2_sprite
      base: S(14, 4, 0, 4, 7, 3, 1, 0), growth: G(55, 35, 0, 40, 55, 30, 15, 10),
      equipment: { weapon: 'rusty_sword' },
      look: { face: 'young', skin: '#7a9a4a', hair: '#2a2a1a', hairStyle: 'bald', outfit: '#5a4a2a', outfitStyle: 'leather', accent: '#8a6a2a', eyes: '#e0c040' },
      variantLooks: { 2: { skin: '#5a6a4a', hair: '#e0e0d8', hairStyle: 'wild' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    troll: {
      classId: 'brute', element: 'earth', level: 1, tags: ['fierce'], variants: 2, // troll_2_sprite
      base: S(24, 7, 0, 2, 1, 0, 4, 0), growth: G(100, 50, 0, 25, 15, 5, 30, 5),
      equipment: { weapon: 'claws' },
      abilities: { regen: { pct: 10 } },
      look: { face: 'broad', skin: '#6a7a5a', hair: '#3a3a2a', hairStyle: 'wild', outfit: '#4a3a2a', outfitStyle: 'fur', accent: '#6a5a3a', eyes: '#c0a030' },
      variantLooks: { 2: { skin: '#7a8a96', hair: '#c8c8c0', hairStyle: 'braids' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    dire_wolf: {
      classId: 'beast', element: 'wind', level: 1, tags: ['fierce'], variants: 2, // dire_wolf_2_sprite
      base: S(17, 6, 0, 5, 8, 2, 2, 0), growth: G(65, 45, 0, 40, 55, 15, 15, 5),
      equipment: { weapon: 'claws' },
      look: { face: 'broad', skin: '#5a5048', hair: '#3a3028', hairStyle: 'wild', outfit: '#4a4038', outfitStyle: 'fur', accent: '#2a2018', eyes: '#e0b030' },
      variantLooks: { 2: { skin: '#5a4232', hair: '#8a8278', outfit: '#4a3a2c' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    fen_lurker: {
      classId: 'brute', element: 'water', level: 1, tags: ['mysterious'], variants: 2, // fen_lurker_2_sprite
      base: S(20, 7, 0, 4, 4, 1, 4, 2), growth: G(75, 50, 0, 35, 30, 10, 30, 15),
      equipment: { weapon: 'claws' },
      look: { face: 'broad', skin: '#4a6a5a', hair: '#2a3a2a', hairStyle: 'bald', outfit: '#3a4a3a', outfitStyle: 'leather', accent: '#5a7a4a', eyes: '#c0e060' },
      variantLooks: { 2: { skin: '#8a7040', hair: '#4a3a20', eyes: '#f08030' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    will_o_wisp: {
      classId: 'wisp', element: 'wind', level: 1, tags: ['mysterious'], variants: 2, // will_o_wisp_2_sprite
      base: S(12, 0, 6, 6, 9, 4, 0, 6), growth: G(40, 0, 55, 45, 55, 25, 5, 45),
      equipment: { weapon: 'wisp_light' },
      look: { face: 'soft', skin: '#c0f0e0', hair: '#80e0c0', hairStyle: 'bald', outfit: '#60c0a0', outfitStyle: 'robe', accent: '#e0fff0', eyes: '#ffffff' },
      variantLooks: { 2: { skin: '#e0d0f8', hair: '#a0e8c8', outfit: '#a090d0', accent: '#f0fff8' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    corrupted_treant: {
      classId: 'golem', element: 'earth', level: 1, tags: ['stoic'], variants: 2, // corrupted_treant_2_sprite
      base: S(28, 8, 0, 2, 1, 0, 6, 1), growth: G(110, 50, 0, 20, 10, 5, 40, 10),
      equipment: { weapon: 'claws' },
      abilities: { weak: ['fire'] },
      look: { face: 'broad', skin: '#5a4a32', hair: '#3a5a2a', hairStyle: 'wild', outfit: '#4a3a22', outfitStyle: 'fur', accent: '#6a8a3a', eyes: '#a0e040' },
      variantLooks: { 2: { skin: '#a8a49a', hair: '#7a7a70', outfit: '#5a5850', accent: '#e08030' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    frost_wolf: {
      classId: 'beast', element: 'water', level: 1, tags: ['fierce'], variants: 2, // frost_wolf_2_sprite
      base: S(18, 7, 0, 6, 9, 2, 3, 1), growth: G(70, 50, 0, 45, 60, 15, 20, 10),
      equipment: { weapon: 'claws' },
      abilities: { weak: ['fire'] },
      look: { face: 'broad', skin: '#d0dce8', hair: '#a0b0c0', hairStyle: 'wild', outfit: '#b0c0d0', outfitStyle: 'fur', accent: '#6080a0', eyes: '#60c0ff' },
      variantLooks: { 2: { skin: '#e4e8ee', hair: '#7a8a9e', outfit: '#8a9aae' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    stone_golem: {
      classId: 'golem', element: 'earth', level: 1, tags: ['stoic'], variants: 2, // stone_golem_2_sprite
      base: S(26, 9, 0, 2, 0, 0, 9, 0), growth: G(90, 50, 0, 25, 5, 0, 55, 5),
      equipment: { weapon: 'stone_fists' },
      look: { face: 'broad', skin: '#8a8478', hair: '#5a5448', hairStyle: 'bald', outfit: '#6a6458', outfitStyle: 'plate', accent: '#4ac0c0', eyes: '#60e0e0' },
      variantLooks: { 2: { skin: '#3e3c3c', hair: '#2a2828', outfit: '#4a4848' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    skeleton_warrior: {
      classId: 'myrmidon', element: 'dark', level: 1, tags: ['stoic'], variants: 2, // skeleton_warrior_2_sprite
      base: S(18, 7, 0, 5, 5, 0, 4, 1), growth: G(70, 50, 0, 40, 40, 0, 30, 10),
      equipment: { weapon: 'iron_sword' },
      look: { face: 'strong', skin: '#e0dcc8', hair: '#c0bca8', hairStyle: 'bald', outfit: '#5a5048', outfitStyle: 'plate', accent: '#3a3028', eyes: '#ff4030' },
      variantLooks: { 2: { skin: '#c8b490', hair: '#9a968c', hairStyle: 'braids' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    skeleton_archer: {
      classId: 'archer', element: 'dark', level: 1, tags: ['stoic'], variants: 2, // skeleton_archer_2_sprite
      base: S(15, 6, 0, 6, 5, 0, 2, 1), growth: G(60, 45, 0, 45, 40, 0, 20, 10),
      equipment: { weapon: 'iron_bow' },
      look: { face: 'strong', skin: '#e0dcc8', hair: '#c0bca8', hairStyle: 'bald', outfit: '#4a4038', outfitStyle: 'leather', accent: '#3a3028', eyes: '#ff4030' },
      variantLooks: { 2: { skin: '#d6d6ce', hair: '#1e1a18', hairStyle: 'long' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    cultist: {
      classId: 'cleric', element: 'dark', level: 1, tags: ['arrogant'],
      base: S(15, 0, 6, 4, 4, 1, 1, 5), growth: G(55, 0, 50, 35, 35, 15, 10, 40),
      equipment: { weapon: 'heal_staff' },
      look: { face: 'strong', skin: SKIN.pale, hair: '#1a1018', hairStyle: 'long', headgear: 'hood', outfit: '#3a1a2a', outfitStyle: 'robe', accent: '#8a2a4a', eyes: '#8a2a2a' },
      variantLooks: { 2: { face: 'soft', skin: SKIN.fair, hair: '#c8c8cc', hairStyle: 'long', eyes: '#5a6a7a' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // cultist_2_sprite
    },
    dark_mage: {
      classId: 'shaman', element: 'dark', level: 1, tags: ['arrogant'],
      base: S(15, 0, 7, 4, 4, 1, 1, 5), growth: G(55, 0, 55, 40, 35, 15, 10, 40),
      equipment: { weapon: 'shadow_tome' },
      look: { face: 'strong', skin: SKIN.pale, hair: '#1a1018', hairStyle: 'long', headgear: 'hood', outfit: '#2a1a3a', outfitStyle: 'robe', accent: '#6a3a9a', eyes: '#a040ff' },
      variantLooks: { 2: { skin: SKIN.tan, hair: '#3a3a40', hairStyle: 'braids' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // dark_mage_2_sprite
    },
    ash_imp: {
      classId: 'wisp', element: 'fire', level: 1, tags: ['mysterious'], variants: 2, // ash_imp_2_sprite
      base: S(14, 0, 6, 5, 8, 3, 1, 4), growth: G(50, 0, 50, 40, 50, 20, 10, 30),
      equipment: { weapon: 'fire_tome' },
      look: { face: 'young', skin: '#a04a2a', hair: '#2a1a12', hairStyle: 'spiky', headgear: 'horned', outfit: '#5a2a1a', outfitStyle: 'leather', accent: '#f08030', eyes: '#ffd040' },
      variantLooks: { 2: { skin: '#3a3434', hair: '#1a1414', accent: '#ff8030' } }, // pixelfiguren för bild 2 (saknas bilden)
    },
    wyvern_raider: {
      classId: 'wyvern_rider', element: 'wind', level: 1, tags: ['fierce'],
      base: S(22, 8, 0, 4, 5, 1, 7, 0), growth: G(80, 55, 0, 35, 35, 10, 40, 5),
      equipment: { weapon: 'steel_lance' },
      look: { face: 'strong', skin: SKIN.tan, hair: '#3a2a1a', hairStyle: 'short', headgear: 'helmet', outfit: '#5a3a2a', outfitStyle: 'plate', accent: '#8a2a2a', eyes: '#3a2a1a' },
      variantLooks: { 2: { face: 'broad', skin: SKIN.brown, hair: '#1a1410', beard: 'braided' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // wyvern_raider_2_sprite (öppen hjälm)
    },
    sand_raider: {
      classId: 'myrmidon', element: 'wind', level: 1, tags: ['greedy'],
      base: S(17, 6, 0, 6, 8, 2, 2, 0), growth: G(65, 45, 0, 45, 55, 20, 15, 10),
      equipment: { weapon: 'iron_sword' },
      look: { face: 'strong', skin: SKIN.tan, hair: '#2a1a12', hairStyle: 'short', headgear: 'bandana', outfit: '#c0a070', outfitStyle: 'leather', accent: '#8a4a2a', eyes: '#3a2a1a' },
      variantLooks: { 2: { face: 'soft', skin: SKIN.fair, hair: '#c0502a', hairStyle: 'braids', freckles: true, eyes: '#4a8a3a' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // sand_raider_2_sprite
    },
    deserter_knight: {
      classId: 'armor_knight', element: 'earth', level: 1, tags: ['stoic'],
      base: S(22, 7, 0, 3, 1, 1, 8, 0), growth: G(80, 45, 0, 30, 15, 10, 50, 5),
      equipment: { weapon: 'iron_lance' },
      look: { face: 'strong', skin: SKIN.light, hair: '#5a4030', hairStyle: 'short', beard: 'stubble', headgear: 'helmet', outfit: '#6a6a70', outfitStyle: 'plate', accent: '#5a2a2a', eyes: '#3a2a1a' },
      variantLooks: { 2: { skin: SKIN.dark, hair: '#e0ddd6', beard: 'full' } }, // pixelfiguren för bild 2 (saknas bilden)
      variants: 2, // deserter_knight_2_sprite (uppfällt visir)
    },

    /* ----- Dungeon-bossar (steg 8, designbeslut 3.11). Mallens nivå = bossens nivå i storyn ----- */
    troll_chieftain: {
      classId: 'brute', element: 'earth', level: 5, tags: ['fierce', 'proud'], name: 'Grukk', boss: true, art: 'boss_troll_chieftain',
      base: S(40, 9, 0, 6, 4, 2, 7, 1), growth: G(100, 50, 0, 30, 20, 10, 35, 10),
      equipment: { weapon: 'troll_club' },
      abilities: { regen: { pct: 20 } },
      look: { face: 'broad', skin: '#6a7a5a', hair: '#3a3a2a', hairStyle: 'wild', beard: 'full', headgear: 'horned', outfit: '#4a3a2a', outfitStyle: 'fur', accent: '#8a2a2a', eyes: '#e0a020' },
    },
    bog_hydra: {
      classId: 'beast', element: 'water', level: 10, tags: ['fierce'], name: 'Mirewyrm', boss: true, size: 2, art: 'boss_bog_hydra',
      base: S(62, 9, 0, 9, 6, 3, 9, 5), growth: G(110, 45, 0, 35, 25, 10, 35, 15),
      equipment: { weapon: 'venom_fangs' },
      abilities: { doubleStrike: true, weak: ['fire'] },
      look: { face: 'broad', skin: '#3a6a4a', hair: '#2a4a2a', hairStyle: 'bald', outfit: '#2a4a3a', outfitStyle: 'fur', accent: '#a0c040', eyes: '#e0f040' },
    },
    stone_colossus: {
      classId: 'golem', element: 'earth', level: 15, tags: ['stoic'], name: 'Hrimgard', boss: true, size: 2, art: 'boss_stone_colossus',
      base: S(72, 15, 0, 9, 2, 2, 13, 2), growth: G(110, 50, 0, 30, 5, 5, 45, 5),
      equipment: { weapon: 'stone_fists' },
      abilities: { runeShield: { def: 12 } },
      look: { face: 'broad', skin: '#8a8478', hair: '#5a5448', hairStyle: 'bald', outfit: '#6a6458', outfitStyle: 'plate', accent: '#4ac0e0', eyes: '#60e0ff' },
    },
    duskvault_lich: {
      classId: 'lich', element: 'dark', level: 21, tags: ['arrogant'], name: 'Morvath', boss: true, art: 'boss_duskvault_lich',
      base: S(48, 0, 17, 12, 9, 5, 8, 14), growth: G(80, 0, 55, 40, 30, 15, 25, 45),
      equipment: { weapon: 'grave_tome' },
      abilities: { summon: { every: 3, tpl: 'skeleton_warrior', count: 2, levelDrop: 2 } },
      look: { face: 'strong', skin: '#c8c4b0', hair: '#1a1018', hairStyle: 'bald', headgear: 'circlet', outfit: '#2a1a3a', outfitStyle: 'robe', accent: '#60f0a0', eyes: '#60f0a0' },
    },
    obsidian_sorcerer: {
      classId: 'lich', element: 'fire', level: 27, tags: ['arrogant', 'proud'], name: 'Vharos', boss: true, art: 'boss_obsidian_sorcerer',
      base: S(56, 0, 21, 14, 12, 6, 10, 16), growth: G(85, 0, 55, 40, 35, 15, 30, 45),
      equipment: { weapon: 'obsidian_hex' },
      abilities: { splash: { pct: 50 } },
      look: { face: 'strong', skin: SKIN.pale, hair: '#1a1018', hairStyle: 'long', headgear: 'hood', outfit: '#1a1018', outfitStyle: 'robe', accent: '#f06020', eyes: '#ff8020' },
    },

    /* ----- Raid-bossar (2x2 rutor) ----- */
    ignis: {
      classId: 'dragon', element: 'fire', level: 30, tags: ['fierce', 'proud'], name: 'Ignis', boss: true, size: 2, art: 'boss_ignis_dragon',
      signature: 'inner_glow',
      base: S(80, 20, 22, 18, 12, 8, 18, 14), growth: G(110, 40, 50, 40, 30, 15, 40, 35),
      abilities: { breath: { length: 3, pct: 50 }, flies: true },
      equipment: { weapon: 'dragon_breath' },
      look: { face: 'broad', skin: '#b8402a', hair: '#3a1a12', hairStyle: 'bald', headgear: 'horned', outfit: '#7a2a1a', outfitStyle: 'fur', accent: '#f0a030', eyes: '#ffd040' },
    },
  };

  /** Förmågorna som stridsmotorn känner till (abilities ovan). */
  const ABILITY_KEYS = Object.freeze(['regen', 'weak', 'doubleStrike', 'runeShield', 'summon', 'splash', 'breath', 'flies']);

  /* ---------- Kontroll vid uppstart ---------- */
  /** variantLooks: nycklar 2 … variants, värden med kända look-fält (används även av js/data/services.js). */
  const LOOK_KEYS = ['face', 'skin', 'hair', 'hairStyle', 'beard', 'headgear', 'outfit', 'outfitStyle', 'accent', 'eyes', 'ears', 'freckles', 'scar', 'mood', 'rusty'];
  function checkVariantLooks(where, e) {
    if (e.variantLooks == null) return;
    if (typeof e.variantLooks !== 'object') throw new Error(`${where}: variantLooks måste vara ett objekt`);
    for (const [n, look] of Object.entries(e.variantLooks)) {
      if (!(Number(n) >= 2 && Number(n) <= (e.variants || 1))) throw new Error(`${where}: variantLooks ${n} saknar bildvariant`);
      for (const k of Object.keys(look || {})) if (!LOOK_KEYS.includes(k)) throw new Error(`${where}: okänt look-fält ${k} i variantLooks ${n}`);
    }
  }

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
      if (e.variants != null && !(Number.isInteger(e.variants) && e.variants >= 1 && e.variants <= 9)) throw new Error(`Fiende ${id}: variants måste vara 1–9`);
      if (e.variants > 1 && e.boss) throw new Error(`Fiende ${id}: bossar har inga bildvarianter`);
      checkVariantLooks(`Fiende ${id}`, e);
      const ab = e.abilities || {};
      for (const k of Object.keys(ab)) if (!ABILITY_KEYS.includes(k)) throw new Error(`Fiende ${id}: okänd förmåga ${k}`);
      if (ab.summon && !ENEMIES[ab.summon.tpl]) throw new Error(`Fiende ${id}: okänd hjälp ${ab.summon.tpl}`);
      for (const el of ab.weak || []) if (!ELEMENTS.includes(el)) throw new Error(`Fiende ${id}: okänt element i weak`);
    }
  })();

  FOE.data.ENEMIES = ENEMIES;
  FOE.data.ABILITY_KEYS = ABILITY_KEYS;
  FOE.data.checkVariantLooks = checkVariantLooks;
})(window.FOE = window.FOE || {});
