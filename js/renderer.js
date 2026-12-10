/**
 * renderer.js – Programmatisk pixel-art-motor.
 *
 * Sprites definieras som teckenmatriser (en sträng per rad, ett tecken per
 * pixel) och en gemensam palett. De förrenderas en gång till offscreen-canvas
 * och blittas sedan med drawImage. All bakgrundsgrafik ritas med fillRect.
 * Inga externa bildfiler används.
 */
(function (FOE) {
  'use strict';

  /* ---------- Palett ---------- */
  const PALETTE = Object.freeze({
    k: '#1a1c2c', // kontur / natt
    g: '#94b0c2', // stål
    G: '#f4f4f4', // högdager
    d: '#566c86', // mörkt stål
    r: '#b13e53', // röd
    R: '#7a2236', // mörkröd
    b: '#3b5dc9', // blå
    y: '#ffcd75', // guld
    n: '#6b4226', // läder / brunt
    B: '#a0682f', // trä (pilbåge)
    h: '#38b764', // grön
    H: '#257179', // mörkgrön
    s: '#f2c29b', // hud
    w: '#f4f4f4', // vitt tyg
    W: '#94b0c2', // tygskugga
    t: '#d9a066', // stav
    p: '#5d275d', // lila
    P: '#2a1530', // huvans skugga
    o: '#e0902a', // bärnsten
    c: '#73eff7', // kristall
  });

  /* ---------- Sprites ---------- */
  const SPRITE_DATA = {
    aldric: [
      '.........rr.....',
      '........rrr.....',
      '......kkkkkk....',
      '.....kGGGgggk...',
      '....kGGggggggk..',
      '....kgkkkkkkgk..',
      '....kggggggggk..',
      '.....kddddddk...',
      '...kkbbbybbbkk..',
      '..kgkbbbybbbkgk.',
      '..kgkbbbybbbkgk.',
      '..kkkyyyyyyykkk.',
      '....kbbbbbbbk...',
      '....kddk.kddk...',
      '....kddk.kddk...',
      '...knnnk.knnnk..',
    ],
    rowan: [
      '................',
      '......kkkk......',
      '.....kHhhhk.....',
      '....kHhhhhhk....',
      '....kHssssHk....',
      '....kskssksk....',
      '....kHssssHk....',
      '.....kHkkHk.....',
      '...Bkhhhhhhk....',
      '..Bkshhnhhhsk...',
      '..B.khhnhhhk....',
      '...BkHHHHHHk....',
      '....kHHkHHk.....',
      '....knnkknnk....',
      '....knnkknnk....',
      '...kkkkk.kkkk...',
    ],
    elowen: [
      '..y...kkkk......',
      '.yyy.kyyyyk.....',
      '..t.kyyyyyyk....',
      '..t.kyssssyk....',
      '..tkyskssksyk...',
      '..tkyssssssyk...',
      '..tkyyksskyyk...',
      '..tkyywwwwyyk...',
      '..tkywwWwwwyk...',
      '..tkswwWwwwsk...',
      '..t.kwwWwwwk....',
      '..t.kwwWwwwk....',
      '..t.kwwyywwk....',
      '..tkwwwWwwwwk...',
      '..tkWWWWWWWWk...',
      '...kkkkkkkkkk...',
    ],
    gameMaster: [
      '......kkkk......',
      '.....kppppk.....',
      '....kppppppk....',
      '...kppPPPPppk...',
      '...kpPssssPpk...',
      '...kpPksskPpk...',
      '...kpPssssPpk...',
      '...kpwwwwwwpk...',
      '..kppwwwwwwppk..',
      '..kpppwwwwpppk..',
      'kkkkkkkkkkkkkkkk',
      'krrrrrrrrrrrrrrk',
      'krryrrrrrrrryrrk',
      'krrrrrrRRrrrrrrk',
      'krrrrrrrrrrrrrrk',
      'kkkkkkkkkkkkkkkk',
    ],
  };

  /** Skapa en variant av en sprite genom att byta ut enskilda rader. */
  function variant(rows, overrides) {
    return rows.map((row, i) => overrides[i] ?? row);
  }

  const GM_FRAMES = {
    idle: SPRITE_DATA.gameMaster,
    blink: variant(SPRITE_DATA.gameMaster, { 5: '...kpPssssPpk...' }),
    talk: variant(SPRITE_DATA.gameMaster, { 7: '...kpwwkkwwpk...' }),
  };

  /**
   * Förrendera en teckenmatris till en offscreen-canvas.
   * Kastar ett fel om raderna har olika längd eller använder okända tecken.
   */
  function makeSprite(rows, palette = PALETTE) {
    const h = rows.length;
    const w = rows[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    rows.forEach((row, y) => {
      if (row.length !== w) throw new Error(`Sprite-rad ${y} har längd ${row.length}, förväntade ${w}`);
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const color = palette[ch];
        if (!color) throw new Error(`Okänt palett-tecken "${ch}" (rad ${y})`);
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      });
    });
    return { w, h, canvas };
  }

  function drawSprite(ctx, sprite, x, y, { flip = false } = {}) {
    x = Math.round(x);
    y = Math.round(y);
    if (!flip) {
      ctx.drawImage(sprite.canvas, x, y);
      return;
    }
    ctx.save();
    ctx.translate(x + sprite.w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite.canvas, 0, 0);
    ctx.restore();
  }

  let spriteCache = null;
  function getSprites() {
    if (!spriteCache) {
      spriteCache = {};
      for (const [name, rows] of Object.entries(SPRITE_DATA)) spriteCache[name] = makeSprite(rows);
      spriteCache.gm = Object.fromEntries(Object.entries(GM_FRAMES).map(([k, rows]) => [k, makeSprite(rows)]));
    }
    return spriteCache;
  }

  /* ---------- Hjälpare ---------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function fillCircle(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(r * r - dy * dy));
      ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
    }
  }

  /**
   * Anpassa en canvas så att varje "spelpixel" blir `scale` CSS-pixlar.
   * Returnerar den interna upplösningen.
   */
  function fitPixelCanvas(canvas, scale) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.ceil(rect.width / scale));
    const h = Math.max(1, Math.ceil(rect.height / scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { w, h, ctx, cssW: rect.width, cssH: rect.height };
  }

  /* ---------- Titelscen: lägereld i skymningen ----------
   * Varma toner som matchar trä- och pergamenttemat (designbeslut §4).
   */
  const SKY_BANDS = ['#140c14', '#1d1220', '#2a1a2c', '#3d2236', '#5a2c3a', '#7a3a36'];
  const SCENE = Object.freeze({
    star: '#f6e7c1', starDim: '#a8908a',
    moonRim: '#4a3040', moon: '#f6e7c1', moonCrater: '#d8c49c',
    mountain: '#3b2a34', snow: '#b8a2a6',
    hill: '#2a2420',
    castleWall: '#24181c', castleShade: '#1c1216', roof: '#6b2a22', gate: '#100a0c',
    flagPole: '#a8908a', flag: '#3f6b35',
    pine: '#1c2418',
    ground: '#2b2a1a', groundDot: '#232214', grassA: '#4a5a2a', grassB: '#3e4a24',
  });

  class TitleScene {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {{ reducedMotion?: boolean }} opts
     */
    constructor(canvas, { reducedMotion = false } = {}) {
      this.canvas = canvas;
      this.reducedMotion = reducedMotion;
      this.groundCssY = null; // var lägerelden står, i CSS-pixlar från canvasens topp
      this.running = false;
      this.frame = 0;
      this.lastTick = 0;
      this.fps = 10;
      this.bg = document.createElement('canvas');
      this._loop = this._loop.bind(this);
    }

    setReducedMotion(value) {
      this.reducedMotion = value;
      if (value) this.render(); // en statisk bild
      else if (this.running) requestAnimationFrame(this._loop);
    }

    /** Ange var marken/lägerelden ska ligga (CSS-pixlar från canvasens topp). */
    setGroundY(cssY) {
      this.groundCssY = cssY;
      this.resize();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.scale = Math.max(2, Math.floor(Math.min(rect.height / 150, rect.width / 120)));
      const { w, h } = fitPixelCanvas(this.canvas, this.scale);
      this.w = w;
      this.h = h;
      const wanted = this.groundCssY != null ? this.groundCssY / this.scale : h * 0.8;
      this.groundY = Math.round(Math.min(h - 6, Math.max(h * 0.45, wanted)));
      this.horizonY = this.groundY - 18;
      this._buildBackground();
      this.render();
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.resize();
      requestAnimationFrame(this._loop);
    }

    stop() {
      this.running = false;
    }

    _loop(now) {
      if (!this.running || this.reducedMotion) return;
      if (now - this.lastTick >= 1000 / this.fps) {
        this.lastTick = now;
        this.frame++;
        this.render();
      }
      requestAnimationFrame(this._loop);
    }

    _buildBackground() {
      const { w, h, horizonY, groundY } = this;
      const bg = this.bg;
      bg.width = w;
      bg.height = h;
      const ctx = bg.getContext('2d');
      const rng = mulberry32(1337);

      // Himmel i stegade band
      const bandH = Math.ceil(horizonY / SKY_BANDS.length);
      SKY_BANDS.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, w, bandH + 1);
      });
      ctx.fillStyle = SKY_BANDS.at(-1);
      ctx.fillRect(0, SKY_BANDS.length * bandH, w, h);

      // Stjärnor (statiska; några tindrar i render())
      this.stars = [];
      const starCount = Math.round((w * horizonY) / 90);
      for (let i = 0; i < starCount; i++) {
        const x = Math.floor(rng() * w);
        const y = Math.floor(rng() * horizonY * 0.8);
        const bright = rng() > 0.85;
        ctx.fillStyle = bright ? SCENE.star : SCENE.starDim;
        ctx.fillRect(x, y, 1, 1);
        if (rng() > 0.7) this.stars.push({ x, y, phase: Math.floor(rng() * 20) });
      }

      // Måne med kratrar
      // I porträtt täcker logotypen mitten/höger – lägg månen i vänster hörn
      const portrait = w < h;
      const mx = Math.round(portrait ? Math.max(10, w * 0.1) : w * 0.82);
      const my = Math.round(portrait ? 10 : Math.max(10, horizonY * 0.22));
      fillCircle(ctx, mx, my, 7, SCENE.moonRim);
      fillCircle(ctx, mx, my, 6, SCENE.moon);
      fillCircle(ctx, mx - 2, my - 1, 1, SCENE.moonCrater);
      fillCircle(ctx, mx + 2, my + 2, 1, SCENE.moonCrater);
      ctx.fillStyle = SCENE.moonCrater;
      ctx.fillRect(mx + 3, my - 3, 1, 1);

      // Avlägsna berg (De Vilda Bergen) med snötoppar
      const ridge = (x) =>
        Math.round(horizonY - 10 - 14 * Math.max(0, Math.sin(x * 0.045 + 1.2)) - 6 * Math.sin(x * 0.13 + 2) - 3 * Math.sin(x * 0.31));
      for (let x = 0; x < w; x++) {
        const top = ridge(x);
        ctx.fillStyle = SCENE.mountain;
        ctx.fillRect(x, top, 1, horizonY - top + 2);
        if (top < horizonY - 24) {
          ctx.fillStyle = SCENE.snow;
          ctx.fillRect(x, top, 1, 2);
        }
      }

      // Kullar i mellangrunden
      const hill = (x) => Math.round(horizonY - 3 - 5 * Math.sin(x * 0.03 + 0.5) - 2 * Math.sin(x * 0.11));
      for (let x = 0; x < w; x++) {
        const top = hill(x);
        ctx.fillStyle = SCENE.hill;
        ctx.fillRect(x, top, 1, groundY - top + 2);
      }

      // Oakhavens slott på kullen
      this._drawCastle(ctx, Math.round(w * 0.7), hill(Math.round(w * 0.7)) + 1);

      // Granar längs kullarna
      for (let i = 0; i < Math.round(w / 14); i++) {
        const x = Math.floor(rng() * w);
        const cx = Math.round(w * 0.7);
        if (Math.abs(x - cx) < 22) continue;
        this._drawPine(ctx, x, hill(x) + 2, 5 + Math.floor(rng() * 5));
      }

      // Marken
      ctx.fillStyle = SCENE.ground;
      ctx.fillRect(0, groundY - 8, w, h);
      ctx.fillStyle = SCENE.groundDot;
      for (let y = groundY - 8; y < h; y += 3) {
        for (let x = (y % 2) * 2; x < w; x += 4) ctx.fillRect(x, y, 1, 1);
      }
      // Grästuvor
      for (let i = 0; i < w / 3; i++) {
        const x = Math.floor(rng() * w);
        const y = groundY - 7 + Math.floor(rng() * (h - groundY + 6));
        ctx.fillStyle = rng() > 0.5 ? SCENE.grassA : SCENE.grassB;
        ctx.fillRect(x, y, 1, 2);
        ctx.fillRect(x + 1, y + 1, 1, 1);
      }
    }

    _drawPine(ctx, x, baseY, size) {
      ctx.fillStyle = SCENE.pine;
      for (let i = 0; i < size; i++) {
        const half = Math.floor(i / 2) + 1;
        ctx.fillRect(x - half + 1, baseY - size + i, half * 2 - 1, 1);
      }
      ctx.fillRect(x, baseY, 1, 2);
    }

    _drawCastle(ctx, cx, baseY) {
      const wall = SCENE.castleWall;
      const shade = SCENE.castleShade;
      ctx.fillStyle = wall;
      // Ringmur
      ctx.fillRect(cx - 16, baseY - 8, 32, 8);
      for (let x = cx - 16; x < cx + 16; x += 3) ctx.fillRect(x, baseY - 10, 2, 2);
      // Kärntorn
      ctx.fillRect(cx - 6, baseY - 20, 12, 12);
      for (let x = cx - 6; x < cx + 6; x += 3) ctx.fillRect(x, baseY - 22, 2, 2);
      // Sidotorn med spetsiga tak
      for (const tx of [cx - 16, cx + 12]) {
        ctx.fillStyle = shade;
        ctx.fillRect(tx, baseY - 16, 4, 16);
        ctx.fillStyle = SCENE.roof;
        ctx.fillRect(tx + 1, baseY - 20, 2, 1);
        ctx.fillRect(tx + 1, baseY - 19, 2, 1);
        ctx.fillRect(tx, baseY - 18, 4, 1);
        ctx.fillRect(tx - 1, baseY - 17, 6, 1);
      }
      // Port
      ctx.fillStyle = SCENE.gate;
      ctx.fillRect(cx - 2, baseY - 5, 4, 5);
      ctx.fillRect(cx - 1, baseY - 6, 2, 1);
      // Fönsterpositioner (tänds i render())
      this.windows = [
        [cx - 3, baseY - 17], [cx + 2, baseY - 17], [cx - 3, baseY - 13], [cx + 2, baseY - 13],
        [cx - 15, baseY - 12], [cx + 13, baseY - 12], [cx - 10, baseY - 5], [cx + 8, baseY - 5],
      ];
      this.flag = { x: cx, y: baseY - 22 };
    }

    render() {
      if (!this.w) return;
      const ctx = this.canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.bg, 0, 0);
      const f = this.reducedMotion ? 0 : this.frame;
      const rng = mulberry32(f * 7919 + 1);

      // Tindrande stjärnor
      ctx.fillStyle = SCENE.star;
      for (const s of this.stars) {
        if ((f + s.phase) % 20 < 2) {
          ctx.fillRect(s.x - 1, s.y, 3, 1);
          ctx.fillRect(s.x, s.y - 1, 1, 3);
        }
      }

      // Slottsfönster som flimrar svagt
      this.windows.forEach(([x, y], i) => {
        ctx.fillStyle = (f + i * 3) % 17 === 0 ? '#ef7d57' : '#ffcd75';
        ctx.fillRect(x, y, 1, 2);
      });

      // Fladdrande fana
      const { x: fx, y: fy } = this.flag;
      ctx.fillStyle = SCENE.flagPole;
      ctx.fillRect(fx, fy - 7, 1, 7);
      ctx.fillStyle = SCENE.flag;
      const wave = Math.floor(f / 3) % 2;
      ctx.fillRect(fx + 1, fy - 7, 4, 2);
      ctx.fillRect(fx + 1, fy - 5 + wave, 3, 1);

      // Lägereld
      const cx = Math.round(this.w / 2);
      const gy = this.groundY;
      this._drawFireGlow(ctx, cx, gy, f);
      this._drawFire(ctx, cx, gy, rng);

      // Hjältarna
      const sprites = getSprites();
      const bob = (phase) => (this.reducedMotion ? 0 : (Math.floor((f + phase) / 6) % 2));
      drawSprite(ctx, sprites.rowan, cx - 44, gy - 16 + bob(0));
      drawSprite(ctx, sprites.elowen, cx - 26, gy - 16 + bob(3));
      drawSprite(ctx, sprites.aldric, cx + 10, gy - 16 + bob(5), { flip: true });
    }

    _drawFireGlow(ctx, cx, gy, f) {
      const flicker = this.reducedMotion ? 0 : (f % 3 === 0 ? 1 : 0);
      const rings = [
        [34 + flicker, 'rgba(239,125,87,0.07)'],
        [24 + flicker, 'rgba(255,205,117,0.08)'],
        [14, 'rgba(255,205,117,0.10)'],
      ];
      for (const [r, c] of rings) {
        ctx.fillStyle = c;
        for (let dy = -Math.floor(r / 2); dy <= Math.floor(r / 2); dy++) {
          const dx = Math.floor(Math.sqrt(r * r - 4 * dy * dy));
          ctx.fillRect(cx - dx, gy - 2 + dy, dx * 2 + 1, 1);
        }
      }
    }

    _drawFire(ctx, cx, gy, rng) {
      // Stockar
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(cx - 6, gy - 2, 13, 2);
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(cx - 5, gy - 3, 4, 1);
      ctx.fillRect(cx + 2, gy - 3, 4, 1);
      ctx.fillStyle = '#566c86';
      ctx.fillRect(cx - 7, gy - 1, 2, 1);
      ctx.fillRect(cx + 6, gy - 1, 2, 1);

      // Lågor: kolumner vars höjd slumpas varje bildruta
      for (let dx = -4; dx <= 4; dx++) {
        const base = (5 - Math.abs(dx)) * 2;
        const height = base + (this.reducedMotion ? 1 : Math.floor(rng() * 3));
        for (let i = 0; i < height; i++) {
          const t = i / height;
          let color = t < 0.35 ? '#ffcd75' : t < 0.7 ? '#ef7d57' : '#b13e53';
          if (Math.abs(dx) <= 1 && t < 0.3) color = '#fff3c4';
          ctx.fillStyle = color;
          ctx.fillRect(cx + dx, gy - 3 - i, 1, 1);
        }
      }
      // Gnistor
      if (!this.reducedMotion) {
        ctx.fillStyle = '#ffcd75';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(cx - 4 + Math.floor(rng() * 9), gy - 14 - Math.floor(rng() * 10), 1, 1);
        }
      }
    }
  }

  /* ---------- Spelledarens porträtt ---------- */
  class GameMasterPortrait {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.frames = getSprites().gm;
      this.state = 'idle';
      this.talkTimer = null;
      this.blinkTimer = null;
      this.reducedMotion = false;
      this.draw();
    }

    draw(frame = this.state) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      drawSprite(this.ctx, this.frames[frame], 0, 0);
    }

    startIdle() {
      clearTimeout(this.blinkTimer);
      const schedule = () => {
        this.blinkTimer = setTimeout(() => {
          if (this.state === 'idle' && !this.reducedMotion) {
            this.draw('blink');
            setTimeout(() => this.draw(), 140);
          }
          schedule();
        }, 2200 + Math.random() * 3000);
      };
      schedule();
    }

    /** Låt spelledaren "prata" en stund. */
    talk(ms = 1400) {
      clearInterval(this.talkTimer);
      if (this.reducedMotion) return;
      this.state = 'talk';
      let open = false;
      const end = performance.now() + ms;
      this.talkTimer = setInterval(() => {
        open = !open;
        this.draw(open ? 'talk' : 'idle');
        if (performance.now() > end) {
          clearInterval(this.talkTimer);
          this.state = 'idle';
          this.draw();
        }
      }, 130);
    }
  }

  /* =======================================================================
     Porträtt (32x32) – genereras från parametrar i roster.js (look).
     Lager: bakgrund i elementets färg → hår bak → kropp → hals → huvud →
     ansikte → skägg → hår fram → huvudbonad. Därefter en mörk kontur runt
     figuren, som i klassisk pixel-art.
     ======================================================================= */
  const ELEMENT_BG = Object.freeze({
    fire: ['#8a3a26', '#6e2a1e'], water: ['#2c5680', '#1f3e60'], wind: ['#3a6e50', '#2a5240'],
    earth: ['#6a5430', '#504024'], light: ['#8a7838', '#6a5a28'], dark: ['#46305e', '#32224a'],
  });
  const OUTLINE = '#1a100c';
  const GOLD = '#e0b040';
  const STEEL = '#9aa4ad';

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  /** Ljusa upp (amt > 0) eller mörka ned (amt < 0) en färg. */
  function shade(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    const f = (c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
    return `#${[f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  }

  function drawPortraitFigure(ctx, look, element) {
    const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const skin = look.skin;
    const skinShade = shade(skin, -0.18);
    const hair = look.hair;
    const hairDark = shade(hair, -0.35);
    const hairLight = shade(hair, 0.25);
    const outfit = look.outfit;
    const outfitDark = shade(outfit, -0.3);
    const outfitLight = shade(outfit, 0.25);
    const accent = look.accent;
    const style = look.hairStyle;
    const hg = look.headgear;
    const hooded = hg === 'hood';

    // Hår bakom huvudet
    if (!hooded) {
      if (style === 'long') { px(8, 9, 16, 17, hairDark); px(9, 9, 14, 15, hair); }
      if (style === 'wild') { px(6, 8, 20, 13, hairDark); px(7, 7, 18, 11, hair); }
      if (style === 'ponytail') { px(22, 10, 4, 3, hair); px(23, 13, 3, 8, hair); px(25, 13, 1, 8, hairDark); px(23, 21, 2, 2, hairDark); }
      if (style === 'braids') {
        for (const bx of [8, 22]) for (let y = 13; y < 27; y++) px(bx, y, 2, 1, y % 2 ? hair : hairDark);
      }
    }
    if (hooded) { px(6, 6, 20, 18, outfitDark); px(7, 5, 18, 2, outfitDark); }

    // Kropp och axlar
    px(4, 26, 24, 6, outfit);
    px(6, 24, 20, 2, outfit);
    px(4, 26, 24, 1, outfitLight);
    px(22, 26, 6, 6, outfitDark);
    switch (look.outfitStyle) {
      case 'plate':
        px(3, 24, 7, 5, outfitLight); px(22, 24, 7, 5, outfit); px(3, 24, 7, 1, shade(outfit, 0.45));
        px(13, 27, 6, 5, accent); px(15, 28, 2, 2, GOLD);
        break;
      case 'robe':
        px(12, 24, 8, 2, accent); px(13, 26, 6, 1, accent); px(15, 27, 2, 5, accent);
        break;
      case 'leather':
        for (let i = 0; i < 6; i++) px(8 + i * 2, 26 + i, 2, 1, accent);
        break;
      case 'fur':
        for (let x = 5; x < 27; x += 2) px(x, 23 + (x % 4 === 1 ? 0 : 1), 2, 3, '#c8a878');
        break;
      case 'cloak':
        px(4, 24, 24, 2, outfitDark); px(14, 25, 4, 2, accent);
        break;
      default:
        break;
    }

    // Hals
    px(13, 21, 6, 4, skinShade);
    px(14, 21, 4, 3, skin);

    // Huvud
    px(11, 9, 10, 1, skin);
    px(10, 10, 12, 10, skin);
    px(11, 20, 10, 1, skin);
    px(12, 21, 8, 1, skin);
    px(13, 22, 6, 1, skinShade);
    px(20, 11, 2, 9, skinShade);
    px(19, 20, 2, 1, skinShade);

    // Öron
    if (look.ears === 'elf') {
      px(7, 12, 3, 3, skin); px(6, 11, 2, 2, skin); px(22, 12, 3, 3, skinShade); px(24, 11, 2, 2, skinShade);
    } else {
      px(9, 14, 1, 3, skin); px(22, 14, 1, 3, skinShade);
    }

    // Ögon, bryn, näsa, mun
    const brow = hairDark;
    px(12, 13, 3, 1, brow); px(17, 13, 3, 1, brow);
    px(12, 15, 1, 1, '#f4ece0'); px(13, 15, 1, 1, look.eyes || '#3a2a1a');
    px(18, 15, 1, 1, look.eyes || '#3a2a1a'); px(19, 15, 1, 1, '#e0d6c8');
    px(12, 14, 2, 1, shade(skin, -0.35)); px(18, 14, 2, 1, shade(skin, -0.35));
    px(16, 16, 1, 2, skinShade); px(15, 18, 2, 1, skinShade);
    px(14, 19, 4, 1, shade(skin, -0.4));
    if (look.freckles) { px(11, 17, 1, 1, skinShade); px(13, 17, 1, 1, skinShade); px(18, 17, 1, 1, skinShade); px(20, 17, 1, 1, skinShade); }
    if (look.scar) { px(17, 12, 1, 1, '#c86a6a'); px(18, 13, 1, 1, '#c86a6a'); px(19, 14, 1, 1, '#c86a6a'); }

    // Skägg
    if (look.beard === 'stubble') {
      for (let y = 18; y < 22; y++) for (let x = 11; x < 21; x++) if ((x + y) % 2 === 0 && !(y === 19 && x >= 14 && x < 18)) px(x, y, 1, 1, shade(hair, -0.2));
    }
    if (look.beard === 'full' || look.beard === 'braided') {
      px(10, 17, 12, 5, hair); px(11, 22, 10, 1, hair); px(12, 23, 8, 1, hairDark);
      px(10, 17, 1, 3, hairDark);
      px(14, 19, 4, 1, shade(skin, -0.45));
      px(13, 18, 6, 1, hairLight);
      if (look.beard === 'braided') { for (let y = 23; y < 29; y++) px(15, y, 2, 1, y % 2 ? hair : hairDark); px(15, 29, 2, 1, GOLD); }
    }

    // Hår framtill
    if (!hooded && hg !== 'helmet') {
      switch (style) {
        case 'bald':
          px(11, 7, 10, 2, skin); px(10, 9, 12, 1, skin); px(13, 7, 2, 1, shade(skin, 0.3));
          break;
        case 'spiky':
          px(9, 8, 14, 3, hair);
          for (let i = 0; i < 5; i++) { px(9 + i * 3, 5 + (i % 2), 2, 3, hair); }
          px(9, 11, 2, 3, hair); px(21, 11, 2, 3, hairDark); px(12, 11, 2, 1, hair); px(16, 11, 2, 1, hair);
          px(10, 8, 6, 1, hairLight);
          break;
        case 'wild':
          px(8, 6, 16, 5, hair); px(7, 8, 2, 8, hair); px(23, 8, 2, 8, hairDark);
          for (let x = 8; x < 24; x += 3) px(x, 5, 2, 1, hair);
          px(11, 11, 3, 1, hair); px(18, 11, 2, 1, hair); px(10, 7, 6, 1, hairLight);
          break;
        default: // short, long, ponytail, braids, bob
          px(10, 7, 12, 4, hair); px(9, 9, 2, 5, hair); px(21, 9, 2, 5, hairDark);
          px(11, 11, 3, 1, hair); px(16, 11, 2, 1, hair);
          px(11, 7, 6, 1, hairLight);
          if (style === 'bob') { px(9, 13, 2, 7, hair); px(21, 13, 2, 7, hairDark); }
          if (style === 'long') { px(9, 13, 2, 10, hair); px(21, 13, 2, 10, hairDark); }
      }
    }

    // Huvudbonader
    switch (hg) {
      case 'circlet': {
        px(10, 10, 12, 1, GOLD);
        const gem = ELEMENT_BG[element]?.[0] || '#41a6f6';
        px(15, 9, 2, 2, shade(gem, 0.3));
        break;
      }
      case 'headband':
        px(9, 10, 14, 1, accent); px(22, 11, 2, 1, accent); px(23, 12, 2, 2, accent);
        break;
      case 'bandana':
        px(9, 6, 14, 5, accent); px(10, 6, 6, 1, shade(accent, 0.3)); px(22, 9, 3, 2, accent); px(24, 11, 2, 2, accent);
        break;
      case 'cap':
        px(9, 6, 13, 4, accent); px(8, 9, 15, 1, shade(accent, -0.3));
        px(21, 2, 1, 5, '#f4ece0'); px(22, 1, 1, 4, '#f4ece0'); px(23, 2, 1, 2, '#b13e53');
        break;
      case 'hood':
        px(8, 5, 16, 3, outfit); px(7, 7, 3, 16, outfit); px(22, 7, 3, 16, outfitDark);
        px(10, 7, 12, 3, outfit); px(9, 5, 8, 1, outfitLight);
        break;
      case 'helmet':
        px(9, 4, 14, 7, STEEL); px(10, 3, 12, 1, STEEL); px(10, 4, 5, 1, shade(STEEL, 0.4));
        px(21, 5, 2, 6, shade(STEEL, -0.3));
        px(8, 10, 3, 8, STEEL); px(21, 10, 3, 8, shade(STEEL, -0.3));
        px(15, 10, 2, 5, shade(STEEL, -0.2));
        px(9, 10, 14, 1, shade(STEEL, -0.4));
        break;
      case 'horned':
        px(10, 5, 12, 5, STEEL); px(11, 4, 10, 1, STEEL); px(11, 5, 4, 1, shade(STEEL, 0.4));
        px(6, 3, 2, 2, '#e8dcc0'); px(7, 5, 3, 2, '#e8dcc0'); px(24, 3, 2, 2, '#d8ccb0'); px(22, 5, 3, 2, '#d8ccb0');
        px(10, 9, 12, 1, GOLD);
        break;
      case 'witchHat':
        px(4, 8, 24, 2, outfitDark); px(5, 7, 22, 1, outfit);
        px(10, 4, 12, 3, outfit); px(12, 2, 8, 2, outfit); px(15, 0, 6, 2, outfit); px(19, 0, 3, 1, outfitDark);
        px(10, 6, 12, 1, accent);
        break;
      default:
        break;
    }
  }

  /** Lägg en mörk kontur runt alla ritade pixlar (lager-canvas → resultat-canvas). */
  function outlineLayer(layer) {
    const { width: w, height: h } = layer;
    const lctx = layer.getContext('2d');
    const data = lctx.getImageData(0, 0, w, h).data;
    const filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0;
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const octx = out.getContext('2d');
    octx.fillStyle = OUTLINE;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!filled(x, y) && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) octx.fillRect(x, y, 1, 1);
      }
    }
    octx.drawImage(layer, 0, 0);
    return out;
  }

  const portraitCache = new Map();

  /** Hämta (och cacha) ett 32x32-porträtt för en karaktärsdefinition ur roster.js. */
  function getPortrait(charDef) {
    if (portraitCache.has(charDef.id)) return portraitCache.get(charDef.id);
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const [bgA, bgB] = ELEMENT_BG[charDef.element] || ['#4a3a2a', '#3a2a1a'];
    ctx.fillStyle = bgB;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = bgA;
    for (let y = 0; y < size; y += 4) ctx.fillRect(0, y, size, Math.max(1, 3 - Math.floor(y / 11)));

    const layer = document.createElement('canvas');
    layer.width = size;
    layer.height = size;
    drawPortraitFigure(layer.getContext('2d'), charDef.look, charDef.element);
    ctx.drawImage(outlineLayer(layer), 0, 0);
    portraitCache.set(charDef.id, canvas);
    return canvas;
  }

  /** Rita ett porträtt i en <canvas> (32x32 intern upplösning, skalas med CSS). */
  function drawPortrait(canvas, charDef) {
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 32, 32);
    ctx.drawImage(getPortrait(charDef), 0, 0);
  }

  /* =======================================================================
     Föremålsikoner (12x12). Mallar med platshållare X (huvudfärg) och
     Y (emblem) som byts ut per föremål.
     ======================================================================= */
  const ICON_TEMPLATES = {
    sword: [
      '..........kk', '.........kGk', '........kGgk', '.......kGgk.', '......kGgk..', '.....kGgk...',
      '.k..kGgk....', '.kk.kgk.....', '..kyyk......', '..kyyk......', '.knkkk......', 'knk.........',
    ],
    lance: [
      '..........kk', '.........kGk', '........kgGk', '.......kgkk.', '......kBk...', '.....kBk....',
      '....kBk.....', '...kBk......', '..kBk.......', '.kBk........', 'kBk.........', 'kk..........',
    ],
    axe: [
      '.....kkkk...', '....kGGgdk..', '...kGggggdk.', '...kgggBgdk.', '....kkkBkk..', '......kBk...',
      '.....kBk....', '.....kBk....', '....kBk.....', '....kBk.....', '...kBk......', '...kk.......',
    ],
    bow: [
      '....kk......', '....kBk.....', '....kwBk....', '....kw.Bk...', '....kw..Bk..', '....kw..Bk..',
      '....kw..Bk..', '....kw..Bk..', '....kw.Bk...', '....kwBk....', '....kBk.....', '....kk......',
    ],
    tome: [
      '............', '..kkkkkkkk..', '.kXXXXXXXwk.', '.kXXYYXXXwk.', '.kXYXXYXXwk.', '.kXXYYXXXwk.',
      '.kXXXXXXXwk.', '.kXXXXXXXwk.', '.kXXXXXXXwk.', '.kkkkkkkkwk.', '..kwwwwwwwk.', '...kkkkkkkk.',
    ],
    staff: [
      '....kkk.....', '...kcwck....', '...kccck....', '....kyk.....', '....ktk.....', '....ktk.....',
      '....ktk.....', '....ktk.....', '....ktk.....', '....ktk.....', '....ktk.....', '....kkk.....',
    ],
    shield: [
      '..kkkkkkkk..', '.kGgggggggk.', '.kgggyygggk.', '.kgggyygggk.', '.kgyyyyyygk.', '.kgggyygggk.',
      '..kggyyggk..', '..kggyyggk..', '...kgyygk...', '....kggk....', '.....kk.....', '............',
    ],
    focus: [
      '............', '....kkkk....', '...kcwcck...', '..kcwcccck..', '..kccccbck..', '..kcccbbck..',
      '...kcbbck...', '....kkkk....', '...kyyyyk...', '..kyyyyyyk..', '..kkkkkkkk..', '............',
    ],
    armor: [
      '............', '.kkk....kkk.', 'kgGgkkkkgGgk', 'kgGggggggGgk', 'kggGgggggggk', '.kgGgggggdk.',
      '.kgGgggggdk.', '.kggggggddk.', '.knnnyynnnk.', '.kgggggggdk.', '..kgggggdk..', '...kkkkkk...',
    ],
    robe: [
      '............', '...kkkkkk...', '..kXXyyXXk..', '.kXXXyyXXXk.', '.kXXXyyXXXk.', '.kXXXyyXXXk.',
      '.kXXXyyXXXk.', '..kXXyyXXk..', '..kXXyyXXk..', '.kXXXyyXXXk.', '.kXXXXXXXXk.', '.kkkkkkkkkk.',
    ],
    ring: [
      '............', '.....kk.....', '....kcck....', '....kcwk....', '.....kk.....', '...kkyykk...',
      '..kyk..kyk..', '..ky....yk..', '..ky....yk..', '..kyk..kyk..', '...kkyykk...', '............',
    ],
    necklace: [
      '.k........k.', '.ky......yk.', '..ky....yk..', '...ky..yk...', '....kyyk....', '.....kk.....',
      '....kXXk....', '...kXXXXk...', '...kXwXXk...', '....kXXk....', '.....kk.....', '............',
    ],
    potion: [
      '....kkkk....', '....knnk....', '....kwwk....', '...kwwwwk...', '..kwXXXXXk..', '.kwXXXXXXXk.',
      '.kwXXXXXXXk.', '.kXXXXXXXRk.', '.kXXXXXXRRk.', '..kRRRRRRk..', '...kkkkkk...', '............',
    ],
    key: [
      '............', '..kkk.......', '.kXXXk......', 'kXk.kXk.....', 'kXk.kXk.....', '.kXXXXXXXXXk',
      '..kkkkkXkXk.', '........kk..', '............', '............', '............', '............',
    ],
    seal: [
      '..kkk..kkk..', '..krk..kbk..', '..krrkkbbk..', '...kkyykk...', '..kyyyyyyk..', '.kyyGyyyyyk.',
      '.kyGyyyyoyk.', '.kyyyyyyoyk.', '.kyyyyyooyk.', '..kyyoooyk..', '...kkkkkk...', '............',
    ],
    ore: [
      '............', '............', '....kkkk....', '..kkdggdkk..', '.kdgXdgggdk.', '.kggdgXgdgk.',
      'kdgXggdggXdk', 'kdggdgXgdgdk', '.kddgdddgdk.', '..kkdddddkk.', '....kkkkk...', '............',
    ],
    ingot: [
      '............', '............', '............', '............', '...kkkkkkk..', '..kGGGGGGgk.',
      '.kgggggggdk.', 'kggggggggddk', 'kddddddddddk', '.kkkkkkkkkk.', '............', '............',
    ],
    crystal: [
      '.....kk.....', '....kwXk....', '...kwXXXk...', '..kwXXXXXk..', '..kwXXXXXk..', '.kwXXXXXXXk.',
      '.kXXXXXXXXk.', '..kXXXXXXk..', '...kXXXXk...', '....kXXk....', '.....kk.....', '............',
    ],
    herb: [
      '........kk..', '......kkhk..', '....kkhhhk..', '...khhhHhk..', '..khhhHhhk..', '..khhHhhk...',
      '.khhHhhk....', '.khHhkk.....', '.kHkk.......', 'kHk.........', 'kk..........', '............',
    ],
  };

  const ELEMENT_LETTER = Object.freeze({ fire: 'r', water: 'b', wind: 'h', earth: 'n', light: 'y', dark: 'p' });

  /** Vilken mall och vilka färger ett föremål ritas med. */
  function iconSpec(itemId, def) {
    switch (def.category) {
      case 'weapon':
        if (def.type === 'anima') return ['tome', { X: def.element === 'wind' ? 'h' : 'r', Y: 'y' }];
        if (def.type === 'light') return ['tome', { X: 'y', Y: 'w' }];
        if (def.type === 'dark') return ['tome', { X: 'p', Y: 'y' }];
        return [def.type, {}];
      case 'shield': return ['shield', {}];
      case 'focus': return ['focus', {}];
      case 'armor': return def.heavy || itemId === 'chainmail' ? ['armor', {}] : ['robe', { X: itemId === 'leather_armor' ? 'n' : itemId === 'silk_mantle' ? 'b' : 'p' }];
      case 'ring': return ['ring', {}];
      case 'necklace': return ['necklace', { X: itemId === 'moonstone' ? 'c' : itemId === 'luck_charm' ? 'h' : itemId === 'dice_pendant' ? 'r' : 'o' }];
      case 'consumable':
        if (itemId === 'master_seal') return ['seal', {}];
        if (itemId === 'door_key') return ['key', { X: 'y' }];
        if (itemId === 'lockpick') return ['key', { X: 'g' }];
        return ['potion', { X: { potion: 'r', hi_potion: 'b', elixir: 'y', antidote: 'h', weapon_oil: 'o' }[itemId] || 'r' }];
      case 'material':
        if (itemId.startsWith('crystal_')) return ['crystal', { X: ELEMENT_LETTER[itemId.slice(8)] || 'c' }];
        if (itemId === 'iron_ingot') return ['ingot', {}];
        if (itemId === 'herbs') return ['herb', {}];
        if (itemId === 'dragon_scale') return ['crystal', { X: 'h' }];
        return ['ore', { X: { iron_ore: 'n', glowing_coal: 'o', fire_stone: 'r', mithril: 'c', rune_stone: 'b' }[itemId] || 'n' }];
      default:
        return ['ore', { X: 'n' }];
    }
  }

  const iconCache = new Map();

  /** Hämta (och cacha) en 12x12-ikon för ett föremåls-id. */
  function getItemIcon(itemId) {
    if (iconCache.has(itemId)) return iconCache.get(itemId);
    const def = FOE.data?.ITEMS?.[itemId];
    if (!def) throw new Error(`Okänt föremål för ikon: ${itemId}`);
    const [template, subst] = iconSpec(itemId, def);
    const rows = ICON_TEMPLATES[template].map((row) => row.replace(/[XY]/g, (m) => subst[m] || 'g'));
    const sprite = makeSprite(rows);
    iconCache.set(itemId, sprite.canvas);
    return sprite.canvas;
  }

  /** Rita en föremålsikon i en <canvas> (12x12 intern upplösning). */
  function drawItemIcon(canvas, itemId) {
    canvas.width = 12;
    canvas.height = 12;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 12, 12);
    ctx.drawImage(getItemIcon(itemId), 0, 0);
  }

  FOE.renderer = {
    PALETTE, makeSprite, drawSprite, getSprites, mulberry32, fitPixelCanvas, shade,
    TitleScene, GameMasterPortrait, getPortrait, drawPortrait, getItemIcon, drawItemIcon, ICON_TEMPLATES,
  };
})(window.FOE = window.FOE || {});
