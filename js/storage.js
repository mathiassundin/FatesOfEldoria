/**
 * storage.js – Beständig lagring i localStorage.
 *
 * Steg 1: inställningar. Senare steg bygger ut med auto-save av spelstatus
 * samt export/import av .json-filer med validering.
 */
(function (FOE) {
  'use strict';

  const PREFIX = 'foe.';
  const SETTINGS_KEY = 'settings';
  const SETTINGS_VERSION = 1;

  const DEFAULT_SETTINGS = Object.freeze({
    version: SETTINGS_VERSION,
    language: null,            // null = automatisk detektering
    sfxEnabled: true,
    sfxVolume: 70,             // 0–100
    bgmEnabled: true,
    bgmVolume: 45,             // 0–100
    muted: false,              // snabb-mute i toppfältet
    animationSpeed: 'normal',  // 'normal' | 'fast' | 'skip'
    highContrast: false,
    colorblindPatterns: false,
    reduceMotion: 'system',    // 'system' | 'on' | 'off'
  });

  function storageAvailable() {
    try {
      const probe = `${PREFIX}__probe`;
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  const canStore = storageAvailable();

  function readJSON(key, fallback = null) {
    if (!canStore) return fallback;
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    if (!canStore) return false;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('[storage] Kunde inte spara', key, err);
      return false;
    }
  }

  /** Säkerställ att varje värde har rätt typ/intervall; okända nycklar kastas. */
  function sanitizeSettings(input) {
    const out = { ...DEFAULT_SETTINGS };
    if (!input || typeof input !== 'object') return out;

    const bool = (k) => { if (typeof input[k] === 'boolean') out[k] = input[k]; };
    const vol = (k) => {
      const n = Number(input[k]);
      if (Number.isFinite(n)) out[k] = Math.min(100, Math.max(0, Math.round(n)));
    };
    const oneOf = (k, allowed) => { if (allowed.includes(input[k])) out[k] = input[k]; };

    ['sfxEnabled', 'bgmEnabled', 'muted', 'highContrast', 'colorblindPatterns'].forEach(bool);
    ['sfxVolume', 'bgmVolume'].forEach(vol);
    oneOf('animationSpeed', ['normal', 'fast', 'skip']);
    oneOf('reduceMotion', ['system', 'on', 'off']);
    oneOf('language', ['sv', 'en', null]);
    return out;
  }

  function loadSettings() {
    return sanitizeSettings(readJSON(SETTINGS_KEY));
  }

  function saveSettings(settings) {
    return writeJSON(SETTINGS_KEY, sanitizeSettings(settings));
  }

  FOE.storage = { SETTINGS_VERSION, DEFAULT_SETTINGS, readJSON, writeJSON, sanitizeSettings, loadSettings, saveSettings };
})(window.FOE = window.FOE || {});
