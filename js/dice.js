/**
 * dice.js – Tärningslogik och D20-animation.
 *
 * Används av titelskärmen nu, och av världskartan (resetärning) samt
 * stridsmotorn (Ödets Tärning) i senare steg.
 */
(function (FOE) {
  'use strict';

  /**
   * Bestämda slag (utvecklarverktyget foe.roll): nästa synliga d20 visar de här
   * värdena i tur och ordning. Gäller anfall och flykt vid bordet, Ödets Tärning i
   * Tactical, resan och händelserna, inte initiativet eller dolda slumptal.
   */
  const forced = [];
  const takeForced = () => (forced.length ? forced.shift() : null);

  /** Kryptografiskt jämnt fördelat heltal 1..sides (faller tillbaka på Math.random). */
  function rollDie(sides = 20) {
    if (sides === 20 && forced.length) return forced.shift();
    if (globalThis.crypto?.getRandomValues) {
      const limit = Math.floor(0x100000000 / sides) * sides; // undvik modulo-bias
      const buf = new Uint32Array(1);
      do crypto.getRandomValues(buf); while (buf[0] >= limit);
      return (buf[0] % sides) + 1;
    }
    return 1 + Math.floor(Math.random() * sides);
  }

  /** Resetabellen från sektion 4.2. */
  const TRAVEL_TABLE = [
    { min: 1, max: 4, key: 'ambush' },
    { min: 5, max: 10, key: 'event' },
    { min: 11, max: 16, key: 'calm' },
    { min: 17, max: 20, key: 'lucky' },
  ];

  function travelOutcome(value) {
    return TRAVEL_TABLE.find((row) => value >= row.min && value <= row.max).key;
  }

  /**
   * Animera ett D20-kast i ett .d20-element.
   * @returns {Promise<number>} det slutgiltiga värdet
   */
  function animateD20(dieEl, valueEl, finalValue, { durationMs = 900, reducedMotion = false, onTick } = {}) {
    return new Promise((resolve) => {
      const land = () => {
        valueEl.textContent = String(finalValue);
        dieEl.dataset.state = finalValue === 20 ? 'crit' : finalValue === 1 ? 'fumble' : 'landed';
        // en naturlig 20:a får ett gyllene sken runt tärningen (main.css), även om
        // skärmen sedan sätter ett eget läge (bordets kritiska område, Ödets Tärning)
        dieEl.toggleAttribute('data-nat20', finalValue === 20);
        resolve(finalValue);
      };

      if (reducedMotion || durationMs <= 0) {
        land();
        return;
      }

      dieEl.dataset.state = 'rolling';
      dieEl.removeAttribute('data-nat20');
      const start = performance.now();
      let last = 0;
      const tick = (now) => {
        const elapsed = now - start;
        if (elapsed >= durationMs) {
          land();
          return;
        }
        // Bromsa in: intervallet mellan sifferbyten växer mot slutet
        const interval = 40 + 160 * (elapsed / durationMs) ** 2;
        if (now - last >= interval) {
          last = now;
          valueEl.textContent = String(1 + Math.floor(Math.random() * 20));
          onTick?.();
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  FOE.dice = { rollDie, TRAVEL_TABLE, travelOutcome, animateD20, forced, takeForced };
})(window.FOE = window.FOE || {});
