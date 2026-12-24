import { describe, it, expect, vi } from 'vitest';
import { createRealGame, holdJump } from '../test-utils.js';

// The UI gates star picks, but executeJump commits fuel, location, and day
// before the animation starts, so it must refuse on its own.
describe('executeJump while a jump animation plays', () => {
  it('refuses and commits nothing', async () => {
    const game = createRealGame();
    holdJump(game);
    const playJumpAnimation = vi.fn();
    game.setJumpAnimator(playJumpAnimation);
    const state = game.getState();
    const location = state.player.currentSystem;
    const fuel = state.ship.fuel;
    const day = state.player.daysElapsed;

    const result = await game.executeJump(0);

    expect(result).toEqual({
      success: false,
      reason: 'Already jumping',
      reasonKey: 'game.nav.alreadyJumping',
      reasonParams: {},
      alreadyJumping: true,
    });
    expect(state.player.currentSystem).toBe(location);
    expect(state.ship.fuel).toBe(fuel);
    expect(state.player.daysElapsed).toBe(day);
    expect(playJumpAnimation).not.toHaveBeenCalled();
  });
});
