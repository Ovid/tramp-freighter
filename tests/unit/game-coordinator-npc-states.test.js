import { describe, it, expect, beforeEach } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

describe('GameCoordinator.getNPCStates', () => {
  let game;

  beforeEach(() => {
    game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame('npc-states-seed');
  });

  it('returns existing NPC records without creating new ones', () => {
    const before = Object.keys(game.state.npcs).length;
    const npcs = game.getNPCStates();
    expect(Object.keys(npcs)).toHaveLength(before);
    expect(Object.keys(game.state.npcs)).toHaveLength(before);
  });

  it('hands out a read-only view', () => {
    const npcs = game.getNPCStates();
    expect(() => {
      npcs.someone = { rep: 1 };
    }).toThrow();
  });
});
