import { describe, expect, it } from 'vitest';

import { EVENT_NAMES } from '@game/event-names.js';

import { createRealGame, acceptJob } from '../test-utils.js';

// Subscribers get the slice, not the right to change it: a write to any
// payload, at any depth, throws instead of reaching game state.
describe('event payloads are read-only', () => {
  it('a subscriber cannot write through a nested payload', () => {
    const game = createRealGame();
    game.refreshMissionBoard();
    let caught;
    game.subscribe(EVENT_NAMES.MISSIONS_CHANGED, (missions) => {
      try {
        missions.active.length = 0;
      } catch (error) {
        caught = error;
      }
    });

    acceptJob(game, game.state.missions.board[0]);

    expect(caught).toBeInstanceOf(TypeError);
    expect(game.state.missions.active).toHaveLength(1);
  });

  it('a subscriber cannot write to a hold it was given', () => {
    const game = createRealGame();
    game.state.player.credits = 100000;
    let caught;
    game.subscribe(EVENT_NAMES.CARGO_CHANGED, (hold) => {
      try {
        hold[0].qty = 999;
      } catch (error) {
        caught = error;
      }
    });

    game.buyGood('grain', 1);

    expect(caught).toBeInstanceOf(TypeError);
    expect(game.state.ship.cargo.every((s) => s.qty !== 999)).toBe(true);
  });
});
