/**
 * portraits.js – Målade porträtt (128x128) och helfigurer (40x56).
 *
 * Konceptbild 7 och 12 visar målade porträtt i 3/4-vy med mjukt ljus från
 * vänster, hårslingor, rustningsglans och tydlig kontur. Allt ritas här i
 * kod (Canvas 2D) utifrån `look` i roster.js – inga bildfiler:
 *
 *   1. Former (huvud, hår, kläder, rustning) är mjuka kurvor genom
 *      punktlistor. Färger tas ur ramper i sex steg där skuggor drar mot
 *      lila och ljus mot varmgult (hue shifting).
 *   2. Ljus och skugga målas med toningar och suddiga fläckar (skuggtricket
 *      med shadowBlur, som fungerar i alla webbläsare). Hår och päls byggs
 *      av avsmalnande slingor med mörka skiljelinjer och ljusa strån.
 *   3. Allt målas på en dubbelt så stor duk, skalas ned och får en skarp
 *      mörk pixelkontur, så att det ser ut som högupplöst pixel-art.
 *
 * Helfiguren återanvänder porträttets huvud, frisyr och huvudbonad i liten
 * skala på en kropp med vapnet och skölden/fokuset som hjälten bär.
 */
(function (FOE) {
  'use strict';

  const R = FOE.renderer;

  const OUTLINE = [23, 14, 10];

  const ELEMENT_HEX = { fire: '#c8502e', water: '#3a72b8', wind: '#3f9a62', earth: '#9a7a40', light: '#d8b848', dark: '#6a4a9a' };

  /* =======================================================================
     Matte och färger
     ======================================================================= */
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h * 60, s, l];
  }
  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    if (s === 0) return [l, l, l].map((c) => Math.round(c * 255));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (t) => {
      t = (t + 1) % 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((c) => Math.round(c * 255));
  }
  function mix(a, b, t) {
    const x = hexToRgb(a), y = hexToRgb(b);
    return `#${x.map((c, i) => Math.round(c + (y[i] - c) * t).toString(16).padStart(2, '0')).join('')}`;
  }
  function rotateHue(h, target, amount) {
    const diff = ((target - h + 540) % 360) - 180;
    return h + Math.sign(diff) * Math.min(Math.abs(diff), amount);
  }

  const rampCache = new Map();
  /**
   * Färgramp i sex steg: 0 kontur, 1 mörk, 2 skugga, 3 bas, 4 ljus, 5 högdager.
   * Returnerar [r,g,b]-tripplar.
   */
  function ramp(hex, spread = 1, { soft = false } = {}) {
    const key = `${hex}|${spread}|${soft}`;
    if (rampCache.has(key)) return rampCache.get(key);
    const [h, s, l] = rgbToHsl(hexToRgb(hex));
    const steps = soft ? [-0.3, -0.19, -0.09, 0, 0.08, 0.16] : [-0.36, -0.23, -0.11, 0, 0.1, 0.2];
    const shifts = soft ? [10, 6, 3, 0, 4, 8] : [16, 10, 5, 0, 6, 11];
    const out = steps.map((st, i) => {
      // Skuggor drar mot kall lila (via den kortaste vägen runt färghjulet), ljus mot varmt gult
      const hh = i < 3 ? rotateHue(h, h > 90 && h < 300 ? 250 : 330, shifts[i]) : rotateHue(h, 50, shifts[i]);
      const ll = clamp(l + st * spread * (st > 0 ? Math.min(1, (1 - l) * 2.2) : Math.min(1, l * 2.4 + 0.15)), 0.035, 0.97);
      const ss = clamp(i < 3 ? s * (soft ? 0.8 : 0.95) : s * (i === 5 ? 0.85 : 0.95), 0, 1);
      return hslToRgb(hh, ss, ll);
    });
    rampCache.set(key, out);
    return out;
  }

  function strHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  /* =======================================================================
     Porträtt 128x128 – målat i kod med kurvor, mjuka toningar och slingor
     =======================================================================
     Allt ritas i ett 128x128-koordinatsystem på en dubbelt så stor duk
     (översampling) och skalas sedan ned till 128x128. Figuren får en mörk
     pixelkontur och läggs på en bakgrund med elementets ljus. Visas skarpt
     förstorat (image-rendering: pixelated) som i konceptbild 7 och 12.

     Ansiktet är vänt 3/4 åt bildens vänstra sida och ljuset kommer uppifrån
     vänster: bortre kinden (vänster) är ljus, närmre sidan (höger) i skugga.
     ======================================================================= */
  const PS = 128;
  const SS = 2;
  const FAR = 1000;
  const TAU = Math.PI * 2;

  const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function tone(rmp, i) {
    const k = clamp(i, 0, 5), lo = Math.floor(k), hi = Math.min(5, lo + 1), t = k - lo;
    return rmp[lo].map((v, j) => Math.round(v + (rmp[hi][j] - v) * t));
  }
  const tc = (rmp, i, a = 1) => css(tone(rmp, i), a);
  const lerp = (a, b, t) => a + (b - a) * t;

  /** Mjuk kurva genom punkter (Catmull-Rom). En punkt med tredje värde blir ett skarpt hörn. */
  function trace(ctx, pts, closed = true) {
    const n = pts.length;
    const at = (i) => (closed ? pts[((i % n) + n) % n] : pts[clamp(i, 0, n - 1)]);
    ctx.moveTo(pts[0][0], pts[0][1]);
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      const k1 = p1[2] ? 0 : 1 / 6, k2 = p2[2] ? 0 : 1 / 6;
      ctx.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) * k1, p1[1] + (p2[1] - p0[1]) * k1,
        p2[0] - (p3[0] - p1[0]) * k2, p2[1] - (p3[1] - p1[1]) * k2,
        p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }
  function shapePath(ctx, pts, closed = true) { ctx.beginPath(); trace(ctx, pts, closed); }
  function fillShape(ctx, pts, style) { shapePath(ctx, pts); ctx.fillStyle = style; ctx.fill(); }
  function strokeShape(ctx, pts, style, w, closed = true) {
    shapePath(ctx, pts, closed);
    ctx.strokeStyle = style;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  const line = (ctx, pts, style, w) => strokeShape(ctx, pts, style, w, false);
  function clipTo(ctx, pts) { shapePath(ctx, pts); ctx.clip(); }
  function bbox(pts) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  }
  const shift = (pts, dx, dy) => pts.map((p) => [p[0] + dx, p[1] + dy, p[2]]);

  /**
   * Suddig fyllning/linje via skuggtricket: formen ritas utanför duken och
   * bara dess skugga (med oskärpa) hamnar på plats. Fungerar i alla
   * webbläsare, till skillnad från ctx.filter.
   */
  function soft(ctx, blur, color, draw) {
    // Skuggans förskjutning och oskärpa anges i dukens pixlar, oberoende av transformen
    const k = ctx.getTransform().a;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = blur * k;
    ctx.shadowOffsetX = FAR * k;
    ctx.translate(-FAR, 0);
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#000';
    draw();
    ctx.restore();
  }
  const softShape = (ctx, blur, color, pts) => soft(ctx, blur, color, () => { shapePath(ctx, pts); ctx.fill(); });
  const softLine = (ctx, blur, color, pts, w) => soft(ctx, blur, color, () => { shapePath(ctx, pts, false); ctx.lineWidth = w; ctx.stroke(); });

  /** Mjuk ellipsformad fläck (ljus eller skugga). */
  function blob(ctx, x, y, rx, ry, c, a, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, css(c, a));
    g.addColorStop(0.45, css(c, a * 0.7));
    g.addColorStop(1, css(c, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function dot(ctx, x, y, r, style) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = style; ctx.fill(); }

  /** Avsmalnande slinga (hårlock, pälstofs, skäggstrå) från rot till spets. */
  function lockPath(ctx, x0, y0, x1, y1, w, bend) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, h = w / 2;
    const mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
    ctx.beginPath();
    ctx.moveTo(x0 + nx * h, y0 + ny * h);
    ctx.quadraticCurveTo(mx + nx * h * 0.85, my + ny * h * 0.85, x1, y1);
    ctx.quadraticCurveTo(mx - nx * h * 0.85, my - ny * h * 0.85, x0 - nx * h, y0 - ny * h);
    ctx.closePath();
    return { nx, ny, mx, my };
  }
  function strand(ctx, x0, y0, x1, y1, g, off, style, w) {
    ctx.beginPath();
    ctx.moveTo(x0 + g.nx * off, y0 + g.ny * off);
    ctx.quadraticCurveTo(g.mx + g.nx * off * 0.8, g.my + g.ny * off * 0.8, lerp(x1, x0, 0.12) + g.nx * off * 0.3, lerp(y1, y0, 0.12) + g.ny * off * 0.3);
    ctx.strokeStyle = style;
    ctx.lineWidth = w;
    ctx.stroke();
  }

  function samplePoly(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
    }
    return out;
  }

  /** Ljus uppifrån vänster: 1 = fullt ljus, 0 = skugga. */
  const lightAt = (x, y) => clamp(0.66 - (x - 54) / 78 - (y - 34) / 120, 0, 1);

  /**
   * Hårmassa: bas med toning, sedan slingor som strålar från en virvel ut mot
   * konturen, var och en med mörk skiljelinje och ljusa strån.
   */
  function paintLocks(ctx, pts, crown, rmp, rnd, o = {}) {
    const { step = 5, w = 9, inward = 0.25, bend = 0, lit = 0, extra = 0.5, outline = true, sheen = true } = o;
    const bb = bbox(pts);
    const g = ctx.createLinearGradient(bb.x0, bb.y0, bb.x1, bb.y1);
    g.addColorStop(0, tc(rmp, 3.3 + lit));
    g.addColorStop(0.5, tc(rmp, 2.4 + lit));
    g.addColorStop(1, tc(rmp, 1.3 + lit));
    fillShape(ctx, pts, g);
    ctx.save();
    clipTo(ctx, pts);
    const tips = samplePoly(pts, step);
    const n = tips.length;
    for (let i = 0; i < n * extra; i++) {
      const p = tips[Math.floor(rnd() * n)];
      const t = 0.45 + rnd() * 0.4;
      tips.push([lerp(crown[0], p[0], t), lerp(crown[1], p[1], t)]);
    }
    // Slumpad men deterministisk ordning så att slingorna flätas om varandra
    const locks = tips.map((p) => ({ p, k: rnd() }));
    locks.sort((a, b) => a.k - b.k);
    for (const { p } of locks) {
      const x0 = lerp(crown[0], p[0], inward), y0 = lerp(crown[1], p[1], inward);
      const x1 = p[0] + (p[0] - crown[0]) * 0.06, y1 = p[1] + (p[1] - crown[1]) * 0.06;
      const lw = w * (0.75 + rnd() * 0.5);
      const bd = bend + (rnd() - 0.5) * w * 0.7;
      const v = clamp(lightAt((x0 + x1) / 2, (y0 + y1) / 2) + (rnd() - 0.5) * 0.35, 0, 1);
      const base = 1.3 + v * 2.7 + lit;
      const geo = lockPath(ctx, x0, y0, x1, y1, lw, bd);
      const lg = ctx.createLinearGradient(x0, y0, x1, y1);
      lg.addColorStop(0, tc(rmp, base - 0.6));
      lg.addColorStop(0.45, tc(rmp, base + 0.25));
      lg.addColorStop(1, tc(rmp, base - 0.35));
      ctx.fillStyle = lg;
      ctx.fill();
      strand(ctx, x0, y0, x1, y1, geo, lw * 0.42, tc(rmp, base - 1.4, 0.7), 0.7);
      strand(ctx, x0, y0, x1, y1, geo, -lw * 0.1, tc(rmp, base + 1.1, 0.75), 0.75);
      if (v > 0.45) strand(ctx, x0, y0, x1, y1, geo, lw * 0.2, tc(rmp, base + 1.6, 0.55), 0.5);
    }
    if (sheen) blob(ctx, lerp(bb.x0, bb.x1, 0.32), lerp(bb.y0, bb.y1, 0.22), (bb.x1 - bb.x0) * 0.22, (bb.y1 - bb.y0) * 0.1, tone(rmp, 5), 0.3, -0.3);
    ctx.restore();
    if (outline) strokeShape(ctx, pts, tc(rmp, 0.4), 1);
  }

  /** Metallplåt med anisotrop glans, nitar och (för Aldric) rost. */
  function paintMetal(ctx, pts, mR, rnd, { rust = 0, rivets = [] } = {}) {
    const bb = bbox(pts);
    const g = ctx.createLinearGradient(bb.x0, bb.y0, bb.x1, lerp(bb.y0, bb.y1, 0.6));
    g.addColorStop(0, tc(mR, 2.4));
    g.addColorStop(0.2, tc(mR, 4.5));
    g.addColorStop(0.38, tc(mR, 3.3));
    g.addColorStop(0.62, tc(mR, 2.1));
    g.addColorStop(0.85, tc(mR, 1.4));
    g.addColorStop(1, tc(mR, 2.2));
    fillShape(ctx, pts, g);
    ctx.save();
    clipTo(ctx, pts);
    blob(ctx, lerp(bb.x0, bb.x1, 0.28), lerp(bb.y0, bb.y1, 0.25), (bb.x1 - bb.x0) * 0.2, (bb.y1 - bb.y0) * 0.16, tone(mR, 5), 0.85);
    softLine(ctx, 1.5, css(tone(mR, 0.8), 0.7), shift(pts.slice(Math.floor(pts.length / 2)), 0, 2.4), 2);
    if (rust) {
      const rR = ramp('#a0522a');
      for (let i = 0; i < 9 * rust; i++) {
        const x = lerp(bb.x0, bb.x1, rnd()), y = lerp(bb.y0, bb.y1, rnd());
        blob(ctx, x, y, 2 + rnd() * 4, 1.5 + rnd() * 3, tone(rR, 2 + rnd() * 1.5), 0.55 + rnd() * 0.3, rnd() * 3);
        for (let k = 0; k < 4; k++) dot(ctx, x + (rnd() - 0.5) * 7, y + (rnd() - 0.5) * 5, 0.35 + rnd() * 0.45, tc(rR, 1 + rnd() * 2, 0.85));
      }
    }
    ctx.restore();
    strokeShape(ctx, pts, tc(mR, 0.3), 1.1);
    line(ctx, pts.slice(0, Math.ceil(pts.length / 2)).map((p) => [p[0] + 0.9, p[1] + 1.1]), tc(mR, 5, 0.6), 0.6);
    for (const [x, y] of rivets) {
      dot(ctx, x, y, 1.15, tc(mR, 0.8));
      dot(ctx, x - 0.3, y - 0.35, 0.6, tc(mR, 5));
    }
  }

  /* ---------- Ansiktsformer (3/4-vy åt vänster) ---------- */
  const FACES = {
    strong: {
      head: [[66, 14], [82, 17], [93, 28], [97, 44], [96, 58], [93, 70], [87, 81], [77, 89], [65, 94], [56, 95], [50, 92], [46, 84], [44, 77], [41, 69], [40, 61], [41, 54], [40, 47], [42, 36], [50, 21]],
      eyeY: 57, eyeH: 4.2, farW: 9.5, nearW: 12.5, brow: 2.8, tip: [52.5, 72], mouthY: 83.5, mouth: [48, 63], lips: 0, lash: 0, nose: 1,
    },
    broad: {
      head: [[66, 14], [83, 16], [95, 27], [99, 43], [99, 58], [97, 71], [92, 83], [80, 92], [66, 96], [56, 96], [49, 92], [45, 85], [43, 77], [40, 69], [39, 61], [40, 54], [39, 47], [41, 35], [49, 20]],
      eyeY: 57, eyeH: 4, farW: 9.5, nearW: 12.5, brow: 3.2, tip: [52, 72.5], mouthY: 84, mouth: [47, 64], lips: 0, lash: 0, nose: 1.3,
    },
    soft: {
      head: [[66, 15], [81, 18], [92, 29], [95, 44], [94, 58], [90, 70], [83, 80], [73, 88], [62, 93], [56, 93], [51, 90], [47, 85], [44, 78], [42, 70], [41, 62], [42, 55], [41, 48], [43, 36], [51, 22]],
      eyeY: 58, eyeH: 5, farW: 10, nearW: 13, brow: 1.7, tip: [53, 71], mouthY: 82, mouth: [49, 61.5], lips: 1, lash: 1, nose: 0.8,
    },
    young: {
      head: [[66, 13], [82, 16], [94, 28], [97, 44], [95, 58], [91, 70], [84, 80], [74, 87], [63, 91], [57, 91], [52, 88], [48, 83], [45, 77], [42, 70], [41, 62], [42, 55], [41, 48], [43, 35], [51, 20]],
      eyeY: 59, eyeH: 5.2, farW: 10, nearW: 13, brow: 1.9, tip: [53.5, 70.5], mouthY: 81, mouth: [49.5, 61], lips: 0.5, lash: 0, nose: 0.8,
    },
  };

  /* ---------- Frisyrer: kontur (medurs), virvel och ev. bak-/framsjok ---------- */
  const HAIR = {
    short: {
      mass: [[40, 50], [37, 37], [41, 24], [52, 12], [68, 7], [85, 10], [97, 21], [102, 37], [101, 50], [97, 58], [93, 60], [90, 52], [87, 45], [83, 41], [78, 44], [73, 39], [67, 43], [61, 39], [56, 44], [50, 41], [46, 47]],
      crown: [80, 16], w: 10, bend: -2,
    },
    long: {
      mass: [[38, 60], [36, 40], [40, 24], [52, 12], [68, 7], [85, 10], [97, 21], [102, 38], [102, 56], [98, 62], [95, 52], [89, 42], [81, 36], [72, 33], [63, 35], [55, 39], [48, 45], [43, 54]],
      crown: [74, 14], w: 9, bend: 2,
      back: [[30, 124], [27, 96], [29, 64], [33, 38], [44, 18], [62, 8], [84, 9], [100, 20], [108, 40], [110, 70], [112, 100], [114, 126]],
      front: [
        { pts: [[47, 44], [40, 54], [37, 72], [35, 92], [30, 114], [37, 112], [42, 98], [45, 80], [46, 62], [49, 50]], crown: [47, 38] },
        { pts: [[95, 50], [99, 62], [103, 82], [105, 102], [110, 120], [101, 117], [96, 100], [94, 80], [92, 64]], crown: [95, 42] },
      ],
    },
    ponytail: {
      mass: [[40, 52], [37, 38], [41, 24], [52, 12], [68, 7], [85, 10], [97, 21], [102, 36], [102, 50], [98, 58], [94, 50], [88, 42], [80, 37], [71, 37], [62, 40], [54, 43], [47, 48]],
      crown: [92, 22], w: 8, bend: -1,
      tail: { pts: [[96, 22], [108, 27], [117, 44], [118, 70], [114, 94], [106, 112], [107, 90], [105, 64], [101, 42]], crown: [99, 22] },
      tie: [101, 25],
    },
    braids: {
      mass: [[40, 54], [37, 38], [41, 24], [52, 12], [68, 7], [85, 10], [97, 21], [102, 36], [102, 54], [98, 62], [94, 52], [88, 42], [79, 36], [70, 34], [62, 38], [54, 42], [47, 48]],
      crown: [70, 12], w: 8, bend: 0,
      braids: [[[42, 58], [40, 78], [38, 98], [36, 116]], [[97, 60], [99, 80], [101, 100], [103, 118]]],
    },
    wild: {
      mass: [[38, 64], [29, 54], [33, 46], [26, 36], [34, 30], [33, 16], [46, 14], [50, 3], [62, 8], [70, 0], [80, 7], [93, 4], [96, 15], [108, 16], [106, 28], [115, 36], [109, 46], [114, 58], [104, 64], [100, 74], [95, 62], [92, 52], [86, 45], [80, 48], [74, 42], [67, 47], [61, 41], [55, 47], [49, 43], [45, 52], [42, 60]],
      crown: [72, 18], w: 11, bend: 2,
      back: [[24, 104], [22, 76], [26, 50], [34, 30], [60, 14], [92, 14], [110, 32], [116, 60], [116, 86], [112, 108]],
    },
    spiky: {
      mass: [[40, 52], [36, 42], [26, 36, 1], [37, 30], [32, 16, 1], [47, 21], [51, 4, 1], [61, 16], [72, 1, 1], [78, 14], [93, 5, 1], [93, 20], [109, 16, 1], [102, 32], [108, 46, 1], [101, 52], [98, 62], [94, 58], [92, 50], [86, 44], [80, 48], [75, 41], [68, 47], [62, 41], [56, 47], [50, 42], [46, 50]],
      crown: [72, 26], w: 9, bend: 0,
    },
    bob: {
      mass: [[35, 92], [33, 70], [34, 46], [39, 27], [51, 13], [68, 7], [86, 10], [100, 22], [106, 40], [107, 64], [105, 88], [99, 92], [97, 76], [95, 60], [91, 50], [84, 46], [76, 47], [68, 46], [60, 47], [52, 48], [46, 52], [42, 62], [42, 78], [43, 90]],
      crown: [70, 16], w: 9, bend: 0, inward: 0.18,
    },
    bald: {
      mass: [[97, 44], [101, 42], [103, 50], [100, 56], [97, 52]],
      crown: [100, 38], w: 4, bend: 0,
    },
  };

  const MOOD_BY_TAG = {
    grumpy: 'stern', stoic: 'stern', fierce: 'stern', proud: 'stern',
    funny: 'smile', energetic: 'smile', kind: 'smile', naive: 'smile',
    sarcastic: 'smirk', greedy: 'smirk', arrogant: 'smirk', mysterious: 'smirk',
  };

  const BODY = [[-4, 132, 1], [-4, 112], [4, 103], [18, 96], [36, 93], [52, 95], [66, 99], [80, 95], [92, 91], [108, 94], [122, 100], [132, 108], [132, 132, 1]];

  /**
   * Målar karaktären (utan bakgrund) på en översamplad duk. Med target ritas
   * i stället på en befintlig (redan skalad) duk, och headOnly hoppar över
   * hals och kläder – så får helfiguren samma ansikte, frisyr och huvudbonad.
   * layer 'back' ritar bara det som ligger bakom kroppen, 'front' resten.
   */
  function paintPortraitLayer(def, { target = null, headOnly = false, layer = 'all' } = {}) {
    const look = def.look;
    const F = FACES[look.face] || FACES.soft;
    const mood = look.mood || (def.tags || []).map((t) => MOOD_BY_TAG[t]).find(Boolean) || 'calm';
    const rnd = R.mulberry32(strHash(def.id));
    const cv = target ? target.canvas : document.createElement('canvas');
    if (!target) {
      cv.width = PS * SS;
      cv.height = PS * SS;
    }
    const ctx = target || cv.getContext('2d');
    if (!target) ctx.scale(SS, SS);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const skinR = ramp(look.skin, 1, { soft: true });
    const hairR = ramp(look.hair);
    const outR = ramp(look.outfit);
    const accR = ramp(look.accent || look.outfit);
    const goldR = ramp('#e0b040');
    const steelR = ramp('#a8b0b8');
    const eyeR = ramp(look.eyes || '#3a2a1a');
    const lipR = ramp(mix(look.skin, F.lips ? '#c0484c' : '#8a3a34', F.lips ? 0.45 : 0.35), 1, { soft: true });
    const browR = ramp(mix(look.hair, '#2a1a12', look.hairStyle === 'bald' ? 0.4 : 0.25));
    const elemC = hexToRgb(ELEMENT_HEX[def.element] || '#d8b848');
    const hg = look.headgear;
    const style = HAIR[look.hairStyle] || HAIR.short;
    const hood = hg === 'hood';
    const head = F.head;
    const [ex0, ex1] = [50, 70.5];
    const ey = F.eyeY;

    /* ---------- 1. Bakre lager ---------- */
    const HOOD_BACK = [[26, 132, 1], [26, 96], [29, 60], [36, 32], [50, 14], [68, 7], [88, 10], [104, 24], [112, 48], [114, 84], [112, 132, 1]];
    // I helfiguren klipps huvan och huvudbonaden vid axlarna
    const headClip = () => { if (headOnly) { ctx.beginPath(); ctx.rect(-40, -40, PS + 80, 140); ctx.clip(); } };
    // Under hatt syns inget hår ovanför brättet
    const hatClip = () => { if (hg === 'witchHat') { ctx.beginPath(); ctx.rect(0, 30, PS, PS); ctx.clip(); } };
    if (layer !== 'front') {
      if (hood) {
        ctx.save();
        headClip();
        paintCloth(HOOD_BACK, outR, -0.6);
        blob(ctx, 68, 60, 30, 36, tone(outR, 0), 0.75);
        ctx.restore();
      }
      if (style.back && !hood) {
        ctx.save();
        hatClip();
        paintLocks(ctx, style.back, [68, 20], hairR, rnd, { step: 6, w: 11, inward: 0.15, lit: -0.7, extra: 0.4, sheen: false });
        ctx.restore();
      }
      if (style.tail && !hood) paintLocks(ctx, style.tail.pts, style.tail.crown, hairR, rnd, { step: 4, w: 8, inward: 0.1, lit: -0.3, extra: 0.6 });
    }
    if (layer === 'back') return cv;

    /* ---------- 2. Hals ---------- */
    const NECK = [[55, 86], [54, 99], [50, 112], [92, 112], [88, 98], [87, 74]];
    if (!headOnly) {
      fillShape(ctx, NECK, tc(skinR, 2.6));
      ctx.save();
      clipTo(ctx, NECK);
      blob(ctx, 58, 102, 6, 10, tone(skinR, 3.8), 0.6);
      softShape(ctx, 3, css(tone(skinR, 0.8), 0.85), shift(head, 2, 6));
      softLine(ctx, 1.5, css(tone(skinR, 1.5), 0.5), [[83, 84], [76, 98], [72, 110]], 1.6);
      ctx.restore();
      strokeShape(ctx, NECK, tc(skinR, 0.6), 1);

      /* ---------- 3. Kläder ---------- */
      paintOutfitHD();
    }

    /* ---------- 4. Huvud ---------- */
    const hx = look.face === 'broad' ? 1 : 0;
    fillShape(ctx, head, tc(skinR, 3.1));
    ctx.save();
    clipTo(ctx, head);
    const lg = ctx.createLinearGradient(40, 30, 100, 70);
    lg.addColorStop(0, css(tone(skinR, 4.2), 0.55));
    lg.addColorStop(0.45, css(tone(skinR, 3), 0));
    lg.addColorStop(1, css(tone(skinR, 1.2), 0.55));
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, PS, PS);
    // Närmre sidans skuggplan (bortom kindbenet) och käklinjen
    softShape(ctx, 3, css(tone(skinR, 0.5), 0.6), [[78, 40], [100, 40], [100, 64], [96, 76], [88, 86], [76, 93], [64, 97], [70, 88], [75, 80], [79 + hx, 70], [80 + hx, 60], [79, 50]]);
    softLine(ctx, 3, css(tone(skinR, 0.9), 0.65), [[95, 66], [88, 82], [76, 91], [62, 96]], 4);
    // Ögonhålor och pannans ljus
    blob(ctx, ex0, ey - 1, 7, 5, tone(skinR, 1.7), 0.55);
    blob(ctx, ex1, ey - 1, 9, 5.5, tone(skinR, 1.6), 0.6);
    blob(ctx, 56, 34, 15, 10, tone(skinR, 4.8), 0.6);
    blob(ctx, 47, 66, 5, 6.5, tone(skinR, 4.6), 0.55);
    blob(ctx, 72, 67, 6, 3.5, tone(skinR, 4.1), 0.45, -0.2);
    softShape(ctx, 2.5, css(tone(skinR, 1.4), 0.45), [[62, 74], [74, 72], [80, 76], [76, 82], [66, 80]]);
    softShape(ctx, 2.5, css(tone(skinR, 1.6), 0.4), [[41, 72], [46, 76], [48, 86], [44, 84]]);
    // Kinder
    blob(ctx, 72, 72, 6, 3.6, [214, 98, 92], look.face === 'soft' || look.face === 'young' ? 0.2 : 0.1);
    blob(ctx, 46, 74, 3, 3, [214, 98, 92], look.face === 'soft' ? 0.22 : 0.1);
    // Näsa: ljus brygga, skuggad sida, näsvinge och skugga under
    const [tx, ty] = F.tip;
    softShape(ctx, 1.2, css(tone(skinR, 1.5), 0.75), [[59, ey - 1], [61.5, ey + 8], [61 + F.nose, ty], [57, ty + 3], [55.5, ty - 1], [57.5, ey + 7]]);
    softLine(ctx, 0.9, css(tone(skinR, 4.9), 0.85), [[57, ey + 1], [55, ey + 8], [tx + 0.6, ty - 1]], 1.4);
    dot(ctx, tx + 0.4, ty - 0.4, 1.1, tc(skinR, 5, 0.75));
    blob(ctx, tx + 3.5, ty + 5, 4.5, 1.5, tone(skinR, 1.6), 0.6);
    // Haka och underläpp
    const my = F.mouthY;
    blob(ctx, 55, my + 3.5, 5, 1.4, tone(skinR, 1.7), 0.6);
    blob(ctx, 54, my + 8, 4.5, 2.6, tone(skinR, 4.5), 0.45);
    ctx.restore();
    strokeShape(ctx, head, tc(skinR, 0.5), 1.1);
    // Näsvinge och näsborre ovanpå konturen
    ctx.beginPath();
    ctx.arc(tx + 4, ty + 0.6, 2.4 * F.nose, -1.9, 1.3);
    ctx.strokeStyle = tc(skinR, 1.2);
    ctx.lineWidth = 0.9;
    ctx.stroke();
    line(ctx, [[tx - 0.2, ty + 1.6], [tx + 2.2, ty + 2.4], [tx + 3.6, ty + 2]], tc(skinR, 0.7), 1);
    line(ctx, [[tx - 1.2, ty - 1.5], [tx - 0.6, ty + 1], [tx + 0.6, ty + 1.8]], tc(skinR, 1.3, 0.8), 0.8);

    /* ---------- 5. Öra ---------- */

    /* ---------- 6. Fräknar, ärr ---------- */
    if (look.freckles) {
      for (let i = 0; i < 26; i++) {
        const side = i % 2 ? [47, 67, 5, 3] : [69, 69, 7, 3.5];
        const a = rnd() * TAU, r = Math.sqrt(rnd());
        dot(ctx, side[0] + Math.cos(a) * r * side[2], side[1] + Math.sin(a) * r * side[3], 0.45, tc(skinR, 1.2, 0.75));
      }
    }
    if (look.scar) {
      line(ctx, [[45, 47], [48.5, 53], [47.5, 62], [50, 68]], tc(skinR, 1.2, 0.9), 1.6);
      line(ctx, [[45.4, 47.2], [48.7, 53], [47.8, 62]], tc(skinR, 4.8, 0.9), 0.6);
    }

    /* ---------- 7. Ögon och bryn ---------- */
    paintEye(ex0, ey, F.farW, F.eyeH * 0.92, true);
    paintEye(ex1, ey, F.nearW, F.eyeH, false);
    paintBrow(ex0, ey, F.farW, true);
    paintBrow(ex1, ey, F.nearW, false);

    /* ---------- 8. Skägg och mun ---------- */
    if (look.beard) paintBeard('mass');
    paintMouth();
    if (look.beard && look.beard !== 'stubble') paintBeard('mustache');

    /* ---------- 9. Hår ---------- */
    const mass = style.mass;
    if (look.hairStyle !== 'bald' || hood) {
      ctx.save();
      clipTo(ctx, head);
      softShape(ctx, 2.5, css(tone(skinR, 0.8), 0.6), shift(mass, 1.5, 3.5));
      ctx.restore();
    }
    if (look.hairStyle === 'bald') {
      blob(ctx, 60, 26, 13, 7, tone(skinR, 5), 0.7, -0.3);
    }
    if (look.hairStyle === 'bald') {
      // Ingen hårmassa
    } else if (hg !== 'helmet' && hg !== 'bandana') {
      ctx.save();
      hatClip();
      paintLocks(ctx, mass, style.crown, hairR, rnd, { step: 5, w: style.w, bend: style.bend, inward: style.inward ?? 0.25 });
      ctx.restore();
    } else {
      // Under hjälm/bandana syns bara håret vid tinningarna
      ctx.save();
      polyPathRect(ctx, 0, 44, PS, 40);
      ctx.clip();
      paintLocks(ctx, mass, style.crown, hairR, rnd, { step: 5, w: style.w, bend: style.bend });
      ctx.restore();
    }
    if (style.tie && !hood) {
      fillShape(ctx, [[97, 22], [103, 19], [106, 26], [100, 30]], tc(accR, 3.2));
      strokeShape(ctx, [[97, 22], [103, 19], [106, 26], [100, 30]], tc(accR, 0.5), 0.9);
    }
    const coversEar = hood || ['long', 'bob', 'wild'].includes(look.hairStyle);
    if (look.ears === 'elf') paintEar(true);
    else if (!coversEar) paintEar();
    if (style.front && !hood) {
      ctx.save();
      if (headOnly) { ctx.beginPath(); ctx.rect(-40, -40, PS + 80, 136); ctx.clip(); }
      for (const c of style.front) paintLocks(ctx, c.pts, c.crown, hairR, rnd, { step: 4, w: 7, inward: 0.08, extra: 0.4, sheen: false });
      ctx.restore();
    }
    if (style.braids) for (const b of style.braids) paintBraid(b);

    /* ---------- 10. Huvudbonad ---------- */
    ctx.save();
    headClip();
    paintHeadgearHD();
    ctx.restore();

    return cv;

    /* ===================== Delar ===================== */
    function polyPathRect(c, x, y, w, h) { c.beginPath(); c.rect(x, y, w, h); }

    function paintCloth(pts, rmp, lit = 0) {
      const bb = bbox(pts);
      const g = ctx.createLinearGradient(bb.x0, bb.y0, bb.x1, bb.y1);
      g.addColorStop(0, tc(rmp, 3.4 + lit));
      g.addColorStop(0.55, tc(rmp, 2.6 + lit));
      g.addColorStop(1, tc(rmp, 1.6 + lit));
      fillShape(ctx, pts, g);
      strokeShape(ctx, pts, tc(rmp, 0.3), 1);
    }

    function fold(pts, rmp, w = 2) {
      softLine(ctx, 1.4, css(tone(rmp, 1), 0.65), pts, w);
      softLine(ctx, 1, css(tone(rmp, 4.4), 0.45), shift(pts, -1.6, 0), w * 0.6);
    }

    function paintEar(elf) {
      const pts = elf
        ? [[87, 58], [95, 52], [110, 34, 1], [104, 50], [100, 62], [96, 72], [90, 73]]
        : [[88, 56], [93, 53], [97, 56], [98, 63], [95, 71], [91, 74], [88, 70]];
      fillShape(ctx, pts, tc(skinR, 2.7));
      ctx.save();
      clipTo(ctx, pts);
      blob(ctx, 95, 58, 3, 6, tone(skinR, 4), 0.6);
      ctx.restore();
      strokeShape(ctx, pts, tc(skinR, 0.5), 1);
      line(ctx, elf ? [[92, 59], [100, 48], [95, 64]] : [[92, 58], [94.5, 58.5], [95, 63], [92.5, 68]], tc(skinR, 1.3), 1);
      blob(ctx, 89.5, 64, 2, 5, tone(skinR, 1.2), 0.6);
    }

    function paintEye(cx, cy, w, h, far) {
      const dir = far ? 1 : -1;
      const ix = cx + (dir * w) / 2, ox = cx - (dir * w) / 2;
      const iy = cy + 0.7, oy = cy - 0.1 - (F.lash ? 0.6 : 0);
      const up = [[ox, oy], [lerp(ox, ix, 0.3), cy - h * 0.95], [lerp(ox, ix, 0.7), cy - h * 0.95], [ix, iy]];
      const eyePath = () => {
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.bezierCurveTo(up[1][0], up[1][1], up[2][0], up[2][1], ix, iy);
        ctx.bezierCurveTo(lerp(ix, ox, 0.3), cy + h * 0.62, lerp(ix, ox, 0.75), cy + h * 0.55, ox, oy);
        ctx.closePath();
      };
      eyePath();
      const sg = ctx.createLinearGradient(0, cy - h, 0, cy + h * 0.6);
      sg.addColorStop(0, '#a89890');
      sg.addColorStop(0.55, '#ece2d8');
      sg.addColorStop(1, '#f6eee6');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.save();
      eyePath();
      ctx.clip();
      const ir = h * (far ? 0.78 : 0.82);
      const icx = cx - w * 0.07, icy = cy + h * 0.02;
      const ig = ctx.createRadialGradient(icx - ir * 0.2, icy + ir * 0.35, ir * 0.1, icx, icy, ir);
      ig.addColorStop(0, tc(eyeR, 4.6));
      ig.addColorStop(0.55, tc(eyeR, 3));
      ig.addColorStop(1, tc(eyeR, 0.6));
      dot(ctx, icx, icy, ir, ig);
      dot(ctx, icx, icy, ir * 0.42, '#140c0a');
      // Ögonlockets skugga över ögat
      const lg2 = ctx.createLinearGradient(0, cy - h, 0, cy);
      lg2.addColorStop(0, 'rgba(40,20,20,0.55)');
      lg2.addColorStop(1, 'rgba(40,20,20,0)');
      ctx.fillStyle = lg2;
      ctx.fillRect(cx - w, cy - h * 1.2, w * 2, h * 1.2);
      dot(ctx, icx - ir * 0.38, icy - ir * 0.36, Math.max(0.7, ir * 0.24), 'rgba(255,255,255,0.95)');
      dot(ctx, icx + ir * 0.35, icy + ir * 0.35, 0.4, 'rgba(255,255,255,0.6)');
      ctx.restore();
      // Övre ögonlock (fransrad), veck och undre lock
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.bezierCurveTo(up[1][0], up[1][1], up[2][0], up[2][1], ix, iy);
      ctx.strokeStyle = '#24140e';
      ctx.lineWidth = far ? 1.2 : 1.5;
      ctx.stroke();
      if (F.lash) {
        line(ctx, [[ox + dir * 0.6, oy - 0.2], [ox - dir * 1.6, oy - 1.6], [ox - dir * 2.6, oy - 2.4]], '#24140e', 1);
        if (!far) line(ctx, [[ox + dir * 2, cy - h * 0.8], [ox - dir * 0.4, cy - h * 1.3]], '#24140e', 0.7);
      }
      line(ctx, [[lerp(ox, ix, 0.12), cy - h * 1.05], [lerp(ox, ix, 0.45), cy - h * 1.55], [lerp(ox, ix, 0.85), cy - h * 1.2]], tc(skinR, 1.3, 0.75), 0.8);
      line(ctx, [[lerp(ix, ox, 0.25), cy + h * 0.7], [lerp(ix, ox, 0.7), cy + h * 0.66], [ox, oy + 0.4]], tc(skinR, 1.6, 0.6), 0.7);
      dot(ctx, ix - dir * 0.6, iy - 0.2, 0.6, tc(skinR, 1.6, 0.7));
    }

    function paintBrow(cx, cy, w, far) {
      const dir = far ? 1 : -1;
      const t = F.brow * (far ? 0.85 : 1);
      const low = mood === 'stern' ? 1.4 : mood === 'smile' ? -0.6 : 0;
      const raise = mood === 'smirk' && !far ? -1.2 : 0;
      const y0 = cy - F.eyeH - 4.2;
      const inner = [cx + dir * w * 0.62, y0 + low + 0.6 + raise];
      const peak = [cx - dir * w * 0.12, y0 - 1.6 + raise];
      const outer = [cx - dir * w * 0.62, y0 + 0.4 + raise];
      const pts = [
        [inner[0], inner[1] + t * 0.45, 1], [inner[0] - dir * 0.6, inner[1] - t * 0.6],
        [peak[0], peak[1] - t * 0.45], [outer[0], outer[1], 1], [peak[0], peak[1] + t * 0.5],
      ];
      fillShape(ctx, pts, tc(browR, 1.6));
      ctx.save();
      clipTo(ctx, pts);
      for (let i = 0; i < 6; i++) {
        const k = i / 5;
        const x = lerp(inner[0], outer[0], k);
        line(ctx, [[x, lerp(inner[1], outer[1], k) + t * 0.4], [x - dir * 2.2, lerp(peak[1], outer[1], k) - t * 0.4]], tc(browR, 3.4, 0.6), 0.5);
      }
      ctx.restore();
    }

    function paintMouth() {
      const [m0, m1] = F.mouth;
      const my = F.mouthY;
      const mid = lerp(m0, m1, 0.45);
      let c0 = 0, c1 = 0, cm = 0;
      if (mood === 'smile') { c0 = -1.3; c1 = -1.6; cm = 0.5; }
      if (mood === 'stern') { c0 = 0.8; c1 = 0.9; cm = -0.2; }
      if (mood === 'smirk') { c1 = -1.8; c0 = 0.3; }
      const L = [m0, my + c0], Rr = [m1, my - 0.4 + c1], M = [mid, my + cm];
      const lipH = F.lips ? 2.2 : 1.5;
      // Överläpp
      const upper = [[L[0], L[1], 1], [lerp(L[0], M[0], 0.5), my - lipH], [M[0] - 0.5, my - lipH + 0.6], [M[0] + 1, my - lipH], [lerp(M[0], Rr[0], 0.6), my - lipH * 0.7], [Rr[0], Rr[1], 1], [lerp(M[0], Rr[0], 0.5), Rr[1] * 0.5 + M[1] * 0.5 + 0.3], [M[0], M[1] + 0.3]];
      fillShape(ctx, upper, tc(lipR, F.lips ? 2.2 : 2));
      // Underläpp
      const lowH = F.lips ? 3 : 2.1;
      const lower = [[L[0] + 0.5, L[1] + 0.3, 1], [M[0], M[1] + 0.4], [lerp(M[0], Rr[0], 0.5), (M[1] + Rr[1]) / 2 + 0.4], [Rr[0] - 0.5, Rr[1] + 0.3, 1], [lerp(M[0], Rr[0], 0.45), my + lowH], [lerp(L[0], M[0], 0.6), my + lowH + 0.2]];
      fillShape(ctx, lower, tc(lipR, F.lips ? 3.2 : 3));
      blob(ctx, M[0] + 0.5, my + lowH * 0.55, 3, 0.9, tone(lipR, 4.8), 0.7);
      // Munspringa
      line(ctx, [L, [lerp(L[0], M[0], 0.5), (L[1] + M[1]) / 2 + 0.2], M, [lerp(M[0], Rr[0], 0.5), (M[1] + Rr[1]) / 2 + 0.2], Rr], tc(lipR, 0.4), 1.05);
      dot(ctx, L[0] - 0.3, L[1] - 0.1, 0.6, tc(skinR, 1.2, 0.8));
      dot(ctx, Rr[0] + 0.4, Rr[1] - 0.1, 0.7, tc(skinR, 1.2, 0.8));
      if (mood === 'smile') line(ctx, [[Rr[0] + 1.5, Rr[1] - 2.5], [Rr[0] + 2.4, Rr[1] + 0.3], [Rr[0] + 1.6, Rr[1] + 2.4]], tc(skinR, 1.6, 0.55), 0.8);
    }

    function paintBeard(part) {
      const full = look.beard === 'full' || look.beard === 'braided';
      if (part === 'mustache') {
        const my = F.mouthY;
        const pts = [[46, my + 0.5, 1], [49, my - 3.2], [55, my - 5], [61, my - 4], [66, my - 1], [67, my + 1.5, 1], [61, my - 1.6], [55, my - 2.3], [50, my - 1.2]];
        fillShape(ctx, pts, tc(hairR, 2.4));
        ctx.save();
        clipTo(ctx, pts);
        for (let i = 0; i < 10; i++) {
          const x = lerp(47, 66, i / 9);
          line(ctx, [[x + (x < 56 ? 1.5 : -1.5), my - 4.5], [x, my + 0.5]], tc(hairR, i % 2 ? 1 : 3.8, 0.7), 0.6);
        }
        ctx.restore();
        strokeShape(ctx, pts, tc(hairR, 0.6), 0.8);
        return;
      }
      const my = F.mouthY;
      const outer = full
        ? [[95, 52], [97, 70], [93, 87], [84, 101], [70, 110], [58, 111], [48, 104], [43, 92], [44, 82]]
        : [[94, 54], [95, 68], [91, 80], [82, 90], [69, 96], [57, 98], [50, 94], [46, 86], [45, 80]];
      const inner = full
        ? [[47, my - 2], [50, my + 2.5], [56, my + 4], [62, my + 3], [67, my - 1], [75, 72], [83, 64], [89, 54]]
        : [[47, my - 2], [50, my + 2.5], [56, my + 4.2], [62, my + 3], [67, my - 1], [76, 75], [85, 68], [90, 56]];
      const pts = outer.concat(inner);
      if (look.beard === 'stubble') {
        ctx.save();
        clipTo(ctx, head);
        softShape(ctx, 2.5, css(tone(hairR, 1.5), 0.3), pts);
        clipTo(ctx, pts);
        for (let i = 0; i < 260; i++) dot(ctx, 44 + rnd() * 54, 62 + rnd() * 38, 0.35, tc(hairR, 1.2, 0.55));
        ctx.restore();
        return;
      }
      ctx.save();
      clipTo(ctx, full ? pts : head.concat([]));
      if (!full) clipTo(ctx, pts);
      if (!full) softShape(ctx, 2.5, css(tone(hairR, 2), 0.5), pts);
      else fillShape(ctx, pts, tc(hairR, 2.3));
      const crown = [70, 60];
      const tips = samplePoly(outer, 3.2);
      for (let i = 0; i < 120; i++) {
        const p = i < tips.length ? tips[i] : tips[Math.floor(rnd() * tips.length)];
        const t = i < tips.length ? 1 : 0.5 + rnd() * 0.4;
        const x1 = lerp(crown[0], p[0], t), y1 = lerp(crown[1], p[1], t);
        const x0 = lerp(x1, crown[0], 0.35), y0 = lerp(y1, crown[1], 0.35);
        const v = clamp(lightAt(x1, y1) + (rnd() - 0.5) * 0.4, 0, 1);
        lockPath(ctx, x0, y0, x1, y1, full ? 3.5 + rnd() * 2 : 2.4 + rnd() * 1.4, (rnd() - 0.5) * 2);
        ctx.fillStyle = tc(hairR, (full ? 1.3 : 1.9) + v * 2.6, full ? 1 : 0.8);
        ctx.fill();
      }
      if (full) softLine(ctx, 2, css(tone(hairR, 0.6), 0.7), inner, 2);
      ctx.restore();
      if (full) strokeShape(ctx, outer, tc(hairR, 0.4), 1, false);
      if (look.beard === 'braided') paintBraid([[58, 104], [59, 114], [60, 124], [61, 132]], 7);
    }

    function paintBraid(pts, wd = 8) {
      const segs = 7;
      for (let s = 0; s < pts.length - 1; s++) {
        const [a, b] = [pts[s], pts[s + 1]];
        for (let k = 0; k < segs / 2; k++) {
          const t = (k + 0.5) / (segs / 2);
          const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t);
          const side = (s * 4 + k) % 2 ? 1 : -1;
          const e = [[x - wd / 2, y - 2.5], [x + side * 1.2, y - 3.8], [x + wd / 2, y - 1.5], [x + wd / 2 - 1, y + 2.4], [x - side * 1, y + 3], [x - wd / 2 + 0.5, y + 1]];
          const g = ctx.createLinearGradient(x - wd / 2, y - 3, x + wd / 2, y + 3);
          g.addColorStop(0, tc(hairR, 3.8));
          g.addColorStop(1, tc(hairR, 1.6));
          fillShape(ctx, e, g);
          strokeShape(ctx, e, tc(hairR, 0.5), 0.8);
          line(ctx, [[x - wd * 0.3, y - 1.5], [x + wd * 0.3, y + 1.2]], tc(hairR, 4.6, 0.6), 0.6);
        }
      }
      const end = pts[pts.length - 1];
      fillShape(ctx, [[end[0] - 3, end[1] - 2], [end[0] + 3, end[1] - 2], [end[0] + 3, end[1] + 1], [end[0] - 3, end[1] + 1]], tc(accR, 3));
      paintLocks(ctx, [[end[0] - 3, end[1] + 1], [end[0] + 3, end[1] + 1], [end[0] + 4, end[1] + 8], [end[0], end[1] + 10], [end[0] - 4, end[1] + 8]], [end[0], end[1] - 2], hairR, rnd, { step: 2, w: 3, inward: 0.3, sheen: false });
    }

    function paintOutfitHD() {
      const os = look.outfitStyle;
      if (os === 'plate') {
        const clothR = ramp(mix(look.outfit, '#1e2632', 0.68));
        paintCloth(BODY, clothR);
        // Bröstplåt
        const chest = [[36, 132, 1], [38, 112], [46, 102], [60, 100], [76, 99], [90, 101], [98, 110], [100, 132, 1]];
        paintMetal(ctx, chest, outR, rnd, { rust: look.rusty ? 0.6 : 0 });
        line(ctx, [[68, 101], [67, 116], [66, 132]], tc(outR, 4.8, 0.8), 1);
        line(ctx, [[69.6, 101], [68.8, 116], [68, 132]], tc(outR, 1, 0.8), 0.8);
        if (look.accent) {
          const tab = [[54, 132, 1], [56, 121], [66, 119], [78, 120], [80, 132, 1]];
          paintCloth(tab, accR);
          line(ctx, [[56, 121.5], [66, 119.5], [78, 120.5]], tc(goldR, 4), 1.2);
        }
        // Emblem
        const em = [[67, 106, 1], [70, 110, 1], [67, 114, 1], [64, 110, 1]];
        fillShape(ctx, em, tc(goldR, 3.4));
        strokeShape(ctx, em, tc(goldR, 0.8), 0.8);
        dot(ctx, 66.4, 108.6, 0.8, tc(goldR, 5));
        // Vadderad krage runt halsen
        const collar = [[48, 97], [51, 90], [60, 93], [72, 94], [84, 89], [91, 88], [95, 95], [87, 101], [70, 103], [55, 102]];
        paintCloth(collar, clothR, 0.4);
        for (const x of [56, 64, 72, 80, 88]) line(ctx, [[x, 92], [x - 1, 101]], tc(clothR, 1.2, 0.8), 0.7);
        // Axelskydd i lameller
        const lf1 = [[-6, 104], [4, 96], [18, 92], [32, 95], [41, 103], [43, 113], [36, 117], [20, 115], [4, 117], [-6, 120]];
        const lf2 = [[-6, 118], [6, 115], [22, 114], [37, 116], [41, 123], [32, 127], [12, 127], [-6, 130]];
        const lf3 = [[-6, 128], [10, 125], [30, 126], [39, 132], [-6, 134]];
        const ln1 = [[84, 106], [90, 96], [105, 91], [120, 93], [132, 101], [132, 120], [119, 117], [103, 116], [90, 118], [84, 113]];
        const ln2 = [[85, 117], [102, 115], [120, 116], [132, 118], [132, 129], [114, 127], [94, 127], [86, 124]];
        const ln3 = [[86, 126], [104, 125], [122, 126], [132, 127], [132, 134], [88, 134]];
        for (const p of [lf3, lf2, lf1]) paintMetal(ctx, p, outR, rnd, { rust: look.rusty ? 0.3 : 0 });
        for (const p of [ln3, ln2, ln1]) paintMetal(ctx, p, outR, rnd, { rust: look.rusty ? 0.3 : 0 });
        for (const [x, y] of [[10, 113], [24, 112], [36, 112], [93, 113], [107, 112], [121, 113]]) {
          dot(ctx, x, y, 1.1, tc(outR, 0.8));
          dot(ctx, x - 0.3, y - 0.4, 0.55, tc(outR, 5));
        }
      } else if (os === 'leather' || os === 'fur') {
        paintCloth(BODY, outR);
        const shirt = ramp(os === 'fur' ? '#8a6a4a' : '#d8ccb0');
        const v = [[54, 96], [66, 116, 1], [80, 94]];
        fillShape(ctx, v, tc(shirt, 2.6));
        blob(ctx, 66, 100, 10, 6, tone(skinR, 0.8), 0.25);
        const flapF = [[48, 95], [56, 95], [66, 116, 1], [53, 106]];
        const flapN = [[80, 94], [88, 92], [79, 108], [66, 116, 1]];
        paintCloth(flapF, outR, 0.7);
        paintCloth(flapN, outR, 0.1);
        for (const p of [[[50, 99], [59, 108]], [[84, 97], [76, 108]], [[20, 101], [4, 112]], [[112, 99], [126, 110]]]) {
          ctx.setLineDash([1.2, 1.4]);
          line(ctx, p, tc(outR, 4.6, 0.8), 0.6);
          ctx.setLineDash([]);
        }
        if (os === 'leather') {
          const strap = [[30, 96, 1], [37, 94], [104, 132, 1], [94, 134, 1]];
          paintCloth(strap, ramp('#4a2e1c'));
          const buckle = [[62, 110, 1], [69, 110, 1], [71, 117, 1], [64, 117, 1]];
          strokeShape(ctx, buckle, tc(goldR, 3.8), 1.4);
          // Axelskydd i läder på bortre axeln
          const pad = [[-4, 106], [6, 97], [22, 94], [34, 99], [35, 108], [22, 110], [6, 113], [-4, 116]];
          paintCloth(pad, ramp(mix(look.outfit, '#2a1a10', 0.35)), 0.6);
          ctx.setLineDash([1.2, 1.4]);
          line(ctx, [[0, 112], [8, 109], [22, 106], [32, 104]], tc(goldR, 2.4, 0.8), 0.6);
          ctx.setLineDash([]);
        } else {
          const furR = ramp(mix(look.outfit, '#cbb894', 0.45));
          const mantle = [[-4, 108], [6, 97], [24, 89], [44, 87], [58, 93], [72, 94], [88, 86], [108, 88], [124, 96], [132, 106], [132, 120], [114, 114], [96, 110], [76, 114], [58, 112], [40, 113], [22, 115], [6, 119], [-4, 122]];
          paintLocks(ctx, mantle, [66, 74], furR, rnd, { step: 3.5, w: 7, inward: 0.55, extra: 0.3, sheen: false });
          // Remmar och spänne
          dot(ctx, 66, 108, 3, tc(goldR, 3));
          dot(ctx, 65.2, 107.2, 1, tc(goldR, 5));
        }
      } else if (os === 'robe') {
        paintCloth(BODY, outR);
        const inner = [[52, 95], [66, 124, 1], [82, 93]];
        const under = ramp(mix(look.accent || look.outfit, '#d8ccb0', 0.55));
        paintCloth(inner, under, -0.2);
        blob(ctx, 66, 99, 9, 6, tone(skinR, 0.8), 0.3);
        line(ctx, [[49, 94], [57, 108], [66, 126]], tc(accR, 3.2), 5);
        line(ctx, [[85, 92], [76, 108], [66, 126]], tc(accR, 2.4), 5);
        line(ctx, [[47.5, 93], [56, 108], [64.5, 126]], tc(accR, 4.8, 0.7), 0.8);
        for (const [x, y] of [[54, 103], [60, 114], [79, 103], [73, 114]]) dot(ctx, x, y, 1, tc(goldR, 3.8));
        fold([[22, 98], [16, 116], [14, 132]], outR, 2.4);
        fold([[110, 96], [116, 114], [118, 132]], outR, 2.4);
        fold([[38, 102], [40, 120], [38, 132]], outR, 1.6);
        fold([[96, 100], [94, 118], [96, 132]], outR, 1.6);
      } else {
        // Mantel (cloak) över en tunika
        paintCloth(BODY, ramp(mix(look.accent || look.outfit, look.outfit, 0.6)), -0.4);
        const far = [[-4, 110], [6, 99], [22, 94], [44, 92], [53, 96], [49, 112], [46, 132, 1], [-4, 132, 1]];
        const near = [[132, 108], [124, 99], [106, 93], [88, 91], [81, 96], [85, 112], [90, 132, 1], [132, 132, 1]];
        paintCloth(far, outR, 0.3);
        paintCloth(near, outR, -0.2);
        fold([[18, 100], [12, 118], [10, 132]], outR, 2);
        fold([[34, 98], [32, 118], [30, 132]], outR, 1.6);
        fold([[110, 97], [116, 116], [118, 132]], outR, 2);
        if (!hood) {
          const cowl = [[44, 96], [54, 88], [66, 93], [80, 88], [92, 90], [88, 98], [66, 101], [50, 100]];
          paintCloth(cowl, outR, 0.5);
        }
        dot(ctx, 66, 100, 3.4, tc(goldR, 3));
        dot(ctx, 66, 100, 1.8, css(elemC));
        dot(ctx, 65.3, 99.3, 0.7, 'rgba(255,255,255,0.9)');
      }
    }

    function paintHeadgearHD() {
      switch (hg) {
        case 'hood': {
          const rim = [[40, 100], [42, 78], [40, 58], [41, 40], [49, 25], [64, 17], [80, 18], [93, 29], [98, 46], [98, 66], [95, 82], [93, 96], [106, 100], [110, 72], [108, 44], [99, 22], [80, 8], [56, 8], [37, 20], [29, 42], [29, 68], [31, 100]];
          ctx.save();
          clipTo(ctx, head);
          softLine(ctx, 4, 'rgba(18,10,14,0.6)', [[42, 80], [42, 52], [48, 30], [64, 20], [80, 21], [94, 32], [98, 52], [96, 80]], 6);
          ctx.restore();
          paintCloth(rim, outR, 0.2);
          line(ctx, [[42, 78], [40, 58], [41, 40], [49, 25], [64, 17], [80, 18], [93, 29], [98, 46], [98, 66], [95, 82]], tc(outR, 4.4, 0.7), 1);
          fold([[34, 40], [34, 70], [36, 98]], outR, 1.6);
          fold([[104, 40], [106, 70], [102, 96]], outR, 1.6);
          break;
        }
        case 'helmet':
        case 'horned': {
          const horned = hg === 'horned';
          const dome = horned
            ? [[40, 44], [38, 30], [45, 16], [58, 8], [74, 7], [90, 12], [100, 26], [102, 42], [99, 50], [86, 42], [70, 39], [54, 41]]
            : [[38, 48], [37, 32], [44, 16], [58, 7], [75, 6], [91, 12], [101, 26], [103, 44], [101, 60], [95, 62], [92, 50], [78, 45], [62, 45], [48, 48]];
          if (horned) {
            for (const [root, tip, b] of [[[44, 30], [16, 2], -8], [[96, 24], [122, -2], 8]]) {
              const hR = ramp('#e6dcc2');
              const g = lockPath(ctx, root[0], root[1], tip[0], tip[1], 12, b);
              const gg = ctx.createLinearGradient(root[0], root[1], tip[0], tip[1]);
              gg.addColorStop(0, tc(hR, 2));
              gg.addColorStop(0.5, tc(hR, 3.6));
              gg.addColorStop(1, tc(hR, 4.6));
              ctx.fillStyle = gg;
              ctx.fill();
              ctx.strokeStyle = tc(hR, 0.4);
              ctx.lineWidth = 1;
              ctx.stroke();
              for (let k = 1; k < 6; k++) {
                const t = k / 7, wd = 6 * (1 - t);
                const px = lerp(lerp(root[0], g.mx, t), lerp(g.mx, tip[0], t), t), py = lerp(lerp(root[1], g.my, t), lerp(g.my, tip[1], t), t);
                line(ctx, [[px + g.nx * wd, py + g.ny * wd], [px - g.nx * wd, py - g.ny * wd]], tc(hR, 1.4, 0.7), 0.7);
              }
            }
          }
          paintMetal(ctx, dome, steelR, rnd, {});
          line(ctx, [[64, 8], [62, 24], [60, 44]], tc(steelR, 5, 0.85), 1.4);
          line(ctx, [[66.5, 8], [64.5, 24], [62.5, 44]], tc(steelR, 1, 0.8), 1);
          const band = horned ? [[40, 44], [54, 40], [70, 38], [86, 41], [99, 49]] : [[38, 48], [48, 47], [62, 44], [78, 44], [92, 49], [101, 59]];
          line(ctx, band, tc(horned ? goldR : steelR, 0.4), 5.5);
          line(ctx, band, tc(horned ? goldR : steelR, 3.2), 3.8);
          line(ctx, shift(band, 0, -1), tc(horned ? goldR : steelR, 4.8, 0.8), 0.8);
          for (const [x, y] of samplePoly(band, 8).slice(0, -1)) {
            dot(ctx, x, y + 0.2, 0.8, tc(steelR, 0.8));
            dot(ctx, x - 0.2, y - 0.1, 0.4, tc(steelR, 5));
          }
          if (!horned) {
            // Nässkydd
            const nasal = [[57, 44], [62, 44], [60, 62], [56.5, 64, 1]];
            paintMetal(ctx, nasal, steelR, rnd, {});
          }
          break;
        }
        case 'witchHat': {
          const brim = [[20, 40], [30, 31], [50, 26], [72, 24], [96, 26], [114, 30], [118, 36], [104, 40], [80, 40], [58, 40], [36, 43]];
          softShape(ctx, 3, css(tone(skinR, 0.4), 0.6), shift(brim, 2, 5));
          paintCloth(brim, outR, 0.2);
          const cone = [[42, 34], [50, 18], [58, 2], [70, -8], [84, -4], [100, 4, 1], [86, 6], [80, 14], [84, 32]];
          paintCloth(cone, outR, 0.4);
          const bandP = [[43, 33], [48, 25], [66, 25], [84, 26], [84, 33], [64, 34]];
          paintCloth(bandP, accR, 0.4);
          const bk = [[60, 25], [68, 25], [68, 33], [60, 33]];
          strokeShape(ctx, bk, tc(goldR, 3.6), 1.4);
          fold([[56, 8], [54, 20]], outR, 1.4);
          break;
        }
        case 'circlet': {
          const band = [[40, 44], [50, 41], [62, 39.5], [76, 40], [88, 42], [97, 47]];
          line(ctx, band, tc(goldR, 0.6), 3);
          line(ctx, band, tc(goldR, 3.4), 1.8);
          line(ctx, shift(band, 0, -0.6), tc(goldR, 5, 0.9), 0.6);
          const gem = [[60, 36.5, 1], [63, 40, 1], [60, 43.5, 1], [57, 40, 1]];
          fillShape(ctx, gem, css(elemC));
          strokeShape(ctx, gem, tc(goldR, 0.8), 0.9);
          dot(ctx, 59.2, 38.8, 0.8, 'rgba(255,255,255,0.9)');
          break;
        }
        case 'headband': {
          const band = [[39, 46], [50, 42], [64, 40], [78, 40.5], [92, 44], [101, 50]];
          line(ctx, band, tc(accR, 0.6), 5);
          line(ctx, band, tc(accR, 3), 3.6);
          line(ctx, shift(band, 0, -1), tc(accR, 4.8, 0.7), 0.8);
          paintCloth([[100, 48], [110, 56], [112, 70], [106, 62], [101, 54]], accR, -0.2);
          paintCloth([[100, 50], [104, 62], [100, 76], [99, 62]], accR, -0.5);
          break;
        }
        case 'bandana': {
          const cap = [[38, 48], [36, 32], [44, 16], [58, 7], [75, 6], [92, 12], [102, 26], [104, 44], [100, 54], [94, 52], [86, 44], [70, 42], [54, 44], [44, 48]];
          paintCloth(cap, accR, 0.4);
          ctx.save();
          clipTo(ctx, cap);
          for (let i = 0; i < 14; i++) dot(ctx, 42 + (i * 37) % 58, 14 + ((i * 23) % 30), 0.9, 'rgba(240,230,210,0.75)');
          fold([[50, 20], [56, 40]], accR, 1.4);
          fold([[80, 12], [88, 38]], accR, 1.4);
          ctx.restore();
          paintCloth([[100, 36], [114, 44], [116, 58], [108, 50], [102, 46]], accR, -0.3);
          paintCloth([[101, 40], [108, 56], [104, 66], [100, 52]], accR, -0.6);
          dot(ctx, 102, 40, 3, tc(accR, 2.2));
          break;
        }
        case 'cap': {
          const cap = [[42, 32], [46, 18], [62, 8], [84, 6], [104, 12], [112, 22], [104, 30], [80, 33], [58, 35]];
          const capR = ramp(mix(look.outfit, '#3a2418', 0.25));
          paintCloth(cap, capR, 0.3);
          line(ctx, [[43, 33], [60, 35], [80, 34], [104, 31], [111, 24]], tc(capR, 0.8, 0.9), 2.4);
          const feather = { root: [96, 18], tip: [124, -4] };
          const g = lockPath(ctx, feather.root[0], feather.root[1], feather.tip[0], feather.tip[1], 7, -4);
          ctx.fillStyle = tc(accR, 3.4);
          ctx.fill();
          strand(ctx, feather.root[0], feather.root[1], feather.tip[0], feather.tip[1], g, 0, tc(accR, 5), 0.7);
          ctx.strokeStyle = tc(accR, 0.8);
          ctx.lineWidth = 0.8;
          lockPath(ctx, feather.root[0], feather.root[1], feather.tip[0], feather.tip[1], 7, -4);
          ctx.stroke();
          break;
        }
        default:
          break;
      }
    }
  }

  /** Mörk pixelkontur runt figuren och skarpa kanter (inga halvgenomskinliga pixlar). */
  function crispOutline(cv, rgb) {
    const ctx = cv.getContext('2d');
    const { width: w, height: h } = cv;
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) solid[i] = d[i * 4 + 3] >= 110 ? 1 : 0;
    for (let i = 0; i < w * h; i++) {
      const a = d[i * 4 + 3] / 255;
      if (solid[i]) {
        // Blanda mot konturfärgen där kanten är halvgenomskinlig
        for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(d[i * 4 + k] * a + rgb[k] * (1 - a));
        d[i * 4 + 3] = 255;
        continue;
      }
      const x = i % w, y = (i / w) | 0;
      const near = (x > 0 && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || (y > 0 && solid[i - w]) || (y < h - 1 && solid[i + w]);
      if (near) { d[i * 4] = rgb[0]; d[i * 4 + 1] = rgb[1]; d[i * 4 + 2] = rgb[2]; d[i * 4 + 3] = 255; }
      else d[i * 4 + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function renderPortrait(def) {
    const layer = paintPortraitLayer(def);
    const fig = document.createElement('canvas');
    fig.width = PS;
    fig.height = PS;
    const fctx = fig.getContext('2d');
    fctx.imageSmoothingEnabled = true;
    fctx.imageSmoothingQuality = 'high';
    fctx.drawImage(layer, 0, 0, PS, PS);
    crispOutline(fig, OUTLINE);

    const out = document.createElement('canvas');
    out.width = PS;
    out.height = PS;
    const ctx = out.getContext('2d');
    // Bakgrund: varm vägg med elementets ljus bakom huvudet
    const elem = ELEMENT_HEX[def.element] || '#b08a5a';
    const g = ctx.createRadialGradient(62, 46, 6, 64, 60, 96);
    g.addColorStop(0, mix(mix(elem, '#f0dcb4', 0.72), '#ffffff', 0.1));
    g.addColorStop(0.45, mix(elem, '#c49a6c', 0.75));
    g.addColorStop(1, mix(elem, '#4a2e1c', 0.82));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, PS, PS);
    const rnd = R.mulberry32(7);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(${rnd() < 0.5 ? '255,240,210' : '60,36,20'},${0.05 + rnd() * 0.06})`;
      ctx.fillRect(Math.floor(rnd() * PS), Math.floor(rnd() * PS), 1 + Math.floor(rnd() * 2), 1);
    }
    ctx.drawImage(fig, 0, 0);
    return out;
  }

  /* =======================================================================
     Helfigur 40x56 – samma huvud som porträttet på en liten kropp, med
     vapnet i ena handen och skölden eller fokuset i den andra
     ======================================================================= */
  const FW = 40, FH = 56, FS = 4;

  function paintFigureLayer(def, unit) {
    const look = def.look;
    const cv = document.createElement('canvas');
    cv.width = FW * FS;
    cv.height = FH * FS;
    const ctx = cv.getContext('2d');
    ctx.scale(FS, FS);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const outR = ramp(look.outfit);
    const accR = ramp(look.accent || look.outfit);
    const skinR = ramp(look.skin, 1, { soft: true });
    const steelR = ramp('#b0b8c0');
    const goldR = ramp('#e0b040');
    const woodR = ramp('#8a5a2e');
    const bootR = ramp('#4a3020');
    const items = FOE.data.ITEMS;
    const weaponId = unit?.equipment?.weapon?.id || def.equipment.weapon;
    const shieldId = unit ? unit.equipment.shield?.id || null : def.equipment.shield || null;
    const wDef = items[weaponId];
    const sDef = shieldId ? items[shieldId] : null;
    const os = look.outfitStyle;
    const plate = os === 'plate';
    const longCoat = os === 'robe' || os === 'cloak';
    const legR = plate ? outR : ramp(mix(look.outfit, '#2a2018', 0.55));
    const elemC = hexToRgb(ELEMENT_HEX[def.element] || '#d8b848');
    const thin = 0.4;

    /** Fyllning med ljus från vänster och tunn mörk kant. */
    function part(pts, rmp, lit = 0, metal = false) {
      const bb = bbox(pts);
      const g = ctx.createLinearGradient(bb.x0, bb.y0, bb.x1, bb.y1 * 0.3 + bb.y0 * 0.7);
      if (metal) {
        g.addColorStop(0, tc(rmp, 2.6 + lit));
        g.addColorStop(0.3, tc(rmp, 4.6 + lit));
        g.addColorStop(0.6, tc(rmp, 2.8 + lit));
        g.addColorStop(1, tc(rmp, 1.5 + lit));
      } else {
        g.addColorStop(0, tc(rmp, 3.6 + lit));
        g.addColorStop(0.6, tc(rmp, 2.7 + lit));
        g.addColorStop(1, tc(rmp, 1.7 + lit));
      }
      fillShape(ctx, pts, g);
      strokeShape(ctx, pts, tc(rmp, 0.3), thin);
    }

    // Skugga på marken
    blob(ctx, 20, 53.5, 13, 2.4, [30, 18, 12], 0.55);

    // Huvudets bakre lager (långt hår, hästsvans, huva) bakom kroppen
    const headPass = (layer) => {
      ctx.save();
      ctx.translate(3, 1.2);
      ctx.scale(0.25, 0.25);
      paintPortraitLayer(def, { target: ctx, headOnly: true, layer });
      ctx.restore();
    };
    headPass('back');

    // Mantel bakom kroppen
    if (os === 'cloak' || look.headgear === 'hood') part([[12, 22], [28, 22], [33, 51], [7, 51]], outR, -0.9);

    // Ben och stövlar
    if (!longCoat) {
      part([[14, 38], [19.2, 38], [19, 49], [14.5, 49]], legR, 0, plate);
      part([[20.8, 38], [26, 38], [25.5, 49], [21, 49]], legR, -0.5, plate);
    }
    part([[13, 47.5], [19.5, 47.5], [20, 52.5, 1], [11.5, 52.5, 1]], bootR, 0.2);
    part([[20.5, 47.5], [27, 47.5], [28.5, 52.5, 1], [20.5, 52.5, 1]], bootR, -0.3);

    // Bål
    const torso = longCoat
      ? [[13, 22.5], [27, 22.5], [30.5, 51, 1], [9.5, 51, 1]]
      : [[12.5, 22.5], [27.5, 22.5], [28, 40, 1], [12, 40, 1]];
    part(torso, outR, 0, plate);
    if (plate) {
      if (look.accent) part([[17.6, 26], [22.4, 26], [23, 41.5, 1], [17, 41.5, 1]], accR, 0);
      line(ctx, [[17.6, 26], [22.4, 26]], tc(goldR, 4), 0.6);
      part([[12, 36.5], [28, 36.5], [28, 38.6], [12, 38.6]], ramp('#5a3a22'), 0);
      dot(ctx, 20, 37.6, 1, tc(goldR, 3.8));
    } else if (os === 'leather') {
      line(ctx, [[13, 24], [27, 37]], tc(ramp('#4a2e1c'), 2.2), 1.6);
      part([[12, 35.5], [28, 35.5], [28, 37.8], [12, 37.8]], ramp('#4a2e1c'), 0);
      dot(ctx, 20, 36.6, 0.9, tc(goldR, 3.8));
    } else if (os === 'fur') {
      part([[12, 36], [28, 36], [28, 38.2], [12, 38.2]], ramp('#4a2e1c'), 0);
    } else if (os === 'robe') {
      line(ctx, [[20, 24], [20, 50.5]], tc(accR, 3.2), 1.6);
      line(ctx, [[15.5, 23], [20, 30], [24.5, 23]], tc(accR, 3.6), 1.2);
      part([[13, 34.5], [27.5, 34.5], [27.8, 36.4], [12.7, 36.4]], accR, -0.3);
    } else {
      line(ctx, [[20, 24], [20, 50.5]], tc(accR, 2.6), 1);
    }

    // Axlar
    if (plate) {
      part([[7.5, 26], [9.5, 22], [15, 21.5], [16.5, 25], [14, 28.5], [8, 28.5]], outR, 0.3, true);
      part([[23.5, 25], [25, 21.5], [30.5, 22], [32.5, 26], [32, 28.5], [26, 28.5]], outR, -0.2, true);
    } else if (os === 'fur') {
      const furR = ramp(mix(look.outfit, '#cbb894', 0.45));
      paintLocks(ctx, [[8, 26], [11, 21.5], [20, 20], [29, 21.5], [32, 26], [28, 28], [20, 26.5], [12, 28]], [20, 16], furR, rnd(), { step: 1.6, w: 2.2, inward: 0.5, extra: 0.2, sheen: false, outline: false });
    } else if (os === 'cloak') {
      dot(ctx, 20, 23.5, 1.4, tc(goldR, 3.6));
    }

    // Bortre arm med vapnet
    const sleeve = plate ? outR : outR;
    part([[9, 24], [13.5, 24], [12.4, 35.5], [8.2, 35.5]], sleeve, 0.2, plate);
    paintWeapon();
    dot(ctx, 10.3, 36.6, 1.9, tc(skinR, 3));
    ctx.beginPath(); ctx.arc(10.3, 36.6, 1.9, 0, TAU); ctx.strokeStyle = tc(skinR, 0.6); ctx.lineWidth = thin; ctx.stroke();

    // Huvudet: porträttets huvud, frisyr och huvudbonad i liten skala
    headPass('front');

    // Närmre arm med sköld eller fokus
    part([[26.5, 24], [31, 24], [31.8, 35], [27.6, 35]], sleeve, -0.3, plate);
    dot(ctx, 29.8, 36, 1.9, tc(skinR, 2.6));
    paintOffhand();

    return cv;

    function rnd() { return R.mulberry32(strHash(def.id) + 7); }

    function paintWeapon() {
      const t = wDef?.type;
      if (t === 'sword') {
        const blade = [[9.6, 34], [11, 34], [6.2, 13.5], [5, 12.2, 1], [4.9, 14]];
        part(blade, steelR, 0.4, true);
        line(ctx, [[10.2, 33], [5.6, 14]], tc(steelR, 5, 0.9), 0.4);
        if (weaponId === 'rusty_sword') for (const [x, y] of [[8.5, 27], [7.2, 21], [9.3, 31]]) dot(ctx, x, y, 0.55, tc(ramp('#a0522a'), 2.6, 0.9));
        line(ctx, [[7, 34.8], [13.4, 33.6]], tc(goldR, 0.6), 1.8);
        line(ctx, [[7, 34.8], [13.4, 33.6]], tc(goldR, 3.6), 1.1);
        line(ctx, [[10.4, 35.4], [10.9, 39.2]], tc(woodR, 2), 1.3);
        dot(ctx, 11, 39.8, 0.9, tc(goldR, 4));
      } else if (t === 'lance') {
        line(ctx, [[9.8, 54], [7.5, 6]], tc(woodR, 0.6), 1.9);
        line(ctx, [[9.8, 54], [7.5, 6]], tc(woodR, 3), 1.1);
        part([[7.4, 0.5, 1], [9.6, 7.5, 1], [7.6, 9], [5.6, 7.8, 1]], steelR, 0.4, true);
      } else if (t === 'axe') {
        line(ctx, [[11, 44], [8.4, 15]], tc(woodR, 0.6), 1.9);
        line(ctx, [[11, 44], [8.4, 15]], tc(woodR, 3), 1.1);
        part([[8.6, 15], [3.5, 12.5], [1.6, 17.5], [3, 22.5], [8.9, 20.5]], steelR, 0.4, true);
        line(ctx, [[2.6, 13.6], [1.8, 18], [3.2, 21.6]], tc(steelR, 5, 0.9), 0.5);
      } else if (t === 'bow') {
        ctx.beginPath(); ctx.moveTo(11, 18); ctx.quadraticCurveTo(3, 36.5, 11, 53);
        ctx.strokeStyle = tc(woodR, 0.6); ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = tc(woodR, 3.2); ctx.lineWidth = 1.1; ctx.stroke();
        line(ctx, [[11, 18], [11.4, 53]], 'rgba(240,232,214,0.9)', 0.4);
      } else if (t === 'staff') {
        line(ctx, [[10.6, 54], [10, 7]], tc(woodR, 0.6), 1.9);
        line(ctx, [[10.6, 54], [10, 7]], tc(woodR, 3), 1.1);
        line(ctx, [[8.2, 8.5], [10, 6.5], [11.8, 8.5]], tc(goldR, 3.6), 0.8);
        blob(ctx, 10, 4.8, 5, 5, elemC, 0.55);
        dot(ctx, 10, 4.8, 2.4, css(elemC));
        dot(ctx, 9.3, 4, 0.8, 'rgba(255,255,255,0.95)');
      } else if (t) {
        const bookR = ramp({ anima: '#a8402a', light: '#d8b848', dark: '#5a3a7a' }[t] || '#a8402a');
        part([[5.5, 33], [12.5, 32.5], [13, 40.5], [6, 41]], bookR, 0);
        line(ctx, [[6.2, 33.2], [6.6, 40.7]], tc(goldR, 3.6), 1);
        dot(ctx, 9.6, 36.8, 1, tc(goldR, 4));
      }
    }

    function paintOffhand() {
      if (!sDef) return;
      if (sDef.category === 'shield') {
        if (shieldId === 'wooden_shield') {
          ctx.beginPath(); ctx.arc(30.5, 36, 6.2, 0, TAU);
          const g = ctx.createRadialGradient(28.5, 34, 1, 30.5, 36, 6.2);
          g.addColorStop(0, tc(woodR, 4)); g.addColorStop(1, tc(woodR, 1.6));
          ctx.fillStyle = g; ctx.fill();
          ctx.lineWidth = 1.2; ctx.strokeStyle = tc(steelR, 1.6); ctx.stroke();
          for (const x of [28, 31, 34]) line(ctx, [[x, 30.5], [x, 41.5]], tc(woodR, 1.2, 0.7), 0.35);
          dot(ctx, 30.5, 36, 1.5, tc(steelR, 3.6));
          return;
        }
        const face = shieldId === 'kite_shield' ? steelR : ramp('#8a96a6');
        const kite = [[25, 28.5], [36, 28.5], [36, 37], [30.5, 47, 1], [25, 37]];
        part(kite, face, 0.2, true);
        const em = shieldId === 'kite_shield' ? goldR : ramp('#c0c8d0');
        line(ctx, [[30.5, 30.5], [30.5, 42]], tc(em, 3.6), 1.3);
        line(ctx, [[27, 34.5], [34, 34.5]], tc(em, 3.6), 1.3);
        line(ctx, [[25.6, 29.4], [35.4, 29.4]], tc(face, 5, 0.8), 0.4);
      } else {
        blob(ctx, 31, 35, 6, 6, elemC, 0.5);
        dot(ctx, 31, 35, 2.6, css(elemC));
        ctx.beginPath(); ctx.arc(31, 35, 2.6, 0, TAU); ctx.strokeStyle = tc(goldR, 1.4); ctx.lineWidth = 0.6; ctx.stroke();
        dot(ctx, 30.2, 34.2, 0.8, 'rgba(255,255,255,0.95)');
      }
    }
  }

  function renderFigure(def, unit) {
    const layer = paintFigureLayer(def, unit);
    const out = document.createElement('canvas');
    out.width = FW;
    out.height = FH;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(layer, 0, 0, FW, FH);
    crispOutline(out, OUTLINE);
    return out;
  }

  /* =======================================================================
     Publikt API
     ======================================================================= */
  const portraitCache = new Map();

  /** Cachenyckel: id, plus bildvarianten för fiender med flera utseenden (variantLooks). */
  const defKey = (def) => (def.variant > 1 ? `${def.id}#${def.variant}` : def.id);

  /** 128x128-porträtt för en karaktärsdefinition (cachat per id och variant). */
  function getPortrait(def) {
    const key = defKey(def);
    if (!portraitCache.has(key)) portraitCache.set(key, renderPortrait(def));
    return portraitCache.get(key);
  }

  /**
   * Rita ett porträtt. crop: 'face' ger ett utsnitt kring ansiktet (för små
   * knappar), annars hela 128x128.
   */
  function drawPortrait(canvas, def, { crop } = {}) {
    const img = assetPortrait(def);
    if (img) { drawAssetPortrait(canvas, img, crop); return; }
    // fiender utan porträttfil: huvudet ur strids-spriten (FIT.spriteFaces / spriteFace)
    const sprite = isHero(def) ? null : assetSprite(def);
    const face = sprite && (FOE.assets.fitOf(FOE.assets.FIT.spriteFaces, assetSpriteKey(def)) || FOE.assets.FIT.spriteFace);
    if (face) {
      const [fx, fy, fs] = face;
      const side = Math.min(sprite.naturalWidth, sprite.naturalHeight);
      const out = Math.max(1, Math.round(Math.min(fs * side, crop === 'face' ? FACE_MAX : PORTRAIT_MAX)));
      blitRegion(canvas, sprite, fx * sprite.naturalWidth, fy * sprite.naturalHeight, fs * side, fs * side, out, out);
      return;
    }
    const src = getPortrait(def);
    const [sx, sy, s] = crop === 'face' ? [34, 24, 68] : [0, 0, PS];
    canvas.width = s;
    canvas.height = s;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, s, s);
    ctx.drawImage(src, sx, sy, s, s, 0, 0, s, s);
  }

  /** Helfigur 40x56 med hjältens vapen och sköld (ritas om när utrustningen ändras). */
  const figureCache = new Map();
  function drawFigure(canvas, def, unit, { codeOnly = false } = {}) {
    const img = codeOnly ? null : assetSprite(def);
    if (img) { drawAssetFigure(canvas, img, assetSpriteKey(def)); return; }
    // Figuren beror bara på hjälten och vilket vapen och vilken sköld som bärs
    const weapon = unit?.equipment?.weapon?.id || def.equipment.weapon;
    const shield = unit ? unit.equipment.shield?.id || '' : def.equipment.shield || '';
    const key = `${defKey(def)}|${weapon}|${shield}`;
    if (!figureCache.has(key)) figureCache.set(key, renderFigure(def, unit));
    const src = figureCache.get(key);
    canvas.width = FW;
    canvas.height = FH;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, FW, FH);
    ctx.drawImage(src, 0, 0);
  }

  /* =======================================================================
     Bildfiler ur assets/ (js/assetLoader.js) – används före kodgrafiken
     ======================================================================= */
  const isHero = (def) => !!(def && FOE.data?.ROSTER_BY_ID?.[def.id]);
  function assetPortrait(def) {
    if (!FOE.assets || !def) return null;
    if (isHero(def)) return FOE.assets.heroPortrait(def.id);
    // fiender: bara bossar och fiender med egen porträttfil (bosses/ eller enemies/)
    const enemyId = typeof def.id === 'string' && def.id.startsWith('enemy_') ? def.id.slice(6) : null;
    return enemyId ? FOE.assets.unitPortrait('enemy', enemyId, def.variant || 1) : null;
  }
  function assetSprite(def) {
    if (!FOE.assets || !def) return null;
    if (isHero(def)) return FOE.assets.heroSprite(def.id);
    const enemyId = typeof def.id === 'string' && def.id.startsWith('enemy_') ? def.id.slice(6) : null;
    return enemyId ? FOE.assets.unitSprite('enemy', enemyId, def.variant || 1) : null;
  }

  function assetSpriteKey(def) {
    if (isHero(def)) return FOE.assets.keys.heroSprite(def.id);
    const enemyId = typeof def.id === 'string' && def.id.startsWith('enemy_') ? def.id.slice(6) : null;
    return enemyId ? FOE.assets.unitSpriteKey('enemy', enemyId, def.variant || 1) : null;
  }

  /** Största upplösning på canvasen (CSS skalar den sedan). */
  const PORTRAIT_MAX = 256;
  const FACE_MAX = 128;

  /** Kopiera en del av bilden (sx, sy, sw, sh) till canvasen, nedskalad med utjämning vid behov. */
  function blitRegion(canvas, img, sx, sy, sw, sh, cw, ch, dx = 0, dy = 0, dw = cw, dh = ch) {
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, cw, ch);
    const A = FOE.assets;
    if (A.isSmall(img)) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
      return;
    }
    // skala hela bilden till rätt storlek först, klipp sedan ut delen
    const k = dw / sw;
    const full = A.scaled(img, img.naturalWidth * k, img.naturalHeight * k);
    const fk = (full.width || full.naturalWidth) / img.naturalWidth;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(full, sx * fk, sy * fk, sw * fk, sh * fk, dx, dy, dw, dh);
  }

  /** Porträttet: hela bilden eller ansiktsutsnittet (FIT.faces för bilden, annars FIT.face). */
  function drawAssetPortrait(canvas, img, crop) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const side = Math.min(w, h);
    let [sx, sy, sz] = [(w - side) / 2, 0, side];
    if (crop === 'face') {
      const own = Object.entries(FOE.assets.FIT.faces).find(([key]) => FOE.assets.get(key) === img);
      const [fx, fy, fs] = own ? own[1] : FOE.assets.FIT.face;
      [sx, sy, sz] = [sx + fx * side, fy * side, fs * side];
    }
    const out = Math.max(1, Math.round(Math.min(sz, crop === 'face' ? FACE_MAX : PORTRAIT_MAX)));
    blitRegion(canvas, img, sx, sy, sz, sz, out, out);
  }

  /**
   * Helfiguren (40:56): motivet ur bild-spriten (FIT.sprite: överkant till
   * fotlinje), nederst i mitten. Små bilder ritas i naturlig storlek.
   */
  function drawAssetFigure(canvas, img, key = null) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (FOE.assets.isSmall(img)) {
      const k = Math.max(1, Math.ceil(Math.max(w / FW, h / FH)));
      blitRegion(canvas, img, 0, 0, w, h, FW * k, FH * k, Math.round((FW * k - w) / 2), FH * k - h, w, h);
      return;
    }
    const fit = FOE.assets.FIT.sprite;
    const sy = Math.max(0, (fit.top - 0.03) * h);
    const sh = Math.min(h, (FOE.assets.footOf(key, fit.foot) + 0.01) * h) - sy;
    const sw = Math.min(w, sh * (FW / FH) * 1.25); // lite bredare: vapen och sköld sticker ut
    const sx = (w - sw) / 2;
    const cw = FW * 4;
    const ch = FH * 4;
    const k = Math.min(cw / sw, ch / sh);
    const dw = Math.round(sw * k);
    const dh = Math.round(sh * k);
    blitRegion(canvas, img, sx, sy, sw, sh, cw, ch, Math.round((cw - dw) / 2), ch - dh, dw, dh);
  }

  /**
   * Spelledarens porträtt: bilden npc/game_master_portrait om den finns, annars
   * den kodritade 16x16-spriten (frame = idle | blink | talk). crop = face |
   * bust ger ett utsnitt ur bilden (FIT.gm) för små rutor. Canvasens
   * visningsstorlek sätts i CSS; data-art berättar vilken sort som ritades.
   * Returnerar true när bilden användes.
   */
  function drawGameMaster(canvas, frame = 'idle', { crop } = {}) {
    const img = FOE.assets?.gmPortrait?.();
    canvas.dataset.art = img ? 'image' : 'code';
    const region = img && crop && FOE.assets.FIT.gm[crop];
    if (region) {
      // utsnitt (face/bust) ur bilden, som andelar av den kortaste sidan
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const [fx, fy, fs] = region;
      const out = Math.max(1, Math.round(Math.min(fs * side, FACE_MAX)));
      blitRegion(canvas, img, fx * img.naturalWidth, fy * img.naturalHeight, fs * side, fs * side, out, out);
      return true;
    }
    if (img) { drawAssetPortrait(canvas, img); return true; }
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 16, 16);
    const gm = R.getSprites().gm;
    ctx.drawImage((gm[frame] || gm.idle).canvas, 0, 0);
    return false;
  }

  Object.assign(FOE.renderer, { getPortrait, drawPortrait, drawFigure, drawGameMaster, colorRamp: ramp });
  FOE.portraits = { renderPortrait, ramp, PORTRAIT_SIZE: PS };
})(window.FOE = window.FOE || {});
