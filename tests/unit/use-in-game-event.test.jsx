import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { EVENT_NAMES } from '@game/event-names.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { useGameEvent, useInGameEvent } from '@hooks/useGameEvent.js';

import { createWrapper } from '../react-test-utils.jsx';
import {
  createRealGame,
  TEST_STAR_DATA,
  TEST_WORMHOLE_DATA,
} from '../test-utils.js';

describe('useGameEvent before a game starts', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const unstarted = () =>
    new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);

  it('reports null for a mapped event', () => {
    const { result } = renderHook(
      () => useGameEvent(EVENT_NAMES.CREDITS_CHANGED),
      { wrapper: createWrapper(unstarted()) }
    );

    expect(result.current).toBeNull();
  });

  it('useInGameEvent throws when no game is loaded', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      renderHook(() => useInGameEvent(EVENT_NAMES.CREDITS_CHANGED), {
        wrapper: createWrapper(unstarted()),
      })
    ).toThrow(/no game state/);
  });

  it('useInGameEvent returns the value once a game is loaded', () => {
    const game = createRealGame();
    const { result } = renderHook(
      () => useInGameEvent(EVENT_NAMES.CREDITS_CHANGED),
      { wrapper: createWrapper(game) }
    );

    expect(result.current).toBe(game.getPlayer().credits);
  });
});
