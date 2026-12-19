import { describe, it, expect, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';

// The UI gates star picks, but executeJump commits fuel, location and day
// before the animation starts, so it must refuse on its own.
describe('executeJump while a jump animation plays', () => {
  it('refuses and commits nothing', async () => {
    const game = createRealGame();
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
      reasonKey: 'game.nav.alreadyJumping',
      reasonParams: {},
      alreadyJumping: true,
    });
    expect(state.player.currentSystem).toBe(location);
    expect(state.ship.fuel).toBe(fuel);
    expect(state.player.daysElapsed).toBe(day);
    expect(playJumpAnimation).not.toHaveBeenCalled();
  });

  // The gate answers through the coordinator's own method, so nothing outside
  // the animation layer reads the animation system's fields.
  it('asks isAnimating() rather than reading the animation system', async () => {
    const game = createRealGame();
    const playJumpAnimation = vi.fn();
    game.setAnimationSystem({ isAnimating: false, playJumpAnimation });
    vi.spyOn(game, 'isAnimating').mockReturnValue(true);

    const result = await game.executeJump(1);

    expect(result.alreadyJumping).toBe(true);
    expect(playJumpAnimation).not.toHaveBeenCalled();
  });
});
