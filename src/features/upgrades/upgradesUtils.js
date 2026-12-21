/**
 * Upgrades Utility Functions
 *
 * Pure functions for upgrade calculations. Effect lines come from
 * formatShipEffects in the ship effect catalogue. Whether a purchase
 * is allowed is the game's call (validateUpgradePurchase).
 * These functions are separated from React components for testability
 * and reusability.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';

/** @type {Record<string, (typeof SHIP_CONFIG.UPGRADES)[keyof typeof SHIP_CONFIG.UPGRADES]|undefined>} */
const UPGRADES = SHIP_CONFIG.UPGRADES;

/**
 * Gets available (unpurchased) upgrades.
 *
 * @param {{ship: {upgrades?: readonly string[]}}} state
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
 * @param {{ship: {upgrades?: readonly string[]}}} state
 * @returns {readonly string[]} Array of installed upgrade IDs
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
  const upgrade = UPGRADES[upgradeId];
  if (!upgrade) {
    return currentCredits;
  }

  return currentCredits - upgrade.cost;
}
