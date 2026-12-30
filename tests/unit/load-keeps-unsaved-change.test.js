import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { createRealGame } from '../test-utils.js';

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

it('a load keeps a change that the save does not hold yet', () => {
  const game = createRealGame();
  game.saveGame();
  game.updateFuel(37);

  expect(game.loadGame()).not.toBeNull();
  expect(game.state.ship.fuel).toBe(37);
});
