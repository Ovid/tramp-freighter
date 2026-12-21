import { describe, expect, it } from 'vitest';

import { SOL_SYSTEM_ID } from '@game/constants/game.js';

import { createRealGame } from '../test-utils.js';

/**
 * Pins which systems Cole's favors pick on the game's map, in order. The pick
 * indexes the candidate list, so a change to where the map comes from or to
 * the order systems are listed would quietly move every seeded favor.
 *
 * Feature: cole-debt
 */

// [system, day, destination] for seed 'favor-golden'
const PICKS = [
  [0, 0, 19],
  [0, 5, 64],
  [1, 0, 39],
  [1, 5, 34],
  [4, 0, 11],
  [4, 5, 42],
  [7, 0, 78],
  [7, 5, 56],
  [13, 0, 34],
  [13, 5, 0],
];

const SOL_WITHIN_14_DAYS = [
  1, 4, 7, 9, 11, 12, 16, 19, 5, 13, 14, 15, 23, 31, 33, 34, 36, 39, 45, 51, 57,
  73, 32, 56,
];

describe('Cole favor destinations on the game map', () => {
  it('picks the same destination for the same seed, system and day', () => {
    const game = createRealGame({ seed: 'favor-golden' });
    const seen = PICKS.map(([system, day]) => {
      game.state.player.currentSystem = system;
      game.state.player.daysElapsed = day;
      return [
        system,
        day,
        game.debtManager.generateFavorMission().requirements.destination,
      ];
    });
    expect(seen).toEqual(PICKS);
  });

  it('lists the candidates from Sol in the same order', () => {
    const game = createRealGame();
    game.state.player.currentSystem = SOL_SYSTEM_ID;
    expect(game.debtManager.favorDestinations(14)).toEqual(SOL_WITHIN_14_DAYS);
  });
});
