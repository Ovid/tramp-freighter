import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame } from '../test-utils.js';

// A step that can throw is checked before the first write, so a bad name in
// a saved job or quest leaves the game as it was.
describe('multi-step actions check before writing', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('leaves a job active and unpaid when its reward names an unknown faction', () => {
    game.acceptMission({
      id: 'stale_job',
      type: 'delivery',
      title: 'Grain to Sol',
      requirements: {
        cargo: 'grain',
        quantity: 10,
        destination: 0,
        deadline: 10,
      },
      rewards: { credits: 200, faction: { pirates_of_old: 5 } },
      penalties: { failure: {} },
    });
    const credits = game.getState().player.credits;

    expect(() => game.completeMission('stale_job')).toThrow(/pirates_of_old/);

    expect(game.getState().player.credits).toBe(credits);
    expect(game.getState().missions.active.map((m) => m.id)).toContain(
      'stale_job'
    );
  });

  it('leaves quest rewards unclaimed and unpaid when they name an unknown NPC', () => {
    game.registerQuest({
      id: 'stale_quest',
      name: 'Stale',
      npcs: [],
      victoryStage: 1,
      stages: [
        { stage: 1, rewards: { credits: 100, rep: { nobody_here: 5 } } },
      ],
    });
    game.state.quests.stale_quest.stage = 1;
    const credits = game.getState().player.credits;

    expect(() => game.claimStageRewards('stale_quest')).toThrow(/nobody_here/);

    expect(game.getState().player.credits).toBe(credits);
    expect(game.hasClaimedStageRewards('stale_quest')).toBe(false);
  });
});
