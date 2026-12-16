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
   * Kompakt notation: lead anges som [not | null, längd i 8-delar] (0.5 = en 16-del).
   * Basen är antingen bassRoots (en grundton per takt, spelad enligt bassStyle) eller
   * bass, en egen lista som lead. Ackorden spelas som arpeggio (mönstret arp, i 16-delar
   * eller 8-delar med arpRate 2). Trummor som 16-stegsmönster per takt; fill ersätter
   * mönstret i loopens sista takt, och en lista ger ett mönster per takt.
   * loop: false = en jingel som spelas en gång (segern och nederlaget).
   *
   * meter = sextondelar per takt (16 = 4/4, 12 = 6/8).
   *
   * campfire är huvudtemat: titelskärmen och lägret. Med inställningen Musikval:
   * Varierad har kartan, byarna, krogen, dungeonerna och striderna egna spår, se js/main.js.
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
    // Världskartan och resan: ett vandringstema i D-dur med studsande bas
    world: {
      bpm: 116,
      bars: 8,
      chords: [
        ['D4', 'F#4', 'A4'], ['D4', 'G4', 'B4'], ['C#4', 'E4', 'A4'], ['D4', 'F#4', 'A4'],
        ['D4', 'F#4', 'B4'], ['D4', 'G4', 'B4'], ['E4', 'G4', 'B4'], ['C#4', 'E4', 'A4'],
      ],
      bassRoots: ['D2', 'G2', 'A2', 'D2', 'B1', 'G2', 'E2', 'A2'],
      lead: [
        ['A4', 1], ['D5', 1], ['F#5', 2], ['E5', 1], ['D5', 1], ['E5', 2],
        ['G5', 2], ['F#5', 1], ['E5', 1], ['D5', 2], ['B4', 2],
        ['C#5', 2], ['E5', 1], ['A5', 1], ['G5', 2], ['E5', 1], ['C#5', 1],
        ['D5', 4], ['A4', 2], ['F#4', 2],
        ['B4', 1], ['D5', 1], ['F#5', 2], ['A5', 2], ['F#5', 2],
        ['G5', 3], ['F#5', 1], ['E5', 2], ['D5', 2],
        ['E5', 2], ['G5', 2], ['B5', 1], ['A5', 1], ['G5', 1], ['E5', 1],
        ['A5', 4], ['E5', 2], ['C#5', 2],
      ],
      drums: {
        kick: 'x.......x.......',
        hat: '..x...x...x...x.',
        snare: '....x.......x...',
      },
      mix: { lead: 0.15, bass: 0.19, arp: 0.045, kick: 0.3, hat: 0.035, snare: 0.06 },
    },

    // Byarna och städerna: lugnt i F-dur, gående bas och glest arpeggio
    town: {
      bpm: 100,
      bars: 8,
      chords: [
        ['F4', 'A4', 'C5'], ['E4', 'G4', 'C5'], ['D4', 'F4', 'A4'], ['D4', 'F4', 'Bb4'],
        ['F4', 'A4', 'C5'], ['D4', 'F4', 'Bb4'], ['E4', 'G4', 'C5'], ['F4', 'A4', 'C5'],
      ],
      bassRoots: ['F2', 'C2', 'D2', 'Bb1', 'F2', 'Bb1', 'C2', 'F2'],
      bassStyle: 'walk',
      arpRate: 2,
      lead: [
        ['C5', 2], ['F5', 2], ['E5', 1], ['F5', 1], ['G5', 2],
        ['E5', 3], ['D5', 1], ['C5', 4],
        ['D5', 2], ['F5', 2], ['A5', 2], ['G5', 1], ['F5', 1],
        ['F5', 4], ['D5', 2], [null, 2],
        ['A5', 2], ['G5', 1], ['F5', 1], ['C6', 2], ['A5', 2],
        ['Bb5', 2], ['A5', 1], ['G5', 1], ['F5', 2], ['D5', 2],
        ['E5', 2], ['G5', 2], ['C6', 2], ['Bb5', 1], ['G5', 1],
        ['F5', 6], [null, 2],
      ],
      drums: {
        kick: 'x.......x.......',
        hat: '....x.......x...',
      },
      mix: { lead: 0.13, bass: 0.2, arp: 0.05, kick: 0.22, hat: 0.03 },
    },

    // Krogen och krogspelen: en glad krogvisa i 6/8 (12 sextondelar per takt), G-dur
    tavern: {
      bpm: 138,
      bars: 8,
      meter: 12,
      chords: [
        ['G3', 'B3', 'D4'], ['G3', 'C4', 'E4'], ['G3', 'B3', 'D4'], ['F#3', 'A3', 'D4'],
        ['G3', 'B3', 'D4'], ['G3', 'C4', 'E4'], ['F#3', 'A3', 'D4'], ['G3', 'B3', 'D4'],
      ],
      arp: [0, 1, 2],
      arpRate: 2,
      bass: [
        ['G2', 3], ['D2', 3], ['C2', 3], ['G2', 3], ['G2', 3], ['D2', 3], ['D2', 3], ['A2', 3],
        ['G2', 3], ['D2', 3], ['C2', 3], ['G2', 3], ['D2', 3], ['A2', 3], ['G2', 3], ['D2', 3],
      ],
      lead: [
        ['G4', 1], ['B4', 1], ['D5', 1], ['G5', 2], ['D5', 1],
        ['E5', 1], ['G5', 1], ['E5', 1], ['C5', 2], ['E5', 1],
        ['D5', 1], ['B4', 1], ['G4', 1], ['B4', 1], ['D5', 1], ['G5', 1],
        ['F#5', 2], ['E5', 1], ['D5', 3],
        ['G5', 1], ['A5', 1], ['B5', 1], ['D6', 2], ['B5', 1],
        ['C6', 1], ['B5', 1], ['A5', 1], ['G5', 2], ['E5', 1],
        ['D5', 1], ['E5', 1], ['F#5', 1], ['A5', 2], ['F#5', 1],
        ['G5', 3], ['D5', 1], ['B4', 1], ['G4', 1],
      ],
      drums: {
        kick: 'x...........',
        snare: '......x.....',
        hat: '..x.x...x.x.',
      },
      mix: { lead: 0.15, bass: 0.2, arp: 0.05, kick: 0.3, hat: 0.035, snare: 0.06 },
    },

    // Dungeonerna (utforskningen): dovt och glest i a-moll, liggande bas och mjuk triangelmelodi
    dungeon: {
      bpm: 84,
      bars: 8,
      chords: [
        ['A3', 'C4', 'E4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['E3', 'G#3', 'B3'],
        ['A3', 'C4', 'E4'], ['D4', 'F4', 'A4'], ['D4', 'F4', 'Bb4'], ['E3', 'G#3', 'B3'],
      ],
      bassRoots: ['A1', 'A1', 'F1', 'E1', 'A1', 'D2', 'Bb1', 'E1'],
      bassStyle: 'pedal',
      arp: [0, 2, 1, 2],
      arpRate: 2,
      leadWave: 'triangle',
      lead: [
        ['E5', 4], [null, 2], ['D5', 1], ['C5', 1],
        ['B4', 2], ['C5', 2], ['A4', 4],
        [null, 2], ['A4', 1], ['C5', 1], ['F5', 3], ['E5', 1],
        ['E5', 4], ['D5', 2], ['B4', 2],
        ['C5', 4], [null, 2], ['E5', 1], ['A5', 1],
        ['A5', 3], ['G5', 1], ['F5', 2], ['D5', 2],
        ['F5', 2], ['D5', 2], ['Bb4', 4],
        ['G#4', 6], [null, 2],
      ],
      drums: {
        kick: 'x...............',
        tom: '..........x.....',
      },
      mix: { lead: 0.2, bass: 0.2, arp: 0.035, kick: 0.24, tom: 0.1 },
    },

    // Storystrid: heroisk och drivande, e-moll med galopperande bas
    battle: {
      bpm: 148,
      bars: 8,
      chords: [
        ['E4', 'G4', 'B4'], ['E4', 'G4', 'C5'], ['D4', 'F#4', 'A4'], ['E4', 'G4', 'B4'],
        ['E4', 'G4', 'B4'], ['E4', 'G4', 'C5'], ['D4', 'F#4', 'A4'], ['D#4', 'F#4', 'B4'],
      ],
      bassRoots: ['E2', 'C2', 'D2', 'E2', 'E2', 'C2', 'D2', 'B1'],
      bassStyle: 'gallop',
      lead: [
        ['E5', 2], ['B4', 1], ['E5', 1], ['G5', 2], ['F#5', 1], ['G5', 1],
        ['E5', 2], ['D5', 1], ['C5', 1], ['D5', 2], ['E5', 2],
        ['F#5', 2], ['A5', 2], ['G5', 1], ['F#5', 1], ['D5', 2],
        ['E5', 6], [null, 2],
        ['G5', 2], ['A5', 1], ['B5', 1], ['B5', 2], ['A5', 1], ['G5', 1],
        ['C6', 2], ['B5', 1], ['A5', 1], ['G5', 2], ['E5', 2],
        ['F#5', 2], ['G5', 1], ['A5', 1], ['D6', 2], ['C6', 1], ['A5', 1],
        ['B5', 4], ['D#5', 2], ['F#5', 2],
      ],
      drums: {
        kick: 'x.....x.x.......',
        hat: 'x.x.x.x.x.x.x.x.',
        snare: '....x.......x...',
      },
      fill: {
        kick: 'x.....x.x.x.....',
        hat: 'x.x.x.x.x.x.....',
        snare: '....x.......x.xx',
      },
      mix: { lead: 0.15, bass: 0.2, arp: 0.045, kick: 0.36, hat: 0.035, snare: 0.09 },
    },

    // Bakhåll och sidouppdrag: snabbt och nervigt, a-moll, kort och tätt
    ambush: {
      bpm: 168,
      bars: 8,
      chords: [
        ['A3', 'C4', 'E4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['E3', 'G#3', 'B3'],
        ['A3', 'C4', 'E4'], ['D4', 'F4', 'A4'], ['F3', 'A3', 'C4'], ['E3', 'G#3', 'B3'],
      ],
      bassRoots: ['A2', 'A2', 'F2', 'E2', 'A2', 'D2', 'F2', 'E2'],
      bassStyle: 'drive',
      arp: [0, 2, 1, 2],
      lead: [
        ['A4', 1], ['C5', 1], ['E5', 1], ['A4', 1], ['D#5', 1], ['E5', 1], [null, 2],
        ['A4', 1], ['C5', 1], ['E5', 1], ['A5', 1], ['G#5', 1], ['E5', 1], [null, 2],
        ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['F5', 1], ['A5', 1],
        ['G#5', 2], ['E5', 1], ['B4', 1], ['G#4', 2], [null, 2],
        ['C6', 1], ['B5', 1], ['A5', 1], ['E5', 1], ['C6', 1], ['B5', 1], ['A5', 1], ['E5', 1],
        ['D6', 1], ['C6', 1], ['A5', 1], ['F5', 1], ['D6', 1], ['C6', 1], ['A5', 1], ['F5', 1],
        ['F5', 2], ['E5', 1], ['D5', 1], ['E5', 2], ['F5', 1], ['G#5', 1],
        ['B5', 2], ['G#5', 2], ['E5', 2], [null, 2],
      ],
      drums: {
        kick: 'x...x...x...x...',
        hat: 'xxxxxxxxxxxxxxxx',
        snare: '....x.......x..x',
      },
      mix: { lead: 0.13, bass: 0.18, arp: 0.05, kick: 0.32, hat: 0.025, snare: 0.08 },
    },

    // Strid i en dungeon: mörk d-moll med frygisk ton, glesare arpeggio och pukor
    dungeonBattle: {
      bpm: 132,
      bars: 8,
      chords: [
        ['D4', 'F4', 'A4'], ['D4', 'F4', 'Bb4'], ['D4', 'F4', 'A4'], ['C#4', 'E4', 'A4'],
        ['D4', 'F4', 'A4'], ['D4', 'G4', 'Bb4'], ['Eb4', 'G4', 'Bb4'], ['C#4', 'E4', 'A4'],
      ],
      bassRoots: ['D2', 'Bb1', 'D2', 'A1', 'D2', 'G1', 'Eb2', 'A1'],
      arpRate: 2,
      lead: [
        ['D5', 3], ['F5', 1], ['E5', 2], ['D5', 2],
        ['A4', 4], ['Bb4', 2], ['A4', 2],
        ['D5', 3], ['F5', 1], ['A5', 2], ['G5', 1], ['F5', 1],
        ['E5', 4], ['C#5', 2], ['E5', 2],
        ['F5', 2], ['E5', 1], ['D5', 1], ['A5', 2], ['G5', 1], ['F5', 1],
        ['G5', 3], ['Bb5', 1], ['A5', 2], ['G5', 2],
        ['G5', 2], ['F5', 2], ['Eb5', 2], ['D5', 2],
        ['C#5', 4], ['E5', 2], ['A4', 2],
      ],
      drums: {
        kick: 'x.......x.x.....',
        hat: '..x...x...x...x.',
        snare: '....x.......x...',
        tom: '..............x.',
      },
      fill: {
        kick: 'x.......x.x.....',
        snare: '....x...........',
        tom: '........x.x.x.xx',
      },
      mix: { lead: 0.14, bass: 0.24, arp: 0.05, kick: 0.38, hat: 0.03, snare: 0.08, tom: 0.22 },
    },

    // Boss: högst tempo, c-moll, galopp och täta trummor
    boss: {
      bpm: 172,
      bars: 8,
      chords: [
        ['C4', 'Eb4', 'G4'], ['C4', 'Eb4', 'Ab4'], ['D4', 'F4', 'Bb4'], ['C4', 'Eb4', 'G4'],
        ['C4', 'Eb4', 'G4'], ['C4', 'Eb4', 'Ab4'], ['C4', 'F4', 'Ab4'], ['B3', 'D4', 'G4'],
      ],
      bassRoots: ['C2', 'Ab1', 'Bb1', 'C2', 'C2', 'Ab1', 'F1', 'G1'],
      bassStyle: 'gallop',
      leadWave: 'pulse50',
      lead: [
        ['C5', 1], ['C5', 1], ['G5', 2], ['Eb5', 1], ['F5', 1], ['G5', 2],
        ['Ab5', 2], ['G5', 1], ['F5', 1], ['Eb5', 2], ['C5', 2],
        ['D5', 1], ['F5', 1], ['Bb5', 2], ['Ab5', 1], ['G5', 1], ['F5', 2],
        ['G5', 6], [null, 2],
        ['C6', 2], ['B5', 1], ['C6', 1], ['G5', 2], ['Eb5', 2],
        ['Ab5', 2], ['C6', 2], ['Eb6', 2], ['C6', 2],
        ['F5', 2], ['Ab5', 1], ['C6', 1], ['Ab5', 2], ['F5', 2],
        ['G5', 2], ['B5', 2], ['D6', 2], ['B5', 1], ['G5', 1],
      ],
      drums: {
        kick: 'x.x...x.x.x...x.',
        hat: 'x.x.x.x.x.x.x.x.',
        snare: '....x.......x...',
      },
      fill: {
        kick: 'x.x...x.x.x.....',
        hat: 'x.x.x.x.x.......',
        snare: '....x.......xxxx',
        tom: '........x.x.....',
      },
      mix: { lead: 0.12, bass: 0.22, arp: 0.045, kick: 0.38, hat: 0.035, snare: 0.1, tom: 0.2 },
    },

    // Segerjingel: en kort fanfar i C-dur
    victory: {
      bpm: 140,
      bars: 2,
      loop: false,
      chords: [['E4', 'G4', 'C5'], ['E4', 'G4', 'C5']],
      bass: [['C3', 2], ['G2', 2], ['C3', 2], ['E3', 2], ['C3', 6], [null, 2]],
      lead: [['G4', 1], ['C5', 1], ['E5', 1], ['G5', 2], ['E5', 1], ['G5', 2], ['C6', 6], [null, 2]],
      drums: [
        { kick: 'x.......x.......', snare: '......x.....x.x.' },
        { kick: 'x...............', crash: 'x...............' },
      ],
      mix: { lead: 0.17, bass: 0.22, arp: 0.045, kick: 0.35, snare: 0.09, crash: 0.07 },
    },

    // Nederlagsjingel: långsamt fallande i a-moll
    defeat: {
      bpm: 80,
      bars: 2,
      loop: false,
      chords: null,
      bass: [['A2', 4], ['F2', 4], ['E2', 2], ['A1', 6]],
      lead: [['E5', 2], ['D5', 2], ['C5', 2], ['B4', 2], ['A4', 6], [null, 2]],
      leadWave: 'triangle',
      drums: [{}, { kick: 'x...............' }],
      mix: { lead: 0.2, bass: 0.22, kick: 0.3 },
    },
  };

  const BASS_STYLES = {
    // grundton och oktav i 8-delar (huvudtemat)
    octave: [[0, 0, 2], [2, 12, 2], [4, 0, 2], [6, 12, 2], [8, 0, 2], [10, 12, 2], [12, 0, 2], [14, 12, 2]],
    // 8-del och två 16-delar per slag
    gallop: [0, 4, 8, 12].flatMap((b) => [[b, 0, 2], [b + 2, 0, 1], [b + 3, 12, 1]]),
    // grundtonen i jämna 8-delar
    drive: [0, 2, 4, 6, 8, 10, 12, 14].map((s) => [s, 0, 2]),
    // gående i fjärdedelar: grundton, kvint, oktav, kvint
    walk: [[0, 0, 4], [4, 7, 4], [8, 12, 4], [12, 7, 4]],
    // grundtonen ligger hela takten
    pedal: [[0, 0, 16]],
  };

  function compileTrack(def) {
    const stepsPerBar = def.meter || 16;
    if (!def.bass && stepsPerBar !== 16) throw new Error('bassRoots kräver 4/4; skriv basen som en lista');
    const length = def.bars * stepsPerBar;
    const steps = Array.from({ length }, () => []);
    const push = (step, ev) => { if (step < length) steps[step].push(ev); };
    const line = (list, voice) => {
      let pos = 0;
      for (const [note, len8] of list) {
        const len = len8 * 2;
        if (note) push(pos, { voice, freq: hz(note), len });
        pos += len;
      }
      return pos;
    };

    const leadLen = line(def.lead, 'lead');
    if (def.loop !== false && leadLen !== length) throw new Error(`Musikspåret har ${leadLen} steg i melodin, ska vara ${length}`);
    for (const pat of [def.drums, def.fill].flat().filter(Boolean).flatMap(Object.values)) {
      if (pat.length !== stepsPerBar) throw new Error(`Trummönstret "${pat}" ska ha ${stepsPerBar} steg`);
    }

    // Bas: en egen lista, eller grundtonerna spelade enligt bassStyle
    if (def.bass) line(def.bass, 'bass');
    else {
      const style = BASS_STYLES[def.bassStyle || 'octave'];
      def.bassRoots.forEach((root, bar) => {
        const base = noteToMidi(root);
        for (const [s, up, len] of style) push(bar * stepsPerBar + s, { voice: 'bass', freq: midiToFreq(base + up), len });
      });
    }

    // Arpeggio över ackordtonerna (standard 0-1-2-1) i 16-delar, eller 8-delar med arpRate 2
    const pattern = def.arp || [0, 1, 2, 1];
    const rate = def.arpRate || 1;
    (def.chords || []).forEach((chord, bar) => {
      for (let i = 0; i < stepsPerBar; i += rate) {
        push(bar * stepsPerBar + i, { voice: 'arp', freq: hz(chord[pattern[(i / rate) % pattern.length]]), len: rate });
      }
    });

    // Trummor
    for (let bar = 0; bar < def.bars; bar++) {
      const kit = Array.isArray(def.drums) ? def.drums[bar] || {} : bar === def.bars - 1 && def.fill ? def.fill : def.drums;
      for (const [voice, pat] of Object.entries(kit)) {
        [...pat].forEach((c, i) => { if (c === 'x') push(bar * stepsPerBar + i, { voice, len: 1 }); });
      }
    }

    return { length, steps, stepDur: 60 / def.bpm / 4, mix: def.mix, loop: def.loop !== false, leadWave: def.leadWave || 'pulse25' };
  }
  // Kontroll vid uppstart: ett spår med fel längd syns direkt
  for (const [name, def] of Object.entries(TRACKS)) {
    try { compileTrack(def); } catch (e) { throw new Error(`Musikspår ${name}: ${e.message}`); }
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
      this.jingleTimer = null;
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

    /* ----- Musik -----
     * Varje spår spelas genom en egen gain-nod, så att byten tonar: det gamla spåret
     * tonar ut medan det nya tonar in. En jingel (loop: false) spelas en gång och
     * får spela klart: byts skärmen under tiden blir det nya spåret then, och det
     * tonar in när jingeln är slut.
     */
    playMusic(name) {
      if (!TRACKS[name]) throw new Error(`Okänt musikspår: ${name}`);
      this.wantedTrack = name;
      if (!this.ctx) return; // startar vid unlock()
      if (this.playing?.name === name) return;
      if (this.playing && !this.playing.loop) { this.playing.then = name; return; } // efter jingeln
      this._stopSequencer();
      if (this.settings.bgmEnabled && !this.settings.muted) this._startSequencer(name);
    }

    /**
     * Spela en jingel (seger eller nederlag) och sedan spåret then. Returnerar false om
     * musiken är av eller ljudet inte är upplåst, så att anroparen kan spela en effekt i stället.
     */
    playJingle(name, then = null) {
      if (!TRACKS[name] || TRACKS[name].loop !== false) throw new Error(`Okänd jingel: ${name}`);
      if (!this.ctx || !this.settings.bgmEnabled || this.settings.muted || this.settings.bgmVolume === 0) return false;
      this.wantedTrack = then;
      this._stopSequencer(0.15);
      this._startSequencer(name, { then, fadeIn: 0.01 });
      return true;
    }

    stopMusic() {
      this.wantedTrack = null;
      this._stopSequencer();
    }

    _startSequencer(name, { then = null, fadeIn = 0.25 } = {}) {
      const out = this.ctx.createGain();
      const now = this.ctx.currentTime;
      out.gain.setValueAtTime(0.0001, now);
      out.gain.linearRampToValueAtTime(1, now + fadeIn);
      out.connect(this.bgmBus);
      this.playing = { name, then, out, ...compileTrack(TRACKS[name]), step: 0, nextTime: now + 0.1 };
      clearInterval(this.timer);
      this.timer = setInterval(() => this._schedule(), 25);
    }

    /** Stoppa spåret som spelas och tona ut det som redan är schemalagt. */
    _stopSequencer(fade = 0.4) {
      clearInterval(this.timer);
      clearTimeout(this.jingleTimer);
      this.timer = null;
      const p = this.playing;
      this.playing = null;
      if (!p?.out) return;
      const now = this.ctx.currentTime;
      p.out.gain.cancelScheduledValues(now);
      p.out.gain.setValueAtTime(p.out.gain.value, now);
      p.out.gain.linearRampToValueAtTime(0.0001, now + fade);
      setTimeout(() => p.out.disconnect(), (fade + 0.3) * 1000);
    }

    _schedule() {
      const p = this.playing;
      if (!p || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      // Hoppa fram om fliken legat i bakgrunden – undvik att spela upp en hög av gamla noter
      if (p.nextTime < now - 0.05) p.nextTime = now + 0.05;

      while (p.nextTime < now + 0.12) {
        if (p.step >= p.length) { this._endJingle(p, now); return; }
        for (const ev of p.steps[p.step]) this._playEvent(ev, p.nextTime, p.stepDur, p.mix, p);
        p.nextTime += p.stepDur;
        p.step += 1;
        if (p.loop) p.step %= p.length;
      }
    }

    /** Jingeln är slut: låt sista tonen klinga ut och börja sedan spåret i then. */
    _endJingle(p, now) {
      clearInterval(this.timer);
      this.timer = null;
      const wait = Math.max(0, p.nextTime - now) + 0.8;
      this.jingleTimer = setTimeout(() => {
        if (this.playing !== p) return;
        this._stopSequencer(0.2);
        const next = p.then && this.wantedTrack === p.then && TRACKS[p.then] ? p.then : null;
        if (next && this.settings.bgmEnabled && !this.settings.muted) this._startSequencer(next, { fadeIn: 2 });
      }, wait * 1000);
    }

    _playEvent(ev, start, stepDur, mix, p) {
      const bus = p.out;
      const dur = ev.len * stepDur;
      switch (ev.voice) {
        case 'lead':
          this._tone(bus, { wave: p.leadWave, freq: ev.freq, start, dur: dur * 0.92, vol: mix.lead, release: 0.06 });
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
        case 'tom':
          this._tone(bus, { wave: 'triangle', freq: 210, freqEnd: 90, start, dur: 0.2, vol: mix.tom });
          break;
        case 'crash':
          this._noise(bus, { start, dur: 0.9, vol: mix.crash, cutoff: 5000, cutoffEnd: 2500 });
          break;
      }
    }
  }

  const audio = new AudioEngine();

  FOE.audio = audio;
})(window.FOE = window.FOE || {});
