import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

// The dev panel's setters go through these, and so does gameplay: a caller
// that relies on them alone must not lose the change on reload
describe('updateDebt and updateFuel', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('setDebt marks the save dirty', () => {
    const game = createTestGame();
    const markDirty = vi.spyOn(game, 'markDirty');
    game.setDebt(1234);
    expect(markDirty).toHaveBeenCalled();
  });

  it('setFuel marks the save dirty', () => {
    const game = createTestGame();
    const markDirty = vi.spyOn(game, 'markDirty');
    game.setFuel(50);
    expect(markDirty).toHaveBeenCalled();
  });
});
