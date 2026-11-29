import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/**
 * Hook providing NPC-related game actions.
 *
 * @returns {Object} NPC action methods
 */
export function useNPCActions() {
  const game = useGame();

  return useMemo(
    () => ({
      canGetFreeRepair: (npcId) => game.canGetFreeRepair(npcId),
      getFreeRepair: (npcId, hullDamagePercent) =>
        game.getFreeRepair(npcId, hullDamagePercent),
      getServiceDiscount: (npcId, serviceType) =>
        game.getServiceDiscount(npcId, serviceType),
      getIntelligenceCost: (systemId, discount) =>
        game.getIntelligenceCost(systemId, discount),
      validateIntelligencePurchase: (systemId, discount) =>
        game.validateIntelligencePurchase(systemId, discount),
      purchaseIntelligence: (systemId, discount) =>
        game.purchaseIntelligence(systemId, discount),
      getRumorCost: (discount) => game.getRumorCost(discount),
      validateRumorPurchase: (discount) => game.validateRumorPurchase(discount),
      purchaseRumor: (discount) => game.purchaseRumor(discount),
    }),
    [game]
  );
}
