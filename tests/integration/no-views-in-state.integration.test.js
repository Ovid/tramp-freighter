import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL_DIALOGUE_TREES } from '@game/data/dialogue-trees.js';
import { createTestGame } from '../test-utils.js';

// Managers read state through read-only views. A view stored back into state
// makes any later write to that part throw, and structuredClone of the state
// fail. structuredClone refuses a Proxy, so it finds one at any depth.

/** Paths under `value` that hold a read-only view; deepest only */
function viewsIn(value, path = 'state') {
  try {
    structuredClone(value);
    return [];
  } catch {
    const inner = Object.entries(value).flatMap(([key, child]) =>
      child && typeof child === 'object' ? viewsIn(child, `${path}.${key}`) : []
    );
    return inner.length > 0 ? inner : [path];
  }
}

describe('game state never holds a read-only view', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('after a pirate fight moves to combat', () => {
    game.startEncounter(game.buildEncounter('pirate'));
    game.chooseEncounterOption('fight');

    expect(viewsIn(game.state)).toEqual([]);
  });

  it('after a distress call opens', () => {
    game.startEncounter(game.buildEncounter('distress_call'));

    expect(viewsIn(game.state)).toEqual([]);
  });

  it('after each NPC greets the player', () => {
    for (const npcId of Object.keys(ALL_DIALOGUE_TREES)) {
      game.startDialogue(npcId, 'greeting');
      expect(viewsIn(game.state), npcId).toEqual([]);
    }
  });
});
