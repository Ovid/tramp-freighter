import { describe, it, expect, beforeEach, vi } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SystemPanel } from '../../src/features/navigation/SystemPanel';
import { GameProvider } from '../../src/context/GameContext';
import { noopStarmap } from '../react-test-utils';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createRealGame } from '../test-utils.js';

// Feature: tramp-freighter-core-loop, Property 8: Jump Information Display
// Validates: Requirements 3.5, 5.5
// Feature: tramp-freighter-core-loop, Property 9: Wormhole Connection Validation
// Validates: Requirements 4.1, 4.2
// Feature: tramp-freighter-core-loop, Property 10: Insufficient Fuel Prevention
// Validates: Requirements 4.3
describe('Property: System Panel', () => {
  let game;
  let navigationSystem;

  beforeEach(() => {
    game = createRealGame({ navigation: true });
    navigationSystem = game.navigationSystem;
  });

  describe('Current System View', () => {
    it('should display current system information with connected systems', () => {
      const currentSystemId = game.getState().player.currentSystem;

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={currentSystemId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      // Should display system name
      const currentSystem = STAR_DATA.find((s) => s.id === currentSystemId);
      expect(screen.getByText(starName(currentSystem.id))).toBeInTheDocument();

      // Should display system properties
      expect(screen.getByText(/Spectral Class:/i)).toBeInTheDocument();
      expect(screen.getByText(/Wormholes:/i)).toBeInTheDocument();
      expect(screen.getByText(/Station:/i)).toBeInTheDocument();
      expect(screen.getByText(/Network:/i)).toBeInTheDocument();

      // Should NOT display jump information
      expect(screen.queryByText(/Distance:/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Fuel Cost:/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Jump Time:/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Jump to System/i)).not.toBeInTheDocument();
    });

    it('should display connected systems list', () => {
      const currentSystemId = game.getState().player.currentSystem;

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={currentSystemId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      // Get connected systems
      const connectedIds =
        navigationSystem.getConnectedSystems(currentSystemId);

      if (connectedIds.length > 0) {
        // Should display at least one connected system
        const firstConnectedSystem = STAR_DATA.find(
          (s) => s.id === connectedIds[0]
        );
        expect(
          screen.getByText(starName(firstConnectedSystem.id))
        ).toBeInTheDocument();
      } else {
        // Should show "no connections" message
        expect(
          screen.getByText(/No wormhole connections/i)
        ).toBeInTheDocument();
      }
    });

    it('should not display dock button', () => {
      const currentSystemId = game.getState().player.currentSystem;

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={currentSystemId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      expect(screen.queryByText(/Dock at Station/i)).not.toBeInTheDocument();
    });

    it('should call selectStarById when connected system is clicked', () => {
      const currentSystemId = game.getState().player.currentSystem;
      const connectedIds =
        navigationSystem.getConnectedSystems(currentSystemId);

      if (connectedIds.length === 0) {
        // Skip test if no connected systems
        return;
      }

      const mockSelectStarById = vi.fn();
      const mockStarmapMethods = {
        selectStarById: mockSelectStarById,
        deselectStar: vi.fn(),
      };

      render(
        <GameProvider game={game}>
          <StarmapProvider value={mockStarmapMethods}>
            <SystemPanel
              viewingSystemId={currentSystemId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      const firstConnectedSystem = STAR_DATA.find(
        (s) => s.id === connectedIds[0]
      );
      const systemButton = screen.getByText(starName(firstConnectedSystem.id));

      fireEvent.click(systemButton);

      expect(mockSelectStarById).toHaveBeenCalledWith(connectedIds[0]);
    });

    it('should not display economic event info when Advanced Sensors not installed', () => {
      const currentSystemId = game.getState().player.currentSystem;

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={currentSystemId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      // Should not display event info section when Advanced Sensors not installed
      expect(screen.queryByText(/📊/)).not.toBeInTheDocument();
    });
  });

  describe('Different System View (Jump Info)', () => {
    it('should display jump information for different system', () => {
      const currentSystemId = game.getState().player.currentSystem;
      const connectedIds =
        navigationSystem.getConnectedSystems(currentSystemId);

      if (connectedIds.length === 0) {
        // Skip test if no connected systems
        return;
      }

      const targetSystemId = connectedIds[0];

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={targetSystemId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      // Should display target system name
      const targetSystem = STAR_DATA.find((s) => s.id === targetSystemId);
      expect(
        screen.getByRole('heading', { name: starName(targetSystem.id) })
      ).toBeInTheDocument();

      // Should display jump information
      expect(screen.getByText(/Distance:/i)).toBeInTheDocument();
      expect(screen.getByText(/Fuel Cost:/i)).toBeInTheDocument();
      expect(screen.getByText(/Jump Time:/i)).toBeInTheDocument();

      // Should display jump button
      expect(screen.getByText(/Jump to System/i)).toBeInTheDocument();

      // Should NOT display connected systems list
      expect(screen.queryByText(/Dock at Station/i)).not.toBeInTheDocument();
    });

    it('should disable jump button when fuel is insufficient', () => {
      const currentSystemId = game.getState().player.currentSystem;
      const connectedIds =
        navigationSystem.getConnectedSystems(currentSystemId);

      if (connectedIds.length === 0) {
        return;
      }

      const targetSystemId = connectedIds[0];

      // Set fuel to 0
      game.updateFuel(0);

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={targetSystemId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      const jumpButton = screen.getByText(/Jump to System/i);
      expect(jumpButton).toBeDisabled();

      // Should show error message
      expect(screen.getByText(/Insufficient fuel/i)).toBeInTheDocument();
    });

    it('should disable jump button when no wormhole connection exists', () => {
      const currentSystemId = game.getState().player.currentSystem;

      // Find a system not connected to current system
      const unconnectedSystem = STAR_DATA.find((system) => {
        const isConnected = navigationSystem.areSystemsConnected(
          currentSystemId,
          system.id
        );
        return !isConnected && system.id !== currentSystemId;
      });

      if (!unconnectedSystem) {
        // Skip test if all systems are connected
        return;
      }

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={unconnectedSystem.id}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      const jumpButton = screen.getByText(/Jump to System/i);
      expect(jumpButton).toBeDisabled();

      // Should show error message
      expect(screen.getByText(/No wormhole connection/i)).toBeInTheDocument();
    });

    it('hides jump distance, fuel and time when there is no wormhole connection', () => {
      const currentSystemId = game.getState().player.currentSystem;
      const unconnectedSystem = STAR_DATA.find(
        (system) =>
          system.id !== currentSystemId &&
          !navigationSystem.areSystemsConnected(currentSystemId, system.id)
      );

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={unconnectedSystem.id}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      expect(screen.queryByText('Jump Distance:')).not.toBeInTheDocument();
      expect(screen.queryByText('Fuel Cost:')).not.toBeInTheDocument();
      expect(screen.queryByText('Jump Time:')).not.toBeInTheDocument();
    });

    it.each([
      [1, 'On the wormhole network'],
      [0, 'Off the wormhole network'],
    ])(
      'status for a system with r=%i reads "%s"',
      (reachableFlag, expectedStatus) => {
        const currentSystemId = game.getState().player.currentSystem;
        const target = STAR_DATA.find(
          (system) =>
            system.id !== currentSystemId && system.r === reachableFlag
        );

        render(
          <GameProvider game={game}>
            <StarmapProvider value={noopStarmap}>
              <SystemPanel
                viewingSystemId={target.id}
                onClose={() => {}}
                onJumpStart={() => {}}
                onJumpComplete={() => {}}
              />
            </StarmapProvider>
          </GameProvider>
        );

        expect(screen.getByText(expectedStatus)).toBeInTheDocument();
      }
    );

    it('should call onClose and onJumpStart when jump button is clicked', async () => {
      const currentSystemId = game.getState().player.currentSystem;
      const connectedIds =
        navigationSystem.getConnectedSystems(currentSystemId);

      if (connectedIds.length === 0) {
        return;
      }

      const targetSystemId = connectedIds[0];
      const onClose = vi.fn();
      const onJumpStart = vi.fn();
      const onJumpComplete = vi.fn();

      // Mock animation system with all required methods
      const mockAnimationSystem = {
        playJumpAnimation: vi.fn().mockResolvedValue(undefined),
        animateJump: vi.fn().mockResolvedValue(undefined),
        isLocked: vi.fn().mockReturnValue(false),
        inputLockManager: {
          isLocked: vi.fn().mockReturnValue(false),
        },
      };
      game.setAnimationSystem(mockAnimationSystem);

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={targetSystemId}
              onClose={onClose}
              onJumpStart={onJumpStart}
              onJumpComplete={onJumpComplete}
            />
          </StarmapProvider>
        </GameProvider>
      );

      const jumpButton = screen.getByText(/Jump to System/i);
      fireEvent.click(jumpButton);

      // Should call onClose and onJumpStart immediately
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onJumpStart).toHaveBeenCalledTimes(1);

      // Wait for jump to complete
      await waitFor(() => {
        expect(onJumpComplete).toHaveBeenCalled();
      });
    });

    it('should calculate correct jump information', () => {
      const currentSystemId = game.getState().player.currentSystem;
      const connectedIds =
        navigationSystem.getConnectedSystems(currentSystemId);

      if (connectedIds.length === 0) {
        return;
      }

      const targetSystemId = connectedIds[0];

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={targetSystemId}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      // Get validation data with quirks and upgrades (matching useJumpValidation hook)
      const state = game.getState();
      const quirks = state.ship?.quirks || [];
      const capabilities = game.calculateShipCapabilities();
      const validation = navigationSystem.validateJump(
        currentSystemId,
        targetSystemId,
        100,
        state.ship?.engine ?? 100,
        game.applyQuirkModifiers.bind(game),
        quirks,
        capabilities.fuelConsumption,
        {
          hull: state.ship.hull,
          engine: state.ship.engine,
          lifeSupport: state.ship.lifeSupport,
        }
      );

      // Check that displayed values match calculated values
      // Look for jump distance specifically (not distance from Sol)
      expect(screen.getByText('Jump Distance:')).toBeInTheDocument();
      const jumpDistanceElement =
        screen.getByText('Jump Distance:').parentElement;
      expect(jumpDistanceElement).toHaveTextContent(
        `${validation.distance.toFixed(1)} LY`
      );

      expect(
        screen.getByText('Fuel Cost:').nextElementSibling
      ).toHaveTextContent(new RegExp(`^${validation.fuelCost}$`));
      expect(
        screen.getByText(
          new RegExp(
            `${validation.jumpTime} day${validation.jumpTime !== 1 ? 's' : ''}`
          )
        )
      ).toBeInTheDocument();
    });
  });

  describe('Panel Controls', () => {
    it('should call onClose when close button is clicked', () => {
      const currentSystemId = game.getState().player.currentSystem;
      const onClose = vi.fn();

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={currentSystemId}
              onClose={onClose}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      const closeButton = screen.getByText('×');
      fireEvent.click(closeButton);

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
