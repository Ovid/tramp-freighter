import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { useGameEvents } from '../../src/hooks/useGameEvent.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { createRealGame } from '../test-utils.js';

describe('useGameEvents', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function setup(events) {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'use-game-events' });
    let renders = 0;
    const wrapper = ({ children }) => (
      <GameProvider game={game}>{children}</GameProvider>
    );
    const hook = renderHook(
      () => {
        renders++;
        useGameEvents(events);
      },
      { wrapper }
    );
    return { game, hook, renders: () => renders };
  }

  it('re-renders when any listed event fires', () => {
    const { game, renders } = setup([
      EVENT_NAMES.FUEL_CHANGED,
      EVENT_NAMES.CREDITS_CHANGED,
    ]);

    const before = renders();
    act(() => game.updateFuel(10));
    const afterFuel = renders();
    act(() => game.updateCredits(5));

    expect(afterFuel).toBeGreaterThan(before);
    expect(renders()).toBeGreaterThan(afterFuel);
  });

  it('ignores events it was not given', () => {
    const { game, renders } = setup([EVENT_NAMES.FUEL_CHANGED]);

    const before = renders();
    act(() => game.updateCredits(5));

    expect(renders()).toBe(before);
  });

  it('unsubscribes from every event on unmount', () => {
    const { game, hook } = setup([
      EVENT_NAMES.FUEL_CHANGED,
      EVENT_NAMES.CREDITS_CHANGED,
    ]);
    const unsubscribe = vi.spyOn(game, 'unsubscribe');

    hook.unmount();

    const events = unsubscribe.mock.calls.map(([name]) => name);
    expect(events).toEqual(
      expect.arrayContaining([
        EVENT_NAMES.FUEL_CHANGED,
        EVENT_NAMES.CREDITS_CHANGED,
      ])
    );
  });
});
