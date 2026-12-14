import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

// A caller that relies on updateCredits alone must not lose the change on reload
describe('updateCredits', () => {
  it('marks the save dirty', () => {
    const game = createTestGame();
    const markDirty = vi.spyOn(game, 'markDirty');
    game.updateCredits(1234);
    expect(markDirty).toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});
