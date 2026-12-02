/**
 * Upgrades Utility Functions
 *
 * Pure functions for upgrade display and calculations. Whether a purchase
 * is allowed is the game's call (validateUpgradePurchase).
 * These functions are separated from React components for testability
 * and reusability.
 */

import { COMBAT_CONFIG, SHIP_CONFIG } from '@game/constants.js';

/**
 * Combat hull damage change a quirk or upgrade gives, read from the same
 * modifiers combat resolution applies.
 *
 * @param {string} id - Quirk or upgrade id
 * @returns {string|null} e.g. "Combat hull damage: -25%", or null if none
 */
export function formatCombatHullEffect(id) {
  const modifier = COMBAT_CONFIG.MODIFIERS[id];
  if (modifier?.damageReduction) {
    return `Combat hull damage: -${Math.round(modifier.damageReduction * 100)}%`;
  }
  if (modifier?.damageIncrease) {
    return `Combat hull damage: +${Math.round(modifier.damageIncrease * 100)}%`;
  }
  return null;
}

/**
 * Formats upgrade effects for display.
 *
 * Converts effect object into human-readable strings.
 *
 * @param {Object} effects - Upgrade effects object
 * @param {string} [upgradeId] - Adds the upgrade's combat hull damage line
 * @returns {string[]} Array of formatted effect strings
 */
export function formatUpgradeEffects(effects, upgradeId) {
  const formatted = [];

  // Helper to format reduction/increase effects (multipliers)
  const formatReduction = (label, multiplier) => {
    const percent = Math.round((1 - multiplier) * 100);
    if (percent > 0) {
      return `${label}: -${percent}%`;
    } else if (percent < 0) {
      return `${label}: +${Math.abs(percent)}%`;
    }
    return null;
  };

  for (const [attr, value] of Object.entries(effects)) {
    if (attr === 'fuelCapacity') {
      formatted.push(`Fuel capacity: ${value}%`);
    } else if (attr === 'cargoCapacity') {
      formatted.push(`Cargo capacity: ${value} units`);
    } else if (attr === 'hiddenCargoCapacity') {
      formatted.push(`Hidden cargo: ${value} units`);
    } else if (attr === 'fuelConsumption') {
      const text = formatReduction('Fuel consumption', value);
      if (text) formatted.push(text);
    } else if (attr === 'hullDegradation') {
      const text = formatReduction('Hull degradation', value);
      if (text) formatted.push(text);
    } else if (attr === 'lifeSupportDrain') {
      const text = formatReduction('Life support drain', value);
      if (text) formatted.push(text);
    } else if (attr === 'eventVisibility') {
      formatted.push('See economic events in connected systems');
    }
  }

  const combatHull = formatCombatHullEffect(upgradeId);
  if (combatHull) formatted.push(combatHull);

  return formatted;
}

/**
 * Gets available (unpurchased) upgrades.
 *
 * @param {Object} state - Current game state
 * @returns {string[]} Array of available upgrade IDs
 */
export function getAvailableUpgrades(state) {
  const installedUpgrades = state.ship.upgrades || [];
  const allUpgradeIds = Object.keys(SHIP_CONFIG.UPGRADES);

  return allUpgradeIds.filter((id) => !installedUpgrades.includes(id));
}

/**
 * Gets installed upgrades.
 *
 * @param {Object} state - Current game state
 * @returns {string[]} Array of installed upgrade IDs
 */
export function getInstalledUpgrades(state) {
  return state.ship.upgrades || [];
}

/**
 * Calculates credits after purchase.
 *
 * @param {string} upgradeId - Upgrade identifier
 * @param {number} currentCredits - Player's current credits
 * @returns {number} Credits after purchase
 */
export function calculateCreditsAfterPurchase(upgradeId, currentCredits) {
  const upgrade = SHIP_CONFIG.UPGRADES[upgradeId];
  if (!upgrade) {
    return currentCredits;
  }

  return currentCredits - upgrade.cost;
}
