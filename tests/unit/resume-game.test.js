import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';

const YUMI = 'yumi_delta_pavonis';

// What Continue does once the save is loaded. The boot-time load can't do
// it: nothing can show a toast yet.
describe('resumeGame', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function loadedGame() {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    return createRealGame({ seed: 'resume' });
  }

  it('unlocks achievements the save already qualifies for', () => {
    const game = loadedGame();
    game.state.stats.jumpsCompleted = 10;
    game.state.achievements = {};

    game.resumeGame();

    expect(game.state.achievements.survival_1.unlocked).toBe(true);
  });

  it("restarts Yumi's dialogue for a save past the credits", () => {
    const game = loadedGame();
    game.setNarrativeFlag('post_credits');
    game.npcManager.ensureNPCState(YUMI).interactions = 5;

    game.resumeGame();

    expect(game.npcManager.ensureNPCState(YUMI).interactions).toBe(0);
  });

  it('leaves a save before the credits there', () => {
    const game = loadedGame();
    game.npcManager.ensureNPCState(YUMI).interactions = 5;

    game.resumeGame();

    expect(game.getNarrativeFlags().post_credits).toBeUndefined();
    expect(game.npcManager.ensureNPCState(YUMI).interactions).toBe(5);
  });
});
