import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createTestGame } from '../test-utils.js';

// buyGood charges the locked market price itself, so no caller can name a price
describe('buyGood charges the market price and checks its quantity', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('charges the current system price for the good', () => {
    const price = game.getCurrentSystemPrices().grain;
    const before = game.getPlayer().credits;

    expect(game.buyGood('grain', 2)).toEqual({ success: true });
    expect(game.getPlayer().credits).toBe(before - 2 * price);
  });

  it.each([0, -1, 1.5, Number.NaN, '2'])(
    'rejects quantity %s and changes nothing',
    (quantity) => {
      const before = structuredClone(game.state);

      const result = game.buyGood('grain', quantity);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('Quantity must be a positive whole number');
      expect(game.state).toEqual(before);
    }
  );

  it('rejects a good with no market price and changes nothing', () => {
    const before = structuredClone(game.state);

    const result = game.buyGood('unobtainium', 1);

    expect(result).toEqual({
      success: false,
      reason: 'This good has no market price',
      reasonKey: 'game.trade.noMarketPrice',
      reasonParams: {},
    });
    expect(game.state).toEqual(before);
  });
});
