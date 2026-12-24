/**
 * @fileoverview Which upgrades the upgrades panel can offer, and what a
 * purchase leaves in credits. Effect lines come from formatShipEffects in the
 * ship effect catalogue. Whether a purchase is allowed is the game's call
 * (validateUpgradePurchase).
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';

/** @type {Record<string, (typeof SHIP_CONFIG.UPGRADES)[keyof typeof SHIP_CONFIG.UPGRADES]|undefined>} */
const UPGRADES = SHIP_CONFIG.UPGRADES;

/**
 * Returns the ids of the shop's upgrades that are not installed yet.
 *
 * @param {{ship: {upgrades?: readonly string[]}}} state
 * @returns {string[]}
 */
export function getAvailableUpgrades(state) {
  const installedUpgrades = state.ship.upgrades || [];
  const allUpgradeIds = Object.keys(SHIP_CONFIG.UPGRADES);

  return allUpgradeIds.filter((id) => !installedUpgrades.includes(id));
}

/**
 * @param {{ship: {upgrades?: readonly string[]}}} state
 * @returns {readonly string[]}
 */
export function getInstalledUpgrades(state) {
  return state.ship.upgrades || [];
}

/**
 * Returns the credits left after the purchase, all of them for an unknown
 * upgrade.
 *
 * @param {string} upgradeId
 * @param {number} currentCredits
 * @returns {number}
 */
export function calculateCreditsAfterPurchase(upgradeId, currentCredits) {
  const upgrade = UPGRADES[upgradeId];
  if (!upgrade) {
    return currentCredits;
  }

  return currentCredits - upgrade.cost;
}
