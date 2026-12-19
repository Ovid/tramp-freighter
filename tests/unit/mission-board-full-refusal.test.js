import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MISSION_CONFIG } from '@game/constants.js';
import { t } from '@i18n/index.js';
import { createRealGame, setQuestStage } from '../test-utils.js';

// The job board refuses a new job once the player holds the most allowed;
// Tanaka's quest, while it runs, takes one of those slots.

function fillActive(game, count) {
  game.state.missions.active = Array.from({ length: count }, (_, i) => ({
    id: `held-${i}`,
  }));
}

describe('mission board full refusal', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'board-full' });
  });

  it('refuses a job when the player holds the most allowed', () => {
    fillActive(game, MISSION_CONFIG.MAX_ACTIVE);

    const result = game.validateAcceptMission({ id: 'new-job' });

    expect(result.valid).toBe(false);
    expect(result.reason).toBe(t('game.mission.maxActive'));
  });

  it("says Tanaka's quest takes a slot when it fills the board", () => {
    setQuestStage(game, 'tanaka', 1);
    fillActive(game, MISSION_CONFIG.MAX_ACTIVE - 1);

    const result = game.validateAcceptMission({ id: 'new-job' });

    expect(result.valid).toBe(false);
    expect(result.reason).toBe(t('game.mission.maxActiveWithTanaka'));
  });
});
