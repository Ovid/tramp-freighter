import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Each action forwards to the coordinator method of the same signature.
 *
 * @typedef {object} ShipActions
 * @property {GameCoordinator['refuel']} refuel
 * @property {GameCoordinator['repairShipSystem']} repair
 * @property {GameCoordinator['repairAll']} repairAll
 * @property {GameCoordinator['getRepairCost']} getRepairCost
 * @property {GameCoordinator['getRepairAllCost']} getRepairAllCost
 * @property {GameCoordinator['validateRepair']} validateRepair
 * @property {GameCoordinator['validateRepairAll']} validateRepairAll
 * @property {GameCoordinator['validateEmergencyPatch']} validateEmergencyPatch
 * @property {GameCoordinator['applyEmergencyPatch']} applyEmergencyPatch
 * @property {GameCoordinator['getCannibalizePlan']} getCannibalizePlan
 * @property {GameCoordinator['validateCannibalize']} validateCannibalize
 * @property {GameCoordinator['cannibalizeSystem']} cannibalizeSystem
 * @property {GameCoordinator['purchaseUpgrade']} purchaseUpgrade
 * @property {GameCoordinator['validateUpgradePurchase']} validateUpgradePurchase
 * @property {GameCoordinator['updateShipName']} updateShipName
 * @property {GameCoordinator['jettisonCargo']} jettisonCargo
 * @property {GameCoordinator['moveToHiddenCargo']} moveToHiddenCargo
 * @property {GameCoordinator['validateMoveToHidden']} validateMoveToHidden
 * @property {GameCoordinator['moveToRegularCargo']} moveToRegularCargo
 * @property {GameCoordinator['validateMoveToRegular']} validateMoveToRegular
 * @property {GameCoordinator['getHiddenCargoCapacity']} getHiddenCargoCapacity
 * @property {GameCoordinator['getHiddenCargoRemaining']} getHiddenCargoRemaining
 * @property {GameCoordinator['validateRefuel']} validateRefuel
 * @property {GameCoordinator['getFuelPrice']} getFuelPrice
 */

/**
 * Hook providing ship-related game actions.
 *
 * @returns {ShipActions} Ship action methods
 */
export function useShipActions() {
  const game = useGame();

  return useMemo(
    () => ({
      refuel: (amount, discount) => game.refuel(amount, discount),
      repair: (systemType, amount, discount) =>
        game.repairShipSystem(systemType, amount, discount),
      repairAll: (discount) => game.repairAll(discount),
      getRepairCost: (systemType, amount, currentCondition, discount) =>
        game.getRepairCost(systemType, amount, currentCondition, discount),
      getRepairAllCost: (discount) => game.getRepairAllCost(discount),
      validateRepair: (systemType, amount, discount) =>
        game.validateRepair(systemType, amount, discount),
      validateRepairAll: (discount) => game.validateRepairAll(discount),
      validateEmergencyPatch: (systemType, discount) =>
        game.validateEmergencyPatch(systemType, discount),
      applyEmergencyPatch: (systemType, discount) =>
        game.applyEmergencyPatch(systemType, discount),
      getCannibalizePlan: (targetType) => game.getCannibalizePlan(targetType),
      validateCannibalize: (targetType, donations) =>
        game.validateCannibalize(targetType, donations),
      cannibalizeSystem: (targetType, donations) =>
        game.cannibalizeSystem(targetType, donations),
      purchaseUpgrade: (upgradeId) => game.purchaseUpgrade(upgradeId),
      validateUpgradePurchase: (upgradeId) =>
        game.validateUpgradePurchase(upgradeId),
      updateShipName: (newName) => game.updateShipName(newName),
      jettisonCargo: (args) => game.jettisonCargo(args),
      moveToHiddenCargo: (index, qty) => game.moveToHiddenCargo(index, qty),
      validateMoveToHidden: (index, qty) =>
        game.validateMoveToHidden(index, qty),
      moveToRegularCargo: (index, qty) => game.moveToRegularCargo(index, qty),
      validateMoveToRegular: (index, qty) =>
        game.validateMoveToRegular(index, qty),
      getHiddenCargoCapacity: () => game.getHiddenCargoCapacity(),
      getHiddenCargoRemaining: () => game.getHiddenCargoRemaining(),
      validateRefuel: (currentFuel, amount, credits, fuelPrice) =>
        game.validateRefuel(currentFuel, amount, credits, fuelPrice),
      getFuelPrice: (systemId) => game.getFuelPrice(systemId),
    }),
    [game]
  );
}
