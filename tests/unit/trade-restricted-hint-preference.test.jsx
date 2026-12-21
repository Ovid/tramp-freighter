import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { SOL_SYSTEM_ID } from '../../src/game/constants/game.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('TradePanel restricted explanation is a game preference', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const gameAtSol = () => {
    const game = createRealGame();
    game.state.player.currentSystem = SOL_SYSTEM_ID; // has restricted goods
    return game;
  };

  const dismissButton = () =>
    screen.queryByRole('button', {
      name: 'Dismiss restricted goods explanation',
    });

  it('dismissing records the preference in the game, not in localStorage', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const game = gameAtSol();
    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    fireEvent.click(dismissButton());

    expect(game.getPreference('restrictedExplained')).toBe(true);
    expect(setItem).not.toHaveBeenCalledWith('restrictedExplained', 'true');
  });

  it('a game whose preference is set never shows the explanation', () => {
    const game = gameAtSol();
    game.setPreference('restrictedExplained', true);
    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(dismissButton()).not.toBeInTheDocument();
  });
});
