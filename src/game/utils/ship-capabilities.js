/**
 * @fileoverview Works out a ship's capacities and wear rates from its
 * upgrades.
 */

import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import {
  getShipEffect,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';

/**
 * Base ship values with every installed upgrade's effects applied. Shared by
 * play and save loading so the two can never compute different capacities.
 *
 * @param {string[]} upgradeIds - Installed upgrade IDs
 * @param {function(string): void} [onUnknown] - Called for each unknown ID
 * @returns {{fuelCapacity: number, cargoCapacity: number,
 *   fuelConsumption: number, hullDegradation: number,
 *   lifeSupportDrain: number, hiddenCargoCapacity: number}}
 */
export function computeShipCapabilities(upgradeIds, onUnknown = () => {}) {
  for (const id of upgradeIds) {
    if (!getUpgradeDefinition(id)) onUnknown(id);
  }
  // Upgrades only: quirks apply their fuel, hull, and life support multipliers
  // in game-navigation.js, so passing them here would count them twice.
  // Literal keys, so the catalogue's reader guard test can find each one.
  return {
    fuelCapacity:
      SHIP_CONFIG.FUEL_CAPACITY + getShipEffect('fuelCapacity', [], upgradeIds),
    cargoCapacity:
      NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY +
      getShipEffect('cargoCapacity', [], upgradeIds),
    fuelConsumption: getShipEffect('fuelConsumption', [], upgradeIds),
    hullDegradation: getShipEffect('hullDegradation', [], upgradeIds),
    lifeSupportDrain: getShipEffect('lifeSupportDrain', [], upgradeIds),
    hiddenCargoCapacity: getShipEffect('hiddenCargoCapacity', [], upgradeIds),
  };
}
