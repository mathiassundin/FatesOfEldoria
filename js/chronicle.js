/**
 * chronicle.js – Bestiariet och Ödets krönika (0.12–0.13, designbeslut 3.17).
 *
 * Båda gäller spelaren, inte en sparfil: de sparas för sig i localStorage
 * (storage-nyckeln "chronicle") och finns kvar när ett nytt äventyr startas.
 *
 *   seen      fiender som truppen har mött: { tpl: antal strider }
 *   defeated  fiender som truppen har fällt: { tpl: antal }
 *   ach       upplåsta prestationer: { id: dygnet och datumet då de låstes upp }
 *
 * Bestiariet fylls när en strid startar (alla fiender på kartan), när
 * förstärkningar dyker upp och när striden är vunnen (fällda fiender räknas).
 * Prestationerna kontrolleras när spelet sparas (FOE.app.persist) och efter
 * varje strid. En ny prestation visas som en notis och läses upp.
 *
 * Motorn (js/battle.js) anropar FOE.chronicle?.… så att den går att köra utan
 * webbläsaren (testerna i Node har ingen krönika).
 *
 * En exporterad sparfil tar med krönikan (exportData), och en importerad slås
 * ihop med den som finns (merge: högsta antalet, tidigaste prestationen). Den
 * nollställs under Inställningar → Sparfil (reset).
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const KEY = 'chronicle';
  const SEVEN = Object.freeze(['aurelia', 'thrainor', 'zara', 'soren', 'mirella', 'malakor', 'nyx']);

  /** Fienderna i bestiariet: alla mallar utom eskortens handelsman, i datans ordning. */
  const BESTIARY = Object.freeze(Object.keys(D.ENEMIES).filter((id) => id !== 'merchant'));

  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const cleared = (g, id) => (g.flags?.dungeons?.[id]?.clears || 0) > 0;
  const sealsDone = (g) => D.STORY.BATTLES.slice(0, g.flags?.storyStep || 0).filter((id) => D.BATTLES[id]?.seal).length;
  const heroes = (g) => Object.values(g.roster || {});

  /**
   * Prestationerna i visningsordning. test(game, rec) är sann när den är uppnådd.
   * Texterna står i locales: chronicle.ach.<id>.title / .text.
   */
  const ACHIEVEMENTS = Object.freeze([
    { id: 'first_victory', test: (g) => (g.stats?.battles || 0) >= 1 },
    { id: 'prologue', test: (g) => (g.flags?.prologueStep ?? 0) >= D.PROLOGUE.length },
    { id: 'first_seal', test: (g) => sealsDone(g) >= 1 },
    { id: 'three_seals', test: (g) => sealsDone(g) >= 3 },
    { id: 'all_seals', test: (g) => !!FOE.story?.isDone(g) },
    { id: 'classic_hero', test: (g) => g.mode === 'classic' && !!FOE.story?.isDone(g) },
    { id: 'promoted', test: (g) => heroes(g).some((u) => D.CLASSES[u.classId]?.tier >= 2) },
    { id: 'bond_a', test: (g) => Object.values(g.supports || {}).some((p) => D.supportRank(p) === 'A') },
    { id: 'full_guild', test: (g) => heroes(g).length >= 15 },
    { id: 'seven_fates', test: (g) => SEVEN.every((id) => g.roster?.[id]) },
    { id: 'bounty_hunter', test: (g) => (g.bounty?.done || 0) >= 10 },
    { id: 'arena_champion', test: (g) => (g.services?.arena?.cleared || 0) >= D.SERVICES.ARENA.ranks.length },
    { id: 'dungeon_delver', test: (g) => Object.keys(D.DUNGEONS).some((id) => cleared(g, id)) },
    { id: 'dungeon_master', test: (g) => Object.entries(D.DUNGEONS).filter(([, d]) => !d.raid).every(([id]) => cleared(g, id)) },
    { id: 'dragon_slayer', test: (g) => Object.entries(D.DUNGEONS).some(([id, d]) => d.raid && cleared(g, id)) },
    { id: 'paragon', test: (g) => heroes(g).some((u) => (u.paragon || 0) >= 1) },
    { id: 'wealthy', test: (g) => (g.gold || 0) >= 10000 },
    { id: 'naturalist', test: (g, rec) => Object.keys(rec.seen).length >= 20 },
    { id: 'bestiary_full', test: (g, rec) => BESTIARY.every((id) => rec.seen[id]) },
  ]);

  /* ---------- Lagringen ---------- */
  /** Tvätta en krönika (ur lagringen eller en importerad fil): okända fiender och prestationer tas bort. */
  function clean(raw) {
    const out = { seen: {}, defeated: {}, ach: {} };
    if (!isObj(raw)) return out;
    for (const k of ['seen', 'defeated']) if (isObj(raw[k])) for (const [id, n] of Object.entries(raw[k])) if (D.ENEMIES[id] && Number.isInteger(n) && n > 0) out[k][id] = n;
    if (isObj(raw.ach)) {
      for (const [id, v] of Object.entries(raw.ach)) {
        if (ACHIEVEMENTS.some((a) => a.id === id) && isObj(v)) out.ach[id] = { day: Number.isInteger(v.day) ? v.day : null, at: typeof v.at === 'string' ? v.at.slice(0, 10) : '' };
      }
    }
    return out;
  }

  let rec = null;
  function load() {
    if (!rec) rec = clean(FOE.storage?.readJSON(KEY, null));
    return rec;
  }
  const save = () => FOE.storage?.writeJSON(KEY, load());

  /* ---------- Bestiariet ---------- */
  const enemiesOf = (b) => (b?.units || []).filter((u) => u.side === 'enemy' && u.kind === 'enemy' && D.ENEMIES[u.ref] && u.ref !== 'merchant');

  /** Striden startar: alla fiender på kartan är mötta. */
  function see(b) {
    const r = load();
    const fresh = [];
    for (const tpl of new Set(enemiesOf(b).map((u) => u.ref))) {
      if (!r.seen[tpl]) fresh.push(tpl);
      r.seen[tpl] = (r.seen[tpl] || 0) + 1;
    }
    save();
    return fresh;
  }

  /** En fiende som dyker upp mitt i striden (förstärkning eller framkallad). */
  function spotted(tpl) {
    if (!D.ENEMIES[tpl] || tpl === 'merchant') return;
    const r = load();
    if (r.seen[tpl]) return;
    r.seen[tpl] = 1;
    save();
  }

  /** Efter en vunnen strid: de fällda fienderna räknas (och alla räknas som mötta). */
  function afterBattle(b) {
    const r = load();
    for (const u of enemiesOf(b)) {
      if (!r.seen[u.ref]) r.seen[u.ref] = 1;
      if (u.alive === false) r.defeated[u.ref] = (r.defeated[u.ref] || 0) + 1;
    }
    save();
  }

  /* ---------- Prestationerna ---------- */
  /** Kontrollera alla prestationer mot sparfilen. Returnerar de nya (id). */
  function check(game) {
    if (!game) return [];
    const r = load();
    const fresh = [];
    for (const a of ACHIEVEMENTS) {
      if (r.ach[a.id]) continue;
      let ok = false;
      try { ok = !!a.test(game, r); } catch { ok = false; }
      if (!ok) continue;
      r.ach[a.id] = { day: Number.isInteger(game.day) ? game.day : null, at: new Date().toISOString().slice(0, 10) };
      fresh.push(a.id);
    }
    if (fresh.length) {
      save();
      for (const id of fresh) notify(id);
      FOE.codex?.refresh?.(); // en öppen spelguide visar de nya stjärnorna direkt
    }
    return fresh;
  }

  /** Notisen: en ruta som glider in längst ned och läses upp. */
  const queue = [];
  let showing = false;
  function notify(id) {
    if (typeof document === 'undefined') return;
    queue.push(id);
    if (!showing) next();
  }
  function next() {
    const box = document.getElementById('chronicle-toast');
    const id = queue.shift();
    if (!box || !id) { showing = false; return; }
    showing = true;
    const { t } = FOE.i18n;
    box.querySelector('.toast__kicker').textContent = t('chronicle.unlocked');
    box.querySelector('.toast__title').textContent = t(`chronicle.ach.${id}.title`);
    box.querySelector('.toast__text').textContent = t(`chronicle.ach.${id}.text`);
    // popover: notisen hamnar överst, även ovanför öppna dialoger (segerrutan m.fl.)
    if (box.showPopover) { try { if (!box.matches(':popover-open')) box.showPopover(); } catch { /* redan öppen */ } } else box.hidden = false;
    box.classList.remove('is-shown');
    void box.offsetWidth;
    box.classList.add('is-shown');
    FOE.audio?.play?.('levelUp');
    FOE.app?.announce?.(`${t('chronicle.unlocked')}: ${t(`chronicle.ach.${id}.title`)}. ${t(`chronicle.ach.${id}.text`)}`);
    setTimeout(() => {
      box.classList.remove('is-shown');
      setTimeout(() => {
        if (box.hidePopover) { try { box.hidePopover(); } catch { /* redan stängd */ } } else box.hidden = true;
        next();
      }, 350);
    }, 4200);
  }

  /** Nollställ bestiariet och krönikan (Inställningar → Sparfil). */
  function reset() {
    rec = { seen: {}, defeated: {}, ach: {} };
    save();
    FOE.codex?.refresh?.();
  }

  /** Krönikan som den följer med en exporterad sparfil. */
  const exportData = () => JSON.parse(JSON.stringify(load()));

  /**
   * Slå ihop en importerad krönika med den som finns: mötta och fällda fiender
   * får det högsta antalet, och en prestation behåller det tidigaste datumet.
   * Returnerar hur många fiender och prestationer som tillkom.
   */
  function merge(raw) {
    const inc = clean(raw);
    const r = load();
    let enemies = 0;
    let achievements = 0;
    for (const k of ['seen', 'defeated']) {
      for (const [id, n] of Object.entries(inc[k])) {
        if (k === 'seen' && !r.seen[id]) enemies += 1;
        r[k][id] = Math.max(r[k][id] || 0, n);
      }
    }
    for (const [id, v] of Object.entries(inc.ach)) {
      if (!r.ach[id]) { r.ach[id] = v; achievements += 1; } else if (v.at && (!r.ach[id].at || v.at < r.ach[id].at)) r.ach[id] = v;
    }
    save();
    FOE.codex?.refresh?.();
    return { enemies, achievements };
  }

  /** Kort sammanfattning: { seen, enemies, done, achievements }. */
  function summary() {
    const r = load();
    return { seen: BESTIARY.filter((id) => r.seen[id]).length, enemies: BESTIARY.length, done: ACHIEVEMENTS.filter((a) => r.ach[a.id]).length, achievements: ACHIEVEMENTS.length };
  }

  FOE.chronicle = {
    BESTIARY, ACHIEVEMENTS,
    get record() { return load(); },
    see, spotted, afterBattle, check, reset, exportData, merge, summary, clean,
  };
})(window.FOE = window.FOE || {});
