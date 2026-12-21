import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useEncounterOrchestration } from '@hooks/useEncounterOrchestration.js';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';
import { VIEW_MODES } from '@/view-modes.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * The game has applied the choice by the time the outcome is built for
 * display; a failure there must still leave the encounter view, or the
 * player is stranded on an empty screen.
 *
 * Feature: open encounter, section 3 (hook, App and restore)
 */
// A key the catalogs lack makes t() throw while the outcome is drawn
const MISSING_KEY = 'app.encounterOutcome.noSuchMessage';

const inspection = {
  type: 'inspection',
  encounter: {
    id: 'i1',
    type: 'inspection',
    systemId: SOL_SYSTEM_ID,
    severity: 'routine',
  },
};

describe('an outcome that fails to display', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // An escalated pirate stays open; left open off screen it blocks every jump
  it('closes an encounter the choice left open', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const game = createRealGame({ seed: 'display-fail' });
    const { result } = renderHook(
      () =>
        useEncounterOrchestration(game, {
          showError: () => {},
          showInfo: () => {},
        }),
      { wrapper: createWrapper(game) }
    );
    act(() => game.startEncounter(inspection));
    vi.spyOn(game, 'chooseEncounterOption').mockReturnValue({
      kind: 'escalated',
      outcome: { descriptionKey: MISSING_KEY },
      encounter: inspection,
    });

    act(() => result.current.handleEncounterChoice('counter_proposal'));

    expect(game.getOpenEncounter()).toBeNull();
  });

  it('leaves the encounter view with an error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const game = createRealGame({ seed: 'display-fail' });
    const showError = vi.fn();
    const setViewMode = vi.fn();
    const { result } = renderHook(
      () => useEncounterOrchestration(game, { showError, showInfo: () => {} }),
      { wrapper: createWrapper(game) }
    );
    result.current.registerSetViewMode(setViewMode);
    act(() =>
      game.startEncounter({
        type: 'inspection',
        encounter: {
          id: 'i1',
          type: 'inspection',
          systemId: SOL_SYSTEM_ID,
          severity: 'routine',
        },
      })
    );

    // The real choice applies and closes; only drawing its outcome fails
    const choose = game.chooseEncounterOption.bind(game);
    vi.spyOn(game, 'chooseEncounterOption').mockImplementation((choice) => {
      const chosen = choose(choice);
      return {
        ...chosen,
        outcome: { ...chosen.outcome, descriptionKey: MISSING_KEY },
      };
    });

    act(() => result.current.handleEncounterChoice('cooperate'));

    expect(setViewMode).toHaveBeenLastCalledWith(VIEW_MODES.ORBIT);
    expect(showError).toHaveBeenCalled();
    expect(game.getOpenEncounter()).toBeNull();
  });
});
