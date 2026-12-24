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
    game.borrowFromCole(1000);
    game.updateCredits(12340);

    const quote = game.quoteDebtPayment(12340);
    const credits0 = game.getState().player.credits;
    const debt0 = game.getState().player.debt;
    const paid = game.makeDebtPayment(12340);

    expect(quote).toEqual({
      success: true,
      amount: paid.amount,
      fee: paid.fee,
    });
    expect(quote.amount).toBeLessThan(12340);
    expect(debt0 - game.getState().player.debt).toBe(quote.amount);
    expect(credits0 - game.getState().player.credits).toBe(
      quote.amount + quote.fee
    );
  });

  // 3300 / 1.1 is 2999.9999... in floating point
  it('reduces an early payment to the largest amount whose fee still fits', () => {
    game.borrowFromCole(1000);
    game.updateCredits(3300);

    expect(game.quoteDebtPayment(5000)).toEqual({
      success: true,
      amount: 3000,
      fee: 300,
    });
  });
});
