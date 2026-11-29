import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SystemPanel } from '../../src/features/navigation/SystemPanel';
import { GameProvider } from '../../src/context/GameContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { NotificationProvider } from '../../src/context/NotificationContext';
import { NotificationContainer } from '../../src/components/NotificationContainer';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '../../src/game/game-navigation';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { noopStarmap } from '../react-test-utils.jsx';

// Pins what the player sees for each jump-validation outcome, driven by a
// real game, so a rename of validation result fields can't change it.
describe('SystemPanel jump validation safety net', () => {
  let game;
  let currentId;
  let connectedId;
  let unconnectedId;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame();
    game.setPreference('jumpWarningsEnabled', false);
    currentId = game.getPlayer().currentSystem;
    const connected = game.getConnectedSystems(currentId);
    connectedId = connected[0];
    unconnectedId = STAR_DATA.find(
      (s) => s.id !== currentId && !connected.includes(s.id)
    ).id;
  });

  const renderPanel = (viewingSystemId, onClose = vi.fn()) =>
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <NotificationContainer />
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={viewingSystemId}
              onClose={onClose}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </NotificationProvider>
      </GameProvider>
    );

  const jumpButton = () =>
    screen.getByRole('button', { name: /jump to system/i });

  it('a connected, affordable system shows distance, fuel and time with an enabled Jump button', () => {
    renderPanel(connectedId);
    expect(screen.getByText('Jump Distance:')).toBeInTheDocument();
    expect(screen.getByText('Fuel Cost:')).toBeInTheDocument();
    expect(screen.getByText('Jump Time:')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(jumpButton()).toBeEnabled();
  });

  it('an unconnected system shows the no-connection message, no jump figures, and a disabled Jump button', () => {
    renderPanel(unconnectedId);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'No wormhole connection to this system. Jump to a connected system first.'
    );
    expect(screen.queryByText('Jump Distance:')).not.toBeInTheDocument();
    expect(screen.queryByText('Fuel Cost:')).not.toBeInTheDocument();
    expect(jumpButton()).toBeDisabled();
  });

  it('too little fuel shows the refuel message, keeps the jump figures, and disables Jump', () => {
    game.updateFuel(0);
    renderPanel(connectedId);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Insufficient fuel for this jump. Refuel at a station.'
    );
    expect(screen.getByText('Fuel Cost:')).toBeInTheDocument();
    expect(jumpButton()).toBeDisabled();
  });

  it('critical damage shows the damaged-systems message inline and in the Ship Damaged modal, and disables Jump', () => {
    game.updateShipCondition(10, 100, 100);
    renderPanel(connectedId);
    const message =
      'Hull (10%) critically damaged. Repairs required before departure.';
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(screen.getByText('Ship Damaged')).toBeInTheDocument();
    expect(screen.getAllByText(message)).toHaveLength(2);
    expect(jumpButton()).toBeDisabled();
  });

  it('fuel dropping while the panel is open updates the message and disables Jump', async () => {
    renderPanel(connectedId);
    expect(jumpButton()).toBeEnabled();
    game.updateFuel(0);
    await waitFor(() => expect(jumpButton()).toBeDisabled());
    expect(screen.getByRole('alert')).toHaveTextContent(/Insufficient fuel/);
  });

  it('clicking Jump on a valid target moves the player there and closes the panel', async () => {
    const onClose = vi.fn();
    renderPanel(connectedId, onClose);
    fireEvent.click(jumpButton());
    await waitFor(() =>
      expect(game.getPlayer().currentSystem).toBe(connectedId)
    );
    expect(onClose).toHaveBeenCalled();
  });

  it('a jump the game refuses after the preview shows a toast with the reason and leaves the player in place', async () => {
    renderPanel(connectedId);
    // Changed without an emit, so the panel still shows the stale valid preview
    game.state.ship.fuel = 0;
    fireEvent.click(jumpButton());

    expect(
      await screen.findByText(
        /Jump failed: Insufficient fuel for this jump\. Refuel at a station\./
      )
    ).toBeInTheDocument();
    expect(game.getPlayer().currentSystem).toBe(currentId);
    expect(game.getShip().fuel).toBe(0);
  });
});
