import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

// The finance panel's buttons pay the amount on their label. The game's
// payment shrinks to fit when credits fall short of the payment plus its
// fee, so a button may only be on when no shrinking would happen.
describe('validateDebtPayment', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
    game.state.player.debt = 10000;
    // Borrowing today puts the payment inside the early-repayment window
    game.state.player.finance.lastBorrowDay = game.state.player.daysElapsed;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refuses a payment the game would shrink to fit', () => {
    const fee = game.getDebtPaymentFee(500);
    expect(fee).toBeGreaterThan(0);
    game.state.player.credits = 500 + fee - 1;

    expect(game.quoteDebtPayment(500).amount).toBeLessThan(500);
    expect(game.validateDebtPayment(500).valid).toBe(false);
  });
});
