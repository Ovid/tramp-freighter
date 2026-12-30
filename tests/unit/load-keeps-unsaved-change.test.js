import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { EVENT_NAMES } from '@game/event-names.js';

import { createRealGame } from '../test-utils.js';

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
  vi.restoreAllMocks();
});

it('a load keeps a change that the save does not hold yet', () => {
  const game = createRealGame();
  game.saveGame();
  game.updateFuel(37);

  expect(game.loadGame()).not.toBeNull();
  expect(game.state.ship.fuel).toBe(37);
});

it('a load keeps the game being played when its change can not be written', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const game = createRealGame();
  game.saveGame();
  const failed = vi.fn();
  game.subscribe(EVENT_NAMES.SAVE_FAILED, failed);
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new Error('storage is full');
  });
  game.updateFuel(37);

  expect(game.loadGame()).toBe(game.getState());
  expect(game.state.ship.fuel).toBe(37);
  expect(failed).toHaveBeenCalled();
});
