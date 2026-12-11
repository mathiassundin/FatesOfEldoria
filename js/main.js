/**
 * main.js – Uppstart, skärmar, inställningar, sparfunktion och PWA-registrering.
 *
 * Alla skript är vanliga <script>-filer (inga ES-moduler, ingen fetch) så att
 * spelet startar direkt genom att öppna index.html – ingen server eller
 * byggsteg behövs. Modulerna delar namnrymden window.FOE.
 */
(function (FOE) {
'use strict';

const { t, tRaw, setLanguage, detectLanguage, getLanguage } = FOE.i18n;
const storage = FOE.storage;
const { audio } = FOE;
const { TitleScene, GameMasterPortrait, drawItemIcon } = FOE.renderer;
const { rollDie, travelOutcome, animateD20 } = FOE.dice;

const APP_VERSION = '0.3.5';
const isHosted = location.protocol === 'http:' || location.protocol === 'https:';

const $ = (sel, root = document) => root.querySelector(sel);
const root = document.documentElement;
const systemReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  screen: 'title',
  settings: storage.loadSettings(),
  game: null,          // gameState (js/game.js) eller null
  rolling: false,
  speech: null,        // funktion som returnerar spelledarens aktuella replik (översätts om vid språkbyte)
  partySpeech: null,
  playClock: performance.now(),
  returnToBattle: false, // truppskärmen öppnad från Battle Prep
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
  FOE.battleScreen?.render();
}

function updateSetting(key, value) {
  state.settings[key] = value;
  storage.saveSettings(state.settings);
  applySettings();
}

/** Byt språk och översätt allt dynamiskt innehåll. */
function changeLanguage(lang) {
  setLanguage(lang);
  applySettings();
  renderSpeech();
  renderMenu();
  renderSavePanel();
  if (state.screen === 'party') { FOE.partyScreen.render(); renderBattleButton(); }
  if (state.screen === 'battle') FOE.battleScreen.render();
}

/* ---------- Spelstatus och auto-save ---------- */
function persist() {
  if (!state.game) return false;
  const now = performance.now();
  state.game.playtimeSec += Math.floor((now - state.playClock) / 1000);
  state.playClock = now;
  return storage.saveGame(state.game);
}

function loadSavedGame() {
  const r = storage.loadGame();
  if (r.ok) state.game = r.game;
  else if (r.reason !== 'noSave') console.warn('[save] Kunde inte läsa sparfilen:', r.reason);
  return r;
}

/* ---------- Bekräftelsedialog ---------- */
function confirmDialog(message) {
  const dialog = $('#confirm-dialog');
  $('#confirm-message').textContent = message;
  dialog.returnValue = '';
  dialog.showModal();
  dialog.querySelector('button[value="no"]').focus();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true });
  });
}

/* ---------- Flikar (WAI-ARIA tabs) ---------- */
function bindTabs(tablist, onSelect) {
  const tabs = () => [...tablist.querySelectorAll('[role="tab"]')];
  tablist.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) onSelect(tab, { focus: false });
  });
  tablist.addEventListener('keydown', (e) => {
    const list = tabs();
    const i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const key = e.key.toLowerCase();
    let next = null;
    if (key === 'arrowdown' || key === 'arrowright' || key === 's' || key === 'd') next = (i + 1) % list.length;
    if (key === 'arrowup' || key === 'arrowleft' || key === 'w' || key === 'a') next = (i - 1 + list.length) % list.length;
    if (key === 'home') next = 0;
    if (key === 'end') next = list.length - 1;
    if (next == null) return;
    e.preventDefault();
    onSelect(list[next], { focus: true });
  });
}

function selectTab(tablist, tab, { focus }) {
  for (const t2 of tablist.querySelectorAll('[role="tab"]')) {
    const on = t2 === tab;
    t2.setAttribute('aria-selected', String(on));
    t2.tabIndex = on ? 0 : -1;
    document.getElementById(t2.getAttribute('aria-controls')).hidden = !on;
  }
  if (focus) tab.focus();
}

/* ---------- Inställningsdialogen (konceptbild 9) ---------- */
function fillSettingsForm(form) {
  const s = state.settings;
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.name === 'language') { el.checked = el.value === getLanguage(); continue; }
    if (!(el.name in s)) continue;
    if (el.type === 'checkbox') el.checked = s[el.name];
    else if (el.type === 'radio') el.checked = s[el.name] === el.value;
    else el.value = s[el.name];
  }
  form.querySelectorAll('output[data-for]').forEach((out) => { out.textContent = `${s[out.dataset.for]}%`; });
}

function formatTime(iso) {
  try {
    return new Intl.DateTimeFormat(getLanguage(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function renderSavePanel() {
  $('#storage-warning').hidden = storage.canStore;
  const g = state.game;
  $('#save-summary').textContent = g
    ? t('save.summary', { mode: t(`modes.${g.mode}`), day: g.day, heroes: Object.keys(g.roster).length, gold: g.gold })
    : t('save.noSave');
  const when = storage.lastSavedAt();
  $('#save-time').textContent = g && when ? t('save.lastSaved', { time: formatTime(when) }) : '';
  const del = $('[data-action="delete-save"]');
  del.toggleAttribute('hidden', !g);
  const exp = $('[data-action="export"]');
  if (g) exp.removeAttribute('aria-disabled');
  else exp.setAttribute('aria-disabled', 'true');
}

function bindSettingsDialog() {
  const dialog = $('#settings-dialog');
  const form = $('#settings-form');
  const tablist = $('.settings__tabs');
  let snapshot = null;

  bindTabs(tablist, (tab, opts) => { selectTab(tablist, tab, opts); audio.play('click'); });

  form.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.name) return;
    if (el.name === 'language') {
      updateSetting('language', el.value);
      changeLanguage(el.value);
      audio.play('toggle');
      return;
    }
    switch (el.type) {
      case 'checkbox':
        updateSetting(el.name, el.checked);
        audio.play(el.name === 'diceSoundEnabled' && el.checked ? 'diceLand' : 'toggle');
        if (el.name === 'voiceEnabled' && el.checked) audio.speak(t('settings.voice'));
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
        updateSetting(el.name, el.value);
    }
  });

  /** Stäng utan att spara: återställ inställningarna som de var när dialogen öppnades. */
  function back() {
    const changedSomething = snapshot && JSON.stringify(snapshot) !== JSON.stringify(state.settings);
    if (changedSomething) {
      const langBefore = getLanguage();
      state.settings = { ...snapshot };
      storage.saveSettings(state.settings);
      applySettings();
      const lang = state.settings.language ?? detectLanguage();
      if (lang !== langBefore) changeLanguage(lang);
    }
    dialog.close();
    audio.play('cancel');
    if (changedSomething) announce(t('settings.reverted'));
  }

  function saveAndClose() {
    storage.saveSettings(state.settings);
    persist();
    dialog.close();
    audio.play('confirm');
    announce(t('settings.saved'));
  }

  dialog.addEventListener('cancel', (e) => { e.preventDefault(); back(); });

  form.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    switch (btn.dataset.action) {
      case 'back': back(); break;
      case 'save-close': saveAndClose(); break;
      case 'export': exportSave(); break;
      case 'import': $('#import-file').click(); break;
      case 'delete-save': await deleteSave(); break;
    }
  });

  return (tabId = 'stab-audio') => {
    snapshot = { ...state.settings };
    fillSettingsForm(form);
    renderSavePanel();
    selectTab(tablist, document.getElementById(tabId), { focus: false });
    dialog.showModal();
    document.getElementById(tabId).focus();
    audio.play('confirm');
  };
}

/* ---------- Export / import / radera ---------- */
function exportSave() {
  if (!state.game) {
    audio.play('cancel');
    announce(t('save.exportNone'), { assertive: true });
    return;
  }
  persist();
  const file = storage.exportGame(state.game);
  audio.play('confirm');
  announce(t('save.exported', { file }));
}

async function importSave(file) {
  const r = await storage.importGameFile(file);
  if (!r.ok) {
    audio.play('fumble');
    announce(t(`save.errors.${r.reason}`), { assertive: true });
    return;
  }
  if (state.game && !(await confirmDialog(t('save.importConfirm')))) return;
  state.game = r.game;
  state.playClock = performance.now();
  persist();
  audio.play('levelUp');
  announce(t('save.imported'));
  renderMenu();
  renderSavePanel();
  if (state.screen === 'party') FOE.partyScreen.open();
  if (state.screen === 'battle') showScreen('title');
  say(() => t('gm.imported'));
  sayParty(() => t('gm.imported'));
}

async function deleteSave() {
  if (!state.game) return;
  if (!(await confirmDialog(t('save.deleteConfirm')))) return;
  storage.deleteSave();
  state.game = null;
  audio.play('cancel');
  announce(t('save.deleted'));
  renderMenu();
  renderSavePanel();
  if (state.screen === 'party' || state.screen === 'battle') showScreen('title');
}

/* ---------- Spelledaren ---------- */
function say(producer) {
  state.speech = producer;
  renderSpeech();
  gm?.talk(1200);
  if (state.screen === 'title') audio.speak(producer());
}

function sayParty(producer) {
  state.partySpeech = producer;
  renderSpeech();
  if (state.screen === 'party') audio.speak(producer());
}

function renderSpeech() {
  if (state.speech) $('#gm-speech').textContent = state.speech();
  if (state.partySpeech) $('#party-gm-text').textContent = state.partySpeech();
}

function greet() {
  const lines = tRaw('gm.greetings');
  const index = Math.floor(Math.random() * (Array.isArray(lines) ? lines.length : 1));
  state.speech = () => {
    const list = tRaw('gm.greetings');
    return Array.isArray(list) ? list[index] : String(list);
  };
  renderSpeech();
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

/* ---------- Skärmar ---------- */
function showScreen(name) {
  const leaving = state.screen;
  state.screen = name;
  document.body.dataset.screen = name;
  $('#screen-title').hidden = name !== 'title';
  $('#screen-party').hidden = name !== 'party';
  $('#screen-battle').hidden = name !== 'battle';
  $('#btn-to-title').hidden = name === 'title';

  if (name === 'title') {
    scene.start();
    requestAnimationFrame(layoutScene);
    renderMenu();
  } else {
    scene.stop();
  }
  if (leaving === 'battle' && name !== 'battle') FOE.battleScreen.close();
  if (name !== 'party') state.returnToBattle = false;
  if (name === 'party') {
    FOE.partyScreen.open();
    renderBattleButton();
  }
  if (name === 'battle') FOE.battleScreen.open();
  $('#main').scrollTop = 0;
  $('#screen-party').scrollTop = 0;
}

/* ---------- Strid och story (steg 3) ---------- */
/** Starta en strid: skapa den, spara och visa stridsskärmen (introt spelas där). */
function startBattle(battleId) {
  if (!state.game || !battleId) return;
  state.game.battle = FOE.battle.createBattle(state.game, battleId);
  persist();
  showScreen('battle');
}

/** Lämna stridsskärmen: till truppen (efter seger) eller huvudmenyn (sparat). */
function exitBattle(dest, reason) {
  persist();
  if (dest === 'party') {
    sayParty(() => t(reason === 'prologueDone' ? 'gm.prologueDone' : 'gm.party'));
    showScreen('party');
    $('#party-title').focus();
    return;
  }
  showScreen('title');
  $('.main-menu button:not([hidden])')?.focus();
}

/** Knappen "Till strid" på truppskärmen: pågående strid, Battle Prep eller nästa storystrid. */
function renderBattleButton() {
  const btn = $('#act-battle');
  const g = state.game;
  const next = g && (g.battle ? 'resume' : FOE.game.nextStoryBattle(g) ? 'story' : null);
  btn.hidden = !next;
  if (!next) return;
  btn.textContent = state.returnToBattle ? t('battle.toPrep') : t(next === 'resume' ? 'battle.resume' : 'battle.continueStory');
}

function onBattleButton() {
  const g = state.game;
  if (!g) return;
  audio.play('confirm');
  if (g.battle) {
    if (state.returnToBattle) FOE.battleScreen.refreshFromRoster();
    showScreen('battle');
  } else {
    startBattle(FOE.game.nextStoryBattle(g));
  }
}

/** Battle Prep → förrådskistan (truppskärmen) och tillbaka. */
function openConvoyFromBattle() {
  showScreen('party');
  state.returnToBattle = true;
  renderBattleButton();
  sayParty(() => t('gm.prep'));
  $('#party-title').focus();
}

function renderMenu() {
  const hasGame = !!state.game;
  $('#menu-continue').hidden = !hasGame;
  $('[data-action="new-game"]').classList.toggle('btn--primary', !hasGame);
}

/* ---------- Titelskärm ---------- */
function layoutScene() {
  if (!scene || state.screen !== 'title') return;
  const canvasRect = scene.canvas.getBoundingClientRect();
  const overlayRect = $('.title-overlay').getBoundingClientRect();
  const panelRect = $('#gm-panel').getBoundingClientRect();
  const centerX = canvasRect.left + canvasRect.width / 2;
  const panelCoversCenter = panelRect.left < centerX + 60 && panelRect.right > centerX - 60;
  const top = overlayRect.bottom - canvasRect.top;
  const bottom = (panelCoversCenter ? panelRect.top : canvasRect.bottom) - canvasRect.top;
  scene.setGroundY(top + (bottom - top) * 0.7);
}

function bindNewGameDialog() {
  const dialog = $('#newgame-dialog');
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'start') { audio.play('cancel'); return; }
    const mode = new FormData($('#newgame-form')).get('mode') || 'casual';
    state.game = FOE.game.createNewGame({ mode });
    state.playClock = performance.now();
    persist();
    audio.play('levelUp');
    announce(t('newGame.started', { mode: t(`modes.${mode}`) }));
    sayParty(() => t('gm.newGame'));
    // Först inledningen (bakgrunden), sedan prologen: Aldric ensam på vägen
    // till Alderford (designbeslut fråga 16)
    FOE.storyIntro.play().then(() => {
      if (state.game) startBattle(FOE.game.nextStoryBattle(state.game));
    });
  });
  return () => {
    $('#newgame-overwrite').hidden = !state.game;
    dialog.returnValue = '';
    dialog.showModal();
    audio.play('confirm');
  };
}

function continueGame() {
  if (!state.game) return;
  audio.play('confirm');
  if (state.game.battle) {
    showScreen('battle');
    return;
  }
  sayParty(() => t(FOE.game.nextStoryBattle(state.game) ? 'gm.prologueNext' : 'gm.welcomeBack'));
  showScreen('party');
  $('#party-title').focus();
}

let openSettingsDialog = () => {};

function bindMainMenu() {
  const menu = $('.main-menu');
  const openSettings = bindSettingsDialog();
  openSettingsDialog = openSettings;
  const openNewGame = bindNewGameDialog();

  menu.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    switch (btn.dataset.action) {
      case 'continue': continueGame(); break;
      case 'new-game': openNewGame(); break;
      case 'codex': openSettings('stab-guide'); break;
      case 'settings': openSettings(); break;
    }
  });

  // Piltangenter (och W/S) flyttar fokus i menyn
  menu.addEventListener('keydown', (e) => {
    const buttons = [...menu.querySelectorAll('li:not([hidden]) button')];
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

  $('#btn-settings').addEventListener('click', () => openSettings());
  $('#btn-guide').addEventListener('click', () => openSettings('stab-guide'));
  $('#btn-to-title').addEventListener('click', () => {
    persist();
    audio.play('cancel');
    showScreen('title');
    $('.main-menu button:not([hidden])')?.focus();
  });
  $('#btn-mute').addEventListener('click', () => {
    updateSetting('muted', !state.settings.muted);
    if (!state.settings.muted) audio.play('confirm');
  });
  $('#btn-roll').addEventListener('click', rollTravelDie);
  $('#act-battle').addEventListener('click', onBattleButton);
  $('#import-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) importSave(file); // ingen fil = spelaren avbröt filväljaren
  });

  // Esc på truppskärmen leder tillbaka till huvudmenyn – eller till Battle Prep
  // om spelaren kom från en strid (dialoger hanterar sin egen Esc)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.screen === 'party' && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      if (state.returnToBattle) onBattleButton();
      else $('#btn-to-title').click();
    }
  });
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
      persist();
      audio.suspend();
      scene?.stop();
    } else {
      state.playClock = performance.now();
      audio.resume();
      if (state.screen === 'title') scene?.start();
    }
  });
  window.addEventListener('pagehide', () => persist());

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

  // Bildfiler ur assets/ laddas i bakgrunden. Saknade filer ger kodgrafiken,
  // och vyerna ritas om när nya bilder blir klara (js/assetLoader.js).
  if (FOE.assets) {
    FOE.assets.init();
    FOE.assets.onChange(() => {
      if (state.screen === 'battle') FOE.battleScreen.render();
    });
  }

  scene = new TitleScene($('#title-scene'), { reducedMotion: prefersReducedMotion() });
  gm = new GameMasterPortrait($('#gm-sprite'), { crop: 'bust' });
  gm.reducedMotion = prefersReducedMotion();
  gm.startIdle();

  // Spelledarens lilla porträtt på truppskärmen och i striden (bilden när den laddats)
  // och ikonerna i spelguiden
  const drawGmNotes = () => ['#party-gm-sprite', '#battle-gm-sprite'].forEach((sel) => FOE.renderer.drawGameMaster($(sel), 'idle', { crop: 'face' }));
  drawGmNotes();
  if (FOE.assets) FOE.assets.onChange(drawGmNotes);
  document.querySelectorAll('canvas[data-item-icon]').forEach((c) => drawItemIcon(c, c.dataset.itemIcon));

  const loaded = loadSavedGame();

  FOE.partyScreen.init({
    getGame: () => state.game,
    onChange: persist,
    announce,
    onBack: () => (state.returnToBattle ? onBattleButton() : $('#btn-to-title').click()),
  });
  sayParty(() => t('gm.party'));

  FOE.battleScreen.init({
    getGame: () => state.game,
    persist,
    announce,
    settings: () => state.settings,
    reducedMotion: prefersReducedMotion,
    startBattle,
    exit: exitBattle,
    openConvoy: openConvoyFromBattle,
    openSettings: (tab) => openSettingsDialog(tab),
    confirm: confirmDialog,
  });

  applySettings();
  bindMainMenu();
  bindGmPanel();
  bindAudioUnlock();
  bindLifecycle();

  showScreen('title');
  greet();
  if (!loaded.ok && loaded.reason !== 'noSave') say(() => t('gm.loadFailed'));
  audio.playMusic('campfire'); // startar när ljudet låsts upp av en användargest
  enablePwa();
}

FOE.app = { APP_VERSION, announce, state, persist, showScreen };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})(window.FOE = window.FOE || {});
