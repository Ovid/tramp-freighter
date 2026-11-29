import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createTestGame } from '../test-utils.js';

// sellGood pays the locked market price itself, so no caller can name a price
describe('sellGood pays the market price', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
    game.state.player.debt = 0;
    game.updateCargo([{ good: 'grain', qty: 5, buyPrice: 1 }]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('pays the current system price, not a price the caller passes', () => {
    const price = game.getCurrentSystemPrices().grain;
    const before = game.getPlayer().credits;

    expect(game.sellGood(0, 2, price * 100).success).toBe(true);
    expect(game.getPlayer().credits).toBe(before + 2 * price);
  });
});
