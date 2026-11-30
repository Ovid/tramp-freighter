import { NEW_GAME_DEFAULTS, SHIP_CONFIG } from '@game/constants.js';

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
  const caps = {
    fuelCapacity: SHIP_CONFIG.FUEL_CAPACITY,
    cargoCapacity: NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY,
    fuelConsumption: 1.0,
    hullDegradation: 1.0,
    lifeSupportDrain: 1.0,
    hiddenCargoCapacity: 0,
  };

  for (const upgradeId of upgradeIds) {
    const upgrade = getUpgradeDefinition(upgradeId);
    if (!upgrade) {
      onUnknown(upgradeId);
      continue;
    }
    const e = upgrade.effects;
    if (e.fuelCapacity) caps.fuelCapacity += e.fuelCapacity;
    if (e.cargoCapacity) caps.cargoCapacity += e.cargoCapacity;
    if (e.fuelConsumption) caps.fuelConsumption *= e.fuelConsumption;
    if (e.hullDegradation) caps.hullDegradation *= e.hullDegradation;
    if (e.lifeSupportDrain) caps.lifeSupportDrain *= e.lifeSupportDrain;
    if (e.hiddenCargoCapacity) {
      caps.hiddenCargoCapacity += e.hiddenCargoCapacity;
    }
  }

  return caps;
}
