/**
 * game.js – Spelets datamodell (gameState) och regler som inte kräver strid:
 * karaktärer, stats, XP/level up, klassbyte, vapenranker, utrustning,
 * skills, förrådskista och validering av sparfiler.
 *
 * gameState är rena JSON-data så att den kan sparas i localStorage och
 * exporteras som .json utan omvandling.
 */
(function (FOE) {
  'use strict';

  const D = FOE.data;
  const {
    CLASSES, ITEMS, SKILLS, ROSTER_BY_ID, STAT_KEYS, CAPS, LEVELS, RANKS, RANK_EXP,
    SLOT_OF, EQUIP_SLOTS, CONSUMABLE_SLOTS, CONVOY_CAPACITY, STARTING_PARTY, MAX_ACTIVE_PARTY,
    MELEE_TYPES, MAGIC_TYPES, UPGRADE, ELEMENTS,
  } = D;

  const SAVE_FORMAT = 'fates-of-eldoria-save';
  /** Version 2 (steg 3): storyflaggan prologueStep och en pågående strid (battle). */
  const SAVE_VERSION = 2;
  const MODES = Object.freeze(['classic', 'casual']);
  /** Stridsläge (låst per äventyr): rutnätet (js/battle.js) eller bordet (js/tableBattle.js). */
  const COMBATS = Object.freeze(['tactical', 'table']);
  const TIMES = Object.freeze(['dawn', 'day', 'dusk', 'night']);
  const WEATHERS = Object.freeze(['clear', 'rain', 'fog', 'snow']);
  /** Element-skills låses upp när karaktären når den här nivån. */
  const ELEMENT_SKILL_LEVEL = 5;

  /* ---------- Föremål ---------- */
  function makeItem(state, id, qty = 1) {
    const def = ITEMS[id];
    if (!def) throw new Error(`Okänt föremål: ${id}`);
    const item = { uid: state.nextUid++, id };
    if (def.category === 'weapon') {
      item.uses = def.uses;
      item.plus = 0;
    }
    if (def.stack) item.qty = qty;
    return item;
  }

  /** Lägg ett föremål i förrådskistan. Förbrukningsvaror staplas. Returnerar false om kistan är full. */
  function convoyAdd(state, item) {
    const def = ITEMS[item.id];
    if (def.stack) {
      const stack = state.convoy.find((c) => c.id === item.id);
      if (stack) {
        stack.qty = Math.min(def.stack, stack.qty + (item.qty || 1));
        return true;
      }
    }
    if (state.convoy.length >= CONVOY_CAPACITY) return false;
    state.convoy.push(item);
    return true;
  }

  function convoyTake(state, uid) {
    const i = state.convoy.findIndex((c) => c.uid === uid);
    return i < 0 ? null : state.convoy.splice(i, 1)[0];
  }

  function addMaterial(state, id, qty = 1) {
    if (ITEMS[id]?.category !== 'material') throw new Error(`Inte ett material: ${id}`);
    state.materials[id] = Math.min(ITEMS[id].stack, (state.materials[id] || 0) + qty);
  }

  /** Effektiva vapenvärden inklusive uppgradering (+1 … +5). */
  function weaponStats(item) {
    const def = ITEMS[item.id];
    const plus = item.plus || 0;
    return {
      ...def,
      mt: def.mt + plus * UPGRADE.perLevel.mt,
      crit: def.crit + plus * UPGRADE.perLevel.crit,
    };
  }

  /* ---------- Vapenranker ---------- */
  const rankIndex = (rank) => RANKS.indexOf(rank);

  function rankOf(exp) {
    let rank = 'E';
    for (const r of RANKS) if (exp >= RANK_EXP[r]) rank = r;
    return rank;
  }

  function rankProgress(exp) {
    const rank = rankOf(exp);
    const next = RANKS[rankIndex(rank) + 1];
    if (!next) return { rank, next: null, pct: 100 };
    const from = RANK_EXP[rank];
    const to = RANK_EXP[next];
    return { rank, next, pct: Math.floor(((exp - from) / (to - from)) * 100) };
  }

  /** Ge vapen-EXP. Returnerar den nya ranken om den höjdes, annars null. */
  function addWeaponExp(unit, type, amount) {
    if (!(type in unit.weaponExp)) return null;
    const before = rankOf(unit.weaponExp[type]);
    unit.weaponExp[type] = Math.min(RANK_EXP.S, unit.weaponExp[type] + amount);
    const after = rankOf(unit.weaponExp[type]);
    return after !== before ? after : null;
  }

  /* ---------- Karaktärer ---------- */
  function createUnit(state, charId) {
    const def = ROSTER_BY_ID[charId];
    if (!def) throw new Error(`Okänd karaktär: ${charId}`);
    const cls = CLASSES[def.classId];

    const weaponExp = {};
    for (const type of cls.weapons) weaponExp[type] = RANK_EXP[def.ranks[type] || 'E'];

    const unit = {
      id: def.id,
      classId: def.classId,
      level: def.level,
      xp: 0,
      stats: { ...def.base },
      hp: def.base.hp,
      weaponExp,
      equipment: Object.fromEntries(EQUIP_SLOTS.map((s) => [s, null])),
      consumables: Array(CONSUMABLE_SLOTS).fill(null),
      skills: { slotA: def.startSkills?.[0] || null, slotB: def.startSkills?.[1] || null },
      unlockedSkills: [...(def.startSkills || [])],
      paragon: 0,
      alive: true,
    };

    for (const [slot, itemId] of Object.entries(def.equipment)) {
      const item = makeItem(state, itemId);
      const check = canEquip(unit, ITEMS[itemId]);
      if (!check.ok) throw new Error(`${charId} kan inte bära ${itemId}: ${check.reason}`);
      unit.equipment[slot] = item;
    }
    def.consumables.forEach((itemId, i) => { unit.consumables[i] = makeItem(state, itemId, 1); });
    unit.hp = getStats(unit).hp; // full HP, inklusive bonusar från skills och utrustning
    return unit;
  }

  const classOf = (unit) => CLASSES[unit.classId];
  const tierOf = (unit) => classOf(unit).tier;

  /**
   * Alla aktiva skill-id:n för en enhet (signatur + Slot A/B). Fiender har ingen
   * post i rostern; deras eventuella skill ligger direkt på enheten (unit.signature).
   */
  function activeSkills(unit) {
    const signature = ROSTER_BY_ID[unit.id]?.signature ?? unit.signature ?? null;
    return [signature, unit.skills?.slotA, unit.skills?.slotB, hasSlotC(unit) ? unit.skills?.slotC : null].filter(Boolean);
  }

  /* ---------- Paragon (steg 8, designbeslut 3.11) ----------
   * På nivå 40 (Tier 2) fyller XP:n en Paragon-mätare i stället (unit.paragonXp). Varje full
   * mätare höjer unit.paragon med 1 och ger +1 i nästa stat i PARAGON.ORDER (HP +2). Nivån
   * nollställs aldrig. Första gången öppnas en tredje skill-plats (Slot C). */
  const paragonOpen = (unit) => CLASSES[unit.classId]?.tier === 2 && unit.level >= LEVELS.MAX_LEVEL;
  const hasSlotC = (unit) => (unit.paragon || 0) >= 1;
  /** Statbonusen från Paragon-nivåerna. */
  function paragonBonus(unit) {
    const P = D.PARAGON;
    const out = {};
    for (let i = 0; i < (unit.paragon || 0); i++) {
      const k = P.ORDER[i % P.ORDER.length];
      out[k] = (out[k] || 0) + (k === 'hp' ? P.hpPerStep : 1);
    }
    return out;
  }
  /** Kan enheten få XP (nivåer, eller Paragon på nivå 40)? */
  const canGainXp = (unit) => !isLevelCapped(unit) || (paragonOpen(unit) && (unit.paragon || 0) < D.PARAGON.max);

  /**
   * Stats inklusive utrustning och statiska skill-bonusar. unit.tempBonus är
   * stridens förstärkningar (tavernans drycker, js/battle.js) och finns bara
   * på kopian av hjälten i striden.
   */
  function getStats(unit) {
    const out = { ...unit.stats, mov: classOf(unit).mov };
    const add = (bonus) => {
      if (!bonus) return;
      for (const [k, v] of Object.entries(bonus)) if (k in out) out[k] += v;
    };
    for (const slot of EQUIP_SLOTS) {
      const item = unit.equipment[slot];
      if (item) add(ITEMS[item.id].bonus);
    }
    for (const id of activeSkills(unit)) add(SKILLS[id].stats);
    if (unit.paragon) add(paragonBonus(unit));
    add(unit.tempBonus?.stats);
    for (const k of Object.keys(out)) out[k] = Math.max(0, out[k]);
    out.hp = Math.max(1, out.hp);
    return out;
  }

  /**
   * Bara händerna: en hjälte vars vapen gått sönder (eller saknas) slåss ändå,
   * men svagt – halva STR utan Mt, låg träff, ingen crit, bara intill (räckvidd 1).
   * Ingen vapen-EXP och inget slitage. Ett tappat vapen (fumble) räknas inte.
   */
  const UNARMED = Object.freeze({ type: 'unarmed', mt: 0, hit: 60, crit: 0, range: [1, 1] });

  /**
   * Härledda stridsvärden (utan terräng och motståndare): attack, träff, crit, undvikande.
   * opts.unarmed: räkna med händerna när vapen saknas (striden avgör när det gäller).
   */
  function getDerived(unit, { unarmed = false } = {}) {
    const s = getStats(unit);
    const weaponItem = unit.equipment.weapon;
    const w = weaponItem ? weaponStats(weaponItem) : null;
    const fist = !w && unarmed;
    const extra = { hit: 0, avoid: 0, crit: 0, damage: 0 };
    const addExtra = (bonus) => { if (bonus) for (const k of Object.keys(extra)) extra[k] += bonus[k] || 0; };
    for (const id of activeSkills(unit)) {
      const eff = SKILLS[id].effect;
      if (eff && !eff.when) addExtra(eff.bonus);
    }
    // handskar och skor (Hit/Avoid) och stridens förstärkningar
    for (const slot of EQUIP_SLOTS) addExtra(unit.equipment[slot] && ITEMS[unit.equipment[slot].id].derived);
    addExtra(unit.tempBonus?.derived);
    const isStaff = w?.type === 'staff';
    const isMagic = w && MAGIC_TYPES.includes(w.type);
    return {
      stats: s,
      weapon: w,
      attack: fist ? Math.floor(s.str / 2) + extra.damage : !w || isStaff ? null : (isMagic ? s.mag : s.str) + w.mt + extra.damage,
      hit: fist ? UNARMED.hit + s.skl * 2 + Math.floor(s.lck / 2) + extra.hit : !w || isStaff ? null : w.hit + s.skl * 2 + Math.floor(s.lck / 2) + extra.hit,
      crit: fist ? UNARMED.crit : !w || isStaff ? null : w.crit + Math.floor(s.skl / 2) + extra.crit,
      avoid: s.spd * 2 + s.lck + extra.avoid,
      critAvoid: s.lck,
      range: fist ? UNARMED.range : w ? (w.rangeMagHalf ? [1, Math.max(1, Math.floor(s.mag / 2))] : w.range) : null,
      heal: isStaff && w.heal ? w.heal + Math.floor(s.mag / 2) : null,
    };
  }

  /* ---------- XP, level up och klassbyte ---------- */
  function maxLevelFor(unit) {
    return tierOf(unit) === 1 ? LEVELS.TIER1_MAX_LEVEL : LEVELS.MAX_LEVEL;
  }

  /** Tier 1 på nivå 20 får ingen XP förrän klassbytet (designbeslut §1 rad 5). */
  function isLevelCapped(unit) {
    return unit.level >= maxLevelFor(unit);
  }

  function xpBonusPct(unit) {
    return EQUIP_SLOTS.reduce((sum, slot) => {
      const item = unit.equipment[slot];
      return sum + (item ? ITEMS[item.id].xpBonus || 0 : 0);
    }, 0);
  }

  /** Slå tillväxt för en level up. Garanterar minst +1 i någon stat. */
  function rollGrowth(unit, rng = Math.random) {
    const def = ROSTER_BY_ID[unit.id];
    const caps = CAPS[tierOf(unit)];
    const gains = {};
    for (const k of STAT_KEYS) {
      const g = def.growth[k];
      let inc = Math.floor(g / 100) + (rng() * 100 < g % 100 ? 1 : 0);
      inc = Math.min(inc, caps[k] - unit.stats[k]);
      if (inc > 0) gains[k] = inc;
    }
    if (Object.keys(gains).length === 0) {
      const best = [...STAT_KEYS]
        .filter((k) => unit.stats[k] < caps[k])
        .sort((a, b) => def.growth[b] - def.growth[a])[0];
      if (best) gains[best] = 1;
    }
    for (const [k, v] of Object.entries(gains)) unit.stats[k] += v;
    if (gains.hp) unit.hp += gains.hp;
    return gains;
  }

  /** XP som krävs från nivå level till nästa (LEVELS.XP_CURVE: 100, 175, 350, 625 …). */
  function xpToNext(level) {
    const { base, step, accel } = LEVELS.XP_CURVE;
    const n = Math.max(0, level - 1);
    return base + step * n + accel * n * (n - 1);
  }

  /** Hur många XP en XP-enhet är värd på en nivå (1 på nivå 1, sedan växande). */
  function xpScale(level) {
    const { base, slowdown } = LEVELS.XP_CURVE;
    return xpToNext(level) / (base * (1 + (Math.max(1, level) - 1) / slowdown));
  }

  /** XP efter föremålens XP-bonus (xpBonus i procent). */
  function withXpBonus(unit, amount) {
    return Math.max(0, Math.floor(amount * (1 + xpBonusPct(unit) / 100)));
  }

  /** XP-enheter (strid, resa) omräknade till XP för hjältens nivå, med föremålens bonus. */
  function xpReward(unit, units) {
    return withXpBonus(unit, units * xpScale(unit.level));
  }

  /**
   * Lägg till XP och rulla nya nivåer (xpToNext per nivå). Returnerar
   * { gained, levels: [{level, gains}], capped }.
   *   bonus: false när beloppet redan har föremålens XP-bonus (striden sparar XP med
   *          bonus och betalar ut vid segern)
   *   scale: true när beloppet är XP-enheter som ska räknas om efter nivån (xpScale)
   */
  function gainXp(unit, amount, rng = Math.random, { bonus = true, scale = false } = {}) {
    if (scale) amount *= xpScale(unit.level);
    const result = { gained: 0, levels: [], capped: false };
    if (paragonOpen(unit)) return gainParagon(unit, amount, bonus, result);
    if (isLevelCapped(unit)) {
      unit.xp = 0;
      result.capped = true;
      return result;
    }
    const gained = bonus ? withXpBonus(unit, amount) : Math.max(0, Math.floor(amount));
    result.gained = gained;
    unit.xp += gained;
    const maxBefore = getStats(unit).hp;
    while (unit.xp >= xpToNext(unit.level) && !isLevelCapped(unit)) {
      unit.xp -= xpToNext(unit.level);
      unit.level += 1;
      result.levels.push({ level: unit.level, gains: rollGrowth(unit, rng) });
    }
    // en ny nivå läker inte, men ökningen av max-HP läggs på (skadorna följer med)
    if (result.levels.length && unit.hp > 0) unit.hp = Math.min(getStats(unit).hp, unit.hp + Math.max(0, getStats(unit).hp - maxBefore));
    if (isLevelCapped(unit)) {
      unit.xp = 0;
      result.capped = true;
    }
    return result;
  }

  /** XP på nivå 40 fyller Paragon-mätaren. result.paragon = nya Paragon-nivåer [{ level, stat }]. */
  function gainParagon(unit, amount, bonus, result) {
    const P = D.PARAGON;
    result.capped = true;
    result.paragon = [];
    unit.xp = 0;
    if ((unit.paragon || 0) >= P.max) { unit.paragonXp = 0; return result; }
    const gained = bonus ? withXpBonus(unit, amount) : Math.max(0, Math.floor(amount));
    result.gained = gained;
    const maxBefore = getStats(unit).hp;
    unit.paragonXp = (unit.paragonXp || 0) + gained;
    while (unit.paragonXp >= P.xp && (unit.paragon || 0) < P.max) {
      unit.paragonXp -= P.xp;
      unit.paragon = (unit.paragon || 0) + 1;
      const stat = P.ORDER[(unit.paragon - 1) % P.ORDER.length];
      result.paragon.push({ level: unit.paragon, stat, slotC: unit.paragon === 1 });
      if (unit.paragon === 1 && unit.skills && !('slotC' in unit.skills)) unit.skills.slotC = null;
    }
    if (unit.paragon >= P.max) unit.paragonXp = 0;
    if (result.paragon.length && unit.hp > 0) unit.hp = Math.min(getStats(unit).hp, unit.hp + Math.max(0, getStats(unit).hp - maxBefore));
    return result;
  }

  function promotionOptions(unit) {
    const cls = classOf(unit);
    if (cls.tier !== 1 || unit.level < LEVELS.PROMOTION_MIN_LEVEL) return [];
    return cls.promotesTo.slice();
  }

  /**
   * Klassbyte till Tier 2. Nivån hoppar till 21 (Tier 2 nivå 1): den som byter
   * tidigt avstår resterande Tier 1-nivåer, som i Fire Emblem.
   * Master Seal dras av av anroparen (Lägret/Battle Prep).
   */
  function promote(unit, targetId) {
    if (!promotionOptions(unit).includes(targetId)) throw new Error(`${unit.id} kan inte bli ${targetId}`);
    const target = CLASSES[targetId];
    const caps = CAPS[2];
    const gains = {};
    for (const k of STAT_KEYS) {
      const inc = Math.min(target.promo[k], caps[k] - unit.stats[k]);
      if (inc > 0) {
        unit.stats[k] += inc;
        gains[k] = inc;
      }
    }
    unit.hp = unit.stats.hp;
    unit.classId = targetId;
    unit.level = LEVELS.TIER1_MAX_LEVEL + 1;
    unit.xp = 0;
    for (const type of target.weapons) if (!(type in unit.weaponExp)) unit.weaponExp[type] = RANK_EXP.E;
    return gains;
  }

  /* ---------- Utrustning ---------- */
  const classHas = (cls, types) => cls.weapons.some((w) => types.includes(w));

  /** Kan enheten bära föremålet? { ok, reason } där reason är en i18n-nyckel under equip.reasons. */
  function canEquip(unit, def) {
    const cls = classOf(unit);
    switch (def.category) {
      case 'weapon': {
        if (!cls.weapons.includes(def.type)) return { ok: false, reason: 'wrongType' };
        const rank = rankOf(unit.weaponExp[def.type] ?? 0);
        if (rankIndex(rank) < rankIndex(def.rank)) return { ok: false, reason: 'rankTooLow', rank: def.rank };
        return { ok: true };
      }
      case 'shield':
        return classHas(cls, MELEE_TYPES) ? { ok: true } : { ok: false, reason: 'noShield' };
      case 'focus':
        return classHas(cls, [...MAGIC_TYPES, 'staff']) ? { ok: true } : { ok: false, reason: 'noFocus' };
      case 'armor':
      case 'helmet':
      case 'pants':
      case 'gloves':
      case 'boots':
        // tunga varianter (plåt, järnhjälm, stålhandskar) kräver en närstridsklass
        return !def.heavy || classHas(cls, MELEE_TYPES) ? { ok: true } : { ok: false, reason: 'tooHeavy' };
      case 'ring':
      case 'necklace':
      case 'consumable':
        return { ok: true };
      default:
        return { ok: false, reason: 'notEquippable' };
    }
  }

  /** Ta ett föremål ur förrådskistan och utrusta det. Det gamla går tillbaka till kistan. */
  function equipFromConvoy(state, unit, uid) {
    const item = state.convoy.find((c) => c.uid === uid);
    if (!item) return { ok: false, reason: 'missing' };
    const def = ITEMS[item.id];
    const slot = SLOT_OF[def.category];
    if (!slot) return { ok: false, reason: 'notEquippable' };
    const check = canEquip(unit, def);
    if (!check.ok) return check;
    convoyTake(state, uid);
    const old = unit.equipment[slot];
    unit.equipment[slot] = item;
    if (old) convoyAdd(state, old);
    if (slot !== 'weapon') clampHp(unit);
    return { ok: true, slot };
  }

  function unequip(state, unit, slot) {
    const item = unit.equipment[slot];
    if (!item) return { ok: false, reason: 'empty' };
    if (!convoyAdd(state, item)) return { ok: false, reason: 'convoyFull' };
    unit.equipment[slot] = null;
    clampHp(unit);
    return { ok: true };
  }

  /** Lägg en förbrukningsvara (hela stapeln) i en av de 3 platserna. */
  function equipConsumable(state, unit, uid, index) {
    const item = state.convoy.find((c) => c.uid === uid);
    if (!item || ITEMS[item.id].category !== 'consumable') return { ok: false, reason: 'notEquippable' };
    if (index < 0 || index >= CONSUMABLE_SLOTS) return { ok: false, reason: 'notEquippable' };
    convoyTake(state, uid);
    const old = unit.consumables[index];
    unit.consumables[index] = item;
    if (old) convoyAdd(state, old);
    return { ok: true };
  }

  function unequipConsumable(state, unit, index) {
    const item = unit.consumables[index];
    if (!item) return { ok: false, reason: 'empty' };
    if (!convoyAdd(state, item)) return { ok: false, reason: 'convoyFull' };
    unit.consumables[index] = null;
    return { ok: true };
  }

  function clampHp(unit) {
    unit.hp = Math.min(unit.hp, getStats(unit).hp);
  }

  /* ---------- Läkning mellan striderna (designbeslut 3.10) ---------- */
  const livingHeroes = (state) => Object.values(state.roster).filter((u) => u.alive !== false);

  /**
   * Vila: varje levande hjälte läker pct % av max-HP, men aldrig över cap %
   * (den som redan har mer behåller det). Returnerar [{ id, from, to }] för dem som läkte.
   */
  function restHeal(state, { pct = D.CAMP.RECOVERY.restPct, cap = D.CAMP.RECOVERY.restCap } = {}) {
    return livingHeroes(state).map((u) => healUnit(u, pct, cap)).filter(Boolean);
  }

  /** Läk en hjälte pct % av max-HP, högst till cap %. Returnerar { id, from, to } eller null. */
  function healUnit(u, pct, cap = 100) {
    const max = getStats(u).hp;
    const top = Math.ceil((max * cap) / 100);
    if (u.hp >= top || u.hp <= 0) return null;
    const from = u.hp;
    u.hp = Math.min(top, u.hp + Math.ceil((max * pct) / 100));
    return { id: u.id, from, to: u.hp };
  }

  /** Full HP för alla levande hjältar. Returnerar [{ id, from, to }] för dem som läkte. */
  function healAll(state) {
    const out = [];
    for (const u of livingHeroes(state)) {
      const max = getStats(u).hp;
      if (u.hp < max) out.push({ id: u.id, from: u.hp, to: max });
      u.hp = max;
    }
    return out;
  }

  /** Hjältar (levande) som inte har full HP. */
  const hurtHeroes = (state) => livingHeroes(state).filter((u) => u.hp < getStats(u).hp);

  /* ---------- Skills ---------- */
  /** Är en utbytbar skill upplåst för enheten? Returnerar { unlocked, unlock }. */
  function skillStatus(unit, skillId) {
    const sk = SKILLS[skillId];
    if (!sk || sk.signature) return { unlocked: false, unlock: null };
    const u = sk.unlock;
    let unlocked = unit.unlockedSkills.includes(skillId);
    const element = ROSTER_BY_ID[unit.id].element;
    if (u.type === 'level') unlocked ||= unit.level >= u.level;
    if (u.type === 'promotion') unlocked ||= tierOf(unit) === 2;
    if (u.type === 'element') unlocked ||= (u.element === 'any' || u.element === element) && unit.level >= ELEMENT_SKILL_LEVEL;
    return { unlocked, unlock: u };
  }

  /** Utbytbara skills som visas för enheten (element-skills för andra element döljs). */
  function skillList(unit) {
    const element = ROSTER_BY_ID[unit.id].element;
    return Object.entries(SKILLS)
      .filter(([, sk]) => !sk.signature)
      .filter(([, sk]) => sk.unlock.type !== 'element' || sk.unlock.element === 'any' || sk.unlock.element === element)
      .map(([id, sk]) => ({ id, category: sk.category, ...skillStatus(unit, id) }));
  }

  /** Skill-platserna: A och B, plus C efter första Paragon-nivån. */
  const skillSlots = (unit) => (hasSlotC(unit) ? ['slotA', 'slotB', 'slotC'] : ['slotA', 'slotB']);

  function equipSkill(unit, slot, skillId) {
    if (!skillSlots(unit).includes(slot)) return { ok: false, reason: 'badSlot' };
    if (!skillStatus(unit, skillId).unlocked) return { ok: false, reason: 'locked' };
    // finns skillen redan på en annan plats byter de två plats
    const other = skillSlots(unit).find((s) => s !== slot && unit.skills[s] === skillId);
    if (other) unit.skills[other] = unit.skills[slot] ?? null;
    unit.skills[slot] = skillId;
    clampHp(unit);
    return { ok: true };
  }

  function unequipSkill(unit, slot) {
    unit.skills[slot] = null;
    clampHp(unit);
    return { ok: true };
  }

  /* ---------- Spelstatus ---------- */
  function createNewGame({ mode = 'casual', combat = 'tactical' } = {}) {
    if (!MODES.includes(mode)) throw new Error(`Okänt spelläge: ${mode}`);
    if (!COMBATS.includes(combat)) throw new Error(`Okänt stridsläge: ${combat}`);
    const now = new Date().toISOString();
    const state = {
      version: SAVE_VERSION,
      createdAt: now,
      updatedAt: now,
      playtimeSec: 0,
      mode,
      combat,
      gold: 500,
      day: 1,
      timeOfDay: 'day',
      currentWeather: 'clear',
      location: 'oakhaven',
      nextUid: 1,
      roster: {},
      party: [],
      fallen: [],
      convoy: [],
      materials: {},
      supports: {},
      flags: { prologueStep: 0, storyStep: 0 },
      buffs: [],           // förstärkningar: [{ id }], måltid { id: 'meal', main, side }, visa { id, battles, until }
      town: newTown(),     // Oakhaven (steg 5, js/town.js)
      camp: newCamp(),     // Lägret (steg 6, js/camp.js)
      stats: { battles: 0, victories: 0 },
      battle: null,        // pågående strid (js/battle.js), sparas efter varje handling
      world: newWorld('oakhaven'), // världskartan (steg 4, js/world.js)
    };
    for (const id of STARTING_PARTY) recruit(state, id);

    // Startförråd: bara ett par läkedrycker. Resten köps, smids eller hittas.
    convoyAdd(state, makeItem(state, 'potion', 2));
    return state;
  }

  /**
   * Världskartans tillstånd: besökta platser, pågående resa och små flaggor
   * (spelledarens första kommentar m.m.). Platsen själv står i state.location.
   *   travel  { from, to } medan truppen är på väg (t.ex. i ett bakhåll)
   */
  function newWorld(location) {
    return { visited: [location], travel: null, seen: [] };
  }

  /**
   * Städernas tillstånd: bryggder man gjort (nycklar ur BREWS), rykten man
   * redan hört (id:n ur TOWN.RUMORS) och sålt begränsat lager per stad och
   * vecka (stock[stad] = { week, sold: { id: antal } }, TOWN.LIMITED).
   */
  function newTown() {
    return { recipes: [], rumors: [], stock: {} };
  }

  /**
   * Lägrets tillstånd (steg 6, js/camp.js):
   *   training  { id: true } hjältar i reserven som tränar (övriga vilar)
   *   meter     { id: 0–99 } träningsmätaren mot nästa lägerskill
   *   errands   [{ id, kind, left }] hjältar på ärende, left = vunna strider kvar
   *   talks     [{ a, b, rank, seen }] lägerelds-samtal när ett par nått en ny rank
   *   log       senaste nyheterna i lägret (hemkomster, nya skills)
   *   songDay   dygnet då en visa senast spelades (en per dygn)
   *   cookedAt  tidsindex då truppen senast åt (en måltid per läger)
   */
  function newCamp() {
    return { training: {}, meter: {}, errands: [], talks: [], log: [], songDay: 0, cookedAt: -1 };
  }

  /**
   * Lägg till en karaktär i rostern. Hamnar i aktiva truppen om det finns plats.
   * En ny hjälte ansluter minst på den aktiva truppens snittnivå (avrundat nedåt), så
   * att den inte hamnar långt efter (designbeslut 3.2). Nivåerna rullas som vanligt.
   */
  /** Har hjälten fallit för gott (Classic)? Då kan hen aldrig rekryteras igen. */
  const isFallen = (state, charId) => (state.fallen || []).some((f) => f.id === charId);
  /** Är hjälten med i truppen eller har hen fallit (rekryteringen ska inte erbjudas igen)? */
  const hasMet = (state, charId) => !!state.roster?.[charId] || isFallen(state, charId);

  function recruit(state, charId, rng = Math.random) {
    if (state.roster[charId]) return state.roster[charId];
    if (isFallen(state, charId)) return null; // permadöd: den som fallit kommer inte tillbaka
    const unit = createUnit(state, charId);
    const active = state.party.map((id) => state.roster[id]).filter(Boolean);
    const avg = active.length ? Math.floor(active.reduce((s, u) => s + u.level, 0) / active.length) : 1;
    for (let guard = 0; unit.level < avg && !isLevelCapped(unit) && guard < 60; guard++) {
      unit.level += 1;
      rollGrowth(unit, rng);
    }
    unit.hp = getStats(unit).hp;
    state.roster[charId] = unit;
    if (state.party.length < MAX_ACTIVE_PARTY) state.party.push(charId);
    return unit;
  }

  function supportKey(a, b) {
    return [a, b].sort().join('_');
  }

  /** Tiden som ett löpande tal: fyra steg per dygn (för visornas varaktighet). */
  function timeIndex(state) {
    return (state.day - 1) * TIMES.length + Math.max(0, TIMES.indexOf(state.timeOfDay));
  }

  /**
   * Gryning → Dag → Skymning → Natt → (nytt dygn). Används från steg 4.
   * Visor som tagit slut (until) försvinner (designbeslut rad 8).
   */
  function advanceTime(state) {
    const i = TIMES.indexOf(state.timeOfDay);
    state.timeOfDay = TIMES[(i + 1) % TIMES.length];
    if (state.timeOfDay === 'dawn') state.day += 1;
    if (Array.isArray(state.buffs)) {
      const now = timeIndex(state);
      state.buffs = state.buffs.filter((b) => b.until == null || now < b.until);
    }
  }

  /* ---------- Validering av sparfiler ---------- */
  /**
   * Kontrollera att ett inläst objekt är en giltig spelstatus.
   * Returnerar { ok, errors } – errors är tekniska beskrivningar (engelska, för loggen).
   */
  function validateGame(g) {
    const errors = [];
    const err = (m) => { if (errors.length < 20) errors.push(m); };
    const isInt = (n, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isInteger(n) && n >= min && n <= max;
    const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);

    if (!isObj(g)) return { ok: false, errors: ['game is not an object'] };
    if (!isInt(g.version, 1, SAVE_VERSION)) err(`unsupported version ${g.version}`);
    if (!MODES.includes(g.mode)) err('invalid mode');
    if (!COMBATS.includes(g.combat)) err('invalid combat');
    if (!isInt(g.gold, 0, 9999999)) err('invalid gold');
    if (!isInt(g.day, 1)) err('invalid day');
    if (!TIMES.includes(g.timeOfDay)) err('invalid timeOfDay');
    if (!WEATHERS.includes(g.currentWeather)) err('invalid currentWeather');
    if (!isInt(g.nextUid, 1)) err('invalid nextUid');
    if (!isInt(g.playtimeSec ?? 0)) err('invalid playtimeSec');
    if (!isObj(g.roster)) return { ok: false, errors: [...errors, 'roster missing'] };
    if (!Array.isArray(g.party) || !Array.isArray(g.convoy) || !isObj(g.materials)) err('party/convoy/materials missing');
    if (errors.length) return { ok: false, errors };

    const uids = new Set();
    const checkItem = (item, where, allowed) => {
      if (!isObj(item) || !ITEMS[item.id]) { err(`${where}: unknown item`); return; }
      const def = ITEMS[item.id];
      if (allowed && !allowed.includes(def.category)) err(`${where}: wrong category ${def.category}`);
      if (!isInt(item.uid, 1) || item.uid >= g.nextUid || uids.has(item.uid)) err(`${where}: bad uid`);
      uids.add(item.uid);
      if (def.category === 'weapon' && (!isInt(item.uses, 0, def.uses) || !isInt(item.plus ?? 0, 0, UPGRADE.maxPlus))) err(`${where}: bad weapon state`);
      if (def.stack && !isInt(item.qty, 1, def.stack)) err(`${where}: bad quantity`);
    };

    for (const [id, u] of Object.entries(g.roster)) {
      const where = `roster.${id}`;
      if (!ROSTER_BY_ID[id] || !isObj(u) || u.id !== id) { err(`${where}: unknown character`); continue; }
      const cls = CLASSES[u.classId];
      if (!cls) { err(`${where}: unknown class`); continue; }
      const [minL, maxL] = cls.tier === 1 ? [1, LEVELS.TIER1_MAX_LEVEL] : [LEVELS.TIER1_MAX_LEVEL + 1, LEVELS.MAX_LEVEL];
      if (!isInt(u.level, minL, maxL)) err(`${where}: level out of range`);
      if (!isInt(u.xp, 0, xpToNext(u.level) - 1)) err(`${where}: bad xp`);
      if (!isObj(u.stats) || STAT_KEYS.some((k) => !isInt(u.stats[k], 0, CAPS[cls.tier][k]))) err(`${where}: bad stats`);
      if (!isInt(u.hp, 0, 999)) err(`${where}: bad hp`);
      if (!isObj(u.weaponExp) || Object.entries(u.weaponExp).some(([t, e]) => !D.WEAPON_TYPES.includes(t) || !isInt(e, 0, RANK_EXP.S))) err(`${where}: bad weaponExp`);
      if (!isObj(u.equipment)) { err(`${where}: equipment missing`); continue; }
      for (const slot of EQUIP_SLOTS) {
        const item = u.equipment[slot];
        if (item == null) continue;
        const allowed = Object.keys(SLOT_OF).filter((c) => SLOT_OF[c] === slot);
        checkItem(item, `${where}.${slot}`, allowed);
      }
      if (!Array.isArray(u.consumables) || u.consumables.length !== CONSUMABLE_SLOTS) err(`${where}: bad consumables`);
      else u.consumables.forEach((item, i) => { if (item != null) checkItem(item, `${where}.consumables[${i}]`, ['consumable']); });
      if (!isObj(u.skills)) err(`${where}: skills missing`);
      else for (const slot of ['slotA', 'slotB', 'slotC']) {
        const s = u.skills[slot];
        if (s != null && (!SKILLS[s] || SKILLS[s].signature)) err(`${where}: bad skill ${s}`);
      }
      // Paragon (steg 8): bara på nivå 40, och Slot C bara efter första Paragon-nivån
      if (!isInt(u.paragon ?? 0, 0, D.PARAGON.max) || (u.paragon && u.level < LEVELS.MAX_LEVEL)) err(`${where}: bad paragon`);
      if (!isInt(u.paragonXp ?? 0, 0, D.PARAGON.xp - 1)) err(`${where}: bad paragonXp`);
      if (u.skills?.slotC != null && !(u.paragon >= 1)) err(`${where}: slotC locked`);
      if (!Array.isArray(u.unlockedSkills) || u.unlockedSkills.some((s) => !SKILLS[s])) err(`${where}: bad unlockedSkills`);
      if (typeof u.alive !== 'boolean') err(`${where}: bad alive flag`);
    }

    if (g.party.length > MAX_ACTIVE_PARTY || new Set(g.party).size !== g.party.length || g.party.some((id) => !g.roster[id])) err('invalid party');
    if (g.convoy.length > CONVOY_CAPACITY) err('convoy over capacity');
    g.convoy.forEach((item, i) => checkItem(item, `convoy[${i}]`));
    for (const [id, qty] of Object.entries(g.materials)) {
      if (ITEMS[id]?.category !== 'material' || !isInt(qty, 0, ITEMS[id].stack)) err(`materials.${id}: invalid`);
    }
    if (g.supports && (!isObj(g.supports) || Object.values(g.supports).some((v) => !isInt(v, 0, 999)))) err('invalid supports');
    if (g.flags != null && !isObj(g.flags)) err('invalid flags');
    if (!isInt(g.flags?.prologueStep ?? 0, 0, D.PROLOGUE.length)) err('invalid prologueStep');
    // Dungeonerna (steg 8): avklarade dungeons, bossarnas skills och ett pågående besök
    const fl = g.flags || {};
    if (fl.dungeons != null && (!isObj(fl.dungeons) || Object.entries(fl.dungeons).some(([id, r]) => !D.DUNGEONS[id] || !isObj(r) || !isInt(r.clears, 0)))) err('invalid dungeon records');
    if (fl.bossSkills != null && (!Array.isArray(fl.bossSkills) || fl.bossSkills.some((s) => SKILLS[s]?.unlock?.type !== 'boss'))) err('invalid bossSkills');
    if (fl.storyDone != null && typeof fl.storyDone !== 'boolean') err('invalid storyDone');
    // huvudstoryn (steg 9, js/story.js) och sidouppdragen (js/bounty.js)
    FOE.story?.validate(g, err);
    FOE.bounty?.validate(g, err);
    // byarnas tjänster (steg 10, js/services.js)
    FOE.services?.validate(g, err);
    if (g.dungeon != null) {
      if (FOE.dungeon) FOE.dungeon.validate(g.dungeon, err);
      if (g.dungeon && g.location !== g.dungeon.id) err('dungeon: party is elsewhere');
    }
    // Världskartan: platsen och resan måste finnas bland noderna (data/world.js)
    const NODES = D.WORLD.NODES;
    if (!NODES[g.location]) err('invalid location');
    const w = g.world;
    if (!isObj(w) || !Array.isArray(w.visited) || w.visited.some((id) => !NODES[id]) || !Array.isArray(w.seen)) err('invalid world');
    else if (w.travel != null && (!isObj(w.travel) || !NODES[w.travel.from] || !NODES[w.travel.to])) err('invalid travel');
    // Oakhaven (steg 5): förstärkningar, receptbok och rykten
    if (!Array.isArray(g.buffs) || g.buffs.some((b) => !isObj(b) || !D.buffDef(b)
      || (b.battles != null && !isInt(b.battles, 1, 99)) || (b.until != null && !isInt(b.until, 0)) || (b.by != null && typeof b.by !== 'string'))) err('invalid buffs');
    // Lägret (steg 6)
    const c = g.camp;
    const known = (id) => !!g.roster[id];
    if (!isObj(c) || !isObj(c.training) || !isObj(c.meter) || !Array.isArray(c.errands) || !Array.isArray(c.talks) || !Array.isArray(c.log)
      || Object.keys(c.training).some((id) => !known(id))
      || Object.entries(c.meter).some(([id, v]) => !known(id) || !isInt(v, 0, 100))
      || c.errands.some((e) => !isObj(e) || !known(e.id) || !D.CAMP.ERRANDS[e.kind] || !isInt(e.left, 0, 9) || g.party.includes(e.id))
      || c.errands.length > D.CAMP.MAX_ERRANDS
      || c.talks.some((x) => !isObj(x) || !ROSTER_BY_ID[x.a] || !ROSTER_BY_ID[x.b] || !['C', 'B', 'A'].includes(x.rank))
      || !isInt(c.songDay ?? 0, 0) || !Number.isInteger(c.cookedAt ?? -1)) err('invalid camp');
    const tw = g.town;
    if (!isObj(tw) || !Array.isArray(tw.recipes) || tw.recipes.some((k) => !D.BREWS[k])
      || !Array.isArray(tw.rumors) || tw.rumors.some((r) => !D.TOWN.RUMORS.includes(r))
      || (tw.stock != null && !isObj(tw.stock))) err('invalid town');
    // Krogspelen (steg 7): dygnets rundor per spel och Ödets Tärning, saknas i äldre sparfiler
    const tg = g.tavernGames;
    if (tg != null && (!isObj(tg) || !isInt(tg.day, 1) || typeof tg.fateUsed !== 'boolean' || !isObj(tg.rounds)
      || Object.entries(tg.rounds).some(([id, n]) => !D.TAVERN_GAMES?.GAMES[id] || !isInt(n, 0, 999)))) err('invalid tavernGames');
    if (g.battle != null) {
      const b = g.battle;
      // genererade strider (bakhåll) bär sin egen definition, som kontrolleras här
      let known = isObj(b) && !!D.BATTLES[b.id] && b.def == null;
      if (isObj(b) && isObj(b.def)) {
        try { D.checkBattle(b.id, b.def); known = true; } catch { known = false; }
      }
      if (!known || !Array.isArray(b.units) || !Array.isArray(b.tiles) || b.tiles.length !== b.w * b.h) err('invalid battle');
    }
    return { ok: errors.length === 0, errors };
  }

  /**
   * Uppgradera äldre sparfiler till aktuell version.
   * 1 → 2: alla version 1-sparfiler startade med Aldric, Rowan och Elowen, så
   * prologen räknas som avklarad. Ingen strid pågår.
   */
  function migrate(g) {
    if (!g || typeof g !== 'object') return g;
    if (g.version === 1) {
      g.flags = { ...(g.flags || {}), prologueStep: D.PROLOGUE.length };
      g.battle = null;
      g.version = 2;
    }
    // Prologen fick en tredje strid (Elowen räddas i Prolog III). Sparfiler där
    // Elowen redan anslöt efter Prolog II har klarat prologen.
    if (g.flags?.prologueStep === 2 && g.roster?.elowen && !g.battle) g.flags.prologueStep = D.PROLOGUE.length;
    // Stridsläget (Table Mode): äldre sparfiler spelas på rutnätet
    if (!COMBATS.includes(g.combat)) g.combat = 'tactical';
    // Världskartan (steg 4): äldre sparfiler står i Oakhaven utan pågående resa
    if (typeof g.location !== 'string' || !D.WORLD.NODES[g.location]) g.location = 'oakhaven';
    if (!g.world || typeof g.world !== 'object') g.world = newWorld(g.location);
    if (!Array.isArray(g.world.seen)) g.world.seen = [];
    // Oakhaven (steg 5): nio utrustningsplatser, förstärkningar och stadens tillstånd
    for (const u of Object.values(g.roster || {})) {
      if (u && typeof u.equipment === 'object' && u.equipment) for (const slot of EQUIP_SLOTS) if (!(slot in u.equipment)) u.equipment[slot] = null;
    }
    for (const bu of g.battle?.units || []) {
      if (bu?.u?.equipment) for (const slot of EQUIP_SLOTS) if (!(slot in bu.u.equipment)) bu.u.equipment[slot] = null;
    }
    if (!Array.isArray(g.buffs)) g.buffs = [];
    g.buffs = g.buffs.filter((b) => b && D.buffDef(b));
    // Lägret (steg 6)
    if (!g.camp || typeof g.camp !== 'object') g.camp = newCamp();
    const fresh = newCamp();
    for (const k of Object.keys(fresh)) if (g.camp[k] == null || typeof g.camp[k] !== typeof fresh[k] || Array.isArray(g.camp[k]) !== Array.isArray(fresh[k])) g.camp[k] = fresh[k];
    if (!g.town || typeof g.town !== 'object') g.town = newTown();
    if (!Array.isArray(g.town.recipes)) g.town.recipes = [];
    if (!Array.isArray(g.town.rumors)) g.town.rumors = [];
    // begränsat lager (äldre sparfiler saknar det); okända städer och varor tas bort
    if (!g.town.stock || typeof g.town.stock !== 'object' || Array.isArray(g.town.stock)) g.town.stock = {};
    for (const [town, s] of Object.entries(g.town.stock)) {
      if (!D.TOWN.SQUARES[town] || !s || !Number.isInteger(s.week) || s.week < 0 || !s.sold || typeof s.sold !== 'object') { delete g.town.stock[town]; continue; }
      for (const [id, n] of Object.entries(s.sold)) if (D.TOWN.LIMITED[id] == null || !Number.isInteger(n) || n < 0) delete s.sold[id];
    }
    // Storyn och sidouppdragen (steg 9)
    FOE.story?.migrate(g);
    FOE.bounty?.migrate(g);
    FOE.services?.migrate(g);
    // dungeoner som ger en hjälte (Malakor i Duskvault, 0.11): redan klarade ger hjälten i efterhand
    if (g.roster && typeof g.roster === 'object' && Array.isArray(g.party)) {
      for (const [id, d] of Object.entries(D.DUNGEONS || {})) {
        const hero = d.reward?.recruit;
        if (hero && !hasMet(g, hero) && g.flags?.dungeons?.[id]?.clears > 0) recruit(g, hero);
      }
    }
    return g;
  }

  /** Nästa storystrid (id) eller null när prologen är klar. */
  function nextStoryBattle(state) {
    return D.PROLOGUE[state.flags?.prologueStep ?? D.PROLOGUE.length] || null;
  }

  FOE.game = {
    SAVE_FORMAT, SAVE_VERSION, MODES, COMBATS, TIMES, WEATHERS, ELEMENT_SKILL_LEVEL, ELEMENTS,
    makeItem, convoyAdd, convoyTake, addMaterial, weaponStats, UNARMED,
    rankOf, rankProgress, addWeaponExp,
    createUnit, classOf, tierOf, activeSkills, getStats, getDerived,
    maxLevelFor, isLevelCapped, canGainXp, paragonOpen, paragonBonus, hasSlotC, skillSlots, gainXp, withXpBonus, xpToNext, xpScale, xpReward, rollGrowth, promotionOptions, promote,
    restHeal, healUnit, healAll, hurtHeroes,
    canEquip, equipFromConvoy, unequip, equipConsumable, unequipConsumable,
    skillStatus, skillList, equipSkill, unequipSkill,
    createNewGame, newWorld, newTown, newCamp, recruit, isFallen, hasMet, supportKey, timeIndex, advanceTime, validateGame, migrate, nextStoryBattle,
  };
})(window.FOE = window.FOE || {});
