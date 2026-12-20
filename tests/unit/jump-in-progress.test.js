import { describe, it, expect } from 'vitest';
import { EVENT_NAMES } from '@game/event-names.js';
import { createRealGame, holdJump } from '../test-utils.js';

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

  // The encounter hook asks the game whether to hold the encounter back, so
  // the answer must already be yes while the jump's state is committed
  it('is already in progress when the jump meets an encounter', () => {
    const game = createRealGame();
    /** @type {boolean|null} */
    let jumpingAtEncounter = null;
    game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, () => {
      jumpingAtEncounter = game.isJumping();
    });

    holdJump(game, 4);

    expect(jumpingAtEncounter).toBe(true);
  });

  it('is announced when it starts and when it ends', async () => {
    const game = createRealGame();
    /** @type {unknown[]} */
    const announced = [];
    game.subscribe(EVENT_NAMES.JUMPING_CHANGED, (jumping) => {
      announced.push(jumping);
    });

    const finish = holdJump(game);
    expect(announced).toEqual([true]);

    await finish();
    expect(announced).toEqual([true, false]);
  });

  // A failed commit starts no animation, so nothing else would end the jump:
  // jumping and docking would stay locked until a reload
  it('ends when committing the jump throws', async () => {
    const game = createRealGame();
    game.setJumpAnimator(() => Promise.resolve());
    /** @type {unknown[]} */
    const announced = [];
    game.subscribe(EVENT_NAMES.JUMPING_CHANGED, (jumping) => {
      announced.push(jumping);
    });
    // Recording the new system as visited throws partway through the commit
    Object.freeze(game.state.world.visitedSystems);

    await expect(game.executeJump(1)).rejects.toThrow();

    expect(game.isJumping()).toBe(false);
    // An encounter held back during the commit is shown on this
    expect(announced).toEqual([false]);
  });

  it('ends at once when the jump is refused', async () => {
    const game = createRealGame();
    game.setJumpAnimator(() => new Promise(() => {}));

    // No lane runs from Sol to system 2
    const result = await game.executeJump(2);

    expect(result.success).toBe(false);
    expect(game.isJumping()).toBe(false);
  });
});
