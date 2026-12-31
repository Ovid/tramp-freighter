import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { HUD } from '../../src/features/hud/HUD';
import { createWrapper } from '../react-test-utils.jsx';
import { gameDayToDate } from '../../src/game/utils/date-utils.js';
import { createRealGame, holdJump } from '../test-utils.js';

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

  it('shows the arrival place, fuel, and date while the jump still animates', () => {
    render(<HUD />, { wrapper: createWrapper(game) });
    const valueBeside = (label) =>
      screen.getByText(label).nextElementSibling.textContent;
    expect(valueBeside('System:')).toBe('Sol');
    expect(valueBeside('Date:')).toBe(gameDayToDate(0));
    const { fuelCost, jumpTime } = game.previewJump(1);

    act(() => {
      holdJump(game);
    });

    expect(game.isJumping()).toBe(true);
    expect(valueBeside('System:')).toBe('Alpha Centauri');
    expect(screen.getByText(/^\d+ \/ 100$/)).toHaveTextContent(
      `${100 - fuelCost} / 100`
    );
    expect(valueBeside('Date:')).toBe(gameDayToDate(jumpTime));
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
