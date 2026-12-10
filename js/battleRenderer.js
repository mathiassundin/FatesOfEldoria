/**
 * battleRenderer.js – Ritar stridskartan på en canvas (konceptbild 5, 8 och 15).
 *
 * Rakt ovanifrån med lätt 3/4-perspektiv (designbeslut fråga 15): träd, murar och
 * berg sticker upp över rutan ovanför. Terrängen målas en gång per strid till en
 * bakgrundsduk (seedad slump, inga bildfiler). Varje bildruta ritar sedan ovanpå:
 * element-rutor, kistor, markeringar (blå förflyttning, röd attack, grön läkning,
 * Danger Zone), väg-pil, enheter med HP-mätare, markör och flytande siffror.
 *
 * Enheterna är samma målade helfigurer (40x56) som på truppskärmen. Fiender
 * ritas med fiendemallarnas utseende och vänds mot vänster.
 *
 * Mönster (inställningen Färgblindmönster): prickar på förflyttning, streck på
 * attack, rutnät på Danger Zone, och små formmärken på fiender och allierade.
 */
(function (FOE) {
  'use strict';

  const R = FOE.renderer;
  const D = FOE.data;
  const TS = 48;          // rutstorlek i logiska pixlar
  const MT = 14;          // marginal ovanför kartan för figurer och träd i översta raden
  const K = 2;            // intern upplösning (skarpare text, jämnare skalning)
  const FW = 40;
  const FH = 56;

  const C = {
    grass: ['#477029', '#5d8c37', '#76a646', '#9cc95e'],
    dirt: ['#86643a', '#a8834f', '#c4a06a', '#d8b884'],
    stone: ['#4a4842', '#6e6c64', '#8f8b80', '#aeaaa0', '#cac6ba'],
    water: ['#24508a', '#3a74b8', '#5c98d8', '#cfe6f5'],
    wood: ['#4a2e14', '#6a421e', '#8a5a2e', '#b07a42'],
    pine: ['#1e3a1c', '#2f5a2a', '#3f7a34', '#5a9a44'],
    leaf: ['#2a4e22', '#3c6e2c', '#4f8a38', '#6aa848'],
    rock: ['#4e4436', '#6a5c4a', '#8a7a64', '#a8987c', '#d8ccb4'],
    outline: '#1a120c',
  };
  const SIDE_COLOR = { player: '#4aa0ff', enemy: '#ff5a46', ally: '#5ad05a' };
  const HP_COLOR = { player: '#58c8ff', enemy: '#ff6a50', ally: '#6ae06a' };

  const rect = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };

  /* ======================================================================
     Terräng
     ====================================================================== */
  function paintGrass(ctx, x, y, rnd, dense = 14) {
    rect(ctx, x, y, TS, TS, C.grass[1]);
    // svaga fläckar för att bryta upp ytan
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = rnd() < 0.5 ? 'rgb(255 255 200 / 0.05)' : 'rgb(0 30 0 / 0.07)';
      ctx.fillRect(x + Math.floor(rnd() * 34), y + Math.floor(rnd() * 34), 10 + Math.floor(rnd() * 10), 6 + Math.floor(rnd() * 8));
    }
    for (let i = 0; i < dense; i++) {
      const px = x + 1 + Math.floor(rnd() * (TS - 3));
      const py = y + 2 + Math.floor(rnd() * (TS - 4));
      const c = rnd();
      ctx.fillStyle = c < 0.45 ? C.grass[0] : c < 0.85 ? C.grass[2] : C.grass[3];
      ctx.fillRect(px, py, 1, 2);
      ctx.fillRect(px + 1, py - 1, 1, 2);
    }
    if (rnd() < 0.18) {
      const fx = x + 4 + Math.floor(rnd() * 38);
      const fy = y + 4 + Math.floor(rnd() * 38);
      ctx.fillStyle = ['#f4e26a', '#f0f0f0', '#c890e8', '#ff9a7a'][Math.floor(rnd() * 4)];
      ctx.fillRect(fx, fy, 2, 2);
    }
  }

  function paintRoad(ctx, x, y, rnd, conn) {
    paintGrass(ctx, x, y, rnd, 8);
    const w = 30;
    const o = (TS - w) / 2;
    const dirt = (rx, ry, rw, rh) => {
      rect(ctx, rx, ry, rw, rh, C.dirt[1]);
    };
    dirt(x + o, y + o, w, w);
    if (conn.n) dirt(x + o, y, w, o);
    if (conn.s) dirt(x + o, y + o + w, w, o);
    if (conn.w) dirt(x, y + o, o, w);
    if (conn.e) dirt(x + o + w, y + o, o, w);
    // mörkare kant mot gräset och lite grus
    ctx.fillStyle = C.dirt[0];
    if (!conn.n) ctx.fillRect(x + o, y + o, w, 2);
    if (!conn.s) ctx.fillRect(x + o, y + o + w - 2, w, 2);
    if (!conn.w) ctx.fillRect(x + o, y + o, 2, w);
    if (!conn.e) ctx.fillRect(x + o + w - 2, y + o, 2, w);
    for (let i = 0; i < 10; i++) {
      const px = x + o + 2 + Math.floor(rnd() * (w - 4));
      const py = y + o + 2 + Math.floor(rnd() * (w - 4));
      ctx.fillStyle = rnd() < 0.5 ? C.dirt[0] : C.dirt[2];
      ctx.fillRect(px, py, 2, 1);
    }
    // grästuvor som växer in över vägkanten
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = C.grass[2];
      ctx.fillRect(x + o + Math.floor(rnd() * w), y + o + (rnd() < 0.5 ? 1 : w - 3), 2, 2);
    }
  }

  function pine(ctx, cx, by, s, rnd) {
    rect(ctx, cx - 2, by - 6, 4, 6, C.wood[1]);
    rect(ctx, cx - 1, by - 6, 1, 6, C.wood[2]);
    const layers = [[s, 13], [s * 0.78, 12], [s * 0.52, 11]];
    let top = by - 5;
    for (const [w, h] of layers) {
      const half = Math.round(w / 2);
      ctx.beginPath();
      ctx.moveTo(cx - half - 1, top + 1);
      ctx.lineTo(cx, top - h - 1);
      ctx.lineTo(cx + half + 1, top + 1);
      ctx.closePath();
      ctx.fillStyle = C.outline;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - half, top);
      ctx.lineTo(cx, top - h);
      ctx.lineTo(cx + half, top);
      ctx.closePath();
      ctx.fillStyle = C.pine[1];
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - half + 2, top - 1);
      ctx.lineTo(cx - 1, top - h + 2);
      ctx.lineTo(cx - 1, top - 1);
      ctx.closePath();
      ctx.fillStyle = C.pine[2];
      ctx.fill();
      ctx.fillStyle = C.pine[0];
      ctx.fillRect(cx + 1, top - 3, half - 2, 2);
      top -= h - 5;
    }
    ctx.fillStyle = C.pine[3];
    ctx.fillRect(cx - 2, top - 2, 1, 1);
    if (rnd() < 0.5) ctx.fillRect(cx - 4, by - 14, 1, 1);
  }

  function leafTree(ctx, cx, by, s, rnd) {
    rect(ctx, cx - 2, by - 8, 4, 8, C.wood[1]);
    rect(ctx, cx - 1, by - 8, 1, 7, C.wood[2]);
    const blobs = [[0, -16, s * 0.5], [-s * 0.32, -11, s * 0.36], [s * 0.32, -11, s * 0.36], [0, -9, s * 0.4]];
    for (const pass of [0, 1, 2]) {
      for (const [dx, dy, r] of blobs) {
        ctx.beginPath();
        const rr = pass === 0 ? r + 1 : pass === 1 ? r : r * 0.55;
        ctx.arc(Math.round(cx + dx - (pass === 2 ? r * 0.25 : 0)), Math.round(by + dy - (pass === 2 ? r * 0.3 : 0)), rr, 0, Math.PI * 2);
        ctx.fillStyle = pass === 0 ? C.outline : pass === 1 ? C.leaf[1] : C.leaf[2];
        ctx.fill();
      }
    }
    ctx.fillStyle = C.leaf[3];
    for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(cx - s * 0.3 + rnd() * s * 0.4), Math.round(by - 22 + rnd() * 10), 1, 1);
    ctx.fillStyle = C.leaf[0];
    for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(cx + rnd() * s * 0.35), Math.round(by - 12 + rnd() * 6), 2, 1);
  }

  function paintForest(ctx, x, y, rnd) {
    paintGrass(ctx, x, y, rnd, 10);
    // skugga under träden
    ctx.fillStyle = 'rgb(20 40 10 / 0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 24, y + 38, 21, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    const kind = rnd() < 0.7 ? pine : leafTree;
    const trees = [[12 + rnd() * 4, 34 + rnd() * 3, 20], [32 + rnd() * 4, 30 + rnd() * 3, 22], [22 + rnd() * 4, 46, 22]];
    for (const [tx, ty, s] of trees) kind(ctx, Math.round(x + tx), Math.round(y + ty), s, rnd);
  }

  function paintMountain(ctx, x, y, rnd) {
    paintGrass(ctx, x, y, rnd, 6);
    const j = () => Math.round(rnd() * 3);
    const peak = [[x + 2, y + 44], [x + 10, y + 22 + j()], [x + 18, y + 6 + j()], [x + 26, y + 18 + j()], [x + 34, y + 2 + j()], [x + 46, y + 44]];
    ctx.beginPath();
    peak.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = C.rock[2];
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    // ljus vänstersida, mörk högersida
    ctx.fillStyle = C.rock[3];
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 43); ctx.lineTo(x + 18, y + 8); ctx.lineTo(x + 20, y + 43); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 43); ctx.lineTo(x + 34, y + 4); ctx.lineTo(x + 36, y + 43); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.rock[1];
    ctx.beginPath();
    ctx.moveTo(x + 36, y + 43); ctx.lineTo(x + 34, y + 4); ctx.lineTo(x + 45, y + 43); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.rock[4];
    ctx.fillRect(x + 32, y + 6, 4, 2);
    ctx.fillRect(x + 17, y + 9, 3, 2);
    ctx.fillStyle = C.rock[0];
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 10 + Math.floor(rnd() * 28), y + 26 + Math.floor(rnd() * 14), 3, 1);
  }

  function paintWater(ctx, x, y, rnd, conn) {
    rect(ctx, x, y, TS, TS, C.water[1]);
    ctx.fillStyle = 'rgb(0 20 60 / 0.18)';
    ctx.fillRect(x, y + 24, TS, 24);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = rnd() < 0.6 ? C.water[2] : C.water[0];
      ctx.fillRect(x + 3 + Math.floor(rnd() * 36), y + 4 + Math.floor(rnd() * 40), 5 + Math.floor(rnd() * 6), 1);
    }
    ctx.fillStyle = C.water[3];
    if (!conn.n) ctx.fillRect(x, y, TS, 2);
    if (!conn.s) ctx.fillRect(x, y + TS - 2, TS, 2);
    if (!conn.w) ctx.fillRect(x, y, 2, TS);
    if (!conn.e) ctx.fillRect(x + TS - 2, y, 2, TS);
    ctx.fillStyle = C.water[0];
    if (!conn.n) ctx.fillRect(x, y + 2, TS, 2);
  }

  function paintWall(ctx, x, y, rnd, conn) {
    const topH = 16;
    rect(ctx, x, y, TS, TS, C.stone[2]);
    // framsida med tegel
    rect(ctx, x, y + topH, TS, TS - topH, C.stone[1]);
    ctx.fillStyle = C.stone[0];
    for (let row = 0; row < 4; row++) {
      const yy = y + topH + row * 8;
      ctx.fillRect(x, yy, TS, 1);
      for (let bx = (row % 2) * 6; bx < TS; bx += 12) ctx.fillRect(x + bx, yy, 1, 8);
    }
    ctx.fillStyle = C.stone[2];
    for (let row = 0; row < 4; row++) for (let bx = (row % 2) * 6 + 2; bx < TS - 2; bx += 12) ctx.fillRect(x + bx, y + topH + row * 8 + 2, 6, 1);
    // ovansida
    rect(ctx, x, y, TS, topH, C.stone[3]);
    ctx.fillStyle = C.stone[4];
    ctx.fillRect(x + 2, y + 2, TS - 4, 2);
    ctx.fillStyle = C.stone[2];
    for (let i = 0; i < 5; i++) ctx.fillRect(x + 2 + Math.floor(rnd() * 40), y + 5 + Math.floor(rnd() * 9), 4, 1);
    // mossa
    ctx.fillStyle = C.grass[0];
    for (let i = 0; i < 5; i++) ctx.fillRect(x + Math.floor(rnd() * 44), y + topH + Math.floor(rnd() * 28), 3, 2);
    // kontur där muren slutar
    ctx.fillStyle = C.outline;
    if (!conn.n) ctx.fillRect(x, y, TS, 2);
    if (!conn.w) ctx.fillRect(x, y, 2, TS);
    if (!conn.e) ctx.fillRect(x + TS - 2, y, 2, TS);
    ctx.fillRect(x, y + topH - 1, TS, 2);
    if (!conn.s) ctx.fillRect(x, y + TS - 2, TS, 2);
  }

  function flagstones(ctx, x, y, rnd, base) {
    rect(ctx, x, y, TS, TS, base[2]);
    ctx.fillStyle = base[1];
    for (let row = 0; row < 4; row++) {
      const yy = y + row * 12;
      ctx.fillRect(x, yy, TS, 1);
      const off = Math.floor(rnd() * 10);
      for (let bx = off; bx < TS; bx += 14 + Math.floor(rnd() * 6)) ctx.fillRect(x + bx, yy, 1, 12);
    }
    ctx.fillStyle = base[3];
    for (let i = 0; i < 8; i++) ctx.fillRect(x + 2 + Math.floor(rnd() * 42), y + 2 + Math.floor(rnd() * 42), 3, 1);
  }

  function paintRuin(ctx, x, y, rnd) {
    flagstones(ctx, x, y, rnd, C.stone);
    // sprickor och mossa
    ctx.fillStyle = C.stone[0];
    let cx = x + 8 + Math.floor(rnd() * 30);
    let cy = y + 6;
    for (let i = 0; i < 9; i++) { ctx.fillRect(cx, cy, 1, 4); cx += rnd() < 0.5 ? 1 : -1; cy += 4; }
    ctx.fillStyle = C.grass[1];
    for (let i = 0; i < 9; i++) ctx.fillRect(x + Math.floor(rnd() * 44), y + Math.floor(rnd() * 44), 3 + Math.floor(rnd() * 3), 2);
    ctx.fillStyle = C.grass[2];
    for (let i = 0; i < 5; i++) ctx.fillRect(x + Math.floor(rnd() * 44), y + Math.floor(rnd() * 44), 1, 2);
    if (rnd() < 0.5) {
      // avbruten pelarstump
      const px = x + 6 + Math.floor(rnd() * 26);
      rect(ctx, px - 1, y + 13, 14, 16, C.outline);
      rect(ctx, px, y + 18, 12, 10, C.stone[1]);
      rect(ctx, px, y + 14, 12, 5, C.stone[3]);
      rect(ctx, px + 2, y + 15, 6, 1, C.stone[4]);
    }
  }

  function paintFort(ctx, x, y, rnd) {
    flagstones(ctx, x, y, rnd, [C.stone[0], C.stone[1], C.stone[3], C.stone[4]]);
    // krenelerad bröstvärn överst
    rect(ctx, x, y, TS, 10, C.stone[1]);
    rect(ctx, x, y, TS, 3, C.stone[3]);
    ctx.fillStyle = C.outline;
    ctx.fillRect(x, y + 10, TS, 2);
    for (let bx = 4; bx < TS; bx += 12) {
      rect(ctx, x + bx, y - 3, 6, 5, C.stone[3]);
      ctx.fillStyle = C.outline;
      ctx.fillRect(x + bx - 1, y - 4, 8, 1);
    }
    // fana
    rect(ctx, x + 38, y - 10, 2, 22, C.wood[0]);
    rect(ctx, x + 40, y - 9, 8, 9, '#a83232');
    rect(ctx, x + 40, y - 9, 8, 2, '#e0b040');
    rect(ctx, x + 43, y - 6, 2, 2, '#e0b040');
  }

  function paintPuddle(ctx, x, y, rnd) {
    paintGrass(ctx, x, y, rnd, 8);
    ctx.fillStyle = C.outline;
    ctx.beginPath(); ctx.ellipse(x + 24, y + 26, 19, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.water[1];
    ctx.beginPath(); ctx.ellipse(x + 24, y + 26, 18, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.water[2];
    ctx.beginPath(); ctx.ellipse(x + 20, y + 23, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.water[3];
    ctx.fillRect(x + 15, y + 21, 6, 1);
    ctx.fillRect(x + 28, y + 29, 4, 1);
  }

  function paintBridge(ctx, x, y, rnd, conn) {
    paintWater(ctx, x, y, rnd, conn);
    const vertical = conn.n || conn.s ? !(conn.e || conn.w) : false;
    for (let i = 0; i < 6; i++) {
      const c = i % 2 ? C.wood[2] : C.wood[3];
      if (vertical) { rect(ctx, x + 6, y + i * 8, 36, 7, c); rect(ctx, x + 6, y + i * 8 + 7, 36, 1, C.wood[0]); }
      else { rect(ctx, x + i * 8, y + 6, 7, 36, c); rect(ctx, x + i * 8 + 7, y + 6, 1, 36, C.wood[0]); }
    }
    ctx.fillStyle = C.wood[0];
    if (vertical) { ctx.fillRect(x + 4, y, 2, TS); ctx.fillRect(x + 42, y, 2, TS); }
    else { ctx.fillRect(x, y + 4, TS, 2); ctx.fillRect(x, y + 42, TS, 2); }
  }

  const SAME = { road: ['road', 'bridge', 'chest'], water: ['water', 'bridge'], wall: ['wall'], bridge: ['road', 'bridge'] };

  function paintTerrain(b, seed) {
    const cv = document.createElement('canvas');
    cv.width = b.w * TS;
    cv.height = b.h * TS + MT;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    rect(ctx, 0, 0, cv.width, MT, '#2e4a1e');
    const tile = (x, y) => (x < 0 || y < 0 || x >= b.w || y >= b.h ? null : b.tiles[y * b.w + x]);
    const connFor = (x, y, id) => {
      const same = SAME[id] || [id];
      return { n: same.includes(tile(x, y - 1)) || (id === 'water' && tile(x, y - 1) === null), s: same.includes(tile(x, y + 1)) || (id === 'water' && tile(x, y + 1) === null), w: same.includes(tile(x - 1, y)) || (id === 'water' && tile(x - 1, y) === null), e: same.includes(tile(x + 1, y)) || (id === 'water' && tile(x + 1, y) === null) };
    };
    // Rita rad för rad uppifrån: höga saker i en rad överlappar raden ovanför (3/4-vy)
    for (let y = 0; y < b.h; y++) {
      for (let x = 0; x < b.w; x++) {
        const id = tile(x, y);
        const rnd = R.mulberry32((seed * 31 + y * 977 + x * 131) >>> 0);
        const px = x * TS;
        const py = y * TS + MT;
        switch (id) {
          case 'road': paintRoad(ctx, px, py, rnd, connFor(x, y, 'road')); break;
          case 'forest': paintForest(ctx, px, py, rnd); break;
          case 'mountain': paintMountain(ctx, px, py, rnd); break;
          case 'water': paintWater(ctx, px, py, rnd, connFor(x, y, 'water')); break;
          case 'wall': paintWall(ctx, px, py, rnd, connFor(x, y, 'wall')); break;
          case 'ruin': paintRuin(ctx, px, py, rnd); break;
          case 'fort': paintFort(ctx, px, py, rnd); break;
          case 'puddle': paintPuddle(ctx, px, py, rnd); break;
          case 'bridge': paintBridge(ctx, px, py, rnd, connFor(x, y, 'bridge')); break;
          default: paintGrass(ctx, px, py, rnd); break;
        }
      }
    }
    // Översta marginalen: trädkronor och buskar utanför kartan
    const rnd = R.mulberry32(seed + 99);
    for (let x = 0; x < b.w; x++) {
      if (rnd() < 0.6) pine(ctx, x * TS + 10 + Math.floor(rnd() * 28), MT + 2, 16, rnd);
    }
    return cv;
  }

  /* ======================================================================
     Figurer
     ====================================================================== */
  const enemyDefs = new Map();
  /** Porträtt-/figurdefinition för en enhet i striden (hjälte eller fiende). */
  function portraitDef(bu) {
    if (bu.kind === 'hero') return D.ROSTER_BY_ID[bu.ref];
    if (!enemyDefs.has(bu.ref)) {
      const tpl = D.ENEMIES[bu.ref];
      enemyDefs.set(bu.ref, { id: `enemy_${bu.ref}`, name: tpl.name || null, element: tpl.element, tags: tpl.tags, look: tpl.look, equipment: tpl.equipment });
    }
    return enemyDefs.get(bu.ref);
  }

  const spriteCache = new Map();
  /** Figur i tre varianter: vanlig, grå (har agerat) och vit (träffblixt). */
  function spriteFor(bu) {
    const key = `${bu.kind}:${bu.ref}|${bu.u.equipment.weapon?.id || ''}|${bu.u.equipment.shield?.id || ''}`;
    if (!spriteCache.has(key)) {
      const def = portraitDef(bu);
      const cv = document.createElement('canvas');
      R.drawFigure(cv, def, bu.u.equipment.weapon ? bu.u : { equipment: { ...bu.u.equipment, weapon: { id: def.equipment.weapon } } });
      const variant = (fn) => {
        const out = document.createElement('canvas');
        out.width = cv.width;
        out.height = cv.height;
        const g = out.getContext('2d');
        g.drawImage(cv, 0, 0);
        const img = g.getImageData(0, 0, out.width, out.height);
        const p = img.data;
        for (let i = 0; i < p.length; i += 4) fn(p, i);
        g.putImageData(img, 0, 0);
        return out;
      };
      const gray = variant((p, i) => {
        const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) * 0.75;
        p[i] = l; p[i + 1] = l; p[i + 2] = l + 6;
      });
      const white = variant((p, i) => { p[i] = 255; p[i + 1] = 255; p[i + 2] = 255; });
      spriteCache.set(key, { normal: cv, gray, white });
    }
    return spriteCache.get(key);
  }

  /* ======================================================================
     Vyn
     ====================================================================== */
  class BattleView {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.b = null;
      this.bg = null;
      this.overlay = {};
      this.anims = new Map();      // bid → { x, y } pixelposition under animation
      this.flashes = new Map();    // bid → sluttid
      this.fades = new Map();      // bid → { start, dur }
      this.floaters = [];
      this.pulses = [];
      this.reducedMotion = false;
      this.patterns = false;
      this.highContrast = false;
      this.running = false;
      this.raf = 0;
      this.t = 0;
    }

    setBattle(b, seed = 1) {
      this.b = b;
      this.bg = paintTerrain(b, seed);
      this.canvas.width = this.bg.width * K;
      this.canvas.height = this.bg.height * K;
      this.anims.clear();
      this.fades.clear();
      this.floaters = [];
      this.draw();
    }

    get logicalWidth() { return this.bg ? this.bg.width : 0; }
    get logicalHeight() { return this.bg ? this.bg.height : 0; }

    /** Kopiera en ruta av terrängen (panelen med terränginfo). */
    drawTileThumb(canvas, x, y) {
      if (!this.bg) return;
      canvas.width = TS;
      canvas.height = TS;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.bg, x * TS, y * TS + MT, TS, TS, 0, 0, TS, TS);
    }

    setOverlay(o) { this.overlay = o || {}; }

    start() {
      if (this.running) return;
      this.running = true;
      const loop = (t) => {
        if (!this.running) return;
        this.t = t;
        this.draw();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }

    /* ----- Animationer ----- */
    tween(ms, step) {
      if (this.reducedMotion || ms <= 0) { step(1); return Promise.resolve(); }
      return new Promise((resolve) => {
        const t0 = performance.now();
        const tick = () => {
          const k = Math.min(1, (performance.now() - t0) / ms);
          step(k);
          if (k >= 1) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }

    async animateMove(bu, path, msPerTile) {
      if (!path || path.length < 2 || this.reducedMotion || msPerTile <= 0) { this.anims.delete(bu.bid); return; }
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1];
        const c = path[i];
        await this.tween(msPerTile, (k) => this.anims.set(bu.bid, { x: (a.x + (c.x - a.x) * k) * TS, y: (a.y + (c.y - a.y) * k) * TS }));
      }
      this.anims.delete(bu.bid);
    }

    async lunge(bu, target, ms) {
      if (this.reducedMotion || ms <= 0) return;
      const dx = Math.sign(target.x - bu.x) * 10;
      const dy = Math.sign(target.y - bu.y) * 10;
      await this.tween(ms, (k) => {
        const s = Math.sin(k * Math.PI);
        this.anims.set(bu.bid, { x: bu.x * TS + dx * s, y: bu.y * TS + dy * s });
      });
      this.anims.delete(bu.bid);
    }

    flash(bu, ms) {
      if (this.reducedMotion) return;
      this.flashes.set(bu.bid, performance.now() + ms);
    }

    async fadeOut(bu, ms) {
      if (this.reducedMotion || ms <= 0) return;
      this.fades.set(bu.bid, { start: performance.now(), dur: ms });
      await new Promise((r) => setTimeout(r, ms));
    }

    /** Flytande text över en ruta: kind = damage | crit | miss | heal | info. */
    floater(x, y, text, kind = 'damage', ms = 900) {
      this.floaters.push({ x, y, text, kind, t0: performance.now(), dur: this.reducedMotion ? ms * 1.4 : ms });
    }

    /** Kort glöd på rutor (element-resonans). */
    pulse(tiles, color, ms = 700) {
      this.pulses.push({ tiles, color, t0: performance.now(), dur: ms });
    }

    /** Ruta under en punkt i fönstret, eller null. */
    tileFromPoint(clientX, clientY) {
      const r = this.canvas.getBoundingClientRect();
      const sx = (clientX - r.left) / r.width * this.logicalWidth;
      const sy = (clientY - r.top) / r.height * this.logicalHeight - MT;
      const x = Math.floor(sx / TS);
      const y = Math.floor(sy / TS);
      if (!this.b || x < 0 || y < 0 || x >= this.b.w || y >= this.b.h) return null;
      return { x, y };
    }

    /* ----- Ritning ----- */
    draw() {
      const { ctx, b } = this;
      if (!b || !this.bg) return;
      const now = performance.now();
      ctx.setTransform(K, 0, 0, K, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.bg, 0, 0);
      ctx.translate(0, MT);
      this.drawFx(now);
      this.drawChests();
      this.drawOverlays(now);
      this.drawPath();
      this.drawUnits(now);
      this.drawTint();
      this.drawCursor(now);
      this.drawPulses(now);
      this.drawFloaters(now);
    }

    drawFx(now) {
      const { ctx, b } = this;
      for (const [k, fx] of Object.entries(b.fx)) {
        const i = Number(k);
        const x = (i % b.w) * TS;
        const y = Math.floor(i / b.w) * TS;
        switch (fx.type) {
          case 'wet':
            ctx.fillStyle = 'rgb(70 140 230 / 0.30)';
            ctx.fillRect(x, y, TS, TS);
            ctx.fillStyle = 'rgb(220 240 255 / 0.7)';
            ctx.fillRect(x + 8, y + 14, 8, 1);
            ctx.fillRect(x + 26, y + 32, 10, 1);
            break;
          case 'burning': {
            const f = this.reducedMotion ? 0 : Math.floor(now / 120) % 3;
            ctx.fillStyle = 'rgb(120 110 100 / 0.45)';
            ctx.fillRect(x, y, TS, TS);
            for (let n = 0; n < 4; n++) {
              const fx0 = x + 6 + n * 10;
              const h = 12 + ((n + f) % 3) * 4;
              ctx.fillStyle = '#e8501e';
              ctx.beginPath(); ctx.moveTo(fx0, y + 40); ctx.lineTo(fx0 + 4, y + 40 - h); ctx.lineTo(fx0 + 8, y + 40); ctx.fill();
              ctx.fillStyle = '#ffd040';
              ctx.beginPath(); ctx.moveTo(fx0 + 2, y + 40); ctx.lineTo(fx0 + 4, y + 40 - h * 0.55); ctx.lineTo(fx0 + 6, y + 40); ctx.fill();
            }
            break;
          }
          case 'lit': {
            const g = ctx.createRadialGradient(x + 24, y + 24, 2, x + 24, y + 24, 26);
            g.addColorStop(0, 'rgb(255 240 160 / 0.55)');
            g.addColorStop(1, 'rgb(255 220 120 / 0)');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, TS, TS);
            ctx.fillStyle = '#fff6c0';
            ctx.fillRect(x + 10, y + 10, 2, 2);
            ctx.fillRect(x + 36, y + 16, 2, 2);
            ctx.fillRect(x + 22, y + 38, 2, 2);
            break;
          }
          case 'shadow':
            ctx.fillStyle = 'rgb(70 30 110 / 0.40)';
            ctx.fillRect(x, y, TS, TS);
            ctx.strokeStyle = 'rgb(180 120 255 / 0.6)';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(x + 24, y + 24, 10, 0.5, 4.5); ctx.stroke();
            break;
          case 'stone':
            rect(ctx, x + 7, y + 3, 34, 42, C.outline);
            rect(ctx, x + 8, y + 16, 32, 28, C.rock[1]);
            rect(ctx, x + 8, y + 4, 32, 13, C.rock[3]);
            rect(ctx, x + 10, y + 6, 12, 2, C.rock[4]);
            ctx.fillStyle = C.rock[0];
            ctx.fillRect(x + 14, y + 24, 1, 12); ctx.fillRect(x + 28, y + 20, 1, 16);
            break;
        }
      }
    }

    drawChests() {
      const { ctx, b } = this;
      for (const [key, c] of Object.entries(b.chests)) {
        const [cx, cy] = key.split(',').map(Number);
        const x = cx * TS + 10;
        const y = cy * TS + 16;
        rect(ctx, x - 1, y - 1, 30, 22, C.outline);
        if (c.opened) {
          rect(ctx, x, y + 6, 28, 14, C.wood[1]);
          rect(ctx, x + 2, y + 6, 24, 5, '#20140a');
          rect(ctx, x, y - 6, 28, 7, C.wood[2]);
          rect(ctx, x - 1, y - 7, 30, 1, C.outline);
        } else {
          rect(ctx, x, y, 28, 20, C.wood[2]);
          rect(ctx, x, y, 28, 7, C.wood[3]);
          rect(ctx, x, y + 7, 28, 2, C.outline);
          rect(ctx, x + 4, y, 3, 20, '#e0b040');
          rect(ctx, x + 21, y, 3, 20, '#e0b040');
          rect(ctx, x + 12, y + 8, 4, 5, '#ffe38a');
          rect(ctx, x + 13, y + 10, 2, 2, C.outline);
        }
      }
    }

    drawTileSet(set, fill, border, pattern) {
      if (!set || !set.size) return;
      const { ctx, b } = this;
      for (const i of set) {
        const x = (i % b.w) * TS;
        const y = Math.floor(i / b.w) * TS;
        ctx.fillStyle = fill;
        ctx.fillRect(x + 1, y + 1, TS - 2, TS - 2);
        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, TS - 4, TS - 4);
        if (this.patterns && pattern) {
          ctx.fillStyle = border;
          if (pattern === 'dots') {
            for (let py = 8; py < TS - 4; py += 10) for (let px = 8; px < TS - 4; px += 10) ctx.fillRect(x + px, y + py, 2, 2);
          } else if (pattern === 'stripes') {
            ctx.save();
            ctx.beginPath(); ctx.rect(x + 2, y + 2, TS - 4, TS - 4); ctx.clip();
            ctx.lineWidth = 2;
            ctx.strokeStyle = border;
            for (let d = -TS; d < TS; d += 8) { ctx.beginPath(); ctx.moveTo(x + d, y + TS); ctx.lineTo(x + d + TS, y); ctx.stroke(); }
            ctx.restore();
          } else if (pattern === 'grid') {
            for (let d = 6; d < TS; d += 12) { ctx.fillRect(x + d, y + 2, 1, TS - 4); ctx.fillRect(x + 2, y + d, TS - 4, 1); }
          } else if (pattern === 'plus') {
            ctx.fillRect(x + 20, y + 23, 8, 2); ctx.fillRect(x + 23, y + 20, 2, 8);
          }
        }
      }
    }

    drawOverlays(now) {
      const o = this.overlay;
      this.drawTileSet(o.danger, 'rgb(255 80 40 / 0.20)', 'rgb(255 110 60 / 0.55)', 'grid');
      this.drawTileSet(o.starts, 'rgb(70 140 255 / 0.30)', 'rgb(170 210 255 / 0.95)', 'dots');
      this.drawTileSet(o.move, 'rgb(64 130 255 / 0.36)', 'rgb(150 200 255 / 0.85)', 'dots');
      this.drawTileSet(o.attack, 'rgb(230 60 40 / 0.36)', 'rgb(255 140 120 / 0.85)', 'stripes');
      this.drawTileSet(o.heal, 'rgb(70 200 90 / 0.36)', 'rgb(160 255 170 / 0.85)', 'plus');
      if (o.targets && o.targets.size) {
        // pulserande ram runt möjliga mål
        const a = this.reducedMotion ? 1 : 0.6 + 0.4 * Math.sin(now / 160);
        this.drawTileSet(o.targets, `rgb(255 70 50 / ${0.25 * a})`, `rgb(255 220 120 / ${a})`, null);
      }
    }

    drawPath() {
      const path = this.overlay.path;
      if (!path || path.length < 2) return;
      const { ctx } = this;
      const pts = path.map((p) => [p.x * TS + TS / 2, p.y * TS + TS / 2]);
      for (const [w, c] of [[10, C.outline], [6, '#ffd060']]) {
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      }
      const [ex, ey] = pts[pts.length - 1];
      const [px, py] = pts[pts.length - 2];
      const ang = Math.atan2(ey - py, ex - px);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);
      ctx.fillStyle = C.outline;
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -10); ctx.lineTo(-6, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd060';
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -6); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    drawUnits(now) {
      const { ctx, b } = this;
      const list = b.units.filter((u) => (u.alive || this.fades.has(u.bid)) && !u.escaped && u.x >= 0);
      const posOf = (u) => this.anims.get(u.bid) || { x: u.x * TS, y: u.y * TS };
      list.sort((a, c) => posOf(a).y - posOf(c).y);
      const showActed = b.phase === 'player' || b.phase === 'prep';
      for (const u of list) {
        const p = posOf(u);
        let alpha = 1;
        const fade = this.fades.get(u.bid);
        if (fade) {
          alpha = Math.max(0, 1 - (now - fade.start) / fade.dur);
          if (alpha <= 0 && !u.alive) continue;
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        // skugga och sidomarkering
        ctx.fillStyle = 'rgb(0 0 0 / 0.35)';
        ctx.beginPath(); ctx.ellipse(p.x + 24, p.y + 42, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = SIDE_COLOR[u.side];
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(p.x + 24, p.y + 42, 15, 5, 0, 0, Math.PI * 2); ctx.stroke();
        if (this.overlay.selected === u.bid) {
          ctx.strokeStyle = '#ffe38a';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(p.x + 24, p.y + 42, 18, 7, 0, 0, Math.PI * 2); ctx.stroke();
        }
        const s = spriteFor(u);
        const done = showActed && u.side === b.phase && u.acted && u.side !== 'enemy';
        const img = done || (u.stun && u.side === 'enemy') ? s.gray : s.normal;
        const sx = Math.round(p.x + (TS - FW) / 2);
        const sy = Math.round(p.y + TS - FH - 4);
        if (u.side === 'enemy') {
          ctx.save();
          ctx.translate(sx + FW, sy);
          ctx.scale(-1, 1);
          ctx.drawImage(img, 0, 0);
          ctx.restore();
        } else {
          ctx.drawImage(img, sx, sy);
        }
        const flash = this.flashes.get(u.bid);
        if (flash && flash > now) {
          ctx.globalAlpha = alpha * 0.7;
          if (u.side === 'enemy') {
            ctx.save();
            ctx.translate(sx + FW, sy);
            ctx.scale(-1, 1);
            ctx.drawImage(s.white, 0, 0);
            ctx.restore();
          } else ctx.drawImage(s.white, sx, sy);
          ctx.globalAlpha = alpha;
        }
        // HP-mätare
        const max = FOE.battle.maxHp(u);
        const pct = Math.max(0, Math.min(1, u.u.hp / max));
        rect(ctx, p.x + 6, p.y + TS - 6, 36, 5, C.outline);
        rect(ctx, p.x + 7, p.y + TS - 5, 34, 3, '#3a1a14');
        rect(ctx, p.x + 7, p.y + TS - 5, Math.round(34 * pct), 3, HP_COLOR[u.side]);
        // status
        if (u.boss) this.drawCrown(p.x + 2, p.y - 4);
        if (u.stun) this.drawStatus(p.x + 34, p.y - 2, 'z', '#ffe38a');
        if (u.dropped) this.drawStatus(p.x + 34, p.y - 2, '!', '#ff9a8a');
        if (u.loot) this.drawStatus(p.x + 2, p.y + 4, '$', '#ffe38a');
        if (this.patterns && u.side !== 'player') this.drawSideMark(p.x + 38, p.y + 30, u.side);
        ctx.restore();
      }
    }

    drawCrown(x, y) {
      const { ctx } = this;
      ctx.fillStyle = C.outline;
      ctx.fillRect(x - 1, y + 2, 14, 8);
      ctx.fillStyle = '#e0b040';
      ctx.fillRect(x, y + 5, 12, 4);
      ctx.fillRect(x, y + 3, 2, 2); ctx.fillRect(x + 5, y + 2, 2, 3); ctx.fillRect(x + 10, y + 3, 2, 2);
      ctx.fillStyle = '#ff6a50';
      ctx.fillRect(x + 5, y + 6, 2, 2);
    }

    drawStatus(x, y, ch, color) {
      const { ctx } = this;
      ctx.fillStyle = C.outline;
      ctx.fillRect(x - 1, y - 1, 12, 12);
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 10, 10);
      ctx.fillStyle = C.outline;
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, x + 5, y + 5.5);
    }

    /** Formmärke för färgblinda: triangel = fiende, cirkel = allierad. */
    drawSideMark(x, y, side) {
      const { ctx } = this;
      ctx.fillStyle = C.outline;
      ctx.strokeStyle = C.outline;
      ctx.beginPath();
      if (side === 'enemy') { ctx.moveTo(x, y - 5); ctx.lineTo(x + 6, y + 5); ctx.lineTo(x - 6, y + 5); ctx.closePath(); }
      else ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = SIDE_COLOR[side];
      ctx.beginPath();
      if (side === 'enemy') { ctx.moveTo(x, y - 3); ctx.lineTo(x + 4, y + 4); ctx.lineTo(x - 4, y + 4); ctx.closePath(); }
      else ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    /** Skymning och natt (stängs av i högkontrastläget). */
    drawTint() {
      if (this.highContrast) return;
      const { ctx, b } = this;
      const tint = { dusk: 'rgb(255 120 50 / 0.14)', night: 'rgb(20 30 90 / 0.32)', dawn: 'rgb(255 200 160 / 0.08)' }[b.timeOfDay];
      if (!tint) return;
      ctx.fillStyle = tint;
      ctx.fillRect(0, -MT, b.w * TS, b.h * TS + MT);
    }

    drawCursor(now) {
      const c = this.overlay.cursor;
      if (!c) return;
      const { ctx } = this;
      const x = c.x * TS;
      const y = c.y * TS;
      const o = this.reducedMotion ? 0 : Math.round((Math.sin(now / 180) + 1) * 1.5);
      const L = 12;
      for (const [w, col] of [[5, C.outline], [3, '#ffe38a']]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(x - o, y + L - o); ctx.lineTo(x - o, y - o); ctx.lineTo(x + L - o, y - o);
        ctx.moveTo(x + TS - L + o, y - o); ctx.lineTo(x + TS + o, y - o); ctx.lineTo(x + TS + o, y + L - o);
        ctx.moveTo(x + TS + o, y + TS - L + o); ctx.lineTo(x + TS + o, y + TS + o); ctx.lineTo(x + TS - L + o, y + TS + o);
        ctx.moveTo(x + L - o, y + TS + o); ctx.lineTo(x - o, y + TS + o); ctx.lineTo(x - o, y + TS - L + o);
        ctx.stroke();
      }
    }

    drawPulses(now) {
      const { ctx, b } = this;
      this.pulses = this.pulses.filter((p) => now - p.t0 < p.dur);
      for (const p of this.pulses) {
        const k = (now - p.t0) / p.dur;
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = p.color;
        for (const i of p.tiles) ctx.fillRect((i % b.w) * TS, Math.floor(i / b.w) * TS, TS, TS);
        ctx.globalAlpha = 1;
      }
    }

    drawFloaters(now) {
      const { ctx } = this;
      this.floaters = this.floaters.filter((f) => now - f.t0 < f.dur);
      for (const f of this.floaters) {
        const k = (now - f.t0) / f.dur;
        const rise = this.reducedMotion ? 0 : k * 18;
        const size = f.kind === 'crit' ? 20 : f.kind === 'info' ? 11 : 15;
        ctx.font = `900 ${size}px "Courier New", ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const x = f.x * TS + TS / 2;
        const y = f.y * TS + 8 - rise;
        ctx.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1;
        ctx.lineWidth = 4;
        ctx.strokeStyle = C.outline;
        ctx.strokeText(f.text, x, y);
        ctx.fillStyle = { damage: '#ffffff', crit: '#ffb040', miss: '#c8c8d8', heal: '#8aff8a', info: '#ffe38a' }[f.kind] || '#fff';
        ctx.fillText(f.text, x, y);
        ctx.globalAlpha = 1;
      }
    }
  }

  FOE.battleRenderer = { BattleView, portraitDef, TILE: TS, MARGIN_TOP: MT };
})(window.FOE = window.FOE || {});
