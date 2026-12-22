/**
 * battleRenderer.js – Ritar stridsscenen på en canvas (konceptbild 5, 8 och 15).
 *
 * Rakt ovanifrån med lätt 3/4-perspektiv (designbeslut fråga 15). Canvasen täcker
 * hela stridsytan: själva kartan ligger i mitten och omges av skog, stenar och
 * stigar som bara är dekor (som i konceptbilderna, där panelerna ligger ovanpå
 * skogen runt slagfältet).
 *
 * Bakgrunden (mark, stigar, vatten, träd, murar, ruiner, berg, dagsljus och väder)
 * målas en gång per strid och storlek, i full skärmupplösning, i två lager: mark
 * och föremål. Bildfiler ur assets/ (js/assetLoader.js) används där de finns,
 * annars kodgrafiken. Varje bildruta ritar sedan ovanpå: element-rutor,
 * kistor, markeringar (blå förflyttning, röd attack, grön läkning, Danger Zone),
 * väg-pil, "spöke" på rutan man pekar på, enheter med HP-mätare, ikoner över
 * fiender som går att anfalla, siktmarkering, markör, regn och flytande siffror.
 *
 * Koordinater: "logiska" pixlar där en ruta är 48x48 och kartan börjar MT pixlar
 * ned (plats för figurer och träd i översta raden). layout() bestämmer skala och
 * placering i fönstret.
 *
 * Mönster (inställningen Färgblindmönster): prickar på förflyttning, streck på
 * attack, rutnät på Danger Zone, och formmärken på fiender och allierade.
 */
(function (FOE) {
  'use strict';

  const R = FOE.renderer;
  const D = FOE.data;
  const TS = 48;
  const MT = 14;
  const FW = 40;
  const FH = 56;
  const TAU = Math.PI * 2;

  const PAL = {
    outline: '#120e08',
    grass: ['#27451b', '#335a22', '#3f6c29', '#4d7f31', '#64983d', '#86b550', '#a8cf6a'],
    dirt: ['#4e3520', '#6b4b2c', '#87623a', '#a07a4a', '#b9945f', '#d2b27c'],
    stone: ['#34332f', '#4a4843', '#64615a', '#7f7b71', '#9b968a', '#b8b3a5', '#d6d1c2'],
    moss: ['#2f4a22', '#456a2e', '#5f8a3a'],
    canopy: ['#142a14', '#1f3f1c', '#2d5a26', '#3f7731', '#5a9640', '#7db352'],
    pine: ['#0f2219', '#173326', '#214a35', '#2d6044', '#417a55', '#5f9a6a'],
    bark: ['#2a1a0e', '#4a3019', '#6b4624', '#8a6034'],
    water: ['#173a63', '#215083', '#2f68a3', '#4a88c2', '#7fb4e0', '#d4ecfa'],
    rock: ['#3e362c', '#5a4e40', '#776854', '#94836a', '#b3a286', '#d4c6a8'],
  };
  const SIDE = { player: '#58b4ff', enemy: '#ff5a46', ally: '#62dd62', captive: '#d8d0b8' };
  const HP_FILL = { player: ['#9ee2ff', '#3a9ae0'], enemy: ['#ffb09a', '#d63c28'], ally: ['#b4f5a4', '#3aa03a'], captive: ['#f0e8d0', '#a89c80'] };

  const rnd32 = (seed) => R.mulberry32(seed >>> 0);
  const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
  const ellipse = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); g.fill(); };
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  /* ======================================================================
     Mark
     ====================================================================== */
  function tuft(g, x, y, rnd, tones = PAL.grass) {
    const c = rnd();
    g.fillStyle = c < 0.35 ? tones[1] : c < 0.75 ? tones[3] : c < 0.93 ? tones[4] : tones[5];
    g.fillRect(x, y, 1, 2.6);
    g.fillRect(x - 1.3, y + 0.9, 1, 1.8);
    g.fillRect(x + 1.3, y + 0.6, 1, 2.1);
  }

  function paintGround(g, ext, rnd) {
    const area = ext.w * ext.h;
    g.fillStyle = PAL.grass[2];
    g.fillRect(ext.x, ext.y, ext.w, ext.h);
    // mjuka fläckar i två skalor
    for (let i = 0; i < area / 2600; i++) {
      const r = 14 + rnd() * 40;
      g.fillStyle = rnd() < 0.5 ? 'rgb(140 190 80 / 0.10)' : 'rgb(15 40 10 / 0.13)';
      ellipse(g, ext.x + rnd() * ext.w, ext.y + rnd() * ext.h, r * 1.5, r);
    }
    for (let i = 0; i < area / 900; i++) {
      const r = 4 + rnd() * 9;
      g.fillStyle = rnd() < 0.5 ? 'rgb(160 210 90 / 0.12)' : 'rgb(20 50 15 / 0.14)';
      ellipse(g, ext.x + rnd() * ext.w, ext.y + rnd() * ext.h, r * 1.4, r);
    }
    // grässtrån
    for (let i = 0; i < area / 38; i++) tuft(g, ext.x + rnd() * ext.w, ext.y + rnd() * ext.h, rnd);
    // blomklungor och småsten
    for (let i = 0; i < area / 2400; i++) {
      const x = ext.x + rnd() * ext.w;
      const y = ext.y + rnd() * ext.h;
      const col = ['#f4e46a', '#f6f2ea', '#c99ae8', '#ff9f80', '#9fd0ff'][Math.floor(rnd() * 5)];
      for (let k = 0; k < 3 + rnd() * 4; k++) {
        const fx = x + (rnd() - 0.5) * 9;
        const fy = y + (rnd() - 0.5) * 6;
        g.fillStyle = PAL.grass[1];
        g.fillRect(fx, fy + 1, 1, 1.4);
        g.fillStyle = col;
        g.fillRect(fx - 0.6, fy - 0.6, 1.6, 1.6);
      }
    }
    for (let i = 0; i < area / 3000; i++) {
      const x = ext.x + rnd() * ext.w;
      const y = ext.y + rnd() * ext.h;
      g.fillStyle = 'rgb(0 0 0 / 0.25)';
      ellipse(g, x + 0.8, y + 0.9, 2.4, 1.3);
      g.fillStyle = PAL.stone[4];
      ellipse(g, x, y, 2.2, 1.4);
      g.fillStyle = PAL.stone[6];
      g.fillRect(x - 1.2, y - 1, 1.2, 0.8);
    }
  }

  /** Jordfläckar i gräset (bara utseende). */
  function dirtPatch(g, x, y, r, rnd) {
    const blobs = [];
    for (let i = 0; i < 5; i++) blobs.push([x + (rnd() - 0.5) * r * 1.6, y + (rnd() - 0.5) * r * 0.9, r * (0.45 + rnd() * 0.35)]);
    g.fillStyle = PAL.dirt[1];
    for (const [bx, by, br] of blobs) ellipse(g, bx, by, br * 1.25 + 1, br + 1);
    g.fillStyle = PAL.dirt[3];
    for (const [bx, by, br] of blobs) ellipse(g, bx, by, br * 1.25, br);
    g.fillStyle = PAL.dirt[4];
    for (const [bx, by, br] of blobs) ellipse(g, bx - br * 0.2, by - br * 0.25, br * 0.7, br * 0.5);
    for (let i = 0; i < r; i++) tuft(g, x + (rnd() - 0.5) * r * 2.2, y + (rnd() - 0.5) * r * 1.3, rnd);
  }

  /* ---------- Stigar och vatten: organiska former av överlappande cirklar ---------- */
  function pathCircles(set, w, h, rnd, { base, jitter, extend }) {
    const has = (x, y) => set.has(`${x},${y}`);
    const out = [];
    const cx = (x) => x * TS + TS / 2;
    const cy = (y) => MT + y * TS + TS / 2;
    const run = (x0, y0, x1, y1) => {
      const steps = 6;
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        out.push({ x: x0 + (x1 - x0) * k + (rnd() - 0.5) * jitter, y: y0 + (y1 - y0) * k + (rnd() - 0.5) * jitter, r: base * (0.85 + rnd() * 0.3) });
      }
    };
    for (const key of set) {
      const [x, y] = key.split(',').map(Number);
      out.push({ x: cx(x) + (rnd() - 0.5) * jitter, y: cy(y) + (rnd() - 0.5) * jitter, r: base * (0.9 + rnd() * 0.25) });
      if (has(x + 1, y)) run(cx(x), cy(y), cx(x + 1), cy(y));
      if (has(x, y + 1)) run(cx(x), cy(y), cx(x), cy(y + 1));
      // vid kartkanten fortsätter stigen ut i dekoren
      if (extend) {
        if (x === 0) run(cx(x), cy(y), cx(x) - TS * extend, cy(y) + (rnd() - 0.5) * 20);
        if (x === w - 1) run(cx(x), cy(y), cx(x) + TS * extend, cy(y) + (rnd() - 0.5) * 20);
        if (y === 0) run(cx(x), cy(y), cx(x) + (rnd() - 0.5) * 20, cy(y) - TS * extend);
        if (y === h - 1) run(cx(x), cy(y), cx(x) + (rnd() - 0.5) * 20, cy(y) + TS * extend);
      }
    }
    return out;
  }

  function paintRoads(g, set, w, h, rnd) {
    if (!set.size) return;
    const cs = pathCircles(set, w, h, rnd, { base: 15, jitter: 6, extend: 4 });
    g.fillStyle = 'rgb(30 20 8 / 0.35)';
    for (const c of cs) circle(g, c.x + 0.6, c.y + 1.4, c.r + 2.6);
    g.fillStyle = PAL.dirt[1];
    for (const c of cs) circle(g, c.x, c.y, c.r + 1.6);
    g.fillStyle = PAL.dirt[3];
    for (const c of cs) circle(g, c.x, c.y, c.r);
    g.fillStyle = PAL.dirt[4];
    for (const c of cs) circle(g, c.x - 1.5, c.y - 2, c.r * 0.55);
    // hjulspår, grus och småsten
    for (const c of cs) {
      if (rnd() < 0.5) {
        g.fillStyle = 'rgb(70 45 20 / 0.35)';
        g.fillRect(c.x - 6, c.y - 4 + rnd() * 2, 7 + rnd() * 6, 0.9);
        g.fillRect(c.x - 4, c.y + 4 + rnd() * 2, 7 + rnd() * 6, 0.9);
      }
      for (let i = 0; i < 4; i++) {
        const px = c.x + (rnd() - 0.5) * c.r * 1.4;
        const py = c.y + (rnd() - 0.5) * c.r * 1.4;
        g.fillStyle = rnd() < 0.5 ? PAL.dirt[2] : PAL.dirt[5];
        g.fillRect(px, py, 1.6, 1.1);
      }
    }
    // grästuvor som växer in över kanten
    for (const c of cs) {
      for (let i = 0; i < 3; i++) {
        const a = rnd() * TAU;
        tuft(g, c.x + Math.cos(a) * (c.r + 0.5), c.y + Math.sin(a) * (c.r + 0.5) - 1, rnd);
      }
    }
  }

  function paintWater(g, set, w, h, rnd) {
    if (!set.size) return;
    const cs = pathCircles(set, w, h, rnd, { base: 26, jitter: 4, extend: 3 });
    g.fillStyle = PAL.dirt[0];
    for (const c of cs) circle(g, c.x, c.y, c.r + 4);
    g.fillStyle = PAL.dirt[2];
    for (const c of cs) circle(g, c.x, c.y, c.r + 2.4);
    g.fillStyle = PAL.water[1];
    for (const c of cs) circle(g, c.x, c.y, c.r);
    g.fillStyle = PAL.water[2];
    for (const c of cs) circle(g, c.x - 2, c.y - 3, c.r * 0.7);
    g.fillStyle = 'rgb(255 255 255 / 0.10)';
    for (const c of cs) circle(g, c.x - 4, c.y - 6, c.r * 0.35);
    for (const c of cs) {
      if (rnd() < 0.6) {
        g.fillStyle = rnd() < 0.5 ? PAL.water[4] : PAL.water[5];
        g.fillRect(c.x + (rnd() - 0.5) * c.r, c.y + (rnd() - 0.5) * c.r, 5 + rnd() * 6, 0.9);
      }
    }
  }

  function paintPuddle(g, x, y, rnd) {
    const cx = x + TS / 2 + (rnd() - 0.5) * 6;
    const cy = y + TS / 2 + 2 + (rnd() - 0.5) * 4;
    const blobs = [[0, 0, 15, 9], [-8 + rnd() * 4, -3, 9, 6], [9 - rnd() * 4, 3, 9, 6]];
    g.fillStyle = PAL.dirt[1];
    for (const [dx, dy, rx, ry] of blobs) ellipse(g, cx + dx, cy + dy, rx + 2, ry + 2);
    g.fillStyle = PAL.water[1];
    for (const [dx, dy, rx, ry] of blobs) ellipse(g, cx + dx, cy + dy, rx, ry);
    g.fillStyle = PAL.water[3];
    for (const [dx, dy, rx, ry] of blobs) ellipse(g, cx + dx - 1, cy + dy - 1.5, rx * 0.6, ry * 0.5);
    g.fillStyle = PAL.water[5];
    g.fillRect(cx - 8, cy - 3, 6, 1);
    g.fillRect(cx + 3, cy + 2, 4, 0.9);
    g.fillRect(cx - 2, cy - 5, 2, 0.8);
  }

  /* ---------- Stengolv (ruin och fort) ---------- */
  function flagstones(g, x, y, rnd, tones, open) {
    g.fillStyle = tones[1];
    g.fillRect(x, y, TS, TS);
    let yy = 0;
    while (yy < TS) {
      const rh = Math.min(TS - yy, 9 + Math.floor(rnd() * 6));
      let xx = -Math.floor(rnd() * 10);
      while (xx < TS) {
        const rw = 10 + Math.floor(rnd() * 10);
        const sx = Math.max(0, xx);
        const sw = Math.min(TS, xx + rw) - sx;
        if (sw > 1) {
          const tone = rnd();
          g.fillStyle = tone < 0.3 ? tones[3] : tone < 0.8 ? tones[4] : tones[5];
          g.fillRect(x + sx + 0.7, y + yy + 0.7, sw - 1.4, rh - 1.4);
          g.fillStyle = tones[6] || tones[5];
          g.fillRect(x + sx + 0.7, y + yy + 0.7, sw - 1.4, 0.8);
          g.fillStyle = tones[2];
          g.fillRect(x + sx + 0.7, y + yy + rh - 1.5, sw - 1.4, 0.8);
        }
        xx += rw;
      }
      yy += rh;
    }
    // mossa och gräs i fogarna
    for (let i = 0; i < 10; i++) {
      g.fillStyle = PAL.moss[Math.floor(rnd() * 3)];
      g.fillRect(x + rnd() * 44, y + rnd() * 44, 2 + rnd() * 3, 1.2);
    }
    for (let i = 0; i < 4; i++) tuft(g, x + 2 + rnd() * 44, y + 2 + rnd() * 42, rnd);
    // mjuka kanter mot gräset
    if (open) {
      for (const [side, ok] of Object.entries(open)) {
        if (!ok) continue;
        for (let i = 0; i < 9; i++) {
          const k = rnd() * TS;
          const px = side === 'w' ? x + rnd() * 3 : side === 'e' ? x + TS - rnd() * 3 : x + k;
          const py = side === 'n' ? y + rnd() * 3 : side === 's' ? y + TS - rnd() * 3 : y + k;
          tuft(g, px, py, rnd);
        }
      }
    }
    // spricka
    if (rnd() < 0.6) {
      g.strokeStyle = 'rgb(20 18 14 / 0.55)';
      g.lineWidth = 0.7;
      g.beginPath();
      let cx = x + 8 + rnd() * 30;
      let cy = y + 4;
      g.moveTo(cx, cy);
      for (let i = 0; i < 6; i++) { cx += (rnd() - 0.5) * 7; cy += 3 + rnd() * 4; g.lineTo(cx, cy); }
      g.stroke();
    }
  }

  /* ======================================================================
     Höga föremål (ritas i radordning så att de överlappar raden ovanför)
     ====================================================================== */
  function shadowBlob(g, x, y, rx, ry, a = 0.35) {
    g.fillStyle = `rgb(8 20 6 / ${a})`;
    ellipse(g, x, y, rx, ry);
  }

  function leafTree(g, cx, by, r, rnd) {
    shadowBlob(g, cx + r * 0.35, by + 1, r * 1.15, r * 0.42);
    // stam och rötter
    const th = r * 0.95;
    g.fillStyle = PAL.outline;
    g.fillRect(cx - 3.4, by - th - 1, 6.8, th + 1.5);
    g.fillStyle = PAL.bark[2];
    g.fillRect(cx - 2.6, by - th, 5.2, th);
    g.fillStyle = PAL.bark[1];
    g.fillRect(cx + 0.6, by - th, 2, th);
    g.fillStyle = PAL.bark[3];
    g.fillRect(cx - 2.2, by - th, 1, th - 2);
    g.fillStyle = PAL.bark[1];
    g.fillRect(cx - 5, by - 1.6, 3, 1.8);
    g.fillRect(cx + 2.2, by - 1.4, 3.2, 1.6);
    // krona
    const ccy = by - th - r * 0.72;
    const blobs = [[0, -r * 0.18, r * 0.62]];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd() * 0.5;
      blobs.push([Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.36, r * (0.4 + rnd() * 0.14)]);
    }
    g.fillStyle = PAL.outline;
    for (const [dx, dy, br] of blobs) circle(g, cx + dx, ccy + dy, br + 1.3);
    g.fillStyle = PAL.canopy[1];
    for (const [dx, dy, br] of blobs) circle(g, cx + dx, ccy + dy, br);
    g.fillStyle = PAL.canopy[2];
    for (const [dx, dy, br] of blobs) circle(g, cx + dx - br * 0.14, ccy + dy - br * 0.16, br * 0.84);
    g.fillStyle = PAL.canopy[3];
    for (const [dx, dy, br] of blobs) if (dx <= r * 0.2 && dy <= r * 0.1) circle(g, cx + dx - br * 0.28, ccy + dy - br * 0.3, br * 0.56);
    g.fillStyle = PAL.canopy[4];
    for (const [dx, dy, br] of blobs) if (dx <= 0 && dy <= 0) circle(g, cx + dx - br * 0.38, ccy + dy - br * 0.42, br * 0.3);
    // bladklungor
    for (let i = 0; i < r * 1.6; i++) {
      const a = rnd() * TAU;
      const d = rnd() * r * 0.85;
      const lx = cx + Math.cos(a) * d;
      const ly = ccy + Math.sin(a) * d * 0.8;
      const lit = lx < cx && ly < ccy;
      g.fillStyle = lit ? PAL.canopy[5] : PAL.canopy[0];
      g.fillRect(lx, ly, lit ? 1.5 : 1.7, lit ? 1 : 1.2);
    }
  }

  function pineTree(g, cx, by, h, rnd) {
    const w = h * 0.52;
    shadowBlob(g, cx + w * 0.4, by + 0.5, w * 0.8, w * 0.28);
    g.fillStyle = PAL.outline;
    g.fillRect(cx - 2.2, by - 7, 4.4, 7.5);
    g.fillStyle = PAL.bark[2];
    g.fillRect(cx - 1.5, by - 7, 3, 7);
    const tiers = 4;
    for (let i = 0; i < tiers; i++) {
      const k = i / tiers;
      const tw = w * (1 - k * 0.68);
      const base = by - 5 - h * k * 0.78;
      const top = base - h * 0.42;
      const jag = (side) => {
        const pts = [];
        const steps = 4;
        for (let s = 0; s <= steps; s++) {
          const t2 = s / steps;
          const px = cx + side * tw / 2 * (1 - t2);
          const py = base - (base - top) * t2;
          pts.push([px + (s % 2 ? side * 1.6 : 0), py + (s % 2 ? 1.4 : 0)]);
        }
        return pts;
      };
      const left = jag(-1);
      const right = jag(1).reverse();
      const poly = [...left, ...right];
      g.fillStyle = PAL.outline;
      g.beginPath();
      poly.forEach(([px, py], j) => (j ? g.lineTo(px, py + 1.2) : g.moveTo(px - 1, py + 1.2)));
      g.closePath();
      g.fill();
      g.fillStyle = PAL.pine[2];
      g.beginPath();
      poly.forEach(([px, py], j) => (j ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.closePath();
      g.fill();
      // mörk högersida
      g.fillStyle = PAL.pine[1];
      g.beginPath();
      g.moveTo(cx, top + 1);
      right.forEach(([px, py]) => g.lineTo(px, py));
      g.lineTo(cx, base);
      g.closePath();
      g.fill();
      // ljus vänsterkant
      g.fillStyle = PAL.pine[4];
      g.beginPath();
      g.moveTo(cx - 0.5, top + 2);
      g.lineTo(cx - tw * 0.36, base - 1.5);
      g.lineTo(cx - tw * 0.18, base - 1.5);
      g.closePath();
      g.fill();
      g.fillStyle = PAL.pine[0];
      g.fillRect(cx - tw * 0.4, base - 0.6, tw * 0.8, 0.8);
    }
    g.fillStyle = PAL.pine[5];
    for (let i = 0; i < 5; i++) g.fillRect(cx - w * 0.3 + rnd() * w * 0.3, by - 8 - rnd() * h * 0.8, 1.2, 0.9);
  }

  function bush(g, cx, by, r, rnd) {
    shadowBlob(g, cx + 1.5, by + 0.5, r * 1.2, r * 0.4, 0.3);
    const blobs = [[0, -r * 0.6, r * 0.7], [-r * 0.6, -r * 0.4, r * 0.55], [r * 0.6, -r * 0.4, r * 0.55]];
    g.fillStyle = PAL.outline;
    for (const [dx, dy, br] of blobs) circle(g, cx + dx, by + dy, br + 1);
    g.fillStyle = PAL.canopy[2];
    for (const [dx, dy, br] of blobs) circle(g, cx + dx, by + dy, br);
    g.fillStyle = PAL.canopy[4];
    for (const [dx, dy, br] of blobs) circle(g, cx + dx - br * 0.3, by + dy - br * 0.35, br * 0.45);
    if (rnd() < 0.3) {
      g.fillStyle = '#d84a4a';
      for (let i = 0; i < 3; i++) g.fillRect(cx + (rnd() - 0.5) * r * 1.4, by - r * (0.3 + rnd() * 0.6), 1.3, 1.3);
    }
  }

  function boulder(g, cx, by, r, rnd) {
    shadowBlob(g, cx + r * 0.4, by, r * 1.1, r * 0.4, 0.35);
    const pts = [];
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      pts.push([cx + Math.cos(a) * r * (0.85 + rnd() * 0.25), by - 1 + Math.sin(a) * r * (0.75 + rnd() * 0.2)]);
    }
    g.fillStyle = PAL.outline;
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineWidth = 2; g.strokeStyle = PAL.outline; g.stroke();
    g.fillStyle = PAL.stone[3];
    g.fill();
    g.fillStyle = PAL.stone[5];
    g.beginPath(); g.moveTo(pts[1][0] + 1, pts[1][1] + 1); g.lineTo(pts[3][0], pts[3][1] + 1); g.lineTo(cx - r * 0.1, by - r * 0.2); g.closePath(); g.fill();
    g.fillStyle = PAL.stone[2];
    g.beginPath(); g.moveTo(pts[4][0], pts[4][1]); g.lineTo(pts[6][0], pts[6][1]); g.lineTo(cx + r * 0.2, by - 1); g.closePath(); g.fill();
    g.fillStyle = PAL.moss[1];
    g.fillRect(cx - r * 0.5, by - r * 0.9, r * 0.5, 1.2);
  }

  function mountain(g, x, y, rnd) {
    const by = y + TS - 2;
    shadowBlob(g, x + 28, by, 24, 6, 0.4);
    const peaks = [
      { cx: x + 16 + rnd() * 4, h: 40 + rnd() * 8, w: 20 },
      { cx: x + 32 + rnd() * 4, h: 30 + rnd() * 10, w: 17 },
    ];
    for (const p of peaks) {
      const top = by - p.h;
      const ridge = [[p.cx - p.w, by], [p.cx - p.w * 0.55, by - p.h * 0.45 + rnd() * 3], [p.cx - p.w * 0.2, top + 4 + rnd() * 3], [p.cx, top], [p.cx + p.w * 0.3, top + 6 + rnd() * 3], [p.cx + p.w * 0.6, by - p.h * 0.5], [p.cx + p.w, by]];
      g.fillStyle = PAL.outline;
      g.beginPath(); ridge.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath();
      g.lineWidth = 2; g.strokeStyle = PAL.outline; g.stroke();
      g.fillStyle = PAL.rock[2];
      g.fill();
      // ljus sida
      g.fillStyle = PAL.rock[4];
      g.beginPath(); g.moveTo(p.cx, top); g.lineTo(ridge[1][0] + 2, ridge[1][1]); g.lineTo(p.cx - p.w * 0.5, by); g.lineTo(p.cx - 2, by - p.h * 0.3); g.closePath(); g.fill();
      g.fillStyle = PAL.rock[5];
      g.beginPath(); g.moveTo(p.cx, top); g.lineTo(ridge[2][0] + 1, ridge[2][1] + 2); g.lineTo(p.cx - 1, top + p.h * 0.35); g.closePath(); g.fill();
      // skuggsida
      g.fillStyle = PAL.rock[1];
      g.beginPath(); g.moveTo(p.cx + 1, top + 2); g.lineTo(ridge[5][0], ridge[5][1]); g.lineTo(p.cx + p.w, by); g.lineTo(p.cx + 3, by); g.closePath(); g.fill();
      // skrevor
      g.strokeStyle = PAL.rock[0];
      g.lineWidth = 0.8;
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        const sx = p.cx + (rnd() - 0.5) * p.w;
        g.moveTo(sx, by - p.h * (0.2 + rnd() * 0.4));
        g.lineTo(sx + (rnd() - 0.5) * 5, by - 2);
        g.stroke();
      }
    }
    for (let i = 0; i < 6; i++) tuft(g, x + 4 + rnd() * 40, by - rnd() * 4, rnd);
  }

  function wallBlock(g, x, y, rnd, conn) {
    const H = 20;
    const top = y - H;
    // framsida (syns bara om rutan nedanför inte också är mur)
    if (!conn.s) {
      const fy = y + TS - H;
      g.fillStyle = PAL.stone[2];
      g.fillRect(x, fy, TS, H);
      for (let row = 0; row < 3; row++) {
        const yy = fy + row * 6.7;
        let bx = row % 2 ? -6 : 0;
        while (bx < TS) {
          const bw = 11 + Math.floor(rnd() * 5);
          const sx = Math.max(0, bx);
          const sw = Math.min(TS, bx + bw) - sx;
          g.fillStyle = rnd() < 0.5 ? PAL.stone[3] : PAL.stone[4];
          g.fillRect(x + sx + 0.6, yy + 0.6, sw - 1.2, 5.5);
          g.fillStyle = PAL.stone[5];
          g.fillRect(x + sx + 0.6, yy + 0.6, sw - 1.2, 0.8);
          bx += bw;
        }
      }
      g.fillStyle = 'rgb(0 0 0 / 0.25)';
      g.fillRect(x, fy + H - 5, TS, 5);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = PAL.moss[Math.floor(rnd() * 3)];
        g.fillRect(x + rnd() * 42, fy + rnd() * 4, 3 + rnd() * 4, 1.4);
      }
      shadowBlob(g, x + TS / 2 + 4, y + TS + 1, TS * 0.55, 3, 0.3);
    }
    // ovansida (rutans fotavtryck lyft H pixlar)
    g.fillStyle = PAL.stone[3];
    g.fillRect(x, top, TS, TS);
    for (let i = 0; i < 7; i++) {
      g.fillStyle = rnd() < 0.5 ? PAL.stone[4] : PAL.stone[5];
      g.fillRect(x + 2 + rnd() * 36, top + 2 + rnd() * 40, 6 + rnd() * 6, 4 + rnd() * 3);
    }
    for (let i = 0; i < 5; i++) {
      g.fillStyle = PAL.moss[Math.floor(rnd() * 3)];
      g.fillRect(x + rnd() * 42, top + rnd() * 42, 3 + rnd() * 3, 1.6);
    }
    g.fillStyle = PAL.outline;
    if (!conn.n) g.fillRect(x, top, TS, 1.4);
    if (!conn.w) g.fillRect(x, top, 1.4, TS + (conn.s ? 0 : H));
    if (!conn.e) g.fillRect(x + TS - 1.4, top, 1.4, TS + (conn.s ? 0 : H));
    if (!conn.s) g.fillRect(x, y + TS - H - 0.7, TS, 1.4);
    if (!conn.s) g.fillRect(x, y + TS - 1, TS, 1.4);
    g.fillStyle = PAL.stone[6];
    if (!conn.n) g.fillRect(x + 1.4, top + 1.4, TS - 2.8, 0.8);
  }

  function column(g, cx, by, h, rnd) {
    shadowBlob(g, cx + 5, by, 10, 3, 0.35);
    const w = 11;
    g.fillStyle = PAL.outline;
    g.fillRect(cx - w / 2 - 1, by - h - 1, w + 2, h + 1.5);
    g.fillStyle = PAL.stone[4];
    g.fillRect(cx - w / 2, by - h, w, h);
    g.fillStyle = PAL.stone[5];
    g.fillRect(cx - w / 2 + 1.5, by - h, 2, h);
    g.fillStyle = PAL.stone[2];
    g.fillRect(cx + w / 2 - 3, by - h, 3, h);
    g.fillStyle = PAL.stone[3];
    for (let i = 1; i < 4; i++) g.fillRect(cx - w / 2, by - h + (h / 4) * i, w, 0.8);
    // avbruten topp
    g.fillStyle = PAL.stone[6];
    g.beginPath();
    g.moveTo(cx - w / 2, by - h);
    g.lineTo(cx - 1, by - h - 3 - rnd() * 2);
    g.lineTo(cx + 2, by - h - 1);
    g.lineTo(cx + w / 2, by - h - 2.5);
    g.lineTo(cx + w / 2, by - h + 1);
    g.lineTo(cx - w / 2, by - h + 1);
    g.closePath();
    g.fill();
    g.fillStyle = PAL.moss[1];
    g.fillRect(cx - w / 2, by - 4, w * 0.6, 1.6);
  }

  function rubble(g, cx, by, rnd) {
    for (let i = 0; i < 4; i++) {
      const x = cx + (rnd() - 0.5) * 16;
      const y = by - rnd() * 6;
      const s = 2.5 + rnd() * 3;
      g.fillStyle = PAL.outline;
      g.fillRect(x - 0.6, y - s - 0.6, s * 1.4 + 1.2, s + 1.2);
      g.fillStyle = PAL.stone[4];
      g.fillRect(x, y - s, s * 1.4, s);
      g.fillStyle = PAL.stone[5];
      g.fillRect(x, y - s, s * 1.4, 0.9);
    }
  }

  function fortPieces(g, x, y, rnd) {
    // låg bröstvärn längs bakkanten och en fana
    const H = 10;
    for (let bx = 0; bx < TS; bx += 12) {
      const w = 9;
      g.fillStyle = PAL.outline;
      g.fillRect(x + bx + 1, y - H - 1, w + 2, H + 5);
      g.fillStyle = PAL.stone[4];
      g.fillRect(x + bx + 2, y - H, w, H + 3);
      g.fillStyle = PAL.stone[5];
      g.fillRect(x + bx + 2, y - H, w, 2.5);
      g.fillStyle = PAL.stone[2];
      g.fillRect(x + bx + 2, y + 1, w, 2);
    }
    g.fillStyle = PAL.outline;
    g.fillRect(x + 39, y - 26, 2.6, 30);
    g.fillStyle = PAL.bark[2];
    g.fillRect(x + 39.5, y - 26, 1.6, 30);
    g.fillStyle = '#a32c2c';
    g.beginPath(); g.moveTo(x + 41, y - 25); g.lineTo(x + 52, y - 22.5); g.lineTo(x + 41, y - 17); g.closePath(); g.fill();
    g.fillStyle = '#e0b040';
    g.fillRect(x + 42, y - 23, 3, 2);
  }

  /* ======================================================================
     Bakgrund
     ====================================================================== */
  const asset = (fn, id) => (FOE.assets ? FOE.assets[fn](id) : null);

  /**
   * Rita en transparent bild (träd, buske, ruin) med fotpunkten (cx, by).
   * Storleken kommer från motivet (FOE.assets.FIT), inte från filens storlek,
   * och stora bilder skalas ned i förväg till exakt skärmstorlek (k = skärm-
   * pixlar per logisk pixel) så att de blir skarpa utan brus.
   */
  function drawPropImg(g, img, cx, by, flip, fit, k) {
    const A = FOE.assets;
    const box = A.fitBox(img, fit || A.FIT.prop, TS);
    const src = A.isSmall(img) ? img : A.scaled(img, box.w * k, box.h * k);
    const top = by - box.h * box.foot;
    if (!flip) { g.drawImage(src, cx - box.w / 2, top, box.w, box.h); return; }
    g.save();
    g.translate(cx, top);
    g.scale(-1, 1);
    g.drawImage(src, -box.w / 2, 0, box.w, box.h);
    g.restore();
  }

  /**
   * Markbild som sömlöst mönster i kartans koordinater. Små bilder (64x64) täcker
   * en ruta; stora texturer (t.ex. 2048 px) täcker flera rutor (FIT.texturePxPerTile).
   */
  function texturePattern(g, img, k) {
    const A = FOE.assets;
    const span = A.textureTiles(img) * TS;
    const ar = img.naturalHeight / img.naturalWidth;
    const src = A.isSmall(img) ? img : A.scaled(img, span * k, span * ar * k);
    const pat = g.createPattern(src, 'repeat');
    const srcW = src.naturalWidth || src.width;
    if (pat && pat.setTransform) pat.setTransform(new DOMMatrix().scale(span / srcW));
    return pat;
  }

  /** Stig eller vatten med texturen innanför samma mjuka form som kodgrafiken. */
  function paintTexturedPath(g, set, w, h, rnd, pat, { base, jitter, extend, shadow, edge, tufts }) {
    if (!set.size || !pat) return;
    const cs = pathCircles(set, w, h, rnd, { base, jitter, extend });
    g.fillStyle = shadow;
    for (const c of cs) circle(g, c.x + 0.6, c.y + 1.4, c.r + 2.6);
    g.fillStyle = edge;
    for (const c of cs) circle(g, c.x, c.y, c.r + 1.6);
    g.fillStyle = pat;
    for (const c of cs) circle(g, c.x, c.y, c.r);
    if (tufts) {
      for (const c of cs) {
        for (let i = 0; i < 3; i++) {
          const a = rnd() * TAU;
          tuft(g, c.x + Math.cos(a) * (c.r + 0.5), c.y + Math.sin(a) * (c.r + 0.5) - 1, rnd);
        }
      }
    }
  }

  /** Enkel kodritad tältduk (reserv för camp_tent). */
  function tentPiece(g, x, y, rnd) {
    shadowBlob(g, x + 26, y + TS - 4, 24, 5, 0.35);
    g.fillStyle = PAL.outline;
    g.beginPath(); g.moveTo(x + 2, y + TS - 3); g.lineTo(x + 24, y + 4); g.lineTo(x + 46, y + TS - 3); g.closePath(); g.fill();
    g.fillStyle = '#c9b48a';
    g.beginPath(); g.moveTo(x + 4, y + TS - 4); g.lineTo(x + 24, y + 7); g.lineTo(x + 44, y + TS - 4); g.closePath(); g.fill();
    g.fillStyle = '#a38d64';
    g.beginPath(); g.moveTo(x + 24, y + 7); g.lineTo(x + 44, y + TS - 4); g.lineTo(x + 28, y + TS - 4); g.closePath(); g.fill();
    g.fillStyle = '#3a2a1a';
    g.beginPath(); g.moveTo(x + 19, y + TS - 4); g.lineTo(x + 24, y + 22 + rnd() * 3); g.lineTo(x + 29, y + TS - 4); g.closePath(); g.fill();
  }

  /**
   * Rita ett urklipp (FOE.assets.FIT.crops) i rektangeln dx, dy, dw, dh.
   * Hela bilden skalas ned i förväg så att urklippet blir skarpt i skärmstorlek.
   */
  function drawCrop(g, img, box, dx, dy, dw, dh, k) {
    const A = FOE.assets;
    const src = A.isSmall(img) ? img : A.scaled(img, (dw * k) / box[2], (dh * k) / box[3]);
    const sw = src.naturalWidth || src.width;
    const sh = src.naturalHeight || src.height;
    g.drawImage(src, box[0] * sw, box[1] * sh, box[2] * sw, box[3] * sh, dx, dy, dw, dh);
  }

  /**
   * Byggnad över flera rutor (data/terrain.js → STRUCTURES), inpassad efter
   * FOE.assets.FIT.structures: motivet fyller rutornas bredd och står på den
   * nedersta raden. rotate: 90 vrider bilden ett kvarts varv medurs.
   */
  function drawStructure(g, img, st, def, k) {
    const A = FOE.assets;
    const id = (def.image || st.id).split('/').pop();
    const rot = def.rotate === 90;
    const cols = rot ? def.h : def.w;
    const rows = rot ? def.w : def.h;
    const box = A.structureBox(img, id, cols, rows, TS);
    const src = A.isSmall(img) ? img : A.scaled(img, box.w * k, box.h * k);
    const x = st.x * TS;
    const y = MT + st.y * TS;
    if (!rot) { g.drawImage(src, x + box.x, y + box.y, box.w, box.h); return; }
    g.save();
    g.translate(x + rows * TS, y);
    g.rotate(Math.PI / 2);
    g.drawImage(src, box.x, box.y, box.w, box.h);
    g.restore();
  }

  /**
   * Dagsljus, väder och nedtoning utanför kartan. atop = bara där lagret redan
   * har pixlar (föremålslagret är genomskinligt mellan träden).
   */
  function finishLayer(g, b, ext, view, atop) {
    const mapW = b.w * TS;
    const mapH = b.h * TS;
    g.save();
    if (atop) g.globalCompositeOperation = 'source-atop';
    g.beginPath();
    g.rect(ext.x - 10, ext.y - 10, ext.w + 20, ext.h + 20);
    roundRect(g, -2, MT - 2, mapW + 4, mapH + 4, 6);
    g.fillStyle = 'rgb(6 12 6 / 0.30)';
    g.fill('evenodd');
    const vg = g.createRadialGradient(mapW / 2, MT + mapH / 2, Math.min(mapW, mapH) * 0.45, mapW / 2, MT + mapH / 2, Math.max(ext.w, ext.h) * 0.75);
    vg.addColorStop(0, 'rgb(0 0 0 / 0)');
    vg.addColorStop(1, 'rgb(0 0 0 / 0.45)');
    g.fillStyle = vg;
    g.fillRect(ext.x, ext.y, ext.w, ext.h);
    // tid på dygnet och väder (inte i högkontrast)
    if (!view.highContrast) {
      const tint = {
        dawn: ['rgb(255 190 160 / 0.10)', 'rgb(255 220 200 / 0.06)'],
        dusk: ['rgb(255 140 60 / 0.16)', 'rgb(110 50 140 / 0.20)'],
        night: ['rgb(10 20 70 / 0.42)', 'rgb(10 15 50 / 0.48)'],
      }[b.timeOfDay];
      if (tint) {
        const lg = g.createLinearGradient(0, ext.y, 0, ext.y + ext.h);
        lg.addColorStop(0, tint[0]);
        lg.addColorStop(1, tint[1]);
        g.fillStyle = lg;
        g.fillRect(ext.x, ext.y, ext.w, ext.h);
      }
      const wx = { rain: 'rgb(20 35 60 / 0.22)', fog: 'rgb(220 226 232 / 0.20)', snow: 'rgb(230 240 255 / 0.18)' }[b.weather];
      if (wx) { g.fillStyle = wx; g.fillRect(ext.x, ext.y, ext.w, ext.h); }
    }
    g.restore();
  }

  /**
   * Bakgrunden i två lager (lagerordningen i stridsvyn):
   *   ground  basmark, stigar, vatten, golv och rutnät – under markeringarna
   *   props   träd, berg, murar, ruiner och byggnader – över markeringarna, under enheterna
   * Varje del använder bildfilen ur assets/ om den finns, annars kodgrafiken.
   */
  function paintBackground(b, seed, ext, view) {
    const { dpr, s, ox, oy } = view;
    const mk = () => {
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(view.cssW * dpr));
      cv.height = Math.max(1, Math.round(view.cssH * dpr));
      const c = cv.getContext('2d');
      c.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
      c.imageSmoothingEnabled = false;
      return [cv, c];
    };
    const [groundCv, g] = mk();
    const [propsCv, gp] = mk();
    const k = dpr * s;
    const rnd = rnd32(seed * 7919 + 17);
    const mapW = b.w * TS;
    const mapH = b.h * TS;
    const tile = (x, y) => (x < 0 || y < 0 || x >= b.w || y >= b.h ? null : b.tiles[y * b.w + x]);
    const biome = D.BIOMES[b.biome] || D.BIOMES.forest;
    const groundImgs = biome.ground.map((id) => asset('tile', id));
    const groundImg = groundImgs[0];
    const groundAlts = groundImgs.slice(1).filter(Boolean);
    const roadImg = asset('tile', 'road');
    const waterImg = asset('tile', 'water');
    const wallImg = biome.wall ? asset('tile', biome.wall) : null;
    const floorImg = biome.floor ? asset('tile', biome.floor) : null;

    const pat = (img) => (img ? texturePattern(g, img, k) : null);
    const roadPat = pat(roadImg);
    const waterPat = pat(waterImg);
    const wallPat = pat(wallImg);
    const floorPat = pat(floorImg);

    // rutor som täcks av en byggnad med egen bild: där ritas ingen kodgrafik
    const covered = new Set();
    const structs = [];
    for (const st of b.structures || []) {
      const def = D.STRUCTURES[st.id];
      const img = def && FOE.assets ? FOE.assets.get(def.image || FOE.assets.keys.structure(st.id)) : null;
      if (!img || !def) continue;
      structs.push({ st, def, img });
      for (let dy = 0; dy < def.h; dy++) for (let dx = 0; dx < def.w; dx++) covered.add(`${st.x + dx},${st.y + dy}`);
    }

    // basmark
    if (groundImg) {
      g.fillStyle = pat(groundImg);
      g.fillRect(ext.x - TS, ext.y - TS, ext.w + TS * 2, ext.h + TS * 2);
      // inslag av varianter (t.ex. gräs med blommor): hela rutor för små
      // rutbilder, mjuka fläckar för stora texturer
      const altPats = groundAlts.map((img) => ({ img, p: pat(img) }));
      const tx0 = Math.floor(ext.x / TS) - 1;
      const tx1 = Math.ceil((ext.x + ext.w) / TS) + 1;
      const ty0 = Math.floor((ext.y - MT) / TS) - 1;
      const ty1 = Math.ceil((ext.y + ext.h - MT) / TS) + 1;
      for (let ty = ty0; altPats.length && ty <= ty1; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          const hr = rnd32(seed * 977 + (ty + 500) * 1013 + (tx + 500) * 7919);
          if (hr() >= 0.14) continue;
          const alt = altPats[Math.floor(hr() * altPats.length)];
          g.fillStyle = alt.p;
          if (FOE.assets.isSmall(alt.img)) g.fillRect(tx * TS, MT + ty * TS, TS, TS);
          else circle(g, tx * TS + TS / 2 + (hr() - 0.5) * 20, MT + ty * TS + TS / 2 + (hr() - 0.5) * 20, TS * (0.55 + hr() * 0.35));
        }
      }
    } else {
      paintGround(g, ext, rnd);
      // jordfläckar: några i dekoren och enstaka på gräsrutor
      for (let i = 0; i < (ext.w * ext.h) / 26000; i++) {
        const x = ext.x + rnd() * ext.w;
        const y = ext.y + rnd() * ext.h;
        if (x > -10 && x < mapW + 10 && y > MT - 10 && y < MT + mapH + 10) continue;
        dirtPatch(g, x, y, 8 + rnd() * 10, rnd);
      }
      for (let y = 0; y < b.h; y++) {
        for (let x = 0; x < b.w; x++) {
          if (tile(x, y) === 'grass' && rnd() < 0.09) dirtPatch(g, x * TS + 24 + (rnd() - 0.5) * 16, MT + y * TS + 26 + (rnd() - 0.5) * 12, 6 + rnd() * 5, rnd);
        }
      }
    }

    // stigar och vatten
    const roads = new Set();
    const water = new Set();
    for (let y = 0; y < b.h; y++) {
      for (let x = 0; x < b.w; x++) {
        const id = tile(x, y);
        if (id === 'road' || id === 'bridge') roads.add(`${x},${y}`);
        if (id === 'water' || id === 'bridge') water.add(`${x},${y}`);
      }
    }
    if (waterPat) {
      paintTexturedPath(g, water, b.w, b.h, rnd, waterPat, { base: 26, jitter: 4, extend: 3, shadow: PAL.dirt[0], edge: PAL.dirt[2], tufts: false });
    } else paintWater(g, water, b.w, b.h, rnd);
    const dryRoads = new Set([...roads].filter((key) => !water.has(key)));
    if (roadPat) {
      paintTexturedPath(g, dryRoads, b.w, b.h, rnd, roadPat, { base: 17, jitter: 6, extend: 4, shadow: 'rgb(30 20 8 / 0.35)', edge: PAL.dirt[1], tufts: !groundImg });
    } else paintRoads(g, dryRoads, b.w, b.h, rnd);

    // urklipp ur byggnadsbilderna för enskilda mur- och fortrutor (FIT.crops)
    const crop = (id) => {
      const c = FOE.assets ? FOE.assets.FIT.crops[id] : null;
      const img = c ? FOE.assets.get(c.key) : null;
      return img ? { img, ...c } : null;
    };
    const fortTower = crop('fort_tower');
    const fortFloor = crop('fort_floor');
    const wallCrops = wallImg ? [] : [crop('wall_a'), crop('wall_b')].filter(Boolean);
    const isFort = (tx, ty) => tile(tx, ty) === 'fort';

    // golv: ruiner, fort, valv, pölar, broar och murar som markrutor (grottor)
    const stoneLike = (tx, ty) => ['ruin', 'fort', 'wall', 'arch'].includes(tile(tx, ty));
    for (let y = 0; y < b.h; y++) {
      for (let x = 0; x < b.w; x++) {
        if (covered.has(`${x},${y}`)) continue;
        const id = tile(x, y);
        const px = x * TS;
        const py = MT + y * TS;
        const r2 = rnd32(seed * 31 + y * 977 + x * 131);
        const open = { n: !stoneLike(x, y - 1), s: !stoneLike(x, y + 1), w: !stoneLike(x - 1, y), e: !stoneLike(x + 1, y) };
        if (['ruin', 'fort', 'arch'].includes(id) && floorPat) { g.fillStyle = floorPat; g.fillRect(px, py, TS, TS); continue; }
        if (id === 'wall' && wallPat) { g.fillStyle = wallPat; g.fillRect(px, py, TS, TS); continue; }
        if (id === 'fort' && (fortTower || fortFloor)) {
          // ensam fortruta: tornkrön; flera i rad: gårdens stenläggning
          const alone = !isFort(x - 1, y) && !isFort(x + 1, y) && !isFort(x, y - 1) && !isFort(x, y + 1);
          const c = (alone && fortTower) || fortFloor || fortTower;
          if (c === fortTower) drawCrop(g, c.img, c.box, px - 3, py - 6, TS + 6, TS + 6, k);
          else drawCrop(g, c.img, c.box, px, py, TS, TS, k);
          continue;
        }
        if (id === 'ruin' || id === 'arch') flagstones(g, px, py, r2, PAL.stone, open);
        if (id === 'fort') flagstones(g, px, py, r2, ['#2e2c28', '#4a4740', '#5e5a52', '#8a857a', '#a39d90', '#bdb7a8', '#dcd6c6'], open);
        if (id === 'puddle') paintPuddle(g, px, py, r2);
        if (id === 'bridge') {
          const vertical = ['water', 'bridge'].includes(tile(x - 1, y)) && ['water', 'bridge'].includes(tile(x + 1, y));
          for (let i = 0; i < 6; i++) {
            g.fillStyle = PAL.outline;
            if (vertical) g.fillRect(px + 4, py + i * 8, 40, 7.5); else g.fillRect(px + i * 8, py + 4, 7.5, 40);
            g.fillStyle = i % 2 ? PAL.bark[3] : '#a87c48';
            if (vertical) g.fillRect(px + 5, py + i * 8 + 0.7, 38, 6); else g.fillRect(px + i * 8 + 0.7, py + 5, 6, 38);
          }
        }
      }
    }

    // byggnader som hör till marken (broar): under markeringarna
    for (const { st, def, img } of structs) if (def.ground) drawStructure(g, img, st, def, k);

    // svagt rutnät över spelplanen (konceptbild 8)
    g.strokeStyle = 'rgb(255 255 230 / 0.07)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let x = 0; x <= b.w; x++) { g.moveTo(x * TS, MT); g.lineTo(x * TS, MT + mapH); }
    for (let y = 0; y <= b.h; y++) { g.moveTo(0, MT + y * TS); g.lineTo(mapW, MT + y * TS); }
    g.stroke();

    // höga föremål i radordning (föremålslagret): kartans terräng + dekor runt kartan
    // träd, berg och buskar efter kartans miljö (data/terrain.js → BIOMES)
    const bt = biome.trees || { pine: 'tree_pine', leaf: 'tree_oak' };
    const trees = { pine: asset('prop', bt.pine), leaf: asset('prop', bt.leaf), dead: asset('prop', 'tree_dead') };
    const anyTree = trees.pine || trees.leaf;
    const treeId = (kind) => (kind === 'pine' ? (trees.pine ? bt.pine : bt.leaf) : (trees.leaf ? bt.leaf : bt.pine));
    const treeImg = (kind) => asset('prop', treeId(kind));
    const pfit = (id) => FOE.assets.FIT.props[id] || FOE.assets.FIT.prop;
    const cluster = biome === D.BIOMES.forest ? asset('prop', 'forest_cluster') : null;
    const bushId = asset('prop', biome.bush || 'bush_rock') ? biome.bush || 'bush_rock' : 'bush_rock';
    const bushImg = asset('prop', bushId);
    const rockId = asset('prop', biome.rock || 'mountain_rock') ? biome.rock || 'mountain_rock' : 'mountain_rock';
    const rockImg = asset('prop', rockId);
    const rockFit = rockImg ? { ...pfit(rockId), size: Math.max(1.2, pfit(rockId).size) } : null;
    const pillarImg = asset('prop', 'pillar_broken');
    const statueImg = asset('prop', 'statue_moss');
    const objs = [];
    for (const { st, def, img } of structs) {
      if (def.ground) continue;
      objs.push({ by: MT + (st.y + def.h) * TS, draw: () => drawStructure(gp, img, st, def, k) });
    }
    // dekor som striden placerar ut (battles.js → props): ändrar inte terrängen
    for (const p of b.props || []) {
      const img = asset('prop', p.id);
      if (!img) continue;
      const by = MT + p.y * TS + TS - 4;
      objs.push({ by, draw: () => drawPropImg(gp, img, p.x * TS + TS / 2, by, p.flip, pfit(p.id), k) });
    }
    for (let y = 0; y < b.h; y++) {
      for (let x = 0; x < b.w; x++) {
        if (covered.has(`${x},${y}`)) continue;
        const id = tile(x, y);
        const px = x * TS;
        const py = MT + y * TS;
        const r2 = rnd32(seed * 131 + y * 7717 + x * 313);
        if (id === 'forest') {
          const kind = r2() < 0.55 ? 'pine' : 'leaf';
          if (cluster && (!anyTree || r2() < 0.5)) {
            const flip = r2() < 0.5;
            objs.push({ by: py + TS - 2, draw: () => drawPropImg(gp, cluster, px + 24, py + TS - 2, flip, pfit('forest_cluster'), k) });
            continue;
          }
          if (anyTree) {
            const img = treeImg(kind);
            const id2 = treeId(kind);
            const flip = r2() < 0.5;
            const jx = (r2() - 0.5) * 6;
            objs.push({ by: py + TS - 4, draw: () => drawPropImg(gp, img, px + 24 + jx, py + TS - 4, flip, pfit(id2), k) });
            continue;
          }
          const spots = [[12 + r2() * 6, 22 + r2() * 4], [32 + r2() * 6, 18 + r2() * 4], [22 + r2() * 6, 40 + r2() * 4]];
          if (r2() < 0.4) spots.push([40 + r2() * 4, 38 + r2() * 4]);
          for (const [sx, sy] of spots) {
            const k = r2() < 0.25 ? (kind === 'pine' ? 'leaf' : 'pine') : kind;
            const size = k === 'pine' ? 30 + r2() * 12 : 11 + r2() * 4;
            objs.push({ by: py + sy, draw: () => (k === 'pine' ? pineTree(gp, px + sx, py + sy, size, r2) : leafTree(gp, px + sx, py + sy, size, r2)) });
          }
        } else if (id === 'mountain') {
          if (rockImg) {
            const flip = r2() < 0.5;
            objs.push({ by: py + TS - 2, draw: () => drawPropImg(gp, rockImg, px + 24, py + TS - 2, flip, rockFit, k) });
          } else objs.push({ by: py + TS - 2, draw: () => mountain(gp, px, py, r2) });
        } else if (id === 'wall') {
          if (wallImg) continue;
          if (wallCrops.length) {
            // murbitar ur ruin_wall, omväxlande vänster och höger del i en rad
            const row = tile(x - 1, y) === 'wall' || tile(x + 1, y) === 'wall';
            const c = wallCrops[row ? x % wallCrops.length : 0];
            const ih = c.img.naturalHeight * c.box[3];
            const iw = c.img.naturalWidth * c.box[2];
            const h = TS * (ih / iw);
            objs.push({ by: py + TS, draw: () => drawCrop(gp, c.img, c.box, px, py + TS - h * c.foot, TS, h, k) });
            continue;
          }
          const same = (tx, ty) => tile(tx, ty) === 'wall';
          objs.push({ by: py + TS, draw: () => wallBlock(gp, px, py, r2, { n: same(x, y - 1), s: same(x, y + 1), w: same(x - 1, y), e: same(x + 1, y) }) });
        } else if (id === 'tent') {
          objs.push({ by: py + TS, draw: () => tentPiece(gp, px, py, r2) });
        } else if (id === 'ruin') {
          const roll = r2();
          if (roll < 0.35) {
            const cx = px + 12 + r2() * 22;
            objs.push({ by: py + 30, draw: () => (pillarImg ? drawPropImg(gp, pillarImg, px + 24, py + TS - 6, false, pfit('pillar_broken'), k) : column(gp, cx, py + 30, 18 + r2() * 10, r2)) });
          } else if (roll < 0.45 && statueImg) {
            objs.push({ by: py + TS - 6, draw: () => drawPropImg(gp, statueImg, px + 24, py + TS - 6, false, pfit('statue_moss'), k) });
          } else if (roll < 0.7) {
            objs.push({ by: py + 40, draw: () => rubble(gp, px + 24, py + 40, r2) });
          }
        } else if (id === 'fort') {
          if (!fortTower && !fortFloor) objs.push({ by: py + 2, draw: () => fortPieces(gp, px, py, r2) });
        } else if (id === 'grass' && r2() < 0.06) {
          const cx = px + 12 + r2() * 24;
          objs.push({ by: py + 30, draw: () => (bushImg ? drawPropImg(gp, bushImg, px + 24, py + 34, false, pfit(bushId), k) : bush(gp, cx, py + 30, 5 + r2() * 2, r2)) });
        }
      }
    }
    // dekor: skog runt kartan, med glest avstånd närmast kanten
    const step = anyTree ? 34 : 20;
    for (let y = Math.floor(ext.y / step) * step; y < ext.y + ext.h + 60; y += step) {
      for (let x = Math.floor(ext.x / step) * step; x < ext.x + ext.w + step; x += step) {
        const jx = x + (rnd() - 0.5) * step;
        const jy = y + (rnd() - 0.5) * step;
        const inside = jx > -18 && jx < mapW + 18 && jy > MT - 4 && jy < MT + mapH + 44;
        if (inside) continue;
        const roll = rnd();
        if (roll < 0.5) {
          const pine = rnd() < 0.45;
          if (anyTree) {
            const dead = rnd() < 0.06 && trees.dead;
            const img = dead ? trees.dead : treeImg(pine ? 'pine' : 'leaf');
            const id2 = dead ? 'tree_dead' : treeId(pine ? 'pine' : 'leaf');
            const flip = rnd() < 0.5;
            objs.push({ by: jy, draw: () => drawPropImg(gp, img, jx, jy, flip, pfit(id2), k) });
            continue;
          }
          const size = pine ? 34 + rnd() * 16 : 13 + rnd() * 6;
          objs.push({ by: jy, draw: () => (pine ? pineTree(gp, jx, jy, size, rnd) : leafTree(gp, jx, jy, size, rnd)) });
        } else if (roll < 0.58) {
          objs.push({ by: jy, draw: () => (bushImg ? drawPropImg(gp, bushImg, jx, jy, false, pfit(bushId), k) : bush(gp, jx, jy, 5 + rnd() * 3, rnd)) });
        } else if (roll < 0.61 && !bushImg) {
          objs.push({ by: jy, draw: () => boulder(gp, jx, jy, 5 + rnd() * 4, rnd) });
        }
      }
    }
    objs.sort((a, c) => a.by - c.by);
    for (const o of objs) o.draw();

    // tona ned dekoren, dagsljus och väder – på båda lagren
    finishLayer(g, b, ext, view, false);
    finishLayer(gp, b, ext, view, true);
    return { ground: groundCv, props: propsCv };
  }

  /* ======================================================================
     Figurer
     ====================================================================== */
  const enemyDefs = new Map();
  /** Porträtt-/figurdefinition för en enhet i striden (hjälte eller fiende). */
  function portraitDef(bu) {
    if (bu.kind === 'hero') return D.ROSTER_BY_ID[bu.ref];
    // bildvariant (variants i fiendemallen): ansiktet i enhetskortet följer figuren på kartan
    const variant = FOE.assets?.variantOf ? FOE.assets.variantOf(bu.ref, bu.bid, bu.art) : 1;
    const key = variant > 1 ? `${bu.ref}#${variant}` : bu.ref;
    if (!enemyDefs.has(key)) {
      const tpl = D.ENEMIES[bu.ref];
      enemyDefs.set(key, { id: `enemy_${bu.ref}`, name: tpl.name || null, element: tpl.element, tags: tpl.tags, look: variant > 1 ? { ...tpl.look, ...(tpl.variantLooks?.[variant] || {}) } : tpl.look, equipment: tpl.equipment, ...(variant > 1 ? { variant } : {}) });
    }
    return enemyDefs.get(key);
  }

  const spriteCache = new Map();
  /**
   * Figur i varianter: vanlig, grå (har agerat/bedövad), vit (träffblixt) och
   * elit (röd ton). Bild-sprites ur assets/ används före kodfiguren; deras
   * varianter görs med blandningslägen (inga pixlar läses, så file:// fungerar).
   * w/h = storlek i logiska pixlar, image = true för bildfiler.
   */
  function spriteFor(bu, k = 1) {
    const variant = bu.kind !== 'hero' && FOE.assets?.variantOf ? FOE.assets.variantOf(bu.ref, bu.bid, bu.art) : 1;
    const img = FOE.assets ? FOE.assets.unitSprite(bu.kind, bu.ref, variant) : null;
    if (img) {
      const A = FOE.assets;
      const boss = bu.kind === 'enemy' && D.ENEMIES[bu.ref]?.boss;
      const artKey = A.unitSpriteKey(bu.kind, bu.ref, variant);
      const base = boss ? A.FIT.boss : A.FIT.sprite;
      const size = A.fitOf(A.FIT.sizes, artKey);
      const fit = size ? { ...base, size } : base;
      const box = A.fitBox(img, fit, TS);
      if (!A.isSmall(img)) box.foot = A.footOf(artKey, box.foot);
      const pw = Math.max(1, Math.round(box.w * k));
      const ph = Math.max(1, Math.round(box.h * k));
      const key = `img:${artKey}@${pw}x${ph}`;
      if (!spriteCache.has(key)) {
        const src = A.isSmall(img) ? img : A.scaled(img, pw, ph);
        spriteCache.set(key, imageSprite(src, box));
      }
      return spriteCache.get(key);
    }
    const def = portraitDef(bu);
    const key = `${bu.kind}:${bu.ref}${def.variant ? `#${def.variant}` : ''}|${bu.u.equipment.weapon?.id || ''}|${bu.u.equipment.shield?.id || ''}`;
    if (!spriteCache.has(key)) {
      const cv = document.createElement('canvas');
      R.drawFigure(cv, def, bu.u.equipment.weapon ? bu.u : { equipment: { ...bu.u.equipment, weapon: { id: def.equipment.weapon } } }, { codeOnly: true });
      const variant = (fn) => {
        const out = document.createElement('canvas');
        out.width = cv.width;
        out.height = cv.height;
        const g = out.getContext('2d');
        g.drawImage(cv, 0, 0);
        const im = g.getImageData(0, 0, out.width, out.height);
        const p = im.data;
        for (let i = 0; i < p.length; i += 4) fn(p, i);
        g.putImageData(im, 0, 0);
        return out;
      };
      const gray = variant((p, i) => {
        const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) * 0.75;
        p[i] = l; p[i + 1] = l; p[i + 2] = l + 6;
      });
      const hurt = variant((p, i) => { p[i] = 255; p[i + 1] = 48; p[i + 2] = 36; });
      const elite = variant((p, i) => { p[i] = Math.min(255, p[i] * 0.8 + 60); p[i + 1] *= 0.72; p[i + 2] *= 0.72; });
      spriteCache.set(key, { normal: cv, gray, hurt, elite, w: FW, h: FH, foot: 1, image: false });
    }
    return spriteCache.get(key);
  }

  /** Varianter av en (redan nedskalad) bild; box = ritmått i logiska pixlar. */
  function imageSprite(img, box) {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const make = (paint) => {
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const g = out.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(img, 0, 0);
      paint(g);
      g.globalCompositeOperation = 'destination-in'; // behåll bildens genomskinlighet
      g.drawImage(img, 0, 0);
      return out;
    };
    const fill = (g, op, color) => { g.globalCompositeOperation = op; g.fillStyle = color; g.fillRect(0, 0, w, h); };
    return {
      normal: img,
      gray: make((g) => { fill(g, 'saturation', '#808080'); fill(g, 'multiply', '#b4b4bc'); }),
      hurt: make((g) => fill(g, 'source-atop', '#ff3024')),
      elite: make((g) => { fill(g, 'multiply', '#ffb0a0'); fill(g, 'source-atop', 'rgb(255 60 40 / 0.12)'); }),
      w: box.w,
      h: box.h,
      foot: box.foot,
      image: true,
    };
  }

  /**
   * Rita en figur med fötterna mitt på rutans nederkant (x, y = rutans hörn i
   * logiska pixlar). facing −1 = spegelvänd (tittar åt vänster).
   */
  function blitSprite(g, im, sp, x, y, facing, lift = 0) {
    const w = sp.w;
    const h = sp.h;
    const left = Math.round(x + (TS - w) / 2);
    const top = Math.round(y + TS - 4 - h * (sp.foot ?? 1) - lift);
    if (facing < 0) {
      g.save();
      g.translate(left + w, top);
      g.scale(-1, 1);
      g.drawImage(im, 0, 0, w, h);
      g.restore();
    } else g.drawImage(im, left, top, w, h);
  }

  /* ---------- Ikoner (svärd, båge, magi, läkning, knuten näve) ---------- */
  function iconSword(g, cx, cy, s, color = '#f2f4f8') {
    const tri = (x1, y1, x2, y2, x3, y3) => { g.beginPath(); g.moveTo(x1 * s, y1 * s); g.lineTo(x2 * s, y2 * s); g.lineTo(x3 * s, y3 * s); g.closePath(); g.fill(); };
    g.save();
    g.translate(cx, cy);
    g.rotate(-Math.PI / 4);
    // hela svärdet (spets −7,3 till knapp +8,4) centrerat i märket, med luft till ringen
    g.translate(0, -0.55 * s);
    g.fillStyle = PAL.outline;
    g.fillRect(-1.6 * s, -4.6 * s, 3.2 * s, 7.2 * s);
    tri(-1.6, -4.5, 1.6, -4.5, 0, -7.3);
    g.fillRect(-4 * s, 2.4 * s, 8 * s, 2.4 * s);
    g.fillRect(-1.4 * s, 4 * s, 2.8 * s, 4.4 * s);
    // klingan med spets
    g.fillStyle = color;
    g.fillRect(-0.9 * s, -4.6 * s, 1.8 * s, 7.2 * s);
    tri(-0.9, -4.55, 0.9, -4.55, 0, -6.4);
    g.fillStyle = '#9aa4b4';
    g.fillRect(0.1 * s, -4.4 * s, 0.8 * s, 6.8 * s);
    g.fillStyle = '#e0b040';
    g.fillRect(-3.4 * s, 2.9 * s, 6.8 * s, 1.4 * s);
    // handtaget i ljust läder och en knapp i guld: syns mot märkets mörka botten
    g.fillStyle = '#c8935a';
    g.fillRect(-0.8 * s, 4.4 * s, 1.6 * s, 2.4 * s);
    g.fillStyle = '#e0b040';
    g.fillRect(-1 * s, 6.6 * s, 2 * s, 1.5 * s);
    g.restore();
  }

  function iconBow(g, cx, cy, s) {
    g.save();
    g.translate(cx, cy);
    g.lineCap = 'round';
    g.strokeStyle = PAL.outline;
    g.lineWidth = 3 * s;
    g.beginPath(); g.arc(-1.5 * s, 0, 6 * s, -1.2, 1.2); g.stroke();
    g.strokeStyle = '#c08a4a';
    g.lineWidth = 1.6 * s;
    g.beginPath(); g.arc(-1.5 * s, 0, 6 * s, -1.2, 1.2); g.stroke();
    g.strokeStyle = '#f2f4f8';
    g.lineWidth = 0.7 * s;
    g.beginPath(); g.moveTo(0.7 * s, -5.6 * s); g.lineTo(0.7 * s, 5.6 * s); g.stroke();
    g.strokeStyle = PAL.outline;
    g.lineWidth = 2.2 * s;
    g.beginPath(); g.moveTo(-5 * s, 0); g.lineTo(5.5 * s, 0); g.stroke();
    g.strokeStyle = '#f2f4f8';
    g.lineWidth = 1 * s;
    g.beginPath(); g.moveTo(-5 * s, 0); g.lineTo(5 * s, 0); g.stroke();
    g.fillStyle = '#f2f4f8';
    g.beginPath(); g.moveTo(7 * s, 0); g.lineTo(4 * s, -2 * s); g.lineTo(4 * s, 2 * s); g.closePath(); g.fill();
    g.restore();
  }

  function iconMagic(g, cx, cy, s) {
    g.save();
    g.translate(cx, cy);
    g.fillStyle = PAL.outline;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2;
      const r = i % 2 ? 2.8 * s : 7 * s;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.fillStyle = '#c8a8ff';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2;
      const r = i % 2 ? 1.8 * s : 5.6 * s;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.fillStyle = '#fff';
    g.fillRect(-0.8 * s, -0.8 * s, 1.6 * s, 1.6 * s);
    g.restore();
  }

  function iconHeal(g, cx, cy, s) {
    g.fillStyle = PAL.outline;
    g.fillRect(cx - 2.4 * s, cy - 6 * s, 4.8 * s, 12 * s);
    g.fillRect(cx - 6 * s, cy - 2.4 * s, 12 * s, 4.8 * s);
    g.fillStyle = '#7cf08a';
    g.fillRect(cx - 1.4 * s, cy - 5 * s, 2.8 * s, 10 * s);
    g.fillRect(cx - 5 * s, cy - 1.4 * s, 10 * s, 2.8 * s);
  }

  /** Knuten näve: hjälten slåss med bara händerna (vapnet har gått sönder). */
  function iconFist(g, cx, cy, s) {
    const r = (x, y, w, h) => g.fillRect(x * s, y * s, w * s, h * s);
    g.save();
    g.translate(cx, cy + 0.2 * s);
    // kontur: fyra rundade knogar, handen och handleden
    g.fillStyle = PAL.outline;
    for (const x of [-6, -3, 0, 3]) { r(x + 0.5, -6.4, 2, 1); r(x, -5.6, 3, 4); }
    r(-6.6, -2.4, 13.2, 5.4);
    r(-5.8, 3, 11.6, 1);
    r(-3.6, 3.6, 7.2, 3.8);
    // fingrarna, med ljus överst och skugga nederst på varje knoge
    for (const x of [-6, -3, 0, 3]) {
      g.fillStyle = '#f0c08a'; r(x + 0.7, -5.6, 1.6, 0.8); r(x + 0.4, -4.9, 2.2, 3.2);
      g.fillStyle = '#ffe0b8'; r(x + 0.8, -5, 1, 0.8);
      g.fillStyle = '#c8935a'; r(x + 0.4, -2.3, 2.2, 0.6);
    }
    // handflatan och tummen som ligger över fingrarna
    g.fillStyle = '#e8b47c';
    r(-5.8, -1.7, 11.6, 4.7);
    g.fillStyle = PAL.outline;
    r(-5.8, -1.1, 7.6, 0.7);
    r(1.8, -1.1, 0.7, 2.8);
    g.fillStyle = '#f0c08a';
    r(-5.8, -0.4, 7.6, 2.1);
    g.fillStyle = '#ffe0b8';
    r(-5.2, -0.2, 5, 0.6);
    // ärmens läderkant vid handleden
    g.fillStyle = '#a06a3e';
    r(-2.8, 4, 5.6, 2.8);
    g.fillStyle = '#c8935a';
    r(-2.8, 4, 5.6, 0.8);
    g.restore();
  }

  const ICONS = { sword: iconSword, bow: iconBow, magic: iconMagic, heal: iconHeal, fist: iconFist };

  /* ======================================================================
     Vyn
     ====================================================================== */
  class BattleView {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      // marken, markeringarna och träden på en egen canvas under (ritas bara om när de ändras);
      // den översta canvasen är genomskinlig och bär figurerna, märkena och vädret
      this.base = document.createElement('canvas');
      this.base.className = canvas.className;
      this.base.setAttribute('aria-hidden', 'true');
      canvas.before(this.base);
      this.baseKey = null;
      this.b = null;
      this.seed = 1;
      this.bg = null;
      this.overlay = {};
      this.anims = new Map();      // bid → { x, y } logisk position under animation
      this.flashes = new Map();    // bid → { start, dur } för den röda träfftonen
      this.fades = new Map();      // bid → { start, dur }
      this.floaters = [];
      this.pulses = [];
      this.drops = [];
      this.reducedMotion = false;
      this.patterns = false;
      this.highContrast = false;
      this.running = false;
      this.raf = 0;
      this.cssW = 0;
      this.cssH = 0;
      this.dpr = 1;
      this.s = 1;
      this.ox = 0;
      this.oy = 0;
      this.bgKey = '';
      this.facing = new Map();     // bid → 1 (höger) | −1 (vänster)
      this.lastLayout = null;
      // nya bildfiler i assets/: måla om bakgrunden (figurerna ritas om varje bildruta)
      if (FOE.assets) FOE.assets.onChange(() => { if (this.b && this.lastLayout) this.layout(...this.lastLayout); });
    }

    setBattle(b, seed = 1) {
      this.b = b;
      this.seed = seed;
      this.bgKey = '';
      this.facing.clear();
      this.anims.clear();
      this.fades.clear();
      this.floaters = [];
      this.pulses = [];
    }

    /** Kartans storlek i logiska pixlar (inklusive marginalen ovanför). */
    get logicalWidth() { return this.b ? this.b.w * TS : 0; }
    get logicalHeight() { return this.b ? this.b.h * TS + MT : 0; }

    /**
     * Storlek och placering. stage = { width, height } i CSS-pixlar, area = rektangeln
     * där kartan ska få plats (resten fylls med dekor).
     */
    layout(stage, area) {
      if (!this.b) return;
      this.lastLayout = [stage, area];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const lw = this.logicalWidth;
      const lh = this.logicalHeight;
      const s = Math.max(0.3, Math.min(area.width / lw, area.height / lh));
      this.cssW = Math.max(1, Math.round(stage.width));
      this.cssH = Math.max(1, Math.round(stage.height));
      this.dpr = dpr;
      this.s = s;
      this.ox = Math.round(area.x + (area.width - lw * s) / 2);
      this.oy = Math.round(area.y + (area.height - lh * s) / 2);
      for (const c of [this.canvas, this.base]) {
        c.width = Math.round(this.cssW * dpr);
        c.height = Math.round(this.cssH * dpr);
        c.style.width = `${this.cssW}px`;
        c.style.height = `${this.cssH}px`;
      }
      this.baseKey = null;
      const key = `${this.cssW}x${this.cssH}@${dpr}|${s.toFixed(4)}|${this.ox},${this.oy}|${this.highContrast}|${FOE.assets ? FOE.assets.version : 0}`;
      if (key !== this.bgKey) {
        this.bgKey = key;
        const ext = { x: -this.ox / s, y: -this.oy / s, w: this.cssW / s, h: this.cssH / s };
        this.bg = paintBackground(this.b, this.seed, ext, this);
        this.makeDrops();
      }
      this.draw();
    }

    /** Spelplanens rektangel i CSS-pixlar (för rutnätet ovanpå). */
    mapRect() {
      return { x: this.ox, y: this.oy + MT * this.s, width: this.logicalWidth * this.s, height: (this.logicalHeight - MT) * this.s };
    }

    /** En rutas rektangel i CSS-pixlar. */
    tileRect(x, y) {
      const ts = TS * this.s;
      return { x: this.ox + x * ts, y: this.oy + (MT + y * TS) * this.s, width: ts, height: ts };
    }

    /** Kopiera en ruta av bakgrunden (terrängpanelen). */
    drawTileThumb(canvas, x, y) {
      if (!this.bg) return;
      canvas.width = 96;
      canvas.height = 96;
      const g = canvas.getContext('2d');
      const r = this.tileRect(x, y);
      const d = this.dpr;
      // ta med lite av rutan ovanför så att träd och murar syns
      for (const layer of [this.bg.ground, this.bg.props]) {
        g.drawImage(layer, (r.x) * d, (r.y - r.height * 0.25) * d, r.width * d, r.height * 1.25 * d, 0, 0, 96, 96);
      }
    }

    setOverlay(o) { this.overlay = o || {}; }

    start() {
      if (this.running) return;
      this.running = true;
      const loop = () => {
        if (!this.running) return;
        this.draw();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }

    makeDrops() {
      this.drops = [];
      const b = this.b;
      if (!b || !['rain', 'snow'].includes(b.weather)) return;
      const rnd = rnd32(this.seed + 5);
      const n = Math.round((this.cssW * this.cssH) / (b.weather === 'rain' ? 2600 : 3800));
      for (let i = 0; i < n; i++) this.drops.push({ x: rnd() * this.cssW, y: rnd() * this.cssH, v: 0.6 + rnd() * 0.6, l: 8 + rnd() * 10 });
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
        if (c.x !== a.x) this.facing.set(bu.bid, Math.sign(c.x - a.x));
        await this.tween(msPerTile, (k) => this.anims.set(bu.bid, { x: (a.x + (c.x - a.x) * k) * TS, y: (a.y + (c.y - a.y) * k) * TS }));
      }
      this.anims.delete(bu.bid);
    }

    async lunge(bu, target, ms) {
      if (target.x !== bu.x) this.facing.set(bu.bid, Math.sign(target.x - bu.x));
      if (this.reducedMotion || ms <= 0) return;
      const dx = Math.sign(target.x - bu.x) * 12;
      const dy = Math.sign(target.y - bu.y) * 12;
      await this.tween(ms, (k) => {
        const s = Math.sin(k * Math.PI);
        this.anims.set(bu.bid, { x: bu.x * TS + dx * s, y: bu.y * TS + dy * s });
      });
      this.anims.delete(bu.bid);
    }

    /** Röd ton över en träffad enhet som tonar ut (spriten syns hela tiden under). */
    flash(bu, ms) {
      const dur = Math.max(ms, 120) * 1.8;
      this.flashes.set(bu.bid, { start: performance.now(), dur });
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

    /* ----- Ritning ----- */
    draw() {
      const { ctx: g, b } = this;
      if (!b || !this.bg) return;
      const now = performance.now();
      // lager: basmark → markeringar → träd, ruiner och byggnader (en färdig bild) → enheter
      this.drawBase(now);
      const k = this.dpr * this.s;
      const toMap = () => g.setTransform(k, 0, 0, k, this.dpr * this.ox, this.dpr * (this.oy + MT * this.s));
      toMap();
      g.imageSmoothingEnabled = false;
      this.drawChests();
      this.drawPath();
      this.drawArrow(now);
      this.drawGhost();
      this.drawUnits(now);
      this.drawBadges(now);
      this.drawCursor(now);
      this.drawPulses(now);
      this.drawFloaters(now);
      g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.drawWeather(now);
    }

    /**
     * Marken, rutornas effekter, markeringarna och träden ändras sällan. De ritas
     * på den undre canvasen bara när något i dem ändras (ny markering, ny effekt,
     * vald enhet flyttad, ny storlek, inställningar). Brinnande rutor fladdrar i
     * tre steg (var 120:e ms), så då ritas den om i takt med dem.
     */
    drawBase(now) {
      const { b } = this;
      const main = this.ctx;
      const fx = Object.entries(b.fx);
      const burning = !this.reducedMotion && fx.some(([, f]) => f.type === 'burning');
      const sel = this.overlay.selected != null ? FOE.battle.byBid(b, this.overlay.selected) : null;
      const key = [this.bgKey, fx.map(([i, f]) => `${i}${f.type}`).join(','), burning ? Math.floor(now / 120) % 3 : 0,
        sel ? `${sel.x},${sel.y}` : '', this.patterns, this.highContrast, this.reducedMotion].join('|');
      if (key !== this.baseKey || this.baseOverlay !== this.overlay) {
        this.baseKey = key;
        this.baseOverlay = this.overlay;
        const g = this.base.getContext('2d');
        this.ctx = g; // ritmetoderna läser this.ctx
        try {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, this.base.width, this.base.height);
          g.imageSmoothingEnabled = true;
          g.drawImage(this.bg.ground, 0, 0);
          const k = this.dpr * this.s;
          g.setTransform(k, 0, 0, k, this.dpr * this.ox, this.dpr * (this.oy + MT * this.s));
          g.imageSmoothingEnabled = false;
          this.drawFx(now);
          this.drawOverlays(now);
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.imageSmoothingEnabled = true;
          g.drawImage(this.bg.props, 0, 0);
        } finally {
          this.ctx = main;
        }
      }
      // den översta canvasen töms; figurerna ritas på nytt varje bildruta
      main.setTransform(1, 0, 0, 1, 0, 0);
      main.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawFx(now) {
      const { ctx: g, b } = this;
      for (const [key, fx] of Object.entries(b.fx)) {
        const i = Number(key);
        const x = (i % b.w) * TS;
        const y = Math.floor(i / b.w) * TS;
        switch (fx.type) {
          case 'wet':
            g.fillStyle = 'rgb(70 140 230 / 0.28)';
            roundRect(g, x + 2, y + 2, TS - 4, TS - 4, 8); g.fill();
            g.fillStyle = 'rgb(220 240 255 / 0.75)';
            g.fillRect(x + 8, y + 14, 8, 1);
            g.fillRect(x + 26, y + 32, 10, 1);
            break;
          case 'burning': {
            const f = this.reducedMotion ? 0 : Math.floor(now / 120) % 3;
            g.fillStyle = 'rgb(60 40 30 / 0.45)';
            roundRect(g, x + 2, y + 2, TS - 4, TS - 4, 8); g.fill();
            for (let n = 0; n < 4; n++) {
              const fx0 = x + 6 + n * 10;
              const h = 12 + ((n + f) % 3) * 4;
              g.fillStyle = '#e8501e';
              g.beginPath(); g.moveTo(fx0, y + 40); g.quadraticCurveTo(fx0 + 1, y + 40 - h * 0.6, fx0 + 4, y + 40 - h); g.quadraticCurveTo(fx0 + 7, y + 40 - h * 0.6, fx0 + 8, y + 40); g.fill();
              g.fillStyle = '#ffd040';
              g.beginPath(); g.moveTo(fx0 + 2, y + 40); g.lineTo(fx0 + 4, y + 40 - h * 0.55); g.lineTo(fx0 + 6, y + 40); g.fill();
            }
            break;
          }
          case 'lit': {
            const gr = g.createRadialGradient(x + 24, y + 24, 2, x + 24, y + 24, 26);
            gr.addColorStop(0, 'rgb(255 240 160 / 0.6)');
            gr.addColorStop(1, 'rgb(255 220 120 / 0)');
            g.fillStyle = gr;
            g.fillRect(x, y, TS, TS);
            g.fillStyle = '#fff6c0';
            g.fillRect(x + 10, y + 10, 2, 2);
            g.fillRect(x + 36, y + 16, 2, 2);
            g.fillRect(x + 22, y + 38, 2, 2);
            break;
          }
          case 'shadow':
            g.fillStyle = 'rgb(70 30 110 / 0.42)';
            roundRect(g, x + 2, y + 2, TS - 4, TS - 4, 8); g.fill();
            g.strokeStyle = 'rgb(190 130 255 / 0.65)';
            g.lineWidth = 1;
            g.beginPath(); g.arc(x + 24, y + 24, 10, 0.5, 4.5); g.stroke();
            break;
          case 'stone':
            boulder(g, x + 24, y + 42, 16, rnd32(i + 3));
            break;
          default:
        }
      }
    }

    drawChests() {
      const { ctx: g, b } = this;
      for (const [key, c] of Object.entries(b.chests)) {
        const [cx, cy] = key.split(',').map(Number);
        const img = asset('prop', c.opened ? 'chest_open' : 'chest_closed');
        if (img) {
          const id = c.opened ? 'chest_open' : 'chest_closed';
          drawPropImg(g, img, cx * TS + TS / 2, cy * TS + TS - 8, false, FOE.assets.FIT.props[id], this.dpr * this.s);
          continue;
        }
        const x = cx * TS + 10;
        const y = cy * TS + 18;
        shadowBlob(g, x + 16, y + 21, 16, 4, 0.4);
        g.fillStyle = PAL.outline;
        g.fillRect(x - 1, y - 1, 30, 22);
        if (c.opened) {
          g.fillStyle = PAL.bark[1];
          g.fillRect(x, y + 6, 28, 14);
          g.fillStyle = '#1a0f06';
          g.fillRect(x + 2, y + 6, 24, 5);
          g.fillStyle = PAL.outline;
          g.fillRect(x - 1, y - 8, 30, 8);
          g.fillStyle = PAL.bark[3];
          g.fillRect(x, y - 7, 28, 6);
        } else {
          g.fillStyle = PAL.bark[2];
          g.fillRect(x, y, 28, 20);
          g.fillStyle = PAL.bark[3];
          g.fillRect(x, y, 28, 7);
          g.fillStyle = '#c08a4a';
          g.fillRect(x + 1, y + 1, 26, 1.2);
          g.fillStyle = PAL.outline;
          g.fillRect(x, y + 7, 28, 1.6);
          g.fillStyle = '#e0b040';
          g.fillRect(x + 4, y, 3, 20);
          g.fillRect(x + 21, y, 3, 20);
          g.fillStyle = '#ffe38a';
          g.fillRect(x + 12, y + 8, 4, 5);
          g.fillStyle = PAL.outline;
          g.fillRect(x + 13, y + 10, 2, 2);
        }
      }
    }

    /** Rutor i konceptbildernas stil: rundade, genomskinliga, med lysande kant. */
    drawTileSet(set, fill, border, pattern, { glow = true, inset = 2.5, width = 1.6 } = {}) {
      if (!set || !set.size) return;
      const { ctx: g, b } = this;
      g.save();
      for (const i of set) {
        const x = (i % b.w) * TS + inset;
        const y = Math.floor(i / b.w) * TS + inset;
        const w = TS - inset * 2;
        roundRect(g, x, y, w, w, 5);
        g.fillStyle = fill;
        g.fill();
        if (glow && !this.highContrast) {
          g.strokeStyle = border.replace(/\/ [\d.]+\)/, '/ 0.35)');
          g.lineWidth = 4;
          g.stroke();
        }
        g.strokeStyle = border;
        g.lineWidth = width;
        g.stroke();
        if (this.patterns && pattern) {
          g.fillStyle = border;
          if (pattern === 'dots') {
            for (let py = 9; py < TS - 6; py += 10) for (let px = 9; px < TS - 6; px += 10) g.fillRect(x - inset + px, y - inset + py, 2, 2);
          } else if (pattern === 'stripes') {
            g.save();
            roundRect(g, x, y, w, w, 5);
            g.clip();
            g.lineWidth = 1.6;
            g.strokeStyle = border;
            for (let d = -TS; d < TS; d += 8) { g.beginPath(); g.moveTo(x + d, y + w); g.lineTo(x + d + w, y); g.stroke(); }
            g.restore();
          } else if (pattern === 'grid') {
            for (let d = 8; d < TS - 4; d += 12) { g.fillRect(x - inset + d, y, 1, w); g.fillRect(x, y - inset + d, w, 1); }
          } else if (pattern === 'plus') {
            g.fillRect(x - inset + 20, y - inset + 23, 8, 2); g.fillRect(x - inset + 23, y - inset + 20, 2, 8);
          }
        }
      }
      g.restore();
    }

    drawOverlays(now) {
      const o = this.overlay;
      this.drawTileSet(o.danger, 'rgb(255 70 30 / 0.18)', 'rgb(255 120 70 / 0.6)', 'grid', { glow: false });
      // hotförhandsvisning: området för de fiender som når rutan (svagare än Danger Zone).
      // Lila, inte rött: fiendernas egna markeringar och anfallsrutorna är redan röda
      this.drawTileSet(o.threatZone, 'rgb(170 80 255 / 0.12)', 'rgb(200 140 255 / 0.5)', 'grid', { glow: false });
      this.drawTileSet(o.starts, 'rgb(70 140 255 / 0.30)', 'rgb(170 215 255 / 0.95)', 'dots');
      this.drawTileSet(o.move, 'rgb(60 140 255 / 0.30)', 'rgb(140 205 255 / 0.95)', 'dots');
      this.drawTileSet(o.attack, 'rgb(235 70 40 / 0.30)', 'rgb(255 120 90 / 0.95)', 'stripes');
      this.drawTileSet(o.heal, 'rgb(70 200 90 / 0.30)', 'rgb(150 255 160 / 0.95)', 'plus');
      // räckvidd från rutan man pekar på
      if (o.previewRange && o.previewRange.size) {
        const { ctx: g, b } = this;
        g.save();
        g.setLineDash([4, 3]);
        g.strokeStyle = 'rgb(255 170 120 / 0.95)';
        g.lineWidth = 1.4;
        for (const i of o.previewRange) {
          roundRect(g, (i % b.w) * TS + 6, Math.floor(i / b.w) * TS + 6, TS - 12, TS - 12, 4);
          g.stroke();
        }
        g.restore();
      }
      // fienderna som kan slå till mot rutan: tjock lila ram runt deras rutor
      this.drawTileSet(o.threatCells, 'rgb(160 60 255 / 0.30)', 'rgb(220 160 255 / 1)', null, { width: 3 });
      // påminnelsen när turen avslutas: hjältarna som har drag kvar
      this.drawTileSet(o.remind, 'rgb(255 220 90 / 0.22)', 'rgb(255 230 120 / 1)', 'dots', { width: 2.5 });
      // vald enhets ruta: gul glöd (konceptbild 8)
      if (o.selected != null) {
        const u = FOE.battle.byBid(this.b, o.selected);
        if (u && u.x >= 0) {
          this.drawTileSet(new Set(FOE.battle.cellsOf(this.b, u)), 'rgb(120 220 255 / 0.30)', 'rgb(255 230 140 / 1)', null);
        }
      }
    }

    drawPath() {
      const path = this.overlay.path;
      if (!path || path.length < 2) return;
      const { ctx: g } = this;
      const pts = path.map((p) => [p.x * TS + TS / 2, p.y * TS + TS / 2]);
      g.save();
      g.lineJoin = 'round';
      g.lineCap = 'round';
      for (const [w, c] of [[9, 'rgb(10 20 40 / 0.6)'], [5, '#8fd0ff'], [2, '#e8f6ff']]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      }
      g.restore();
    }

    /** Pil från anfallaren till målet (konceptbild 5). */
    drawArrow(now) {
      const a = this.overlay.arrow;
      if (!a) return;
      const { ctx: g } = this;
      const x0 = a.from.x * TS + TS / 2;
      const y0 = a.from.y * TS + TS / 2;
      const tn = FOE.battle.sizeOf(a.to);
      const x1 = a.to.x * TS + (TS * tn) / 2;
      const y1 = a.to.y * TS + (TS * tn) / 2;
      const ang = Math.atan2(y1 - y0, x1 - x0);
      const len = Math.hypot(x1 - x0, y1 - y0);
      const start = 16;
      const end = len - 16;
      if (end <= start) return;
      const bob = this.reducedMotion ? 0 : Math.sin(now / 180) * 1.5;
      g.save();
      g.translate(x0, y0);
      g.rotate(ang);
      for (const [w, c] of [[8, PAL.outline], [5, '#ff4a32']]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(start, 0); g.lineTo(end - 6 + bob, 0); g.stroke();
      }
      g.fillStyle = PAL.outline;
      g.beginPath(); g.moveTo(end + 4 + bob, 0); g.lineTo(end - 8 + bob, -9); g.lineTo(end - 8 + bob, 9); g.closePath(); g.fill();
      g.fillStyle = '#ff4a32';
      g.beginPath(); g.moveTo(end + 1 + bob, 0); g.lineTo(end - 6 + bob, -6); g.lineTo(end - 6 + bob, 6); g.closePath(); g.fill();
      g.restore();
    }

    /** Genomskinlig hjälte på rutan man pekar på i förflyttningsläget. */
    drawGhost() {
      const gh = this.overlay.ghost;
      if (!gh) return;
      const u = FOE.battle.byBid(this.b, gh.bid);
      if (!u) return;
      const { ctx: g } = this;
      g.save();
      g.globalAlpha = 0.55;
      const sp = spriteFor(u, this.dpr * this.s);
      const facing = gh.x !== u.x ? Math.sign(gh.x - u.x) : this.facingOf(u);
      blitSprite(g, sp.normal, sp, gh.x * TS, gh.y * TS, facing);
      g.restore();
    }

    /** Hållet en enhet tittar åt: senaste rörelsen, annars hjältar höger och fiender vänster. */
    facingOf(u) {
      return this.facing.get(u.bid) || (u.side === 'enemy' ? -1 : 1);
    }

    drawUnits(now) {
      const { ctx: g, b } = this;
      const list = b.units.filter((u) => (u.alive || this.fades.has(u.bid)) && !u.escaped && u.x >= 0);
      const posOf = (u) => this.anims.get(u.bid) || { x: u.x * TS, y: u.y * TS };
      const sizeOf = FOE.battle.sizeOf;
      // ritordning efter fötterna (2x2-enheter står på sin nedre rad)
      list.sort((a, c) => posOf(a).y + (sizeOf(a) - 1) * TS - posOf(c).y - (sizeOf(c) - 1) * TS);
      const showActed = b.phase === 'player' || b.phase === 'prep';
      for (const u of list) {
        const p = posOf(u);
        let alpha = 1;
        const fade = this.fades.get(u.bid);
        if (fade) {
          alpha = Math.max(0, 1 - (now - fade.start) / fade.dur);
          if (alpha <= 0 && !u.alive) continue;
        }
        g.save();
        g.globalAlpha = alpha;
        // 2x2-enheter (raid-bossar): allt ritas i dubbel skala över fyra rutor
        const n = sizeOf(u);
        if (n > 1) { g.translate(p.x, p.y); g.scale(n, n); g.translate(-p.x, -p.y); }
        // skugga och färgring under fötterna
        g.fillStyle = 'rgb(0 0 0 / 0.4)';
        ellipse(g, p.x + 24, p.y + 41, 15, 5);
        g.strokeStyle = SIDE[u.side];
        g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(p.x + 24, p.y + 41, 15, 5, 0, 0, TAU); g.stroke();
        const s = spriteFor(u, this.dpr * this.s * n);
        const done = showActed && u.side === b.phase && u.acted && u.side !== 'enemy';
        const img = done || u.side === 'captive' || (u.stun && u.side === 'enemy') ? s.gray : u.elite ? s.elite : s.normal;
        // lätt idle-guppning (2 px) på bildfigurer som står still
        const lift = s.image && !this.reducedMotion && !this.anims.has(u.bid) && !done
          ? (1 - Math.cos(now / 520 + u.bid * 1.9)) : 0;
        const facing = this.facingOf(u);
        const blit = (im) => blitSprite(g, im, s, p.x, p.y, facing, lift);
        blit(img);
        const flash = this.flashes.get(u.bid);
        if (flash) {
          const k = (now - flash.start) / flash.dur;
          if (k >= 1) this.flashes.delete(u.bid);
          else {
            // snabbt upp till full ton, sedan mjukt ut
            g.globalAlpha = alpha * 0.62 * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85);
            blit(s.hurt);
            g.globalAlpha = alpha;
          }
        }
        // HP-mätare (konceptbild 5)
        const max = FOE.battle.maxHp(u);
        const pct = Math.max(0, Math.min(1, u.u.hp / max));
        const [hi, lo] = HP_FILL[u.side];
        g.fillStyle = PAL.outline;
        g.fillRect(p.x + 7, p.y + TS - 5, 34, 5);
        g.fillStyle = '#2a1a16';
        g.fillRect(p.x + 8, p.y + TS - 4, 32, 3);
        g.fillStyle = lo;
        g.fillRect(p.x + 8, p.y + TS - 4, 32 * pct, 3);
        g.fillStyle = hi;
        g.fillRect(p.x + 8, p.y + TS - 4, 32 * pct, 1.2);
        // status
        if (u.boss) this.drawCrown(p.x + 2, p.y - 6);
        if (u.stun) this.drawStatus(p.x + 34, p.y - 4, 'z', '#ffe38a');
        if (u.dropped) this.drawStatus(p.x + 34, p.y - 4, '!', '#ff9a8a');
        if (u.loot) this.drawStatus(p.x + 2, p.y + 4, '$', '#ffe38a');
        if (u.side === 'captive') this.drawStatus(p.x + 34, p.y - 4, '?', '#f0e8d0');
        if (this.patterns && u.side !== 'player') this.drawSideMark(p.x + 40, p.y + 30, u.side);
        g.restore();
      }
    }

    /** Ikoner över fiender som kan anfallas (och vänner som kan helas). */
    drawBadges(now) {
      const o = this.overlay;
      if (!o.badges || !o.badges.size) return;
      const { ctx: g, b } = this;
      for (const [bid, info] of o.badges) {
        const u = FOE.battle.byBid(b, bid);
        if (!u || !u.alive || u.x < 0) continue;
        const big = info.focus;
        const bob = this.reducedMotion ? 0 : Math.sin(now / 200 + bid) * (big ? 2.2 : 1.2);
        const n = FOE.battle.sizeOf(u);
        const cx = u.x * TS + (TS * n) / 2;
        const cy = u.y * TS - 12 + bob - (big ? 6 : 0) - (n - 1) * 16;
        const r = big ? 11 : 8.5;
        const ring = info.kind === 'heal' ? '#7cf08a' : big ? '#ffd060' : '#ff8a6a';
        g.save();
        if (big && !this.highContrast) {
          const pulse = this.reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(now / 160);
          g.fillStyle = `rgb(255 80 50 / ${0.18 + 0.2 * pulse})`;
          circle(g, cx, cy, r + 6);
        }
        g.fillStyle = PAL.outline;
        circle(g, cx, cy, r + 1.6);
        const gr = g.createLinearGradient(0, cy - r, 0, cy + r);
        gr.addColorStop(0, '#2a3c5c');
        gr.addColorStop(1, '#121c2e');
        g.fillStyle = gr;
        circle(g, cx, cy, r);
        g.strokeStyle = ring;
        g.lineWidth = big ? 2 : 1.4;
        g.beginPath(); g.arc(cx, cy, r - 0.6, 0, TAU); g.stroke();
        // liten pil nedåt mot enheten
        g.fillStyle = ring;
        g.beginPath(); g.moveTo(cx - 3.5, cy + r - 0.5); g.lineTo(cx + 3.5, cy + r - 0.5); g.lineTo(cx, cy + r + 4); g.closePath(); g.fill();
        // svärdet är längst av ikonerna: något mindre så att spetsen och knappen får luft
        const sword = !ICONS[info.kind] || info.kind === 'sword';
        (ICONS[info.kind] || iconSword)(g, cx, cy, sword ? (big ? 0.95 : 0.72) : (big ? 1.05 : 0.8));
        g.restore();
      }
    }

    drawCrown(x, y) {
      const { ctx: g } = this;
      g.fillStyle = PAL.outline;
      g.fillRect(x - 1, y + 2, 14, 8);
      g.fillStyle = '#e0b040';
      g.fillRect(x, y + 5, 12, 4);
      g.fillRect(x, y + 3, 2, 2); g.fillRect(x + 5, y + 2, 2, 3); g.fillRect(x + 10, y + 3, 2, 2);
      g.fillStyle = '#ff6a50';
      g.fillRect(x + 5, y + 6, 2, 2);
    }

    drawStatus(x, y, ch, color) {
      const { ctx: g } = this;
      g.fillStyle = PAL.outline;
      g.fillRect(x - 1, y - 1, 12, 12);
      g.fillStyle = color;
      g.fillRect(x, y, 10, 10);
      g.fillStyle = PAL.outline;
      g.font = 'bold 9px "Courier New", monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(ch, x + 5, y + 5.5);
    }

    /** Formmärke för färgblinda: triangel = fiende, cirkel = allierad. */
    drawSideMark(x, y, side) {
      const { ctx: g } = this;
      g.fillStyle = PAL.outline;
      g.beginPath();
      if (side === 'enemy') { g.moveTo(x, y - 5); g.lineTo(x + 6, y + 5); g.lineTo(x - 6, y + 5); g.closePath(); }
      else g.arc(x, y, 5, 0, TAU);
      g.fill();
      g.fillStyle = SIDE[side];
      g.beginPath();
      if (side === 'enemy') { g.moveTo(x, y - 3); g.lineTo(x + 4, y + 4); g.lineTo(x - 4, y + 4); g.closePath(); }
      else g.arc(x, y, 3.5, 0, TAU);
      g.fill();
    }

    drawCursor(now) {
      const c = this.overlay.cursor;
      if (!c) return;
      const { ctx: g } = this;
      const x = c.x * TS;
      const y = c.y * TS;
      const o = this.reducedMotion ? 0 : (Math.sin(now / 180) + 1) * 1.2;
      const L = 11;
      g.save();
      g.lineCap = 'square';
      for (const [w, col] of [[4.5, PAL.outline], [2.4, '#ffe38a']]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x - o, y + L - o); g.lineTo(x - o, y - o); g.lineTo(x + L - o, y - o);
        g.moveTo(x + TS - L + o, y - o); g.lineTo(x + TS + o, y - o); g.lineTo(x + TS + o, y + L - o);
        g.moveTo(x + TS + o, y + TS - L + o); g.lineTo(x + TS + o, y + TS + o); g.lineTo(x + TS - L + o, y + TS + o);
        g.moveTo(x + L - o, y + TS + o); g.lineTo(x - o, y + TS + o); g.lineTo(x - o, y + TS - L + o);
        g.stroke();
      }
      g.restore();
    }

    drawPulses(now) {
      const { ctx: g, b } = this;
      this.pulses = this.pulses.filter((p) => now - p.t0 < p.dur);
      for (const p of this.pulses) {
        const k = (now - p.t0) / p.dur;
        g.globalAlpha = 1 - k;
        g.fillStyle = p.color;
        for (const i of p.tiles) { roundRect(g, (i % b.w) * TS + 1, Math.floor(i / b.w) * TS + 1, TS - 2, TS - 2, 6); g.fill(); }
        g.globalAlpha = 1;
      }
    }

    drawFloaters(now) {
      const { ctx: g } = this;
      this.floaters = this.floaters.filter((f) => now - f.t0 < f.dur);
      for (const f of this.floaters) {
        const k = (now - f.t0) / f.dur;
        const rise = this.reducedMotion ? 0 : k * 18;
        const size = f.kind === 'crit' ? 20 : f.kind === 'info' ? 11 : 16;
        g.font = `900 ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const x = f.x * TS + TS / 2;
        const y = f.y * TS + 6 - rise;
        g.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1;
        g.lineWidth = 4;
        g.lineJoin = 'round';
        g.strokeStyle = PAL.outline;
        g.strokeText(f.text, x, y);
        g.fillStyle = { damage: '#ffffff', crit: '#ffb040', miss: '#c8c8d8', heal: '#8aff8a', info: '#ffe38a' }[f.kind] || '#fff';
        g.fillText(f.text, x, y);
        g.globalAlpha = 1;
      }
    }

    /** Regn och snö över hela scenen (CSS-pixlar). */
    drawWeather(now) {
      if (!this.drops.length || this.reducedMotion || this.highContrast) return;
      const { ctx: g, b } = this;
      const H = this.cssH;
      const W = this.cssW;
      if (b.weather === 'rain') {
        g.strokeStyle = 'rgb(200 220 255 / 0.35)';
        g.lineWidth = 1;
        g.beginPath();
        for (const d of this.drops) {
          const y = (d.y + now * 0.9 * d.v) % (H + 20) - 20;
          const x = (d.x - now * 0.12 * d.v) % W;
          const xx = x < 0 ? x + W : x;
          g.moveTo(xx, y);
          g.lineTo(xx - d.l * 0.25, y + d.l);
        }
        g.stroke();
      } else {
        g.fillStyle = 'rgb(255 255 255 / 0.8)';
        for (const d of this.drops) {
          const y = (d.y + now * 0.05 * d.v) % H;
          const x = (d.x + Math.sin(now / 900 + d.l) * 10 + W) % W;
          g.fillRect(x, y, 2, 2);
        }
      }
    }
  }

  FOE.battleRenderer = { BattleView, portraitDef, TILE: TS, MARGIN_TOP: MT };
})(window.FOE = window.FOE || {});
