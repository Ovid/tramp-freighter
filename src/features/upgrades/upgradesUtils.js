/**
 * Upgrades Utility Functions
 *
 * Pure functions for upgrade calculations. Effect lines come from
 * formatShipEffects in the ship effect catalogue. Whether a purchase
 * is allowed is the game's call (validateUpgradePurchase).
 * These functions are separated from React components for testability
 * and reusability.
 */

import { SHIP_CONFIG } from '@game/constants.js';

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
