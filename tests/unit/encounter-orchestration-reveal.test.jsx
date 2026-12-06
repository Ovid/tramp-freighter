import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useEncounterOrchestration } from '@hooks/useEncounterOrchestration.js';
import { SOL_SYSTEM_ID } from '@game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/** @param {string} id */
const inspection = (id) => ({
  type: 'inspection',
  encounter: {
    id,
    type: 'inspection',
    systemId: SOL_SYSTEM_ID,
    severity: 'routine',
  },
});

/**
 * The encounter is closed while its outcome is on screen, so the player can
 * jump or dock from it without pressing Continue.
 *
 * Feature: open encounter, section 3 (hook, App and restore)
 */
describe('a new encounter revealed while an old outcome is on screen', () => {
  it('shows the new encounter, not the old outcome', () => {
    const game = createRealGame({ navigation: true, seed: 'stale-outcome' });
    const { result } = renderHook(() => useEncounterOrchestration(game, null), {
      wrapper: createWrapper(game),
    });
    act(() => game.startEncounter(inspection('i1')));
    act(() => result.current.handleEncounterChoice('cooperate'));
    expect(result.current.encounterOutcome).not.toBeNull();

    act(() => game.startEncounter(inspection('i2')));

    expect(result.current.encounterOutcome).toBeNull();
    expect(result.current.currentEncounter?.encounter.id).toBe('i2');
  });
});
