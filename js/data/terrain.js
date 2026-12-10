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
   */
  const STRUCTURES = Object.freeze({
    ruin_arch: { w: 3, h: 2, cells: ['#a#', '#a#'] },
    ruin_fort: { w: 3, h: 3, cells: ['#F#', 'FFF', '#F#'] },
    camp_tent: { w: 2, h: 2, cells: ['tt', '**'] },
  });
  const STRUCTURE_CHARS = Object.freeze({ a: 'arch', t: 'tent' });

  /** Kartans miljö: vilken basmark som ritas (assets/tiles/). Standard är forest. */
  const BIOMES = Object.freeze({
    forest:  { ground: ['grass', 'grass_flowers'], wall: null, floor: null },
    desert:  { ground: ['sand'], wall: null, floor: null },
    snow:    { ground: ['snow'], wall: null, floor: null },
    dungeon: { ground: ['dungeon_floor'], wall: 'dungeon_wall', floor: 'dungeon_floor' },
  });

  FOE.data = FOE.data || {};
  Object.assign(FOE.data, { TERRAIN, TERRAIN_CHARS, TILE_FX, STRUCTURES, STRUCTURE_CHARS, BIOMES });
})(window.FOE = window.FOE || {});
