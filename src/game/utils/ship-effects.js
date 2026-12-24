/**
 * @fileoverview The catalog of effects a quirk or upgrade can have, and how
 * several combine.
 */

import { KARMA_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { toPercent } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

/** @typedef {(value: number) => string} EffectLabel */
/** @typedef {'multiply'|'add'|'flag'} CombineRule */
/** @typedef {import('@game/state/game-state').ShipEffects} ShipEffects */
/** @typedef {import('@game/state/game-state').UpgradeDefinition} UpgradeDefinition */

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */

// A multiplier of 0.85 reads as "-15%"
/** @type {(key: MessageKey) => EffectLabel} */
const percentChange = (key) => (value) =>
  t(key, { value: toPercent(value - 1) });
// An amount added to a chance: 0.1 reads as "+10%"
/** @type {(key: MessageKey) => EffectLabel} */
const percentPoints = (key) => (value) => t(key, { value: toPercent(value) });
/** @type {(key: MessageKey) => EffectLabel} */
const amount = (key) => (value) => t(key, { value });

// Ids come from saves and the UI, so a lookup can miss
/** @type {Record<string, UpgradeDefinition|undefined>} */
const UPGRADES = SHIP_CONFIG.UPGRADES;
/** @type {Record<string, UpgradeDefinition|undefined>} */
const QUEST_UPGRADES = SHIP_CONFIG.QUEST_UPGRADES;
/** @type {Record<string, {effects: ShipEffects}|undefined>} */
const QUIRKS = SHIP_CONFIG.QUIRKS;

/**
 * Every effect key a quirk or upgrade may use, in display order. `combine`
 * says how values from several installed items fold into one, so that adding
 * a key here is all a new effect needs before game code reads it.
 *
 * @type {Record<string, {combine: CombineRule, label: EffectLabel}>}
 * @internal
 */
export const SHIP_EFFECTS = {
  fuelConsumption: {
    combine: 'multiply',
    label: percentChange('game.ship.effect.fuelConsumption'),
  },
  hullDegradation: {
    combine: 'multiply',
    label: percentChange('game.ship.effect.hullDegradation'),
  },
  lifeSupportDrain: {
    combine: 'multiply',
    label: percentChange('game.ship.effect.lifeSupportDrain'),
  },
  npcRepGain: {
    combine: 'multiply',
    label: percentChange('game.ship.effect.npcRepGain'),
  },
  fuelCapacity: {
    combine: 'add',
    label: amount('game.ship.effect.fuelCapacity'),
  },
  cargoCapacity: {
    combine: 'add',
    label: amount('game.ship.effect.cargoCapacity'),
  },
  hiddenCargoCapacity: {
    combine: 'add',
    label: amount('game.ship.effect.hiddenCargoCapacity'),
  },
  eventVisibility: {
    combine: 'flag',
    label: () => t('game.ship.effect.eventVisibility'),
  },
  evasiveChance: {
    combine: 'add',
    label: percentPoints('game.ship.effect.evasiveChance'),
  },
  distressChance: {
    combine: 'add',
    label: percentPoints('game.ship.effect.distressChance'),
  },
  combatHullDamage: {
    combine: 'multiply',
    label: percentChange('game.ship.effect.combatHullDamage'),
  },
  luckyNegate: {
    combine: 'add',
    // Karma moves the real chance (getLuckyNegateChance), so the label
    // must not pass the base value off as the whole story
    label: percentPoints('game.ship.effect.luckyNegate'),
  },
  pirateEncounterChance: {
    combine: 'multiply',
    label: percentChange('game.ship.effect.pirateEncounterChance'),
  },
  salvageChance: {
    combine: 'multiply',
    label: percentChange('game.ship.effect.salvageChance'),
  },
  hiddenCargoDiscovery: {
    combine: 'multiply',
    label: percentChange('game.ship.effect.hiddenCargoDiscovery'),
  },
  dumpCargoFuel: {
    combine: 'add',
    label: amount('game.ship.effect.dumpCargoFuel'),
  },
};

/** @type {Record<CombineRule, number|boolean>} */
const IDENTITY = { multiply: 1, add: 0, flag: false };
// Multiply and add keys hold numbers, so Number() leaves their values as they are
/** @type {Record<CombineRule, (a: number|boolean, b: number|boolean) => number|boolean>} */
const FOLD = {
  multiply: (a, b) => Number(a) * Number(b),
  add: (a, b) => Number(a) + Number(b),
  flag: (a, b) => a || Boolean(b),
};

/**
 * Shop or quest upgrade definition. Quest rewards live outside the shop list
 * but are still real installed upgrades.
 *
 * @param {string} upgradeId
 * @returns {UpgradeDefinition|null}
 */
export function getUpgradeDefinition(upgradeId) {
  return UPGRADES[upgradeId] || QUEST_UPGRADES[upgradeId] || null;
}

/**
 * One entry per installed item that has `key`, so a breakdown can name each
 * source. Unknown ids are skipped; callers that must fail loudly check first.
 *
 * @param {string} key - A SHIP_EFFECTS key
 * @param {string[]} [quirks]
 * @param {string[]} [upgrades]
 * @returns {Array<{id: string, kind: 'quirk'|'upgrade', value: number|boolean}>}
 */
export function getShipEffectSources(key, quirks, upgrades) {
  const items = [
    ...(quirks ?? []).map((id) => ({
      id,
      kind: /** @type {const} */ ('quirk'),
      def: QUIRKS[id],
    })),
    ...(upgrades ?? []).map((id) => ({
      id,
      kind: /** @type {const} */ ('upgrade'),
      def: getUpgradeDefinition(id),
    })),
  ];
  return items.flatMap(({ id, kind, def }) => {
    const value = def?.effects?.[key];
    return def && value !== undefined ? [{ id, kind, value }] : [];
  });
}

/**
 * @param {string} key
 * @param {string[]|undefined} quirks
 * @param {string[]|undefined} upgrades
 * @returns {{combine: CombineRule, value: number|boolean}}
 */
function foldShipEffect(key, quirks, upgrades) {
  const entry = SHIP_EFFECTS[key];
  if (!entry) throw new Error(`Unknown ship effect: ${key}`);
  const value = getShipEffectSources(key, quirks, upgrades)
    .map((s) => s.value)
    .reduce(FOLD[entry.combine], IDENTITY[entry.combine]);
  return { combine: entry.combine, value };
}

/**
 * The combined value of a multiply or add `key` across installed items, or
 * the rule's identity (1 or 0) when none has it.
 *
 * @param {string} key - A SHIP_EFFECTS key
 * @param {string[]} [quirks]
 * @param {string[]} [upgrades]
 * @returns {number}
 * @throws {Error} If `key` is unknown, or is a flag; read those with
 *   hasShipEffect
 */
export function getShipEffect(key, quirks, upgrades) {
  const { combine, value } = foldShipEffect(key, quirks, upgrades);
  if (combine === 'flag') {
    throw new Error(`Ship effect ${key} is a flag; use hasShipEffect`);
  }
  return Number(value);
}

/**
 * Whether any installed item has the flag `key`.
 *
 * @param {string} key - A SHIP_EFFECTS key whose rule is flag
 * @param {string[]} [quirks]
 * @param {string[]} [upgrades]
 * @returns {boolean}
 * @throws {Error} If `key` is unknown, or is not a flag; read those with
 *   getShipEffect
 */
export function hasShipEffect(key, quirks, upgrades) {
  const { combine, value } = foldShipEffect(key, quirks, upgrades);
  if (combine !== 'flag') {
    throw new Error(`Ship effect ${key} is not a flag; use getShipEffect`);
  }
  return Boolean(value);
}

/**
 * Chance that Lucky Ship undoes a failure. Karma only scales a ship's luck;
 * it never grants luck to a ship without the quirk.
 *
 * @param {string[]} quirks
 * @param {string[]} upgrades
 * @param {number} karma
 * @returns {number} 0 to 1
 */
export function getLuckyNegateChance(quirks, upgrades, karma) {
  const base = getShipEffect('luckyNegate', quirks, upgrades);
  if (base === 0) return 0;
  const chance = base + karma * KARMA_CONFIG.LUCKY_SHIP_KARMA_SCALE;
  return Math.min(1, Math.max(0, chance));
}

/**
 * One display line per effect, in catalogue order. `keys` narrows the list,
 * such as to the effects that matter in combat.
 *
 * @param {Record<string, number|boolean>|undefined} effects - A quirk or
 *   upgrade `effects` object
 * @param {string[]} [keys] - Catalogue keys to include
 * @returns {string[]}
 */
export function formatShipEffects(effects, keys = Object.keys(SHIP_EFFECTS)) {
  return keys.flatMap((key) => {
    const value = effects?.[key];
    if (value === undefined) return [];
    const effect = SHIP_EFFECTS[key];
    if (!effect) throw new Error(`Unknown ship effect: ${key}`);
    // Flag keys are the only booleans, and their labels ignore the value
    return [effect.label(/** @type {number} */ (value))];
  });
}
