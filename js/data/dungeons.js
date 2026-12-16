/**
 * data/dungeons.js – Dungeons och raiden (steg 8, GDD 7, tillägget §2, designbeslut 3.11).
 *
 * En dungeon är 3–5 våningar. Varje våning är en liten rumskarta (som en
 * miniatyr av världskartan): truppen går rum för rum från ingången till
 * trappan. Sista våningen slutar i bossens sal. Raiden (Ignis) är en enda strid.
 * Reglerna står i js/dungeon.js och skärmen i js/dungeonScreen.js.
 *
 *   floors    antal våningar (raid: 0, bara bosstriden)
 *   terrain   kartornas stil i rumsstriderna: cave | swamp | ruins | vault | ash
 *   biome     markbilden i striderna (data/terrain.js → BIOMES)
 *   indoor    inget väder i striderna (grottor och valv)
 *   enemies   fiendemallar i rummen (data/enemies.js). De första är vanligast
 *   boss      { tpl, level, ai, wake, guards: [mall …], scenes: { intro, victory } }
 *             level = bossens nivå i storyn. Efter huvudstoryn följer allt truppens
 *             snittnivå (GDD 7: AvgPartyLevel ± 1, bossen +2)
 *   finds     material som kan ligga i kistorna: { id: [min, max] }
 *   reward    första gången bossen faller: guld, en garanterad kista (chest), material
 *             och bossens skill (data/skills.js, unlock type 'boss'). Senare gånger:
 *             REPEAT_REWARD av guldet och materialen
 *   hero      hjälte med en egen replik i bossens intro (om hen är med i striden)
 */
(function (FOE) {
  'use strict';

  const f = Object.freeze;

  const DUNGEONS = f({
    irondeep_caves: f({
      floors: 3, terrain: 'cave', biome: 'dungeon', indoor: true,
      enemies: f(['cave_goblin', 'dire_wolf', 'troll']),
      boss: f({ tpl: 'troll_chieftain', level: 5, ai: 'guard', wake: 2, guards: f(['troll', 'cave_goblin']), scenes: f({ intro: 'd_irondeep_intro', victory: 'd_irondeep_victory' }) }),
      finds: f({ iron_ore: f([1, 3]), crystal_earth: f([0, 1]) }),
      reward: f({ gold: 400, chest: 'killing_edge', materials: f({ iron_ore: 6, crystal_earth: 2 }), skill: 'troll_blood' }),
      hero: 'bram',
    }),
    mirewood_deep: f({
      floors: 4, terrain: 'swamp', biome: 'swamp', indoor: false,
      enemies: f(['fen_lurker', 'will_o_wisp', 'corrupted_treant', 'dire_wolf']),
      boss: f({ tpl: 'bog_hydra', level: 10, ai: 'guard', wake: 2, guards: f(['fen_lurker', 'will_o_wisp']), scenes: f({ intro: 'd_mirewood_intro', victory: 'd_mirewood_victory' }) }),
      finds: f({ herbs: f([2, 4]), dewberry: f([1, 2]), hydra_venom: f([0, 1]) }),
      reward: f({ gold: 900, chest: 'master_seal', materials: f({ hydra_venom: 3, herbs: 6 }), skill: 'venom_strike' }),
      hero: 'mirella',
    }),
    frostfall: f({
      floors: 4, terrain: 'ruins', biome: 'snow', indoor: false,
      enemies: f(['frost_wolf', 'stone_golem', 'deserter_knight', 'skeleton_archer']),
      boss: f({ tpl: 'stone_colossus', level: 15, ai: 'guard', wake: 3, guards: f(['stone_golem', 'frost_wolf']), scenes: f({ intro: 'd_frostfall_intro', victory: 'd_frostfall_victory' }) }),
      finds: f({ mithril: f([0, 1]), crystal_water: f([1, 2]), iron_ore: f([1, 2]) }),
      reward: f({ gold: 1500, chest: 'silver_lance', materials: f({ mithril: 2, crystal_water: 2 }), skill: 'rune_skin' }),
      hero: null,
    }),
    duskvault: f({
      floors: 5, terrain: 'vault', biome: 'dungeon', indoor: true,
      enemies: f(['skeleton_warrior', 'skeleton_archer', 'dark_mage', 'cultist']),
      boss: f({ tpl: 'duskvault_lich', level: 21, ai: 'boss', wake: 0, guards: f(['skeleton_warrior', 'dark_mage', 'cultist']), scenes: f({ intro: 'd_duskvault_intro', victory: 'd_duskvault_victory' }) }),
      finds: f({ crystal_dark: f([1, 2]), crystal_light: f([0, 1]), rune_stone: f([0, 1]) }),
      reward: f({ gold: 2500, chest: 'longbow', materials: f({ crystal_dark: 3, rune_stone: 1 }), skill: 'vantage' }),
      hero: null,
    }),
    obsidian_spire: f({
      floors: 5, terrain: 'ash', biome: 'ash', indoor: true,
      enemies: f(['wyvern_raider', 'sand_raider', 'ash_imp', 'cultist']),
      boss: f({ tpl: 'obsidian_sorcerer', level: 27, ai: 'guard', wake: 2, guards: f(['wyvern_raider', 'ash_imp', 'cultist']), scenes: f({ intro: 'd_spire_intro', victory: 'd_spire_victory' }) }),
      finds: f({ obsidian: f([0, 1]), glowing_coal: f([1, 3]), crystal_fire: f([1, 2]) }),
      reward: f({ gold: 3500, chest: 'starfall', materials: f({ obsidian: 3, crystal_fire: 2 }), skill: 'hex_lore' }),
      hero: null,
    }),
    // Raiden: en enda strid mot Ignis vid den målade vulkanen
    ignis_lair: f({
      floors: 0, raid: true, terrain: 'ash', biome: 'volcano', indoor: false,
      enemies: f(['ash_imp']),
      boss: f({ tpl: 'ignis', level: 30, ai: 'aggressive', wake: 0, guards: f(['ash_imp', 'ash_imp']), scenes: f({ intro: 'd_ignis_intro', victory: 'd_ignis_victory' }) }),
      finds: f({}),
      reward: f({ gold: 5000, chest: 'warp_staff', materials: f({ dragon_scale: 3, fire_stone: 2 }), skill: 'dragon_heart' }),
      hero: null,
    }),
  });

  /**
   * Rummen på en våning:
   *   COLS / ROWS   rutnätet som rummen står i (ingången i första kolumnen, trappan i sista)
   *   WEIGHTS       vikter för rummen mellan ingången och trappan
   *   MIN_BATTLES   minst så många strider per våning
   *   TRAP          fälla: DC-slag på SPD (tjuvar +3). Misslyckat = alla i truppen tar
   *                 damagePct % av sin max-HP (aldrig under 1 HP)
   *   DOOR          låst dörr: dyrka upp (SKL, tjuvar +3) eller bryta upp (STR). Misslyckat
   *                 = vakterna hör det och anfaller (överraskning), sedan står dörren öppen.
   *                 Bakom dörren står en kista med lite mer i
   *   SHRINE        källa: läker healPct % av max-HP en gång (högst till 100 %)
   *   CHEST_GOLD    guld i en kista, per våning (gånger våningens nummer)
   */
  const ROOMS = f({
    COLS: 5,
    ROWS: 3,
    WEIGHTS: f({ battle: 42, chest: 18, trap: 16, door: 14, shrine: 10 }),
    MIN_BATTLES: 2,
    TRAP: f({ dc: 12, perFloor: 1, stat: 'spd', classes: f(['thief', 'assassin']), classBonus: 3, damagePct: 20 }),
    DOOR: f({ dc: 13, perFloor: 1, pick: f({ stat: 'skl', classes: f(['thief', 'assassin']), classBonus: 3 }), force: f({ stat: 'str' }) }),
    SHRINE: f({ healPct: 30 }),
    CHEST_GOLD: f([40, 90]),
  });

  /**
   * Övrigt:
   *   REPEAT_REWARD  andel av guldet och materialen när bossen fällts förut
   *   RETREAT        fly ur en strid i dungeonen: bytet tappas och lite guld (som bakhållen)
   *   MODIFIERS      en slumpad egenskap per besök (tillägget §2: "modifikatorer"):
   *                    rich   +50 % guld i kistorna och striderna
   *                    elite  fienderna är en nivå högre men ger mer XP
   *                    dark   striderna utkämpas i mörker (natt)
   *                    calm   inga fällor
   *   ENEMY_COUNT    fiender per strid: truppens storlek + offset (−1: rummen kommer i följd och
   *                  skadorna följer med), djupare halvan av våningarna +1, 2–7
   *   ROOM_GOLD      guld per rumsstrid: base + perLevel × nivån
   *   BOSS_GUARDS    bossens vakter: listan i dungeonen, plus en extra per hjälte över
   *                  freeAt (vakterna turas om), på bossens nivå − levelDrop
   */
  const RULES = f({
    REPEAT_REWARD: 0.25,
    RETREAT: f({ pct: 10, max: 200 }),
    MODIFIERS: f(['rich', 'elite', 'dark', 'calm']),
    MODIFIER_CHANCE: 0.6,
    ENEMY_COUNT: f({ min: 2, max: 7, offset: -1, deepBonus: 1 }),
    ROOM_GOLD: f({ base: 20, perLevel: 8 }),
    BOSS_GUARDS: f({ freeAt: 4, levelDrop: 3 }),
  });

  /**
   * Paragon (designbeslut 3.11, tillägget §3): på nivå 40 fyller XP:n en Paragon-mätare
   * i stället. Varje full mätare ger +1 i nästa stat i ORDER (HP +2), utan att nivån
   * nollställs. Första gången öppnas en tredje skill-plats (Slot C).
   *   xp      XP per full mätare (samma som en nivå runt 39)
   *   max     högst så många Paragon-nivåer
   */
  const PARAGON = f({
    xp: 60000,
    max: 99,
    hpPerStep: 2,
    ORDER: f(['hp', 'str', 'mag', 'skl', 'spd', 'def', 'res', 'lck']),
  });

  /* ---------- Kontroll vid uppstart ---------- */
  (function validateDungeons() {
    const { ENEMIES, ITEMS, SKILLS, BIOMES, WORLD } = FOE.data;
    const TERRAINS = ['cave', 'swamp', 'ruins', 'vault', 'ash'];
    for (const [id, d] of Object.entries(DUNGEONS)) {
      const fail = (msg) => { throw new Error(`Dungeon ${id}: ${msg}`); };
      const node = WORLD.NODES[id];
      if (!node || node.kind !== 'dungeon') fail('ingen dungeon-plats på kartan');
      if (!!node.raid !== !!d.raid) fail('raid-flaggan stämmer inte med kartan');
      if (!Number.isInteger(d.floors) || d.floors < (d.raid ? 0 : 3) || d.floors > 5) fail('3–5 våningar (raid 0)');
      if (!TERRAINS.includes(d.terrain)) fail(`okänd stil ${d.terrain}`);
      if (!BIOMES[d.biome]) fail(`okänd miljö ${d.biome}`);
      for (const e of [...d.enemies, ...d.boss.guards]) if (!ENEMIES[e]) fail(`okänd fiende ${e}`);
      if (!ENEMIES[d.boss.tpl]?.boss) fail(`bossen ${d.boss.tpl} saknas eller är ingen boss`);
      for (const m of [...Object.keys(d.finds), ...Object.keys(d.reward.materials)]) if (ITEMS[m]?.category !== 'material') fail(`okänt material ${m}`);
      if (!ITEMS[d.reward.chest]) fail(`okänt föremål ${d.reward.chest}`);
      const sk = SKILLS[d.reward.skill];
      if (!sk || sk.unlock.type !== 'boss' || sk.unlock.boss !== d.boss.tpl) fail(`skillen ${d.reward.skill} låses inte upp av ${d.boss.tpl}`);
    }
    for (const id of Object.keys(WORLD.NODES)) {
      const n = WORLD.NODES[id];
      if (n.kind === 'dungeon' && !n.cleared && !DUNGEONS[id]) throw new Error(`Dungeon ${id} saknar våningar i data/dungeons.js`);
    }
    for (const [id, sk] of Object.entries(SKILLS)) {
      if (sk.unlock?.type === 'boss' && !Object.values(DUNGEONS).some((d) => d.boss.tpl === sk.unlock.boss)) throw new Error(`Skill ${id}: ingen dungeon har bossen ${sk.unlock.boss}`);
    }
  })();

  FOE.data.DUNGEONS = DUNGEONS;
  FOE.data.DUNGEON_ROOMS = ROOMS;
  FOE.data.DUNGEON_RULES = RULES;
  FOE.data.PARAGON = PARAGON;
})(window.FOE = window.FOE || {});
