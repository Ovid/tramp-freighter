/**
 * @vitest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EVENT_NAMES } from '@game/event-names.js';
import { EVENT_STATE_MAP } from '@game/state/event-state-map.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { useGameEvent } from '@hooks/useGameEvent.js';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, acceptJob } from '../test-utils.js';

// Slices with nested arrays or records. A change to how payloads are built
// (copied, wrapped, frozen) must still hand subscribers a new value that
// reads the same as state, or the panels showing them stop updating.
describe('useGameEvent sees changes to nested slices', () => {
  it.each([
    [
      'buyGood',
      EVENT_NAMES.CARGO_CHANGED,
      (g) => {
        g.state.player.credits = 100000;
      },
      (g) => g.buyGood('grain', 1),
    ],
    [
      'acceptMission',
      EVENT_NAMES.MISSIONS_CHANGED,
      (g) => g.refreshMissionBoard(),
      (g) => acceptJob(g, g.state.missions.board[0]),
    ],
    [
      'modifyRep',
      EVENT_NAMES.NPCS_CHANGED,
      () => {},
      (g) => g.modifyRep('chen_barnards', 5, 'test'),
    ],
    [
      'startDialogue',
      EVENT_NAMES.DIALOGUE_CHANGED,
      () => {},
      (g) => g.startDialogue('chen_barnards', 'greeting'),
    ],
    [
      'borrowFromCole',
      EVENT_NAMES.FINANCE_CHANGED,
      () => {},
      (g) => g.borrowFromCole(COLE_DEBT_CONFIG.MIN_DRAW),
    ],
    [
      'modifyFactionRep',
      EVENT_NAMES.FACTION_REP_CHANGED,
      () => {},
      (g) => g.modifyFactionRep('civilians', 5, 'test'),
    ],
  ])(
    '%s gives subscribers a new value that matches state',
    (_name, eventName, setup, mutate) => {
      const game = createRealGame();
      setup(game);
      const { result } = renderHook(() => useGameEvent(eventName), {
        wrapper: createWrapper(game),
      });
      const before = result.current;

      act(() => {
        mutate(game);
      });

      expect(result.current).not.toBe(before);
      expect(result.current).toEqual(EVENT_STATE_MAP[eventName](game.state));
    }
  );
});
