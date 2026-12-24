import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SystemPanel } from '../../src/features/navigation/SystemPanel';
import { GameProvider } from '../../src/context/GameContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { NotificationProvider } from '../../src/context/NotificationContext';
import { NotificationContainer } from '../../src/components/NotificationContainer';
import { noopStarmap } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

// Pins what the player sees when a jump throws, so routing the error to a
// different log sink can't drop the toast or leave the jump unfinished.
describe('Jump error reporting safety net', () => {
  let game;
  let connectedId;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = createRealGame();
    game.setPreference('jumpWarningsEnabled', false);
    connectedId = game.getConnectedSystems(game.getPlayer().currentSystem)[0];
  });

  const renderPanel = (onJumpComplete) =>
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <NotificationContainer />
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={connectedId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={onJumpComplete}
            />
          </StarmapProvider>
        </NotificationProvider>
      </GameProvider>
    );

  it('a jump that throws shows the jump error toast and still completes the jump', async () => {
    vi.spyOn(game, 'executeJump').mockRejectedValue(new Error('boom'));
    const onJumpComplete = vi.fn();
    renderPanel(onJumpComplete);

    fireEvent.click(screen.getByRole('button', { name: /jump to system/i }));

    expect(
      await screen.findByText(/Something went wrong during the jump\./)
    ).toBeInTheDocument();
    await waitFor(() => expect(onJumpComplete).toHaveBeenCalledTimes(1));
  });

  // Completing would clear the running jump's in-progress flag and reveal
  // its buffered encounter before its animation ends
  it('a jump refused because another is animating does not complete that jump', async () => {
    holdJump(game);
    // holdJump puts the ship at that system, so view one it can jump back to
    connectedId = game.getConnectedSystems(game.getPlayer().currentSystem)[0];
    const onJumpComplete = vi.fn();
    renderPanel(onJumpComplete);

    fireEvent.click(screen.getByRole('button', { name: /jump to system/i }));

    expect(
      await screen.findByText(/Jump failed: Already jumping/)
    ).toBeInTheDocument();
    expect(onJumpComplete).not.toHaveBeenCalled();
  });
});
