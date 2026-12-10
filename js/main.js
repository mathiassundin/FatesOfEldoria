/**
 * main.js – Initiering, inställningar, titelskärm och PWA-registrering.
 *
 * Alla skript är vanliga <script>-filer (inga ES-moduler, ingen fetch) så att
 * spelet startar direkt genom att öppna index.html – ingen server eller
 * byggsteg behövs. Modulerna delar namnrymden window.FOE.
 */
(function (FOE) {
'use strict';

const { t, tRaw, setLanguage, detectLanguage, getLanguage } = FOE.i18n;
const { loadSettings, saveSettings } = FOE.storage;
const { audio } = FOE;
const { TitleScene, GameMasterPortrait } = FOE.renderer;
const { rollDie, travelOutcome, animateD20 } = FOE.dice;

const APP_VERSION = '0.1.0';
const isHosted = location.protocol === 'http:' || location.protocol === 'https:';

const $ = (sel, root = document) => root.querySelector(sel);
const root = document.documentElement;
const systemReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  screen: 'title',
  settings: loadSettings(),
  rolling: false,
  speech: null, // funktion som returnerar spelledarens aktuella replik (översätts om vid språkbyte)
};

let scene;
let gm;

/* ---------- Skärmläsarmeddelanden ---------- */
function announce(message, { assertive = false } = {}) {
  const region = $(assertive ? '#live-assertive' : '#live-polite');
  region.textContent = '';
  // Kort fördröjning så att samma text läses upp igen om den upprepas
  setTimeout(() => { region.textContent = message; }, 60);
}

/* ---------- Inställningar ---------- */
function prefersReducedMotion() {
  const mode = state.settings.reduceMotion;
  return mode === 'on' || (mode === 'system' && systemReducedMotion.matches);
}

function applySettings() {
  const s = state.settings;
  root.dataset.contrast = s.highContrast ? 'high' : 'normal';
  root.dataset.patterns = s.colorblindPatterns ? 'on' : 'off';
  root.dataset.anim = s.animationSpeed;
  root.dataset.reduceMotion = s.reduceMotion === 'system' ? 'system' : String(s.reduceMotion === 'on');

  audio.applySettings(s);

  const mute = $('#btn-mute');
  mute.setAttribute('aria-pressed', String(s.muted));
  mute.setAttribute('aria-label', t(s.muted ? 'settings.unmuteAll' : 'settings.muteAll'));

  const reduced = prefersReducedMotion();
  scene?.setReducedMotion(reduced);
  if (gm) gm.reducedMotion = reduced;
}

function updateSetting(key, value) {
  state.settings[key] = value;
  saveSettings(state.settings);
  applySettings();
}

function fillSettingsForm(form) {
  const s = state.settings;
  for (const el of form.elements) {
    if (!el.name || !(el.name in s)) continue;
    if (el.type === 'checkbox') el.checked = s[el.name];
    else if (el.type === 'radio') el.checked = s[el.name] === el.value;
    else if (el.name === 'language') el.value = getLanguage();
    else el.value = s[el.name];
  }
  form.querySelectorAll('output[data-for]').forEach((out) => {
    out.textContent = `${s[out.dataset.for]}%`;
  });
}

function bindSettingsDialog() {
  const dialog = $('#settings-dialog');
  const form = $('#settings-form');

  form.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.name) return;
    switch (el.type) {
      case 'checkbox':
        updateSetting(el.name, el.checked);
        audio.play('toggle');
        break;
      case 'radio':
        updateSetting(el.name, el.value);
        audio.play('toggle');
        break;
      case 'range': {
        updateSetting(el.name, Number(el.value));
        const out = form.querySelector(`output[data-for="${el.name}"]`);
        if (out) out.textContent = `${el.value}%`;
        if (el.name === 'sfxVolume') audio.play('click');
        break;
      }
      default:
        if (el.name === 'language') {
          updateSetting('language', el.value);
          setLanguage(el.value);
          applySettings(); // översätt dynamiska etiketter
          renderSpeech();
        } else {
          updateSetting(el.name, el.value);
        }
    }
  });

  dialog.addEventListener('close', () => {
    audio.play('cancel');
    announce(t('settings.saved'));
  });

  return () => {
    fillSettingsForm(form);
    dialog.showModal();
    audio.play('confirm');
  };
}

/* ---------- Spelledaren ---------- */
function say(producer) {
  state.speech = producer;
  renderSpeech();
  gm?.talk(1200);
}

function renderSpeech() {
  if (state.speech) $('#gm-speech').textContent = state.speech();
}

function greet() {
  const lines = tRaw('gm.greetings');
  const index = Math.floor(Math.random() * (Array.isArray(lines) ? lines.length : 1));
  say(() => {
    const list = tRaw('gm.greetings');
    return Array.isArray(list) ? list[index] : String(list);
  });
}

function bindGmPanel() {
  const panel = $('#gm-panel');
  const toggle = $('#gm-toggle');
  const setCollapsed = (collapsed) => {
    panel.dataset.collapsed = String(collapsed);
    toggle.setAttribute('aria-expanded', String(!collapsed));
    requestAnimationFrame(layoutScene);
  };
  toggle.addEventListener('click', () => {
    setCollapsed(panel.dataset.collapsed !== 'true');
    audio.play('toggle');
  });
  // Låga skärmar (små mobiler, mobil i landskap): börja hopfällt så att menyn får plats
  if (window.matchMedia('(max-height: 640px)').matches) setCollapsed(true);
}

async function rollTravelDie() {
  if (state.rolling) return;
  state.rolling = true;
  const btn = $('#btn-roll');
  btn.setAttribute('aria-disabled', 'true');
  announce(t('dice.rolling'));

  const value = rollDie(20);
  const speed = state.settings.animationSpeed;
  const durationMs = speed === 'normal' ? 900 : speed === 'fast' ? 450 : 200;
  await animateD20($('#d20'), $('#d20-value'), value, {
    durationMs,
    reducedMotion: prefersReducedMotion(),
    onTick: () => audio.play('diceTick'),
  });

  audio.play('diceLand');
  const outcome = travelOutcome(value);
  const gmKey = value === 20 ? 'crit' : value === 1 ? 'fumble' : outcome;
  setTimeout(() => audio.play(value === 20 ? 'crit' : value === 1 ? 'fumble' : outcome === 'lucky' ? 'levelUp' : 'click'), 150);

  say(() => t(`dice.gm.${gmKey}`));
  announce(`${t('dice.result', { value, outcome: t(`dice.outcomes.${outcome}`) })} ${t(`dice.gm.${gmKey}`)}`);

  state.rolling = false;
  btn.removeAttribute('aria-disabled');
}

/* ---------- Titelskärm ---------- */
function layoutScene() {
  if (!scene) return;
  const canvasRect = scene.canvas.getBoundingClientRect();
  const overlayRect = $('.title-overlay').getBoundingClientRect();
  const panelRect = $('#gm-panel').getBoundingClientRect();
  const centerX = canvasRect.left + canvasRect.width / 2;
  const panelCoversCenter = panelRect.left < centerX + 60 && panelRect.right > centerX - 60;
  const top = overlayRect.bottom - canvasRect.top;
  const bottom = (panelCoversCenter ? panelRect.top : canvasRect.bottom) - canvasRect.top;
  scene.setGroundY(top + (bottom - top) * 0.7);
}

function bindMainMenu() {
  const menu = $('.main-menu');
  const openSettings = bindSettingsDialog();

  menu.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    switch (btn.dataset.action) {
      case 'new-game':
        audio.play('confirm');
        say(() => t('gm.notYetWritten'));
        announce(t('gm.notYetWritten'));
        break;
      case 'codex':
        audio.play('confirm');
        say(() => t('gm.codexSoon'));
        announce(t('gm.codexSoon'));
        break;
      case 'settings':
        openSettings();
        break;
    }
  });

  // Piltangenter (och W/S) flyttar fokus i menyn
  menu.addEventListener('keydown', (e) => {
    const buttons = [...menu.querySelectorAll('button')];
    const i = buttons.indexOf(document.activeElement);
    if (i < 0) return;
    const key = e.key.toLowerCase();
    let next = null;
    if (key === 'arrowdown' || key === 's') next = (i + 1) % buttons.length;
    if (key === 'arrowup' || key === 'w') next = (i - 1 + buttons.length) % buttons.length;
    if (key === 'home') next = 0;
    if (key === 'end') next = buttons.length - 1;
    if (next !== null) {
      e.preventDefault();
      buttons[next].focus();
      audio.play('click');
    }
  });

  $('#btn-settings').addEventListener('click', openSettings);
  $('#btn-mute').addEventListener('click', () => {
    updateSetting('muted', !state.settings.muted);
    if (!state.settings.muted) audio.play('confirm');
  });
  $('#btn-roll').addEventListener('click', rollTravelDie);
}

/* ---------- Ljud: lås upp vid första gesten ---------- */
function bindAudioUnlock() {
  const unlock = () => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
}

/* ---------- Livscykel ---------- */
function bindLifecycle() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      audio.suspend();
      scene?.stop();
    } else {
      audio.resume();
      if (state.screen === 'title') scene?.start();
    }
  });

  systemReducedMotion.addEventListener('change', applySettings);

  const ro = new ResizeObserver(() => layoutScene());
  ro.observe($('#main'));
  ro.observe($('.title-overlay'));
  ro.observe($('#gm-panel'));

  const updateOnline = () => {
    const el = $('#offline-status');
    el.dataset.i18n = navigator.onLine ? 'footer.online' : 'footer.offline';
    el.textContent = t(el.dataset.i18n);
  };
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);
  updateOnline();
}

/**
 * PWA (installation + offline-cache) fungerar bara när spelet ligger på en
 * webbadress. Öppnat direkt som fil är spelet redan helt lokalt/offline, och
 * då hoppar vi över manifest och service worker (webbläsaren tillåter dem inte
 * från file://).
 */
function enablePwa() {
  if (!isHosted) return;
  const link = document.createElement('link');
  link.rel = 'manifest';
  link.href = 'manifest.json';
  document.head.appendChild(link);
  registerServiceWorker();
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const firstInstall = !navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'activated' && firstInstall) announce(t('footer.offlineReady'));
      });
    });
  }).catch((err) => console.warn('[sw] Registrering misslyckades', err));
}

/* ---------- Start ---------- */
function boot() {
  document.body.dataset.screen = state.screen;
  $('#app-version').textContent = APP_VERSION;

  setLanguage(state.settings.language ?? detectLanguage());

  scene = new TitleScene($('#title-scene'), { reducedMotion: prefersReducedMotion() });
  gm = new GameMasterPortrait($('#gm-sprite'));
  gm.reducedMotion = prefersReducedMotion();
  gm.startIdle();

  applySettings();
  bindMainMenu();
  bindGmPanel();
  bindAudioUnlock();
  bindLifecycle();

  scene.start();
  layoutScene();
  greet();
  audio.playMusic('campfire'); // startar när ljudet låsts upp av en användargest
  enablePwa();
}

FOE.app = { APP_VERSION, announce, state };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})(window.FOE = window.FOE || {});
