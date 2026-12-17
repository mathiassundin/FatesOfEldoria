/**
 * data/camp.js – Lägret (steg 6, tillägget §5, konceptbild 11 och 18, designbeslut 3.7).
 *
 *   SONGS         lägereldsvisor: en musiker (roster.musician) på minst level spelar
 *   MEAL_MAINS    huvudråvaran i en måltid (kött eller fisk) och dess bonus
 *   MEAL_SIDES    valfri tillbehör (bär eller örter) och dess extra bonus
 *   ERRANDS       ärenden för hjältar i reserven: antal vunna strider och fynd
 *   TRAINING      träning (sparring): XP-andel och mätarens steg per vunnen strid
 *   CAMP_SKILLS   ordningen som lägerskills låses upp i med träning
 *   SUPPORT       Support Lite (GDD 5.7): poänggränser och bonusar per rank
 *
 * Förstärkningarna läggs till i FOE.data.BUFFS (data/town.js) med grupperna
 * 'song' och 'meal'. En måltid lagras som { id: 'meal', main, side } och dess
 * effekt räknas fram av buffDef().
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const { ITEMS, ROSTER_BY_ID, SKILLS } = D;
  const f = Object.freeze;

  /* ---------- Visor (konceptbild 18) ----------
   * Varar i 3 vunna strider eller 3 hela dygn (12 tidssteg), det som kommer först
   * (designbeslut rad 8). Högst en visa per dygn. */
  const SONG_DURATION = f({ battles: 3, steps: 12 });
  const SONGS = f({
    hymn:    f({ level: 1, buff: 'song_hymn' }),
    lullaby: f({ level: 5, buff: 'song_lullaby' }),
    march:   f({ level: 8, buff: 'song_march' }),
    ballad:  f({ level: 12, buff: 'song_ballad' }),
  });
  const SONG_ORDER = f(['hymn', 'lullaby', 'march', 'ballad']);
  const SONG_BUFFS = {
    song_hymn:    f({ group: 'song', song: 'hymn', stats: f({ def: 2, res: 2 }) }),
    song_lullaby: f({ group: 'song', song: 'lullaby', regenPct: 15 }),
    song_march:   f({ group: 'song', song: 'march', stats: f({ mov: 1 }), derived: f({ avoid: 5 }) }),
    song_ballad:  f({ group: 'song', song: 'ballad', fate: 1, derived: f({ crit: 5 }) }),
  };
  /** Lägerreaktion när en visa spelas (konceptbild 18: "+10 Support med Lyra"). */
  const SONG_SUPPORT = 10;

  /* ---------- Matlagning (designbeslut 3.4) ----------
   * En huvudråvara (kött eller fisk) och högst ett tillbehör. Måltiden gäller
   * hela truppen i nästa strid och förbrukas vid seger, som tavernans drycker. */
  const MEAL_MAINS = f({
    venison: f({ stats: f({ str: 2 }) }),
    boar:    f({ stats: f({ hp: 5 }) }),
    fowl:    f({ stats: f({ mag: 2 }) }),
    trout:   f({ stats: f({ spd: 2 }) }),
    salmon:  f({ stats: f({ skl: 2 }) }),
    eel:     f({ stats: f({ res: 2 }) }),
  });
  const MEAL_SIDES = f({
    herbs:       f({ stats: f({ hp: 2 }) }),
    heartberry:  f({ stats: f({ hp: 3 }) }),
    dewberry:    f({ regen: 1 }),
    bitterberry: f({ stats: f({ def: 1 }) }),
    emberberry:  f({ stats: f({ str: 1, mag: 1 }) }),
    shadeberry:  f({ derived: f({ avoid: 5 }) }),
  });

  /* ---------- Reserven: träning och ärenden (konceptbild 11) ---------- */
  const TRAINING = f({ xpShare: 0.25, step: 20 });

  /**
   * Läkning mellan striderna: skadorna följer med efter en seger.
   *   restPct / restCap   en vila vid lägerelden (ett tidssteg, gratis) läker restPct %
   *                       av max-HP, men aldrig över restCap %. Gillets vanliga
   *                       övernattning vilar på samma sätt (TOWN.INN).
   *   fallenPct           en hjälte som föll i Casual kommer tillbaka med så mycket HP
   *   reservePct          reserven läker så mycket per vunnen strid: den som vilar upp
   *                       till full HP, den som tränar högst till restCap
   *   Prologens strider börjar alltid med full HP.
   */
  const RECOVERY = f({ restPct: 25, restCap: 75, fallenPct: 25, reservePct: 25 });
  const CAMP_SKILLS = f(['iron_skin', 'life_force', 'resistance', 'fleet_foot', 'fate_focus', 'cardsharp']);
  const MAX_ERRANDS = 3;
  /** Viktade urval för fynd: [id, vikt]. */
  const POOLS = f({
    berry: f([['heartberry', 4], ['dewberry', 3], ['bitterberry', 3], ['emberberry', 1], ['shadeberry', 1]]),
    meat:  f([['venison', 2], ['boar', 1], ['fowl', 2]]),
    fish:  f([['trout', 2], ['salmon', 1], ['eel', 1]]),
  });
  /** loot: [id eller pool, min, max]. forage: Lyra och Faelar hittar 50 % fler (designbeslut 3.4). */
  const ERRANDS = f({
    ore:   f({ battles: 2, loot: f([['iron_ore', 3, 5]]), gold: f([10, 30]) }),
    herbs: f({ battles: 1, loot: f([['herbs', 2, 3], ['berry', 2, 4]]), forage: true }),
    hunt:  f({ battles: 1, loot: f([['meat', 2, 3]]) }),
    fish:  f({ battles: 1, loot: f([['fish', 2, 3]]) }),
    trade: f({ battles: 2, gold: f([40, 80]) }),
  });
  const ERRAND_ORDER = f(['herbs', 'hunt', 'fish', 'ore', 'trade']);

  /* ---------- Platserna runt elden ----------
   * Aktiva truppen (högst 6) sitter på stubbar och stockar: [x %, y %, höjd %]
   * för fötterna i bilden, främre stubbarna först. Höjden kan utelämnas
   * (SEAT_HEIGHT); platser längre bak får en mindre figur. Figurerna vänds mot
   * elden. Reserven och hjältar på ärenden visas bara i panelen (designbeslut 3.7).
   * Varje lägerbild har egna platser, uppmätta på bilden (designbeslut 3.8).
   * Vilken bild en lägereld har står som scene på platsen i data/world.js;
   * utan den, och i gillet i Oakhaven, används camp_scene. */
  const seats = (list) => f(list.map(f));
  const SEATS = seats([[31.4, 85], [66.7, 84], [58.8, 67.5], [35.5, 69], [71.5, 70], [80.3, 76.5]]);
  const SCENES = f({
    camp_scene: f({ seats: SEATS }), // The Green Realm och gillet i Oakhaven
    camp_khazadvorn: f({ seats: seats([[36, 80], [68, 82], [61.5, 61.5, 16], [40, 64.5, 16], [72, 67.5, 16], [91, 78.5]]) }),
    camp_sylvanor: f({ seats: seats([[35, 79], [64.5, 80.5], [58, 62, 16], [40, 64.5, 16], [68.5, 67.5, 16], [89.5, 58, 14]]) }),
    camp_vaelzar: f({ seats: seats([[32.5, 79], [65.5, 80.5], [58, 61, 16], [37, 65, 16], [68.5, 67, 16], [89.5, 61.5, 15]]) }),
  });
  const DEFAULT_SCENE = 'camp_scene';
  const SEAT_HEIGHT = 18;
  const FIRE_X = 50;
  const FORAGERS = f(['lyra', 'faelar']);

  /* ---------- Support Lite (GDD 5.7) ----------
   * Poäng per par i strid (högst perBattle per strid, skrivs in vid seger): +1 när de
   * avslutar spelarfasen bredvid varandra (vid bordet: grannar när rundan slutar), +1
   * när den ena helar eller ger något till den andra, +1 för samarbete (båda träffar
   * samma fiende under samma tur) och +1 när den ena skyddar den andra vid bordet.
   * Utanför strid: visan vid elden (+SONG_SUPPORT) och +1 per vunnen strid när båda
   * vilar i reserven. Bonusen gäller inom 2 rutor
   * från en partner, och den bästa partnern räknas. */
  const SUPPORT = f({
    ranks: f([['C', 10], ['B', 25], ['A', 45]]),
    max: 60,
    perBattle: 5,
    range: 2,
    bonus: f({
      C: f({ hit: 5, avoid: 5 }),
      B: f({ hit: 5, avoid: 5, damage: 1, def: 1 }),
      A: f({ hit: 5, avoid: 5, damage: 1, def: 1, crit: 10, shareFate: true }),
    }),
  });

  /**
   * Lägerelds-samtal när ett par når en ny rank (GDD 5.7): två repliker.
   * Mallarna väljs efter personlighetstaggar (tag gäller den som talar först)
   * eller gemensamt element. Partnerpar (roster.partner) har egna samtal.
   * Texterna: camp.talks.lines.<id>.a och .b ({a} och {b} är namnen).
   */
  const TALKS = f([
    f({ id: 'c_funny', rank: 'C', tag: 'funny' }),
    f({ id: 'c_grumpy', rank: 'C', tag: 'grumpy' }),
    f({ id: 'c_greedy', rank: 'C', tag: 'greedy' }),
    f({ id: 'c_kind', rank: 'C', tag: 'kind' }),
    f({ id: 'c_proud', rank: 'C', tag: 'proud' }),
    f({ id: 'c_calm', rank: 'C', tag: 'calm' }),
    f({ id: 'c_energetic', rank: 'C', tag: 'energetic' }),
    f({ id: 'c_element', rank: 'C', sameElement: true }),
    f({ id: 'c_any', rank: 'C' }),
    f({ id: 'b_loyal', rank: 'B', tag: 'loyal' }),
    f({ id: 'b_clumsy', rank: 'B', tag: 'clumsy' }),
    f({ id: 'b_smart', rank: 'B', tag: 'smart' }),
    f({ id: 'b_mysterious', rank: 'B', tag: 'mysterious' }),
    f({ id: 'b_fierce', rank: 'B', tag: 'fierce' }),
    f({ id: 'b_naive', rank: 'B', tag: 'naive' }),
    f({ id: 'b_sarcastic', rank: 'B', tag: 'sarcastic' }),
    f({ id: 'b_element', rank: 'B', sameElement: true }),
    f({ id: 'b_any', rank: 'B' }),
    f({ id: 'a_noble', rank: 'A', tag: 'noble' }),
    f({ id: 'a_protective', rank: 'A', tag: 'protective' }),
    f({ id: 'a_greedy', rank: 'A', tag: 'greedy' }),
    f({ id: 'a_grumpy', rank: 'A', tag: 'grumpy' }),
    f({ id: 'a_funny', rank: 'A', tag: 'funny' }),
    f({ id: 'a_stoic', rank: 'A', tag: 'stoic' }),
    f({ id: 'a_element', rank: 'A', sameElement: true }),
    f({ id: 'a_any', rank: 'A' }),
  ]);
  /** Handskrivna samtal för partnerparen (camp.talks.lines.<par>_<rank>). */
  const PARTNER_TALKS = f(['aldric_aurelia', 'elowen_malakor']);

  /* ---------- Förstärkningar ---------- */
  D.BUFFS = f({ ...D.BUFFS, ...SONG_BUFFS, meal: f({ group: 'meal' }) });

  const addInto = (into, from) => { for (const [k, v] of Object.entries(from || {})) into[k] = (into[k] || 0) + v; };

  /** Måltidens samlade effekt (huvudråvara + tillbehör). */
  function mealDef(main, side) {
    const m = MEAL_MAINS[main];
    if (!m) return null;
    const s = side ? MEAL_SIDES[side] : null;
    if (side && !s) return null;
    const stats = {};
    const derived = {};
    addInto(stats, m.stats);
    addInto(stats, s?.stats);
    addInto(derived, m.derived);
    addInto(derived, s?.derived);
    return { group: 'meal', stats, derived, regen: (m.regen || 0) + (s?.regen || 0) };
  }

  /** Effekten för en post i game.buffs: { id } eller { id: 'meal', main, side }. */
  function buffDef(entry) {
    if (!entry || typeof entry !== 'object') return null;
    if (entry.id === 'meal') return mealDef(entry.main, entry.side);
    return D.BUFFS[entry.id] || null;
  }

  const supportKey = (a, b) => [a, b].sort().join('_');
  /** Rank för ett antal supportpoäng: null, 'C', 'B' eller 'A'. */
  function supportRank(points) {
    let rank = null;
    for (const [r, min] of SUPPORT.ranks) if ((points || 0) >= min) rank = r;
    return rank;
  }
  const rankMin = (rank) => SUPPORT.ranks.find(([r]) => r === rank)?.[1] ?? Infinity;

  // Kontroller vid uppstart
  for (const [id, s] of Object.entries(SONGS)) if (!D.BUFFS[s.buff] || !SONG_ORDER.includes(id)) throw new Error(`Visa ${id}: okänd buff`);
  for (const id of [...Object.keys(MEAL_MAINS), ...Object.keys(MEAL_SIDES)]) if (ITEMS[id]?.category !== 'material') throw new Error(`Måltid: okänt material ${id}`);
  for (const id of CAMP_SKILLS) if (SKILLS[id]?.unlock?.type !== 'camp') throw new Error(`Lägerskill ${id} låses inte upp i lägret`);
  for (const id of FORAGERS) if (!ROSTER_BY_ID[id]) throw new Error(`Okänd hjälte ${id}`);
  for (const [id, e] of Object.entries(ERRANDS)) {
    if (!ERRAND_ORDER.includes(id)) throw new Error(`Ärende ${id} saknas i ordningen`);
    for (const [what] of e.loot || []) if (!POOLS[what] && ITEMS[what]?.category !== 'material') throw new Error(`Ärende ${id}: okänt fynd ${what}`);
  }
  for (const list of Object.values(POOLS)) for (const [id] of list) if (ITEMS[id]?.category !== 'material') throw new Error(`Okänt material i urval: ${id}`);
  for (const pair of PARTNER_TALKS) {
    const [a, b] = pair.split('_');
    if (ROSTER_BY_ID[a]?.partner !== b || supportKey(a, b) !== pair) throw new Error(`Partnerpar ${pair} stämmer inte med rostern`);
  }
  for (const [id, s] of Object.entries(SCENES)) {
    if (s.seats.length < D.MAX_ACTIVE_PARTY) throw new Error(`Lägret ${id} har för få platser runt elden`);
    for (const [x, y, h = SEAT_HEIGHT] of s.seats) if (x < 0 || x > 100 || y < h || y > 100) throw new Error(`Lägret ${id}: plats utanför bilden`);
  }
  for (const [id, n] of Object.entries(D.WORLD?.NODES || {})) if (n.kind === 'camp' && n.scene && !SCENES[n.scene]) throw new Error(`Lägereld ${id}: okänd lägerbild ${n.scene}`);
  for (const r of ['C', 'B', 'A']) if (!TALKS.some((x) => x.rank === r && !x.tag && !x.sameElement)) throw new Error(`Samtal saknar reserv för rank ${r}`);

  Object.assign(D, {
    CAMP: f({
      SONGS, SONG_ORDER, SONG_DURATION, SONG_SUPPORT, MEAL_MAINS, MEAL_SIDES,
      TRAINING, RECOVERY, CAMP_SKILLS, MAX_ERRANDS, POOLS, ERRANDS, ERRAND_ORDER, FORAGERS,
      SEATS, SCENES, DEFAULT_SCENE, SEAT_HEIGHT, FIRE_X,
      SUPPORT, TALKS, PARTNER_TALKS,
    }),
    buffDef, mealDef, supportRank, rankMin,
  });
})(window.FOE = window.FOE || {});
