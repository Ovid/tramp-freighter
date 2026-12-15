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
 * @property {GameCoordinator['jettisonCargo']} jettisonCargo
 * @property {GameCoordinator['moveToHiddenCargo']} moveToHiddenCargo
 * @property {GameCoordinator['validateMoveToHidden']} validateMoveToHidden
 * @property {GameCoordinator['moveToRegularCargo']} moveToRegularCargo
 * @property {GameCoordinator['validateMoveToRegular']} validateMoveToRegular
 * @property {GameCoordinator['getHiddenCargoCapacity']} getHiddenCargoCapacity
 * @property {GameCoordinator['getHiddenCargoRemaining']} getHiddenCargoRemaining
 * @property {GameCoordinator['validateRefuel']} validateRefuel
 * @property {GameCoordinator['getMaxRefuel']} getMaxRefuel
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
      refuel: (amount) => game.refuel(amount),
      repair: (systemType, amount) => game.repairShipSystem(systemType, amount),
      repairAll: () => game.repairAll(),
      getRepairCost: (systemType, amount, currentCondition) =>
        game.getRepairCost(systemType, amount, currentCondition),
      getRepairAllCost: () => game.getRepairAllCost(),
      validateRepair: (systemType, amount) =>
        game.validateRepair(systemType, amount),
      validateRepairAll: () => game.validateRepairAll(),
      validateEmergencyPatch: (systemType) =>
        game.validateEmergencyPatch(systemType),
      applyEmergencyPatch: (systemType) => game.applyEmergencyPatch(systemType),
      getCannibalizePlan: (targetType) => game.getCannibalizePlan(targetType),
      validateCannibalize: (targetType, donations) =>
        game.validateCannibalize(targetType, donations),
      cannibalizeSystem: (targetType, donations) =>
        game.cannibalizeSystem(targetType, donations),
      purchaseUpgrade: (upgradeId) => game.purchaseUpgrade(upgradeId),
      validateUpgradePurchase: (upgradeId) =>
        game.validateUpgradePurchase(upgradeId),
      jettisonCargo: (args) => game.jettisonCargo(args),
      moveToHiddenCargo: (index, qty) => game.moveToHiddenCargo(index, qty),
      validateMoveToHidden: (index, qty) =>
        game.validateMoveToHidden(index, qty),
      moveToRegularCargo: (index, qty) => game.moveToRegularCargo(index, qty),
      validateMoveToRegular: (index, qty) =>
        game.validateMoveToRegular(index, qty),
      getHiddenCargoCapacity: () => game.getHiddenCargoCapacity(),
      getHiddenCargoRemaining: () => game.getHiddenCargoRemaining(),
      validateRefuel: (amount) => game.validateRefuel(amount),
      getMaxRefuel: () => game.getMaxRefuel(),
      getFuelPrice: (systemId) => game.getFuelPrice(systemId),
    }),
    [game]
  );
}
