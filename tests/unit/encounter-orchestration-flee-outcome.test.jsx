import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useEncounterOrchestration } from '@hooks/useEncounterOrchestration.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const pirate = {
  type: 'pirate',
  encounter: {
    id: 'p1',
    type: 'pirate',
    systemId: 0,
    threatLevel: 'moderate',
  },
};

/** @param {ReturnType<typeof createRealGame>} game */
const mountHook = (game) =>
  renderHook(
    () =>
      useEncounterOrchestration(game, {
        showError: () => {},
        showInfo: () => {},
      }),
    { wrapper: createWrapper(game) }
  ).result;

describe('the outcome after a failed flee', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // The game saves the open encounter, so a reload mid-combat must not
  // drop the flee's damage from the final outcome
  it('includes the hull damage the flee took, across a reload', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.dangerManager.openEncounter(pirate);
    vi.spyOn(game.combatManager, 'resolveCombatChoice')
      .mockReturnValueOnce({
        success: false,
        description: 'Hit.',
        descriptionKey: 'game.combat.evasive.failure',
        descriptionParams: {},
        costs: { hull: 20 },
        rewards: {},
      })
      .mockReturnValueOnce({
        success: true,
        description: 'They took the cargo.',
        descriptionKey: 'game.combat.returnFire.failure',
        descriptionParams: {},
        costs: {},
        rewards: {},
      });

    const before = mountHook(game);
    act(() => before.current.handleEncounterChoice('flee'));
    expect(before.current.combatContext).toMatchObject({ hullDamage: 20 });

    const after = mountHook(game);
    expect(after.current.combatContext).toEqual({
      fleeAttemptFailed: true,
      hullDamage: 20,
    });
    act(() => after.current.handleEncounterChoice('return_fire'));

    expect(after.current.encounterOutcome.resourceChanges.hull).toBe(-20);
  });
});
