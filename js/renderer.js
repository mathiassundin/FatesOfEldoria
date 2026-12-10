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

  /* ---------- Titelscen: lägereld under stjärnhimlen ---------- */
  const SKY_BANDS = ['#12131f', '#1a1c2c', '#1f2547', '#29366f', '#3a2f68', '#5d275d'];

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
        ctx.fillStyle = bright ? '#f4f4f4' : '#94b0c2';
        ctx.fillRect(x, y, 1, 1);
        if (rng() > 0.7) this.stars.push({ x, y, phase: Math.floor(rng() * 20) });
      }

      // Måne med kratrar
      // I porträtt täcker logotypen mitten/höger – lägg månen i vänster hörn
      const portrait = w < h;
      const mx = Math.round(portrait ? Math.max(10, w * 0.1) : w * 0.82);
      const my = Math.round(portrait ? 10 : Math.max(10, horizonY * 0.22));
      fillCircle(ctx, mx, my, 7, '#3a3f66');
      fillCircle(ctx, mx, my, 6, '#f4f4f4');
      fillCircle(ctx, mx - 2, my - 1, 1, '#c2d3df');
      fillCircle(ctx, mx + 2, my + 2, 1, '#c2d3df');
      ctx.fillStyle = '#c2d3df';
      ctx.fillRect(mx + 3, my - 3, 1, 1);

      // Avlägsna berg (De Vilda Bergen) med snötoppar
      const ridge = (x) =>
        Math.round(horizonY - 10 - 14 * Math.max(0, Math.sin(x * 0.045 + 1.2)) - 6 * Math.sin(x * 0.13 + 2) - 3 * Math.sin(x * 0.31));
      for (let x = 0; x < w; x++) {
        const top = ridge(x);
        ctx.fillStyle = '#333c57';
        ctx.fillRect(x, top, 1, horizonY - top + 2);
        if (top < horizonY - 24) {
          ctx.fillStyle = '#94b0c2';
          ctx.fillRect(x, top, 1, 2);
        }
      }

      // Kullar i mellangrunden
      const hill = (x) => Math.round(horizonY - 3 - 5 * Math.sin(x * 0.03 + 0.5) - 2 * Math.sin(x * 0.11));
      for (let x = 0; x < w; x++) {
        const top = hill(x);
        ctx.fillStyle = '#1e3b45';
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
      ctx.fillStyle = '#1c3a2e';
      ctx.fillRect(0, groundY - 8, w, h);
      ctx.fillStyle = '#163024';
      for (let y = groundY - 8; y < h; y += 3) {
        for (let x = (y % 2) * 2; x < w; x += 4) ctx.fillRect(x, y, 1, 1);
      }
      // Grästuvor
      for (let i = 0; i < w / 3; i++) {
        const x = Math.floor(rng() * w);
        const y = groundY - 7 + Math.floor(rng() * (h - groundY + 6));
        ctx.fillStyle = rng() > 0.5 ? '#2d6b47' : '#245a3c';
        ctx.fillRect(x, y, 1, 2);
        ctx.fillRect(x + 1, y + 1, 1, 1);
      }
    }

    _drawPine(ctx, x, baseY, size) {
      ctx.fillStyle = '#163036';
      for (let i = 0; i < size; i++) {
        const half = Math.floor(i / 2) + 1;
        ctx.fillRect(x - half + 1, baseY - size + i, half * 2 - 1, 1);
      }
      ctx.fillRect(x, baseY, 1, 2);
    }

    _drawCastle(ctx, cx, baseY) {
      const wall = '#262b44';
      const shade = '#1f2238';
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
        ctx.fillStyle = '#7a2236';
        ctx.fillRect(tx + 1, baseY - 20, 2, 1);
        ctx.fillRect(tx + 1, baseY - 19, 2, 1);
        ctx.fillRect(tx, baseY - 18, 4, 1);
        ctx.fillRect(tx - 1, baseY - 17, 6, 1);
      }
      // Port
      ctx.fillStyle = '#12131f';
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
      ctx.fillStyle = '#f4f4f4';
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
      ctx.fillStyle = '#94b0c2';
      ctx.fillRect(fx, fy - 7, 1, 7);
      ctx.fillStyle = '#b13e53';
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

  FOE.renderer = { PALETTE, makeSprite, drawSprite, getSprites, mulberry32, fitPixelCanvas, TitleScene, GameMasterPortrait };
})(window.FOE = window.FOE || {});
