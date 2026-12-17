/**
 * storage.js – Beständig lagring i localStorage.
 *
 * - Inställningar (foe.settings) med typkontroll.
 * - Spelstatus i tre sparplatser (foe.save.slot1–3), auto-save efter varje
 *   händelse, med en reservkopia per plats (foe.save.slotN.backup) av
 *   föregående sparning. foe.save.active minns platsen som spelades senast.
 *   En gammal enkel sparfil (foe.save.auto) flyttas till plats 1 vid start.
 * - Export till nedladdningsbar .json och import med validering.
 *   Båda fungerar från file:// (Blob-länk respektive FileReader, ingen fetch).
 */
(function (FOE) {
  'use strict';

  const PREFIX = 'foe.';
  const SETTINGS_KEY = 'settings';
  const SLOT_COUNT = 4;
  const ACTIVE_KEY = 'save.active';
  const LEGACY_SAVE_KEY = 'save.auto';
  const LEGACY_BACKUP_KEY = 'save.backup';
  const slotKey = (n) => `save.slot${n}`;
  const backupKey = (n) => `save.slot${n}.backup`;
  const validSlot = (n) => Number.isInteger(n) && n >= 1 && n <= SLOT_COUNT;
  const SLOTS = Array.from({ length: SLOT_COUNT }, (_, i) => i + 1);
  const SETTINGS_VERSION = 3;
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

  const DEFAULT_SETTINGS = Object.freeze({
    version: SETTINGS_VERSION,
    language: null,            // null = standardspråket (engelska)
    sfxEnabled: true,
    sfxVolume: 35,             // 0–100 (70 före version 3)
    bgmEnabled: true,
    bgmVolume: 20,             // 0–100 (45 före version 3)
    musicMode: 'varied',       // 'varied' (egna spår i striderna) | 'theme' (bara huvudtemat)
    voiceEnabled: true,        // röst-bleeps i dialoger
    diceSoundEnabled: true,    // tärningsljud
    muted: false,              // snabb-mute i toppfältet
    animationSpeed: 'normal',  // 'normal' | 'fast' | 'skip'
    highContrast: false,
    colorblindPatterns: false,
    reduceMotion: 'system',    // 'system' | 'on' | 'off'
    tips: true,                // spelledarens tips i striden (onboarding)
    tipsSeen: Object.freeze([]), // id:n för tips som redan visats; byts alltid ut, ändras aldrig på plats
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

  function remove(key) {
    if (canStore) localStorage.removeItem(PREFIX + key);
  }

  /* ---------- Inställningar ---------- */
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

    ['sfxEnabled', 'bgmEnabled', 'voiceEnabled', 'diceSoundEnabled', 'muted', 'highContrast', 'colorblindPatterns', 'tips'].forEach(bool);
    if (Array.isArray(input.tipsSeen)) {
      out.tipsSeen = [...new Set(input.tipsSeen.filter((id) => typeof id === 'string' && id.length <= 32))].slice(0, 64);
    }
    ['sfxVolume', 'bgmVolume'].forEach(vol);
    // Version 3 sänkte standardvolymen: den som har kvar de gamla standardvärdena får de nya
    if (!(input.version >= 3)) {
      if (out.sfxVolume === 70) out.sfxVolume = DEFAULT_SETTINGS.sfxVolume;
      if (out.bgmVolume === 45) out.bgmVolume = DEFAULT_SETTINGS.bgmVolume;
    }
    oneOf('animationSpeed', ['normal', 'fast', 'skip']);
    oneOf('musicMode', ['varied', 'theme']);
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

  /* ---------- Spelstatus ---------- */
  /** Packa spelstatus i ett sparkuvert med format och version. */
  function wrap(game) {
    return { format: FOE.game.SAVE_FORMAT, version: FOE.game.SAVE_VERSION, savedAt: new Date().toISOString(), game };
  }

  /**
   * Packa upp och validera ett sparkuvert.
   * Returnerar { ok: true, game } eller { ok: false, reason } där reason är en i18n-nyckel under save.errors.
   */
  function unwrap(envelope) {
    if (!envelope || typeof envelope !== 'object' || envelope.format !== FOE.game.SAVE_FORMAT) return { ok: false, reason: 'notASave' };
    if (!Number.isInteger(envelope.version) || envelope.version > FOE.game.SAVE_VERSION) return { ok: false, reason: 'tooNew' };
    const game = FOE.game.migrate(envelope.game);
    const result = FOE.game.validateGame(game);
    if (!result.ok) {
      console.warn('[storage] Ogiltig sparfil:', result.errors);
      return { ok: false, reason: 'invalid' };
    }
    return { ok: true, game, savedAt: envelope.savedAt, chronicle: envelope.chronicle ?? null };
  }

  /* ---------- Sparplatser ---------- */
  /** Flytta en gammal enkel sparfil (före sparplatserna) till plats 1. */
  function migrateLegacySave() {
    if (!canStore) return;
    try {
      const old = localStorage.getItem(PREFIX + LEGACY_SAVE_KEY);
      if (old == null) return;
      if (localStorage.getItem(PREFIX + slotKey(1)) == null) {
        localStorage.setItem(PREFIX + slotKey(1), old);
        const oldBackup = localStorage.getItem(PREFIX + LEGACY_BACKUP_KEY);
        if (oldBackup != null) localStorage.setItem(PREFIX + backupKey(1), oldBackup);
        writeJSON(ACTIVE_KEY, 1);
      }
      remove(LEGACY_SAVE_KEY);
      remove(LEGACY_BACKUP_KEY);
    } catch (err) {
      console.warn('[storage] Kunde inte flytta den gamla sparfilen', err);
    }
  }
  migrateLegacySave();

  /** Finns ett sparat äventyr på platsen (eller på någon plats om slot saknas)? */
  function hasSave(slot) {
    if (slot == null) return SLOTS.some((n) => readJSON(slotKey(n)) != null);
    return validSlot(slot) && readJSON(slotKey(slot)) != null;
  }

  /** Läs en sparplats. Faller tillbaka på reservkopian om den senaste är trasig. */
  function loadGame(slot) {
    if (!validSlot(slot)) return { ok: false, reason: 'noSave' };
    for (const key of [slotKey(slot), backupKey(slot)]) {
      const env = readJSON(key);
      if (!env) continue;
      const r = unwrap(env);
      if (r.ok) return { ...r, slot };
    }
    return { ok: false, reason: hasSave(slot) ? 'invalid' : 'noSave', slot };
  }

  function saveGame(game, slot) {
    if (!canStore || !validSlot(slot)) return false;
    game.updatedAt = new Date().toISOString();
    const previous = localStorage.getItem(PREFIX + slotKey(slot));
    if (previous) {
      try { localStorage.setItem(PREFIX + backupKey(slot), previous); } catch { /* full lagring – hoppa över reservkopian */ }
    }
    const ok = writeJSON(slotKey(slot), wrap(game));
    if (ok) writeJSON(ACTIVE_KEY, slot);
    return ok;
  }

  function deleteSave(slot) {
    if (!validSlot(slot)) return;
    remove(slotKey(slot));
    remove(backupKey(slot));
    if (readJSON(ACTIVE_KEY) === slot) remove(ACTIVE_KEY);
  }

  /** Tidpunkt för senaste sparningen på platsen (ISO-sträng) eller null. */
  function lastSavedAt(slot) {
    return validSlot(slot) ? readJSON(slotKey(slot))?.savedAt ?? null : null;
  }

  /**
   * Alla sparplatser: { slot, empty } för tomma, annars { slot, ok, game,
   * savedAt } (ok: false = trasig sparfil som bara kan raderas).
   */
  function listSlots() {
    return SLOTS.map((slot) => {
      if (!hasSave(slot)) return { slot, empty: true };
      const r = loadGame(slot);
      return r.ok ? { slot, empty: false, ok: true, game: r.game, savedAt: r.savedAt } : { slot, empty: false, ok: false };
    });
  }

  /** Platsen som spelades senast (eller den senast sparade), null om allt är tomt. */
  function getActiveSlot() {
    const active = readJSON(ACTIVE_KEY);
    if (validSlot(active) && hasSave(active)) return active;
    const saved = SLOTS.filter((n) => hasSave(n)).map((n) => ({ n, at: lastSavedAt(n) || '' }));
    saved.sort((a, b) => (a.at < b.at ? 1 : -1));
    return saved[0]?.n ?? null;
  }

  function setActiveSlot(slot) {
    if (validSlot(slot)) writeJSON(ACTIVE_KEY, slot);
  }

  /** Första tomma platsen, null om alla är upptagna. */
  function firstFreeSlot() {
    return SLOTS.find((n) => !hasSave(n)) ?? null;
  }

  /* ---------- Export / import (.json) ---------- */
  function exportFileName(game) {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `fates-of-eldoria-${game.mode}-dag${game.day}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
  }

  /** Ladda ned spelstatus som .json. Fungerar även från file://. */
  function exportGame(game) {
    // bestiariet och Ödets krönika följer med exporten (de gäller alla äventyr, js/chronicle.js)
    const env = { ...wrap(game), ...(FOE.chronicle ? { chronicle: FOE.chronicle.exportData() } : {}) };
    const blob = new Blob([JSON.stringify(env, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName(game);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return a.download;
  }

  /** Läs och validera en vald .json-fil. Löser upp till samma format som unwrap(). */
  function importGameFile(file) {
    return new Promise((resolve) => {
      if (!file) return resolve({ ok: false, reason: 'noFile' });
      if (file.size > MAX_IMPORT_BYTES) return resolve({ ok: false, reason: 'tooLarge' });
      const reader = new FileReader();
      reader.onerror = () => resolve({ ok: false, reason: 'unreadable' });
      reader.onload = () => {
        let data;
        try {
          data = JSON.parse(String(reader.result));
        } catch {
          return resolve({ ok: false, reason: 'notJson' });
        }
        resolve(unwrap(data));
      };
      reader.readAsText(file);
    });
  }

  FOE.storage = {
    SETTINGS_VERSION, DEFAULT_SETTINGS, canStore, readJSON, writeJSON, sanitizeSettings, loadSettings, saveSettings,
    SLOT_COUNT, hasSave, loadGame, saveGame, deleteSave, lastSavedAt, listSlots, getActiveSlot, setActiveSlot, firstFreeSlot,
    exportGame, importGameFile, unwrap,
  };
})(window.FOE = window.FOE || {});
