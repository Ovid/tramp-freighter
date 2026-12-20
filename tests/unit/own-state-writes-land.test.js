import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

// A manager that assigns one of its own fields through getOwnState changes
// the game state, whichever manager it is.

/** [manager, own field, state path, a new value] */
const WRITES = [
  ['stateManager', 'stats', 'stats', { creditsEarned: 1 }],
  ['tradingManager', 'currentSystemPrices', 'world.currentSystemPrices', {}],
  ['tradingManager', 'priceKnowledge', 'world.priceKnowledge', {}],
  ['tradingManager', 'marketConditions', 'world.marketConditions', {}],
  ['navigationManager', 'currentSystem', 'player.currentSystem', 4],
  ['navigationManager', 'visitedSystems', 'world.visitedSystems', [0, 4]],
  ['navigationManager', 'pendingArrival', 'player.pendingArrival', true],
  // createRealGame starts docked
  ['navigationManager', 'docked', 'player.docked', false],
  ['eventsManager', 'activeEvents', 'world.activeEvents', []],
  ['timeManager', 'daysElapsed', 'player.daysElapsed', 9],
  ['dangerManager', 'factions', 'player.factions', {}],
  ['dangerManager', 'dangerFlags', 'world.dangerFlags', {}],
  ['debtManager', 'debt', 'player.debt', 777],
  ['debtManager', 'finance', 'player.finance', {}],
];

function at(root, path) {
  return path.split('.').reduce((obj, key) => obj[key], root);
}

describe('a write through getOwnState', () => {
  it.each(WRITES)('%s.%s lands in the state', (manager, key, path, value) => {
    const game = createRealGame();

    game[manager].capabilities.getOwnState()[key] = value;

    expect(at(game.state, path)).toBe(value);
  });
});
