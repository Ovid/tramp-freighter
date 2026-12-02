import { SHIP_CONFIG } from '@game/constants.js';

const signed = (n) => (n > 0 ? `+${n}` : `${n}`);
// A multiplier of 0.85 reads as "-15%"
const percentChange = (label) => (value) =>
  `${label}: ${signed(Math.round((value - 1) * 100))}%`;
// A chance added to a roll: 0.1 reads as "+10%"
const percentPoints = (label) => (value) =>
  `${label}: ${signed(Math.round(value * 100))}%`;
const amount = (label) => (value) => `${label}: ${signed(value)}`;

/**
 * Every effect key a quirk or upgrade may use, in display order. `combine`
 * says how values from several installed items fold into one, so that adding
 * a key here is all a new effect needs before game code reads it.
 */
export const SHIP_EFFECTS = {
  fuelConsumption: {
    combine: 'multiply',
    label: percentChange('Fuel consumption'),
  },
  hullDegradation: {
    combine: 'multiply',
    label: percentChange('Hull degradation'),
  },
  lifeSupportDrain: {
    combine: 'multiply',
    label: percentChange('Life support drain'),
  },
  npcRepGain: { combine: 'multiply', label: percentChange('Reputation gains') },
  fuelCapacity: { combine: 'add', label: amount('Fuel capacity') },
  cargoCapacity: { combine: 'add', label: amount('Cargo capacity') },
  hiddenCargoCapacity: {
    combine: 'add',
    label: amount('Hidden cargo capacity'),
  },
  eventVisibility: {
    combine: 'flag',
    label: () => 'See economic events in connected systems',
  },
  evasiveChance: {
    combine: 'add',
    label: percentPoints('Evasive maneuvers chance'),
  },
  distressChance: {
    combine: 'add',
    label: percentPoints('Distress call chance'),
  },
  combatHullDamage: {
    combine: 'multiply',
    label: percentChange('Combat hull damage'),
  },
  luckyNegate: {
    combine: 'add',
    // Karma moves the real chance (getLuckyNegateChance), so the label
    // must not pass the base value off as the whole story
    label: (value) =>
      `${percentPoints('Chance to undo a failed combat roll')(value)}, shifted by karma`,
  },
  pirateEncounterChance: {
    combine: 'multiply',
    label: percentChange('Pirate encounter chance'),
  },
};

const IDENTITY = { multiply: 1, add: 0, flag: false };
const FOLD = {
  multiply: (a, b) => a * b,
  add: (a, b) => a + b,
  flag: (a, b) => a || Boolean(b),
};

/**
 * Shop or quest upgrade definition. Quest rewards live outside the shop list
 * but are still real installed upgrades.
 *
 * @param {string} upgradeId
 * @returns {Object|null}
 */
export function getUpgradeDefinition(upgradeId) {
  return (
    SHIP_CONFIG.UPGRADES[upgradeId] ||
    SHIP_CONFIG.QUEST_UPGRADES[upgradeId] ||
    null
  );
}

/**
 * One entry per installed item that has `key`, so a breakdown can name each
 * source. Unknown ids are skipped; callers that must fail loudly check first.
 *
 * @param {string} key - A SHIP_EFFECTS key
 * @param {string[]} [quirks]
 * @param {string[]} [upgrades]
 * @returns {Array<{id: string, kind: 'quirk'|'upgrade', name: string, value: *}>}
 */
function getShipEffectSources(key, quirks, upgrades) {
  const items = [
    ...(quirks ?? []).map((id) => ({
      id,
      kind: /** @type {const} */ ('quirk'),
      def: SHIP_CONFIG.QUIRKS[id],
    })),
    ...(upgrades ?? []).map((id) => ({
      id,
      kind: /** @type {const} */ ('upgrade'),
      def: getUpgradeDefinition(id),
    })),
  ];
  return items
    .filter(({ def }) => def?.effects?.[key] !== undefined)
    .map(({ id, kind, def }) => ({
      id,
      kind,
      name: def.name,
      value: def.effects[key],
    }));
}

/**
 * The combined value of `key` across installed items, or the combine rule's
 * identity (1, 0 or false) when none has it.
 *
 * @param {string} key - A SHIP_EFFECTS key
 * @param {string[]} [quirks]
 * @param {string[]} [upgrades]
 * @returns {number|boolean}
 */
export function getShipEffect(key, quirks, upgrades) {
  const entry = SHIP_EFFECTS[key];
  if (!entry) throw new Error(`Unknown ship effect: ${key}`);
  return getShipEffectSources(key, quirks, upgrades)
    .map((s) => s.value)
    .reduce(FOLD[entry.combine], IDENTITY[entry.combine]);
}

/**
 * One display line per effect, in catalogue order. `keys` narrows the list,
 * such as to the effects that matter in combat.
 *
 * @param {Object} effects - A quirk or upgrade `effects` object
 * @param {string[]} [keys] - Catalogue keys to include
 * @returns {string[]}
 */
export function formatShipEffects(effects, keys = Object.keys(SHIP_EFFECTS)) {
  return keys
    .filter((key) => effects?.[key] !== undefined)
    .map((key) => SHIP_EFFECTS[key].label(effects[key]));
}
