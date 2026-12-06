import { describe, it, expect } from 'vitest';
import { createTestGame } from '../test-utils.js';

/**
 * A failed flee is saved in the combat phase. If a reload handed the next
 * attempt the roll that just failed, that attempt would be sure to fail, and
 * reloading would show the player the rolls ahead.
 *
 * Feature: open encounter, Decision 1 (a reload returns to the same screen)
 */
const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};

describe('combat rolls across a reload', () => {
  it('the attempt after a failed flee rolls the same with or without a reload', () => {
    let failedFlees = 0;
    for (let day = 0; day < 100; day++) {
      const played = createTestGame();
      played.state.player.daysElapsed = day;
      played.startEncounter(PIRATE);
      const first = played.chooseEncounterOption('flee');
      if (!('kind' in first) || first.kind !== 'continued') continue;
      failedFlees++;

      const reloaded = createTestGame();
      reloaded.restoreState(JSON.parse(JSON.stringify(played.getState())));

      const kept = played.chooseEncounterOption('flee');
      const afterReload = reloaded.chooseEncounterOption('flee');
      expect(afterReload).toEqual(kept);
    }
    expect(failedFlees).toBeGreaterThan(0);
  });
});
