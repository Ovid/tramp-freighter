import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ACHIEVEMENTS } from '@game/data/achievements-data.js';
import { ALL_NPCS } from '@game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

// Brings what each category counts to `amount`
const REACH = {
  exploration: (game, amount) => {
    game.state.world.visitedSystems = Array.from(
      { length: amount },
      (_, i) => i
    );
  },
  trading: (game, amount) => {
    game.state.stats.creditsEarned = amount;
  },
  social: (game, amount) => {
    ALL_NPCS.forEach(({ id }, i) => game.setNpcRep(id, i < amount ? 60 : 59));
  },
  survival: (game, amount) => {
    game.state.stats.jumpsCompleted = amount;
  },
  danger: (game, amount) => {
    game.incrementDangerFlag('inspectionsPassed');
    for (let i = 1; i < amount; i++) game.incrementDangerFlag('piratesFought');
  },
  moral: (game, amount) => {
    game.state.player.karma = -amount;
  },
};

const unlocked = (game) => {
  game.checkAchievements();
  return Object.keys(game.getState().achievements);
};

describe('unlocking achievements', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(
    ACHIEVEMENTS.map(({ id, category, target }) => [id, category, target])
  )('%s unlocks at its target and not before', (id, category, target) => {
    const early = createRealGame({ seed: 'q0' });
    if (target > 1) REACH[category](early, target - 1);
    expect(unlocked(early)).not.toContain(id);

    const game = createRealGame({ seed: 'q0' });
    REACH[category](game, target);
    expect(unlocked(game)).toContain(id);
  });

  // Today's behavior, not the wanted one: the roadmap's findings log has it as
  // "Goods sold back where they were bought count as earned and hauled"
  it('counts goods sold back where they were bought', () => {
    const game = createRealGame({ seed: 'q0' });
    for (let i = 0; i < 40; i++) {
      expect(game.buyGood('grain', 20).success).toBe(true);
      const stack = game
        .getState()
        .ship.cargo.findIndex(({ good }) => good === 'grain');
      expect(game.sellGood(stack, 20).success).toBe(true);
    }

    const { player, stats, achievements } = game.getState();
    expect(player.credits).toBe(5000);
    expect(stats.creditsEarned).toBe(136000);
    expect(stats.cargoHauled).toBe(800);
    expect(achievements).toHaveProperty('trading_1');
  });
});
