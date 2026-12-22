/**
 * renderer.js – Programmatisk pixel-art-motor.
 *
 * Sprites definieras som teckenmatriser (en sträng per rad, ett tecken per
 * pixel) och en gemensam palett. De förrenderas en gång till offscreen-canvas
 * och blittas sedan med drawImage. All bakgrundsgrafik ritas med fillRect.
 * Scenbilder ur assets/scenes/ visas med SceneStage (längst ned) när de finns.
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
    constructor(canvas, { crop = null } = {}) {
      this.canvas = canvas;
      this.crop = crop; // utsnitt ur porträttbilden (FIT.gm): face | bust
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.frames = getSprites().gm;
      this.state = 'idle';
      this.talkTimer = null;
      this.blinkTimer = null;
      this.reducedMotion = false;
      this.hasImage = false;
      this.draw();
      // bilden npc/game_master_portrait ersätter spriten när den laddats
      if (FOE.assets) FOE.assets.onChange(() => this.draw());
    }

    draw(frame = this.state) {
      if (FOE.renderer.drawGameMaster) {
        this.hasImage = FOE.renderer.drawGameMaster(this.canvas, frame, { crop: this.crop });
        return;
      }
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      drawSprite(this.ctx, this.frames[frame], 0, 0);
    }

    startIdle() {
      clearTimeout(this.blinkTimer);
      const schedule = () => {
        this.blinkTimer = setTimeout(() => {
          if (this.state === 'idle' && !this.reducedMotion && !this.hasImage) {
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
      if (this.hasImage) {
        // porträttbilden har ingen munrörelse: en kort gungning i CSS i stället
        this.canvas.classList.remove('is-talking');
        void this.canvas.offsetWidth;
        this.canvas.classList.add('is-talking');
        return;
      }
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

  /* Färghjälp (porträtten ritas i portraits.js) */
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
      case 'helmet': case 'gloves': return ['armor', {}];
      case 'pants': case 'boots': return ['robe', { X: 'n' }];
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
        if (def.icon === 'berry') return ['crystal', { X: { heart: 'r', water: 'b', bitter: 'h', ember: 'o', shade: 'p' }[def.tint] || 'r' }];
        if (def.icon === 'gem') return ['crystal', { X: { fire: 'r', water: 'b', wind: 'h' }[def.tint] || 'c' }];
        if (def.icon === 'meat') return ['ore', { X: 'r' }];
        if (def.icon === 'fish') return ['ore', { X: 'c' }];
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

  /* -----------------------------------------------------------------------
     Föremålsbilder (steg 5, designbeslut 3.4): en bild per grundtyp i
     assets/items/<icon>.png. Materialets färg läggs på i canvas: multiply
     färgar ljusgrå metall och vita bär och drycker, destination-in behåller
     bildens kontur. Pixlarna läses aldrig, så det fungerar via file://.
     ----------------------------------------------------------------------- */
  const TINTS = Object.freeze({
    iron: null,
    steel: ['multiply', '#b4cbe8', 0.75],
    silver: ['screen', '#ffffff', 0.25],
    moonsilver: ['multiply', '#a8c8f4', 0.8],
    gold: ['multiply', '#f0c050', 0.9],
    bronze: ['multiply', '#d89a5a', 0.85],
    rust: ['multiply', '#d49a74', 0.55],
    leather: ['multiply', '#b07a48', 0.85],
    cloth: ['multiply', '#d8c8a0', 0.8],
    violet: ['multiply', '#a080d8', 0.85],
    fire: ['multiply', '#f06a3a', 0.85],
    water: ['multiply', '#5a9ef0', 0.85],
    wind: ['multiply', '#5ac87a', 0.85],
    earth: ['multiply', '#c09450', 0.85],
    light: ['multiply', '#ffe070', 0.85],
    dark: ['multiply', '#9a6ae0', 0.9],
    heart: ['multiply', '#f05060', 0.9],
    bitter: ['multiply', '#b8d050', 0.9],
    ember: ['multiply', '#ff9a30', 0.9],
    shade: ['multiply', '#8a6ad0', 0.9],
    salmon: ['multiply', '#f4a07a', 0.85],
  });
  /** Elementfärgen för skenet runt elementvapen (CSS --item-glow). */
  const ELEMENT_GLOW = Object.freeze({ fire: '#ff7a3a', water: '#5aaeff', wind: '#6ae08a', earth: '#d8a85a', light: '#ffe880', dark: '#b07aff' });

  const artCache = new Map();
  /** Bilden i färg, i given storlek (cachas). null om bilden saknas eller laddas. */
  function itemArt(def, size) {
    const img = FOE.assets?.item?.(def.icon);
    if (!img) return null;
    const key = `${def.icon}|${def.tint || ''}|${size}|${img.src.length}`;
    if (artCache.has(key)) return artCache.get(key);
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, size, size);
    const tint = def.tint && TINTS[def.tint];
    if (tint) {
      const [mode, color, alpha] = tint;
      g.globalCompositeOperation = mode;
      g.globalAlpha = alpha;
      g.fillStyle = color;
      g.fillRect(0, 0, size, size);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(img, 0, 0, size, size);
    }
    if (artCache.size > 400) artCache.delete(artCache.keys().next().value);
    artCache.set(key, c);
    return c;
  }

  /**
   * Rita en föremålsikon i en <canvas>: bilden för grundtypen i färg om den
   * finns, annars den kodritade 12x12-ikonen. En bild som laddas klart ritas
   * in i efterhand. size = canvasens interna storlek för bilden (2x för skarpa skärmar).
   */
  function drawItemIcon(canvas, itemId, { size = 72 } = {}) {
    const def = FOE.data?.ITEMS?.[itemId];
    canvas.dataset.itemId = itemId;
    const art = def ? itemArt(def, size) : null;
    const ctx = canvas.getContext('2d');
    if (art) {
      canvas.width = size;
      canvas.height = size;
      canvas.dataset.art = 'img';
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(art, 0, 0);
      return;
    }
    canvas.width = 12;
    canvas.height = 12;
    canvas.dataset.art = 'px';
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 12, 12);
    ctx.drawImage(getItemIcon(itemId), 0, 0);
    const key = def && FOE.assets?.keys?.item?.(def.icon);
    if (key && FOE.assets.status(key) !== 'missing') {
      FOE.assets.load(key, { urgent: true }).then((img) => {
        if (img && canvas.dataset.itemId === itemId && canvas.dataset.art === 'px') drawItemIcon(canvas, itemId, { size });
      });
    }
  }

  /**
   * Uppgraderingar och element på ikonens ram (CSS): data-plus 1–5 ger en
   * varmare kant, +4/+5 ett glittersvep, elementvapen ett sken i elementets färg.
   */
  function decorateItemIcon(node, item) {
    const def = item && FOE.data?.ITEMS?.[item.id];
    if (item?.plus) node.dataset.plus = String(item.plus);
    else delete node.dataset.plus;
    const element = def?.category === 'weapon' ? def.element : null;
    if (element && ELEMENT_GLOW[element]) {
      node.dataset.element = element;
      node.style.setProperty('--item-glow', ELEMENT_GLOW[element]);
    } else {
      delete node.dataset.element;
      node.style.removeProperty('--item-glow');
    }
    return node;
  }

  /* =======================================================================
     Skill-ikoner (12x12, konceptbild 12). Samma mallsystem som föremålen:
     X = huvudfärg, Y = andrafärg.
     ======================================================================= */
  const SKILL_TEMPLATES = {
    kshield: [
      '..kkkkkkkk..', '.kGXXXXXXXk.', '.kXXXYYXXdk.', '.kXXXYYXXdk.', '.kXYYYYYYdk.', '.kXXXYYXXdk.',
      '..kXXYYXdk..', '..kXXYYXdk..', '...kXYYdk...', '....kXdk....', '.....kk.....', '............',
    ],
    heart: [
      '............', '..kkk..kkk..', '.kXwXkkXXXk.', 'kXwXXXXXXXYk', 'kXXXXXXXXXYk', 'kXXXXXXXXXYk',
      '.kXXXXXXXYk.', '..kXXXXXYk..', '...kXXXYk...', '....kXYk....', '.....kk.....', '............',
    ],
    eye: [
      '............', '............', '...kkkkkk...', '..kwwwwwwk..', '.kwwXXXXwwk.', 'kwwXXkkGXwwk',
      'kwwXXkkXXwwk', '.kwwXXXXwwk.', '..kwwwwwwk..', '...kkkkkk...', '............', '............',
    ],
    flame: [
      '.....k......', '....kXk.....', '....kXk..k..', '...kXYXk.kk.', '..kXYYXk.kXk', '..kXYYYXkXYk',
      '.kXYYGYYXYXk', '.kXYGGGYYYXk', '.kXYGGGGYYXk', '..kXYGGYYXk.', '...kXXXXXXk.', '....kkkkkk..',
    ],
    d20: [
      '.....kk.....', '...kkGGkk...', '.kkGGGGGGkk.', 'kXkGGGGGGkYk', 'kXXkGGGGkYYk', 'kXXXkGGkYYYk',
      'kXXXkkkkYYYk', 'kXXkXXYYkYYk', 'kXkXXXYYYkYk', '.kkXXXYYYkk.', '...kkXYkk...', '.....kk.....',
    ],
    star: [
      '.....kk.....', '....kYYk....', '....kYYk....', '...kYGGYk...', 'kkkYGGGGYkkk', 'kYYGGwwGGYYk',
      'kYYGGwwGGYYk', 'kkkYGGGGYkkk', '...kYGGYk...', '....kYYk....', '....kYYk....', '.....kk.....',
    ],
    swords: [
      'kk........kk', 'kGk......kGk', '.kgk....kgk.', '..kgk..kgk..', '...kgkkgk...', '....kggk....',
      '....kggk....', '...kgkkgk...', '.kykk..kkyk.', '.kyk....kyk.', 'knk......knk', 'kk........kk',
    ],
    moon: [
      '....kkkk....', '..kkXXXk....', '.kXXXkk.....', '.kXXk.......', 'kXXk........', 'kXXk......k.',
      'kXXk.....kGk', 'kXXXk.....k.', '.kXXXk...kk.', '.kXXXXkkkXk.', '..kkXXXXXk..', '....kkkkk...',
    ],
    hammer: [
      '............', '..kkkkkkk...', '.kGgggggdk..', '.kgggggggdk.', '.kdddddddk..', '..kkkBkkk...',
      '.....kBk....', '.....kBk....', '.....kBk....', '.....kBk....', '.....knk....', '.....kk.....',
    ],
    bolt: [
      '......kkkk..', '.....kYYk...', '....kYYk....', '...kYYk.....', '..kYYkkkkk..', '.kYYYYYYYk..',
      '..kkkkYYk...', '.....kYk....', '....kYk.....', '...kYk......', '..kYk.......', '..kk........',
    ],
    drop: [
      '.....kk.....', '....kXXk....', '....kXXk....', '...kXXXXk...', '..kXGXXXXk..', '.kXGXXXXXXk.',
      '.kXGXXXXXYk.', '.kXXXXXXXYk.', '.kXXXXXXYYk.', '..kXXXYYYk..', '...kkkkkk...', '............',
    ],
    coin: [
      '............', '...kkkkkk...', '..kGyyyyok..', '.kGyykkyyok.', '.kyykyyyyok.', '.kyyykkyyok.',
      '.kyyyyykyok.', '.kyykkkyyok.', '.kyyyyyyyok.', '..kyyyyyok..', '...kkkkkk...', '............',
    ],
    boot: [
      '............', '...kkkkk....', '...kXXXk....', '...kXGXk....', '...kXXXk....', '...kXXXk....',
      '...kXXXkk...', '...kXXXXXk..', '..kXXXXXXXk.', '..kXXXXXXXk.', '..kdddddddk.', '..kkkkkkkkk.',
    ],
    crown: [
      '............', '............', '.k...kk...k.', 'kyk.kyyk.kyk', 'kyykkyykkyyk', 'kyyyyyyyyyyk',
      'kyyryyyybyyk', 'kyyyyyyyyyyk', 'kooooooooook', 'kkkkkkkkkkkk', '............', '............',
    ],
    cards: [
      '............', '.kkkkkk.....', '.kwwwwkkkkk.', '.kwrwkwwwwk.', '.kwrrkwwbwk.', '.kwrwkwbbbk.',
      '.kwwwkwwbwk.', '.kwwwkwwwwk.', '.kkkkkwwwwk.', '.....kkkkkk.', '............', '............',
    ],
    wind: [
      '............', '........kk..', '.kkkkkkkXXk.', 'kXXXXXXXkXk.', '.kkkkkkkXk..', '............',
      '..kkkkkkkk..', '.kXXXXXXXXk.', '..kkkkkkXk..', '......kXXk..', '.......kk...', '............',
    ],
    lock: [
      '............', '....kkkk....', '...kGggdk...', '...kgkkdk...', '...kgkkdk...', '..kkkkkkkk..',
      '..kyyyyyok..', '..kyyykyok..', '..kyyykyok..', '..kyyyyyok..', '..kkkkkkkk..', '............',
    ],
  };

  /** Ikon och färger per skill. Okända skills får en stjärna. */
  const SKILL_ICONS = {
    last_defense: ['kshield', { X: 'g', Y: 'y' }], falcon_eye: ['eye', { X: 'h' }], gentle_breeze: ['wind', { X: 'h' }],
    smoldering_rage: ['flame', { X: 'r', Y: 'o' }], air_supremacy: ['wind', { X: 'c' }], dice_thief: ['d20', { X: 'y', Y: 'o' }],
    pyromania: ['flame', { X: 'r', Y: 'o' }], unshakable: ['kshield', { X: 'd', Y: 'g' }], shield_breaker: ['hammer', {}],
    elemental_precision: ['star', { Y: 'c' }], duelist: ['swords', {}], shadow_dive: ['moon', { X: 'p' }],
    masterwork: ['hammer', {}], child_of_the_forest: ['herb', {}], overcharge: ['bolt', { Y: 'y' }],
    ambush: ['swords', {}], sibling_rivalry: ['swords', {}], cool_composure: ['drop', { X: 'c', Y: 'b' }],
    miracle_brew: ['potion', { X: 'h' }], life_drain: ['heart', { X: 'p', Y: 'P' }], gold_sense: ['coin', {}],
    barrel_shield: ['kshield', { X: 'B', Y: 'n' }], inner_glow: ['flame', { X: 'o', Y: 'y' }], breakthrough: ['boot', { X: 'n' }],
    fates_favor: ['d20', { X: 'p', Y: 'P' }],
    iron_skin: ['kshield', { X: 'g', Y: 'd' }], elemental_resonance: ['star', { Y: 'y' }], fate_focus: ['d20', { X: 'y', Y: 'o' }],
    life_force: ['heart', { X: 'h', Y: 'H' }], resistance: ['kshield', { X: 'b', Y: 'c' }], fleet_foot: ['boot', { X: 'h' }],
    vantage: ['swords', {}], holy_aegis: ['kshield', { X: 'y', Y: 'w' }], knights_pride: ['crown', {}],
    // Statsikoner i karaktärskortet (konceptbild 12)
    stat_hp: ['heart', { X: 'r', Y: 'R' }], stat_str: ['hammer', {}], stat_def: ['kshield', { X: 'b', Y: 'c' }], stat_spd: ['boot', { X: 'b' }],
    gods_will: ['star', { Y: 'w' }], shield_wall: ['kshield', { X: 'g', Y: 'y' }], tailwind: ['wind', { X: 'h' }],
    cardsharp: ['cards', {}], close_counter: ['bow', {}], ember_heart: ['flame', { X: 'r', Y: 'o' }],
    tidecaller: ['drop', { X: 'b', Y: 'H' }], stone_stance: ['ore', { X: 'n' }], night_veil: ['moon', { X: 'b' }],
  };
  const skillIconCache = new Map();

  /** 12x12-ikon för en skill (cachad). 'lock' ger hänglåset för låsta skills. */
  function getSkillIcon(skillId) {
    if (skillIconCache.has(skillId)) return skillIconCache.get(skillId);
    const [template, subst] = skillId === 'lock' ? ['lock', {}] : SKILL_ICONS[skillId] || ['star', { Y: 'y' }];
    const rows = (SKILL_TEMPLATES[template] || ICON_TEMPLATES[template]).map((row) => row.replace(/[XY]/g, (m) => subst[m] || (m === 'X' ? 'g' : 'y')));
    const canvas = makeSprite(rows).canvas;
    skillIconCache.set(skillId, canvas);
    return canvas;
  }

  function drawSkillIcon(canvas, skillId) {
    canvas.width = 12;
    canvas.height = 12;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 12, 12);
    ctx.drawImage(getSkillIcon(skillId), 0, 0);
  }

  /* ---------- Scenbakgrunder ur assets/scenes/ ----------
   * SceneStage visar en textfri scenbild (världskartan, Oakhaven, tavernan,
   * smedjan, lägret, spelbordet) med HTML ovanpå: hotspots, noder, rutter och
   * figurer placeras i procent (x, y = 0–100) av bilden, så att de hamnar rätt
   * oavsett skärmstorlek. Ramen får alltid bildens proportioner.
   *   fit: 'contain' (standard) visar hela bilden. Ytan runt den fylls med en
   *        suddig, mörkad kopia av samma bild i stället för tomma svarta band.
   *        Alla menyer och vyer använder den (designbeslut 3.8).
   *   fit: 'cover' fyller ytan och beskär kanterna. Bara för stämningsbilder
   *        bakom en ruta som ändå täcker en del av bilden (inledningen).
   *   sceneId: ett id eller en lista [egen bild, reserv, …]: den första som
   *        finns visas, så att en ny bild tar över av sig själv när filen läggs in.
   *   fallback(ctx, w, h): kodritad reservscen när ingen bild finns.
   * Dagsljus och väder läggs som ett halvgenomskinligt filter (setTint).
   */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const mkEl = (tag, cls, attrs = {}) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };

  function defaultSceneFallback(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2a1c14');
    g.addColorStop(1, '#120c08');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const rng = mulberry32(11);
    for (let i = 0; i < (w * h) / 900; i++) {
      ctx.fillStyle = `rgba(255,220,170,${0.02 + rng() * 0.04})`;
      ctx.fillRect(Math.floor(rng() * w), Math.floor(rng() * h), 2, 1);
    }
  }

  class SceneStage {
    constructor(root, { sceneId = null, fit = 'contain', aspect = 16 / 9, fallback = null, pixelScale = 3 } = {}) {
      this.root = root;
      this.items = new Map();
      this.routes = new Map();
      root.classList.add('scene-stage');
      this.fill = mkEl('div', 'scene-stage__fill', { 'aria-hidden': 'true' });
      this.frame = mkEl('div', 'scene-stage__frame');
      this.img = mkEl('img', 'scene-stage__bg', { alt: '', 'aria-hidden': 'true', draggable: 'false' });
      this.img.hidden = true;
      this.canvas = mkEl('canvas', 'scene-stage__bg', { 'aria-hidden': 'true' });
      this.svg = document.createElementNS(SVG_NS, 'svg');
      this.svg.setAttribute('class', 'scene-stage__routes');
      this.svg.setAttribute('viewBox', '0 0 100 100');
      this.svg.setAttribute('preserveAspectRatio', 'none');
      this.svg.setAttribute('aria-hidden', 'true');
      this.tint = mkEl('div', 'scene-stage__tint', { 'aria-hidden': 'true' });
      this.layer = mkEl('div', 'scene-stage__layer');
      this.frame.append(this.img, this.canvas, this.svg, this.tint, this.layer);
      root.replaceChildren(this.fill, this.frame);
      this.pixelScale = pixelScale;
      this.unsub = FOE.assets ? FOE.assets.onChange(() => this.refresh()) : null;
      this.ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this.paintFallback()) : null;
      if (this.ro) this.ro.observe(this.frame);
      this.setScene(sceneId, { fit, aspect, fallback });
    }

    setScene(sceneId, { fit = this.fit || 'contain', aspect = this.aspect || 16 / 9, fallback = this.fallback } = {}) {
      this.sceneId = sceneId;
      this.fit = fit;
      this.aspect = aspect;
      this.fallback = fallback;
      this.root.dataset.fit = fit;
      this.refresh();
    }

    /** Bilden om den finns, annars reservscenen. Figurer byter också till bild när den kommer. */
    refresh() {
      let img = null;
      if (FOE.assets) for (const id of [].concat(this.sceneId || [])) if ((img = FOE.assets.scene(id))) break;
      const ar = img ? img.naturalWidth / img.naturalHeight : this.aspect;
      this.root.style.setProperty('--scene-ar', String(ar));
      if (img) {
        if (this.img.src !== img.src) {
          this.img.src = img.src;
          this.fill.style.backgroundImage = `url("${img.src}")`;
        }
        this.img.hidden = false;
        this.fill.hidden = false;
        this.canvas.hidden = true;
      } else {
        this.img.hidden = true;
        this.fill.hidden = true;
        this.canvas.hidden = false;
        this.paintFallback();
      }
      for (const it of this.items.values()) if (it.type === 'sprite') this.paintSprite(it);
    }

    paintFallback() {
      if (this.canvas.hidden) return;
      const { w, h, ctx } = fitPixelCanvas(this.canvas, this.pixelScale);
      ctx.clearRect(0, 0, w, h);
      (this.fallback || defaultSceneFallback)(ctx, w, h);
    }

    /** Dag / gryning / skymning / natt och väder som ett lätt färgfilter. */
    setTint(timeOfDay, weather) {
      this.tint.dataset.time = timeOfDay || 'day';
      this.tint.dataset.weather = weather || 'clear';
    }

    place(node, x, y) {
      node.style.left = `${x}%`;
      node.style.top = `${y}%`;
    }

    add(id, node, data) {
      this.remove(id);
      node.dataset.sceneId = id;
      this.layer.append(node);
      const it = { id, node, ...data };
      this.items.set(id, it);
      return it;
    }

    /** Klickbar yta över en del av bilden (Gillet, Smedjan …) med ram och etikett vid hover/fokus. */
    addHotspot({ id, x, y, w, h, label, onClick }) {
      const btn = mkEl('button', 'scene-hotspot', { type: 'button' });
      Object.assign(btn.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
      const tag = mkEl('span', 'scene-hotspot__label');
      tag.textContent = label;
      btn.append(tag);
      if (onClick) btn.addEventListener('click', onClick);
      return this.add(id, btn, { type: 'hotspot' }).node;
    }

    /** Punkt på kartan (stad, dungeon, lägereld, handelsplats). kind styr utseendet i CSS. */
    addNode({ id, x, y, label, kind = 'town', onClick }) {
      const btn = mkEl('button', `scene-node scene-node--${kind}`, { type: 'button' });
      this.place(btn, x, y);
      const tag = mkEl('span', 'scene-node__label');
      tag.textContent = label;
      btn.append(mkEl('span', 'scene-node__mark', { 'aria-hidden': 'true' }), tag);
      if (onClick) btn.addEventListener('click', onClick);
      return this.add(id, btn, { type: 'node', x, y }).node;
    }

    /** Rutt mellan noder (id:n) eller punkter [[x, y], …] i procent. */
    addRoute(id, points, { kind = 'road' } = {}) {
      const pts = points.map((p) => (typeof p === 'string' ? [this.items.get(p)?.x ?? 0, this.items.get(p)?.y ?? 0] : p));
      const line = document.createElementNS(SVG_NS, 'polyline');
      line.setAttribute('points', pts.map(([x, y]) => `${x},${y}`).join(' '));
      line.setAttribute('class', `scene-route scene-route--${kind}`);
      this.routes.get(id)?.remove();
      this.svg.append(line);
      this.routes.set(id, line);
      return line;
    }

    /**
     * Figur med fötterna i (x, y). Använder <id>_sprite.png om den finns, annars
     * den kodritade helfiguren. hero = roster-id, height = andel av bildens höjd.
     */
    addSprite({ id, hero = null, enemy = null, x, y, height = 14, flip = false, label = '', onClick = null }) {
      const node = mkEl(onClick ? 'button' : 'div', 'scene-sprite', onClick ? { type: 'button' } : { 'aria-hidden': 'true' });
      if (label && onClick) node.setAttribute('aria-label', label);
      if (label) node.title = label;
      node.style.setProperty('--h', `${height}%`);
      this.place(node, x, y);
      if (onClick) node.addEventListener('click', onClick);
      const it = this.add(id, node, { type: 'sprite', hero, enemy, flip, x, y });
      this.paintSprite(it);
      return node;
    }

    /** Figuren ritas av drawFigure: bild-spriten (motivet utklippt) eller kodfiguren. */
    paintSprite(it) {
      let art = it.node.querySelector('.scene-sprite__art');
      if (!art) {
        art = mkEl('canvas', 'scene-sprite__art');
        it.node.prepend(art);
      }
      art.classList.toggle('is-flipped', !!it.flip);
      const def = it.hero ? FOE.data?.ROSTER_BY_ID?.[it.hero]
        : it.enemy && FOE.battleRenderer ? FOE.battleRenderer.portraitDef({ kind: 'enemy', ref: it.enemy }) : null;
      if (def && FOE.renderer.drawFigure) FOE.renderer.drawFigure(art, def, null);
    }

    /** Flytta en figur längs vägen (CSS-övergång). Löftet blir klart när den är framme. */
    moveSprite(id, x, y, ms = 600) {
      const it = this.items.get(id);
      if (!it) return Promise.resolve();
      if (x !== it.x) it.flip = x < it.x;
      it.x = x;
      it.y = y;
      // FLIP: platsen sätts direkt och figuren glider dit med translate. Ett flyttat
      // left/top räknar om layouten och ritar om kartan under figuren varje bildruta.
      const node = it.node;
      const before = ms > 0 ? node.getBoundingClientRect() : null;
      node.style.transition = 'none';
      node.style.translate = '';
      this.place(node, x, y);
      if (before) {
        const after = node.getBoundingClientRect();
        node.style.translate = `${before.left - after.left}px ${before.top - after.top}px`;
        node.getBoundingClientRect(); // startläget gäller innan övergången börjar
        node.style.transition = `translate ${ms}ms ease-in-out`;
        node.style.translate = '0px 0px';
      }
      it.node.querySelector('.scene-sprite__art')?.classList.toggle('is-flipped', !!it.flip);
      return new Promise((r) => setTimeout(r, Math.max(0, ms)));
    }

    /** Liten ikon över en figur (⚔ sparring, ✉ ärende …). null tar bort den. */
    setBadge(id, text, label = '') {
      const it = this.items.get(id);
      if (!it) return;
      it.node.querySelector('.scene-sprite__badge')?.remove();
      if (!text) return;
      const badge = mkEl('span', 'scene-sprite__badge');
      badge.textContent = text;
      if (label) badge.title = label;
      it.node.append(badge);
    }

    /** Effekt runt en figur: 'notes' (lägersång) eller null. */
    setEffect(id, effect) {
      const it = this.items.get(id);
      if (it) it.node.dataset.effect = effect || '';
    }

    remove(id) {
      this.items.get(id)?.node.remove();
      this.items.delete(id);
      this.routes.get(id)?.remove();
      this.routes.delete(id);
    }

    clear() {
      this.layer.replaceChildren();
      this.items.clear();
      for (const r of this.routes.values()) r.remove();
      this.routes.clear();
    }

    destroy() {
      this.unsub?.();
      this.ro?.disconnect();
      this.root.replaceChildren();
      this.root.classList.remove('scene-stage');
    }
  }

  FOE.renderer = {
    PALETTE, makeSprite, drawSprite, getSprites, mulberry32, fitPixelCanvas, shade,
    TitleScene, GameMasterPortrait, getItemIcon, drawItemIcon, decorateItemIcon, ICON_TEMPLATES,
    getSkillIcon, drawSkillIcon, SceneStage,
  };
})(window.FOE = window.FOE || {});
