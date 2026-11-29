import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { useGameEvent } from '../../src/hooks/useGameEvent.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { EVENT_NAMES } from '@game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';

// Pins useGameEvent as components see it. Equality, not identity: the initial
// value may become a copy of the state slice rather than the live object.
describe('useGameEvent safety net', () => {
  let game;
  let errorSpy;

  beforeEach(() => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function Probe({ eventName, onRender }) {
    const value = useGameEvent(eventName);
    onRender?.(value);
    return <output aria-label={eventName}>{JSON.stringify(value)}</output>;
  }

  const show = (eventName, onRender) =>
    render(<Probe eventName={eventName} onRender={onRender} />, {
      wrapper: createWrapper(game),
    });

  const shown = (eventName) =>
    JSON.parse(screen.getByLabelText(eventName).textContent);

  it.each([
    [EVENT_NAMES.CREDITS_CHANGED, (s) => s.player.credits],
    [EVENT_NAMES.FUEL_CHANGED, (s) => s.ship.fuel],
    [EVENT_NAMES.LOCATION_CHANGED, (s) => s.player.currentSystem],
    [EVENT_NAMES.CARGO_CHANGED, (s) => s.ship.cargo],
    [EVENT_NAMES.UPGRADES_CHANGED, (s) => s.ship.upgrades],
    [EVENT_NAMES.DIALOGUE_CHANGED, (s) => s.dialogue],
  ])('%s starts at the current state value', (eventName, slice) => {
    show(eventName);
    expect(shown(eventName)).toEqual(
      JSON.parse(JSON.stringify(slice(game.state)))
    );
  });

  it('a value changed before mount is what the component first shows', () => {
    game.updateCredits(4321);
    const first = vi.fn();
    show(EVENT_NAMES.CREDITS_CHANGED, first);
    expect(first.mock.calls[0][0]).toBe(4321);
  });

  it('later emits re-render the component with the new value', () => {
    show(EVENT_NAMES.CREDITS_CHANGED);
    act(() => game.updateCredits(777));
    expect(shown(EVENT_NAMES.CREDITS_CHANGED)).toBe(777);
    act(() => game.updateCargo([{ good: 'grain', qty: 3, buyPrice: 9 }]));
    show(EVENT_NAMES.CARGO_CHANGED);
    expect(shown(EVENT_NAMES.CARGO_CHANGED)).toEqual([
      { good: 'grain', qty: 3, buyPrice: 9 },
    ]);
    act(() => game.updateCargo([]));
    expect(shown(EVENT_NAMES.CARGO_CHANGED)).toEqual([]);
  });

  it('after unmount, emits neither re-render nor warn', () => {
    const listeners = () =>
      game.subscribers[EVENT_NAMES.CREDITS_CHANGED].length;
    const listenersBefore = listeners();
    const renders = vi.fn();
    const { unmount } = show(EVENT_NAMES.CREDITS_CHANGED, renders);
    unmount();
    const count = renders.mock.calls.length;
    errorSpy.mockClear();

    act(() => game.updateCredits(999));

    expect(listeners()).toBe(listenersBefore);
    expect(renders).toHaveBeenCalledTimes(count);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
