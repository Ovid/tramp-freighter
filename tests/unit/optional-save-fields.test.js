import { describe, it, expect, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import {
  OPTIONAL_SAVE_FIELDS,
  findStructureProblem,
} from '@game/state/state-validators.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

// A save field that may be absent is declared once, in OPTIONAL_SAVE_FIELDS:
// the validator checks it, the loader fills it, and a new game must set it.

function newGameState() {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  game.initNewGame();
  return structuredClone(game.state);
}

const readPath = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);

function setPath(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((o, k) => o[k], obj)[last] = value;
}

// No field's check accepts a function
const WRONG_TYPE = () => {};

describe('optional save fields', () => {
  it('lists at least the fields the loader has always filled', () => {
    expect(OPTIONAL_SAVE_FIELDS.map((f) => f.path)).toEqual(
      expect.arrayContaining([
        'ship.hull',
        'player.karma',
        'player.docked',
        'player.pendingArrival',
        'meta.seed',
      ])
    );
  });

  it.each(OPTIONAL_SAVE_FIELDS.map((f) => [f.path]))(
    'a new game sets %s',
    (path) => {
      expect(readPath(newGameState(), path)).not.toBeUndefined();
    }
  );

  it.each(
    OPTIONAL_SAVE_FIELDS.filter((f) => f.check).map((f) => [f.path, f.problem])
  )('a save whose %s has the wrong type is refused', (path, problem) => {
    const state = newGameState();
    setPath(state, path, WRONG_TYPE);
    expect(findStructureProblem(state)).toBe(`${path} ${problem}`);
  });
});
