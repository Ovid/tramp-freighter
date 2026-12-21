import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

// Property: the "Pay All" quote is the largest payment whose fee still fits
// the player's credits, and the payment charges exactly what was quoted.
// Validates: docs/plans/2026-03-12-miscellaneous-nits-design.md#3-cole-early-repayment-fee
describe('Property: Pay All quote is the largest affordable payment', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('quote, brute-force search and actual charge agree', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 20000 }),
        fc.integer({ min: 0, max: 20000 }),
        fc.boolean(),
        (debt, credits, early) => {
          const game = createRealGame();
          game.setDebt(debt);
          game.updateCredits(credits);
          game.state.player.finance.lastBorrowDay = early
            ? game.state.player.daysElapsed
            : null;

          const rate = early ? COLE_DEBT_CONFIG.EARLY_REPAYMENT_FEE_RATE : 0;
          // Whole-number percent, so a float boundary can't skew the oracle
          const percent = Math.round(rate * 100);
          const feeOf = (a) => Math.ceil((a * percent) / 100);
          let expectedAmount = Math.min(credits, debt);
          while (
            expectedAmount > 0 &&
            expectedAmount + feeOf(expectedAmount) > credits
          ) {
            expectedAmount--;
          }
          const expectedFee = feeOf(expectedAmount);

          const quote = game.quoteDebtPayment(Math.min(credits, debt));
          const quotedAmount = quote.success ? quote.amount : 0;
          const quotedFee = quote.success ? quote.fee : 0;
          expect(quotedAmount).toBe(expectedAmount);
          if (expectedAmount > 0) expect(quotedFee).toBe(expectedFee);

          if (quote.success) {
            const paid = game.makeDebtPayment(Math.min(credits, debt));
            expect(paid).toMatchObject({
              success: true,
              amount: quote.amount,
              fee: quote.fee,
            });
            expect(game.state.player.credits).toBe(
              credits - quote.amount - quote.fee
            );
          }
        }
      ),
      { numRuns: 200 }
    );
  });
});
