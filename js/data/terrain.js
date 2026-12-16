/**
 * data/terrain.js – Terräng på stridskartan (GDD 5.5, konceptbild 5, 8 och 15).
 *
 *   def / avoid  bonus för den som står på rutan (flygande enheter får ingen)
 *   heal         helar så många procent av max-HP i början av egen fas (fort)
 *   cost         förflyttningskostnad per rörelsetyp (Infinity = kan inte passeras)
 *   high         hög terräng (skillen Shadow Dive)
 *   wet          blöt ruta från början (vattenpölar, element-resonans)
 *   outdoor      påverkas av väder (regn gör rutan blöt)
 *   open         öppen mark (snöstorm sänker förflyttning för tunga enheter här)
 *
 * Namn översätts (locales → terrain.<id>).
 */
(function (FOE) {
  'use strict';

  const X = Infinity;
  /** Förflyttningskostnad i ordningen infantry, armored, cavalry, flying. */
  const C = (infantry, armored, cavalry, flying) => ({ infantry, armored, cavalry, flying });

  const TERRAIN = {
    grass:    { def: 0, avoid: 0,  heal: 0,  cost: C(1, 1, 1, 1), outdoor: true, open: true },
    road:     { def: 0, avoid: 0,  heal: 0,  cost: C(1, 1, 1, 1), outdoor: true, open: true },
    forest:   { def: 1, avoid: 20, heal: 0,  cost: C(2, 2, 3, 1), outdoor: true },
    mountain: { def: 2, avoid: 30, heal: 0,  cost: C(3, X, X, 1), outdoor: true, high: true },
    ruin:     { def: 2, avoid: 15, heal: 0,  cost: C(1, 1, 2, 1), outdoor: true, high: true },
    fort:     { def: 2, avoid: 20, heal: 10, cost: C(1, 1, 1, 1), outdoor: true, high: true },
    puddle:   { def: 0, avoid: 0,  heal: 0,  cost: C(2, 2, 2, 1), outdoor: true, open: true, wet: true },
    bridge:   { def: 0, avoid: 0,  heal: 0,  cost: C(1, 1, 1, 1), outdoor: true, open: true },
    water:    { def: 0, avoid: 10, heal: 0,  cost: C(X, X, X, 1), outdoor: true, wet: true },
    wall:     { def: 0, avoid: 0,  heal: 0,  cost: C(X, X, X, X) },
    chest:    { def: 0, avoid: 0,  heal: 0,  cost: C(1, 1, 1, 1), outdoor: true, open: true },
    arch:     { def: 1, avoid: 20, heal: 0,  cost: C(1, 1, 1, 1), outdoor: true },
    tent:     { def: 0, avoid: 0,  heal: 0,  cost: C(X, X, X, X) },
  };

  /** Tecken i kartsträngarna (js/data/battles.js). */
  const TERRAIN_CHARS = Object.freeze({
    '.': 'grass', ',': 'road', 'T': 'forest', '^': 'mountain', 'r': 'ruin', 'F': 'fort',
    'o': 'puddle', '=': 'bridge', '~': 'water', '#': 'wall', 'C': 'chest',
  });

  /**
   * Tillfälliga rutor från element-resonans (GDD 5.5). turns = hur många turer de varar.
   *   wet      blöt (vatten, regn): vind/åska sprider sig mellan blöta rutor
   *   burning  brinnande buskage (eld på gräs/skog): +30 Avoid (rök) men 3 skada per tur
   *   lit      helgad mark (ljus): allierade till den som skapade den helas 3 HP per tur
   *   shadow   skugga (mörker): den som står där får −15 Avoid
   *   stone    stenbarriär (jord): kan inte passeras
   */
  const TILE_FX = Object.freeze({
    wet:     { turns: 3 },
    burning: { turns: 2, avoid: 30, damage: 3 },
    lit:     { turns: 3, heal: 3 },
    shadow:  { turns: 2, avoid: -15 },
    stone:   { turns: 2, blocks: true },
  });

  /**
   * Byggnader och ruiner som spänner över flera rutor (assets/structures/<id>.png,
   * 64 px per ruta). En strid placerar dem med `structures: [{ id, x, y }]`
   * (x, y = övre vänstra rutan). `cells` anger terrängen under bilden, en
   * sträng per rad med tecknen ur TERRAIN_CHARS plus:
   *   a  valvöppning (terrängen arch: DEF +1, Avoid +20)
   *   t  tältduk (kan inte passeras)
   *   *  behåll kartans egen terräng (bilden hänger bara över rutan)
   * Rita om `cells` om en bild har väggar eller öppningar på andra rutor.
   *
   * Övriga fält:
   *   ground  ritas i marklagret (under rörelse- och attackmarkeringarna), t.ex. broar
   *   image   annan bildnyckel än structures/<id> (sökväg under assets/ utan .png)
   *   rotate  90 = bilden vrids ett kvarts varv medurs (en vertikal bro av den vågräta)
   * Bilden passas in efter FOE.assets.FIT.structures: motivet fyller rutornas
   * bredd och står på den nedersta raden; högre motiv sticker upp bakom.
   */
  const STRUCTURES = Object.freeze({
    ruin_arch: { w: 3, h: 2, cells: ['#a#', '#a#'] },
    ruin_fort: { w: 3, h: 3, cells: ['#F#', 'FFF', '#F#'] },
    ruin_wall: { w: 3, h: 1, cells: ['#r#'] },
    camp_tent: { w: 2, h: 2, cells: ['**', 'tt'] },
    bridge_stone: { w: 3, h: 1, cells: ['==='], ground: true },
    bridge_stone_v: { w: 1, h: 3, cells: ['=', '=', '='], ground: true, image: 'structures/bridge_stone', rotate: 90 },
    door_locked: { w: 1, h: 1, cells: ['#'], image: 'props/door_locked' },
    watchtower: { w: 1, h: 1, cells: ['#'] },
    village_house: { w: 2, h: 2, cells: ['##', '##'] },
    church: { w: 2, h: 2, cells: ['##', '##'] },
    bandit_hideout: { w: 2, h: 2, cells: ['##', '##'] },
    dungeon_entrance: { w: 2, h: 2, cells: ['##', '##'] },
    village_tavern: { w: 3, h: 2, cells: ['###', '###'] },
    blacksmith: { w: 3, h: 2, cells: ['###', '###'] },
    castle: { w: 3, h: 3, cells: ['###', '###', '###'] },
  });
  const STRUCTURE_CHARS = Object.freeze({ a: 'arch', t: 'tent' });

  /**
   * Kartans miljö (standard forest):
   *   ground  basmark (assets/tiles/), första = huvudmark, resten = inslag
   *   wall / floor  markbild för murar och golv (grottor)
   *   trees   bilder för skogsrutor och dekoren runt kartan: { pine, leaf } (assets/props/)
   *   rock    bild för bergsrutor
   *   bush    småbuskar på gräset och runt kartan
   */
  const BIOMES = Object.freeze({
    forest:  { ground: ['grass', 'grass_flowers'], wall: null, floor: null, trees: { pine: 'tree_pine', leaf: 'tree_oak' }, rock: 'mountain_rock', bush: 'bush_rock' },
    desert:  { ground: ['sand'], wall: null, floor: null, trees: { pine: 'palm_tree', leaf: 'cactus' }, rock: 'mountain_rock', bush: 'bush_rock' },
    snow:    { ground: ['snow'], wall: null, floor: null, trees: { pine: 'snowy_pine', leaf: 'snowy_pine' }, rock: 'ice_rock', bush: 'bush_rock' },
    dungeon: { ground: ['dungeon_floor'], wall: 'dungeon_wall', floor: 'dungeon_floor', trees: { pine: 'tree_dead', leaf: 'tree_dead' }, rock: 'mountain_rock', bush: 'crystal_cluster' },
    // träsket (Mirewood Deep och storystriden i Whisperfen): träskmark med gyttjepölar, döda träd och vass
    swamp:   { ground: ['swamp'], wall: null, floor: null, trees: { pine: 'tree_dead', leaf: 'tree_dead' }, rock: 'mountain_rock', bush: 'reeds' },
    // obsidiantornet (steg 8, inomhus): grottgolv med obsidianspiror som berg
    ash:     { ground: ['dungeon_floor'], wall: 'dungeon_wall', floor: 'dungeon_floor', trees: { pine: 'tree_dead', leaf: 'tree_dead' }, rock: 'obsidian_spire', bush: 'crystal_cluster' },
    // vulkanen utomhus (raiden mot Ignis och storyns sista strid): askmark med obsidianspiror
    volcano: { ground: ['ash'], wall: 'dungeon_wall', floor: 'dungeon_floor', trees: { pine: 'tree_dead', leaf: 'tree_dead' }, rock: 'obsidian_spire', bush: 'crystal_cluster' },
  });

  FOE.data = FOE.data || {};
  Object.assign(FOE.data, { TERRAIN, TERRAIN_CHARS, TILE_FX, STRUCTURES, STRUCTURE_CHARS, BIOMES });
})(window.FOE = window.FOE || {});
