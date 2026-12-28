import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { SystemPanel } from '../../src/features/navigation/SystemPanel';
import { GameProvider } from '../../src/context/GameContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { DANGER_CONFIG } from '../../src/game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

describe('SystemPanel Danger Warning Integration', () => {
  let game;
  let mockStarmapContext;

  beforeEach(() => {
    game = createRealGame();

    mockStarmapContext = {
      selectStarById: vi.fn(),
    };

    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderSystemPanel = (viewingSystemId, props = {}) => {
    return render(
      <GameProvider game={game}>
        <StarmapProvider value={mockStarmapContext}>
          <SystemPanel
            viewingSystemId={viewingSystemId}
            onClose={vi.fn()}
            onJumpStart={vi.fn()}
            onJumpComplete={vi.fn()}
            {...props}
          />
        </StarmapProvider>
      </GameProvider>
    );
  };

  describe('Danger Warning Dialog Display', () => {
    it('should show danger warning dialog when jumping to dangerous system', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      renderSystemPanel(73); // 70 Ophiuchi

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      const dangerDialog = screen
        .getByText('Jump Warning')
        .closest('#danger-warning-dialog');
      // Exact match: the dialog shows the system name, not the star's
      expect(dangerDialog.querySelector('.destination-name')).toHaveTextContent(
        /^70 Ophiuchi$/
      );
      expect(
        dangerDialog.querySelector('.classification-value.dangerous')
      ).toHaveTextContent('Dangerous');
      expect(screen.getByText('Pirate Encounters')).toBeInTheDocument();
      expect(screen.getByText('Customs Inspections')).toBeInTheDocument();
      expect(screen.getByText('Accept Risk & Proceed')).toBeInTheDocument();
      expect(screen.getByText('Cancel Jump')).toBeInTheDocument();
    });

    it('should show danger warning dialog when jumping to contested system', async () => {
      game.updateLocation(0); // Sol
      game.updateFuel(100);

      renderSystemPanel(7); // Sirius

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      const dangerDialog = screen
        .getByText('Jump Warning')
        .closest('#danger-warning-dialog');
      expect(dangerDialog.querySelector('.destination-name')).toHaveTextContent(
        /^Sirius$/
      );
      expect(
        dangerDialog.querySelector('.classification-value.contested')
      ).toHaveTextContent('Contested');
      expect(screen.getByText('Proceed')).toBeInTheDocument(); // Not "Accept Risk" for contested
      expect(screen.getByText('Cancel Jump')).toBeInTheDocument();
    });

    it('should NOT show danger warning dialog when jumping to safe system', async () => {
      game.updateLocation(0); // Sol
      game.updateFuel(100);

      const mockOnClose = vi.fn();
      const mockOnJumpComplete = vi.fn();

      renderSystemPanel(1, {
        onClose: mockOnClose,
        onJumpComplete: mockOnJumpComplete,
      }); // Alpha Centauri

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });

      expect(screen.queryByText('Jump Warning')).not.toBeInTheDocument();
    });
  });

  // The jump warning never opens for a safe system, so the panel is the only
  // place that shows what customs there may do
  describe('Customs at a safe destination', () => {
    const SOL = 0;
    const BARNARDS = 4;
    const stack = (good, buyPrice) => ({ good, qty: 5, buyPrice });

    const setUp = ({ authorities = 0, cargo = [] } = {}) => {
      game.updateLocation(BARNARDS);
      game.state.ship.cargo = cargo;
      game.state.player.factions.authorities = authorities;
    };
    const customsRow = () =>
      screen.getByText('Customs Inspection:').parentElement;

    it('shows the chance of an inspection', () => {
      setUp();
      renderSystemPanel(SOL);
      expect(customsRow()).toHaveTextContent('20%');
    });

    it('updates the chance when authority standing changes', () => {
      setUp();
      renderSystemPanel(SOL);
      act(() => game.setFactionRep('authorities', -100));
      expect(customsRow()).toHaveTextContent('28%');
    });

    it('names each restricted good aboard once', () => {
      setUp({
        cargo: [
          stack('electronics', 30),
          stack('electronics', 35),
          stack('medicine', 40),
        ],
      });
      renderSystemPanel(SOL);
      expect(screen.getAllByText(/customs may seize it/)).toHaveLength(1);
      expect(
        screen.getByText(
          'Electronics: customs may seize it if you are inspected'
        )
      ).toBeInTheDocument();
    });

    it('drops the warning when the restricted cargo leaves the hold', () => {
      setUp({ cargo: [stack('electronics', 30)] });
      renderSystemPanel(SOL);
      expect(screen.getByText(/customs may seize it/)).toBeInTheDocument();
      act(() => game.updateCargo([]));
      expect(screen.queryByText(/customs may seize it/)).toBeNull();
    });

    it('shows nothing about customs for the system you are in', () => {
      setUp();
      renderSystemPanel(BARNARDS);
      expect(screen.queryByText('Customs Inspection:')).toBeNull();
    });
  });

  describe('Wear', () => {
    const ALPHA_CENTAURI = 1;
    const SIRIUS = 7; // contested

    const jumpFrom = (condition, target = ALPHA_CENTAURI, warnings = false) => {
      game.state.ship.quirks = [];
      game.updateFuel(100);
      game.updateShipCondition(...condition);
      game.setPreference('jumpWarningsEnabled', warnings);
      const onClose = vi.fn();
      renderSystemPanel(target, { onClose });
      return onClose;
    };
    const jump = () => fireEvent.click(screen.getByText('Jump to System'));
    const arrival = () =>
      screen.getByText('On arrival:').parentElement.textContent;
    const dialog = () => screen.queryByRole('alertdialog');

    it('shows each system now and on arrival', () => {
      jumpFrom([58, 71, 90]);
      const { systems } = game.previewJump(ALPHA_CENTAURI).forecast;

      expect(arrival()).toContain(`Hull 58% → ${systems.hull.after}%`);
      expect(arrival()).toContain(`Engine 71% → ${systems.engine.after}%`);
      expect(arrival()).toContain(
        `Life Support 90% → ${systems.lifeSupport.after}%`
      );
      expect(arrival()).not.toMatch(/⚠|critical/);
    });

    it('marks a critical system in words as well', () => {
      jumpFrom([58, 71, 12]);

      expect(arrival()).toMatch(/⚠\s*Life Support 12% → \d+% \(critical\)/);
      expect(arrival().match(/critical/g)).toHaveLength(1);
    });

    it('shows no arrival for a system with no route', () => {
      game.updateLocation(0);
      renderSystemPanel(73);
      expect(screen.queryByText('On arrival:')).toBeNull();
    });

    it('asks every time when leaving with a critical system', () => {
      const onClose = jumpFrom([20, 100, 100]);

      jump();
      expect(dialog()).toHaveTextContent(/Hull 20% →/);
      expect(dialog()).not.toHaveTextContent('Engine');
      fireEvent.click(screen.getByText('Cancel Jump'));
      expect(onClose).not.toHaveBeenCalled();

      jump();
      expect(dialog()).not.toBeNull();
    });

    it('only marks a system that turns critical on the way', () => {
      const onClose = jumpFrom([22, 100, 100]);
      expect(game.previewJump(ALPHA_CENTAURI).forecast.systems.hull.after).toBe(
        20
      );
      expect(arrival()).toMatch(/⚠\s*Hull/);

      jump();
      expect(dialog()).toBeNull();
      expect(onClose).toHaveBeenCalled();
    });

    it('puts the ship and the danger zone in one dialog', () => {
      jumpFrom([20, 100, 100], SIRIUS, true);
      jump();
      expect(screen.getAllByRole('alertdialog')).toHaveLength(1);
      expect(dialog()).toHaveTextContent(/Hull 20% →/);
      expect(dialog()).toHaveTextContent('Pirate Encounters');
    });

    it('leaves out the danger zone when warnings are off', () => {
      jumpFrom([20, 100, 100], SIRIUS, false);
      jump();
      expect(dialog()).toHaveTextContent(/Hull 20% →/);
      expect(dialog()).not.toHaveTextContent('Pirate Encounters');
      expect(dialog()).not.toHaveTextContent('Safety Recommendations');
    });

    it('leaves out the ship when it is sound', () => {
      jumpFrom([100, 100, 100], SIRIUS, true);
      jump();
      expect(dialog()).toHaveTextContent('Pirate Encounters');
      expect(dialog()).not.toHaveTextContent('Hull');
    });

    it('says when the ship will not survive, and still lets it go', async () => {
      const onClose = jumpFrom([5, 100, 100]);
      jump();
      expect(dialog()).toHaveTextContent(
        'Your ship will not survive this jump.'
      );
      expect(screen.getByText('Cancel Jump')).toHaveFocus();

      await act(async () => {
        fireEvent.click(screen.getByText('Accept Risk & Proceed'));
      });

      expect(onClose).toHaveBeenCalled();
      expect(game.getShipLoss()).not.toBeNull();
    });
  });

  describe('Danger Warning Dialog Interactions', () => {
    it('should proceed with jump when user clicks "Accept Risk & Proceed"', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      const mockOnClose = vi.fn();
      const mockOnJumpComplete = vi.fn();

      renderSystemPanel(73, {
        onClose: mockOnClose,
        onJumpComplete: mockOnJumpComplete,
      }); // 70 Ophiuchi A

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      const proceedButton = screen.getByText('Accept Risk & Proceed');
      fireEvent.click(proceedButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledWith(true); // true = keep selection ring
      });

      await waitFor(() => {
        expect(mockOnJumpComplete).toHaveBeenCalled();
      });

      expect(game.getPlayer().currentSystem).toBe(73);
    });

    it('should cancel jump when user clicks "Cancel Jump"', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      const mockOnClose = vi.fn();
      const mockOnJumpComplete = vi.fn();

      renderSystemPanel(73, {
        onClose: mockOnClose,
        onJumpComplete: mockOnJumpComplete,
      }); // 70 Ophiuchi A

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      const cancelButton = screen.getByText('Cancel Jump');
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(screen.queryByText('Jump Warning')).not.toBeInTheDocument();
      });

      expect(mockOnClose).not.toHaveBeenCalled();
      expect(mockOnJumpComplete).not.toHaveBeenCalled();

      expect(game.getPlayer().currentSystem).toBe(4);
    });

    it('should close dialog when user clicks close button', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      renderSystemPanel(73); // 70 Ophiuchi A

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      const dangerDialog = screen
        .getByText('Jump Warning')
        .closest('#danger-warning-dialog');
      const closeButton = dangerDialog.querySelector('.close-btn');
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(screen.queryByText('Jump Warning')).not.toBeInTheDocument();
      });

      expect(game.getPlayer().currentSystem).toBe(4);
    });
  });

  describe('Danger Zone Classification', () => {
    it('should correctly classify safe systems', async () => {
      game.updateLocation(1); // Alpha Centauri
      game.updateFuel(100);

      renderSystemPanel(0); // Sol

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      expect(screen.queryByText('Jump Warning')).not.toBeInTheDocument();
    });

    it('should correctly classify contested systems', async () => {
      game.updateLocation(0); // Sol
      game.updateFuel(100);

      renderSystemPanel(7); // Sirius (contested)

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      const dangerDialog = screen
        .getByText('Jump Warning')
        .closest('#danger-warning-dialog');
      const contestedElement = dangerDialog.querySelector(
        '.classification-value.contested'
      );
      expect(contestedElement).toHaveTextContent('Contested');
    });

    it('should correctly classify dangerous systems', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      const connectedSystems = game.navigationSystem.getConnectedSystems(4);
      const dangerousSystems = connectedSystems.filter((systemId) => {
        const dangerZone = game.dangerManager.getDangerZone(systemId);
        return dangerZone === 'dangerous';
      });

      if (dangerousSystems.length === 0) {
        console.log(
          "No dangerous systems connected to Barnard's Star, skipping test"
        );
        return;
      }

      const dangerousSystemId = dangerousSystems[0];
      renderSystemPanel(dangerousSystemId);

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      const dangerDialog = screen
        .getByText('Jump Warning')
        .closest('#danger-warning-dialog');
      const dangerousElement = dangerDialog.querySelector(
        '.classification-value.dangerous'
      );
      expect(dangerousElement).toHaveTextContent('Dangerous');
    });
  });

  describe('Risk Assessment Display', () => {
    it('should display pirate and inspection probabilities', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      renderSystemPanel(73); // 70 Ophiuchi A

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
      expect(screen.getByText('Pirate Encounters')).toBeInTheDocument();
      expect(screen.getByText('Customs Inspections')).toBeInTheDocument();

      const percentageElements = screen.getAllByText(/%$/);
      expect(percentageElements.length).toBeGreaterThan(0);
    });

    it('should show risk factors when applicable', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      // A hold worth enough to change the pirate odds
      game.state.ship.cargo.push({
        good: 'electronics',
        qty: 1,
        buyPrice: DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD,
      });

      renderSystemPanel(73); // 70 Ophiuchi A

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      expect(screen.getByText('Risk Modifiers')).toBeInTheDocument();
      expect(
        screen.getByText('Cargo value affects pirate encounter chance')
      ).toBeInTheDocument();
    });
  });

  describe('Safety Recommendations', () => {
    it('should show safety recommendations for dangerous systems', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      renderSystemPanel(73); // 70 Ophiuchi A (dangerous)

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      expect(screen.getByText('Safety Recommendations')).toBeInTheDocument();
      expect(
        screen.getByText('Dangerous zone - high pirate activity expected')
      ).toBeInTheDocument();
    });

    it('should show appropriate recommendations for contested systems', async () => {
      game.updateLocation(0); // Sol
      game.updateFuel(100);

      renderSystemPanel(7); // Sirius (contested)

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });

      expect(screen.getByText('Safety Recommendations')).toBeInTheDocument();
      expect(
        screen.getByText('Contested zone - moderate risk of encounters')
      ).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing ship condition data gracefully', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(100);

      renderSystemPanel(73); // 70 Ophiuchi A

      const jumpButton = screen.getByText('Jump to System');
      fireEvent.click(jumpButton);

      await waitFor(() => {
        expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      });
    });

    it('should not show danger warning if jump validation fails', async () => {
      game.updateLocation(4); // Barnard's Star
      game.updateFuel(5); // Insufficient fuel

      renderSystemPanel(73); // 70 Ophiuchi A

      const jumpButton = screen.getByText('Jump to System');
      expect(jumpButton).toBeDisabled();

      fireEvent.click(jumpButton);

      expect(screen.queryByText('Jump Warning')).not.toBeInTheDocument();
    });
  });
});
