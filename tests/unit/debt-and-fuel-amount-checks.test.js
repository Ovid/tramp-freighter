import { describe, it, expect, beforeEach, vi } from 'vitest';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

// Draws and payments are whole credits; a fuel amount is any real number in
// range.

describe('debt and fuel amount checks', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'amount-checks' });
    game.state.player.credits = 100000;
  });

  it.each([NaN, COLE_DEBT_CONFIG.MIN_DRAW + 0.5])(
    'refuses a draw of %s and leaves debt and credits alone',
    (amount) => {
      const { debt, credits } = game.state.player;

      const result = game.borrowFromCole(amount);

      expect(result.success).toBe(false);
      expect(result.reasonKey).toBe('game.debt.invalidDraw');
      expect(game.state.player.debt).toBe(debt);
      expect(game.state.player.credits).toBe(credits);
    }
  );

  it.each([NaN, 100.5])('refuses to quote a payment of %s', (amount) => {
    const quote = game.quoteDebtPayment(amount);

    expect(quote.success).toBe(false);
    expect(quote.reasonKey).toBe('game.debt.invalidPayment');
  });

  it('refuses a refuel amount that is not a number', () => {
    game.state.ship.fuel = 50;

    const result = game.validateRefuel(NaN);

    expect(result.valid).toBe(false);
    expect(result.reasonKey).toBe('game.ship.refuel.notPositive');
  });

  it('rejects a fuel level that is not a number', () => {
    expect(() => game.shipManager.updateFuel(NaN)).toThrow(
      /Invalid fuel value/
    );
  });
});
