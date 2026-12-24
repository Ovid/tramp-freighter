import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { HUD } from '../../src/features/hud/HUD';
import { createWrapper } from '../react-test-utils.jsx';
import { gameDayToDate } from '../../src/game/utils/date-utils.js';
import { createRealGame } from '../test-utils.js';

describe('HUD Animation State Integration', () => {
  let game;
  let playJumpAnimation;

  beforeEach(() => {
    game = createRealGame();

    // An animation that finishes at once
    playJumpAnimation = vi.fn().mockResolvedValue(undefined);
    game.setJumpAnimator(playJumpAnimation);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should update HUD before animation begins', async () => {
    const wrapper = createWrapper(game);

    render(<HUD />, { wrapper });

    const initialFuel = game.getState().ship.fuel;
    const initialDays = game.getState().player.daysElapsed;

    let stateChangedBeforeAnimation = false;

    game.subscribe('locationChanged', () => {
      if (playJumpAnimation.mock.calls.length === 0) {
        stateChangedBeforeAnimation = true;
      }
    });

    await act(async () => {
      await game.executeJump(1); // Alpha Centauri
    });

    expect(stateChangedBeforeAnimation).toBe(true);

    await waitFor(() => {
      expect(screen.getByText(/Alpha Centauri/i)).toBeInTheDocument();
    });

    const finalState = game.getState();
    expect(finalState.ship.fuel).toBeLessThan(initialFuel);
    expect(finalState.player.daysElapsed).toBeGreaterThan(initialDays);
  });

  it('should display updated location during animation', async () => {
    const wrapper = createWrapper(game);

    render(<HUD />, { wrapper });

    await act(async () => {
      await game.executeJump(1); // Alpha Centauri
    });

    await waitFor(() => {
      expect(screen.getByText(/Alpha Centauri/i)).toBeInTheDocument();
    });
  });

  it('should display updated fuel during animation', async () => {
    const wrapper = createWrapper(game);

    render(<HUD />, { wrapper });

    const initialFuel = game.getState().ship.fuel;

    await act(async () => {
      await game.executeJump(1); // Alpha Centauri
    });

    await waitFor(() => {
      const state = game.getState();
      expect(state.ship.fuel).toBeLessThan(initialFuel);
    });
  });

  it('should display updated time during animation', async () => {
    const wrapper = createWrapper(game);

    render(<HUD />, { wrapper });

    const initialDays = game.getState().player.daysElapsed;

    await act(async () => {
      await game.executeJump(1); // Alpha Centauri
    });

    await waitFor(() => {
      const state = game.getState();
      expect(state.player.daysElapsed).toBeGreaterThan(initialDays);
    });
  });

  it('should update all HUD elements reactively via event system', async () => {
    const wrapper = createWrapper(game);

    render(<HUD />, { wrapper });

    expect(screen.getByText('Sol')).toBeInTheDocument();

    const initialState = game.getState();
    expect(initialState.ship.fuel).toBe(100);

    const dateLabel = screen.getByText('Date:');
    expect(dateLabel.nextElementSibling).toHaveTextContent(gameDayToDate(0));

    await act(async () => {
      await game.executeJump(1); // Alpha Centauri
    });

    await waitFor(() => {
      expect(screen.getByText(/Alpha Centauri/i)).toBeInTheDocument();
    });

    const finalState = game.getState();
    expect(finalState.ship.fuel).toBeLessThan(100);

    expect(screen.queryByText(/Day 0/i)).not.toBeInTheDocument();
  });

  it('should maintain HUD visibility during animation', async () => {
    const wrapper = createWrapper(game);

    const { container } = render(<HUD />, { wrapper });

    const hudElement = container.querySelector('#game-hud');
    expect(hudElement).toBeInTheDocument();
    expect(hudElement).toHaveClass('hud');

    await act(async () => {
      await game.executeJump(1); // Alpha Centauri
    });

    expect(hudElement).toBeInTheDocument();
    expect(hudElement).toHaveClass('hud');
  });
});
