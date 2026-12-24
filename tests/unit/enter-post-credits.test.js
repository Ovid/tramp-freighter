import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

const YUMI = 'yumi_delta_pavonis';

// After the credits, and on every return to a post-credits save, Yumi's
// dialogue starts again from its first round.
describe('enterPostCredits', () => {
  it('marks the game as past the credits', () => {
    const game = createRealGame({ seed: 'post-credits' });

    game.enterPostCredits();

    expect(game.getNarrativeFlags().post_credits).toBe(true);
  });

  it("restarts Yumi's dialogue", () => {
    const game = createRealGame({ seed: 'post-credits' });
    game.npcManager.ensureNPCState(YUMI).interactions = 5;

    game.enterPostCredits();

    expect(game.npcManager.ensureNPCState(YUMI).interactions).toBe(0);
  });

  // The colony shows the tutorial's box whenever a step is set
  it('ends a tutorial still running, in a saved game too', () => {
    const game = createRealGame();
    game.setPreference('tutorialStep', 'wrap_up');
    game.markVictory();
    game.resumeGame();
    expect(game.getPreference('tutorialStep')).toBeNull();
  });
});
