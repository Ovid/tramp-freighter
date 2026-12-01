import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/**
 * Hook providing trade-related game actions.
 *
 * @returns {Object} Trade action methods
 */
export function useTradeActions() {
  const game = useGame();

  return useMemo(
    () => ({
      buyGood: (goodType, quantity) => game.buyGood(goodType, quantity),
      validateBuy: (goodType, quantity) => game.validateBuy(goodType, quantity),
      getMaxBuyQuantity: (goodType) => game.getMaxBuyQuantity(goodType),
      sellGood: (stackIndex, quantity) => game.sellGood(stackIndex, quantity),
      getSalePrice: (stackIndex) => game.getSalePrice(stackIndex),
      validateSell: (stackIndex, quantity) =>
        game.validateSell(stackIndex, quantity),
      getCargoUsed: () => game.getCargoUsed(),
      getCargoRemaining: () => game.getCargoRemaining(),
      getCurrentSystemPrices: () => game.getCurrentSystemPrices(),
      recordVisitedPrices: () => game.recordVisitedPrices(),
      calculateTradeWithholding: (amount) =>
        game.calculateTradeWithholding(amount),
      dismissRestrictedHint: () =>
        game.setPreference('restrictedExplained', true),
    }),
    [game]
  );
}
