import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Each action forwards to the coordinator method of the same signature,
 * except dismissRestrictedHint, which sets one fixed preference.
 *
 * @typedef {object} TradeActions
 * @property {GameCoordinator['buyGood']} buyGood
 * @property {GameCoordinator['validateBuy']} validateBuy
 * @property {GameCoordinator['getMaxBuyQuantity']} getMaxBuyQuantity
 * @property {GameCoordinator['sellGood']} sellGood
 * @property {GameCoordinator['fenceGood']} fenceGood
 * @property {GameCoordinator['getFenceQuote']} getFenceQuote
 * @property {GameCoordinator['getStackSalePrice']} getStackSalePrice
 * @property {GameCoordinator['validateSell']} validateSell
 * @property {GameCoordinator['getCargoUsed']} getCargoUsed
 * @property {GameCoordinator['getCargoRemaining']} getCargoRemaining
 * @property {GameCoordinator['getCurrentSystemPrices']} getCurrentSystemPrices
 * @property {GameCoordinator['recordVisitedPrices']} recordVisitedPrices
 * @property {GameCoordinator['calculateTradeWithholding']} calculateTradeWithholding
 * @property {() => void} dismissRestrictedHint
 */

/**
 * Hook providing trade-related game actions.
 *
 * @returns {TradeActions} Trade action methods
 */
export function useTradeActions() {
  const game = useGame();

  return useMemo(
    () => ({
      buyGood: (goodType, quantity) => game.buyGood(goodType, quantity),
      validateBuy: (goodType, quantity) => game.validateBuy(goodType, quantity),
      getMaxBuyQuantity: (goodType) => game.getMaxBuyQuantity(goodType),
      sellGood: (stackIndex, quantity) => game.sellGood(stackIndex, quantity),
      fenceGood: (stackIndex, quantity) => game.fenceGood(stackIndex, quantity),
      getFenceQuote: (stackIndex, quantity) =>
        game.getFenceQuote(stackIndex, quantity),
      getStackSalePrice: (stack) => game.getStackSalePrice(stack),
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
