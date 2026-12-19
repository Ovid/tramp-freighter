import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

// The panels never send these values, but the checks are the game's only
// guard, and a NaN that gets past them is written into credits for good.
describe('action checks refuse malformed numbers', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refuses a fractional sell quantity', () => {
    expect(game.state.ship.cargo[0].qty).toBeGreaterThan(1);
    expect(game.validateSell(0, 0.5).valid).toBe(false);
  });

  it('refuses a non-integer cargo stack index instead of throwing', () => {
    expect(game.validateSell(0.5, 1)).toEqual({
      valid: false,
      reason: 'Invalid cargo stack',
      reasonKey: 'game.trade.invalidStack',
      reasonParams: {},
    });
  });

  it('refuses a NaN repair amount', () => {
    game.state.ship.hull = 50;
    expect(game.validateRepair('hull', NaN).valid).toBe(false);
  });

  it('refuses a NaN cannibalize donation', () => {
    game.state.ship.hull = 10;
    game.state.ship.engine = 90;
    expect(
      game.validateCannibalize('hull', [{ system: 'engine', amount: NaN }])
        .valid
    ).toBe(false);
  });
});
