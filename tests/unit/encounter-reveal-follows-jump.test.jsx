import { describe, it, expect, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { VIEW_MODES } from '@/view-modes.js';
import { useEncounterOrchestration } from '../../src/hooks/useEncounterOrchestration';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

const pirate = {
  type: 'pirate',
  encounter: {
    id: 'pirate_test',
    type: 'pirate',
    title: 'Pirate Encounter',
    description: 'Pirates approach your vessel.',
    choices: [{ id: 'surrender', label: 'Surrender' }],
  },
};

/** The hook as App wires it */
function renderOrchestration(game) {
  const setViewMode = vi.fn();
  const { result } = renderHook(() => useEncounterOrchestration(game, null), {
    wrapper: createWrapper(game),
  });
  act(() => result.current.registerSetViewMode(setViewMode));
  return setViewMode;
}

// The game says whether a jump is in progress, so the reveal no longer
// depends on a caller announcing the jump first
describe('an encounter opened during a jump nobody announced', () => {
  it('waits for the jump to end', async () => {
    const game = createRealGame();
    const setViewMode = renderOrchestration(game);

    /** @type {() => Promise<unknown>} */
    let finish = async () => {};
    act(() => {
      finish = holdJump(game);
      game.startEncounter(pirate);
    });
    expect(setViewMode).not.toHaveBeenCalledWith(VIEW_MODES.ENCOUNTER);

    await act(finish);
    expect(setViewMode).toHaveBeenCalledWith(VIEW_MODES.ENCOUNTER);
  });
});
