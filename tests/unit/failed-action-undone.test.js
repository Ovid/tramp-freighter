import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EVENT_NAMES } from '../../src/game/event-names.js';
import { createRealGame, showNarrative } from '../test-utils.js';

describe('an action that throws partway leaves the game as it was', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'undo' });
  });

  afterEach(() => vi.restoreAllMocks());

  // Runs among the daily jobs, after the day and the costs are written
  const breakDailyJobs = () =>
    vi.spyOn(game.debtManager, 'processTick').mockImplementation(() => {
      throw new Error('daily job failed');
    });

  it('a jump', async () => {
    const before = structuredClone(game.state);
    const fuels = [];
    game.subscribe(EVENT_NAMES.FUEL_CHANGED, (fuel) => fuels.push(fuel));
    breakDailyJobs();
    const [target] = game.getConnectedSystems(before.player.currentSystem);

    await expect(game.executeJump(target)).rejects.toThrow('daily job failed');

    expect(game.state).toEqual(before);
    // The UI heard the fuel go, so it must hear it come back
    expect(fuels.length).toBeGreaterThan(1);
    expect(fuels.at(-1)).toBe(before.ship.fuel);
  });

  const expectUndone = (act) => {
    const before = structuredClone(game.state);
    breakDailyJobs();
    expect(act).toThrow('daily job failed');
    expect(game.state).toEqual(before);
  };

  it('an emergency patch', () => {
    game.state.ship.engine = 5;
    // Patches are only for players who can't pay for a repair
    game.state.player.credits = 0;
    expectUndone(() => game.applyEmergencyPatch('engine'));
  });

  it('an encounter choice, except that the encounter closes', () => {
    const before = structuredClone(game.state);
    game.dangerManager.openEncounter({
      type: 'distress_call',
      encounter: { id: 'd1', type: 'civilian_distress', options: ['respond'] },
    });
    breakDailyJobs();

    expect(() => game.chooseEncounterOption('respond')).toThrow(
      'daily job failed'
    );

    // Left open, it would come back broken on every reload
    expect(game.state).toEqual(before);
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('a story choice, which can then be made again', () => {
    const choice = {
      text: 'Wait',
      effects: { costs: { days: 2 } },
      next: null,
    };
    const step = showNarrative(game, {
      id: 'test_narrative',
      type: 'dock',
      category: 'narrative',
      once: false,
      cooldown: 0,
      priority: 1,
      trigger: { system: null, condition: null, chance: 1 },
      content: { text: ['Test'], choices: [choice] },
    });
    expectUndone(() => game.resolveNarrativeChoice(step, choice));

    vi.restoreAllMocks();
    expect(game.resolveNarrativeChoice(step, choice).nextEvent).toBeNull();
  });
});
