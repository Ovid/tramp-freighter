import { describe, it, expect, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';

// The UI gates star picks, but executeJump commits fuel, location and day
// before the animation starts, so it must refuse on its own.
describe('executeJump while a jump animation plays', () => {
  it('refuses and commits nothing', async () => {
    const game = createRealGame({ navigation: true });
    const playJumpAnimation = vi.fn();
    game.setAnimationSystem({ isAnimating: true, playJumpAnimation });
    const state = game.getState();
    const location = state.player.currentSystem;
    const fuel = state.ship.fuel;
    const day = state.player.daysElapsed;

    const result = await game.executeJump(1);

    expect(result).toEqual({
      success: false,
      reason: 'Already jumping',
      alreadyJumping: true,
    });
    expect(state.player.currentSystem).toBe(location);
    expect(state.ship.fuel).toBe(fuel);
    expect(state.player.daysElapsed).toBe(day);
    expect(playJumpAnimation).not.toHaveBeenCalled();
  });
});
