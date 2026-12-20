import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

// The game owns whether a jump is in progress; the star map only supplies the
// animation that the jump waits for.
describe('a jump in progress', () => {
  it('lasts until the jump animation finishes', async () => {
    const game = createRealGame();
    /** @type {() => void} */
    let finish = () => {};
    game.setJumpAnimator(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        })
    );

    const jump = game.executeJump(1);
    expect(game.isJumping()).toBe(true);

    finish();
    await jump;
    expect(game.isJumping()).toBe(false);
  });
});
