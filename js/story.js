/**
 * story.js – Huvudstoryn "De fem sigillen" (steg 9, data/story.js, designbeslut 3.12).
 *
 * game.flags.storyStep räknar avklarade storystrider. Nästa strid står på en
 * plats på världskartan, och när truppen är där startas den från platskortet.
 * När den sista striden är vunnen sätts flags.storyDone: hela världen öppnar
 * och dungeonerna skalar med truppen (endgame, steg 8).
 *
 * Regionerna (fråga 18): The Green Realm och The Elderwoods är öppna efter
 * prologen. The Wild Peaks och The Ashen Wastes öppnar när storyn når dem
 * (STORY.GATES). En stängd region syns och går att läsa om, men inte resa in i.
 * Står truppen redan där (en äldre sparfil) kan den röra sig inom regionen och ut.
 *
 * Städerna: Oakhaven är alltid öppen. Dravkhar, Irondeep, Sylvanor och Vael-Zar
 * öppnar sina portar när storystriden där är vunnen (opens i data/story.js).
 *
 * Utvecklarverktyget (foe.unlock i js/dev.js) kan öppna regioner och städer i
 * förväg utan att röra storyn: flags.devOpen = true (allt) eller
 * { regions: [...], towns: [...] }.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const { BATTLES } = D;
  const { BATTLES: ORDER, GATES, CHAPTERS } = D.STORY;
  const NODES = D.WORLD.NODES;

  const prologueDone = (game) => !FOE.game.nextStoryBattle(game);
  const step = (game) => Math.min(ORDER.length, Math.max(0, game.flags?.storyStep ?? 0));
  const isDone = (game) => !!game.flags?.storyDone || step(game) >= ORDER.length;
  /** Öppnad i förväg med utvecklarverktyget (foe.unlock)? */
  const devOpen = (game, kind, id) => game.flags?.devOpen === true || !!game.flags?.devOpen?.[kind]?.includes(id);

  /** Nästa storystrid (id) efter prologen, eller null (prologen pågår eller storyn är klar). */
  function next(game) {
    if (!prologueDone(game) || isDone(game)) return null;
    return ORDER[step(game)];
  }

  /** Kapitlet just nu: 0 = prologen, 1–5, och CHAPTERS + 1 när storyn är klar. */
  function chapter(game) {
    if (!prologueDone(game)) return 0;
    if (isDone(game)) return CHAPTERS + 1;
    return BATTLES[ORDER[step(game)]].chapter;
  }

  /** Strider som hör till ett kapitel, i ordning. */
  const battlesOf = (ch) => ORDER.filter((id) => BATTLES[id].chapter === ch);

  /** { done, total } för kapitlet just nu (uppdragstavlan och kartans uppdragsruta). */
  function progress(game) {
    const ch = chapter(game);
    const ids = battlesOf(ch);
    const done = ids.filter((id) => ORDER.indexOf(id) < step(game)).length;
    return { chapter: ch, done, total: ids.length };
  }

  /** Är regionen öppen? */
  function regionOpen(game, region) {
    if (isDone(game) || !GATES[region] || devOpen(game, 'regions', region)) return true;
    return step(game) >= ORDER.indexOf(GATES[region]);
  }

  /**
   * Kan truppen resa till platsen? Returnerar null eller regionen som är stängd.
   * Inom en stängd region där truppen redan står går det att röra sig (äldre sparfiler).
   */
  function lockOf(game, nodeId) {
    const region = NODES[nodeId].region;
    if (regionOpen(game, region)) return null;
    if (NODES[game.location]?.region === region) return null;
    return region;
  }

  /**
   * Är dungeonen stängd av storyn (opens i data/dungeons.js, t.ex. Blackfang Hollow efter
   * kapitel 1:s första strid)? Returnerar null eller strid-id:t som först måste vinnas.
   * Regionens spärr (lockOf) gäller som vanligt ovanpå.
   */
  function dungeonLock(game, nodeId) {
    const opens = D.DUNGEONS?.[nodeId]?.opens;
    if (!opens || isDone(game) || devOpen(game, 'dungeons', nodeId)) return null;
    return prologueDone(game) && ORDER.indexOf(opens) < step(game) ? null : opens;
  }

  /** Har staden öppnat sina portar (stadsvyn)? */
  function townOpen(game, nodeId) {
    if (nodeId === 'oakhaven' || NODES[nodeId]?.home) return true;
    if (NODES[nodeId]?.kind !== 'town' || !D.TOWN?.SQUARES[nodeId]) return false;
    if (isDone(game) || devOpen(game, 'towns', nodeId)) return true;
    const id = ORDER.find((x) => BATTLES[x].opens === nodeId);
    return !!id && ORDER.indexOf(id) < step(game);
  }

  /** Storystriden som väntar på den här platsen, eller null. */
  function battleAt(game, nodeId) {
    const id = next(game);
    return id && BATTLES[id].at === nodeId ? id : null;
  }

  /**
   * Efter en vunnen storystrid (js/battle.js applyVictory): nästa steg, och vad
   * som öppnade. Returnerar { chapterDone, regions, town, done }.
   */
  function afterVictory(game, battleId) {
    const i = ORDER.indexOf(battleId);
    if (i < 0 || i !== step(game)) return null;
    const def = BATTLES[battleId];
    const openBefore = Object.keys(GATES).filter((r) => regionOpen(game, r));
    game.flags.storyStep = i + 1;
    const done = game.flags.storyStep >= ORDER.length;
    if (done) game.flags.storyDone = true;
    const regions = Object.keys(GATES).filter((r) => regionOpen(game, r) && !openBefore.includes(r));
    const following = ORDER[i + 1];
    // senaste resultatet: spelledaren berättar om det på kartan (js/worldScreen.js)
    return (api.last = {
      chapter: def.chapter,
      chapterDone: done || BATTLES[following].chapter !== def.chapter,
      regions,
      town: def.opens || null,
      next: following || null,
      done,
    });
  }

  /** Kontroll av sparfilens storyflaggor (js/game.js validateGame). */
  function validate(g, err) {
    const fl = g.flags || {};
    if (fl.storyStep != null && !(Number.isInteger(fl.storyStep) && fl.storyStep >= 0 && fl.storyStep <= ORDER.length)) err('invalid storyStep');
    const dv = fl.devOpen;
    if (dv != null && dv !== true) {
      const okList = (a, ok) => a == null || (Array.isArray(a) && a.every(ok));
      if (typeof dv !== 'object' || !okList(dv.regions, (r) => !!D.WORLD.REGIONS[r]) || !okList(dv.towns, (n) => NODES[n]?.kind === 'town')) err('invalid devOpen');
    }
  }

  /** Äldre sparfiler (före steg 9): storyn börjar på kapitel 1 när prologen är klar. */
  function migrate(g) {
    if (!g.flags || typeof g.flags !== 'object') return;
    if (!Number.isInteger(g.flags.storyStep)) g.flags.storyStep = 0;
    if (g.flags.storyStep >= ORDER.length) g.flags.storyDone = true;
    // Hjältar som ansluter efter en storystrid (t.ex. Aurelia och Thrainor i kapitel 4,
    // tillagda i 0.11): äldre sparfiler som redan klarat striden får dem i efterhand.
    if (g.roster && typeof g.roster === 'object' && Array.isArray(g.party)) {
      for (const id of ORDER.slice(0, step(g))) {
        // aldrig den som fallit i Classic (permadöden gäller även här)
        for (const ref of BATTLES[id]?.rewards?.recruit || []) if (!FOE.game.hasMet(g, ref)) FOE.game.recruit(g, ref);
      }
    }
  }

  const api = {
    last: null,
    ORDER, CHAPTERS,
    next, chapter, battlesOf, progress, step, isDone, regionOpen, lockOf, dungeonLock, townOpen, battleAt, afterVictory, validate, migrate,
  };
  FOE.story = api;
})(window.FOE = window.FOE || {});
