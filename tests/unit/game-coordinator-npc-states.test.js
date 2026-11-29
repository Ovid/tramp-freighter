import { describe, it, expect, beforeEach } from 'vitest';
import { createRealGame } from '../test-utils.js';

describe('GameCoordinator.getNPCStates', () => {
  let game;

  beforeEach(() => {
    game = createRealGame({ navigation: true, seed: 'npc-states-seed' });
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
