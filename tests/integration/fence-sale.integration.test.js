import { afterEach, describe, expect, it, vi } from 'vitest';

import { createRealGame } from '../test-utils.js';

const SOL = 0;
const LUYTENS_STAR = 34;

describe('Fence sales and customs', () => {
  afterEach(() => vi.restoreAllMocks());

  it('a large fence sale raises the next jump’s inspection chance', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'fence-integration' });
    game.state.player.debt = 0;
    game.state.player.factions.outlaws = 50;
    game.state.player.factions.authorities = 0;
    game.updateLocation(SOL);
    game.updateCargo([
      { good: 'electronics', qty: 50, buyPrice: 10, buySystem: LUYTENS_STAR },
    ]);
    // Electronics are legal at Luyten's Star, so selling them changes
    // nothing there but authority standing
    const before = game.calculateInspectionChance(LUYTENS_STAR);

    expect(game.fenceGood(0, 50).success).toBe(true);

    expect(game.state.player.factions.authorities).toBe(-10);
    expect(game.calculateInspectionChance(LUYTENS_STAR)).toBeGreaterThan(
      before
    );
  });
});
