import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

// The board's Accept names a job by its id; the game takes the job the board
// lists under that id.

describe('accepting a job by id', () => {
  it('refuses an id the board does not list, and takes nothing', () => {
    const game = createRealGame();
    game.refreshMissionBoard();

    const check = game.validateAcceptMission('no_such_job');
    const result = game.acceptMission('no_such_job');

    expect(check).toMatchObject({
      valid: false,
      reasonKey: 'game.mission.notOnBoard',
    });
    expect(result).toMatchObject({
      success: false,
      reasonKey: 'game.mission.notOnBoard',
    });
    expect(game.getActiveMissions()).toEqual([]);
  });
});
