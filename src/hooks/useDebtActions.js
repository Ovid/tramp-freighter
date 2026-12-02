import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Each action forwards to the coordinator method of the same signature.
 *
 * @typedef {object} DebtActions
 * @property {GameCoordinator['getDebtInfo']} getDebtInfo
 * @property {GameCoordinator['borrowFromCole']} borrowFromCole
 * @property {GameCoordinator['makeDebtPayment']} makeDebtPayment
 * @property {GameCoordinator['quoteDebtPayment']} quoteDebtPayment
 * @property {GameCoordinator['getDebtPaymentFee']} getDebtPaymentFee
 * @property {GameCoordinator['validateDebtPayment']} validateDebtPayment
 */

/**
 * Hook providing debt-related game actions.
 *
 * @returns {DebtActions} Debt action methods
 */
export function useDebtActions() {
  const game = useGame();

  return useMemo(
    () => ({
      getDebtInfo: () => game.getDebtInfo(),
      borrowFromCole: (amount) => game.borrowFromCole(amount),
      makeDebtPayment: (amount) => game.makeDebtPayment(amount),
      quoteDebtPayment: (amount) => game.quoteDebtPayment(amount),
      getDebtPaymentFee: (amount) => game.getDebtPaymentFee(amount),
      validateDebtPayment: (amount) => game.validateDebtPayment(amount),
    }),
    [game]
  );
}
