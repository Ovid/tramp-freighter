import { describe, it, expect, beforeEach, vi } from 'vitest';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

// Fuel is held as a fraction (jumps burn fractional amounts), so a refuel
// that tops the tank off and a direct fuel update take fractions. Debt and
// its payments are whole credits.

describe('fuel and debt amounts accepted today', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'amounts' });
    game.state.player.credits = 100000;
  });

  it('accepts a fractional refuel that tops the tank off', () => {
    const max = game.shipManager.getFuelCapacity();
    game.state.ship.fuel = max - 0.5;

    expect(game.validateRefuel(0.5).valid).toBe(true);
  });

  it('accepts a fractional fuel level', () => {
    game.shipManager.updateFuel(42.5);

    expect(game.state.ship.fuel).toBe(42.5);
  });

  it('lends the minimum draw', () => {
    const before = game.state.player.debt;

    const result = game.borrowFromCole(COLE_DEBT_CONFIG.MIN_DRAW);

    expect(result.success).toBe(true);
    expect(game.state.player.debt).toBe(before + COLE_DEBT_CONFIG.MIN_DRAW);
  });

  it('quotes paying off the whole debt', () => {
    const debt = game.state.player.debt;

    const quote = game.quoteDebtPayment(debt);

    expect(quote.success).toBe(true);
    expect(quote.amount).toBe(debt);
  });
});
