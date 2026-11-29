import { render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EVENT_NAMES } from '@game/constants.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { useGameEvent } from '@hooks/useGameEvent.js';

import { createWrapper } from '../react-test-utils.jsx';

const LATE_CREDITS = 9876;

describe('useGameEvent initial value', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function Probe({ eventName, onRender, children }) {
    const value = useGameEvent(eventName);
    onRender?.(value);
    return (
      <>
        <output aria-label={eventName}>{JSON.stringify(value)}</output>
        {children}
      </>
    );
  }

  const mount = (ui) => render(ui, { wrapper: createWrapper(game) });

  it('is a snapshot: an in-place change without an event does not reach it', () => {
    const seen = vi.fn();
    mount(<Probe eventName={EVENT_NAMES.DIALOGUE_CHANGED} onRender={seen} />);
    const first = seen.mock.calls[0][0];

    game.state.dialogue.isActive = true;

    expect(first.isActive).toBe(false);
  });

  it('keeps arrays as arrays and numbers as numbers', () => {
    const cargo = vi.fn();
    const credits = vi.fn();
    mount(
      <>
        <Probe eventName={EVENT_NAMES.CARGO_CHANGED} onRender={cargo} />
        <Probe eventName={EVENT_NAMES.CREDITS_CHANGED} onRender={credits} />
      </>
    );

    expect(Array.isArray(cargo.mock.calls[0][0])).toBe(true);
    expect(typeof credits.mock.calls[0][0]).toBe('number');
  });

  it('picks up a change made after render but before it subscribed', () => {
    // Child effects run before the parent's, so this change lands in the
    // window between the parent's render and its subscription
    function ChangeOnMount() {
      useEffect(() => {
        game.state.player.credits = LATE_CREDITS;
      }, []);
      return null;
    }

    mount(
      <Probe eventName={EVENT_NAMES.CREDITS_CHANGED}>
        <ChangeOnMount />
      </Probe>
    );

    expect(
      JSON.parse(screen.getByLabelText(EVENT_NAMES.CREDITS_CHANGED).textContent)
    ).toBe(LATE_CREDITS);
  });
});
