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

const APP_VERSION = '1.0.0';
const isHosted = location.protocol === 'http:' || location.protocol === 'https:';

const $ = (sel, root = document) => root.querySelector(sel);
const root = document.documentElement;
const systemReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  screen: 'title',
  settings: storage.loadSettings(),
  game: null,          // gameState (js/game.js) eller null
  slot: null,          // sparplatsen (1–3) som äventyret sparas på
  rolling: false,
  speech: null,        // funktion som returnerar spelledarens aktuella replik (översätts om vid språkbyte)
  partySpeech: null,
  playClock: performance.now(),
  returnToBattle: false, // truppskärmen öppnad från Battle Prep
  partyFrom: null,       // 'town' eller 'camp' när truppskärmen öppnats därifrån (Tillbaka går dit)
  campMode: 'field',     // lägret: 'field' (lägereld) eller 'garrison' (gillet i Oakhaven)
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
  updateMusic();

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
  if (state.screen === 'battle') battleView().render();
  if (state.screen === 'world') FOE.worldScreen.render();
  if (state.screen === 'town') FOE.townScreen.render();
  if (state.screen === 'camp') FOE.campScreen.render();
  if (state.screen === 'dungeon') FOE.dungeonScreen.render();
  FOE.tavernGameScreen.render();
  FOE.codex.refresh();
}

/* ---------- Spelstatus och auto-save ---------- */
function persist() {
  if (!state.game) return false;
  const now = performance.now();
  state.game.playtimeSec += Math.floor((now - state.playClock) / 1000);
  state.playClock = now;
  if (!state.slot) state.slot = storage.firstFreeSlot() || 1;
  // Ödets krönika: nya prestationer visas som en notis (js/chronicle.js)
  FOE.chronicle?.check(state.game);
  return storage.saveGame(state.game, state.slot);
}

/** Ladda platsen som spelades senast (vid start). */
function loadSavedGame() {
  const slot = storage.getActiveSlot();
  if (!slot) return { ok: false, reason: 'noSave' };
  const r = storage.loadGame(slot);
  if (r.ok) { state.game = r.game; state.slot = slot; }
  else console.warn('[save] Kunde inte läsa sparfilen:', r.reason);
  return r;
}

/* ---------- Bekräftelsedialog ---------- */
/** Bekräftelse. opts.highlight: ord (t.ex. hjältenamn) som framhävs i texten, utan innerHTML. */
function confirmDialog(message, opts = {}) {
  const dialog = $('#confirm-dialog');
  const msg = $('#confirm-message');
  const marks = [...new Set((opts.highlight || []).filter(Boolean))];
  if (!marks.length) msg.textContent = message;
  else {
    const re = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`);
    msg.replaceChildren(...message.split(re).filter(Boolean).map((part) => {
      if (!marks.includes(part)) return document.createTextNode(part);
      const s = document.createElement('strong');
      s.className = 'confirm__mark';
      s.textContent = part;
      return s;
    }));
  }
  dialog.returnValue = '';
  dialog.showModal();
  // Nej står i den fasta knappraden om texten scrollar: fokus utan att scrolla bort början
  dialog.querySelector('button[value="no"]').focus({ preventScroll: true });
  dialog.querySelector('.dialog__inner').scrollTop = 0;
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
  revealTab(tablist, tab);
}

/**
 * På smala skärmar scrollar flikraden i sidled. Den valda fliken (med sin
 * fokusram) skjuts in helt, även när en dialog öppnas direkt på en flik längre
 * ut, till exempel spelguiden. Gör inget när raden inte scrollar.
 */
function revealTab(tablist, tab) {
  if (tablist.scrollWidth <= tablist.clientWidth + 1) return;
  const list = tablist.getBoundingClientRect();
  const r = tab.getBoundingClientRect();
  const pad = 6; // flikradens inre luft, så att fokusramen syns
  if (r.left < list.left + pad) tablist.scrollLeft -= list.left + pad - r.left;
  else if (r.right > list.right - pad) tablist.scrollLeft += r.right - (list.right - pad);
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
  $('#save-current').textContent = g && state.slot ? t('save.currentSlot', { n: state.slot }) : t('save.current');
  $('#save-summary').textContent = g
    ? t('save.summary', { combat: t(`combats.${g.combat || 'tactical'}`), mode: t(`modes.${g.mode}`), day: g.day, heroes: Object.keys(g.roster).length, gold: g.gold })
    : t('save.noSave');
  const when = storage.lastSavedAt(state.slot);
  $('#save-time').textContent = g && when ? t('save.lastSaved', { time: formatTime(when) }) : '';
  const del = $('[data-action="delete-save"]');
  del.toggleAttribute('hidden', !g);
  // bestiariet och Ödets krönika gäller alla äventyr
  const cs = FOE.chronicle?.summary();
  if (cs) $('#chronicle-summary').textContent = t('save.chronicleSummary', cs);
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
      case 'reset-chronicle': {
        if (!(await confirmDialog(t('save.chronicleResetConfirm')))) break;
        FOE.chronicle?.reset();
        renderSavePanel();
        audio.play('cancel');
        announce(t('save.chronicleResetDone'));
        break;
      }
      case 'reset-tips': {
        // Ångras med Tillbaka som allt annat (listan byts ut, ändras aldrig på plats)
        updateSetting('tipsSeen', []);
        updateSetting('tips', true);
        form.elements.tips.checked = true;
        audio.play('toggle');
        announce(t('settings.tipsResetDone'));
        break;
      }
    }
  });

  return (tabId = 'stab-audio') => {
    snapshot = { ...state.settings };
    fillSettingsForm(form);
    renderSavePanel();
    selectTab(tablist, document.getElementById(tabId), { focus: false });
    dialog.showModal();
    document.getElementById(tabId).focus();
    revealTab(tablist, document.getElementById(tabId)); // först nu har dialogen mått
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
  // till en tom plats; är alla upptagna ersätts den som spelas nu (efter bekräftelse)
  let slot = storage.firstFreeSlot();
  if (!slot) {
    slot = state.slot || storage.getActiveSlot() || 1;
    if (!(await confirmDialog(t('save.importConfirm', { n: slot })))) return;
  }
  if (state.game) persist();
  state.game = r.game;
  state.slot = slot;
  state.playClock = performance.now();
  persist();
  audio.play('levelUp');
  // krönikan i filen slås ihop med spelarens (js/chronicle.js)
  const merged = r.chronicle && FOE.chronicle ? FOE.chronicle.merge(r.chronicle) : null;
  const extra = merged && (merged.enemies || merged.achievements) ? ` ${t('save.chronicleMerged', merged)}` : '';
  announce(t('save.imported', { n: slot }) + extra);
  renderMenu();
  renderSavePanel();
  if (state.screen === 'party') FOE.partyScreen.open();
  if (state.screen === 'battle' || state.screen === 'world' || state.screen === 'town' || state.screen === 'camp') showScreen('title');
  say(() => t('gm.imported'));
  sayParty(() => t('gm.imported'));
}

async function deleteSave() {
  if (!state.game || !state.slot) return;
  const n = state.slot;
  if (!(await confirmDialog(t('save.deleteConfirm', { n })))) return;
  storage.deleteSave(n);
  state.game = null;
  state.slot = null;
  audio.play('cancel');
  announce(t('save.deleted', { n }));
  renderMenu();
  renderSavePanel();
  if (state.screen !== 'title') showScreen('title');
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
  if (state.speech) FOE.narrative.set($('#gm-speech'), state.speech());
  if (state.partySpeech) FOE.narrative.set($('#party-gm-text'), state.partySpeech());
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

function setGmCollapsed(collapsed) {
  $('#gm-panel').dataset.collapsed = String(collapsed);
  $('#gm-toggle').setAttribute('aria-expanded', String(!collapsed));
  requestAnimationFrame(layoutScene);
}

function bindGmPanel() {
  $('#gm-toggle').addEventListener('click', () => {
    const collapse = $('#gm-panel').dataset.collapsed !== 'true';
    // Öppnar spelaren själv panelen får den vara öppen tills fönstret blivit
    // stort nog igen, även om fönstret är trångt eller krymper lite efteråt.
    titleFit.userOpened = !collapse;
    titleFit.autoCollapsed = false;
    setGmCollapsed(collapse);
    audio.play('toggle');
  });
}

/* ---------- Titelskärmen får plats även i låga fönster ----------
   Spelledarens panel ligger nere i ett hörn och menyn i mitten. Blir fönstret
   lågt krockar de, oavsett bredd. Vi mäter därför om panelen överlappar loggan
   eller menyn och väljer det första alternativ i listan som inte krockar,
   från minst till mest ingripande:
     tätare meny → hopfälld panel → båda → även taglinen göms →
     panelen till vänster under loggan (liggande mobil) → mindre logga.
   En panel som spelaren själv öppnat fälls inte ihop. Den blir i stället
   kompakt (porträtt och tärning bredvid pratbubblan) om den annars krockar.
   Varje mätning börjar om från början, så resultatet blir alltid detsamma för
   en viss fönsterstorlek. data-fit styr CSS:en (responsive.css):
   1 = tätare logga och meny, 2 = dessutom utan tagline, 3 = dessutom mindre logga. */
const titleFit = { fit: 0, autoCollapsed: false, userOpened: false, frame: 0 };
const TITLE_FIT_STEPS = [
  { fit: 0, collapse: false },
  { fit: 1, collapse: false },
  { fit: 0, collapse: true },
  { fit: 1, collapse: true },
  { fit: 2, collapse: true },
  // med fem menyknappar (Fortsätt och Ladda) räcker inte alltid hopfällning
  { fit: 2, collapse: true, side: 'start' },
  { fit: 3, collapse: true, side: 'start' },
];
const TITLE_FIT_STEPS_OPEN = [
  { fit: 0, collapse: false, compact: false },
  { fit: 1, collapse: false, compact: false },
  { fit: 0, collapse: false, compact: true },
  { fit: 1, collapse: false, compact: true },
  { fit: 2, collapse: false, compact: true },
  // sist: till vänster under loggan (bara liggande mobil, där panelen annars står till höger under menyn)
  { fit: 2, collapse: false, compact: true, side: 'start' },
  { fit: 3, collapse: false, compact: true, side: 'start' },
];

function titleCrowded() {
  const p = $('#gm-panel').getBoundingClientRect();
  return ['#screen-title .logo', '#screen-title .main-menu'].some((sel) => {
    const r = $(sel).getBoundingClientRect();
    return p.left < r.right + 8 && p.right > r.left - 8 && p.top < r.bottom + 8 && p.bottom > r.top - 8;
  });
}

function fitTitleLayout() {
  const screen = $('#screen-title');
  if (state.screen !== 'title' || screen.hidden) return;
  const panel = $('#gm-panel');
  // Panelen som spelaren själv fällt ihop (eller öppnat i trångt läge) lämnas som den är
  const mayCollapse = titleFit.autoCollapsed || (panel.dataset.collapsed !== 'true' && !titleFit.userOpened);
  const steps = mayCollapse ? TITLE_FIT_STEPS : TITLE_FIT_STEPS_OPEN;
  let chosen = steps[steps.length - 1];
  for (const step of steps) {
    screen.dataset.fit = String(step.fit);
    panel.dataset.compact = String(!!step.compact);
    panel.dataset.side = step.side || 'end';
    if (mayCollapse) panel.dataset.collapsed = String(step.collapse);
    if (!titleCrowded()) { chosen = step; break; }
  }
  screen.dataset.fit = String(chosen.fit);
  panel.dataset.compact = String(!!chosen.compact);
  panel.dataset.side = chosen.side || 'end';
  if (mayCollapse) {
    setGmCollapsed(chosen.collapse);
    titleFit.autoCollapsed = chosen.collapse;
  }
  if (!titleCrowded() && !chosen.collapse && !chosen.compact && !chosen.side && chosen.fit === 0) titleFit.userOpened = false;
  titleFit.fit = chosen.fit;
  layoutScene();
}

function scheduleTitleFit() {
  cancelAnimationFrame(titleFit.frame);
  titleFit.frame = requestAnimationFrame(fitTitleLayout);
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
  // tillbaka till det svävande viloläget en stund efter slaget (siffran står kvar)
  clearTimeout(rollTravelDie.idleTimer);
  rollTravelDie.idleTimer = setTimeout(() => { if (!state.rolling) $('#d20').dataset.state = 'idle'; }, 2600);
}

/* ---------- Skärmar ---------- */
/**
 * Stridsskärmen för äventyrets stridsläge: rutnätet (Tactical) eller spelbordet
 * (Table Mode, js/tableScreen.js). Allt annat är gemensamt.
 */
const isTable = () => state.game?.combat === 'table';
const battleView = () => (isTable() ? FOE.tableScreen : FOE.battleScreen);

/* ---------- Musik ----------
 * Huvudtemat (campfire) går på titelskärmen och i lägret. Platserna har egna spår:
 * world (världskartan), town (byarna och städerna), tavern (krogen och krogspelen)
 * och dungeon (utforskningen). Striderna har boss (en boss bland fienderna),
 * dungeonBattle (strid i en dungeon), ambush (bakhåll och sidouppdrag) och battle
 * (storyn, prologen och arenan). Seger och nederlag får en kort jingel, och sedan
 * tar huvudtemat vid tills truppen lämnar striden. Truppskärmen behåller spåret
 * som går. Med inställningen Musikval: Bara huvudtemat går campfire överallt som
 * förut, utan jinglar.
 */
const variedMusic = () => state.settings.musicMode !== 'theme';
function battleTrack(b) {
  const def = FOE.battle.defOf(b);
  if (b.units.some((u) => u.side === 'enemy' && u.boss)) return 'boss';
  if (def.kind === 'dungeon') return 'dungeonBattle';
  if (def.kind === 'ambush' || def.kind === 'bounty') return 'ambush';
  return 'battle';
}
function placeTrack() {
  const b = state.screen === 'battle' && state.game?.battle;
  // en avgjord strid (resultatrutan) behåller jingeln och huvudtemat efter den
  if (b) return b.result ? 'campfire' : battleTrack(b);
  if ($('#tg-dialog')?.open) return 'tavern';
  switch (state.screen) {
    case 'world': return 'world';
    case 'town': return FOE.townScreen.view === 'tavern' ? 'tavern' : 'town';
    case 'dungeon': return 'dungeon';
    case 'party': return audio.wantedTrack || 'campfire'; // truppen: spåret som redan går
    default: return 'campfire';
  }
}
function updateMusic() {
  audio.playMusic(variedMusic() ? placeTrack() : 'campfire');
}
/**
 * Strid avgjord (b.result): spela jingeln. Vid flykt tonar huvudtemat in utan jingel.
 * false = ingen jingel (musiken är av eller bara huvudtemat), spela effekten som förut.
 */
function battleJingle(res) {
  if (!variedMusic()) return false;
  if (res.reason === 'fled') { audio.playMusic('campfire'); return false; }
  return audio.playJingle(res.type === 'victory' ? 'victory' : 'defeat', 'campfire');
}

/* ---------- Laddningsridå: vyn visas först när dess bilder är klara ---------- */
/**
 * Stora bilder som inte hunnit laddas ritas först som kodgrafik och byts sedan,
 * vilket syns som ett hopp. Ridån täcker vyn tills bilderna den bad om är
 * laddade och uppackade (FOE.assets.settle), högst några sekunder. Går det fort
 * syns den bara ett ögonblick; "Laddar …" visas först efter en stund.
 */
const VEILED = new Set(['battle', 'world', 'town', 'camp', 'dungeon']);
const VEIL_MAX_MS = 4000;
let veilToken = 0;
function veilUntilAssets(name) {
  const veil = $('#asset-veil');
  const A = FOE.assets;
  const token = ++veilToken;
  A?.hold?.(false);
  if (!veil) return;
  if (!A?.settle || !VEILED.has(name)) { veil.hidden = true; return; }
  veil.hidden = false;
  veil.classList.remove('asset-veil--out', 'asset-veil--text');
  const deadline = performance.now() + VEIL_MAX_MS;
  const textTimer = setTimeout(() => { if (token === veilToken) veil.classList.add('asset-veil--text'); }, 350);
  const reveal = (waited) => {
    clearTimeout(textTimer);
    if (token !== veilToken) return;
    if (!waited || prefersReducedMotion()) { veil.hidden = true; return; }
    veil.classList.add('asset-veil--out');
    setTimeout(() => { if (token === veilToken) veil.hidden = true; }, 200);
  };
  // Låt vyn rita först: då ber den om sina bilder (FOE.assets.get), som går först i kön.
  // Efter omritningen kan nya bilder behövas (t.ex. en variant), så kontrollera igen.
  const check = (waited) => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (token !== veilToken) return;
    const left = deadline - performance.now();
    if (!A.pending() || left <= 0) { A.hold(false); reveal(waited); return; }
    // Rita inte om för varje bild som blir klar bakom ridån, bara en gång när alla är klara
    A.hold(true);
    A.settle(left).then(() => {
      if (token !== veilToken) return;
      A.hold(false);
      setTimeout(() => check(true), 60); // 60 ms: onChange ritar om efter 30 ms
    });
  }));
  check(false);
}

function showScreen(name, opts = {}) {
  const leaving = state.screen;
  state.screen = name;
  veilUntilAssets(name);
  document.body.dataset.screen = name;
  document.body.dataset.combat = state.game?.combat || 'tactical';
  $('#screen-title').hidden = name !== 'title';
  $('#screen-party').hidden = name !== 'party';
  $('#screen-world').hidden = name !== 'world';
  $('#screen-town').hidden = name !== 'town';
  $('#screen-camp').hidden = name !== 'camp';
  $('#screen-dungeon').hidden = name !== 'dungeon';
  $('#screen-battle').hidden = name !== 'battle' || isTable();
  $('#screen-table').hidden = name !== 'battle' || !isTable();
  $('#btn-to-title').hidden = name === 'title';

  if (name === 'title') {
    scene.start();
    scheduleTitleFit();
    renderMenu();
  } else {
    scene.stop();
  }
  if (leaving === 'battle' && name !== 'battle') { FOE.battleScreen.close(); FOE.tableScreen.close(); }
  if (leaving === 'world' && name !== 'world') FOE.worldScreen.close();
  if (leaving === 'town' && name !== 'town') FOE.townScreen.close();
  if (leaving === 'camp' && name !== 'camp') FOE.campScreen.close();
  if (leaving === 'dungeon' && name !== 'dungeon') FOE.dungeonScreen.close();
  if (name !== 'party') { state.returnToBattle = false; if (!['town', 'camp', 'dungeon'].includes(name)) state.partyFrom = null; }
  if (name === 'party') {
    FOE.partyScreen.open();
    renderBattleButton();
  }
  if (name === 'battle') battleView().open();
  if (name === 'world') FOE.worldScreen.open(opts);
  if (name === 'town') FOE.townScreen.open(opts);
  if (name === 'camp') FOE.campScreen.open(opts);
  if (name === 'dungeon') FOE.dungeonScreen.open(opts);
  $('#main').scrollTop = 0;
  $('#screen-party').scrollTop = 0;
  updateMusic();
}

/* ---------- Strid och story (steg 3) ---------- */
/**
 * Starta en strid: skapa den, spara och visa stridsskärmen (introt spelas där).
 * def = en genererad strid (bakhåll på världskartan), annars en ur data/battles.js.
 */
function startBattle(battleId, def = null) {
  if (!state.game || !battleId) return;
  state.game.battle = FOE.battle.createBattle(state.game, battleId, { def });
  // Table Mode: samma strid, men vid spelbordet (platser, turordning, d20)
  if (isTable()) FOE.tableBattle.setup(state.game.battle);
  persist();
  showScreen('battle');
}

/**
 * Lämna stridsskärmen: till världskartan (efter prologen och efter bakhåll),
 * truppen eller huvudmenyn (sparat). reason går vidare till kartan:
 * prologueDone | ambushWon | retreat.
 */
function exitBattle(dest, reason) {
  persist();
  if (dest === 'dungeon' && state.game?.dungeon) {
    openDungeon(reason);
    return;
  }
  if (dest === 'world') {
    showScreen('world', { reason });
    $('#world-title').focus();
    return;
  }
  if (dest === 'party') {
    sayParty(() => t(reason === 'prologueDone' ? 'gm.prologueDone' : 'gm.party'));
    showScreen('party');
    $('#party-title').focus();
    return;
  }
  showScreen('title');
  focusMenu();
}

/**
 * Huvudknappen på truppskärmen: pågående strid, Battle Prep, nästa storystrid
 * eller (efter prologen) tillbaka till världskartan.
 */
function renderBattleButton() {
  const btn = $('#act-battle');
  const g = state.game;
  const next = g && (g.battle ? 'resume' : FOE.game.nextStoryBattle(g) ? 'story' : g.dungeon ? 'dungeon' : 'world');
  btn.hidden = !next;
  if (!next) return;
  btn.textContent = state.returnToBattle ? t('battle.toPrep') : t(next === 'resume' ? 'battle.resume' : next === 'story' ? 'battle.continueStory' : next === 'dungeon' ? 'dungeon.backTo' : 'world.toMap');
}

function onBattleButton() {
  const g = state.game;
  if (!g) return;
  audio.play('confirm');
  if (g.battle) {
    if (state.returnToBattle) battleView().refreshFromRoster();
    showScreen('battle');
  } else if (FOE.game.nextStoryBattle(g)) {
    startBattle(FOE.game.nextStoryBattle(g));
  } else if (g.dungeon) {
    openDungeon('resume');
  } else {
    openWorld();
  }
}

/**
 * Dungeonen (steg 8): rumskartan. reason: 'enter' | 'won' | 'camp' | 'resume'.
 * Saknas ett besök (t.ex. efter flykt) visas kartan.
 */
function openDungeon(reason) {
  if (!state.game?.dungeon) { openWorld(); return; }
  persist();
  showScreen('dungeon', { reason });
  state.partyFrom = null;
  $('#dungeon-title').focus();
}

/** Fly ur en strid i dungeonen (GDD 7): bytet tappas, lite guld, och truppen står vid närmaste stad. */
function fleeDungeon() {
  const g = state.game;
  if (!g?.dungeon) return;
  FOE.dungeon.flee(g);
  persist();
  showScreen('world', { reason: 'dungeonFled' });
  $('#world-title').focus();
}

/** Truppskärmen från dungeonen: Tillbaka leder dit igen. */
function openPartyFromDungeon() {
  audio.play('confirm');
  persist();
  state.partyFrom = 'dungeon';
  showScreen('party');
  sayParty(() => t('gm.partyFromDungeon'));
  $('#party-title').focus();
}

/** Världskartan (efter prologen). */
function openWorld(reason) {
  showScreen('world', { reason });
  $('#world-title').focus();
}

/** Tillbaka från truppskärmen: till Battle Prep, Oakhaven, världskartan eller huvudmenyn. */
function partyBack() {
  if (state.returnToBattle) { onBattleButton(); return; }
  const g = state.game;
  if (g && state.partyFrom === 'town' && !g.battle) {
    audio.play('cancel');
    persist();
    openTown({ resume: true });
    return;
  }
  if (g && state.partyFrom === 'camp' && !g.battle) {
    audio.play('cancel');
    persist();
    openCamp(state.campMode, { resume: true });
    return;
  }
  if (g && g.dungeon && !g.battle && !FOE.game.nextStoryBattle(g)) {
    audio.play('cancel');
    openDungeon('resume');
    return;
  }
  if (g && !g.battle && !FOE.game.nextStoryBattle(g)) {
    audio.play('cancel');
    persist();
    openWorld();
    return;
  }
  $('#btn-to-title').click();
}

/** Oakhaven (steg 5): från världskartan, eller tillbaka från truppskärmen (resume). */
function openTown({ resume = false, town = null } = {}) {
  persist();
  showScreen('town', { resume, town });
  state.partyFrom = null;
  $('#town-title').focus();
}

/** Lämna Oakhaven: tillbaka till världskartan. */
function leaveTown() {
  persist();
  openWorld('town');
}

/** Lägret (steg 6): vid en lägereld ('field') eller i gillet i Oakhaven ('garrison'). */
function openCamp(mode = 'field', { resume = false } = {}) {
  persist();
  state.campMode = mode;
  showScreen('camp', { mode, resume });
  state.partyFrom = null;
  $('#camp-title').focus();
}

/** Lämna lägret: gillet leder tillbaka till Oakhaven, lägerelden till kartan. */
function leaveCamp(mode) {
  persist();
  if (mode === 'garrison') openTown({ resume: true });
  else if (mode === 'dungeon') openDungeon('camp');
  else openWorld('camp');
}

/** Truppskärmen från lägret: Tillbaka leder till lägret igen. */
function openPartyFromCamp() {
  audio.play('confirm');
  persist();
  state.partyFrom = 'camp';
  showScreen('party');
  sayParty(() => t('gm.partyFromCamp'));
  $('#party-title').focus();
}

/** Truppskärmen från Oakhaven: Tillbaka leder till samma byggnad igen. */
function openPartyFromTown() {
  audio.play('confirm');
  persist();
  state.partyFrom = 'town';
  showScreen('party');
  sayParty(() => t('gm.partyFromTown'));
  $('#party-title').focus();
}

/** Truppskärmen från världskartan. */
function openPartyFromWorld() {
  audio.play('confirm');
  persist();
  showScreen('party');
  sayParty(() => t('gm.partyFromMap'));
  $('#party-title').focus();
}

/** Battle Prep → förrådskistan (truppskärmen) och tillbaka. */
function openConvoyFromBattle() {
  showScreen('party');
  state.returnToBattle = true;
  renderBattleButton();
  sayParty(() => t('gm.prep'));
  $('#party-title').focus();
}

/** Fokus på den första synliga knappen i huvudmenyn (knapparna göms genom sina li-element). */
function focusMenu() {
  [...document.querySelectorAll('.main-menu button')].find((btn) => btn.offsetParent !== null)?.focus();
}

function renderMenu() {
  const hasGame = !!state.game;
  $('#menu-continue').hidden = !hasGame;
  $('#menu-load').hidden = !storage.hasSave();
  $('[data-action="new-game"]').classList.toggle('btn--primary', !hasGame);
}

/* ---------- Titelskärm ---------- */
/** Målad bakgrund (assets/scenes/title_menu.png) när den finns, annars den kodritade scenen. */
function applyTitleBackground() {
  const img = FOE.assets?.scene('title_menu');
  const bg = $('#title-bg');
  const wrap = $('#title-bg-wrap');
  if (img) {
    if (bg.src !== img.src) {
      bg.src = img.src;
      document.querySelectorAll('[data-title-bg]').forEach((el) => { el.style.backgroundImage = `url("${img.src}")`; });
    }
    wrap.hidden = false;
    $('#title-scene').hidden = true;
  } else {
    wrap.hidden = true;
    $('#title-scene').hidden = false;
  }
}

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

/* ---------- Sparplatser (fyra äventyr samtidigt) ---------- */
/** Kortets innehåll för en sparplats: porträtt, rubrik och sammanfattning. */
function slotCardContent(entry) {
  const frag = document.createDocumentFragment();
  const face = document.createElement('canvas');
  face.className = 'slot-card__face';
  face.setAttribute('aria-hidden', 'true');
  const body = document.createElement('span');
  body.className = 'slot-card__body';
  const line = (cls, text) => {
    const el = document.createElement('span');
    el.className = cls;
    el.textContent = text;
    body.appendChild(el);
    return el;
  };
  const title = line('slot-card__title', t('saveSlots.slot', { n: entry.slot }));
  const playing = state.game && entry.slot === state.slot;
  if (playing) {
    const badge = document.createElement('span');
    badge.className = 'slot-card__badge';
    badge.textContent = t('saveSlots.playing');
    title.append(' ', badge);
  }
  if (entry.empty) {
    line('slot-card__line slot-card__line--muted', t('saveSlots.empty'));
  } else if (!entry.ok) {
    line('slot-card__line slot-card__line--warn', t('saveSlots.damaged'));
  } else {
    const g = playing ? state.game : entry.game;
    // stridsläge och spelstil är låsta per äventyr: två märken under rubriken
    const tags = document.createElement('span');
    tags.className = 'slot-card__tags';
    for (const [kind, key] of [['combat', `combats.${g.combat || 'tactical'}`], ['mode', `modes.${g.mode}`]]) {
      const tag = document.createElement('span');
      tag.className = `slot-tag slot-tag--${kind}`;
      tag.dataset.value = kind === 'combat' ? g.combat || 'tactical' : g.mode;
      tag.textContent = t(key);
      tags.appendChild(tag);
    }
    body.appendChild(tags);
    line('slot-card__line', t('saveSlots.summary', { day: g.day, heroes: Object.keys(g.roster).length, gold: g.gold }));
    const next = FOE.game.nextStoryBattle(g);
    const place = FOE.data.WORLD.NODES[g.location];
    line('slot-card__line', next ? t('saveSlots.next', { battle: t(`story.battles.${next}.name`) }) : t('saveSlots.location', { place: place?.name || t(`world.kinds.${place?.kind || 'town'}`) }));
    const when = storage.lastSavedAt(entry.slot);
    if (when) line('slot-card__meta', t('saveSlots.saved', { time: formatTime(when) }));
    const leader = FOE.data.ROSTER_BY_ID[g.party[0] || Object.keys(g.roster)[0]];
    if (leader) FOE.renderer.drawPortrait(face, leader, { crop: 'face' });
  }
  face.hidden = entry.empty || !entry.ok;
  frag.append(face, body);
  return frag;
}

/** Ladda en sparplats och fortsätt där den slutade. */
function loadSlot(n) {
  if (state.game) persist();
  const r = storage.loadGame(n);
  if (!r.ok) {
    audio.play('fumble');
    announce(t(`save.errors.${r.reason}`), { assertive: true });
    return false;
  }
  state.game = r.game;
  state.slot = n;
  storage.setActiveSlot(n);
  state.playClock = performance.now();
  state.returnToBattle = false;
  announce(t('saveSlots.loaded', { n }));
  renderMenu();
  continueGame();
  return true;
}

function bindSlotsDialog(openNewGame) {
  const dialog = $('#slots-dialog');
  const list = $('#slot-list');

  const render = () => {
    list.textContent = '';
    for (const entry of storage.listSlots()) {
      const li = document.createElement('li');
      li.className = 'slot-card';
      li.dataset.empty = String(entry.empty);
      li.appendChild(slotCardContent(entry));
      const actions = document.createElement('span');
      actions.className = 'slot-card__actions';
      const button = (action, label, cls) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `btn btn--small ${cls || ''}`.trim();
        b.dataset.slotAction = action;
        b.dataset.slot = String(entry.slot);
        b.textContent = label;
        b.setAttribute('aria-label', `${label} – ${t('saveSlots.slot', { n: entry.slot })}`);
        actions.appendChild(b);
      };
      if (!entry.empty && entry.ok) button('load', t('saveSlots.load'), 'btn--primary');
      // en tom plats: starta ett nytt äventyr just där (guiden för stridsläge och spelstil)
      if (entry.empty) button('new', t('saveSlots.newHere'), 'btn--primary');
      if (!entry.empty) button('delete', t('saveSlots.delete'), 'btn--danger');
      li.appendChild(actions);
      list.appendChild(li);
    }
  };

  $('#slots-close').addEventListener('click', () => { dialog.close(); audio.play('cancel'); });
  list.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-slot-action]');
    if (!btn) return;
    const n = Number(btn.dataset.slot);
    if (btn.dataset.slotAction === 'load') {
      dialog.close();
      loadSlot(n);
      return;
    }
    if (btn.dataset.slotAction === 'new') {
      dialog.close();
      openNewGame({ slot: n });
      return;
    }
    if (!(await confirmDialog(t('saveSlots.deleteConfirm', { n })))) return;
    storage.deleteSave(n);
    if (state.slot === n) { state.game = null; state.slot = null; }
    audio.play('cancel');
    announce(t('saveSlots.deleted', { n }));
    renderMenu();
    if (!storage.hasSave()) { dialog.close(); focusMenu(); return; }
    render();
    list.querySelector('button')?.focus();
  });

  return () => {
    if (state.game) persist();
    render();
    dialog.showModal();
    (list.querySelector('[data-slot-action="load"]') || $('#slots-close')).focus();
    audio.play('confirm');
  };
}

function bindNewGameDialog() {
  const dialog = $('#newgame-dialog');
  const picker = $('#newgame-slots');
  const warn = $('#newgame-overwrite');
  const form = $('#newgame-form');
  let step = 1;

  /**
   * Guiden i två steg: 1 = stridsläge (Tactical/Table), 2 = spelstil
   * (Casual/Classic) och sparplats. Båda valen är låsta för äventyret.
   */
  const showStep = (n, { focus = true } = {}) => {
    step = n;
    form.dataset.step = String(n);
    for (const el of form.querySelectorAll('[data-step]')) el.hidden = Number(el.dataset.step) !== n;
    $('#newgame-back').hidden = n === 1;
    $('#newgame-next').hidden = n !== 1;
    $('#newgame-start').hidden = n !== 2;
    if (n === 2) updateWarning();
    else warn.hidden = true;
    const combat = new FormData(form).get('combat') || 'tactical';
    $('#newgame-step-label').textContent = t('newGame.step', { n, total: 2 }) + (n === 2 ? ` · ${t(`combats.${combat}`)}` : '');
    if (focus) form.querySelector(`[data-step="${n}"] input:checked`)?.focus();
    form.closest('.dialog__inner')?.scrollTo?.(0, 0);
    form.scrollTop = 0;
  };
  $('#newgame-next').addEventListener('click', () => { audio.play('click'); showStep(2); });
  $('#newgame-back').addEventListener('click', () => { audio.play('cancel'); showStep(1); });
  // Enter i steg 1 går vidare i stället för att starta äventyret
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && step === 1 && e.target.matches('input')) { e.preventDefault(); $('#newgame-next').click(); }
  });
  const chosenSlot = () => Number(new FormData(form).get('slot')) || 1;
  const updateWarning = () => {
    const n = chosenSlot();
    warn.hidden = !storage.hasSave(n);
    warn.textContent = t('newGame.overwrite', { n });
  };

  /** Sparplatserna som radioknappar; förvald är första tomma platsen. */
  const renderPicker = (slot = null) => {
    picker.textContent = '';
    const preferred = slot || storage.firstFreeSlot() || state.slot || 1;
    for (const entry of storage.listSlots()) {
      const label = document.createElement('label');
      label.className = 'slot-card slot-card--pick';
      label.dataset.empty = String(entry.empty);
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'slot';
      input.value = String(entry.slot);
      input.checked = entry.slot === preferred;
      label.append(input, slotCardContent(entry));
      picker.appendChild(label);
    }
    updateWarning();
  };
  picker.addEventListener('change', () => { updateWarning(); audio.play('click'); });

  dialog.addEventListener('close', async () => {
    if (dialog.returnValue !== 'start') { audio.play('cancel'); return; }
    const data = new FormData(form);
    const mode = data.get('mode') || 'casual';
    const combat = data.get('combat') || 'tactical';
    const n = Number(data.get('slot')) || storage.firstFreeSlot() || 1;
    if (storage.hasSave(n) && !(await confirmDialog(t('newGame.overwriteConfirm', { n })))) { audio.play('cancel'); return; }
    if (state.game) persist(); // det pågående äventyret ligger kvar på sin plats
    storage.deleteSave(n);
    state.game = FOE.game.createNewGame({ mode, combat });
    state.slot = n;
    state.playClock = performance.now();
    persist();
    renderMenu();
    audio.play('levelUp');
    announce(t('newGame.started', { mode: t(`modes.${mode}`), combat: t(`combats.${combat}`) }));
    sayParty(() => t('gm.newGame'));
    // Först inledningen (bakgrunden), sedan prologen: Aldric ensam på vägen
    // till Alderford (designbeslut fråga 16)
    FOE.storyIntro.play().then(() => {
      if (state.game) startBattle(FOE.game.nextStoryBattle(state.game));
    });
  });
  /** slot = en vald sparplats (t.ex. en tom plats i listan), annars första tomma. */
  return ({ slot = null } = {}) => {
    if (state.game) persist();
    renderPicker(slot);
    dialog.returnValue = '';
    showStep(1, { focus: false });
    dialog.showModal();
    // fokus på valt stridsläge, inte på hela dialogen (som annars får en fokusram runt sig)
    dialog.querySelector('input[name="combat"]:checked')?.focus();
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
  if (state.game.dungeon) {
    openDungeon('resume');
    return;
  }
  if (!FOE.game.nextStoryBattle(state.game)) {
    openWorld('continue');
    return;
  }
  sayParty(() => t('gm.prologueNext'));
  showScreen('party');
  $('#party-title').focus();
}

let openSettingsDialog = () => {};

function bindMainMenu() {
  const menu = $('.main-menu');
  const openSettings = bindSettingsDialog();
  openSettingsDialog = openSettings;
  const openNewGame = bindNewGameDialog();
  const openSlots = bindSlotsDialog(openNewGame);

  menu.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    switch (btn.dataset.action) {
      case 'continue': continueGame(); break;
      case 'new-game': openNewGame(); break;
      case 'load': openSlots(); break;
      case 'codex': FOE.codex.open(); break;
      case 'settings': openSettings(); break;
      case 'credits': FOE.storyIntro.credits(); break;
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
  $('#btn-guide').addEventListener('click', () => FOE.codex.open());
  $('#btn-to-title').addEventListener('click', () => {
    persist();
    audio.play('cancel');
    showScreen('title');
    focusMenu();
  });
  $('#btn-mute').addEventListener('click', () => {
    updateSetting('muted', !state.settings.muted);
    if (!state.settings.muted) audio.play('confirm');
  });
  $('#btn-roll').addEventListener('click', rollTravelDie);
  $('#d20').addEventListener('click', rollTravelDie); // tärningen går också att klicka på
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
      partyBack();
    }
  });
}

/* ---------- Ljud: lås upp vid första gesten ---------- */
/**
 * Ljudvalet vid start: en blockerande dialog varje gång sidan laddas, innan
 * huvudmenyn går att använda. Klicket låser också upp ljudet (webbläsarnas
 * autoplay-regler). Valet sparas som muted, och förra valet är förvalt.
 */
function askSound() {
  const dialog = $('#sound-dialog');
  dialog.returnValue = '';
  // Esc väljer inget: dialogen ska besvaras (stänger webbläsaren den ändå gäller förra valet)
  // Tangenten fångas själv: Esc räknas inte som användargest, så webbläsaren stänger annars
  // dialogen trots att cancel stoppas (samma som krogspelet)
  const esc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } };
  dialog.addEventListener('keydown', esc);
  dialog.addEventListener('cancel', (e) => e.preventDefault());
  dialog.addEventListener('close', () => {
    dialog.removeEventListener('keydown', esc);
    const choice = dialog.returnValue;
    if (choice === 'on' || choice === 'off') updateSetting('muted', choice === 'off');
    audio.unlock();
    if (!state.settings.muted) audio.play('confirm');
    announce(t(state.settings.muted ? 'soundPrompt.saidOff' : 'soundPrompt.saidOn'));
    if (state.screen === 'title') focusMenu();
  }, { once: true });
  dialog.showModal();
  dialog.querySelector(`button[value="${state.settings.muted ? 'off' : 'on'}"]`).focus();
}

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

  // Ingen kopiering av text eller drag av bilder i spelet (utom i inmatningsfält)
  const editable = (el) => el instanceof Element && el.closest('input, textarea, select, [contenteditable="true"]');
  ['copy', 'cut'].forEach((type) => document.addEventListener(type, (e) => { if (!editable(e.target)) e.preventDefault(); }));
  document.addEventListener('dragstart', (e) => { if (!editable(e.target)) e.preventDefault(); });

  systemReducedMotion.addEventListener('change', applySettings);

  const ro = new ResizeObserver(() => scheduleTitleFit());
  ro.observe($('#main'));
  ro.observe($('.title-overlay'));
  ro.observe($('#gm-panel'));

  bindDialogScroll();
}

/**
 * Dialoger vars innehåll är högre än det som syns får data-scrolls, och då
 * står knappraden kvar längst ned (responsive.css). Mäts i stället för en fast
 * brytpunkt, så att det gäller i alla fönsterstorlekar och för alla dialoger.
 * Dialogens egen höjd ändras när fönstret gör det, barnens när innehållet byts.
 * Inledningens kort och dialogscenens ruta har samma skyddsnät (de har aldrig
 * gjort det i testade storlekar, men kan vid hög zoom eller längre texter).
 */
const SCROLL_BOXES = '.dialog__inner, .intro__card, .scene__inner';
const SCROLL_FOOTERS = ':scope > .dialog__footer, .intro__footer, .scene__footer';
function bindDialogScroll() {
  const mark = (inner) => {
    inner.toggleAttribute('data-scrolls', inner.scrollHeight > inner.clientHeight + 1);
    // knapparnas höjd: det som scrollas fram eller får fokus ska inte hamna bakom dem
    const footer = inner.querySelector(SCROLL_FOOTERS);
    if (footer) inner.style.setProperty('--dlg-footer-h', `${footer.offsetHeight}px`);
  };
  const ro = new ResizeObserver((entries) => {
    new Set(entries.map((e) => e.target.closest(SCROLL_BOXES))).forEach((inner) => inner && mark(inner));
  });
  document.querySelectorAll(SCROLL_BOXES).forEach((inner) => {
    ro.observe(inner);
    [...inner.children].forEach((child) => ro.observe(child));
  });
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
      if (state.screen === 'battle') battleView().render();
      if (state.screen === 'world') FOE.worldScreen.render();
      if (state.screen === 'town') FOE.townScreen.render();
      if (state.screen === 'camp') FOE.campScreen.render();
      if (state.screen === 'dungeon') FOE.dungeonScreen.render();
      applyTitleBackground();
    });
  }

  scene = new TitleScene($('#title-scene'), { reducedMotion: prefersReducedMotion() });
  applyTitleBackground();
  gm = new GameMasterPortrait($('#gm-sprite'), { crop: 'bust' });
  gm.reducedMotion = prefersReducedMotion();
  gm.startIdle();

  // Spelledarens lilla porträtt på truppskärmen och i striden (bilden när den laddats)
  // och ikonerna i spelguiden
  const drawGmNotes = () => ['#party-gm-sprite', '#world-gm-sprite', '#dungeon-gm-sprite', '#town-gm-sprite', '#camp-gm-sprite', '#battle-gm-sprite', '#battle-tip-sprite'].forEach((sel) => FOE.renderer.drawGameMaster($(sel), 'idle', { crop: 'face' }));
  drawGmNotes();
  if (FOE.assets) FOE.assets.onChange(drawGmNotes);
  document.querySelectorAll('canvas[data-item-icon]').forEach((c) => drawItemIcon(c, c.dataset.itemIcon));

  const loaded = loadSavedGame();

  FOE.codex.init();
  FOE.partyScreen.init({
    getGame: () => state.game,
    onChange: persist,
    announce,
    onBack: partyBack,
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
    updateSetting,
    fleeDungeon,
  });

  // Table Mode (designbeslut 3.14): samma koppling som rutnätet
  FOE.tableScreen.init({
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
    updateSetting,
    fleeDungeon,
  });

  FOE.worldScreen.init({
    getGame: () => state.game,
    persist,
    announce,
    settings: () => state.settings,
    reducedMotion: prefersReducedMotion,
    startBattle,
    openParty: openPartyFromWorld,
    openTown: (opts) => { audio.play('confirm'); openTown(opts); },
    openCamp: () => { audio.play('confirm'); openCamp('field'); },
    openDungeon: () => { audio.play('confirm'); openDungeon('enter'); },
    isOpen: () => state.screen === 'world',
  });

  FOE.dungeonScreen.init({
    getGame: () => state.game,
    persist,
    announce,
    settings: () => state.settings,
    reducedMotion: prefersReducedMotion,
    startBattle,
    openParty: openPartyFromDungeon,
    openCamp: () => { audio.play('confirm'); openCamp('dungeon'); },
    leave: (reason) => { persist(); openWorld(reason); },
    isOpen: () => state.screen === 'dungeon',
  });

  FOE.townScreen.init({
    getGame: () => state.game,
    persist,
    announce,
    openParty: openPartyFromTown,
    leave: leaveTown,
    openCamp: () => { audio.play('confirm'); openCamp('garrison'); },
    isOpen: () => state.screen === 'town',
    confirm: confirmDialog,
  });

  FOE.campScreen.init({
    getGame: () => state.game,
    persist,
    announce,
    openParty: openPartyFromCamp,
    leave: leaveCamp,
    isOpen: () => state.screen === 'camp',
  });

  FOE.tavernGameScreen.init({
    getGame: () => state.game,
    persist,
    announce,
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
  updateMusic(); // startar när ljudet låsts upp av en användargest
  askSound();
  enablePwa();
}

FOE.app = { APP_VERSION, announce, state, persist, showScreen, openWorld, openTown, openCamp, openDungeon, startBattle, battleJingle, updateMusic };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})(window.FOE = window.FOE || {});
