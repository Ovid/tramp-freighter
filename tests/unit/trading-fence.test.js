import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BLACK_MARKET_CONFIG } from '@game/constants.js';
import { fenceMultiplier } from '@game/utils/black-market.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0; // safe core system: electronics restricted
const LUYTENS_STAR = 34; // contested: electronics legal

describe('Fence quotes and sales', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'fence' });
    game.state.player.debt = 0; // no withholding unless a test wants it
    game.state.player.factions.outlaws = 50;
    game.state.player.factions.authorities = 0;
    game.updateLocation(SOL);
    game.updateCargo([
      { good: 'electronics', qty: 12, buyPrice: 10, buySystem: LUYTENS_STAR },
    ]);
  });

  afterEach(() => vi.restoreAllMocks());

  it('quotes the sale price times the markup, and the authority cost', () => {
    const expected = Math.floor(game.getSalePrice(0) * fenceMultiplier(50));
    expect(game.tradingManager.getFenceQuote(0, 12)).toEqual({
      pricePerUnit: expected,
      authorityCost: Math.ceil(
        12 / BLACK_MARKET_CONFIG.FENCE_UNITS_PER_AUTHORITY_POINT
      ),
    });
  });
});
