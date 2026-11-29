import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';

describe('Debt payment quotes', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('quoteDebtPayment reduces an early payment to fit credits, as the payment does', () => {
    game.borrowFromCole(100);
    game.updateCredits(1234);

    const quote = game.quoteDebtPayment(1234);
    const credits0 = game.getState().player.credits;
    const debt0 = game.getState().player.debt;
    const paid = game.makeDebtPayment(1234);

    expect(quote).toEqual({
      success: true,
      amount: paid.amount,
      fee: paid.fee,
    });
    expect(quote.amount).toBeLessThan(1234);
    expect(debt0 - game.getState().player.debt).toBe(quote.amount);
    expect(credits0 - game.getState().player.credits).toBe(
      quote.amount + quote.fee
    );
  });
});
