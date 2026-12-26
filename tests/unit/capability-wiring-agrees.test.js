import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';

// Managers that receive a capability of the same name must see the same
// value the coordinator's own getter reports.

describe('capabilities of the same name agree', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'wiring' });
    game.state.player.karma = -7;
    game.state.missions.active = [{ id: 'held-0' }];
    game.setNarrativeFlag('wiring_test_flag');
  });

  it.each([
    'dangerManager',
    'combatManager',
    'negotiationManager',
    'mechanicalFailureManager',
    'missionManager',
    'achievementsManager',
  ])('getKarma for %s', (manager) => {
    expect(game[manager].capabilities.getKarma()).toBe(-7);
    expect(game.getKarma()).toBe(-7);
  });

  it.each(['shipManager', 'negotiationManager', 'debtManager'])(
    'getActiveMissions for %s',
    (manager) => {
      expect(game[manager].capabilities.getActiveMissions()).toEqual(
        game.getActiveMissions()
      );
      expect(game.getActiveMissions()).toEqual([{ id: 'held-0' }]);
    }
  );

  it.each(['npcManager', 'tanakaManager'])(
    'getNarrativeFlags for %s',
    (manager) => {
      const flags = game[manager].capabilities.getNarrativeFlags();
      expect(flags).toEqual(game.getNarrativeFlags());
      expect(flags.wiring_test_flag).toBe(true);
    }
  );
});
