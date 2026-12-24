'use strict';

import { describe, it, expect, beforeEach } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';

/**
 * marketConditions holds only the goods the player has traded, so a new
 * game's is empty.
 */

const TEST_STAR_DATA = [
  { id: 0, name: 'Sol', x: 0, y: 0, z: 0, type: 'G', wh: 2, st: 1, r: 1 },
];

const TEST_WORMHOLE_DATA = [];

describe('Market Conditions Initialization', () => {
  let game;

  beforeEach(() => {
    game = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
  });

  it('should initialize marketConditions as empty object in new game', () => {
    const state = game.initNewGame();

    expect(state.world.marketConditions).toBeDefined();

    expect(typeof state.world.marketConditions).toBe('object');

    expect(Object.keys(state.world.marketConditions)).toHaveLength(0);
  });

  it('should have correct structure for marketConditions', () => {
    const state = game.initNewGame();

    expect(state.world.marketConditions).toEqual({});
  });

  it('should preserve marketConditions in state', () => {
    game.initNewGame();
    const state = game.getState();

    expect(state.world.marketConditions).toBeDefined();
    expect(state.world.marketConditions).toEqual({});
  });
});
