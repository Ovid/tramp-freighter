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

describe('the outcome after a failed flee', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('includes the hull damage the flee took', () => {
    const game = createRealGame();
    const { result } = renderHook(
      () =>
        useEncounterOrchestration(game, {
          showError: () => {},
          showInfo: () => {},
        }),
      { wrapper: createWrapper(game) }
    );
    const choose = vi.spyOn(game, 'chooseEncounterOption');
    choose.mockReturnValueOnce({
      kind: 'continued',
      outcome: { success: false, description: 'Hit.', costs: { hull: 20 } },
      applied: { salvageMessages: [] },
      encounter: pirate,
    });
    choose.mockReturnValueOnce({
      kind: 'resolved',
      outcome: {
        success: true,
        description: 'They took the cargo.',
        costs: { cargoPercent: 50 },
      },
      applied: { salvageMessages: [], cargoUnitsLost: 5 },
      encounter: pirate,
    });

    act(() => result.current.handleEncounterChoice('flee'));
    act(() => result.current.handleEncounterChoice('dump_cargo'));

    expect(result.current.encounterOutcome.resourceChanges.hull).toBe(-20);
  });
});
