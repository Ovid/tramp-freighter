import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { NotificationProvider } from '../../src/context/NotificationContext';
import App from '../../src/App';
import { createRealGame } from '../test-utils.js';

describe('Notice when another tab takes the save', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows a dialog that tells the player to reload, with a Reload button', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </GameProvider>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    act(() => game.suspendSaves());

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/changed in another tab/);
    // The action row puts space between the message and the button
    expect(
      screen.getByRole('button', { name: 'Reload' }).closest('.modal-actions')
    ).not.toBeNull();
  });
});
