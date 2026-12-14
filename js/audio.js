/**
 * audio.js – Programmatisk retro-ljudmotor (Web Audio API).
 *
 * Inga ljudfiler: alla effekter syntetiseras med oscillatorer (puls/triangel/
 * sågtand) och ett brusbuffert. Musik spelas av en liten stegsequencer med
 * "look-ahead"-schemaläggning så att tempot håller även när huvudtråden är
 * upptagen.
 *
 * AudioContext skapas först vid en användargest (webbläsarnas autoplay-regler).
 */
(function (FOE) {
  'use strict';

  /* ---------- Noter ---------- */
  const NOTE_INDEX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function noteToMidi(name) {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    if (!m) throw new Error(`Ogiltig not: ${name}`);
    const accidental = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
    return 12 * (Number(m[3]) + 1) + NOTE_INDEX[m[1]] + accidental;
  }

  const midiToFreq = (midi) => 440 * 2 ** ((midi - 69) / 12);
  const hz = (name) => midiToFreq(noteToMidi(name));

  /* ---------- Musikspår ----------
   * Kompakt notation: lead/bass anges som [not | null, längd i 8-delar].
   * Ackord används för arpeggio (16-delar). Trummor som 16-stegsmönster per takt.
   */
  const TRACKS = {
    campfire: {
      bpm: 96,
      bars: 8,
      chords: [
        ['A4', 'C5', 'E5'], ['F4', 'A4', 'C5'], ['G4', 'C5', 'E5'], ['G4', 'B4', 'D5'],
        ['A4', 'C5', 'E5'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5'], ['E4', 'G#4', 'B4'],
      ],
      bassRoots: ['A2', 'F2', 'C3', 'G2', 'A2', 'F2', 'G2', 'E2'],
      lead: [
        ['E5', 2], ['A5', 2], ['G5', 1], ['E5', 1], ['C5', 2],
        ['D5', 2], ['C5', 1], ['A4', 1], ['C5', 4],
        ['E5', 2], ['G5', 2], ['C6', 2], ['B5', 1], ['G5', 1],
        ['D5', 3], ['B4', 1], ['G4', 4],
        ['E5', 2], ['A5', 2], ['B5', 1], ['C6', 1], ['B5', 2],
        ['A5', 2], ['F5', 2], ['C5', 2], ['F5', 2],
        ['G5', 2], ['D5', 2], ['B4', 2], ['D5', 2],
        ['E5', 4], ['G#5', 2], ['B5', 2],
      ],
      drums: {
        kick: 'x.........x.....',
        hat: '..x...x...x...x.',
        snare: '....x.......x...',
      },
      mix: { lead: 0.16, bass: 0.2, arp: 0.05, kick: 0.35, hat: 0.04, snare: 0.07 },
    },
  };

  function compileTrack(def) {
    const stepsPerBar = 16;
    const length = def.bars * stepsPerBar;
    const steps = Array.from({ length }, () => []);
    const push = (step, ev) => steps[step % length].push(ev);

    // Lead
    let pos = 0;
    for (const [note, len8] of def.lead) {
      const len = len8 * 2;
      if (note) push(pos, { voice: 'lead', freq: hz(note), len });
      pos += len;
    }

    // Bas: växlar grundton och oktav i 8-delar
    def.bassRoots.forEach((root, bar) => {
      const base = noteToMidi(root);
      for (let i = 0; i < 8; i++) {
        push(bar * stepsPerBar + i * 2, { voice: 'bass', freq: midiToFreq(base + (i % 2 ? 12 : 0)), len: 2 });
      }
    });

    // Arpeggio: 0-1-2-1 över ackordtonerna i 16-delar
    const pattern = [0, 1, 2, 1];
    def.chords.forEach((chord, bar) => {
      for (let i = 0; i < stepsPerBar; i++) {
        push(bar * stepsPerBar + i, { voice: 'arp', freq: hz(chord[pattern[i % 4]]), len: 1 });
      }
    });

    // Trummor
    for (let bar = 0; bar < def.bars; bar++) {
      for (const [voice, pat] of Object.entries(def.drums)) {
        [...pat].forEach((c, i) => { if (c === 'x') push(bar * stepsPerBar + i, { voice, len: 1 }); });
      }
    }

    return { length, steps, stepDur: 60 / def.bpm / 4, mix: def.mix };
  }

  /* ---------- Motor ---------- */
  /** Effekter som styrs av inställningen "Tärningsljud". */
  const DICE_SOUNDS = new Set(['diceTick', 'diceLand']);
  const perceptual = (v) => (v / 100) ** 2;

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.settings = {
        sfxEnabled: true, sfxVolume: 70, bgmEnabled: true, bgmVolume: 45,
        voiceEnabled: true, diceSoundEnabled: true, muted: false,
      };
      this.wantedTrack = null;
      this.playing = null;
      this.timer = null;
    }

    get ready() {
      return !!this.ctx;
    }

    /** Anropas från en användargest. Säker att anropa flera gånger. */
    unlock() {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return false;
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.sfxBus = this.ctx.createGain();
        this.bgmBus = this.ctx.createGain();
        this.sfxBus.connect(this.master);
        this.bgmBus.connect(this.master);
        this.noiseBuffer = this._makeNoise();
        this.waves = {
          pulse12: this._makePulse(0.125),
          pulse25: this._makePulse(0.25),
          pulse50: this._makePulse(0.5),
        };
        this._applyGains();
        if (this.wantedTrack) this._startSequencer(this.wantedTrack);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }

    suspend() {
      if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
    }

    resume() {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }

    applySettings(settings) {
      Object.assign(this.settings, settings);
      this._applyGains();
      const musicOn = this.settings.bgmEnabled && !this.settings.muted;
      if (!musicOn) this._stopSequencer();
      else if (this.wantedTrack && !this.playing && this.ctx) this._startSequencer(this.wantedTrack);
    }

    _applyGains() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const s = this.settings;
      this.master.gain.setTargetAtTime(s.muted ? 0 : 1, now, 0.02);
      this.sfxBus.gain.setTargetAtTime(s.sfxEnabled ? perceptual(s.sfxVolume) : 0, now, 0.02);
      this.bgmBus.gain.setTargetAtTime(s.bgmEnabled ? perceptual(s.bgmVolume) : 0, now, 0.05);
    }

    _makePulse(duty) {
      const n = 32;
      const real = new Float32Array(n);
      const imag = new Float32Array(n);
      for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
      return this.ctx.createPeriodicWave(real, imag);
    }

    _makeNoise() {
      const len = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

    /* ----- Byggstenar ----- */
    _tone(bus, { wave = 'pulse50', freq, freqEnd, start, dur, vol = 0.3, attack = 0.005, release = 0.05 }) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      if (this.waves[wave]) osc.setPeriodicWave(this.waves[wave]);
      else osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), start + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(vol, start + attack);
      g.gain.setValueAtTime(vol, start + Math.max(attack, dur - release));
      g.gain.linearRampToValueAtTime(0, start + dur);

      osc.connect(g).connect(bus);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }

    _noise(bus, { start, dur, vol = 0.2, type = 'highpass', cutoff = 4000, cutoffEnd }) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.setValueAtTime(cutoff, start);
      if (cutoffEnd) filter.frequency.exponentialRampToValueAtTime(cutoffEnd, start + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, start);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      src.connect(filter).connect(g).connect(bus);
      src.start(start, Math.random() * 0.5);
      src.stop(start + dur + 0.02);
    }

    /* ----- Ljudeffekter ----- */
    play(name) {
      if (!this.ctx || this.settings.muted || !this.settings.sfxEnabled) return;
      if (DICE_SOUNDS.has(name) && !this.settings.diceSoundEnabled) return;
      const t = this.ctx.currentTime + 0.005;
      const bus = this.sfxBus;
      const arp = (notes, step, opts = {}) =>
        notes.forEach((n, i) => this._tone(bus, { wave: 'pulse25', freq: hz(n), start: t + i * step, dur: step * 1.1, vol: 0.22, ...opts }));

      switch (name) {
        case 'click':
          this._tone(bus, { wave: 'pulse25', freq: 880, freqEnd: 1320, start: t, dur: 0.05, vol: 0.18 });
          break;
        case 'confirm':
          arp(['E5', 'B5'], 0.06);
          break;
        case 'cancel':
          arp(['B4', 'E4'], 0.06, { wave: 'pulse50', vol: 0.16 });
          break;
        case 'toggle':
          this._tone(bus, { wave: 'pulse12', freq: 660, start: t, dur: 0.04, vol: 0.18 });
          break;
        case 'diceTick':
          this._noise(bus, { start: t, dur: 0.03, vol: 0.25, cutoff: 3000 });
          this._tone(bus, { wave: 'triangle', freq: 300 + Math.random() * 200, start: t, dur: 0.03, vol: 0.2 });
          break;
        case 'diceLand':
          this._tone(bus, { wave: 'triangle', freq: 180, freqEnd: 55, start: t, dur: 0.18, vol: 0.5 });
          this._noise(bus, { start: t, dur: 0.12, vol: 0.3, type: 'lowpass', cutoff: 1800, cutoffEnd: 300 });
          break;
        case 'crit':
          arp(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.055);
          this._tone(bus, { wave: 'pulse50', freq: hz('C6'), start: t + 0.33, dur: 0.45, vol: 0.2, release: 0.3 });
          break;
        case 'fumble':
          this._tone(bus, { wave: 'sawtooth', freq: 392, freqEnd: 370, start: t, dur: 0.22, vol: 0.12 });
          this._tone(bus, { wave: 'sawtooth', freq: 370, freqEnd: 349, start: t + 0.25, dur: 0.22, vol: 0.12 });
          this._tone(bus, { wave: 'sawtooth', freq: 349, freqEnd: 196, start: t + 0.5, dur: 0.6, vol: 0.12, release: 0.3 });
          break;
        case 'levelUp':
          arp(['G4', 'C5', 'E5', 'G5', 'E5', 'G5', 'C6'], 0.075);
          break;
        case 'hit':
          this._noise(bus, { start: t, dur: 0.12, vol: 0.4, type: 'bandpass', cutoff: 1200, cutoffEnd: 400 });
          this._tone(bus, { wave: 'pulse50', freq: 220, freqEnd: 60, start: t, dur: 0.1, vol: 0.2 });
          break;
        case 'equip':
          this._noise(bus, { start: t, dur: 0.06, vol: 0.2, type: 'bandpass', cutoff: 2500 });
          arp(['A4', 'E5'], 0.05, { vol: 0.16 });
          break;
        case 'coin': // köp, försäljning och drycker i Oakhaven
          arp(['B5', 'E6'], 0.06, { wave: 'square', vol: 0.12 });
          break;
        default:
          console.warn(`[audio] Okänd effekt: ${name}`);
      }
    }

    /**
     * Röst-bleeps: korta pulstoner i textens rytm (som i klassiska JRPG).
     * Tonhöjden varierar med bokstäverna så att repliker låter olika.
     */
    speak(text, { pitch = 1 } = {}) {
      if (!this.ctx || this.settings.muted || !this.settings.sfxEnabled || !this.settings.voiceEnabled) return;
      const letters = String(text).replace(/[^\p{L}]/gu, '');
      const count = Math.min(14, Math.max(3, Math.round(letters.length / 6)));
      const start = this.ctx.currentTime + 0.01;
      for (let i = 0; i < count; i++) {
        const code = letters.charCodeAt((i * 5) % Math.max(1, letters.length)) || 100;
        const freq = (300 + (code % 7) * 28) * pitch;
        this._tone(this.sfxBus, { wave: 'pulse25', freq, start: start + i * 0.075, dur: 0.045, vol: 0.09, release: 0.02 });
      }
    }

    /* ----- Musik ----- */
    playMusic(name) {
      if (!TRACKS[name]) throw new Error(`Okänt musikspår: ${name}`);
      this.wantedTrack = name;
      if (!this.ctx) return; // startar vid unlock()
      if (this.playing?.name === name) return;
      this._stopSequencer();
      if (this.settings.bgmEnabled && !this.settings.muted) this._startSequencer(name);
    }

    stopMusic() {
      this.wantedTrack = null;
      this._stopSequencer();
    }

    _startSequencer(name) {
      this.playing = { name, ...compileTrack(TRACKS[name]), step: 0, nextTime: this.ctx.currentTime + 0.1 };
      this.timer = setInterval(() => this._schedule(), 25);
    }

    _stopSequencer() {
      clearInterval(this.timer);
      this.timer = null;
      this.playing = null;
    }

    _schedule() {
      const p = this.playing;
      if (!p || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      // Hoppa fram om fliken legat i bakgrunden – undvik att spela upp en hög av gamla noter
      if (p.nextTime < now - 0.05) p.nextTime = now + 0.05;

      while (p.nextTime < now + 0.12) {
        for (const ev of p.steps[p.step]) this._playEvent(ev, p.nextTime, p.stepDur, p.mix);
        p.nextTime += p.stepDur;
        p.step = (p.step + 1) % p.length;
      }
    }

    _playEvent(ev, start, stepDur, mix) {
      const bus = this.bgmBus;
      const dur = ev.len * stepDur;
      switch (ev.voice) {
        case 'lead':
          this._tone(bus, { wave: 'pulse25', freq: ev.freq, start, dur: dur * 0.92, vol: mix.lead, release: 0.06 });
          break;
        case 'bass':
          this._tone(bus, { wave: 'triangle', freq: ev.freq, start, dur: dur * 0.85, vol: mix.bass });
          break;
        case 'arp':
          this._tone(bus, { wave: 'pulse12', freq: ev.freq, start, dur: dur * 0.7, vol: mix.arp, release: 0.02 });
          break;
        case 'kick':
          this._tone(bus, { wave: 'triangle', freq: 150, freqEnd: 45, start, dur: 0.14, vol: mix.kick });
          break;
        case 'hat':
          this._noise(bus, { start, dur: 0.03, vol: mix.hat, cutoff: 7000 });
          break;
        case 'snare':
          this._noise(bus, { start, dur: 0.12, vol: mix.snare, type: 'bandpass', cutoff: 1800 });
          break;
      }
    }
  }

  const audio = new AudioEngine();

  FOE.audio = audio;
})(window.FOE = window.FOE || {});
