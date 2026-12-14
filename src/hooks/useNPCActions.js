import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Each action forwards to the coordinator method of the same signature.
 *
 * @typedef {object} NPCActions
 * @property {GameCoordinator['canGetFreeRepair']} canGetFreeRepair
 * @property {GameCoordinator['applyFreeRepair']} applyFreeRepair
 * @property {GameCoordinator['getBestServiceDiscount']} getBestServiceDiscount
 * @property {GameCoordinator['getNPCsHere']} getNPCsHere
 * @property {GameCoordinator['getPostCreditsNPCs']} getPostCreditsNPCs
 * @property {GameCoordinator['getIntelligenceCost']} getIntelligenceCost
 * @property {GameCoordinator['validateIntelligencePurchase']} validateIntelligencePurchase
 * @property {GameCoordinator['purchaseIntelligence']} purchaseIntelligence
 * @property {GameCoordinator['getRumorCost']} getRumorCost
 * @property {GameCoordinator['validateRumorPurchase']} validateRumorPurchase
 * @property {GameCoordinator['purchaseRumor']} purchaseRumor
 */

/**
 * Hook providing NPC-related game actions.
 *
 * @returns {NPCActions} NPC action methods
 */
export function useNPCActions() {
  const game = useGame();

  return useMemo(
    () => ({
      canGetFreeRepair: (npcId) => game.canGetFreeRepair(npcId),
      applyFreeRepair: (npcId, hullDamagePercent) =>
        game.applyFreeRepair(npcId, hullDamagePercent),
      getBestServiceDiscount: (serviceType) =>
        game.getBestServiceDiscount(serviceType),
      getNPCsHere: () => game.getNPCsHere(),
      getPostCreditsNPCs: () => game.getPostCreditsNPCs(),
      getIntelligenceCost: (systemId) => game.getIntelligenceCost(systemId),
      validateIntelligencePurchase: (systemId) =>
        game.validateIntelligencePurchase(systemId),
      purchaseIntelligence: (systemId) => game.purchaseIntelligence(systemId),
      getRumorCost: () => game.getRumorCost(),
      validateRumorPurchase: () => game.validateRumorPurchase(),
      purchaseRumor: () => game.purchaseRumor(),
    }),
    [game]
  );
}
