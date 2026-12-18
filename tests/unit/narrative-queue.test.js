import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';

// The game owns the narrative events waiting to be seen, so one waiting when
// the game is saved is still there after a reload.

/** A save of `game`, as localStorage would hold it */
const saved = (game) => JSON.parse(JSON.stringify(game.state));

describe('narrative queue', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a narrative that was waiting when the game was saved', () => {
    const game = createRealGame();
    game.dock();
    expect(game.getCurrentNarrative()?.id).toBe('dock_sol_first');

    const reloaded = createRealGame();
    reloaded.restoreState(saved(game));

    expect(reloaded.getCurrentNarrative()?.id).toBe('dock_sol_first');
  });
});
