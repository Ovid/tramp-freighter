import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { REPUTATION_BOUNDS } from '../../src/game/constants.js';
import { createTestGame, setQuestStage } from '../test-utils.js';

// Each game rolls its own: the same station on the same day must not give
// every game the same result
const SEEDS = Array.from({ length: 20 }, (_, i) => `seed-${i}`);
const DISTANT_STAR = 99;
const WHISPER = 'whisper_sirius';

function gameWithSeed(seed) {
  const game = createTestGame();
  game.state.meta.seed = seed;
  return game;
}

describe('seeded rolls differ between games', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('the exotic-matter scan', () => {
    const results = SEEDS.map((seed) => {
      const game = gameWithSeed(seed);
      setQuestStage(game, 'tanaka', 2);
      game.questManager.onDock(DISTANT_STAR);
      return game.getQuestState('tanaka').data.exoticMaterials === 1;
    });

    expect(new Set(results).size).toBe(2);
  });

  it("an NPC's tip", () => {
    const tips = SEEDS.map((seed) => {
      const game = gameWithSeed(seed);
      game.npcManager.ensureNPCState(WHISPER).rep = REPUTATION_BOUNDS.WARM_MIN;
      return game.takeTip(WHISPER);
    });

    expect(tips).not.toContain(null);
    expect(new Set(tips).size).toBeGreaterThan(1);
  });

  it('the mission board', () => {
    const boards = SEEDS.map((seed) =>
      JSON.stringify(
        gameWithSeed(seed)
          .refreshMissionBoard()
          .map((job) => job.title)
      )
    );

    expect(new Set(boards).size).toBeGreaterThan(1);
  });
});
