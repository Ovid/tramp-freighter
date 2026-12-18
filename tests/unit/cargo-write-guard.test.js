import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';

// A cargo write refuses any stack the next load would refuse, so the bug
// fails where it happens instead of losing the player's save later.
describe('Cargo write guard', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Only the loader renames the old purchasePrice, and screens read buyPrice
  it('refuses a stack priced only by the old purchasePrice name', () => {
    expect(() =>
      game.updateCargo([{ good: 'grain', qty: 2, purchasePrice: 5 }])
    ).toThrow('cargo[0] has no numeric buyPrice');
    expect(() =>
      game.updateHiddenCargo([{ good: 'grain', qty: 2, purchasePrice: 5 }])
    ).toThrow('hiddenCargo[0] has no numeric buyPrice');
  });

  // JSON writes NaN and Infinity as null, which the loader refuses
  it.each(['buyPrice', 'buySystem', 'buyDate'])(
    'refuses a non-finite %s',
    (field) => {
      const stack = { good: 'grain', qty: 2, buyPrice: 5, [field]: NaN };
      expect(() => game.updateCargo([stack])).toThrow(field);
      expect(() =>
        game.updateCargo([{ ...stack, [field]: Infinity }])
      ).toThrow(field);
    }
  );
});
